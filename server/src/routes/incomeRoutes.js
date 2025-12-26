const express = require('express');
const router = express.Router();
const { addIncome, getIncomes, getIncome, updateIncome, deleteIncome, getIncomeSummary } = require('../controllers/incomeController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.post('/', addIncome);
router.get('/', getIncomes);
router.get('/summary', getIncomeSummary);
router.get('/:id', getIncome);
router.put('/:id', updateIncome);
router.delete('/:id', deleteIncome);

module.exports = router;
