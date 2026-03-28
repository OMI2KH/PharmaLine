const express = require('express');
const { authenticateToken, requireRole } = require('../middleware/authMiddleware');
const { initiateTelebirr, telebirrCallback, initiateWeBirr, weBirrCallback, confirmDelivery } = require('../controllers/paymentController');

const router = express.Router();

router.post('/telebirr', authenticateToken, initiateTelebirr);
router.post('/webirr', authenticateToken, initiateWeBirr);
router.post('/telebirr/callback', telebirrCallback); // Webhook, no auth
router.post('/webirr/callback', weBirrCallback); // Webhook, no auth
router.post('/confirm-delivery', authenticateToken, requireRole(['pharmacy']), confirmDelivery);

module.exports = router;