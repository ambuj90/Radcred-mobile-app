const mongoose = require('mongoose');

const GOAL_CATEGORIES = [
  'EMERGENCY_FUND',
  'RETIREMENT_401K',
  'RETIREMENT_IRA',
  'RETIREMENT_ROTH_IRA',
  'HOME_DOWN_PAYMENT',
  'CAR_PURCHASE',
  'VACATION',
  'WEDDING',
  'EDUCATION_529',
  'COLLEGE_SAVINGS',
  'MEDICAL_HSA',
  'DEBT_PAYOFF',
  'BIG_PURCHASE',
  'MOVING_EXPENSES',
  'BABY_FUND',
  'INVESTMENT',
  'OTHER'
];

const savingsGoalSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  targetAmount: {
    type: Number,
    required: true,
    min: 0
  },
  currentAmount: {
    type: Number,
    default: 0,
    min: 0
  },
  targetDate: {
    type: Date
  },
  category: {
    type: String,
    required: true,
    enum: GOAL_CATEGORIES
  },
  priority: {
    type: String,
    enum: ['HIGH', 'MEDIUM', 'LOW'],
    default: 'MEDIUM'
  },
  monthlyTarget: {
    type: Number
  },
  isActive: {
    type: Boolean,
    default: true
  },
  autoContribute: {
    type: Boolean,
    default: false
  },
  contributionDay: {
    type: Number,
    min: 1,
    max: 31
  },
  color: {
    type: String,
    default: '#4CAF50'
  },
  icon: {
    type: String,
    default: 'piggy-bank'
  }
}, { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } });

savingsGoalSchema.virtual('progress').get(function() {
  if (this.targetAmount === 0) return 100;
  return Math.round((this.currentAmount / this.targetAmount) * 10000) / 100;
});

savingsGoalSchema.virtual('remainingAmount').get(function() {
  return Math.max(0, this.targetAmount - this.currentAmount);
});

savingsGoalSchema.virtual('monthsRemaining').get(function() {
  if (!this.targetDate) return null;
  const now = new Date();
  const target = new Date(this.targetDate);
  const months = (target.getFullYear() - now.getFullYear()) * 12 + (target.getMonth() - now.getMonth());
  return Math.max(0, months);
});

savingsGoalSchema.index({ userId: 1, isActive: 1 });
savingsGoalSchema.index({ userId: 1, category: 1 });

const SavingsGoal = mongoose.model('SavingsGoal', savingsGoalSchema);

module.exports = { SavingsGoal, GOAL_CATEGORIES };
