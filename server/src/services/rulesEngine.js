/**
 * Deterministic Rules Engine
 * Evaluates an industry profile against all active rules
 * and returns applicable approvals with reasons.
 */

const Rule = require('../models/Rule');

/**
 * Evaluate a single condition against the profile
 */
const evaluateCondition = (condition, profile) => {
  const { field, operator, value } = condition;
  
  // Support nested fields using dot notation (e.g., "environmentalImpact.generatesWastewater")
  const fieldValue = field.split('.').reduce((obj, key) => {
    return obj && obj[key] !== undefined ? obj[key] : undefined;
  }, profile);

  if (fieldValue === undefined) return false;

  switch (operator) {
    case 'eq':   return fieldValue == value;
    case 'neq':  return fieldValue != value;
    case 'gt':   return Number(fieldValue) > Number(value);
    case 'gte':  return Number(fieldValue) >= Number(value);
    case 'lt':   return Number(fieldValue) < Number(value);
    case 'lte':  return Number(fieldValue) <= Number(value);
    case 'in':   return Array.isArray(value) && value.includes(fieldValue);
    case 'nin':  return Array.isArray(value) && !value.includes(fieldValue);
    case 'exists': return value ? fieldValue !== undefined && fieldValue !== null : fieldValue === undefined || fieldValue === null;
    default:     return false;
  }
};

/**
 * Evaluate a condition group (AND/OR logic)
 */
const evaluateConditionGroup = (group, profile) => {
  if (!group || !group.conditions || group.conditions.length === 0) return true;
  
  if (group.logic === 'OR') {
    return group.conditions.some(cond => evaluateCondition(cond, profile));
  }
  // Default: AND
  return group.conditions.every(cond => evaluateCondition(cond, profile));
};

/**
 * Generate a human-readable reason for why an approval applies
 */
const generateReason = (rule, profile) => {
  const reasons = [];
  
  if (rule.conditionGroup && rule.conditionGroup.conditions) {
    rule.conditionGroup.conditions.forEach(cond => {
      const fieldLabels = {
        'sector': 'Sector',
        'state': 'State',
        'investmentScale': 'Investment Scale',
        'employeeCount': 'Employee Count',
        'projectStage': 'Project Stage',
        'environmentalImpact.generatesWastewater': 'Wastewater Generation',
        'environmentalImpact.generatesHazardousWaste': 'Hazardous Waste Generation',
        'environmentalImpact.airEmissions': 'Air Emissions',
        'environmentalImpact.usesBoiler': 'Boiler Usage',
      };
      const label = fieldLabels[cond.field] || cond.field;
      
      switch(cond.operator) {
        case 'eq':  reasons.push(`${label} is "${cond.value}"`); break;
        case 'in':  reasons.push(`${label} is one of [${cond.value.join(', ')}]`); break;
        case 'gt':  reasons.push(`${label} exceeds ${cond.value}`); break;
        case 'gte': reasons.push(`${label} is ${cond.value} or more`); break;
        case 'lt':  reasons.push(`${label} is less than ${cond.value}`); break;
        case 'lte': reasons.push(`${label} is ${cond.value} or below`); break;
        default:    reasons.push(`${label} meets required criteria`);
      }
    });
  }
  
  if (reasons.length === 0) return 'Required for your industry profile.';
  return `Required because: ${reasons.join(` ${rule.conditionGroup?.logic || 'AND'} `)}`;
};

/**
 * Main function: Analyze a profile and return all applicable approvals
 */
const analyzeProfile = async (profile) => {
  const activeRules = await Rule.find({ isActive: true });
  
  const applicableApprovals = [];
  const notApplicable = [];
  
  for (const rule of activeRules) {
    const isApplicable = evaluateConditionGroup(rule.conditionGroup, profile);
    
    if (isApplicable) {
      applicableApprovals.push({
        approvalId: rule.approvalId,
        approvalName: rule.approvalName,
        category: rule.category,
        issuingAuthority: rule.issuingAuthority,
        description: rule.description,
        requiredDocuments: rule.requiredDocuments,
        sladays: rule.sladays,
        portalUrl: rule.portalUrl,
        legalBasis: rule.legalBasis,
        reason: generateReason(rule, profile),
      });
    } else {
      notApplicable.push({ approvalId: rule.approvalId, approvalName: rule.approvalName });
    }
  }
  
  return { applicableApprovals, notApplicable, totalRulesEvaluated: activeRules.length };
};

module.exports = { analyzeProfile, evaluateCondition, evaluateConditionGroup };
