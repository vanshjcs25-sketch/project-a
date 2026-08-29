import { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import {
  LayoutDashboard, FileText, BookOpen, Gift,
  Upload, Users, CheckSquare, AlertCircle,
  Plus, Trash2, RefreshCw, ChevronDown, ChevronUp,
  Shield, X
} from 'lucide-react';

/* ─── Tab list ──────────────────────────────────────────────────────── */
const TABS = [
  { id: 'dashboard', label: 'Dashboard',   icon: LayoutDashboard },
  { id: 'docs',      label: 'RAG Documents', icon: BookOpen },
  { id: 'rules',     label: 'Rules',        icon: FileText },
  { id: 'schemes',   label: 'Add Scheme',   icon: Gift },
];

/* ─── Small stat card ───────────────────────────────────────────────── */
const StatCard = ({ label, value, icon: Icon, color }) => (
  <div className="card p-5 flex items-center gap-4">
    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
      <Icon size={22} className="text-white" />
    </div>
    <div>
      <p className="text-2xl font-bold text-gray-900">{value ?? '—'}</p>
      <p className="text-sm text-gray-500">{label}</p>
    </div>
  </div>
);

/* ══════════════════════════════════════════════════════════════════════
   DASHBOARD TAB
══════════════════════════════════════════════════════════════════════ */
const DashboardTab = () => {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get('/admin/dashboard')
      .then(r => setStats(r.data.data))
      .catch(() => toast.error('Failed to load stats'));
  }, []);

  return (
    <div className="space-y-6">
      <h2 className="text-lg font-semibold text-gray-900">Platform Overview</h2>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Users"        value={stats?.totalUsers}        icon={Users}       color="bg-blue-500" />
        <StatCard label="Total Applications" value={stats?.totalApplications} icon={CheckSquare} color="bg-green-500" />
        <StatCard label="Active Rules"       value={stats?.totalRules}        icon={FileText}    color="bg-purple-500" />
        <StatCard label="Pending Docs"       value={stats?.pendingDocs}       icon={AlertCircle} color="bg-orange-500" />
      </div>
      <div className="card p-5">
        <h3 className="font-medium text-gray-700 mb-2">Quick Info</h3>
        <ul className="text-sm text-gray-500 space-y-1 list-disc list-inside">
          <li>Upload regulatory PDFs in the <strong>RAG Documents</strong> tab to power the AI Assistant</li>
          <li>View and toggle rules in the <strong>Rules</strong> tab</li>
          <li>Add new government schemes in the <strong>Add Scheme</strong> tab</li>
        </ul>
      </div>
    </div>
  );
};

/* ══════════════════════════════════════════════════════════════════════
   RAG DOCUMENTS TAB
══════════════════════════════════════════════════════════════════════ */
const DOC_TYPES = ['Act', 'Rule', 'Notification', 'Circular', 'Guideline', 'Order'];
const STATES_LIST = [
  'National', 'Andhra Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Delhi', 'Goa',
  'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala',
  'Madhya Pradesh', 'Maharashtra', 'Odisha', 'Punjab', 'Rajasthan',
  'Tamil Nadu', 'Telangana', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
];

const DocsTab = () => {
  const [docs, setDocs]       = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({
    title: '', authority: '', state: 'National',
    documentType: 'Notification', effectiveDate: '', sector: '',
    file: null,
  });

  const fetchDocs = () => {
    setLoading(true);
    api.get('/admin/regulatory-docs')
      .then(r => setDocs(r.data.data || []))
      .catch(() => toast.error('Failed to load documents'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchDocs(); }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!form.file)      return toast.error('Select a file');
    if (!form.title)     return toast.error('Title is required');
    if (!form.authority) return toast.error('Authority is required');

    setUploading(true);
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => { if (k !== 'file' && v) fd.append(k, v); });
    fd.append('file', form.file);

    try {
      await api.post('/admin/regulatory-docs', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Document uploaded — processing started!');
      setForm({ title: '', authority: '', state: 'National', documentType: 'Notification', effectiveDate: '', sector: '', file: null });
      fetchDocs();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const statusColor = (s) => ({
    pending:    'bg-yellow-100 text-yellow-700',
    processing: 'bg-blue-100 text-blue-700',
    completed:  'bg-green-100 text-green-700',
    failed:     'bg-red-100 text-red-700',
  }[s] || 'bg-gray-100 text-gray-600');

  return (
    <div className="space-y-6">
      {/* Upload form */}
      <div className="card p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Upload size={18} /> Upload Regulatory Document
        </h2>
        <p className="text-sm text-gray-500 mb-4">
          Upload official government PDFs (Acts, Notifications, Circulars). The system will
          extract text, chunk it, generate embeddings, and store them for RAG queries.
          <br />
          <span className="text-blue-600 font-medium">For testing: upload any .txt file with regulatory text.</span>
        </p>

        <form onSubmit={handleUpload} className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Document Title *</label>
            <input className="input-field" placeholder="e.g., Water Act 1974 - Maharashtra" value={form.title}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Issuing Authority *</label>
            <input className="input-field" placeholder="e.g., CPCB / Maharashtra PCB" value={form.authority}
              onChange={e => setForm(f => ({ ...f, authority: e.target.value }))} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">State / Jurisdiction</label>
            <select className="input-field" value={form.state}
              onChange={e => setForm(f => ({ ...f, state: e.target.value }))}>
              {STATES_LIST.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Document Type</label>
            <select className="input-field" value={form.documentType}
              onChange={e => setForm(f => ({ ...f, documentType: e.target.value }))}>
              {DOC_TYPES.map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Effective Date</label>
            <input type="date" className="input-field" value={form.effectiveDate}
              onChange={e => setForm(f => ({ ...f, effectiveDate: e.target.value }))} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Sector (optional)</label>
            <input className="input-field" placeholder="e.g., Textile, Pharmaceutical" value={form.sector}
              onChange={e => setForm(f => ({ ...f, sector: e.target.value }))} />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">File (PDF or TXT) *</label>
            <input type="file" accept=".pdf,.txt"
              className="block w-full text-sm text-gray-500 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
              onChange={e => setForm(f => ({ ...f, file: e.target.files[0] }))} />
          </div>
          <div className="md:col-span-2">
            <button type="submit" disabled={uploading} className="btn-primary flex items-center gap-2">
              {uploading ? <><RefreshCw size={15} className="animate-spin" /> Processing...</> : <><Upload size={15} /> Upload & Process</>}
            </button>
          </div>
        </form>
      </div>

      {/* Uploaded docs list */}
      <div className="card">
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <h3 className="font-semibold text-gray-900">Uploaded Documents ({docs.length})</h3>
          <button onClick={fetchDocs} className="text-gray-400 hover:text-gray-600">
            <RefreshCw size={16} />
          </button>
        </div>
        {loading ? (
          <div className="p-8 flex justify-center"><div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" /></div>
        ) : docs.length === 0 ? (
          <div className="p-8 text-center text-gray-400">No documents uploaded yet</div>
        ) : (
          <div className="divide-y divide-gray-50">
            {docs.map(doc => (
              <div key={doc._id} className="p-4 flex items-start gap-4">
                <BookOpen size={18} className="text-blue-400 flex-shrink-0 mt-1" />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 text-sm">{doc.title}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{doc.authority} • {doc.state} • {doc.documentType}</p>
                  <p className="text-xs text-gray-400">{doc.chunks?.length || 0} chunks indexed</p>
                </div>
                <span className={`badge text-xs flex-shrink-0 ${statusColor(doc.processingStatus)}`}>
                  {doc.processingStatus}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

/* ══════════════════════════════════════════════════════════════════════
   RULES TAB
══════════════════════════════════════════════════════════════════════ */
const RulesTab = () => {
  const [rules, setRules]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    api.get('/admin/rules')
      .then(r => setRules(r.data.data || []))
      .catch(() => toast.error('Failed to load rules'))
      .finally(() => setLoading(false));
  }, []);

  const toggleActive = async (rule) => {
    try {
      await api.put(`/admin/rules/${rule._id}`, { ...rule, isActive: !rule.isActive });
      setRules(rs => rs.map(r => r._id === rule._id ? { ...r, isActive: !r.isActive } : r));
      toast.success(`Rule ${rule.isActive ? 'disabled' : 'enabled'}`);
    } catch {
      toast.error('Update failed');
    }
  };

  const catColor = {
    Environmental: 'bg-green-100 text-green-700',
    'Fire & Safety': 'bg-red-100 text-red-700',
    Labor: 'bg-purple-100 text-purple-700',
    'Tax & Finance': 'bg-blue-100 text-blue-700',
    'Land & Building': 'bg-amber-100 text-amber-700',
    'Sector-Specific': 'bg-cyan-100 text-cyan-700',
    Municipal: 'bg-pink-100 text-pink-700',
  };

  if (loading) return <div className="flex justify-center p-8"><div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">{rules.length} Rules</h2>
        <p className="text-sm text-gray-400">Click a rule to expand. Toggle active/inactive.</p>
      </div>
      {rules.map(rule => (
        <div key={rule._id} className="card overflow-hidden">
          <div
            className="flex items-center gap-3 p-4 cursor-pointer hover:bg-gray-50 transition-colors"
            onClick={() => setExpanded(expanded === rule._id ? null : rule._id)}
          >
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className={`badge text-xs ${catColor[rule.category] || 'bg-gray-100 text-gray-600'}`}>
                  {rule.category}
                </span>
                <span className="text-xs text-gray-400 font-mono">{rule.approvalId}</span>
              </div>
              <p className="font-medium text-gray-900 text-sm">{rule.approvalName}</p>
              <p className="text-xs text-gray-400">{rule.issuingAuthority}</p>
            </div>
            <div className="flex items-center gap-3 flex-shrink-0">
              {/* Toggle switch */}
              <button
                onClick={e => { e.stopPropagation(); toggleActive(rule); }}
                className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${rule.isActive ? 'bg-green-500' : 'bg-gray-300'}`}
              >
                <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform shadow ${rule.isActive ? 'translate-x-4.5' : 'translate-x-0.5'}`} />
              </button>
              {expanded === rule._id ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
            </div>
          </div>

          {expanded === rule._id && (
            <div className="px-4 pb-4 border-t border-gray-50 bg-gray-50 space-y-3 text-sm">
              <div className="pt-3">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Description</p>
                <p className="text-gray-700">{rule.description}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Legal Basis</p>
                <p className="text-gray-700">{rule.legalBasis || '—'}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Conditions ({rule.conditionGroup?.logic})</p>
                <div className="space-y-1">
                  {rule.conditionGroup?.conditions?.map((c, i) => (
                    <code key={i} className="block bg-white border border-gray-200 px-3 py-1 rounded text-xs text-gray-700">
                      {c.field} {c.operator} {JSON.stringify(c.value)}
                    </code>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Required Documents ({rule.requiredDocuments?.length})</p>
                <ul className="space-y-0.5">
                  {rule.requiredDocuments?.map((d, i) => (
                    <li key={i} className="text-gray-600">• {d.name} {d.isMandatory ? '(mandatory)' : '(optional)'}</li>
                  ))}
                </ul>
              </div>
              <p className="text-xs text-gray-400">SLA: {rule.sladays} days • Version: {rule.version}</p>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

/* ══════════════════════════════════════════════════════════════════════
   ADD SCHEME TAB
══════════════════════════════════════════════════════════════════════ */
const SECTORS = ['Textile', 'Electronics', 'Chemical', 'Food Processing', 'Pharmaceutical', 'Automobile', 'Steel', 'Cement', 'Paper', 'Leather', 'Other'];
const SCALES  = ['Micro', 'Small', 'Medium', 'Large'];

const SchemeTab = () => {
  const [form, setForm] = useState({
    schemeName: '', schemeCode: '', ministry: '', description: '',
    benefits: '', applicationProcess: '', portalUrl: '',
    eligibilityCriteria: { sectors: [], investmentScales: [] },
    tags: '',
  });
  const [saving, setSaving] = useState(false);

  const toggleArr = (field, val) => {
    setForm(f => {
      const arr = f.eligibilityCriteria[field];
      return {
        ...f,
        eligibilityCriteria: {
          ...f.eligibilityCriteria,
          [field]: arr.includes(val) ? arr.filter(x => x !== val) : [...arr, val],
        },
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.schemeName || !form.ministry || !form.description)
      return toast.error('Name, Ministry and Description are required');
    setSaving(true);
    try {
      await api.post('/admin/schemes', {
        ...form,
        tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
      });
      toast.success('Scheme added!');
      setForm({ schemeName: '', schemeCode: '', ministry: '', description: '', benefits: '',
        applicationProcess: '', portalUrl: '', eligibilityCriteria: { sectors: [], investmentScales: [] }, tags: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add scheme');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="card p-6 max-w-2xl">
      <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
        <Gift size={18} /> Add Government Scheme
      </h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Scheme Name *</label>
            <input className="input-field" value={form.schemeName} onChange={e => setForm(f => ({ ...f, schemeName: e.target.value }))} placeholder="PM Vishwakarma Scheme" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Scheme Code</label>
            <input className="input-field" value={form.schemeCode} onChange={e => setForm(f => ({ ...f, schemeCode: e.target.value }))} placeholder="PM-VK-2023" />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Ministry *</label>
          <input className="input-field" value={form.ministry} onChange={e => setForm(f => ({ ...f, ministry: e.target.value }))} placeholder="Ministry of MSME" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
          <textarea className="input-field" rows={3} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="What the scheme is about..." />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Benefits</label>
          <textarea className="input-field" rows={2} value={form.benefits} onChange={e => setForm(f => ({ ...f, benefits: e.target.value }))} placeholder="Financial benefits, subsidies..." />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Portal URL</label>
          <input className="input-field" value={form.portalUrl} onChange={e => setForm(f => ({ ...f, portalUrl: e.target.value }))} placeholder="https://..." />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Eligible Sectors (leave empty = all)</label>
          <div className="flex flex-wrap gap-2">
            {SECTORS.map(s => (
              <button key={s} type="button"
                onClick={() => toggleArr('sectors', s)}
                className={`px-3 py-1 rounded-full text-xs font-medium border transition-all ${form.eligibilityCriteria.sectors.includes(s) ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-600 border-gray-300 hover:border-blue-400'}`}>
                {s}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Eligible Investment Scales</label>
          <div className="flex gap-2">
            {SCALES.map(s => (
              <button key={s} type="button"
                onClick={() => toggleArr('investmentScales', s)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-all ${form.eligibilityCriteria.investmentScales.includes(s) ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-600 border-gray-300 hover:border-blue-400'}`}>
                {s}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Tags (comma separated)</label>
          <input className="input-field" value={form.tags} onChange={e => setForm(f => ({ ...f, tags: e.target.value }))} placeholder="MSME, credit, subsidy" />
        </div>
        <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
          {saving ? <><RefreshCw size={14} className="animate-spin" /> Saving...</> : <><Plus size={14} /> Add Scheme</>}
        </button>
      </form>
    </div>
  );
};

/* ══════════════════════════════════════════════════════════════════════
   MAIN ADMIN PAGE
══════════════════════════════════════════════════════════════════════ */
const AdminPage = () => {
  const [tab, setTab] = useState('dashboard');

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center">
          <Shield size={20} className="text-red-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Admin Panel</h1>
          <p className="text-gray-400 text-sm">Manage rules, RAG documents, and schemes</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200 overflow-x-auto">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
              tab === id
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <Icon size={15} />
            {label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {tab === 'dashboard' && <DashboardTab />}
      {tab === 'docs'      && <DocsTab />}
      {tab === 'rules'     && <RulesTab />}
      {tab === 'schemes'   && <SchemeTab />}
    </div>
  );
};

export default AdminPage;
