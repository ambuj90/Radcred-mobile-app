const CreditHabit = require('../models/CreditHabit');
const { Debt } = require('../models/Debt');
const Income = require('../models/Income');

const saveHabits = async (req, res) => {
  try {
    const habits = await CreditHabit.findOneAndUpdate(
      { userId: req.user._id },
      { ...req.body, userId: req.user._id },
      { new: true, upsert: true, runValidators: true }
    );

    res.json({ habits });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getHabits = async (req, res) => {
  try {
    const habits = await CreditHabit.findOne({ userId: req.user._id });
    res.json({ habits: habits || null });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const calculateRiskScore = async (req, res) => {
  try {
    const [habits, debts] = await Promise.all([
      CreditHabit.findOne({ userId: req.user._id }),
      Debt.find({ userId: req.user._id, status: { $nin: ['PAID_OFF', 'CLOSED'] } })
    ]);

    const factors = [];
    let totalScore = 0;

    const paymentScores = { ALWAYS: 35, USUALLY: 28, SOMETIMES: 18, RARELY: 7 };
    const paymentScore = habits?.paysBillsOnTime ? paymentScores[habits.paysBillsOnTime] : 18;
    totalScore += paymentScore;
    factors.push({ factor: 'Payment History', score: paymentScore, maxScore: 35, weight: '35%' });

    const now = new Date();
    const startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    const endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
    const incomeResult = await Income.aggregate([
      { $match: { userId: req.user._id, date: { $gte: startDate, $lte: endDate } } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    const monthlyIncome = incomeResult[0]?.total || 0;
    const monthlyDebt = debts.reduce((sum, d) => sum + (d.monthlyPayment || d.minimumPayment || 0), 0);
    const dti = monthlyIncome > 0 ? (monthlyDebt / monthlyIncome) * 100 : 100;

    let dtiScore = 0;
    if (dti < 20) dtiScore = 25;
    else if (dti <= 35) dtiScore = 20;
    else if (dti <= 43) dtiScore = 12;
    else if (dti <= 50) dtiScore = 6;
    totalScore += dtiScore;
    factors.push({ factor: 'Debt-to-Income Ratio', score: dtiScore, maxScore: 25, weight: '25%', value: `${dti.toFixed(1)}%` });

    const creditCards = debts.filter(d => d.type === 'CREDIT_CARD' || d.type === 'HELOC');
    const totalLimit = creditCards.reduce((sum, d) => sum + (d.creditLimit || 0), 0);
    const totalUsed = creditCards.reduce((sum, d) => sum + d.currentBalance, 0);
    const utilization = totalLimit > 0 ? (totalUsed / totalLimit) * 100 : (habits?.totalCreditLimit ? (habits.totalCreditUsed / habits.totalCreditLimit) * 100 : 50);

    let utilizationScore = 0;
    if (utilization < 10) utilizationScore = 20;
    else if (utilization <= 30) utilizationScore = 17;
    else if (utilization <= 50) utilizationScore = 10;
    else if (utilization <= 75) utilizationScore = 5;
    totalScore += utilizationScore;
    factors.push({ factor: 'Credit Utilization', score: utilizationScore, maxScore: 20, weight: '20%', value: `${utilization.toFixed(1)}%` });

    const accountAgeMonths = habits?.oldestAccountAgeMonths || 24;
    let ageScore = 2;
    if (accountAgeMonths >= 84) ageScore = 10;
    else if (accountAgeMonths >= 48) ageScore = 8;
    else if (accountAgeMonths >= 24) ageScore = 5;
    totalScore += ageScore;
    factors.push({ factor: 'Account Age', score: ageScore, maxScore: 10, weight: '10%', value: `${Math.floor(accountAgeMonths / 12)} years` });

    const inquiries = habits?.hardInquiriesLast12Months || 0;
    let inquiryScore = 5;
    if (inquiries === 0) inquiryScore = 5;
    else if (inquiries <= 2) inquiryScore = 3;
    else if (inquiries <= 4) inquiryScore = 1;
    else inquiryScore = 0;
    totalScore += inquiryScore;
    factors.push({ factor: 'Recent Inquiries', score: inquiryScore, maxScore: 5, weight: '5%', value: `${inquiries} inquiries` });

    let creditTypes = 0;
    if (habits?.hasRevolvingCredit || creditCards.length > 0) creditTypes++;
    if (habits?.hasInstallmentLoans || debts.some(d => ['PERSONAL_LOAN', 'AUTO_LOAN', 'STUDENT_LOAN_FEDERAL', 'STUDENT_LOAN_PRIVATE'].includes(d.type))) creditTypes++;
    if (habits?.hasMortgage || debts.some(d => d.type === 'MORTGAGE')) creditTypes++;

    let mixScore = 1;
    if (creditTypes >= 3) mixScore = 5;
    else if (creditTypes === 2) mixScore = 3;
    totalScore += mixScore;
    factors.push({ factor: 'Credit Mix', score: mixScore, maxScore: 5, weight: '5%', value: `${creditTypes} types` });

    let riskBand = 'HIGH';
    if (totalScore >= 80) riskBand = 'LOW';
    else if (totalScore >= 60) riskBand = 'MEDIUM';
    else if (totalScore >= 40) riskBand = 'ELEVATED';

    const ficoEstimates = {
      LOW: '740-850',
      MEDIUM: '670-739',
      ELEVATED: '580-669',
      HIGH: '300-579'
    };

    res.json({
      score: totalScore,
      riskBand,
      factors,
      ficoEstimate: ficoEstimates[riskBand]
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getDTI = async (req, res) => {
  try {
    const now = new Date();
    const startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    const endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

    const [debts, incomeResult] = await Promise.all([
      Debt.find({ userId: req.user._id, status: { $nin: ['PAID_OFF', 'CLOSED'] } }),
      Income.aggregate([
        { $match: { userId: req.user._id, date: { $gte: startDate, $lte: endDate } } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ])
    ]);

    const monthlyDebt = debts.reduce((sum, d) => sum + (d.monthlyPayment || d.minimumPayment || 0), 0);
    const monthlyIncome = incomeResult[0]?.total || 0;
    const dti = monthlyIncome > 0 ? Math.round((monthlyDebt / monthlyIncome) * 10000) / 100 : 0;

    let status = 'EXCELLENT';
    if (dti > 50) status = 'CRITICAL';
    else if (dti > 43) status = 'HIGH';
    else if (dti > 36) status = 'MODERATE';
    else if (dti > 20) status = 'GOOD';

    res.json({
      dti,
      monthlyDebt,
      monthlyIncome,
      status,
      recommendation: dti > 36 ? 'Consider paying down debt or increasing income.' : 'Your DTI is within healthy limits.'
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getUtilization = async (req, res) => {
  try {
    const creditCards = await Debt.find({
      userId: req.user._id,
      type: { $in: ['CREDIT_CARD', 'HELOC'] },
      status: { $nin: ['PAID_OFF', 'CLOSED'] }
    });

    const totalLimit = creditCards.reduce((sum, d) => sum + (d.creditLimit || 0), 0);
    const totalUsed = creditCards.reduce((sum, d) => sum + d.currentBalance, 0);
    const utilization = totalLimit > 0 ? Math.round((totalUsed / totalLimit) * 10000) / 100 : 0;

    let status = 'EXCELLENT';
    if (utilization > 75) status = 'CRITICAL';
    else if (utilization > 50) status = 'HIGH';
    else if (utilization > 30) status = 'MODERATE';
    else if (utilization > 10) status = 'GOOD';

    res.json({
      utilization,
      totalLimit,
      totalUsed,
      status,
      accounts: creditCards.length,
      recommendation: utilization > 30 ? 'Aim to keep utilization below 30% for better credit scores.' : 'Your utilization is healthy.'
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getGuidance = async (req, res) => {
  try {
    const [habits, debts] = await Promise.all([
      CreditHabit.findOne({ userId: req.user._id }),
      Debt.find({ userId: req.user._id, status: { $nin: ['PAID_OFF', 'CLOSED'] } })
    ]);

    const creditCards = debts.filter(d => d.type === 'CREDIT_CARD' || d.type === 'HELOC');
    const totalLimit = creditCards.reduce((sum, d) => sum + (d.creditLimit || 0), 0);
    const totalUsed = creditCards.reduce((sum, d) => sum + d.currentBalance, 0);
    const utilization = totalLimit > 0 ? (totalUsed / totalLimit) * 100 : 50;

    let riskBand = 'MEDIUM';
    if (habits?.paysBillsOnTime === 'ALWAYS' && utilization < 30) riskBand = 'LOW';
    else if (habits?.paysBillsOnTime === 'RARELY' || utilization > 75) riskBand = 'HIGH';
    else if (habits?.hasCollectionsAccounts || habits?.hasBankruptcyHistory) riskBand = 'HIGH';

    const guidance = {
      LOW: {
        dos: [
          'Continue paying all bills on time',
          'Keep credit utilization below 30%',
          'Consider requesting credit limit increases',
          'Maintain a mix of credit types',
          'Check credit reports annually at AnnualCreditReport.com'
        ],
        donts: [
          'Apply for too much new credit at once',
          'Close your oldest credit accounts',
          'Max out credit cards even if paying in full',
          'Co-sign loans without careful consideration'
        ],
        resources: [
          'AnnualCreditReport.com - Free credit reports',
          'Consumer Financial Protection Bureau (CFPB)',
          'MyFICO.com - Credit education'
        ]
      },
      MEDIUM: {
        dos: [
          'Set up automatic payments to avoid late payments',
          'Pay more than the minimum when possible',
          'Focus on paying down high-interest debt first',
          'Request goodwill adjustments for occasional late payments',
          'Monitor credit reports for errors'
        ],
        donts: [
          'Miss any payments - even one hurts',
          'Apply for new credit unless necessary',
          'Carry high balances on credit cards',
          'Ignore collection notices'
        ],
        resources: [
          'Credit Karma - Free credit monitoring',
          'NFCC.org - Non-profit credit counseling',
          'Consumer.gov - Debt collection rights'
        ]
      },
      HIGH: {
        dos: [
          'Create a strict budget and stick to it',
          'Contact creditors to negotiate payment plans',
          'Consider credit counseling (NFCC.org)',
          'Focus on becoming current on all accounts',
          'Build an emergency fund to prevent future issues',
          'Look into debt consolidation options'
        ],
        donts: [
          'Ignore debts - they won\'t go away',
          'Take out payday loans or high-interest debt',
          'Apply for new credit cards',
          'Pay for credit repair services (often scams)',
          'Declare bankruptcy without professional advice'
        ],
        resources: [
          'NFCC.org - Free credit counseling',
          'USCourts.gov - Bankruptcy information',
          'Consumer.gov - Dealing with debt',
          'FTC.gov - Credit repair scam awareness'
        ]
      }
    };

    res.json({
      riskBand,
      dos: guidance[riskBand].dos,
      donts: guidance[riskBand].donts,
      resources: guidance[riskBand].resources
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  saveHabits,
  getHabits,
  calculateRiskScore,
  getDTI,
  getUtilization,
  getGuidance
};
