const Application = require('../models/Application');
const path = require('path');

const getMyApprovals = async (req, res, next) => {
  try {
    const { status, category } = req.query;
    const filter = { userId: req.user._id };
    if (status) filter.status = status;
    if (category) filter.category = category;
    
    const applications = await Application.find(filter).sort({ createdAt: -1 });
    
    const statusCounts = await Application.aggregate([
      { $match: { userId: req.user._id } },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);
    
    res.json({ success: true, data: applications, statusCounts });
  } catch (error) { next(error); }
};

const getApprovalById = async (req, res, next) => {
  try {
    const app = await Application.findOne({ _id: req.params.id, userId: req.user._id });
    if (!app) return res.status(404).json({ success: false, message: 'Application not found.' });
    res.json({ success: true, data: app });
  } catch (error) { next(error); }
};

const updateStatus = async (req, res, next) => {
  try {
    const { status, note, rejectionReason, inspectionDate, licenseNumber, expiryDate } = req.body;
    
    const VALID_TRANSITIONS = {
      'NOT_STARTED': ['DOCUMENTS_PREPARED'],
      'DOCUMENTS_PREPARED': ['SUBMITTED', 'NOT_STARTED'],
      'SUBMITTED': ['UNDER_REVIEW', 'REJECTED'],
      'UNDER_REVIEW': ['INSPECTION', 'APPROVED', 'REJECTED'],
      'INSPECTION': ['APPROVED', 'REJECTED'],
      'APPROVED': [],
      'REJECTED': ['NOT_STARTED']
    };
    
    const app = await Application.findOne({ _id: req.params.id, userId: req.user._id });
    if (!app) return res.status(404).json({ success: false, message: 'Application not found.' });
    
    if (!VALID_TRANSITIONS[app.status]?.includes(status)) {
      return res.status(400).json({ 
        success: false, 
        message: `Invalid transition from ${app.status} to ${status}.`,
        validTransitions: VALID_TRANSITIONS[app.status]
      });
    }
    
    app.status = status;
    if (note) app.notes = note;
    if (rejectionReason) app.rejectionReason = rejectionReason;
    if (inspectionDate) app.inspectionDate = new Date(inspectionDate);
    if (licenseNumber) app.licenseNumber = licenseNumber;
    if (expiryDate) app.expiryDate = new Date(expiryDate);
    if (status === 'APPROVED') app.approvedAt = new Date();
    if (status === 'REJECTED') app.rejectedAt = new Date();
    
    await app.save();
    
    // If approved, generate compliance tasks
    if (status === 'APPROVED') {
      await generateComplianceTasks(app, req.user._id);
    }
    
    res.json({ success: true, data: app, message: `Status updated to ${status}` });
  } catch (error) { next(error); }
};

const uploadDocument = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded.' });
    
    const app = await Application.findOne({ _id: req.params.id, userId: req.user._id });
    if (!app) return res.status(404).json({ success: false, message: 'Application not found.' });
    
    const docEntry = {
      documentName: req.body.documentName || req.file.originalname,
      originalName: req.file.originalname,
      filePath: req.file.path,
      fileSize: req.file.size,
      mimeType: req.file.mimetype,
      verificationStatus: 'pending'
    };
    
    // Remove existing doc with same name and add new one
    app.uploadedDocuments = app.uploadedDocuments.filter(d => d.documentName !== docEntry.documentName);
    app.uploadedDocuments.push(docEntry);
    
    // Auto-advance status if all required docs are uploaded
    if (app.status === 'NOT_STARTED') app.status = 'DOCUMENTS_PREPARED';
    
    await app.save();
    res.json({ success: true, data: app, message: 'Document uploaded successfully.' });
  } catch (error) { next(error); }
};

// Helper: generate compliance tasks after approval
const generateComplianceTasks = async (application, userId) => {
  const ComplianceTask = require('../models/ComplianceTask');
  const COMPLIANCE_TEMPLATES = {
    'PCB_NOC_WASTEWATER': [
      { taskName: 'Quarterly Effluent Quality Report', frequency: 'quarterly', daysFromNow: 90 },
      { taskName: 'Annual PCB Compliance Return', frequency: 'yearly', daysFromNow: 365 },
    ],
    'FIRE_NOC': [
      { taskName: 'Annual Fire Safety Audit', frequency: 'yearly', daysFromNow: 365 },
      { taskName: 'Fire Equipment Inspection', frequency: 'half-yearly', daysFromNow: 180 },
    ],
    'FACTORY_LICENSE': [
      { taskName: 'Annual Factory License Renewal', frequency: 'yearly', daysFromNow: 365 },
      { taskName: 'Monthly Accident Report Submission', frequency: 'monthly', daysFromNow: 30 },
    ],
    'DEFAULT': [
      { taskName: `${application.approvalName} Annual Renewal`, frequency: 'yearly', daysFromNow: 365 },
    ]
  };
  
  const templates = COMPLIANCE_TEMPLATES[application.approvalId] || COMPLIANCE_TEMPLATES['DEFAULT'];
  
  const tasks = templates.map(t => ({
    userId,
    profileId: application.profileId,
    applicationId: application._id,
    approvalId: application.approvalId,
    taskName: t.taskName,
    frequency: t.frequency,
    category: application.category,
    issuingAuthority: application.issuingAuthority,
    dueDate: new Date(Date.now() + t.daysFromNow * 24 * 60 * 60 * 1000),
    status: 'upcoming'
  }));
  
  await ComplianceTask.insertMany(tasks);
};

module.exports = { getMyApprovals, getApprovalById, updateStatus, uploadDocument };
