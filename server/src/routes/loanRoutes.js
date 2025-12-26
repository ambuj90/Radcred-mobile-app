const express = require('express');
const router = express.Router();
const { calculateEMI, checkAffordability, getEligibility, compareLoan, getRecommendation, getImpactAnalysis, getLoanTypes } = require('../controllers/loanController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.post('/emi-calculator', calculateEMI);
router.post('/affordability', checkAffordability);
router.post('/eligibility', getEligibility);
router.post('/compare', compareLoan);
router.post('/recommendation', getRecommendation);
router.post('/impact-analysis', getImpactAnalysis);
router.get('/types', getLoanTypes);

module.exports = router;
