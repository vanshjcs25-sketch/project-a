import { useState, useEffect } from 'react';
import api from '../services/api';
import { FolderOpen, FileText, CheckCircle, AlertCircle, Clock } from 'lucide-react';

const DocumentsPage = () => {
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/documents').then(res => setDocs(res.data.data || [])).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-6 flex justify-center"><div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Document Vault</h1>
        <p className="text-gray-500 text-sm mt-1">{docs.length} documents uploaded across all applications</p>
      </div>

      {docs.length === 0 ? (
        <div className="card p-12 text-center">
          <FolderOpen size={48} className="text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500 font-medium">No documents yet</p>
          <p className="text-gray-400 text-sm mt-1">Upload documents from within each approval application</p>
        </div>
      ) : (
        <div className="grid gap-3">
          {docs.map((doc, i) => (
            <div key={i} className="card p-4 flex items-center gap-4">
              <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center flex-shrink-0">
                <FileText size={20} className="text-blue-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-900 truncate">{doc.documentName}</p>
                <p className="text-xs text-gray-400 mt-0.5">{doc.approvalName} • {doc.originalName}</p>
                <p className="text-xs text-gray-400">Uploaded {new Date(doc.uploadedAt).toLocaleDateString('en-IN')}</p>
              </div>
              <span className={`badge flex items-center gap-1 ${
                doc.verificationStatus === 'verified' ? 'bg-green-100 text-green-700' :
                doc.verificationStatus === 'discrepancy' ? 'bg-red-100 text-red-700' :
                'bg-yellow-100 text-yellow-700'
              }`}>
                {doc.verificationStatus === 'verified' ? <CheckCircle size={11} /> :
                 doc.verificationStatus === 'discrepancy' ? <AlertCircle size={11} /> :
                 <Clock size={11} />}
                {doc.verificationStatus}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DocumentsPage;
