const express = require('express');
const router = express.Router();
const { getProfile, updateProfile, updatePassword, updateSettings } = require('../controllers/userController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.put('/password', updatePassword);
router.put('/settings', updateSettings);

module.exports = router;
