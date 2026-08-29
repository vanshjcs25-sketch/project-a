const express = require('express');
const { protect } = require('../middleware/auth');
const Application = require('../models/Application');
const router = express.Router();

router.use(protect);
router.get('/', async (req, res, next) => {
  try {
    const applications = await Application.find({ userId: req.user._id });
    const allDocs = applications.flatMap(app => 
      app.uploadedDocuments.map(doc => ({
        ...doc,
        applicationId: app._id,
        approvalName: app.approvalName
      }))
    );
    res.json({ success: true, data: allDocs });
  } catch (error) { next(error); }
});

module.exports = router;
