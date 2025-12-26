const Income = require('../models/Income');
const { Expense } = require('../models/Expense');

const getMonthlyCashflow = async (req, res) => {
  try {
    const now = new Date();
    const year = parseInt(req.query.year) || now.getFullYear();
    const month = parseInt(req.query.month) || now.getMonth() + 1;

    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59);

    const [incomeResult, expenseResult] = await Promise.all([
      Income.aggregate([
        { $match: { userId: req.user._id, date: { $gte: startDate, $lte: endDate } } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]),
      Expense.aggregate([
        { $match: { userId: req.user._id, date: { $gte: startDate, $lte: endDate } } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ])
    ]);

    const income = incomeResult[0]?.total || 0;
    const expenses = expenseResult[0]?.total || 0;
    const netCashflow = income - expenses;
    const savingsRate = income > 0 ? Math.round((netCashflow / income) * 10000) / 100 : 0;

    res.json({
      income,
      expenses,
      netCashflow,
      savingsRate,
      month,
      year
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getBudgetAnalysis = async (req, res) => {
  try {
    const now = new Date();
    const year = parseInt(req.query.year) || now.getFullYear();
    const month = parseInt(req.query.month) || now.getMonth() + 1;

    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59);

    const [incomeResult, essentialResult, nonEssentialResult] = await Promise.all([
      Income.aggregate([
        { $match: { userId: req.user._id, date: { $gte: startDate, $lte: endDate } } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]),
      Expense.aggregate([
        { $match: { userId: req.user._id, date: { $gte: startDate, $lte: endDate }, isEssential: true } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]),
      Expense.aggregate([
        { $match: { userId: req.user._id, date: { $gte: startDate, $lte: endDate }, isEssential: false } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ])
    ]);

    const income = incomeResult[0]?.total || 0;
    const needs = essentialResult[0]?.total || 0;
    const wants = nonEssentialResult[0]?.total || 0;
    const savings = income - needs - wants;

    const needsPercentage = income > 0 ? Math.round((needs / income) * 10000) / 100 : 0;
    const wantsPercentage = income > 0 ? Math.round((wants / income) * 10000) / 100 : 0;
    const savingsPercentage = income > 0 ? Math.round((savings / income) * 10000) / 100 : 0;

    const getStatus = (actual, target, isLowerBetter = false) => {
      if (isLowerBetter) {
        if (actual <= target) return 'on_track';
        return 'over';
      }
      if (actual >= target) return 'on_track';
      if (actual < target - 5) return 'under';
      return 'on_track';
    };

    const recommendations = [];

    if (needsPercentage > 50) {
      recommendations.push('Your essential expenses exceed 50% of income. Consider reducing housing or utility costs.');
    }
    if (wantsPercentage > 30) {
      recommendations.push('Discretionary spending is above 30%. Look for areas to cut back on non-essential purchases.');
    }
    if (savingsPercentage < 20) {
      recommendations.push('Your savings rate is below the recommended 20%. Try to increase income or reduce expenses.');
    }
    if (savingsPercentage < 10) {
      recommendations.push('Warning: Savings rate is critically low. Prioritize building an emergency fund.');
    }
    if (savings < 0) {
      recommendations.push('Alert: You are spending more than you earn. Immediate action needed to balance your budget.');
    }

    res.json({
      income,
      month,
      year,
      needs: {
        amount: needs,
        percentage: needsPercentage,
        target: 50,
        status: getStatus(needsPercentage, 50, true)
      },
      wants: {
        amount: wants,
        percentage: wantsPercentage,
        target: 30,
        status: getStatus(wantsPercentage, 30, true)
      },
      savings: {
        amount: savings,
        percentage: savingsPercentage,
        target: 20,
        status: getStatus(savingsPercentage, 20, false)
      },
      recommendations
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getAlerts = async (req, res) => {
  try {
    const now = new Date();
    const year = parseInt(req.query.year) || now.getFullYear();
    const month = parseInt(req.query.month) || now.getMonth() + 1;

    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59);

    const [incomeResult, expenseResult, categoryBreakdown] = await Promise.all([
      Income.aggregate([
        { $match: { userId: req.user._id, date: { $gte: startDate, $lte: endDate } } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]),
      Expense.aggregate([
        { $match: { userId: req.user._id, date: { $gte: startDate, $lte: endDate } } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]),
      Expense.aggregate([
        { $match: { userId: req.user._id, date: { $gte: startDate, $lte: endDate } } },
        { $addFields: { categoryGroup: { $arrayElemAt: [{ $split: ['$category', '_'] }, 0] } } },
        { $group: { _id: '$categoryGroup', total: { $sum: '$amount' } } }
      ])
    ]);

    const income = incomeResult[0]?.total || 0;
    const expenses = expenseResult[0]?.total || 0;
    const netCashflow = income - expenses;
    const savingsRate = income > 0 ? (netCashflow / income) * 100 : 0;

    const alerts = [];

    if (expenses > income) {
      alerts.push({
        type: 'overspending',
        severity: 'critical',
        message: `You spent $${(expenses - income).toFixed(2)} more than you earned this month.`,
        suggestion: 'Review your expenses immediately and identify areas to cut back.'
      });
    } else if (expenses > income * 0.9) {
      alerts.push({
        type: 'high_spending',
        severity: 'warning',
        message: `Your expenses are ${Math.round((expenses / income) * 100)}% of your income.`,
        suggestion: 'Consider reducing discretionary spending to increase savings.'
      });
    }

    if (savingsRate < 10 && savingsRate >= 0) {
      alerts.push({
        type: 'low_savings',
        severity: 'warning',
        message: `Your savings rate is only ${savingsRate.toFixed(1)}%.`,
        suggestion: 'Aim for at least 10-20% savings rate. Set up automatic transfers to savings.'
      });
    }

    categoryBreakdown.forEach(cat => {
      const categoryPercentage = expenses > 0 ? (cat.total / expenses) * 100 : 0;
      if (categoryPercentage > 30 && cat._id !== 'HOUSING') {
        alerts.push({
          type: 'category_overspending',
          severity: 'info',
          message: `${cat._id} spending is ${categoryPercentage.toFixed(1)}% of total expenses.`,
          suggestion: `Review ${cat._id.toLowerCase()} expenses for potential savings.`
        });
      }
    });

    res.json({ alerts, month, year });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getCashflowTrends = async (req, res) => {
  try {
    const now = new Date();
    const months = parseInt(req.query.months) || 6;
    const trends = [];

    for (let i = months - 1; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const year = date.getFullYear();
      const month = date.getMonth() + 1;

      const startDate = new Date(year, month - 1, 1);
      const endDate = new Date(year, month, 0, 23, 59, 59);

      const [incomeResult, expenseResult] = await Promise.all([
        Income.aggregate([
          { $match: { userId: req.user._id, date: { $gte: startDate, $lte: endDate } } },
          { $group: { _id: null, total: { $sum: '$amount' } } }
        ]),
        Expense.aggregate([
          { $match: { userId: req.user._id, date: { $gte: startDate, $lte: endDate } } },
          { $group: { _id: null, total: { $sum: '$amount' } } }
        ])
      ]);

      const income = incomeResult[0]?.total || 0;
      const expenses = expenseResult[0]?.total || 0;

      trends.push({
        month,
        year,
        monthName: date.toLocaleString('en-US', { month: 'short' }),
        income,
        expenses,
        netCashflow: income - expenses
      });
    }

    res.json({ trends });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  getMonthlyCashflow,
  getBudgetAnalysis,
  getAlerts,
  getCashflowTrends
};
