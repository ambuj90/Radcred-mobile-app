const Income = require('../models/Income');
const { INCOME_SOURCES } = require('../config/constants');

const addIncome = async (req, res) => {
  try {
    const { amount, source, description, date, isRecurring, recurringDay, isGrossAmount } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({ message: 'Amount must be greater than 0' });
    }

    if (!source || !INCOME_SOURCES.includes(source)) {
      return res.status(400).json({ message: 'Invalid income source' });
    }

    if (!date) {
      return res.status(400).json({ message: 'Date is required' });
    }

    const income = await Income.create({
      userId: req.user._id,
      amount,
      source,
      description,
      date,
      isRecurring,
      recurringDay,
      isGrossAmount
    });

    res.status(201).json({ income });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getIncomes = async (req, res) => {
  try {
    const { month, year, source } = req.query;
    const query = { userId: req.user._id };

    if (month && year) {
      const startDate = new Date(year, month - 1, 1);
      const endDate = new Date(year, month, 0, 23, 59, 59);
      query.date = { $gte: startDate, $lte: endDate };
    } else if (year) {
      const startDate = new Date(year, 0, 1);
      const endDate = new Date(year, 11, 31, 23, 59, 59);
      query.date = { $gte: startDate, $lte: endDate };
    }

    if (source) {
      query.source = source;
    }

    const incomes = await Income.find(query).sort({ date: -1 });
    res.json({ incomes });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getIncome = async (req, res) => {
  try {
    const income = await Income.findOne({ _id: req.params.id, userId: req.user._id });
    
    if (!income) {
      return res.status(404).json({ message: 'Income not found' });
    }

    res.json({ income });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const updateIncome = async (req, res) => {
  try {
    const allowedFields = ['amount', 'source', 'description', 'date', 'isRecurring', 'recurringDay', 'isGrossAmount'];
    
    const income = await Income.findOne({ _id: req.params.id, userId: req.user._id });
    
    if (!income) {
      return res.status(404).json({ message: 'Income not found' });
    }

    if (req.body.amount !== undefined && req.body.amount <= 0) {
      return res.status(400).json({ message: 'Amount must be greater than 0' });
    }

    if (req.body.source && !INCOME_SOURCES.includes(req.body.source)) {
      return res.status(400).json({ message: 'Invalid income source' });
    }

    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        income[field] = req.body[field];
      }
    });

    await income.save();
    res.json({ income });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const deleteIncome = async (req, res) => {
  try {
    const income = await Income.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    
    if (!income) {
      return res.status(404).json({ message: 'Income not found' });
    }

    res.json({ message: 'Income deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getIncomeSummary = async (req, res) => {
  try {
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();

    const monthStart = new Date(currentYear, currentMonth, 1);
    const monthEnd = new Date(currentYear, currentMonth + 1, 0, 23, 59, 59);
    const yearStart = new Date(currentYear, 0, 1);
    const yearEnd = new Date(currentYear, 11, 31, 23, 59, 59);

    const [monthlyTotal, yearlyTotal, bySource] = await Promise.all([
      Income.aggregate([
        { $match: { userId: req.user._id, date: { $gte: monthStart, $lte: monthEnd } } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]),
      Income.aggregate([
        { $match: { userId: req.user._id, date: { $gte: yearStart, $lte: yearEnd } } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]),
      Income.aggregate([
        { $match: { userId: req.user._id, date: { $gte: yearStart, $lte: yearEnd } } },
        { $group: { _id: '$source', total: { $sum: '$amount' } } },
        { $sort: { total: -1 } }
      ])
    ]);

    res.json({
      summary: {
        currentMonth: {
          total: monthlyTotal[0]?.total || 0,
          month: currentMonth + 1,
          year: currentYear
        },
        currentYear: {
          total: yearlyTotal[0]?.total || 0,
          year: currentYear
        },
        bySource: bySource.map(item => ({
          source: item._id,
          total: item.total
        }))
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  addIncome,
  getIncomes,
  getIncome,
  updateIncome,
  deleteIncome,
  getIncomeSummary
};
