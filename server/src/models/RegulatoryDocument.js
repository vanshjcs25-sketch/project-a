const mongoose = require('mongoose');

// For RAG pipeline - stores chunked regulatory documents
const regulatoryDocumentSchema = new mongoose.Schema({
  title: { type: String, required: true },
  sourceFile: { type: String, required: true },
  authority: { type: String, required: true },
  state: { type: String, default: 'National' },
  effectiveDate: { type: Date },
  sector: { type: String },
  documentType: { 
    type: String,
    enum: ['Act', 'Rule', 'Notification', 'Circular', 'Guideline', 'Order']
  },
  chunks: [{
    chunkId: { type: String, required: true },
    sectionTitle: { type: String },
    content: { type: String, required: true },
    pageNumber: { type: Number },
    embedding: { type: [Number] }, // vector embedding
    metadata: { type: Map, of: String }
  }],
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  processingStatus: { 
    type: String, 
    enum: ['pending', 'processing', 'completed', 'failed'],
    default: 'pending'
  },
}, { timestamps: true });

module.exports = mongoose.model('RegulatoryDocument', regulatoryDocumentSchema);
