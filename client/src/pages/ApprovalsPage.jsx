import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { FileCheck, ChevronRight, Clock } from 'lucide-react';

const STATUS_COLORS = {
  NOT_STARTED: 'bg-gray-100 text-gray-600',
  DOCUMENTS_PREPARED: 'bg-yellow-100 text-yellow-700',
  SUBMITTED: 'bg-blue-100 text-blue-700',
  UNDER_REVIEW: 'bg-purple-100 text-purple-700',
  INSPECTION: 'bg-orange-100 text-orange-700',
  APPROVED: 'bg-green-100 text-green-700',
  REJECTED: 'bg-red-100 text-red-700',
};

const CATEGORY_COLORS = {
  Environmental: 'bg-emerald-100 text-emerald-700',
  'Fire & Safety': 'bg-red-100 text-red-700',
  Labor: 'bg-violet-100 text-violet-700',
  'Tax & Finance': 'bg-blue-100 text-blue-700',
  'Land & Building': 'bg-amber-100 text-amber-700',
  'Sector-Specific': 'bg-cyan-100 text-cyan-700',
  Municipal: 'bg-pink-100 text-pink-700',
};

const ApprovalsPage = () => {
  const [approvals, setApprovals] = useState([]);
  const [statusCounts, setStatusCounts] = useState([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/approvals')
      .then(res => {
        setApprovals(res.data.data || []);
        setStatusCounts(res.data.statusCounts || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = filter ? approvals.filter(a => a.status === filter || a.category === filter) : approvals;

  if (loading) return <div className="p-6 flex justify-center"><div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Approval Roadmap</h1>
        <p className="text-gray-500 text-sm mt-1">{approvals.length} approvals identified for your profile</p>
      </div>

      {/* Status summary */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        <button
          onClick={() => setFilter('')}
          className={`flex-shrink-0 px-4 py-2 rounded-lg text-sm font-medium transition-all ${!filter ? 'bg-blue-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-gray-300'}`}
        >
          All ({approvals.length})
        </button>
        {statusCounts.map(({ _id, count }) => (
          <button
            key={_id}
            onClick={() => setFilter(f => f === _id ? '' : _id)}
            className={`flex-shrink-0 px-4 py-2 rounded-lg text-sm font-medium transition-all ${filter === _id ? 'bg-blue-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-gray-300'}`}
          >
            {_id?.replace(/_/g, ' ')} ({count})
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="card p-12 text-center">
          <FileCheck size={40} className="text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No approvals found</p>
          <Link to="/profile" className="btn-primary mt-4 inline-block text-sm">Complete Your Profile</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(app => (
            <Link
              key={app._id}
              to={`/approvals/${app._id}`}
              className="card flex items-center gap-4 p-5 hover:shadow-md transition-shadow group"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className={`badge ${CATEGORY_COLORS[app.category] || 'bg-gray-100 text-gray-600'}`}>
                    {app.category}
                  </span>
                  {app.sladays && (
                    <span className="flex items-center gap-1 text-xs text-gray-400">
                      <Clock size={11} /> {app.sladays}d SLA
                    </span>
                  )}
                </div>
                <h3 className="font-semibold text-gray-900 truncate">{app.approvalName}</h3>
                <p className="text-sm text-gray-400 mt-0.5">{app.issuingAuthority}</p>
                {app.applicableReason && (
                  <p className="text-xs text-blue-600 mt-1.5 truncate">📋 {app.applicableReason}</p>
                )}
              </div>
              <div className="flex items-center gap-3 flex-shrink-0">
                <span className={`badge ${STATUS_COLORS[app.status]}`}>
                  {app.status?.replace(/_/g, ' ')}
                </span>
                <ChevronRight size={16} className="text-gray-300 group-hover:text-gray-500 transition-colors" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default ApprovalsPage;
