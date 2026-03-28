const Joi = require('joi');
const { pool } = require('../config/db');
const logger = require('../utils/email');

const orderSchema = Joi.object({
  productId: Joi.number().integer().required(),
  quantity: Joi.number().integer().min(1).required(),
});

const bulkOrderSchema = Joi.object({
  orders: Joi.array().items(
    Joi.object({
      productId: Joi.number().integer().required(),
      quantity: Joi.number().integer().min(1).required(),
    })
  ).required(),
});

const createOrder = async (req, res) => {
  const { error } = orderSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });

  const { productId, quantity } = req.body;
  try {
    const product = await pool.query('SELECT * FROM products WHERE id = $1', [productId]);
    if (!product.rows[0]) return res.status(404).json({ error: 'Product not found' });
    if (quantity < product.rows[0].moq) return res.status(400).json({ error: 'Quantity below MOQ' });

    const amount = product.rows[0].price * quantity;
    const fee = req.user.tier === 'premium' ? Math.min(amount * 0.01, 1000) : Math.min(amount * (amount < 10000 ? 0.02 : 0.05), 1000);

    const order = await pool.query(
      'INSERT INTO orders (pharmacy_id, supplier_id, product_id, quantity, status) VALUES ($1, $2, $3, $4, $5) RETURNING id',
      [req.user.id, product.rows[0].user_id, productId, quantity, 'pending']
    );
    await pool.query('INSERT INTO order_fees (order_id, fee_amount) VALUES ($1, $2)', [order.rows[0].id, fee]);
    await pool.query('INSERT INTO rewards (user_id, action, points) VALUES ($1, $2, $3)', [req.user.id, 'order_placed', 10]);

    res.json({ orderId: order.rows[0].id, amount: amount + fee });
  } catch (err) {
    logger.error('Order creation failed:', err);
    res.status(500).json({ error: 'Order creation failed' });
  }
};

const createBulkOrder = async (req, res) => {
  const { error } = bulkOrderSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });

  const { orders } = req.body;
  try {
    const orderIds = [];
    let totalAmount = 0;
    for (const { productId, quantity } of orders) {
      const product = await pool.query('SELECT * FROM products WHERE id = $1', [productId]);
      if (!product.rows[0]) continue;
      if (quantity < product.rows[0].moq) continue;

      const amount = product.rows[0].price * quantity * 0.9; // 10% NGO discount
      const fee = Math.min(amount * 0.01, 1000); // Flat 1% for bulk
      totalAmount += amount + fee;

      const order = await pool.query(
        'INSERT INTO orders (pharmacy_id, supplier_id, product_id, quantity, status) VALUES ($1, $2, $3, $4, $5) RETURNING id',
        [req.user.id, product.rows[0].user_id, productId, quantity, 'pending']
      );
      await pool.query('INSERT INTO order_fees (order_id, fee_amount) VALUES ($1, $2)', [order.rows[0].id, fee]);
      orderIds.push(order.rows[0].id);
    }

    await pool.query('INSERT INTO rewards (user_id, action, points) VALUES ($1, $2, $3)', [req.user.id, 'bulk_order', 50]);
    res.json({ orderIds, totalAmount });
  } catch (err) {
    logger.error('Bulk order creation failed:', err);
    res.status(500).json({ error: 'Bulk order creation failed' });
  }
};

module.exports = { createOrder, createBulkOrder };