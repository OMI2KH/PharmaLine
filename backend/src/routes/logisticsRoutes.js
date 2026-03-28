const express = require('express');
const Joi = require('joi');
const { authenticateToken, requireRole } = require('../middleware/authMiddleware');
const { pool } = require('../config/db');
const axios = require('axios');

const router = express.Router();

const schema = Joi.object({
  orderId: Joi.number().required(),
  destination: Joi.string().required(),
});

const callDhlApi = async (order, destination) => {
  // Simulated DHL API call
  return { id: `DHL_${Date.now()}`, status: 'shipped' };
};

router.post('/ship', authenticateToken, requireRole(['supplier']), async (req, res) => {
  const { error } = schema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });

  const { orderId, destination } = req.body;
  try {
    const order = await pool.query('SELECT * FROM orders WHERE id = $1 AND supplier_id = $2', [orderId, req.user.id]);
    if (!order.rows[0]) return res.status(404).json({ error: 'Order not found' });

    const tracking = await callDhlApi(order.rows[0], destination);
    await pool.query('INSERT INTO shipments (order_id, tracking_id, status) VALUES ($1, $2, $3)', [orderId, tracking.id, tracking.status]);
    await pool.query('UPDATE orders SET status = $1 WHERE id = $2', ['shipped', orderId]);
    res.json({ trackingId: tracking.id });
  } catch (err) {
    res.status(500).json({ error: 'Shipment creation failed' });
  }
});

router.get('/track/:orderId', authenticateToken, async (req, res) => {
  const { orderId } = req.params;
  try {
    const result = await pool.query('SELECT * FROM shipments WHERE order_id = $1', [orderId]);
    if (!result.rows[0]) return res.status(404).json({ error: 'Shipment not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch tracking' });
  }
});

module.exports = router;