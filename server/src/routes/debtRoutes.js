const express = require('express');
const router = express.Router();
const { addDebt, getDebts, getDebt, updateDebt, deleteDebt, getDebtSummary, getPayoffPlan } = require('../controllers/debtController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.post('/', addDebt);
router.get('/', getDebts);
router.get('/summary', getDebtSummary);
router.get('/payoff-plan', getPayoffPlan);
router.get('/:id', getDebt);
router.put('/:id', updateDebt);
router.delete('/:id', deleteDebt);

module.exports = router;
