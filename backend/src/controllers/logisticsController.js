const { pool } = require('../config/db');
const logger = require('../utils/email');

const callDhlApi = async (order, destination) => {
  // Stub: Replace with actual DHL Ethiopia API call
  return { id: `DHL_${Math.random().toString(36).substring(7)}`, status: 'created' };
};

const createShipment = async (req, res) => {
  const { orderId, destination } = req.body;
  try {
    const order = await pool.query('SELECT * FROM orders WHERE id = $1 AND supplier_id = $2', [orderId, req.user.id]);
    if (!order.rows[0]) return res.status(404).json({ error: 'Order not found' });

    const tracking = await callDhlApi(order.rows[0], destination);
    await pool.query('UPDATE orders SET tracking_id = $1, status = $2 WHERE id = $3', [tracking.id, 'shipped', orderId]);
    res.json({ trackingId: tracking.id });
  } catch (err) {
    logger.error('Shipment creation failed:', err);
    res.status(500).json({ error: 'Shipment creation failed' });
  }
};

module.exports = { createShipment };