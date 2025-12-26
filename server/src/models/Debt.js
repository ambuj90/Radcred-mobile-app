const mongoose = require('mongoose');

const DEBT_TYPES = [
  'CREDIT_CARD',
  'PERSONAL_LOAN',
  'MORTGAGE',
  'HOME_EQUITY_LOAN',
  'HELOC',
  'AUTO_LOAN',
  'STUDENT_LOAN_FEDERAL',
  'STUDENT_LOAN_PRIVATE',
  'MEDICAL_DEBT',
  'PAYDAY_LOAN',
  'BUY_NOW_PAY_LATER',
  'BUSINESS_LOAN',
  '401K_LOAN',
  'OTHER'
];

const DEBT_STATUSES = [
  'CURRENT',
  'PAST_DUE_30',
  'PAST_DUE_60',
  'PAST_DUE_90',
  'IN_COLLECTIONS',
  'CHARGED_OFF',
  'CLOSED',
  'PAID_OFF'
];

const debtSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    required: true,
    enum: DEBT_TYPES
  },
  lenderName: {
    type: String,
    required: true,
    trim: true
  },
  accountNumber: {
    type: String,
    trim: true
  },
  originalAmount: {
    type: Number,
    min: 0
  },
  currentBalance: {
    type: Number,
    required: true,
    min: 0
  },
  creditLimit: {
    type: Number,
    min: 0
  },
  minimumPayment: {
    type: Number,
    min: 0
  },
  monthlyPayment: {
    type: Number,
    min: 0
  },
  interestRate: {
    type: Number,
    min: 0,
    max: 100
  },
  termMonths: {
    type: Number,
    min: 0
  },
  startDate: {
    type: Date
  },
  payoffDate: {
    type: Date
  },
  dueDay: {
    type: Number,
    min: 1,
    max: 31
  },
  status: {
    type: String,
    enum: DEBT_STATUSES,
    default: 'CURRENT'
  },
  missedPayments: {
    type: Number,
    default: 0,
    min: 0
  },
  lastPaymentDate: {
    type: Date
  },
  isInDeferment: {
    type: Boolean,
    default: false
  },
  isInForbearance: {
    type: Boolean,
    default: false
  }
}, { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } });

debtSchema.virtual('utilization').get(function() {
  if (!this.creditLimit || this.creditLimit === 0) return null;
  return Math.round((this.currentBalance / this.creditLimit) * 10000) / 100;
});

debtSchema.virtual('remainingPayments').get(function() {
  if (!this.monthlyPayment || this.monthlyPayment === 0) return null;
  return Math.ceil(this.currentBalance / this.monthlyPayment);
});

debtSchema.index({ userId: 1, status: 1 });
debtSchema.index({ userId: 1, type: 1 });

const Debt = mongoose.model('Debt', debtSchema);

module.exports = { Debt, DEBT_TYPES, DEBT_STATUSES };
