const { pool } = require('../config/db');

const addPoints = async (req, res) => {
  const { action, points } = req.body;
  try {
    await pool.query('INSERT INTO rewards (user_id, action, points) VALUES ($1, $2, $3)', [req.user.id, action, points]);
    res.json({ message: 'Points added' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to add points' });
  }
};

const redeemPoints = async (req, res) => {
  const { points } = req.body;
  try {
    const totalPoints = await pool.query('SELECT SUM(points) as total FROM rewards WHERE user_id = $1', [req.user.id]);
    if (totalPoints.rows[0].total < points) return res.status(400).json({ error: 'Insufficient points' });

    // Example: 100 points = 100 ETB discount on next order
    const discount = points; // 1 point = 1 ETB
    await pool.query('INSERT INTO rewards (user_id, action, points) VALUES ($1, $2, $3)', [req.user.id, 'redeem', -points]);
    res.json({ message: `Redeemed ${points} points for ${discount} ETB discount` });
  } catch (err) {
    res.status(500).json({ error: 'Failed to redeem points' });
  }
};

module.exports = { addPoints, redeemPoints };