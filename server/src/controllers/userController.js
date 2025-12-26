const User = require('../models/User');
const { validateUSPhone, validateState, validateAge } = require('../utils/validators');

const getProfile = async (req, res) => {
  try {
    res.json({ user: req.user });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const updateProfile = async (req, res) => {
  try {
    const allowedFields = [
      'name', 'phone', 'dateOfBirth', 
      'employmentType', 'employerName', 'occupation', 'annualIncome', 'payFrequency',
      'timezone'
    ];
    
    const addressFields = ['street', 'unit', 'city', 'state', 'zipCode'];
    
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (req.body.phone && !validateUSPhone(req.body.phone)) {
      return res.status(400).json({ message: 'Invalid US phone format. Use +1XXXXXXXXXX' });
    }

    if (req.body.dateOfBirth && !validateAge(req.body.dateOfBirth)) {
      return res.status(400).json({ message: 'User must be at least 18 years old' });
    }

    if (req.body.address) {
      if (req.body.address.state && !validateState(req.body.address.state)) {
        return res.status(400).json({ message: 'Invalid US state code' });
      }
      
      if (req.body.address.zipCode && !/^[0-9]{5}(-[0-9]{4})?$/.test(req.body.address.zipCode)) {
        return res.status(400).json({ message: 'Invalid ZIP code format' });
      }
    }

    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        user[field] = req.body[field];
      }
    });

    if (req.body.address) {
      if (!user.address) {
        user.address = {};
      }
      addressFields.forEach(field => {
        if (req.body.address[field] !== undefined) {
          user.address[field] = req.body.address[field];
        }
      });
    }

    const isProfileComplete = !!(
      user.name &&
      user.phone &&
      user.dateOfBirth &&
      user.address?.street &&
      user.address?.city &&
      user.address?.state &&
      user.address?.zipCode &&
      user.employmentType
    );
    user.profileComplete = isProfileComplete;

    await user.save();

    res.json({ user: user.toJSON() });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const updatePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Current password and new password are required' });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({ message: 'New password must be at least 8 characters' });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({ message: 'Current password is incorrect' });
    }

    user.password = newPassword;
    await user.save();

    res.json({ message: 'Password updated successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

const updateSettings = async (req, res) => {
  try {
    const allowedFields = ['notificationsEnabled', 'timezone'];
    
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        user[field] = req.body[field];
      }
    });

    await user.save();

    res.json({ user: user.toJSON() });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  getProfile,
  updateProfile,
  updatePassword,
  updateSettings
};
