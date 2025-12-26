const US_STATES = require('../config/usStates');

const validateUSPhone = (phone) => {
  const phoneRegex = /^\+1[0-9]{10}$/;
  return phoneRegex.test(phone);
};

const validateZipCode = (zip) => {
  const zipRegex = /^[0-9]{5}(-[0-9]{4})?$/;
  return zipRegex.test(zip);
};

const validateState = (stateCode) => {
  return US_STATES.some(state => state.code === stateCode);
};

const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const validateAge = (dateOfBirth) => {
  const dob = new Date(dateOfBirth);
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const monthDiff = today.getMonth() - dob.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  
  return age >= 18;
};

module.exports = {
  validateUSPhone,
  validateZipCode,
  validateState,
  validateEmail,
  validateAge
};
