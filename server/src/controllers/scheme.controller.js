const GovernmentScheme = require('../models/GovernmentScheme');
const IndustryProfile = require('../models/IndustryProfile');

const getSchemes = async (req, res, next) => {
  try {
    const profile = await IndustryProfile.findOne({ userId: req.user._id });
    
    let query = { isActive: true };
    
    if (profile) {
      // Filter schemes applicable to user's profile
      query.$or = [
        { 'eligibilityCriteria.sectors': { $size: 0 } },
        { 'eligibilityCriteria.sectors': profile.sector },
        { 'eligibilityCriteria.sectors': { $exists: false } }
      ];
    }
    
    const schemes = await GovernmentScheme.find(query).sort({ createdAt: -1 });
    
    res.json({ success: true, data: schemes, total: schemes.length });
  } catch (error) { next(error); }
};

const getSchemeById = async (req, res, next) => {
  try {
    const scheme = await GovernmentScheme.findById(req.params.id);
    if (!scheme) return res.status(404).json({ success: false, message: 'Scheme not found.' });
    res.json({ success: true, data: scheme });
  } catch (error) { next(error); }
};

module.exports = { getSchemes, getSchemeById };
