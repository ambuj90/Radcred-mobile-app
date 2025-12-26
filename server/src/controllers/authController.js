const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { validateUSPhone, validateEmail, validateAge } = require('../utils/validators');

const generateToken = (userId) => {
  return jwt.sign(
    { userId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

const register = async (req, res) => {
  try {
    const { email, password, name, firstName, lastName, phone, dateOfBirth } = req.body;

    const fullName = name || (firstName && lastName ? `${firstName} ${lastName}`.trim() : null);

    if (!email || !password || !fullName) {
      return res.status(400).json({ message: 'Email, password, and name are required' });
    }

    if (!validateEmail(email)) {
      return res.status(400).json({ message: 'Invalid email format' });
    }

    if (password.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters' });
    }

    if (phone && !validateUSPhone(phone)) {
      return res.status(400).json({ message: 'Invalid US phone format. Use +1XXXXXXXXXX' });
    }

    if (dateOfBirth && !validateAge(dateOfBirth)) {
      return res.status(400).json({ message: 'User must be at least 18 years old' });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    const user = await User.create({
      email,
      password,
      name: fullName,
      phone,
      dateOfBirth,
      agreedToTerms: true,
      agreedToPrivacy: true,
      termsAgreedAt: new Date()
    });

    const token = generateToken(user._id);

    res.status(201).json({
      user: user.toJSON(),
      token
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    user.lastLoginAt = new Date();
    await user.save();

    const token = generateToken(user._id);

    res.json({
      user: user.toJSON(),
      token
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const getMe = async (req, res) => {
  try {
    res.json({ user: req.user });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  register,
  login,
  getMe
};
