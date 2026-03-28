const express = require('express');
const { authenticateToken, requireRole } = require('../middleware/authMiddleware');
const { createOrder, createBulkOrder } = require('../controllers/orderController');

const router = express.Router();

router.post('/', authenticateToken, requireRole(['pharmacy']), createOrder);
router.post('/bulk', authenticateToken, requireRole(['pharmacy', 'admin']), createBulkOrder);

module.exports = router;