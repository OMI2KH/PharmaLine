const express = require('express');
const { authenticateToken } = require('../middleware/authMiddleware');
const { subscribe, getSubscriptionStatus } = require('../controllers/subscriptionController');

const router = express.Router();

router.post('/subscribe', authenticateToken, subscribe);
router.get('/status', authenticateToken, getSubscriptionStatus);

module.exports = router;