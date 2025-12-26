const mongoose = require('mongoose');

const savingsContributionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  goalId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'SavingsGoal',
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  date: {
    type: Date,
    default: Date.now
  },
  notes: {
    type: String,
    trim: true
  }
}, { timestamps: true });

savingsContributionSchema.index({ userId: 1, goalId: 1 });
savingsContributionSchema.index({ goalId: 1, date: -1 });

const SavingsContribution = mongoose.model('SavingsContribution', savingsContributionSchema);

module.exports = SavingsContribution;
