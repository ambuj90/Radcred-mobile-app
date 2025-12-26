const express = require('express');
const router = express.Router();
const { getMonthlyCashflow, getBudgetAnalysis, getAlerts, getCashflowTrends } = require('../controllers/cashflowController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/monthly', getMonthlyCashflow);
router.get('/budget-analysis', getBudgetAnalysis);
router.get('/alerts', getAlerts);
router.get('/trends', getCashflowTrends);

module.exports = router;
