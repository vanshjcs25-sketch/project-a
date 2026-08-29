const express = require('express');
const { getMyApprovals, getApprovalById, updateStatus, uploadDocument } = require('../controllers/approval.controller');
const { protect } = require('../middleware/auth');
const { documentUpload } = require('../middleware/upload');
const router = express.Router();

router.use(protect);
router.get('/', getMyApprovals);
router.get('/:id', getApprovalById);
router.patch('/:id/status', updateStatus);
router.post('/:id/documents', documentUpload.single('file'), uploadDocument);

module.exports = router;
