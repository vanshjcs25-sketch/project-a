const mongoose = require('mongoose');

const industryProfileSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  companyName: { type: String, required: true, trim: true },
  sector: { 
    type: String, 
    required: true,
    enum: ['Textile', 'Electronics', 'Chemical', 'Food Processing', 'Pharmaceutical', 'Automobile', 'Steel', 'Cement', 'Paper', 'Leather', 'Other']
  },
  state: { type: String, required: true },
  district: { type: String, required: true },
  investmentScale: { 
    type: String, 
    required: true,
    enum: ['Micro', 'Small', 'Medium', 'Large']  // Micro < 1Cr, Small 1-10Cr, Medium 10-50Cr, Large > 50Cr
  },
  investmentAmount: { type: Number }, // in lakhs
  employeeCount: { type: Number, required: true },
  manufacturingActivity: { type: String, required: true },
  projectStage: {
    type: String,
    required: true,
    enum: ['Pre-establishment', 'Pre-operation', 'Operational', 'Expansion']
  },
  environmentalImpact: {
    generatesWastewater: { type: Boolean, default: false },
    wastewaterVolume: { type: Number, default: 0 }, // liters/day
    generatesHazardousWaste: { type: Boolean, default: false },
    hazardousWasteType: { type: String },
    airEmissions: { type: Boolean, default: false },
    usesBoiler: { type: Boolean, default: false },
  },
  isAnalyzed: { type: Boolean, default: false },
  lastAnalyzedAt: { type: Date },
}, { timestamps: true });

module.exports = mongoose.model('IndustryProfile', industryProfileSchema);
