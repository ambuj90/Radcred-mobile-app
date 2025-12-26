const express = require('express');
const router = express.Router();
const { getBudgetAdvice, getSavingsAdvice, getDebtAdvice, getCreditAdvice, getLoanGuidance, getGeneralAdvice, submitFeedback, getHistory } = require('../controllers/aiController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.post('/budget-advice', getBudgetAdvice);
router.post('/savings-advice', getSavingsAdvice);
router.post('/debt-advice', getDebtAdvice);
router.post('/credit-advice', getCreditAdvice);
router.post('/loan-guidance', getLoanGuidance);
router.post('/general-advice', getGeneralAdvice);
router.post('/feedback', submitFeedback);
router.get('/history', getHistory);

module.exports = router;
