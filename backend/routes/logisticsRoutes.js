const express = require('express');
const { authenticateToken, requireRole } = require('../middleware/authMiddleware');
const { createShipment } = require('../controllers/logisticsController');

const router = express.Router();

router.post('/create-shipment', authenticateToken, requireRole(['supplier']), createShipment);

module.exports = router;