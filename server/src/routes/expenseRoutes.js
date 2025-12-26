const express = require('express');
const router = express.Router();
const { addExpense, getExpenses, getExpense, updateExpense, deleteExpense, getExpenseSummary, getExpensesByCategory } = require('../controllers/expenseController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.post('/', addExpense);
router.get('/', getExpenses);
router.get('/summary', getExpenseSummary);
router.get('/by-category', getExpensesByCategory);
router.get('/:id', getExpense);
router.put('/:id', updateExpense);
router.delete('/:id', deleteExpense);

module.exports = router;
