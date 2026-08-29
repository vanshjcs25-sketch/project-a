const mongoose = require('mongoose');

const complianceTaskSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  profileId: { type: mongoose.Schema.Types.ObjectId, ref: 'IndustryProfile', required: true },
  applicationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Application' },
  approvalId: { type: String }, // references Rule.approvalId
  taskName: { type: String, required: true },
  description: { type: String },
  frequency: { 
    type: String, 
    enum: ['one-time', 'monthly', 'quarterly', 'half-yearly', 'yearly'],
    default: 'yearly'
  },
  dueDate: { type: Date, required: true },
  completedAt: { type: Date },
  status: { 
    type: String, 
    enum: ['upcoming', 'due', 'overdue', 'completed'],
    default: 'upcoming'
  },
  category: { type: String },
  issuingAuthority: { type: String },
  filingUrl: { type: String },
  penaltyForNonCompliance: { type: String },
  evidenceDocuments: [{
    originalName: String,
    filePath: String,
    uploadedAt: { type: Date, default: Date.now }
  }],
}, { timestamps: true });

// Auto-update status based on dueDate
complianceTaskSchema.pre('find', function() {
  const now = new Date();
  // This is handled at the application level for dynamic status
});

module.exports = mongoose.model('ComplianceTask', complianceTaskSchema);
