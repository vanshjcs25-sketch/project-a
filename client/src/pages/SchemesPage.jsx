import { useState, useEffect } from 'react';
import api from '../services/api';
import { Gift, ExternalLink, Search } from 'lucide-react';

const SchemesPage = () => {
  const [schemes, setSchemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    api.get('/schemes').then(res => setSchemes(res.data.data || [])).finally(() => setLoading(false));
  }, []);

  const filtered = schemes.filter(s =>
    s.schemeName.toLowerCase().includes(search.toLowerCase()) ||
    s.ministry.toLowerCase().includes(search.toLowerCase()) ||
    s.tags?.some(t => t.toLowerCase().includes(search.toLowerCase()))
  );

  if (loading) return <div className="p-6 flex justify-center"><div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Government Schemes</h1>
        <p className="text-gray-500 text-sm mt-1">Subsidies, grants, and programs relevant to your industry</p>
      </div>

      <div className="relative">
        <Search size={16} className="absolute left-3 top-2.5 text-gray-400" />
        <input
          className="input-field pl-9"
          placeholder="Search schemes, ministries, keywords..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {filtered.length === 0 ? (
        <div className="card p-12 text-center">
          <Gift size={40} className="text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No schemes found</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {filtered.map(scheme => (
            <div key={scheme._id} className="card p-6 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="badge bg-purple-100 text-purple-700">{scheme.ministry}</span>
                    {scheme.schemeCode && <span className="text-xs text-gray-400">{scheme.schemeCode}</span>}
                  </div>
                  <h3 className="font-semibold text-gray-900">{scheme.schemeName}</h3>
                  <p className="text-sm text-gray-500 mt-2 leading-relaxed">{scheme.description}</p>

                  {scheme.benefits && (
                    <div className="mt-3 bg-green-50 p-3 rounded-lg">
                      <p className="text-xs font-semibold text-green-700 uppercase tracking-wide mb-1">Benefits</p>
                      <p className="text-sm text-green-800">{scheme.benefits}</p>
                    </div>
                  )}

                  {scheme.tags?.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-3">
                      {scheme.tags.map(tag => (
                        <span key={tag} className="badge bg-gray-100 text-gray-500">{tag}</span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {scheme.portalUrl && (
                <a
                  href={scheme.portalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-2 text-blue-600 text-sm font-medium hover:text-blue-700"
                >
                  Apply on official portal <ExternalLink size={14} />
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SchemesPage;
