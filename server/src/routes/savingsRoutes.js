const express = require('express');
const router = express.Router();
const { createGoal, getGoals, getGoal, updateGoal, deleteGoal, addContribution, getContributions, getSavingsSummary, getRecommendations } = require('../controllers/savingsController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.post('/goals', createGoal);
router.get('/goals', getGoals);
router.get('/goals/:id', getGoal);
router.put('/goals/:id', updateGoal);
router.delete('/goals/:id', deleteGoal);
router.post('/contribute', addContribution);
router.get('/contributions', getContributions);
router.get('/summary', getSavingsSummary);
router.get('/recommendations', getRecommendations);

module.exports = router;
