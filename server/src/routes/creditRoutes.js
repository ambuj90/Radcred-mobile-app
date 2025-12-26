const express = require('express');
const router = express.Router();
const { saveHabits, getHabits, calculateRiskScore, getDTI, getUtilization, getGuidance } = require('../controllers/creditController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.post('/habits', saveHabits);
router.get('/habits', getHabits);
router.get('/risk-score', calculateRiskScore);
router.get('/dti', getDTI);
router.get('/utilization', getUtilization);
router.get('/guidance', getGuidance);

module.exports = router;
