const express = require('express');
const { authenticateToken, requireRole, requireSubscription } = require('../middleware/authMiddleware');
const { addDrug, getDrugs } = require('../controllers/drugController');
const { getProvenance } = require('../controllers/provenanceController');

const router = express.Router();

router.post('/', authenticateToken, requireRole(['supplier']), addDrug);
router.get('/', authenticateToken, getDrugs);
router.get('/provenance/:batch_no', authenticateToken, requireSubscription(['premium', 'enterprise']), getProvenance);

module.exports = router;