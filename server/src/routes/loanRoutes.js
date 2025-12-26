const express = require('express');
const router = express.Router();
const { 
  calculateEMI, 
  checkAffordability, 
  getEligibility, 
  compareLoan, 
  getRecommendation, 
  getImpactAnalysis, 
  getLoanTypes,
  submitLoanApplication,
  getMyLoanApplications,
  getLoanApplicationById,
  withdrawLoanApplication
} = require('../controllers/loanController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.post('/emi-calculator', calculateEMI);
router.post('/affordability', checkAffordability);
router.post('/eligibility', getEligibility);
router.post('/compare', compareLoan);
router.post('/recommendation', getRecommendation);
router.post('/impact-analysis', getImpactAnalysis);
router.get('/types', getLoanTypes);

router.post('/applications', submitLoanApplication);
router.get('/applications', getMyLoanApplications);
router.get('/applications/:id', getLoanApplicationById);
router.patch('/applications/:id/withdraw', withdrawLoanApplication);

module.exports = router;
