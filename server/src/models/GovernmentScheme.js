const mongoose = require('mongoose');

const governmentSchemeSchema = new mongoose.Schema({
  schemeName: { type: String, required: true },
  schemeCode: { type: String, unique: true },
  ministry: { type: String, required: true },
  description: { type: String, required: true },
  benefits: { type: String },
  eligibilityCriteria: {
    sectors: [{ type: String }],
    investmentScales: [{ type: String }],
    states: [{ type: String }], // empty = all states
    minEmployees: { type: Number },
    maxEmployees: { type: Number },
  },
  applicationProcess: { type: String },
  portalUrl: { type: String },
  deadline: { type: Date },
  isActive: { type: Boolean, default: true },
  tags: [{ type: String }],
}, { timestamps: true });

module.exports = mongoose.model('GovernmentScheme', governmentSchemeSchema);
