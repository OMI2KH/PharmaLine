const express = require('express');
const { authenticateToken, requireSubscription } = require('../middleware/authMiddleware');
const { getDemand } = require('../controllers/analyticsController');

const router = express.Router();

router.get('/demand', authenticateToken, requireSubscription(['premium', 'enterprise']), getDemand);

module.exports = router;