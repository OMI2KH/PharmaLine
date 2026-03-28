const express = require('express');
const Joi = require('joi');
const { authenticateToken } = require('../middleware/authMiddleware');
const { pool } = require('../config/db');

const router = express.Router();

const schema = Joi.object({
  tier: Joi.string().valid('premium', 'enterprise').required(),
});

router.post('/subscribe', authenticateToken, async (req, res) => {
  const { error } = schema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });

  const { tier } = req.body;
  try {
    const existing = await pool.query('SELECT * FROM subscriptions WHERE user_id = $1 AND status = $2', [req.user.id, 'active']);
    if (existing.rows[0]) return res.status(400).json({ error: 'Active subscription exists' });

    // Trigger payment (handled in paymentController)
    res.json({ message: 'Initiate payment', tier });
  } catch (err) {
    res.status(500).json({ error: 'Subscription failed' });
  }
});

router.get('/status', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM subscriptions WHERE user_id = $1', [req.user.id]);
    res.json(result.rows[0] || { tier: 'free' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch subscription status' });
  }
});

module.exports = router;