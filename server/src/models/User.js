const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { EMPLOYMENT_TYPES, PAY_FREQUENCIES } = require('../config/constants');
const US_STATES = require('../config/usStates');

const validStateCodes = US_STATES.map(state => state.code);

const addressSchema = new mongoose.Schema({
  street: { type: String },
  unit: { type: String },
  city: { type: String },
  state: { 
    type: String, 
    uppercase: true,
    validate: {
      validator: function(v) {
        return !v || validStateCodes.includes(v);
      },
      message: props => `${props.value} is not a valid US state code`
    }
  },
  zipCode: { 
    type: String,
    validate: {
      validator: function(v) {
        return !v || /^[0-9]{5}(-[0-9]{4})?$/.test(v);
      },
      message: props => `${props.value} is not a valid ZIP code`
    }
  },
  country: { type: String, default: 'US' }
}, { _id: false });

const userSchema = new mongoose.Schema({
  email: { 
    type: String, 
    required: true, 
    unique: true, 
    lowercase: true, 
    trim: true 
  },
  password: { 
    type: String, 
    required: true, 
    minlength: 8 
  },
  name: { 
    type: String, 
    required: true 
  },
  phone: { 
    type: String,
    validate: {
      validator: function(v) {
        return !v || /^\+1[0-9]{10}$/.test(v);
      },
      message: props => `${props.value} is not a valid US phone number`
    }
  },
  dateOfBirth: { type: Date },
  
  address: addressSchema,
  
  employmentType: { 
    type: String, 
    enum: EMPLOYMENT_TYPES 
  },
  employerName: { type: String },
  occupation: { type: String },
  annualIncome: { type: Number },
  payFrequency: { 
    type: String, 
    enum: PAY_FREQUENCIES 
  },
  
  currency: { type: String, default: 'USD' },
  timezone: { type: String, default: 'America/New_York' },
  locale: { type: String, default: 'en-US' },
  notificationsEnabled: { type: Boolean, default: true },
  
  isUSResident: { type: Boolean, default: true },
  agreedToTerms: { type: Boolean, required: true },
  agreedToPrivacy: { type: Boolean, required: true },
  termsAgreedAt: { type: Date },
  
  profileComplete: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  lastLoginAt: { type: Date }
}, { 
  timestamps: true 
});

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.toJSON = function() {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

const User = mongoose.model('User', userSchema);

module.exports = User;
