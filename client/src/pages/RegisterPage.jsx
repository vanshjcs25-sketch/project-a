import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import { Building2, Eye, EyeOff, Shield, User } from 'lucide-react';

const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'user',
    secretKey: '',
  });
  const [showPass, setShowPass] = useState(false);
  const [showSecret, setShowSecret] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters');
    if (form.role === 'admin' && !form.secretKey.trim()) {
      return toast.error('Secret key is required for admin registration');
    }

    setLoading(true);
    try {
      if (form.role === 'admin') {
        // Register first, then promote to admin using secret key
        await register(form.name, form.email, form.password);

        try {
          await api.post('/auth/make-admin', {
            email: form.email,
            secretKey: form.secretKey,
          });
          toast.success('Admin account created!');
        } catch (err) {
          toast.error(err.response?.data?.message || 'Invalid secret key — registered as regular user');
        }
      } else {
        await register(form.name, form.email, form.password);
        toast.success('Account created!');
      }

      // Re-fetch updated user (with correct role)
      const res = await api.get('/auth/me');
      if (res.data.user?.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/profile');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-600 rounded-xl mb-4">
            <Building2 size={24} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Create your account</h1>
          <p className="text-gray-500 text-sm mt-1">Start your compliance journey with IndustryClear</p>
        </div>

        <div className="card p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
              <input
                type="text"
                required
                className="input-field"
                placeholder="Rajesh Kumar"
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                type="email"
                required
                className="input-field"
                placeholder="you@company.com"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  className="input-field pr-10"
                  placeholder="Min. 6 characters"
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                />
                <button
                  type="button"
                  className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600"
                  onClick={() => setShowPass(!showPass)}
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Role selector */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Account Type</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setForm({ ...form, role: 'user', secretKey: '' })}
                  className={`flex items-center gap-2 p-3 rounded-lg border-2 transition-all text-sm font-medium ${
                    form.role === 'user'
                      ? 'border-blue-600 bg-blue-50 text-blue-700'
                      : 'border-gray-200 text-gray-600 hover:border-gray-300'
                  }`}
                >
                  <User size={16} />
                  <div className="text-left">
                    <p className="font-medium">Industry User</p>
                    <p className="text-xs opacity-70">Manage approvals</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setForm({ ...form, role: 'admin' })}
                  className={`flex items-center gap-2 p-3 rounded-lg border-2 transition-all text-sm font-medium ${
                    form.role === 'admin'
                      ? 'border-red-500 bg-red-50 text-red-700'
                      : 'border-gray-200 text-gray-600 hover:border-gray-300'
                  }`}
                >
                  <Shield size={16} />
                  <div className="text-left">
                    <p className="font-medium">Admin</p>
                    <p className="text-xs opacity-70">Manage platform</p>
                  </div>
                </button>
              </div>
            </div>

            {/* Secret key — only shown for admin */}
            {form.role === 'admin' && (
              <div className="bg-red-50 border border-red-100 rounded-lg p-4">
                <label className="block text-sm font-medium text-red-700 mb-1 flex items-center gap-1">
                  <Shield size={14} /> Admin Secret Key
                </label>
                <p className="text-xs text-red-500 mb-2">
                  Required to activate admin privileges. Get this from the platform administrator.
                </p>
                <div className="relative">
                  <input
                    type={showSecret ? 'text' : 'password'}
                    className="input-field pr-10 border-red-200 focus:ring-red-400"
                    placeholder="Enter admin secret key"
                    value={form.secretKey}
                    onChange={e => setForm({ ...form, secretKey: e.target.value })}
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600"
                    onClick={() => setShowSecret(!showSecret)}
                  >
                    {showSecret ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className={`w-full py-2.5 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-white ${
                form.role === 'admin'
                  ? 'bg-red-600 hover:bg-red-700'
                  : 'bg-blue-600 hover:bg-blue-700'
              }`}
            >
              {loading
                ? 'Creating account...'
                : form.role === 'admin'
                ? 'Create Admin Account'
                : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-blue-600 font-medium hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
