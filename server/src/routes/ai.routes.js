const express = require('express');
const { askQuestion, explainApproval } = require('../controllers/ai.controller');
const { protect } = require('../middleware/auth');
const router = express.Router();

router.use(protect);
router.post('/ask', askQuestion);
router.post('/explain', explainApproval);

module.exports = router;
