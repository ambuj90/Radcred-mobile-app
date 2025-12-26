const aiService = require('../services/aiService');
const AILog = require('../models/AILog');
const User = require('../models/User');
const Income = require('../models/Income');
const { Expense } = require('../models/Expense');
const { Debt } = require('../models/Debt');
const { SavingsGoal } = require('../models/SavingsGoal');
const CreditHabit = require('../models/CreditHabit');

const buildContext = async (userId) => {
  const now = new Date();
  const threeMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 3, 1);

  const [user, incomes, expenses, debts, savingsGoals, creditHabits] = await Promise.all([
    User.findById(userId),
    Income.find({ userId, date: { $gte: threeMonthsAgo } }),
    Expense.find({ userId, date: { $gte: threeMonthsAgo } }),
    Debt.find({ userId, status: { $nin: ['PAID_OFF', 'CLOSED'] } }),
    SavingsGoal.find({ userId, isActive: true }),
    CreditHabit.findOne({ userId })
  ]);

  return aiService.buildUserContext(user, incomes, expenses, debts, savingsGoals, creditHabits);
};

const getBudgetAdvice = async (req, res) => {
  try {
    const context = await buildContext(req.user._id);
    const response = await aiService.getBudgetAdvice(context);

    await AILog.create({
      userId: req.user._id,
      type: 'budget',
      request: context.substring(0, 500),
      response
    });

    res.json(response);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getSavingsAdvice = async (req, res) => {
  try {
    const context = await buildContext(req.user._id);
    const response = await aiService.getSavingsAdvice(context);

    await AILog.create({
      userId: req.user._id,
      type: 'savings',
      request: context.substring(0, 500),
      response
    });

    res.json(response);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getDebtAdvice = async (req, res) => {
  try {
    const context = await buildContext(req.user._id);
    const response = await aiService.getDebtAdvice(context);

    await AILog.create({
      userId: req.user._id,
      type: 'debt',
      request: context.substring(0, 500),
      response
    });

    res.json(response);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getCreditAdvice = async (req, res) => {
  try {
    const context = await buildContext(req.user._id);
    const response = await aiService.getCreditAdvice(context);

    await AILog.create({
      userId: req.user._id,
      type: 'credit',
      request: context.substring(0, 500),
      response
    });

    res.json(response);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getLoanGuidance = async (req, res) => {
  try {
    const { loanPurpose, desiredAmount } = req.body;

    if (!loanPurpose || !desiredAmount) {
      return res.status(400).json({ message: 'Loan purpose and desired amount are required' });
    }

    const context = await buildContext(req.user._id);
    const response = await aiService.getLoanGuidance(context, loanPurpose, desiredAmount);

    await AILog.create({
      userId: req.user._id,
      type: 'loan',
      request: `${loanPurpose}: $${desiredAmount} - ${context.substring(0, 300)}`,
      response
    });

    res.json(response);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getGeneralAdvice = async (req, res) => {
  try {
    const context = await buildContext(req.user._id);
    const response = await aiService.getGeneralAdvice(context);

    await AILog.create({
      userId: req.user._id,
      type: 'general',
      request: context.substring(0, 500),
      response
    });

    res.json(response);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const submitFeedback = async (req, res) => {
  try {
    const { recommendationId, helpful, comment } = req.body;

    if (!recommendationId) {
      return res.status(400).json({ message: 'Recommendation ID is required' });
    }

    const log = await AILog.findOneAndUpdate(
      { _id: recommendationId, userId: req.user._id },
      {
        feedback: {
          helpful,
          comment,
          submittedAt: new Date()
        }
      },
      { new: true }
    );

    if (!log) {
      return res.status(404).json({ message: 'Recommendation not found' });
    }

    res.json({ message: 'Feedback submitted successfully', log });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getHistory = async (req, res) => {
  try {
    const { type, page = 1, limit = 10 } = req.query;
    const query = { userId: req.user._id };

    if (type) {
      query.type = type;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await AILog.countDocuments(query);
    const logs = await AILog.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.json({
      logs,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit))
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  getBudgetAdvice,
  getSavingsAdvice,
  getDebtAdvice,
  getCreditAdvice,
  getLoanGuidance,
  getGeneralAdvice,
  submitFeedback,
  getHistory
};
