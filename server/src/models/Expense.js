const mongoose = require('mongoose');

const EXPENSE_CATEGORIES = [
  'HOUSING_RENT', 'HOUSING_MORTGAGE', 'HOUSING_PROPERTY_TAX', 'HOUSING_HOA', 'HOUSING_INSURANCE', 'HOUSING_MAINTENANCE',
  'UTILITIES_ELECTRIC', 'UTILITIES_GAS', 'UTILITIES_WATER', 'UTILITIES_INTERNET', 'UTILITIES_PHONE',
  'TRANSPORT_CAR_PAYMENT', 'TRANSPORT_INSURANCE', 'TRANSPORT_GAS', 'TRANSPORT_MAINTENANCE', 'TRANSPORT_PARKING', 'TRANSPORT_TRANSIT', 'TRANSPORT_RIDESHARE',
  'FOOD_GROCERIES', 'FOOD_RESTAURANTS', 'FOOD_DELIVERY', 'FOOD_COFFEE',
  'HEALTHCARE_INSURANCE', 'HEALTHCARE_DOCTOR', 'HEALTHCARE_PRESCRIPTIONS', 'HEALTHCARE_DENTAL', 'HEALTHCARE_VISION', 'HEALTHCARE_HSA',
  'FINANCIAL_CREDIT_CARD', 'FINANCIAL_STUDENT_LOAN', 'FINANCIAL_PERSONAL_LOAN', 'FINANCIAL_401K', 'FINANCIAL_IRA', 'FINANCIAL_SAVINGS',
  'INSURANCE_LIFE', 'INSURANCE_DISABILITY',
  'SUBSCRIPTIONS_STREAMING', 'SUBSCRIPTIONS_MUSIC', 'SUBSCRIPTIONS_SOFTWARE', 'SUBSCRIPTIONS_GYM', 'SUBSCRIPTIONS_OTHER',
  'CHILDCARE_DAYCARE', 'CHILDCARE_ACTIVITIES', 'CHILDCARE_SUPPORT',
  'EDUCATION_TUITION', 'EDUCATION_BOOKS', 'EDUCATION_COURSES',
  'SHOPPING_CLOTHING', 'SHOPPING_ELECTRONICS', 'SHOPPING_HOME',
  'ENTERTAINMENT_MOVIES', 'ENTERTAINMENT_EVENTS', 'ENTERTAINMENT_HOBBIES', 'ENTERTAINMENT_VACATION',
  'PERSONAL_CARE',
  'PETS_FOOD', 'PETS_VET', 'PETS_SUPPLIES',
  'GIVING_CHARITY', 'GIVING_RELIGIOUS',
  'OTHER'
];

const PAYMENT_METHODS = [
  'CASH', 'DEBIT_CARD', 'CREDIT_CARD', 'CHECK', 'BANK_TRANSFER',
  'VENMO', 'ZELLE', 'PAYPAL', 'APPLE_PAY', 'GOOGLE_PAY', 'OTHER'
];

const expenseSchema = new mongoose.Schema({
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
  category: {
    type: String,
    required: true,
    enum: EXPENSE_CATEGORIES
  },
  subcategory: {
    type: String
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
  paymentMethod: {
    type: String,
    enum: PAYMENT_METHODS
  },
  isEssential: {
    type: Boolean
  },
  isTaxDeductible: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

expenseSchema.virtual('categoryGroup').get(function() {
  if (!this.category) return null;
  const parts = this.category.split('_');
  return parts[0];
});

expenseSchema.index({ userId: 1, date: -1 });
expenseSchema.index({ userId: 1, category: 1 });

const Expense = mongoose.model('Expense', expenseSchema);

module.exports = { Expense, EXPENSE_CATEGORIES, PAYMENT_METHODS };
