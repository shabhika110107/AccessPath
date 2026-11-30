import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navigation, User, ShieldCheck, Eye, EyeOff, AlertCircle, ArrowLeft } from 'lucide-react';
import { login, loginAsUser } from '../services/authService.js';

export default function Welcome() {
  const navigate = useNavigate();
  const [view, setView] = useState('choose'); // 'choose' | 'adminLogin'
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function handleUser() {
    loginAsUser();
    navigate('/map');
  }

  function handleAdminLogin(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    setTimeout(() => {
      const result = login(username, password);
      setLoading(false);
      if (result.ok) {
        navigate('/admin');
      } else {
        setError(result.error);
      }
    }, 400);
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 flex flex-col items-center justify-center p-6">
      {/* Logo */}
      <div className="flex flex-col items-center mb-10">
        <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-xl mb-4">
          <Navigation size={32} className="text-blue-600" />
        </div>
        <h1 className="text-3xl font-bold text-white tracking-tight">AccessPath</h1>
        <p className="text-blue-200 text-sm mt-1">Smart Campus Navigation</p>
        <p className="text-blue-300 text-xs mt-0.5">Sri Eshwar College of Engineering</p>
      </div>

      {view === 'choose' && (
        <div className="w-full max-w-sm flex flex-col gap-4">
          <p className="text-center text-blue-100 text-sm mb-2">How would you like to continue?</p>

          {/* User option */}
          <button
            onClick={handleUser}
            className="w-full bg-white hover:bg-blue-50 rounded-2xl p-5 flex items-center gap-4 shadow-lg transition-all active:scale-95 group"
          >
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center shrink-0 group-hover:bg-blue-200 transition-colors">
              <User size={24} className="text-blue-600" />
            </div>
            <div className="text-left">
              <p className="font-bold text-gray-900">Continue as User</p>
              <p className="text-xs text-gray-500 mt-0.5">Students & visitors — no login required</p>
            </div>
          </button>

          {/* Admin option */}
          <button
            onClick={() => setView('adminLogin')}
            className="w-full bg-white/10 hover:bg-white/20 border border-white/20 rounded-2xl p-5 flex items-center gap-4 transition-all active:scale-95 group"
          >
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center shrink-0 group-hover:bg-white/30 transition-colors">
              <ShieldCheck size={24} className="text-white" />
            </div>
            <div className="text-left">
              <p className="font-bold text-white">Admin Login</p>
              <p className="text-xs text-blue-200 mt-0.5">Administrators only — credentials required</p>
            </div>
          </button>

          <p className="text-center text-blue-300 text-xs mt-4">
            Demo prototype · Sri Eshwar College of Engineering
          </p>
        </div>
      )}

      {view === 'adminLogin' && (
        <div className="w-full max-w-sm">
          <button
            onClick={() => { setView('choose'); setError(''); setUsername(''); setPassword(''); }}
            className="flex items-center gap-1.5 text-blue-200 hover:text-white text-sm mb-6 transition-colors"
          >
            <ArrowLeft size={16} /> Back
          </button>

          <div className="bg-white rounded-2xl shadow-xl p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                <ShieldCheck size={20} className="text-blue-600" />
              </div>
              <div>
                <h2 className="font-bold text-gray-900">Admin Login</h2>
                <p className="text-xs text-gray-500">AccessPath Administrator</p>
              </div>
            </div>

            <form onSubmit={handleAdminLogin} className="flex flex-col gap-4">
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1.5">Username</label>
                <input
                  type="text"
                  autoComplete="username"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  placeholder="Enter username"
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1.5">Password</label>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 pr-11 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(s => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="flex items-center gap-2 bg-red-50 border border-red-100 rounded-xl px-3 py-2.5">
                  <AlertCircle size={14} className="text-red-500 shrink-0" />
                  <p className="text-xs text-red-600">{error}</p>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold py-3 rounded-xl transition-colors mt-1"
              >
                {loading ? 'Signing in…' : 'Sign In'}
              </button>
            </form>

            <div className="mt-4 p-3 bg-amber-50 border border-amber-100 rounded-xl">
              <p className="text-xs text-amber-700 text-center">Demo credentials: <span className="font-mono font-semibold">admin / sece2024</span></p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
