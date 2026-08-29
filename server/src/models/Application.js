const mongoose = require('mongoose');

const statusHistorySchema = new mongoose.Schema({
  status: { type: String, required: true },
  changedAt: { type: Date, default: Date.now },
  note: { type: String },
  changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { _id: false });

const uploadedDocumentSchema = new mongoose.Schema({
  documentName: { type: String, required: true },
  originalName: { type: String, required: true },
  filePath: { type: String, required: true },
  fileSize: { type: Number },
  mimeType: { type: String },
  uploadedAt: { type: Date, default: Date.now },
  extractedMetadata: {
    companyName: String,
    licenseNumber: String,
    expiryDate: Date,
    issuingAuthority: String,
  },
  verificationStatus: { type: String, enum: ['pending', 'verified', 'discrepancy'], default: 'pending' }
}, { _id: false });

const applicationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  profileId: { type: mongoose.Schema.Types.ObjectId, ref: 'IndustryProfile', required: true },
  approvalId: { type: String, required: true }, // references Rule.approvalId
  approvalName: { type: String, required: true },
  category: { type: String, required: true },
  issuingAuthority: { type: String, required: true },
  status: {
    type: String,
    enum: ['NOT_STARTED', 'DOCUMENTS_PREPARED', 'SUBMITTED', 'UNDER_REVIEW', 'INSPECTION', 'APPROVED', 'REJECTED'],
    default: 'NOT_STARTED'
  },
  statusHistory: [statusHistorySchema],
  uploadedDocuments: [uploadedDocumentSchema],
  applicableReason: { type: String }, // deterministic reason from rules engine
  submittedAt: { type: Date },
  expectedCompletionDate: { type: Date },
  approvedAt: { type: Date },
  rejectedAt: { type: Date },
  rejectionReason: { type: String },
  inspectionDate: { type: Date },
  licenseNumber: { type: String },
  expiryDate: { type: Date },
  notes: { type: String },
  sladays: { type: Number, default: 30 },
}, { timestamps: true });

// Auto-set submittedAt and expectedCompletionDate
applicationSchema.pre('save', function(next) {
  if (this.isModified('status') && this.status === 'SUBMITTED' && !this.submittedAt) {
    this.submittedAt = new Date();
    this.expectedCompletionDate = new Date(Date.now() + this.sladays * 24 * 60 * 60 * 1000);
  }
  if (this.isModified('status')) {
    this.statusHistory.push({ status: this.status });
  }
  next();
});

module.exports = mongoose.model('Application', applicationSchema);
