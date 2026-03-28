const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');

const authenticateToken = async (req, res, next) => {
  const token = req.headers['authorization']?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Token required' });

  jwt.verify(token, process.env.JWT_SECRET, async (err, user) => {
    if (err) return res.status(403).json({ error: 'Invalid token' });
    const result = await pool.query(
      'SELECT u.*, s.tier FROM users u LEFT JOIN subscriptions s ON u.subscription_id = s.id WHERE u.id = $1',
      [user.id]
    );
    if (!result.rows[0]) return res.status(401).json({ error: 'User not found' });
    req.user = result.rows[0];
    next();
  });
};

const requireRole = (roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) return res.status(403).json({ error: 'Insufficient permissions' });
  next();
};

const requireSubscription = (tiers) => (req, res, next) => {
  if (!req.user.tier || !tiers.includes(req.user.tier)) {
    return res.status(403).json({ error: 'Premium subscription required' });
  }
  next();
};

module.exports = { authenticateToken, requireRole, requireSubscription, errorHandler: (err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({ error: err.message || 'Internal Server Error' });
}};