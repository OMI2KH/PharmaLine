const express = require('express');
const { authenticateToken } = require('../middleware/authMiddleware');
const { addPoints, redeemPoints } = require('../controllers/userController');

const router = express.Router();

router.post('/rewards/add', authenticateToken, addPoints);
router.post('/rewards/redeem', authenticateToken, redeemPoints);

module.exports = router;