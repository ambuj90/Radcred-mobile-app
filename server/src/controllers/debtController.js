const { Debt, DEBT_TYPES, DEBT_STATUSES } = require('../models/Debt');

const addDebt = async (req, res) => {
  try {
    const { type, lenderName, accountNumber, originalAmount, currentBalance, creditLimit, minimumPayment, monthlyPayment, interestRate, termMonths, startDate, payoffDate, dueDay, status, isInDeferment, isInForbearance } = req.body;

    if (!type || !DEBT_TYPES.includes(type)) {
      return res.status(400).json({ message: 'Invalid debt type' });
    }

    if (!lenderName) {
      return res.status(400).json({ message: 'Lender name is required' });
    }

    if (currentBalance === undefined || currentBalance < 0) {
      return res.status(400).json({ message: 'Valid current balance is required' });
    }

    const debt = await Debt.create({
      userId: req.user._id,
      type,
      lenderName,
      accountNumber,
      originalAmount,
      currentBalance,
      creditLimit,
      minimumPayment,
      monthlyPayment,
      interestRate,
      termMonths,
      startDate,
      payoffDate,
      dueDay,
      status,
      isInDeferment,
      isInForbearance
    });

    res.status(201).json({ debt });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getDebts = async (req, res) => {
  try {
    const { status, type } = req.query;
    const query = { userId: req.user._id };

    if (status) query.status = status;
    if (type) query.type = type;

    const debts = await Debt.find(query).sort({ interestRate: -1 });
    res.json({ debts });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getDebt = async (req, res) => {
  try {
    const debt = await Debt.findOne({ _id: req.params.id, userId: req.user._id });

    if (!debt) {
      return res.status(404).json({ message: 'Debt not found' });
    }

    res.json({ debt });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const updateDebt = async (req, res) => {
  try {
    const debt = await Debt.findOne({ _id: req.params.id, userId: req.user._id });

    if (!debt) {
      return res.status(404).json({ message: 'Debt not found' });
    }

    const allowedFields = ['type', 'lenderName', 'accountNumber', 'originalAmount', 'currentBalance', 'creditLimit', 'minimumPayment', 'monthlyPayment', 'interestRate', 'termMonths', 'startDate', 'payoffDate', 'dueDay', 'status', 'missedPayments', 'lastPaymentDate', 'isInDeferment', 'isInForbearance'];

    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        debt[field] = req.body[field];
      }
    });

    await debt.save();
    res.json({ debt });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const deleteDebt = async (req, res) => {
  try {
    const debt = await Debt.findOneAndDelete({ _id: req.params.id, userId: req.user._id });

    if (!debt) {
      return res.status(404).json({ message: 'Debt not found' });
    }

    res.json({ message: 'Debt deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getDebtSummary = async (req, res) => {
  try {
    const debts = await Debt.find({ userId: req.user._id, status: { $nin: ['PAID_OFF', 'CLOSED'] } });

    const totalDebt = debts.reduce((sum, d) => sum + d.currentBalance, 0);
    const totalMonthlyPayments = debts.reduce((sum, d) => sum + (d.monthlyPayment || d.minimumPayment || 0), 0);

    const byType = {};
    debts.forEach(d => {
      if (!byType[d.type]) {
        byType[d.type] = { count: 0, totalBalance: 0, totalMonthlyPayment: 0 };
      }
      byType[d.type].count++;
      byType[d.type].totalBalance += d.currentBalance;
      byType[d.type].totalMonthlyPayment += d.monthlyPayment || d.minimumPayment || 0;
    });

    const highestInterest = debts.reduce((max, d) => {
      if (!max || (d.interestRate || 0) > (max.interestRate || 0)) return d;
      return max;
    }, null);

    const creditCards = debts.filter(d => d.type === 'CREDIT_CARD' || d.type === 'HELOC');
    const totalCreditLimit = creditCards.reduce((sum, d) => sum + (d.creditLimit || 0), 0);
    const totalCreditUsed = creditCards.reduce((sum, d) => sum + d.currentBalance, 0);
    const totalUtilization = totalCreditLimit > 0 ? Math.round((totalCreditUsed / totalCreditLimit) * 10000) / 100 : 0;

    res.json({
      summary: {
        totalDebt,
        totalMonthlyPayments,
        debtCount: debts.length,
        byType,
        highestInterestDebt: highestInterest ? {
          lenderName: highestInterest.lenderName,
          type: highestInterest.type,
          balance: highestInterest.currentBalance,
          interestRate: highestInterest.interestRate
        } : null,
        creditCardUtilization: {
          totalLimit: totalCreditLimit,
          totalUsed: totalCreditUsed,
          utilization: totalUtilization
        }
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getPayoffPlan = async (req, res) => {
  try {
    const extraPayment = parseFloat(req.query.extraPayment) || 0;
    const debts = await Debt.find({ 
      userId: req.user._id, 
      status: { $nin: ['PAID_OFF', 'CLOSED'] },
      currentBalance: { $gt: 0 }
    });

    if (debts.length === 0) {
      return res.json({ message: 'No active debts found', avalanche: null, snowball: null });
    }

    const calculatePayoff = (debtList, sortFn) => {
      let workingDebts = debtList.map(d => ({
        id: d._id,
        name: d.lenderName,
        type: d.type,
        balance: d.currentBalance,
        rate: d.interestRate || 0,
        minPayment: d.monthlyPayment || d.minimumPayment || 50
      }));

      workingDebts.sort(sortFn);

      let months = 0;
      let totalInterest = 0;
      const payoffOrder = [];
      const totalMinPayment = workingDebts.reduce((sum, d) => sum + d.minPayment, 0);

      while (workingDebts.some(d => d.balance > 0) && months < 600) {
        months++;
        let availableExtra = extraPayment;

        for (let i = 0; i < workingDebts.length; i++) {
          const debt = workingDebts[i];
          if (debt.balance <= 0) continue;

          const monthlyInterest = (debt.balance * (debt.rate / 100)) / 12;
          totalInterest += monthlyInterest;
          debt.balance += monthlyInterest;

          let payment = debt.minPayment;
          if (i === workingDebts.findIndex(d => d.balance > 0)) {
            payment += availableExtra;
            availableExtra = 0;
          }

          debt.balance -= payment;

          if (debt.balance <= 0) {
            availableExtra += Math.abs(debt.balance);
            debt.balance = 0;
            payoffOrder.push({ name: debt.name, type: debt.type, month: months });
          }
        }
      }

      return {
        months,
        totalInterest: Math.round(totalInterest * 100) / 100,
        payoffOrder,
        monthlyPayment: totalMinPayment + extraPayment
      };
    };

    const avalanche = calculatePayoff(debts, (a, b) => b.rate - a.rate);
    const snowball = calculatePayoff(debts, (a, b) => a.balance - b.balance);

    let recommendation = 'avalanche';
    let reason = 'Avalanche method saves more on interest.';
    
    if (avalanche.totalInterest - snowball.totalInterest < 100 && snowball.payoffOrder.length > 0) {
      recommendation = 'snowball';
      reason = 'Interest difference is minimal. Snowball provides faster wins for motivation.';
    }

    res.json({
      avalanche: {
        method: 'Avalanche (Highest Interest First)',
        ...avalanche
      },
      snowball: {
        method: 'Snowball (Lowest Balance First)',
        ...snowball
      },
      recommendation,
      reason,
      interestSaved: Math.round((snowball.totalInterest - avalanche.totalInterest) * 100) / 100
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  addDebt,
  getDebts,
  getDebt,
  updateDebt,
  deleteDebt,
  getDebtSummary,
  getPayoffPlan
};
