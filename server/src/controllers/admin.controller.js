const Rule = require('../models/Rule');
const RegulatoryDocument = require('../models/RegulatoryDocument');
const GovernmentScheme = require('../models/GovernmentScheme');
const User = require('../models/User');
const Application = require('../models/Application');
const { generateEmbedding } = require('../services/aiService');
const fs = require('fs');
const path = require('path');

const getDashboard = async (req, res, next) => {
  try {
    const [totalUsers, totalApplications, totalRules, pendingDocs] = await Promise.all([
      User.countDocuments(),
      Application.countDocuments(),
      Rule.countDocuments({ isActive: true }),
      RegulatoryDocument.countDocuments({ processingStatus: 'pending' })
    ]);
    res.json({ success: true, data: { totalUsers, totalApplications, totalRules, pendingDocs } });
  } catch (error) { next(error); }
};

const getRules = async (req, res, next) => {
  try {
    const rules = await Rule.find().sort({ category: 1 });
    res.json({ success: true, data: rules });
  } catch (error) { next(error); }
};

const createRule = async (req, res, next) => {
  try {
    const rule = await Rule.create(req.body);
    res.status(201).json({ success: true, data: rule });
  } catch (error) { next(error); }
};

const updateRule = async (req, res, next) => {
  try {
    const rule = await Rule.findByIdAndUpdate(
      req.params.id,
      { ...req.body },
      { new: true, runValidators: true }
    );
    if (!rule) return res.status(404).json({ success: false, message: 'Rule not found.' });
    res.json({ success: true, data: rule });
  } catch (error) { next(error); }
};

const getRegulatoryDocs = async (req, res, next) => {
  try {
    const docs = await RegulatoryDocument.find()
      .select('-chunks.embedding') // don't send raw vectors to frontend
      .sort({ createdAt: -1 });
    res.json({ success: true, data: docs });
  } catch (error) { next(error); }
};

const uploadRegulatoryDoc = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded.' });

    const { title, authority, state, documentType, effectiveDate, sector } = req.body;

    if (!title || !authority) {
      return res.status(400).json({ success: false, message: 'Title and authority are required.' });
    }

    const doc = await RegulatoryDocument.create({
      title,
      sourceFile: req.file.path,
      authority,
      state: state || 'National',
      documentType: documentType || 'Notification',
      effectiveDate: effectiveDate ? new Date(effectiveDate) : undefined,
      sector,
      uploadedBy: req.user._id,
      processingStatus: 'pending'
    });

    // Trigger async processing
    processRegulatoryDocument(doc._id).catch(err =>
      console.error(`Processing failed for doc ${doc._id}:`, err.message)
    );

    res.status(201).json({
      success: true,
      data: doc,
      message: 'Document uploaded. Processing started in background.'
    });
  } catch (error) { next(error); }
};

/**
 * Read file content and chunk it into sections for embedding.
 * Handles .txt and simple text extraction.
 */
const extractAndChunk = (filePath) => {
  try {
    const ext  = path.extname(filePath).toLowerCase();
    let content = '';

    if (ext === '.txt') {
      content = fs.readFileSync(filePath, 'utf8');
    } else if (ext === '.pdf') {
      // For real PDF parsing, install pdf-parse: npm install pdf-parse
      // For now read raw bytes and try to extract visible text
      try {
        const pdfParse = require('pdf-parse');
        // pdf-parse is sync-like but returns a promise — handled in caller
        return null; // signal to use async path
      } catch {
        content = `[PDF file: ${path.basename(filePath)} — install pdf-parse for full text extraction]`;
      }
    } else {
      content = fs.readFileSync(filePath, 'utf8');
    }

    // Split into chunks of ~500 words each, preserving paragraphs
    const paragraphs = content.split(/\n{2,}/).filter(p => p.trim().length > 20);
    const chunks = [];
    let buffer = '';
    let chunkIndex = 0;

    for (const para of paragraphs) {
      buffer += para + '\n\n';
      const wordCount = buffer.split(/\s+/).length;
      if (wordCount >= 300) {
        chunks.push({ index: chunkIndex++, text: buffer.trim() });
        buffer = '';
      }
    }
    if (buffer.trim()) {
      chunks.push({ index: chunkIndex++, text: buffer.trim() });
    }

    // If no paragraphs (single block), chunk by character count
    if (chunks.length === 0 && content.trim()) {
      const size = 1500;
      for (let i = 0; i < content.length; i += size) {
        chunks.push({ index: chunkIndex++, text: content.slice(i, i + size).trim() });
      }
    }

    return chunks.length > 0 ? chunks : [{ index: 0, text: content.trim().slice(0, 2000) }];
  } catch (err) {
    return [{ index: 0, text: `Document: ${path.basename(filePath)}` }];
  }
};

const processRegulatoryDocument = async (docId) => {
  const doc = await RegulatoryDocument.findById(docId);
  if (!doc) return;

  doc.processingStatus = 'processing';
  await doc.save();

  try {
    const ext = path.extname(doc.sourceFile).toLowerCase();
    let rawChunks = [];

    if (ext === '.pdf') {
      try {
        const pdfParse = require('pdf-parse');
        const dataBuffer = fs.readFileSync(doc.sourceFile);
        const pdfData = await pdfParse(dataBuffer);
        const text = pdfData.text;

        // Chunk PDF text
        const paragraphs = text.split(/\n{2,}/).filter(p => p.trim().length > 20);
        let buffer = '', chunkIndex = 0;
        for (const para of paragraphs) {
          buffer += para + '\n\n';
          if (buffer.split(/\s+/).length >= 300) {
            rawChunks.push({ index: chunkIndex++, text: buffer.trim() });
            buffer = '';
          }
        }
        if (buffer.trim()) rawChunks.push({ index: chunkIndex++, text: buffer.trim() });
        if (rawChunks.length === 0) rawChunks = [{ index: 0, text: text.slice(0, 2000) }];
      } catch {
        // pdf-parse not installed — use filename as placeholder
        rawChunks = [{
          index: 0,
          text: `Regulatory document: ${doc.title}. Issued by ${doc.authority}. 
This document covers regulations related to ${doc.sector || 'industrial operations'} 
under the jurisdiction of ${doc.state}. Document type: ${doc.documentType}.`
        }];
      }
    } else {
      rawChunks = extractAndChunk(doc.sourceFile);
    }

    // Generate embeddings for each chunk
    const chunks = [];
    for (const raw of rawChunks) {
      const chunkObj = {
        chunkId: `${docId}-chunk-${raw.index}`,
        sectionTitle: raw.index === 0 ? `${doc.title} — Overview` : `${doc.title} — Section ${raw.index + 1}`,
        content: raw.text,
        pageNumber: raw.index + 1,
        embedding: [],
      };
      try {
        chunkObj.embedding = await generateEmbedding(raw.text);
      } catch (e) {
        console.warn(`Embedding failed for chunk ${raw.index}: ${e.message}`);
      }
      chunks.push(chunkObj);
    }

    doc.chunks = chunks;
    doc.processingStatus = 'completed';
    await doc.save();
    console.log(`✅ Processed "${doc.title}" — ${chunks.length} chunks, ${chunks.filter(c => c.embedding.length > 0).length} embedded`);
  } catch (error) {
    doc.processingStatus = 'failed';
    await doc.save();
    console.error(`❌ Failed to process "${doc.title}":`, error.message);
  }
};

const createScheme = async (req, res, next) => {
  try {
    const scheme = await GovernmentScheme.create(req.body);
    res.status(201).json({ success: true, data: scheme });
  } catch (error) { next(error); }
};

module.exports = { getDashboard, getRules, createRule, updateRule, getRegulatoryDocs, uploadRegulatoryDoc, createScheme };
