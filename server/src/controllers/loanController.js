const loanService = require('../services/loanService');
const aiService = require('../services/aiService');
const User = require('../models/User');
const Income = require('../models/Income');
const { Expense } = require('../models/Expense');
const { Debt } = require('../models/Debt');
const { SavingsGoal } = require('../models/SavingsGoal');
const CreditHabit = require('../models/CreditHabit');
const LoanApplication = require('../models/LoanApplication');

const calculateEMI = async (req, res) => {
  try {
    const { amount, rate, term } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({ message: 'Valid loan amount is required' });
    }
    if (rate === undefined || rate < 0) {
      return res.status(400).json({ message: 'Valid interest rate is required' });
    }
    if (!term || term <= 0) {
      return res.status(400).json({ message: 'Valid term in months is required' });
    }

    const result = loanService.calculateEMI(amount, rate, term);
    res.json(result);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const checkAffordability = async (req, res) => {
  try {
    const { targetDTI } = req.body;
    const now = new Date();
    const startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    const endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

    const [incomeResult, expenseResult, debts] = await Promise.all([
      Income.aggregate([
        { $match: { userId: req.user._id, date: { $gte: startDate, $lte: endDate } } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]),
      Expense.aggregate([
        { $match: { userId: req.user._id, date: { $gte: startDate, $lte: endDate } } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]),
      Debt.find({ userId: req.user._id, status: { $nin: ['PAID_OFF', 'CLOSED'] } })
    ]);

    const monthlyIncome = incomeResult[0]?.total || 0;
    const monthlyExpenses = expenseResult[0]?.total || 0;
    const existingDebtPayments = debts.reduce((sum, d) => sum + (d.monthlyPayment || d.minimumPayment || 0), 0);

    const result = loanService.calculateAffordability(
      monthlyIncome,
      monthlyExpenses,
      existingDebtPayments,
      targetDTI || 0.36
    );

    res.json({
      ...result,
      monthlyIncome,
      monthlyExpenses,
      existingDebtPayments
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getEligibility = async (req, res) => {
  try {
    const { loanType, desiredAmount, termMonths } = req.body;

    if (!loanType) {
      return res.status(400).json({ message: 'Loan type is required' });
    }
    if (!desiredAmount || desiredAmount <= 0) {
      return res.status(400).json({ message: 'Valid desired amount is required' });
    }
    if (!termMonths || termMonths <= 0) {
      return res.status(400).json({ message: 'Valid term in months is required' });
    }

    const now = new Date();
    const startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    const endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

    const [user, incomes, debts] = await Promise.all([
      User.findById(req.user._id),
      Income.find({ userId: req.user._id, date: { $gte: startDate, $lte: endDate } }),
      Debt.find({ userId: req.user._id, status: { $nin: ['PAID_OFF', 'CLOSED'] } })
    ]);

    const result = loanService.getEligibility(user, debts, incomes, loanType, desiredAmount, termMonths);
    res.json(result);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const compareLoan = async (req, res) => {
  try {
    const { scenarios } = req.body;

    if (!scenarios || !Array.isArray(scenarios) || scenarios.length === 0) {
      return res.status(400).json({ message: 'At least one scenario is required' });
    }

    for (const scenario of scenarios) {
      if (!scenario.amount || !scenario.term) {
        return res.status(400).json({ message: 'Each scenario requires amount and term' });
      }
      if (scenario.rate === undefined) {
        scenario.rate = 10;
      }
    }

    const result = loanService.compareLoanScenarios(scenarios);
    res.json({ comparisons: result });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getRecommendation = async (req, res) => {
  try {
    const { purpose, amount } = req.body;

    if (!purpose) {
      return res.status(400).json({ message: 'Loan purpose is required' });
    }
    if (!amount || amount <= 0) {
      return res.status(400).json({ message: 'Valid amount is required' });
    }

    const purposeToLoanType = {
      'car': 'AUTO_LOAN',
      'auto': 'AUTO_LOAN',
      'vehicle': 'AUTO_LOAN',
      'home': 'MORTGAGE',
      'house': 'MORTGAGE',
      'mortgage': 'MORTGAGE',
      'renovation': 'HOME_EQUITY_LOAN',
      'home improvement': 'HOME_EQUITY_LOAN',
      'education': 'STUDENT_LOAN_FEDERAL',
      'college': 'STUDENT_LOAN_FEDERAL',
      'school': 'STUDENT_LOAN_FEDERAL',
      'debt consolidation': 'PERSONAL_LOAN',
      'consolidation': 'PERSONAL_LOAN',
      'medical': 'PERSONAL_LOAN',
      'emergency': 'PERSONAL_LOAN',
      'wedding': 'PERSONAL_LOAN',
      'vacation': 'PERSONAL_LOAN'
    };

    const lowerPurpose = purpose.toLowerCase();
    let recommendedType = 'PERSONAL_LOAN';
    
    for (const [key, type] of Object.entries(purposeToLoanType)) {
      if (lowerPurpose.includes(key)) {
        recommendedType = type;
        break;
      }
    }

    const loanTypes = loanService.getLoanTypeInfo();
    const recommended = loanTypes.find(t => t.type === recommendedType);
    const alternatives = loanTypes.filter(t => t.type !== recommendedType).slice(0, 2);

    const now = new Date();
    const threeMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 3, 1);

    const [user, incomes, expenses, debts, savingsGoals, creditHabits] = await Promise.all([
      User.findById(req.user._id),
      Income.find({ userId: req.user._id, date: { $gte: threeMonthsAgo } }),
      Expense.find({ userId: req.user._id, date: { $gte: threeMonthsAgo } }),
      Debt.find({ userId: req.user._id, status: { $nin: ['PAID_OFF', 'CLOSED'] } }),
      SavingsGoal.find({ userId: req.user._id, isActive: true }),
      CreditHabit.findOne({ userId: req.user._id })
    ]);

    const context = aiService.buildUserContext(user, incomes, expenses, debts, savingsGoals, creditHabits);
    const aiGuidance = await aiService.getLoanGuidance(context, purpose, amount);

    const warnings = [];
    const monthlyIncome = incomes.reduce((sum, i) => sum + i.amount, 0) / 3;
    const existingDebt = debts.reduce((sum, d) => sum + (d.monthlyPayment || d.minimumPayment || 0), 0);

    if (existingDebt / monthlyIncome > 0.3) {
      warnings.push('Your existing debt load is already significant');
    }

    if (amount > monthlyIncome * 12) {
      warnings.push('Loan amount is more than your annual income');
    }

    res.json({
      purpose,
      amount,
      recommendedLoanType: recommended,
      reasons: [
        `${recommended.name} is commonly used for ${purpose}`,
        `Typical rates: ${recommended.typicalRates.min}% - ${recommended.typicalRates.max}%`,
        `Available terms: ${recommended.typicalTerms.join(', ')} months`
      ],
      alternatives: alternatives.map(a => ({
        type: a.type,
        name: a.name,
        typicalRates: a.typicalRates
      })),
      warnings,
      aiGuidance
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getImpactAnalysis = async (req, res) => {
  try {
    const { loanAmount, rate, term } = req.body;

    if (!loanAmount || loanAmount <= 0) {
      return res.status(400).json({ message: 'Valid loan amount is required' });
    }
    if (rate === undefined || rate < 0) {
      return res.status(400).json({ message: 'Valid interest rate is required' });
    }
    if (!term || term <= 0) {
      return res.status(400).json({ message: 'Valid term in months is required' });
    }

    const now = new Date();
    const startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    const endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

    const [user, incomes, expenses] = await Promise.all([
      User.findById(req.user._id),
      Income.find({ userId: req.user._id, date: { $gte: startDate, $lte: endDate } }),
      Expense.find({ userId: req.user._id, date: { $gte: startDate, $lte: endDate } })
    ]);

    const emiResult = loanService.calculateEMI(loanAmount, rate, term);
    const impact = loanService.getImpactAnalysis(user, incomes, expenses, emiResult.emi);

    res.json({
      loan: {
        amount: loanAmount,
        rate,
        term,
        monthlyPayment: emiResult.emi,
        totalPayment: emiResult.totalPayment,
        totalInterest: emiResult.totalInterest
      },
      ...impact
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getLoanTypes = async (req, res) => {
  try {
    const types = loanService.getLoanTypeInfo();
    res.json({ loanTypes: types });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const submitLoanApplication = async (req, res) => {
  try {
    const { 
      name, 
      email, 
      phone,
      loanType, 
      loanAmount, 
      creditScoreRange, 
      employmentStatus,
      monthlyIncome,
      loanPurpose,
      tcpaConsent 
    } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Name is required' });
    }
    if (!email || !email.trim()) {
      return res.status(400).json({ message: 'Email is required' });
    }
    if (!loanType) {
      return res.status(400).json({ message: 'Loan type is required' });
    }
    if (!loanAmount || loanAmount < 100) {
      return res.status(400).json({ message: 'Loan amount must be at least $100' });
    }
    if (!tcpaConsent) {
      return res.status(400).json({ message: 'TCPA consent is required to proceed' });
    }

    const application = new LoanApplication({
      user: req.user._id,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone ? phone.trim() : undefined,
      loanType,
      loanAmount,
      creditScoreRange: creditScoreRange || 'UNKNOWN',
      employmentStatus: employmentStatus || 'EMPLOYED',
      monthlyIncome: monthlyIncome || 0,
      loanPurpose: loanPurpose ? loanPurpose.trim() : undefined,
      tcpaConsent,
      status: 'PENDING'
    });

    await application.save();

    res.status(201).json({
      success: true,
      message: 'Loan application submitted successfully',
      application: {
        id: application._id,
        applicationNumber: application.applicationNumber,
        loanType: application.loanType,
        loanAmount: application.loanAmount,
        status: application.status,
        submittedAt: application.submittedAt
      }
    });
  } catch (error) {
    console.error('Loan application error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getMyLoanApplications = async (req, res) => {
  try {
    const applications = await LoanApplication.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .select('-__v');

    res.json({
      success: true,
      count: applications.length,
      applications
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getLoanApplicationById = async (req, res) => {
  try {
    const application = await LoanApplication.findOne({ 
      _id: req.params.id, 
      user: req.user._id 
    });

    if (!application) {
      return res.status(404).json({ message: 'Loan application not found' });
    }

    res.json({ success: true, application });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const withdrawLoanApplication = async (req, res) => {
  try {
    const application = await LoanApplication.findOne({ 
      _id: req.params.id, 
      user: req.user._id 
    });

    if (!application) {
      return res.status(404).json({ message: 'Loan application not found' });
    }

    if (application.status !== 'PENDING' && application.status !== 'UNDER_REVIEW') {
      return res.status(400).json({ message: 'Cannot withdraw application with current status' });
    }

    application.status = 'WITHDRAWN';
    await application.save();

    res.json({
      success: true,
      message: 'Loan application withdrawn successfully',
      application
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  calculateEMI,
  checkAffordability,
  getEligibility,
  compareLoan,
  getRecommendation,
  getImpactAnalysis,
  getLoanTypes,
  submitLoanApplication,
  getMyLoanApplications,
  getLoanApplicationById,
  withdrawLoanApplication
};
