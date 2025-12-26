const { SavingsGoal, GOAL_CATEGORIES } = require('../models/SavingsGoal');
const SavingsContribution = require('../models/SavingsContribution');
const Income = require('../models/Income');
const { Expense } = require('../models/Expense');

const createGoal = async (req, res) => {
  try {
    const { name, targetAmount, currentAmount, targetDate, category, priority, autoContribute, contributionDay, color, icon } = req.body;

    if (!name || !targetAmount || !category) {
      return res.status(400).json({ message: 'Name, target amount, and category are required' });
    }

    if (!GOAL_CATEGORIES.includes(category)) {
      return res.status(400).json({ message: 'Invalid goal category' });
    }

    let monthlyTarget = null;
    if (targetDate) {
      const now = new Date();
      const target = new Date(targetDate);
      const monthsRemaining = Math.max(1, (target.getFullYear() - now.getFullYear()) * 12 + (target.getMonth() - now.getMonth()));
      const remaining = targetAmount - (currentAmount || 0);
      monthlyTarget = Math.ceil(remaining / monthsRemaining);
    }

    const goal = await SavingsGoal.create({
      userId: req.user._id,
      name,
      targetAmount,
      currentAmount: currentAmount || 0,
      targetDate,
      category,
      priority,
      monthlyTarget,
      autoContribute,
      contributionDay,
      color,
      icon
    });

    res.status(201).json({ goal });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getGoals = async (req, res) => {
  try {
    const { includeInactive } = req.query;
    const query = { userId: req.user._id };
    
    if (!includeInactive) {
      query.isActive = true;
    }

    const goals = await SavingsGoal.find(query).sort({ 
      priority: 1,
      createdAt: -1 
    });

    const sortedGoals = goals.sort((a, b) => {
      const priorityOrder = { HIGH: 0, MEDIUM: 1, LOW: 2 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });

    res.json({ goals: sortedGoals });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getGoal = async (req, res) => {
  try {
    const goal = await SavingsGoal.findOne({ _id: req.params.id, userId: req.user._id });

    if (!goal) {
      return res.status(404).json({ message: 'Goal not found' });
    }

    const contributions = await SavingsContribution.find({ goalId: goal._id })
      .sort({ date: -1 })
      .limit(50);

    const last3Months = await SavingsContribution.aggregate([
      { $match: { goalId: goal._id, date: { $gte: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000) } } },
      { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } }
    ]);

    const avgMonthlyContribution = last3Months[0] ? last3Months[0].total / 3 : 0;
    const monthsToGoal = avgMonthlyContribution > 0 ? Math.ceil(goal.remainingAmount / avgMonthlyContribution) : null;

    res.json({
      goal,
      contributions,
      stats: {
        avgMonthlyContribution: Math.round(avgMonthlyContribution * 100) / 100,
        monthsToGoalAtCurrentPace: monthsToGoal
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const updateGoal = async (req, res) => {
  try {
    const goal = await SavingsGoal.findOne({ _id: req.params.id, userId: req.user._id });

    if (!goal) {
      return res.status(404).json({ message: 'Goal not found' });
    }

    const allowedFields = ['name', 'targetAmount', 'currentAmount', 'targetDate', 'category', 'priority', 'isActive', 'autoContribute', 'contributionDay', 'color', 'icon'];
    
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        goal[field] = req.body[field];
      }
    });

    if (req.body.targetAmount !== undefined || req.body.targetDate !== undefined || req.body.currentAmount !== undefined) {
      if (goal.targetDate) {
        const now = new Date();
        const target = new Date(goal.targetDate);
        const monthsRemaining = Math.max(1, (target.getFullYear() - now.getFullYear()) * 12 + (target.getMonth() - now.getMonth()));
        goal.monthlyTarget = Math.ceil(goal.remainingAmount / monthsRemaining);
      }
    }

    await goal.save();
    res.json({ goal });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const deleteGoal = async (req, res) => {
  try {
    const { hard } = req.query;
    const goal = await SavingsGoal.findOne({ _id: req.params.id, userId: req.user._id });

    if (!goal) {
      return res.status(404).json({ message: 'Goal not found' });
    }

    if (hard === 'true') {
      await SavingsContribution.deleteMany({ goalId: goal._id });
      await goal.deleteOne();
      res.json({ message: 'Goal permanently deleted' });
    } else {
      goal.isActive = false;
      await goal.save();
      res.json({ message: 'Goal deactivated', goal });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const addContribution = async (req, res) => {
  try {
    const { goalId, amount, date, notes } = req.body;

    if (!goalId || !amount) {
      return res.status(400).json({ message: 'Goal ID and amount are required' });
    }

    const goal = await SavingsGoal.findOne({ _id: goalId, userId: req.user._id });

    if (!goal) {
      return res.status(404).json({ message: 'Goal not found' });
    }

    const contribution = await SavingsContribution.create({
      userId: req.user._id,
      goalId,
      amount,
      date: date || new Date(),
      notes
    });

    goal.currentAmount += amount;
    await goal.save();

    res.status(201).json({ contribution, goal });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getContributions = async (req, res) => {
  try {
    const { goalId, startDate, endDate, page = 1, limit = 20 } = req.query;
    const query = { userId: req.user._id };

    if (goalId) {
      query.goalId = goalId;
    }

    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await SavingsContribution.countDocuments(query);
    const contributions = await SavingsContribution.find(query)
      .populate('goalId', 'name category color')
      .sort({ date: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.json({
      contributions,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit))
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getSavingsSummary = async (req, res) => {
  try {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59);

    const [goals, monthlyIncome] = await Promise.all([
      SavingsGoal.find({ userId: req.user._id, isActive: true }),
      Income.aggregate([
        { $match: { userId: req.user._id, date: { $gte: startDate, $lte: endDate } } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ])
    ]);

    const totalSaved = goals.reduce((sum, g) => sum + g.currentAmount, 0);
    const totalTarget = goals.reduce((sum, g) => sum + g.targetAmount, 0);
    const overallProgress = totalTarget > 0 ? Math.round((totalSaved / totalTarget) * 10000) / 100 : 0;

    const byCategory = {};
    goals.forEach(g => {
      if (!byCategory[g.category]) {
        byCategory[g.category] = { count: 0, totalSaved: 0, totalTarget: 0 };
      }
      byCategory[g.category].count++;
      byCategory[g.category].totalSaved += g.currentAmount;
      byCategory[g.category].totalTarget += g.targetAmount;
    });

    const income = monthlyIncome[0]?.total || 0;
    const recommendedMonthlySavings = Math.round(income * 0.2);

    res.json({
      summary: {
        totalSaved,
        totalTarget,
        overallProgress,
        activeGoals: goals.length,
        byCategory,
        monthlyIncome: income,
        recommendedMonthlySavings
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getRecommendations = async (req, res) => {
  try {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59);

    const [incomeResult, expenseResult, goals] = await Promise.all([
      Income.aggregate([
        { $match: { userId: req.user._id, date: { $gte: startDate, $lte: endDate } } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]),
      Expense.aggregate([
        { $match: { userId: req.user._id, date: { $gte: startDate, $lte: endDate } } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]),
      SavingsGoal.find({ userId: req.user._id, isActive: true })
    ]);

    const income = incomeResult[0]?.total || 0;
    const expenses = expenseResult[0]?.total || 0;
    const monthlyExpenses = expenses;
    const targetSavings = income * 0.2;

    const recommendations = [];
    const existingCategories = goals.map(g => g.category);

    const emergencyFund = goals.find(g => g.category === 'EMERGENCY_FUND');
    const targetEmergency = monthlyExpenses * 6;

    if (!emergencyFund) {
      recommendations.push({
        priority: 1,
        category: 'EMERGENCY_FUND',
        title: 'Start an Emergency Fund',
        description: 'Build 3-6 months of expenses for financial security.',
        suggestedTarget: targetEmergency,
        suggestedMonthly: Math.round(targetEmergency / 12)
      });
    } else if (emergencyFund.currentAmount < targetEmergency) {
      recommendations.push({
        priority: 1,
        category: 'EMERGENCY_FUND',
        title: 'Grow Your Emergency Fund',
        description: `You have $${emergencyFund.currentAmount.toFixed(2)} saved. Target is $${targetEmergency.toFixed(2)} (6 months expenses).`,
        suggestedTarget: targetEmergency,
        currentAmount: emergencyFund.currentAmount,
        suggestedMonthly: Math.round((targetEmergency - emergencyFund.currentAmount) / 12)
      });
    }

    if (!existingCategories.includes('RETIREMENT_401K')) {
      recommendations.push({
        priority: 2,
        category: 'RETIREMENT_401K',
        title: 'Maximize 401(k) Match',
        description: 'Contribute enough to get your full employer match - it\'s free money.',
        suggestedMonthly: Math.round(income * 0.06)
      });
    }

    if (!existingCategories.includes('MEDICAL_HSA')) {
      recommendations.push({
        priority: 3,
        category: 'MEDICAL_HSA',
        title: 'Fund Your HSA',
        description: 'HSA offers triple tax advantages. 2024 limit: $4,150 individual, $8,300 family.',
        suggestedTarget: 4150,
        suggestedMonthly: 346
      });
    }

    if (!existingCategories.includes('RETIREMENT_IRA') && !existingCategories.includes('RETIREMENT_ROTH_IRA')) {
      recommendations.push({
        priority: 4,
        category: 'RETIREMENT_ROTH_IRA',
        title: 'Open a Roth IRA',
        description: 'Tax-free growth and withdrawals in retirement. 2024 limit: $7,000.',
        suggestedTarget: 7000,
        suggestedMonthly: 583
      });
    }

    res.json({
      recommendations,
      financialSnapshot: {
        monthlyIncome: income,
        monthlyExpenses: expenses,
        availableForSavings: income - expenses,
        targetSavingsRate: 20,
        suggestedMonthlySavings: targetSavings
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  createGoal,
  getGoals,
  getGoal,
  updateGoal,
  deleteGoal,
  addContribution,
  getContributions,
  getSavingsSummary,
  getRecommendations
};
