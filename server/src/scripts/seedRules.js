require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const mongoose = require('mongoose');
const Rule = require('../models/Rule');
const GovernmentScheme = require('../models/GovernmentScheme');

const connectDB = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB for seeding...');
};

const rules = [
  {
    approvalId: 'PCB_NOC_WASTEWATER',
    approvalName: 'Pollution Control Board NOC (Wastewater)',
    category: 'Environmental',
    issuingAuthority: 'State Pollution Control Board (SPCB)',
    description: 'Consent to Establish (CTE) or Consent to Operate (CTO) required for industries generating wastewater.',
    conditionGroup: {
      logic: 'AND',
      conditions: [
        { field: 'environmentalImpact.generatesWastewater', operator: 'eq', value: true }
      ]
    },
    requiredDocuments: [
      { name: 'Site Plan/Layout', description: 'Detailed layout showing ETP location', isMandatory: true, fileTypes: ['pdf', 'jpg'] },
      { name: 'ETP Design & Capacity', description: 'Effluent Treatment Plant design document', isMandatory: true, fileTypes: ['pdf'] },
      { name: 'PAN Card of Company', description: 'PAN card copy', isMandatory: true, fileTypes: ['pdf', 'jpg'] },
      { name: 'Land Documents', description: 'Ownership or lease deed', isMandatory: true, fileTypes: ['pdf'] }
    ],
    sladays: 60,
    legalBasis: 'Water (Prevention and Control of Pollution) Act, 1974',
    tags: ['PCB', 'wastewater', 'environmental', 'NOC']
  },
  {
    approvalId: 'PCB_NOC_HAZARDOUS',
    approvalName: 'Pollution Control Board NOC (Hazardous Waste)',
    category: 'Environmental',
    issuingAuthority: 'State Pollution Control Board (SPCB)',
    description: 'Authorization required for industries generating, storing, or disposing hazardous waste.',
    conditionGroup: {
      logic: 'AND',
      conditions: [
        { field: 'environmentalImpact.generatesHazardousWaste', operator: 'eq', value: true }
      ]
    },
    requiredDocuments: [
      { name: 'Hazardous Waste Management Plan', description: 'Plan for handling and disposal', isMandatory: true, fileTypes: ['pdf'] },
      { name: 'List of Hazardous Waste Types', description: 'Categorized list with quantities', isMandatory: true, fileTypes: ['pdf'] },
      { name: 'Storage Facility Plan', description: 'Layout of storage area', isMandatory: true, fileTypes: ['pdf', 'jpg'] }
    ],
    sladays: 45,
    legalBasis: 'Hazardous and Other Wastes (Management and Transboundary Movement) Rules, 2016',
    tags: ['PCB', 'hazardous', 'environmental']
  },
  {
    approvalId: 'FIRE_NOC',
    approvalName: 'Fire NOC',
    category: 'Fire & Safety',
    issuingAuthority: 'State Fire and Emergency Services',
    description: 'No Objection Certificate from Fire Department required for industrial establishments.',
    conditionGroup: {
      logic: 'OR',
      conditions: [
        { field: 'employeeCount', operator: 'gte', value: 10 },
        { field: 'investmentScale', operator: 'in', value: ['Medium', 'Large'] }
      ]
    },
    requiredDocuments: [
      { name: 'Building Plan', description: 'Approved building plan', isMandatory: true, fileTypes: ['pdf'] },
      { name: 'Fire Fighting Equipment List', description: 'List of installed fire equipment', isMandatory: true, fileTypes: ['pdf'] },
      { name: 'Occupancy Certificate', description: 'From local municipal body', isMandatory: true, fileTypes: ['pdf'] }
    ],
    sladays: 30,
    legalBasis: 'National Building Code of India, 2016',
    tags: ['fire', 'safety', 'NOC']
  },
  {
    approvalId: 'FACTORY_LICENSE',
    approvalName: 'Factory License / Registration',
    category: 'Labor',
    issuingAuthority: "State Chief Inspector of Factories (Labor Department)",
    description: 'Mandatory license for any premises using power with 10+ workers, or 20+ without power.',
    conditionGroup: {
      logic: 'AND',
      conditions: [
        { field: 'employeeCount', operator: 'gte', value: 10 }
      ]
    },
    requiredDocuments: [
      { name: 'Site Plan', description: 'Floor plan of the factory', isMandatory: true, fileTypes: ['pdf'] },
      { name: 'Electricity Connection Bill', description: 'Proof of power connection', isMandatory: true, fileTypes: ['pdf', 'jpg'] },
      { name: 'List of Machinery', description: 'Complete list with HP ratings', isMandatory: true, fileTypes: ['pdf'] },
      { name: 'Medical Certificate', description: 'Medical fitness certificate of manager', isMandatory: true, fileTypes: ['pdf', 'jpg'] }
    ],
    sladays: 30,
    legalBasis: 'Factories Act, 1948',
    tags: ['factory', 'labor', 'registration']
  },
  {
    approvalId: 'MSME_REGISTRATION',
    approvalName: 'MSME Udyam Registration',
    category: 'Tax & Finance',
    issuingAuthority: 'Ministry of MSME (Udyam Portal)',
    description: 'Online registration for Micro, Small, and Medium Enterprises for accessing government benefits and schemes.',
    conditionGroup: {
      logic: 'AND',
      conditions: [
        { field: 'investmentScale', operator: 'in', value: ['Micro', 'Small', 'Medium'] }
      ]
    },
    requiredDocuments: [
      { name: 'Aadhaar Card', description: 'Aadhaar of proprietor/director', isMandatory: true, fileTypes: ['pdf', 'jpg'] },
      { name: 'PAN Card', description: 'PAN of business/individual', isMandatory: true, fileTypes: ['pdf', 'jpg'] },
      { name: 'Bank Account Details', description: 'Bank passbook or cancelled cheque', isMandatory: true, fileTypes: ['pdf', 'jpg'] }
    ],
    sladays: 3,
    portalUrl: 'https://udyamregistration.gov.in',
    legalBasis: 'MSME Development Act, 2006; Udyam Notification 2020',
    tags: ['MSME', 'registration', 'Udyam', 'SME']
  },
  {
    approvalId: 'GST_REGISTRATION',
    approvalName: 'GST Registration',
    category: 'Tax & Finance',
    issuingAuthority: 'GST Council / GSTN',
    description: 'Goods and Services Tax registration mandatory for businesses with turnover exceeding threshold.',
    conditionGroup: {
      logic: 'OR',
      conditions: [
        { field: 'investmentScale', operator: 'in', value: ['Medium', 'Large'] },
        { field: 'investmentAmount', operator: 'gte', value: 40 }
      ]
    },
    requiredDocuments: [
      { name: 'PAN Card', description: 'Business PAN', isMandatory: true, fileTypes: ['pdf', 'jpg'] },
      { name: 'Address Proof', description: 'Electricity bill or rent agreement', isMandatory: true, fileTypes: ['pdf', 'jpg'] },
      { name: 'Bank Statement', description: 'Last 6 months bank statement', isMandatory: true, fileTypes: ['pdf'] },
      { name: 'MOA/Partnership Deed', description: 'Company constitution document', isMandatory: false, fileTypes: ['pdf'] }
    ],
    sladays: 7,
    portalUrl: 'https://www.gst.gov.in',
    legalBasis: 'Central Goods and Services Tax Act, 2017',
    tags: ['GST', 'tax', 'registration']
  },
  {
    approvalId: 'BOILER_LICENSE',
    approvalName: 'Boiler Registration & License',
    category: 'Fire & Safety',
    issuingAuthority: 'State Boiler Inspectorate',
    description: 'Mandatory registration and periodic inspection for industrial boilers.',
    conditionGroup: {
      logic: 'AND',
      conditions: [
        { field: 'environmentalImpact.usesBoiler', operator: 'eq', value: true }
      ]
    },
    requiredDocuments: [
      { name: 'Boiler Manufacturer Certificate', description: 'Manufacturer compliance certificate', isMandatory: true, fileTypes: ['pdf'] },
      { name: 'Boiler Design Drawing', description: 'Technical drawings', isMandatory: true, fileTypes: ['pdf'] },
      { name: 'Site Plan', description: 'Location of boiler in plant', isMandatory: true, fileTypes: ['pdf'] }
    ],
    sladays: 45,
    legalBasis: 'Indian Boilers Act, 1923',
    tags: ['boiler', 'safety', 'inspection']
  },
  {
    approvalId: 'BUILDING_PLAN_APPROVAL',
    approvalName: 'Building Plan Approval',
    category: 'Land & Building',
    issuingAuthority: 'Local Municipal Corporation / Panchayat',
    description: 'Building plan sanction required before construction of any industrial structure.',
    conditionGroup: {
      logic: 'AND',
      conditions: [
        { field: 'projectStage', operator: 'in', value: ['Pre-establishment', 'Expansion'] }
      ]
    },
    requiredDocuments: [
      { name: 'Title Deed / Ownership Documents', description: 'Proof of land ownership', isMandatory: true, fileTypes: ['pdf'] },
      { name: 'Architectural Drawing', description: 'Building plans by licensed architect', isMandatory: true, fileTypes: ['pdf'] },
      { name: 'Location Map', description: 'Survey map with boundaries', isMandatory: true, fileTypes: ['pdf', 'jpg'] }
    ],
    sladays: 45,
    legalBasis: 'Local Municipal Building Bye-laws',
    tags: ['building', 'construction', 'municipal']
  },
  {
    approvalId: 'EPFO_REGISTRATION',
    approvalName: 'Provident Fund (EPFO) Registration',
    category: 'Labor',
    issuingAuthority: 'Employees Provident Fund Organization (EPFO)',
    description: 'Mandatory registration under EPF Act for establishments with 20 or more employees.',
    conditionGroup: {
      logic: 'AND',
      conditions: [
        { field: 'employeeCount', operator: 'gte', value: 20 }
      ]
    },
    requiredDocuments: [
      { name: 'Incorporation/Registration Certificate', description: 'Company registration document', isMandatory: true, fileTypes: ['pdf'] },
      { name: 'List of Employees', description: 'With salary details', isMandatory: true, fileTypes: ['pdf'] },
      { name: 'Bank Details', description: 'Company bank account details', isMandatory: true, fileTypes: ['pdf', 'jpg'] }
    ],
    sladays: 15,
    portalUrl: 'https://unifiedportal-emp.epfindia.gov.in',
    legalBasis: 'Employees Provident Funds and Miscellaneous Provisions Act, 1952',
    tags: ['EPFO', 'PF', 'labor', 'employees']
  },
  {
    approvalId: 'ESIC_REGISTRATION',
    approvalName: 'ESI (Employee State Insurance) Registration',
    category: 'Labor',
    issuingAuthority: 'Employees State Insurance Corporation (ESIC)',
    description: 'Mandatory registration for factories/establishments with 10+ employees earning up to Rs. 21,000/month.',
    conditionGroup: {
      logic: 'AND',
      conditions: [
        { field: 'employeeCount', operator: 'gte', value: 10 }
      ]
    },
    requiredDocuments: [
      { name: 'Registration Certificate', description: 'Business registration certificate', isMandatory: true, fileTypes: ['pdf'] },
      { name: 'Employee List with Wages', description: 'Complete employee details', isMandatory: true, fileTypes: ['pdf'] }
    ],
    sladays: 15,
    legalBasis: 'Employees State Insurance Act, 1948',
    tags: ['ESIC', 'ESI', 'labor', 'insurance']
  },
  {
    approvalId: 'TEXTILE_SPECIFIC_PCB',
    approvalName: 'Textile Industry PCB Consent (Red Category)',
    category: 'Environmental',
    issuingAuthority: 'State Pollution Control Board (SPCB)',
    description: 'Special consent requirements for Textile sector which is classified as Red Category industry.',
    conditionGroup: {
      logic: 'AND',
      conditions: [
        { field: 'sector', operator: 'eq', value: 'Textile' }
      ]
    },
    requiredDocuments: [
      { name: 'ETP Detailed Design', description: 'Complete ETP design with capacity calculation', isMandatory: true, fileTypes: ['pdf'] },
      { name: 'Chemical Usage List', description: 'List of dyes and chemicals used', isMandatory: true, fileTypes: ['pdf'] },
      { name: 'Zero Liquid Discharge Plan', description: 'ZLD compliance plan', isMandatory: true, fileTypes: ['pdf'] }
    ],
    sladays: 90,
    legalBasis: 'Environment Protection Act, 1986; CPCB Notification on Textile Sector',
    tags: ['textile', 'PCB', 'red category', 'ZLD']
  },
  {
    approvalId: 'PHARMA_LICENSE',
    approvalName: 'Drug Manufacturing License',
    category: 'Sector-Specific',
    issuingAuthority: 'State Drug Controller / CDSCO',
    description: 'Mandatory license for manufacturing pharmaceutical products under Drugs and Cosmetics Act.',
    conditionGroup: {
      logic: 'AND',
      conditions: [
        { field: 'sector', operator: 'eq', value: 'Pharmaceutical' }
      ]
    },
    requiredDocuments: [
      { name: 'Site Master File', description: 'Complete site documentation', isMandatory: true, fileTypes: ['pdf'] },
      { name: 'GMP Compliance Certificate', description: 'Good Manufacturing Practices compliance', isMandatory: true, fileTypes: ['pdf'] },
      { name: 'Technical Staff Qualifications', description: 'Qualified Person details', isMandatory: true, fileTypes: ['pdf'] }
    ],
    sladays: 90,
    legalBasis: 'Drugs and Cosmetics Act, 1940',
    tags: ['pharma', 'drug', 'license', 'GMP']
  }
];

const schemes = [
  {
    schemeName: 'PM Vishwakarma Scheme',
    schemeCode: 'PM-VK-2023',
    ministry: 'Ministry of MSME',
    description: 'Provides recognition, skill upgradation, financial support, and market linkage to traditional artisans and craftspeople.',
    benefits: 'PM Vishwakarma Certificate and ID Card, Skill Training (Basic & Advanced), Toolkit Incentive up to Rs. 15,000, Collateral-free Credit Support up to Rs. 3 lakh at 5% interest.',
    eligibilityCriteria: { sectors: ['Textile', 'Other'], investmentScales: ['Micro', 'Small'] },
    portalUrl: 'https://pmvishwakarma.gov.in',
    isActive: true,
    tags: ['artisan', 'craft', 'MSME', 'skill']
  },
  {
    schemeName: 'Production Linked Incentive (PLI) Scheme - Textiles',
    schemeCode: 'PLI-TEXTILE-2021',
    ministry: 'Ministry of Textiles',
    description: 'PLI scheme for MMF fabrics, garments and technical textiles to enhance competitiveness and investment.',
    benefits: 'Incentive of 15% to 3% on incremental sales over 5 years for eligible products.',
    eligibilityCriteria: { sectors: ['Textile'], investmentScales: ['Large', 'Medium'] },
    portalUrl: 'https://texmin.nic.in',
    isActive: true,
    tags: ['PLI', 'textile', 'incentive']
  },
  {
    schemeName: 'Credit Guarantee Fund Trust for Micro and Small Enterprises (CGTMSE)',
    schemeCode: 'CGTMSE',
    ministry: 'Ministry of MSME',
    description: 'Provides collateral-free credit facility to micro and small enterprises through lending institutions.',
    benefits: 'Collateral-free credit up to Rs. 2 crore, guarantee cover up to 85% of credit facility.',
    eligibilityCriteria: { sectors: [], investmentScales: ['Micro', 'Small'] },
    portalUrl: 'https://www.cgtmse.in',
    isActive: true,
    tags: ['credit', 'loan', 'MSME', 'guarantee']
  },
  {
    schemeName: 'Technology Upgradation Fund Scheme (TUFS)',
    schemeCode: 'TUFS-TEXTILE',
    ministry: 'Ministry of Textiles',
    description: 'Provides interest reimbursement and capital subsidy for technology upgradation in textile sector.',
    benefits: 'Interest reimbursement of 4-5% on term loans, 10% capital subsidy for specific machinery.',
    eligibilityCriteria: { sectors: ['Textile'], investmentScales: ['Micro', 'Small', 'Medium'] },
    isActive: true,
    tags: ['technology', 'textile', 'subsidy', 'upgrade']
  }
];

const seedDatabase = async () => {
  try {
    // Clear existing rules and schemes
    await Rule.deleteMany({});
    await GovernmentScheme.deleteMany({});

    // Insert rules
    await Rule.insertMany(rules);
    console.log(`✅ Inserted ${rules.length} rules`);

    // Insert schemes
    await GovernmentScheme.insertMany(schemes);
    console.log(`✅ Inserted ${schemes.length} government schemes`);

    console.log('🎉 Database seeded successfully!');
  } catch (error) {
    console.error('Seeding failed:', error.message);
    throw error;
  }
};

// Only run directly if called as a script: node src/scripts/seedRules.js
if (require.main === module) {
  connectDB()
    .then(seedDatabase)
    .then(() => process.exit(0))
    .catch(e => { console.error(e); process.exit(1); });
}

module.exports = { seedDatabase };
