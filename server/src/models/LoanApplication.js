const mongoose = require('mongoose');

const loanApplicationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    trim: true,
    lowercase: true
  },
  phone: {
    type: String,
    trim: true
  },
  loanType: {
    type: String,
    required: [true, 'Loan type is required'],
    enum: [
      'PAYDAY_LOAN',
      'INSTALLMENT_LOANS', 
      'NO_CREDIT_CHECK_LOANS',
      'BAD_CREDIT_LOANS',
      'PERSONAL_LOAN',
      'DEBT_CONSOLIDATION_LOAN',
      'EMERGENCY_LOAN',
      'AUTO_LOAN',
      'HOME_LOAN',
      'STUDENT_LOAN',
      'BUSINESS_LOAN'
    ]
  },
  loanAmount: {
    type: Number,
    required: [true, 'Loan amount is required'],
    min: [100, 'Minimum loan amount is $100'],
    max: [100000, 'Maximum loan amount is $100,000']
  },
  creditScoreRange: {
    type: String,
    enum: ['EXCELLENT_750_PLUS', 'GOOD_700_749', 'FAIR_650_699', 'POOR_600_649', 'BAD_BELOW_600', 'UNKNOWN'],
    default: 'UNKNOWN'
  },
  employmentStatus: {
    type: String,
    enum: ['EMPLOYED', 'SELF_EMPLOYED', 'UNEMPLOYED', 'RETIRED', 'STUDENT', 'OTHER'],
    default: 'EMPLOYED'
  },
  monthlyIncome: {
    type: Number,
    min: 0,
    default: 0
  },
  loanPurpose: {
    type: String,
    trim: true
  },
  tcpaConsent: {
    type: Boolean,
    required: [true, 'TCPA consent is required'],
    default: false
  },
  status: {
    type: String,
    enum: ['PENDING', 'UNDER_REVIEW', 'APPROVED', 'DENIED', 'WITHDRAWN'],
    default: 'PENDING'
  },
  applicationNumber: {
    type: String
  },
  notes: {
    type: String,
    trim: true
  },
  submittedAt: {
    type: Date,
    default: Date.now
  },
  reviewedAt: {
    type: Date
  },
  reviewedBy: {
    type: String
  }
}, {
  timestamps: true
});

loanApplicationSchema.pre('save', async function(next) {
  if (!this.applicationNumber) {
    const date = new Date();
    const year = date.getFullYear().toString().slice(-2);
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    this.applicationNumber = `LA${year}${month}-${random}`;
  }
  next();
});

loanApplicationSchema.index({ user: 1, createdAt: -1 });
loanApplicationSchema.index({ applicationNumber: 1 });
loanApplicationSchema.index({ status: 1 });

module.exports = mongoose.model('LoanApplication', loanApplicationSchema);
