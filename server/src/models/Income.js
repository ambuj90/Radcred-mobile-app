const mongoose = require('mongoose');
const { INCOME_SOURCES } = require('../config/constants');

const incomeSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  currency: {
    type: String,
    default: 'USD'
  },
  source: {
    type: String,
    enum: INCOME_SOURCES,
    required: true
  },
  description: {
    type: String
  },
  date: {
    type: Date,
    required: true
  },
  isRecurring: {
    type: Boolean,
    default: false
  },
  recurringDay: {
    type: Number,
    min: 1,
    max: 31
  },
  isGrossAmount: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

incomeSchema.index({ userId: 1, date: -1 });

const Income = mongoose.model('Income', incomeSchema);

module.exports = Income;
