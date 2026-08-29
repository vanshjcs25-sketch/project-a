import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { FileCheck, CheckSquare, AlertTriangle, TrendingUp, ArrowRight, Clock, Building2 } from 'lucide-react';

const StatusBadge = ({ status }) => {
  const colors = {
    NOT_STARTED: 'bg-gray-100 text-gray-600',
    DOCUMENTS_PREPARED: 'bg-yellow-100 text-yellow-700',
    SUBMITTED: 'bg-blue-100 text-blue-700',
    UNDER_REVIEW: 'bg-purple-100 text-purple-700',
    INSPECTION: 'bg-orange-100 text-orange-700',
    APPROVED: 'bg-green-100 text-green-700',
    REJECTED: 'bg-red-100 text-red-700',
  };
  return (
    <span className={`badge ${colors[status] || 'bg-gray-100 text-gray-600'}`}>
      {status?.replace(/_/g, ' ')}
    </span>
  );
};

const DashboardPage = () => {
  const { user } = useAuth();
  const [approvals, setApprovals] = useState([]);
  const [compliance, setCompliance] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [appRes, compRes] = await Promise.all([
          api.get('/approvals'),
          api.get('/compliance'),
        ]);
        setApprovals(appRes.data.data || []);
        setCompliance(compRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const stats = compliance?.stats || {};
  const recentApprovals = approvals.slice(0, 5);

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-64">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Good morning, {user?.name?.split(' ')[0]} 👋</h1>
        <p className="text-gray-500 text-sm mt-1">Here's an overview of your compliance status</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-gray-500">Total Approvals</span>
            <FileCheck size={18} className="text-blue-500" />
          </div>
          <p className="text-2xl font-bold text-gray-900">{approvals.length}</p>
          <p className="text-xs text-gray-400 mt-1">In your roadmap</p>
        </div>
        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-gray-500">Approved</span>
            <TrendingUp size={18} className="text-green-500" />
          </div>
          <p className="text-2xl font-bold text-green-600">
            {approvals.filter(a => a.status === 'APPROVED').length}
          </p>
          <p className="text-xs text-gray-400 mt-1">Completed</p>
        </div>
        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-gray-500">Compliance Score</span>
            <CheckSquare size={18} className="text-blue-500" />
          </div>
          <p className="text-2xl font-bold text-blue-600">{stats.complianceScore ?? 100}%</p>
          <p className="text-xs text-gray-400 mt-1">Task completion</p>
        </div>
        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-gray-500">Overdue Tasks</span>
            <AlertTriangle size={18} className="text-red-500" />
          </div>
          <p className="text-2xl font-bold text-red-600">{stats.overdue ?? 0}</p>
          <p className="text-xs text-gray-400 mt-1">Need attention</p>
        </div>
      </div>

      {/* Compliance Score Bar */}
      {compliance && (
        <div className="card p-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-gray-900">Compliance Health</h3>
            <span className="text-2xl font-bold text-blue-600">{stats.complianceScore}%</span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-3 mb-4">
            <div
              className={`h-3 rounded-full transition-all duration-500 ${
                stats.complianceScore >= 80 ? 'bg-green-500' :
                stats.complianceScore >= 60 ? 'bg-yellow-500' : 'bg-red-500'
              }`}
              style={{ width: `${stats.complianceScore}%` }}
            />
          </div>
          <div className="grid grid-cols-4 gap-4 text-center">
            {[
              { label: 'Completed', value: stats.completed, color: 'text-green-600' },
              { label: 'Upcoming', value: stats.upcoming, color: 'text-blue-600' },
              { label: 'Due Soon', value: stats.due, color: 'text-yellow-600' },
              { label: 'Overdue', value: stats.overdue, color: 'text-red-600' },
            ].map(({ label, value, color }) => (
              <div key={label}>
                <p className={`text-xl font-bold ${color}`}>{value ?? 0}</p>
                <p className="text-xs text-gray-400">{label}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Approvals */}
      <div className="card">
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h3 className="font-semibold text-gray-900">Recent Approvals</h3>
          <Link to="/approvals" className="text-sm text-blue-600 hover:underline flex items-center gap-1">
            View all <ArrowRight size={14} />
          </Link>
        </div>
        {recentApprovals.length === 0 ? (
          <div className="p-12 text-center">
            <Building2 size={40} className="text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">No approvals yet</p>
            <p className="text-gray-400 text-sm mt-1">Complete your industry profile to get your regulatory roadmap</p>
            <Link to="/profile" className="btn-primary mt-4 inline-flex items-center gap-2 text-sm">
              Build Profile <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {recentApprovals.map(app => (
              <Link
                key={app._id}
                to={`/approvals/${app._id}`}
                className="flex items-center gap-4 p-4 hover:bg-gray-50 transition-colors"
              >
                <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0 mt-1" />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 text-sm truncate">{app.approvalName}</p>
                  <p className="text-xs text-gray-400">{app.issuingAuthority}</p>
                </div>
                <StatusBadge status={app.status} />
                <ArrowRight size={14} className="text-gray-300 flex-shrink-0" />
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Upcoming compliance tasks */}
      {compliance?.data?.filter(t => t.status !== 'completed').slice(0, 3).length > 0 && (
        <div className="card">
          <div className="flex items-center justify-between p-6 border-b border-gray-100">
            <h3 className="font-semibold text-gray-900">Upcoming Compliance Tasks</h3>
            <Link to="/compliance" className="text-sm text-blue-600 hover:underline flex items-center gap-1">
              View all <ArrowRight size={14} />
            </Link>
          </div>
          <div className="divide-y divide-gray-50">
            {compliance.data.filter(t => t.status !== 'completed').slice(0, 3).map(task => (
              <div key={task._id} className="flex items-center gap-4 p-4">
                <Clock size={16} className={
                  task.status === 'overdue' ? 'text-red-500' :
                  task.status === 'due' ? 'text-yellow-500' : 'text-blue-400'
                } />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{task.taskName}</p>
                  <p className="text-xs text-gray-400">Due: {new Date(task.dueDate).toLocaleDateString('en-IN')}</p>
                </div>
                <span className={`badge ${
                  task.status === 'overdue' ? 'bg-red-100 text-red-700' :
                  task.status === 'due' ? 'bg-yellow-100 text-yellow-700' :
                  'bg-blue-100 text-blue-700'
                }`}>
                  {task.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardPage;
