const express = require('express');
const { authenticateToken, requireRole } = require('../middleware/authMiddleware');
const { approvePharmacy, autoVerify } = require('../controllers/pharmacyController');

const router = express.Router();

router.post('/approve/:id', authenticateToken, requireRole(['admin']), approvePharmacy);
router.post('/verify-auto', authenticateToken, requireRole(['pharmacy', 'supplier']), autoVerify);

module.exports = router;