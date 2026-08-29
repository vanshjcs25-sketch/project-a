const { ragQuery, generateText } = require('../services/aiService');
const IndustryProfile = require('../models/IndustryProfile');

const askQuestion = async (req, res, next) => {
  try {
    const { question } = req.body;
    if (!question || question.trim().length < 5) {
      return res.status(400).json({ success: false, message: 'Please provide a valid question.' });
    }
    
    // Get user's profile for context-aware retrieval
    const profile = await IndustryProfile.findOne({ userId: req.user._id });
    
    const result = await ragQuery(question, profile ? profile.toObject() : null);
    
    res.json({
      success: true,
      data: {
        question,
        answer: result.answer,
        sources: result.sources,
        hasGrounding: result.hasGrounding,
        disclaimer: 'This response is based on indexed regulatory documents. Always verify with the relevant authority.'
      }
    });
  } catch (error) {
    if (error.message.includes('AI_API_KEY')) {
      return res.status(503).json({ success: false, message: 'AI service not configured.' });
    }
    next(error);
  }
};

const explainApproval = async (req, res, next) => {
  try {
    const { approvalName, reason, legalBasis } = req.body;
    
    const prompt = `Explain in simple terms why an industrial unit needs "${approvalName}". 
    The legal basis is: ${legalBasis || 'applicable environmental and industrial regulations'}.
    The specific reason for this unit: ${reason}.
    Provide a clear, concise explanation in 2-3 sentences.`;
    
    const explanation = await generateText(prompt);
    res.json({ success: true, data: { explanation } });
  } catch (error) { next(error); }
};

module.exports = { askQuestion, explainApproval };
