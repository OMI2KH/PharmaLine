const express = require('express');
const Joi = require('joi');
const { authenticateToken } = require('../middleware/authMiddleware');
const { pool } = require('../config/db');

const router = express.Router();

const rewardSchema = Joi.object({
  orderId: Joi.number().required(),
});

router.post('/rewards', authenticateToken, async (req, res) => {
  const { error } = rewardSchema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });

  const { orderId } = req.body;
  try {
    const order = await pool.query('SELECT * FROM orders WHERE id = $1 AND pharmacy_id = $2', [orderId, req.user.id]);
    if (!order.rows[0]) return res.status(404).json({ error: 'Order not found' });
    await pool.query('INSERT INTO rewards (user_id, action, points) VALUES ($1, $2, $3)', [req.user.id, 'order', 10]);
    res.json({ message: 'Points added' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to add points' });
  }
});

router.get('/rewards', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query('SELECT SUM(points) as total_points FROM rewards WHERE user_id = $1', [req.user.id]);
    res.json({ totalPoints: result.rows[0].total_points || 0 });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch points' });
  }
});

router.post('/bulk-order', authenticateToken, requireRole(['admin']), async (req, res) => {
  const schema = Joi.object({
    products: Joi.array().items(
      Joi.object({
        product_id: Joi.number().required(),
        quantity: Joi.number().min(1).required(),
      })
    ).required(),
    pharmacy_id: Joi.number().required(),
  });

  const { error } = schema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });

  const { products, pharmacy_id } = req.body;
  try {
    const orders = await Promise.all(products.map(async ({ product_id, quantity }) => {
      const product = await pool.query('SELECT user_id, price FROM products WHERE id = $1', [product_id]);
      if (!product.rows[0]) throw new Error('Product not found');
      const amount = product.rows[0].price * quantity;
      const fee = req.user.tier === 'enterprise' ? 0 : Math.min(amount * 0.02, 1000);
      const result = await pool.query(
        'INSERT INTO orders (pharmacy_id, supplier_id, product_id, quantity, status) VALUES ($1, $2, $3, $4, $5) RETURNING id',
        [pharmacy_id, product.rows[0].user_id, product_id, quantity, 'pending']
      );
      await pool.query('INSERT INTO order_fees (order_id, fee_amount) VALUES ($1, $2)', [result.rows[0].id, fee]);
      return result.rows[0];
    }));
    res.json({ message: 'Bulk order created', orders });
  } catch (err) {
    res.status(500).json({ error: 'Bulk order failed' });
  }
});

module.exports = router;