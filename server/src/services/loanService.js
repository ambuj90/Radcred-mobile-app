class LoanService {
  calculateEMI(principal, annualRate, termMonths) {
    if (annualRate === 0) {
      const emi = principal / termMonths;
      return {
        emi: Math.round(emi * 100) / 100,
        totalPayment: principal,
        totalInterest: 0
      };
    }

    const monthlyRate = annualRate / 12 / 100;
    const power = Math.pow(1 + monthlyRate, termMonths);
    const emi = principal * monthlyRate * power / (power - 1);
    const totalPayment = emi * termMonths;
    const totalInterest = totalPayment - principal;

    return {
      emi: Math.round(emi * 100) / 100,
      totalPayment: Math.round(totalPayment * 100) / 100,
      totalInterest: Math.round(totalInterest * 100) / 100
    };
  }

  calculateAffordability(monthlyIncome, monthlyExpenses, existingDebtPayments, targetDTI = 0.36) {
    const currentDTI = monthlyIncome > 0 ? (existingDebtPayments / monthlyIncome) * 100 : 0;
    const availableForDebt = (monthlyIncome * targetDTI) - existingDebtPayments;
    const maxSafePayment = Math.max(0, availableForDebt * 0.8);
    const maxPayment = Math.max(0, availableForDebt);

    return {
      maxSafePayment: Math.round(maxSafePayment * 100) / 100,
      maxPayment: Math.round(maxPayment * 100) / 100,
      currentDTI: Math.round(currentDTI * 100) / 100,
      availableForNewDebt: Math.round(availableForDebt * 100) / 100
    };
  }

  calculateLoanAmount(monthlyPayment, annualRate, termMonths) {
    if (annualRate === 0) {
      return Math.round(monthlyPayment * termMonths * 100) / 100;
    }

    const monthlyRate = annualRate / 12 / 100;
    const power = Math.pow(1 + monthlyRate, termMonths);
    const maxLoanAmount = monthlyPayment * (power - 1) / (monthlyRate * power);

    return Math.round(maxLoanAmount * 100) / 100;
  }

  getEligibility(user, debts, incomes, loanType, desiredAmount, termMonths) {
    const monthlyIncome = incomes.reduce((sum, i) => sum + i.amount, 0);
    const existingDebtPayments = debts.reduce((sum, d) => sum + (d.monthlyPayment || d.minimumPayment || 0), 0);
    
    const { maxSafePayment, maxPayment, currentDTI } = this.calculateAffordability(
      monthlyIncome, 0, existingDebtPayments
    );

    const rateRanges = this.getLoanTypeRates(loanType);
    const avgRate = (rateRanges.min + rateRanges.max) / 2;

    const safeAmount = this.calculateLoanAmount(maxSafePayment, avgRate, termMonths);
    const maxAmount = this.calculateLoanAmount(maxPayment, avgRate, termMonths);

    const desiredEMI = this.calculateEMI(desiredAmount, avgRate, termMonths);
    const newDTI = monthlyIncome > 0 ? ((existingDebtPayments + desiredEMI.emi) / monthlyIncome) * 100 : 100;

    const warnings = [];
    const recommendations = [];
    let eligible = true;

    if (desiredAmount > maxAmount) {
      eligible = false;
      warnings.push(`Desired amount exceeds maximum affordable amount of $${maxAmount.toLocaleString()}`);
      recommendations.push(`Consider reducing loan amount to $${safeAmount.toLocaleString()} or less`);
    }

    if (newDTI > 43) {
      eligible = false;
      warnings.push('New DTI would exceed 43%, which most lenders consider too high');
      recommendations.push('Pay down existing debt before taking on new loans');
    } else if (newDTI > 36) {
      warnings.push('New DTI would be between 36-43%, which may limit your options');
      recommendations.push('Consider a smaller loan amount or longer term');
    }

    if (desiredAmount > safeAmount && desiredAmount <= maxAmount) {
      warnings.push('Loan amount is affordable but may strain your budget');
      recommendations.push('Build a larger emergency fund before taking this loan');
    }

    let suggestedTerm = termMonths;
    if (!eligible && desiredAmount <= maxAmount * 1.2) {
      const longerTerms = [48, 60, 72, 84];
      for (const term of longerTerms) {
        if (term > termMonths) {
          const longerEMI = this.calculateEMI(desiredAmount, avgRate, term);
          const longerDTI = monthlyIncome > 0 ? ((existingDebtPayments + longerEMI.emi) / monthlyIncome) * 100 : 100;
          if (longerDTI <= 36) {
            suggestedTerm = term;
            recommendations.push(`Consider a ${term}-month term to make payments more affordable`);
            break;
          }
        }
      }
    }

    return {
      eligible,
      safeAmount: Math.round(safeAmount),
      maxAmount: Math.round(maxAmount),
      suggestedTerm,
      estimatedRate: rateRanges,
      monthlyPayment: {
        safe: Math.round(maxSafePayment),
        max: Math.round(maxPayment),
        desired: desiredEMI.emi
      },
      newDTI: Math.round(newDTI * 100) / 100,
      currentDTI,
      warnings,
      recommendations
    };
  }

  getLoanTypeRates(loanType) {
    const rates = {
      PERSONAL_LOAN: { min: 8, max: 36 },
      AUTO_LOAN: { min: 4, max: 15 },
      MORTGAGE: { min: 6, max: 8 },
      HOME_EQUITY_LOAN: { min: 7, max: 12 },
      HELOC: { min: 8, max: 14 },
      STUDENT_LOAN_FEDERAL: { min: 5, max: 8 },
      STUDENT_LOAN_PRIVATE: { min: 4, max: 15 },
      CREDIT_CARD: { min: 18, max: 30 },
      PAYDAY_LOAN: { min: 300, max: 700 },
      '401K_LOAN': { min: 4, max: 6 }
    };
    return rates[loanType] || { min: 10, max: 25 };
  }

  getLoanTypeInfo() {
    return [
      {
        type: 'PERSONAL_LOAN',
        name: 'Personal Loan',
        description: 'Unsecured loan for various personal expenses',
        typicalRates: { min: 8, max: 36 },
        typicalTerms: [12, 24, 36, 48, 60],
        requirements: ['Credit score 580+', 'Proof of income', 'Low DTI ratio'],
        bestFor: ['Debt consolidation', 'Home improvements', 'Large purchases', 'Emergency expenses']
      },
      {
        type: 'AUTO_LOAN',
        name: 'Auto Loan',
        description: 'Secured loan for purchasing a vehicle',
        typicalRates: { min: 4, max: 15 },
        typicalTerms: [36, 48, 60, 72, 84],
        requirements: ['Credit score 600+', 'Proof of income', 'Vehicle as collateral'],
        bestFor: ['New car purchase', 'Used car purchase', 'Refinancing existing auto loan']
      },
      {
        type: 'MORTGAGE',
        name: 'Mortgage',
        description: 'Long-term loan secured by real estate',
        typicalRates: { min: 6, max: 8 },
        typicalTerms: [180, 240, 360],
        requirements: ['Credit score 620+', 'Down payment (3-20%)', 'Proof of income', 'DTI below 43%'],
        bestFor: ['Home purchase', 'Refinancing existing mortgage']
      },
      {
        type: 'HOME_EQUITY_LOAN',
        name: 'Home Equity Loan',
        description: 'Fixed-rate loan using home equity as collateral',
        typicalRates: { min: 7, max: 12 },
        typicalTerms: [60, 120, 180, 240],
        requirements: ['Minimum 15-20% home equity', 'Credit score 620+', 'Proof of income'],
        bestFor: ['Home renovations', 'Debt consolidation', 'Large one-time expenses']
      },
      {
        type: 'HELOC',
        name: 'Home Equity Line of Credit',
        description: 'Revolving credit line secured by home equity',
        typicalRates: { min: 8, max: 14 },
        typicalTerms: [120, 240],
        requirements: ['Minimum 15-20% home equity', 'Credit score 620+', 'Proof of income'],
        bestFor: ['Ongoing expenses', 'Home improvements', 'Emergency fund backup']
      },
      {
        type: 'STUDENT_LOAN_FEDERAL',
        name: 'Federal Student Loan',
        description: 'Government-backed loan for education',
        typicalRates: { min: 5, max: 8 },
        typicalTerms: [120, 240, 300],
        requirements: ['FAFSA completion', 'Enrollment in eligible school'],
        bestFor: ['Undergraduate education', 'Graduate education', 'Professional degrees']
      },
      {
        type: 'STUDENT_LOAN_PRIVATE',
        name: 'Private Student Loan',
        description: 'Non-government loan for education',
        typicalRates: { min: 4, max: 15 },
        typicalTerms: [60, 120, 180],
        requirements: ['Credit score 650+', 'Co-signer often required', 'Proof of enrollment'],
        bestFor: ['Supplementing federal loans', 'Professional programs', 'Refinancing existing loans']
      },
      {
        type: '401K_LOAN',
        name: '401(k) Loan',
        description: 'Loan from your retirement savings',
        typicalRates: { min: 4, max: 6 },
        typicalTerms: [12, 24, 36, 48, 60],
        requirements: ['Vested 401(k) balance', 'Employer plan allows loans'],
        bestFor: ['Emergency expenses', 'Avoiding high-interest debt', 'Short-term needs only']
      }
    ];
  }

  compareLoanScenarios(scenarios) {
    return scenarios.map(scenario => {
      const { amount, rate, term, label } = scenario;
      const calc = this.calculateEMI(amount, rate, term);
      
      return {
        label: label || `$${amount.toLocaleString()} at ${rate}% for ${term} months`,
        amount,
        rate,
        term,
        monthlyPayment: calc.emi,
        totalPayment: calc.totalPayment,
        totalInterest: calc.totalInterest,
        interestPercentage: Math.round((calc.totalInterest / amount) * 10000) / 100
      };
    });
  }

  getImpactAnalysis(user, incomes, expenses, newLoanPayment) {
    const monthlyIncome = incomes.reduce((sum, i) => sum + i.amount, 0);
    const monthlyExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);

    const currentBudget = {
      income: monthlyIncome,
      expenses: monthlyExpenses,
      remaining: monthlyIncome - monthlyExpenses,
      savingsRate: monthlyIncome > 0 ? ((monthlyIncome - monthlyExpenses) / monthlyIncome * 100) : 0
    };

    const newBudget = {
      income: monthlyIncome,
      expenses: monthlyExpenses + newLoanPayment,
      remaining: monthlyIncome - monthlyExpenses - newLoanPayment,
      savingsRate: monthlyIncome > 0 ? ((monthlyIncome - monthlyExpenses - newLoanPayment) / monthlyIncome * 100) : 0
    };

    const impactOnSavings = {
      monthlySavingsReduction: newLoanPayment,
      yearlySavingsReduction: newLoanPayment * 12,
      newSavingsRate: Math.round(newBudget.savingsRate * 100) / 100,
      oldSavingsRate: Math.round(currentBudget.savingsRate * 100) / 100
    };

    const warnings = [];

    if (newBudget.remaining < 0) {
      warnings.push('This loan payment would exceed your available monthly income');
    } else if (newBudget.remaining < monthlyIncome * 0.1) {
      warnings.push('This loan would leave less than 10% of income for emergencies and savings');
    }

    if (newBudget.savingsRate < 10) {
      warnings.push('Your savings rate would drop below the recommended 10% minimum');
    }

    if (newBudget.savingsRate < 0) {
      warnings.push('You would be spending more than you earn each month');
    }

    return {
      currentBudget: {
        income: Math.round(currentBudget.income * 100) / 100,
        expenses: Math.round(currentBudget.expenses * 100) / 100,
        remaining: Math.round(currentBudget.remaining * 100) / 100,
        savingsRate: Math.round(currentBudget.savingsRate * 100) / 100
      },
      newBudget: {
        income: Math.round(newBudget.income * 100) / 100,
        expenses: Math.round(newBudget.expenses * 100) / 100,
        remaining: Math.round(newBudget.remaining * 100) / 100,
        savingsRate: Math.round(newBudget.savingsRate * 100) / 100
      },
      impactOnSavings,
      warnings
    };
  }
}

module.exports = new LoanService();
