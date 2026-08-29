const express = require('express');
const { createProfile, getProfile, updateProfile, analyzeMyProfile } = require('../controllers/profile.controller');
const { protect } = require('../middleware/auth');
const router = express.Router();

router.use(protect);
router.post('/', createProfile);
router.get('/', getProfile);
router.put('/', updateProfile);
router.post('/analyze', analyzeMyProfile);

module.exports = router;
