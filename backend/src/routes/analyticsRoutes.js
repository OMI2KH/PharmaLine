const express = require('express');
const { authenticateToken, requireSubscription } = require('../middleware/authMiddleware');
const { pool } = require('../config/db');

const router = express.Router();

router.get('/demand', authenticateToken, requireSubscription(['premium', 'enterprise']), async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT p.name, COUNT(o.id) as order_count, AVG(o.quantity) as avg_quantity FROM products p JOIN orders o ON p.id = o.product_id GROUP BY p.name'
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch analytics' });
  }
});

module.exports = router;