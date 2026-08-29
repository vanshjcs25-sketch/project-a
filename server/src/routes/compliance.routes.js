const express = require('express');
const { getComplianceTasks, markComplete, getUpcomingCalendar } = require('../controllers/compliance.controller');
const { protect } = require('../middleware/auth');
const { documentUpload } = require('../middleware/upload');
const router = express.Router();

router.use(protect);
router.get('/', getComplianceTasks);
router.get('/calendar', getUpcomingCalendar);
router.patch('/:id/complete', documentUpload.single('evidence'), markComplete);

module.exports = router;
