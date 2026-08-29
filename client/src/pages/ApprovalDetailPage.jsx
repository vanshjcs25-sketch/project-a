import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';
import { ArrowLeft, Upload, CheckCircle, FileText, Loader } from 'lucide-react';

const STATUS_FLOW = ['NOT_STARTED', 'DOCUMENTS_PREPARED', 'SUBMITTED', 'UNDER_REVIEW', 'INSPECTION', 'APPROVED'];
const VALID_TRANSITIONS = {
  NOT_STARTED: ['DOCUMENTS_PREPARED'],
  DOCUMENTS_PREPARED: ['SUBMITTED'],
  SUBMITTED: ['UNDER_REVIEW'],
  UNDER_REVIEW: ['INSPECTION', 'APPROVED', 'REJECTED'],
  INSPECTION: ['APPROVED', 'REJECTED'],
  APPROVED: [],
  REJECTED: ['NOT_STARTED'],
};

const ApprovalDetailPage = () => {
  const { id } = useParams();
  const [app, setApp] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [uploadForm, setUploadForm] = useState({ documentName: '', file: null });
  const [showUploadForm, setShowUploadForm] = useState(false);

  const fetchApp = () => {
    api.get(`/approvals/${id}`).then(res => setApp(res.data.data)).finally(() => setLoading(false));
  };

  useEffect(() => { fetchApp(); }, [id]);

  const handleStatusUpdate = async (newStatus) => {
    setUpdatingStatus(true);
    try {
      await api.patch(`/approvals/${id}/status`, { status: newStatus });
      toast.success(`Status updated to ${newStatus.replace(/_/g, ' ')}`);
      fetchApp();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!uploadForm.file || !uploadForm.documentName) return toast.error('Select a file and name');

    setUploading(true);
    const fd = new FormData();
    fd.append('file', uploadForm.file);
    fd.append('documentName', uploadForm.documentName);

    try {
      await api.post(`/approvals/${id}/documents`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Document uploaded!');
      setShowUploadForm(false);
      setUploadForm({ documentName: '', file: null });
      fetchApp();
    } catch (err) {
      toast.error('Upload failed');
    } finally {
      setUploading(false);
    }
  };

  if (loading) return <div className="p-6 flex justify-center"><div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" /></div>;
  if (!app) return <div className="p-6 text-center text-gray-500">Application not found</div>;

  const currentIdx = STATUS_FLOW.indexOf(app.status);
  const nextStatuses = VALID_TRANSITIONS[app.status] || [];

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <Link to="/approvals" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700">
        <ArrowLeft size={16} /> Back to Approvals
      </Link>

      <div className="card p-6">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <h1 className="text-xl font-bold text-gray-900">{app.approvalName}</h1>
            <p className="text-gray-500 text-sm mt-1">{app.issuingAuthority}</p>
          </div>
          <span className={`badge text-sm px-3 py-1 ${
            app.status === 'APPROVED' ? 'bg-green-100 text-green-700' :
            app.status === 'REJECTED' ? 'bg-red-100 text-red-700' :
            'bg-blue-100 text-blue-700'
          }`}>
            {app.status?.replace(/_/g, ' ')}
          </span>
        </div>

        {app.applicableReason && (
          <div className="bg-blue-50 text-blue-700 text-sm px-4 py-3 rounded-lg mb-4">
            <strong>Why required:</strong> {app.applicableReason}
          </div>
        )}

        {/* Progress Timeline */}
        <div className="mt-4">
          <div className="flex items-center gap-0 overflow-x-auto pb-2">
            {STATUS_FLOW.map((status, idx) => (
              <div key={status} className="flex items-center flex-shrink-0">
                <div className="flex flex-col items-center gap-1">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                    idx < currentIdx ? 'bg-green-500 text-white' :
                    idx === currentIdx ? 'bg-blue-600 text-white' :
                    'bg-gray-100 text-gray-400'
                  }`}>
                    {idx < currentIdx ? '✓' : idx + 1}
                  </div>
                  <span className="text-xs text-gray-500 text-center whitespace-nowrap px-1" style={{ fontSize: '10px' }}>
                    {status.replace(/_/g, ' ')}
                  </span>
                </div>
                {idx < STATUS_FLOW.length - 1 && (
                  <div className={`h-0.5 w-8 flex-shrink-0 mb-4 ${idx < currentIdx ? 'bg-green-500' : 'bg-gray-200'}`} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Status Actions */}
        {nextStatuses.length > 0 && (
          <div className="flex gap-2 mt-4">
            {nextStatuses.map(s => (
              <button
                key={s}
                onClick={() => handleStatusUpdate(s)}
                disabled={updatingStatus}
                className={`btn-primary text-sm ${s === 'REJECTED' ? '!bg-red-600 hover:!bg-red-700' : ''}`}
              >
                {updatingStatus ? <Loader size={14} className="animate-spin" /> : `→ ${s.replace(/_/g, ' ')}`}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Documents */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-gray-900">Documents</h2>
          <button
            onClick={() => setShowUploadForm(!showUploadForm)}
            className="btn-secondary text-sm flex items-center gap-2"
          >
            <Upload size={14} /> Upload
          </button>
        </div>

        {showUploadForm && (
          <form onSubmit={handleUpload} className="bg-gray-50 p-4 rounded-lg mb-4 space-y-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Document Name</label>
              <input
                className="input-field text-sm"
                placeholder="e.g., Site Plan"
                value={uploadForm.documentName}
                onChange={e => setUploadForm(f => ({ ...f, documentName: e.target.value }))}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">File (PDF/Image, max 10MB)</label>
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                className="block w-full text-sm text-gray-500 file:mr-3 file:py-1.5 file:px-3 file:rounded file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                onChange={e => setUploadForm(f => ({ ...f, file: e.target.files[0] }))}
              />
            </div>
            <div className="flex gap-2">
              <button type="submit" disabled={uploading} className="btn-primary text-sm">{uploading ? 'Uploading...' : 'Upload'}</button>
              <button type="button" onClick={() => setShowUploadForm(false)} className="btn-secondary text-sm">Cancel</button>
            </div>
          </form>
        )}

        {/* Uploaded docs */}
        {app.uploadedDocuments?.length > 0 ? (
          <div className="space-y-2">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">Uploaded</p>
            {app.uploadedDocuments.map((doc, i) => (
              <div key={i} className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
                <FileText size={16} className="text-green-600 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{doc.documentName}</p>
                  <p className="text-xs text-gray-400">{doc.originalName}</p>
                </div>
                <CheckCircle size={16} className="text-green-500 flex-shrink-0" />
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-400 text-center py-4">No documents uploaded yet</p>
        )}
      </div>

      {/* Status History */}
      {app.statusHistory?.length > 0 && (
        <div className="card p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Status History</h2>
          <div className="space-y-3">
            {app.statusHistory.map((h, i) => (
              <div key={i} className="flex items-center gap-3 text-sm">
                <div className="w-2 h-2 bg-blue-400 rounded-full flex-shrink-0" />
                <span className="font-medium text-gray-700">{h.status?.replace(/_/g, ' ')}</span>
                <span className="text-gray-400">•</span>
                <span className="text-gray-400">{new Date(h.changedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ApprovalDetailPage;
