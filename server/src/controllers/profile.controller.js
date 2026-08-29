const IndustryProfile = require('../models/IndustryProfile');
const Application = require('../models/Application');
const ComplianceTask = require('../models/ComplianceTask');
const { analyzeProfile } = require('../services/rulesEngine');

const createProfile = async (req, res, next) => {
  try {
    const existing = await IndustryProfile.findOne({ userId: req.user._id });
    if (existing) {
      return res.status(409).json({ success: false, message: 'Profile already exists. Use PUT to update.' });
    }
    const profile = await IndustryProfile.create({ ...req.body, userId: req.user._id });
    res.status(201).json({ success: true, data: profile });
  } catch (error) { next(error); }
};

const getProfile = async (req, res, next) => {
  try {
    const profile = await IndustryProfile.findOne({ userId: req.user._id });
    if (!profile) return res.status(404).json({ success: false, message: 'Profile not found.' });
    res.json({ success: true, data: profile });
  } catch (error) { next(error); }
};

const updateProfile = async (req, res, next) => {
  try {
    const profile = await IndustryProfile.findOneAndUpdate(
      { userId: req.user._id },
      { ...req.body, isAnalyzed: false },
      { new: true, runValidators: true }
    );
    if (!profile) return res.status(404).json({ success: false, message: 'Profile not found.' });
    res.json({ success: true, data: profile });
  } catch (error) { next(error); }
};

const analyzeMyProfile = async (req, res, next) => {
  try {
    const profile = await IndustryProfile.findOne({ userId: req.user._id });
    if (!profile) return res.status(404).json({ success: false, message: 'Create a profile first.' });

    const { applicableApprovals, notApplicable, totalRulesEvaluated } = await analyzeProfile(profile.toObject());

    // Create/update Application records for applicable approvals
    const applicationPromises = applicableApprovals.map(async (approval) => {
      const existing = await Application.findOne({
        userId: req.user._id,
        approvalId: approval.approvalId,
        profileId: profile._id
      });
      if (!existing) {
        return Application.create({
          userId: req.user._id,
          profileId: profile._id,
          approvalId: approval.approvalId,
          approvalName: approval.approvalName,
          category: approval.category,
          issuingAuthority: approval.issuingAuthority,
          applicableReason: approval.reason,
          sladays: approval.sladays,
          status: 'NOT_STARTED'
        });
      }
      return existing;
    });

    await Promise.all(applicationPromises);

    profile.isAnalyzed = true;
    profile.lastAnalyzedAt = new Date();
    await profile.save();

    res.json({
      success: true,
      data: {
        applicableApprovals,
        notApplicable,
        totalRulesEvaluated,
        summary: {
          totalApplicable: applicableApprovals.length,
          categories: [...new Set(applicableApprovals.map(a => a.category))]
        }
      }
    });
  } catch (error) { next(error); }
};

module.exports = { createProfile, getProfile, updateProfile, analyzeMyProfile };
