import { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { Building2, MapPin, Users, Zap, Leaf, ChevronRight, CheckCircle, Loader } from 'lucide-react';

const SECTORS = ['Textile', 'Electronics', 'Chemical', 'Food Processing', 'Pharmaceutical', 'Automobile', 'Steel', 'Cement', 'Paper', 'Leather', 'Other'];
const SCALES = ['Micro', 'Small', 'Medium', 'Large'];
const STAGES = ['Pre-establishment', 'Pre-operation', 'Operational', 'Expansion'];
const STATES = ['Andhra Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal'];

const steps = [
  { id: 1, title: 'Basic Info', icon: Building2 },
  { id: 2, title: 'Location & Scale', icon: MapPin },
  { id: 3, title: 'Operations', icon: Users },
  { id: 4, title: 'Environment', icon: Leaf },
];

const ProfileWizardPage = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [hasProfile, setHasProfile] = useState(false);
  const [results, setResults] = useState(null);

  const [form, setForm] = useState({
    companyName: '',
    sector: '',
    state: '',
    district: '',
    investmentScale: '',
    investmentAmount: '',
    employeeCount: '',
    manufacturingActivity: '',
    projectStage: '',
    environmentalImpact: {
      generatesWastewater: false,
      wastewaterVolume: '',
      generatesHazardousWaste: false,
      hazardousWasteType: '',
      airEmissions: false,
      usesBoiler: false,
    }
  });

  useEffect(() => {
    api.get('/profile').then(res => {
      if (res.data.data) {
        const p = res.data.data;
        setHasProfile(true);
        setForm(prev => ({
          companyName: p.companyName || '',
          sector: p.sector || '',
          state: p.state || '',
          district: p.district || '',
          investmentScale: p.investmentScale || '',
          investmentAmount: p.investmentAmount || '',
          employeeCount: p.employeeCount || '',
          manufacturingActivity: p.manufacturingActivity || '',
          projectStage: p.projectStage || '',
          environmentalImpact: { ...prev.environmentalImpact, ...p.environmentalImpact }
        }));
      }
    }).catch(() => {});
  }, []);

  const update = (field, value) => setForm(f => ({ ...f, [field]: value }));
  const updateEnv = (field, value) => setForm(f => ({
    ...f,
    environmentalImpact: { ...f.environmentalImpact, [field]: value }
  }));

  const validateForm = () => {
    if (!form.companyName.trim()) { toast.error('Company name is required (Step 1)'); setStep(1); return false; }
    if (!form.sector) { toast.error('Sector is required (Step 1)'); setStep(1); return false; }
    if (!form.manufacturingActivity.trim()) { toast.error('Manufacturing activity is required (Step 1)'); setStep(1); return false; }
    if (!form.projectStage) { toast.error('Project stage is required (Step 1)'); setStep(1); return false; }
    if (!form.state) { toast.error('State is required (Step 2)'); setStep(2); return false; }
    if (!form.district.trim()) { toast.error('District is required (Step 2)'); setStep(2); return false; }
    if (!form.investmentScale) { toast.error('Investment scale is required (Step 2)'); setStep(2); return false; }
    if (!form.employeeCount || Number(form.employeeCount) < 1) { toast.error('Employee count is required (Step 3)'); setStep(3); return false; }
    return true;
  };

  const handleSaveAndAnalyze = async () => {
    if (!validateForm()) return;

    try {
      setSaving(true);
      const payload = {
        ...form,
        employeeCount: Number(form.employeeCount),
        investmentAmount: form.investmentAmount ? Number(form.investmentAmount) : undefined,
        environmentalImpact: {
          ...form.environmentalImpact,
          wastewaterVolume: form.environmentalImpact.wastewaterVolume
            ? Number(form.environmentalImpact.wastewaterVolume)
            : 0,
        },
      };

      if (hasProfile) {
        await api.put('/profile', payload);
      } else {
        await api.post('/profile', payload);
        setHasProfile(true);
      }

      toast.success('Profile saved!');
      setSaving(false);

      setAnalyzing(true);
      const res = await api.post('/profile/analyze');
      setResults(res.data.data);
      toast.success(`Found ${res.data.data.applicableApprovals.length} applicable approvals!`);
    } catch (err) {
      const msg = err.response?.data?.message
        || err.response?.data?.errors?.[0]
        || err.message
        || 'Something went wrong';
      toast.error(msg);
      console.error('Analyze error:', err.response?.data || err.message);
    } finally {
      setSaving(false);
      setAnalyzing(false);
    }
  };

  if (results) {
    return (
      <div className="p-6 max-w-5xl mx-auto">
        <div className="text-center mb-8">
          <CheckCircle size={48} className="text-green-500 mx-auto mb-3" />
          <h1 className="text-2xl font-bold text-gray-900">Your Regulatory Roadmap</h1>
          <p className="text-gray-500 mt-2">
            Found <strong className="text-blue-600">{results.applicableApprovals.length}</strong> applicable approvals from {results.totalRulesEvaluated} rules evaluated
          </p>
        </div>

        {results.applicableApprovals.length === 0 && (
          <div className="card p-8 text-center mb-6">
            <p className="text-gray-500">No approvals matched your profile. Try adjusting your inputs.</p>
          </div>
        )}

        <div className="grid gap-4 mb-6">
          {results.applicableApprovals.map(approval => (
            <div key={approval.approvalId} className="card p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`badge ${
                      approval.category === 'Environmental' ? 'bg-green-100 text-green-700' :
                      approval.category === 'Labor' ? 'bg-purple-100 text-purple-700' :
                      approval.category === 'Fire & Safety' ? 'bg-red-100 text-red-700' :
                      approval.category === 'Tax & Finance' ? 'bg-blue-100 text-blue-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {approval.category}
                    </span>
                    <span className="text-xs text-gray-400">{approval.sladays} days SLA</span>
                  </div>
                  <h3 className="font-semibold text-gray-900">{approval.approvalName}</h3>
                  <p className="text-sm text-gray-500 mt-1">{approval.issuingAuthority}</p>
                  <p className="text-xs text-blue-600 mt-2 bg-blue-50 px-3 py-1.5 rounded-lg inline-block">
                    📋 {approval.reason}
                  </p>
                </div>
                <span className="text-xs text-gray-400 bg-gray-50 px-2 py-1 rounded whitespace-nowrap">{approval.requiredDocuments?.length} docs needed</span>
              </div>
            </div>
          ))}
        </div>

        <div className="flex gap-4 justify-center">
          <button onClick={() => setResults(null)} className="btn-secondary">Edit Profile</button>
          <button onClick={() => navigate('/approvals')} className="btn-primary flex items-center gap-2">
            Manage Approvals <ChevronRight size={16} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Industry Profile Wizard</h1>
        <p className="text-gray-500 text-sm mt-1">Build your profile to get a personalized compliance roadmap</p>
      </div>

      {/* Steps */}
      <div className="flex items-center gap-2 mb-8 overflow-x-auto pb-2">
        {steps.map((s, idx) => (
          <div key={s.id} className="flex items-center gap-2 flex-shrink-0">
            <button
              onClick={() => setStep(s.id)}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                step === s.id ? 'bg-blue-600 text-white' :
                step > s.id ? 'bg-green-100 text-green-700' :
                'bg-gray-100 text-gray-500'
              }`}
            >
              <s.icon size={15} />
              {s.title}
            </button>
            {idx < steps.length - 1 && <ChevronRight size={14} className="text-gray-300 flex-shrink-0" />}
          </div>
        ))}
      </div>

      <div className="card p-6">
        {step === 1 && (
          <div className="space-y-5">
            <h2 className="font-semibold text-gray-900 text-lg">Basic Information</h2>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Company Name *</label>
              <input className="input-field" placeholder="Acme Industries Pvt. Ltd." value={form.companyName} onChange={e => update('companyName', e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Industry Sector *</label>
              <select className="input-field" value={form.sector} onChange={e => update('sector', e.target.value)}>
                <option value="">Select sector...</option>
                {SECTORS.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Manufacturing Activity *</label>
              <input className="input-field" placeholder="e.g., Dyeing and printing of fabrics" value={form.manufacturingActivity} onChange={e => update('manufacturingActivity', e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Project Stage *</label>
              <select className="input-field" value={form.projectStage} onChange={e => update('projectStage', e.target.value)}>
                <option value="">Select stage...</option>
                {STAGES.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <h2 className="font-semibold text-gray-900 text-lg">Location & Investment Scale</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">State *</label>
                <select className="input-field" value={form.state} onChange={e => update('state', e.target.value)}>
                  <option value="">Select state...</option>
                  {STATES.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">District *</label>
                <input className="input-field" placeholder="e.g., Surat" value={form.district} onChange={e => update('district', e.target.value)} />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Investment Scale *</label>
              <div className="grid grid-cols-4 gap-2">
                {SCALES.map(s => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => update('investmentScale', s)}
                    className={`py-2.5 px-3 rounded-lg border text-sm font-medium transition-all ${
                      form.investmentScale === s
                        ? 'border-blue-600 bg-blue-50 text-blue-700'
                        : 'border-gray-200 text-gray-600 hover:border-gray-300'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
              <p className="text-xs text-gray-400 mt-2">Micro &lt;1Cr | Small 1–10Cr | Medium 10–50Cr | Large &gt;50Cr</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Investment Amount (Lakhs)</label>
              <input type="number" className="input-field" placeholder="e.g., 50" value={form.investmentAmount} onChange={e => update('investmentAmount', e.target.value)} />
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <h2 className="font-semibold text-gray-900 text-lg">Operations</h2>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Number of Employees *</label>
              <input type="number" className="input-field" placeholder="e.g., 25" value={form.employeeCount} onChange={e => update('employeeCount', e.target.value)} />
              <div className="mt-2 grid grid-cols-3 gap-2 text-xs text-gray-400">
                <span className="bg-gray-50 px-2 py-1 rounded text-center">10+ → Factory License</span>
                <span className="bg-gray-50 px-2 py-1 rounded text-center">10+ → ESIC</span>
                <span className="bg-gray-50 px-2 py-1 rounded text-center">20+ → EPFO</span>
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-5">
            <h2 className="font-semibold text-gray-900 text-lg">Environmental Characteristics</h2>
            <p className="text-sm text-gray-500">These determine environmental approvals required from the Pollution Control Board.</p>

            {[
              { field: 'generatesWastewater', label: 'Generates Industrial Wastewater', subLabel: 'Requires PCB NOC under Water Act, 1974' },
              { field: 'generatesHazardousWaste', label: 'Generates Hazardous Waste', subLabel: 'Requires PCB Authorization under HW Rules, 2016' },
              { field: 'airEmissions', label: 'Produces Air Emissions / Stack Emissions', subLabel: 'Requires Consent under Air Act, 1981' },
              { field: 'usesBoiler', label: 'Uses Industrial Boiler(s)', subLabel: 'Requires Boiler Registration under Indian Boilers Act' },
            ].map(({ field, label, subLabel }) => (
              <label key={field} className={`flex items-center gap-4 p-4 rounded-lg border cursor-pointer transition-all ${
                form.environmentalImpact[field] ? 'border-blue-300 bg-blue-50' : 'border-gray-200 hover:border-gray-300'
              }`}>
                <input
                  type="checkbox"
                  className="w-4 h-4 text-blue-600 rounded"
                  checked={form.environmentalImpact[field]}
                  onChange={e => updateEnv(field, e.target.checked)}
                />
                <div>
                  <p className="text-sm font-medium text-gray-900">{label}</p>
                  <p className="text-xs text-gray-500">{subLabel}</p>
                </div>
              </label>
            ))}

            {form.environmentalImpact.generatesWastewater && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Wastewater Volume (Liters/day)</label>
                <input type="number" className="input-field" placeholder="e.g., 1000" value={form.environmentalImpact.wastewaterVolume} onChange={e => updateEnv('wastewaterVolume', e.target.value)} />
              </div>
            )}
          </div>
        )}

        {/* Navigation */}
        <div className="flex justify-between mt-8 pt-6 border-t border-gray-100">
          <button
            onClick={() => setStep(s => Math.max(1, s - 1))}
            disabled={step === 1}
            className="btn-secondary disabled:opacity-40"
          >
            Back
          </button>

          {step < 4 ? (
            <button
              onClick={() => setStep(s => Math.min(4, s + 1))}
              className="btn-primary flex items-center gap-2"
            >
              Continue <ChevronRight size={16} />
            </button>
          ) : (
            <button
              onClick={handleSaveAndAnalyze}
              disabled={saving || analyzing}
              className="btn-primary flex items-center gap-2 min-w-36 justify-center"
            >
              {saving ? (
                <><Loader size={16} className="animate-spin" /> Saving...</>
              ) : analyzing ? (
                <><Loader size={16} className="animate-spin" /> Analyzing...</>
              ) : (
                <><Zap size={16} /> Analyze My Project</>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfileWizardPage;
