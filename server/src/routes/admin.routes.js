const express = require('express');
const { getDashboard, getRules, createRule, updateRule, uploadRegulatoryDoc, createScheme, getRegulatoryDocs } = require('../controllers/admin.controller');
const { protect, adminOnly } = require('../middleware/auth');
const { regulatoryDocUpload } = require('../middleware/upload');
const router = express.Router();

router.use(protect, adminOnly);
router.get('/dashboard', getDashboard);
router.get('/rules', getRules);
router.post('/rules', createRule);
router.put('/rules/:id', updateRule);
router.get('/regulatory-docs', getRegulatoryDocs);
router.post('/regulatory-docs', regulatoryDocUpload.single('file'), uploadRegulatoryDoc);
router.post('/schemes', createScheme);

module.exports = router;
