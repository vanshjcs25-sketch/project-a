const mongoose = require('mongoose');

const conditionSchema = new mongoose.Schema({
  field: { type: String, required: true }, // e.g., "sector", "employeeCount"
  operator: { 
    type: String, 
    required: true,
    enum: ['eq', 'neq', 'gt', 'gte', 'lt', 'lte', 'in', 'nin', 'exists']
  },
  value: { type: mongoose.Schema.Types.Mixed, required: true }
}, { _id: false });

const conditionGroupSchema = new mongoose.Schema({
  logic: { type: String, enum: ['AND', 'OR'], default: 'AND' },
  conditions: [conditionSchema]
}, { _id: false });

const requiredDocumentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String },
  isMandatory: { type: Boolean, default: true },
  fileTypes: [{ type: String }] // e.g., ['pdf', 'jpg']
}, { _id: false });

const ruleSchema = new mongoose.Schema({
  approvalId: { type: String, required: true, unique: true }, // e.g., "PCB_NOC_WASTEWATER"
  approvalName: { type: String, required: true },
  category: { 
    type: String, 
    required: true,
    enum: ['Environmental', 'Fire & Safety', 'Labor', 'Land & Building', 'Tax & Finance', 'Sector-Specific', 'Municipal']
  },
  issuingAuthority: { type: String, required: true },
  description: { type: String, required: true },
  conditionGroup: conditionGroupSchema,
  requiredDocuments: [requiredDocumentSchema],
  sladays: { type: Number, default: 30 }, // typical processing days
  portalUrl: { type: String },
  legalBasis: { type: String }, // e.g., "Water (Prevention and Control of Pollution) Act, 1974"
  version: { type: Number, default: 1 },
  isActive: { type: Boolean, default: true },
  tags: [{ type: String }],
}, { timestamps: true });

module.exports = mongoose.model('Rule', ruleSchema);
