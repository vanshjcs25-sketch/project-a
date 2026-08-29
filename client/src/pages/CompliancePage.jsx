import { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import { CheckCircle, Clock } from 'lucide-react';

const CompliancePage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [completing, setCompleting] = useState(null);

  const fetchData = () => {
    api.get('/compliance').then(res => setData(res.data)).finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, []);

  const handleComplete = async (id) => {
    setCompleting(id);
    try {
      await api.patch(`/compliance/${id}/complete`);
      toast.success('Task marked complete! Next occurrence scheduled.');
      fetchData();
    } catch (err) {
      toast.error('Failed to complete task');
    } finally {
      setCompleting(null);
    }
  };

  const tasks = data?.data || [];
  const stats = data?.stats || {};

  const filtered = filter === 'all' ? tasks : tasks.filter(t => t.status === filter);

  if (loading) return <div className="p-6 flex justify-center"><div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Compliance Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">Track recurring obligations and maintain your compliance score</p>
      </div>

      {/* Score */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-gray-900 text-lg">Compliance Score</h2>
          <span className={`text-3xl font-black ${
            stats.complianceScore >= 80 ? 'text-green-600' :
            stats.complianceScore >= 60 ? 'text-yellow-600' : 'text-red-600'
          }`}>{stats.complianceScore ?? 100}%</span>
        </div>
        <div className="w-full bg-gray-100 rounded-full h-4 mb-4">
          <div
            className={`h-4 rounded-full transition-all ${
              stats.complianceScore >= 80 ? 'bg-green-500' :
              stats.complianceScore >= 60 ? 'bg-yellow-500' : 'bg-red-500'
            }`}
            style={{ width: `${stats.complianceScore ?? 100}%` }}
          />
        </div>
        <div className="grid grid-cols-4 gap-4 text-center">
          {[
            { label: 'Completed', value: stats.completed, color: 'text-green-600', bg: 'bg-green-50' },
            { label: 'Upcoming', value: stats.upcoming, color: 'text-blue-600', bg: 'bg-blue-50' },
            { label: 'Due Soon', value: stats.due, color: 'text-yellow-600', bg: 'bg-yellow-50' },
            { label: 'Overdue', value: stats.overdue, color: 'text-red-600', bg: 'bg-red-50' },
          ].map(({ label, value, color, bg }) => (
            <div key={label} className={`${bg} rounded-lg p-3`}>
              <p className={`text-2xl font-bold ${color}`}>{value ?? 0}</p>
              <p className="text-xs text-gray-500 mt-0.5">{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {['all', 'overdue', 'due', 'upcoming', 'completed'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`flex-shrink-0 px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all ${
              filter === f ? 'bg-blue-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-gray-300'
            }`}
          >
            {f === 'all' ? `All (${tasks.length})` : `${f} (${tasks.filter(t => t.status === f).length})`}
          </button>
        ))}
      </div>

      {/* Tasks */}
      {filtered.length === 0 ? (
        <div className="card p-12 text-center">
          <CheckCircle size={40} className="text-green-400 mx-auto mb-3" />
          <p className="text-gray-500">No {filter === 'all' ? '' : filter} tasks</p>
          <p className="text-gray-400 text-sm mt-1">Compliance tasks appear after approvals are granted</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(task => (
            <div key={task._id} className={`card p-5 border-l-4 ${
              task.status === 'overdue' ? 'border-l-red-500' :
              task.status === 'due' ? 'border-l-yellow-500' :
              task.status === 'completed' ? 'border-l-green-500' :
              'border-l-blue-500'
            }`}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className={`badge ${
                      task.status === 'overdue' ? 'bg-red-100 text-red-700' :
                      task.status === 'due' ? 'bg-yellow-100 text-yellow-700' :
                      task.status === 'completed' ? 'bg-green-100 text-green-700' :
                      'bg-blue-100 text-blue-700'
                    }`}>
                      {task.status}
                    </span>
                    <span className="badge bg-gray-100 text-gray-500">{task.frequency}</span>
                  </div>
                  <h3 className="font-semibold text-gray-900">{task.taskName}</h3>
                  <p className="text-sm text-gray-400 mt-0.5">{task.issuingAuthority}</p>
                  <div className="flex items-center gap-1.5 mt-2 text-sm text-gray-500">
                    <Clock size={13} />
                    <span>Due: <strong>{new Date(task.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</strong></span>
                  </div>
                </div>
                {task.status !== 'completed' && (
                  <button
                    onClick={() => handleComplete(task._id)}
                    disabled={completing === task._id}
                    className="btn-secondary text-sm flex items-center gap-2 flex-shrink-0"
                  >
                    <CheckCircle size={14} className="text-green-500" />
                    {completing === task._id ? 'Saving...' : 'Mark Done'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CompliancePage;
