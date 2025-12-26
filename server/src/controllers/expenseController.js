const { Expense, EXPENSE_CATEGORIES } = require('../models/Expense');

const ESSENTIAL_CATEGORIES = [
  'HOUSING_RENT', 'HOUSING_MORTGAGE', 'HOUSING_PROPERTY_TAX', 'HOUSING_HOA', 'HOUSING_INSURANCE', 'HOUSING_MAINTENANCE',
  'UTILITIES_ELECTRIC', 'UTILITIES_GAS', 'UTILITIES_WATER', 'UTILITIES_INTERNET', 'UTILITIES_PHONE',
  'TRANSPORT_CAR_PAYMENT', 'TRANSPORT_INSURANCE', 'TRANSPORT_GAS', 'TRANSPORT_MAINTENANCE', 'TRANSPORT_PARKING', 'TRANSPORT_TRANSIT', 'TRANSPORT_RIDESHARE',
  'FOOD_GROCERIES',
  'HEALTHCARE_INSURANCE', 'HEALTHCARE_DOCTOR', 'HEALTHCARE_PRESCRIPTIONS', 'HEALTHCARE_DENTAL', 'HEALTHCARE_VISION', 'HEALTHCARE_HSA',
  'INSURANCE_LIFE', 'INSURANCE_DISABILITY'
];

const addExpense = async (req, res) => {
  try {
    const { amount, category, subcategory, description, date, isRecurring, recurringDay, paymentMethod, isEssential, isTaxDeductible } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({ message: 'Amount must be greater than 0' });
    }

    if (!category || !EXPENSE_CATEGORIES.includes(category)) {
      return res.status(400).json({ message: 'Invalid expense category' });
    }

    if (!date) {
      return res.status(400).json({ message: 'Date is required' });
    }

    const autoIsEssential = isEssential !== undefined ? isEssential : ESSENTIAL_CATEGORIES.includes(category);

    const expense = await Expense.create({
      userId: req.user._id,
      amount,
      category,
      subcategory,
      description,
      date,
      isRecurring,
      recurringDay,
      paymentMethod,
      isEssential: autoIsEssential,
      isTaxDeductible
    });

    res.status(201).json({ expense });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getExpenses = async (req, res) => {
  try {
    const { month, year, category, startDate, endDate, page = 1, limit = 20 } = req.query;
    const query = { userId: req.user._id };

    if (startDate && endDate) {
      query.date = { $gte: new Date(startDate), $lte: new Date(endDate) };
    } else if (month && year) {
      const start = new Date(year, month - 1, 1);
      const end = new Date(year, month, 0, 23, 59, 59);
      query.date = { $gte: start, $lte: end };
    } else if (year) {
      const start = new Date(year, 0, 1);
      const end = new Date(year, 11, 31, 23, 59, 59);
      query.date = { $gte: start, $lte: end };
    }

    if (category) {
      query.category = category;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Expense.countDocuments(query);
    const expenses = await Expense.find(query)
      .sort({ date: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.json({
      expenses,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit))
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getExpense = async (req, res) => {
  try {
    const expense = await Expense.findOne({ _id: req.params.id, userId: req.user._id });
    
    if (!expense) {
      return res.status(404).json({ message: 'Expense not found' });
    }

    res.json({ expense });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const updateExpense = async (req, res) => {
  try {
    const allowedFields = ['amount', 'category', 'subcategory', 'description', 'date', 'isRecurring', 'recurringDay', 'paymentMethod', 'isEssential', 'isTaxDeductible'];
    
    const expense = await Expense.findOne({ _id: req.params.id, userId: req.user._id });
    
    if (!expense) {
      return res.status(404).json({ message: 'Expense not found' });
    }

    if (req.body.amount !== undefined && req.body.amount <= 0) {
      return res.status(400).json({ message: 'Amount must be greater than 0' });
    }

    if (req.body.category && !EXPENSE_CATEGORIES.includes(req.body.category)) {
      return res.status(400).json({ message: 'Invalid expense category' });
    }

    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        expense[field] = req.body[field];
      }
    });

    await expense.save();
    res.json({ expense });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const deleteExpense = async (req, res) => {
  try {
    const expense = await Expense.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    
    if (!expense) {
      return res.status(404).json({ message: 'Expense not found' });
    }

    res.json({ message: 'Expense deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getExpenseSummary = async (req, res) => {
  try {
    const now = new Date();
    const year = parseInt(req.query.year) || now.getFullYear();
    const month = parseInt(req.query.month) || now.getMonth() + 1;

    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59);

    const matchQuery = { userId: req.user._id, date: { $gte: startDate, $lte: endDate } };

    const [total, byGroup, byPayment, essentialSplit] = await Promise.all([
      Expense.aggregate([
        { $match: matchQuery },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]),
      Expense.aggregate([
        { $match: matchQuery },
        { $addFields: { categoryGroup: { $arrayElemAt: [{ $split: ['$category', '_'] }, 0] } } },
        { $group: { _id: '$categoryGroup', total: { $sum: '$amount' } } },
        { $sort: { total: -1 } }
      ]),
      Expense.aggregate([
        { $match: matchQuery },
        { $group: { _id: '$paymentMethod', total: { $sum: '$amount' } } },
        { $sort: { total: -1 } }
      ]),
      Expense.aggregate([
        { $match: matchQuery },
        { $group: { _id: '$isEssential', total: { $sum: '$amount' } } }
      ])
    ]);

    const essentialTotal = essentialSplit.find(e => e._id === true)?.total || 0;
    const nonEssentialTotal = essentialSplit.find(e => e._id === false)?.total || 0;

    res.json({
      summary: {
        month,
        year,
        total: total[0]?.total || 0,
        byCategoryGroup: byGroup.map(g => ({ group: g._id, total: g.total })),
        byPaymentMethod: byPayment.map(p => ({ method: p._id || 'Not specified', total: p.total })),
        essential: essentialTotal,
        nonEssential: nonEssentialTotal
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getExpensesByCategory = async (req, res) => {
  try {
    const now = new Date();
    const year = parseInt(req.query.year) || now.getFullYear();
    const month = parseInt(req.query.month) || now.getMonth() + 1;

    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59);

    const expenses = await Expense.aggregate([
      { $match: { userId: req.user._id, date: { $gte: startDate, $lte: endDate } } },
      { $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 } } },
      { $sort: { total: -1 } }
    ]);

    const grandTotal = expenses.reduce((sum, e) => sum + e.total, 0);

    const result = expenses.map(e => ({
      category: e._id,
      total: e.total,
      count: e.count,
      percentage: grandTotal > 0 ? Math.round((e.total / grandTotal) * 10000) / 100 : 0
    }));

    res.json({ expenses: result, grandTotal });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  addExpense,
  getExpenses,
  getExpense,
  updateExpense,
  deleteExpense,
  getExpenseSummary,
  getExpensesByCategory
};
