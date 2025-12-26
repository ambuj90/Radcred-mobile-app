const mongoose = require('mongoose');

const creditHabitSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  paysBillsOnTime: {
    type: String,
    enum: ['ALWAYS', 'USUALLY', 'SOMETIMES', 'RARELY']
  },
  usesAutoPay: {
    type: Boolean
  },
  hasEverMissedPayment: {
    type: Boolean
  },
  missedPaymentsLast12Months: {
    type: Number,
    min: 0
  },
  hasCollectionsAccounts: {
    type: Boolean
  },
  hasBankruptcyHistory: {
    type: Boolean
  },
  bankruptcyType: {
    type: String,
    enum: ['CHAPTER_7', 'CHAPTER_13', 'NONE']
  },
  creditCardCount: {
    type: Number,
    min: 0
  },
  totalCreditLimit: {
    type: Number,
    min: 0
  },
  totalCreditUsed: {
    type: Number,
    min: 0
  },
  paysFullBalanceMonthly: {
    type: Boolean
  },
  oldestAccountAgeMonths: {
    type: Number,
    min: 0
  },
  hardInquiriesLast6Months: {
    type: Number,
    min: 0
  },
  hardInquiriesLast12Months: {
    type: Number,
    min: 0
  },
  hasInstallmentLoans: {
    type: Boolean
  },
  hasRevolvingCredit: {
    type: Boolean
  },
  hasMortgage: {
    type: Boolean
  },
  selfReportedScore: {
    type: Number,
    min: 300,
    max: 850
  },
  scoreSource: {
    type: String,
    trim: true
  },
  scoreDate: {
    type: Date
  }
}, { timestamps: true });

const CreditHabit = mongoose.model('CreditHabit', creditHabitSchema);

module.exports = CreditHabit;
