const express = require('express');
const { authenticateToken, requireRole, requireSubscription } = require('../middleware/authMiddleware');
const { addDrug, getDrugs, getDrugProvenance } = require('../controllers/drugController');

const router = express.Router();

router.post('/', authenticateToken, requireRole(['supplier']), addDrug);
router.get('/', authenticateToken, getDrugs);
router.get('/provenance/:batchNo', authenticateToken, requireSubscription(['premium', 'enterprise']), getDrugProvenance);

module.exports = router;