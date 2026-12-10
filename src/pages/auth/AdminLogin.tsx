import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Lock, ArrowLeft, ShieldCheck } from 'lucide-react';

export const AdminLogin: React.FC = () => {
  const { login, isAuthenticated, role } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isAuthenticated && role === 'ADMIN') {
      navigate('/admin/dashboard', { replace: true });
    }
  }, [isAuthenticated, role, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    setErrorMsg(null);
    setLoading(true);
    try {
      const res = await login(email, password, 'ADMIN');
      if (res.success) {
        navigate('/admin/dashboard');
      } else {
        setErrorMsg(res.error || 'Invalid administrator credentials.');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Admin authentication error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-800 py-12 px-4 flex flex-col items-center justify-center font-sans">
      <div className="max-w-md w-full bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-8 space-y-6 shadow-sm">
        {/* Brand & Emblem */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center p-2 rounded-2xl bg-amber-50/50 border border-amber-100/80 shadow-2xs">
            <img 
              src="/admin-logo-cropped.png" 
              alt="Vijayrath Emblem" 
              className="h-16 w-auto object-contain" 
            />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900 tracking-tight">
              Admin Portal
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Sign in to manage Vijayrath Store
            </p>
          </div>
        </div>

        {errorMsg && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-xs p-3 rounded-lg font-medium">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="font-bold text-slate-700 block mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              required
              placeholder="admin@vijayrathfood.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2.5 border border-slate-200 rounded-lg bg-slate-50/60 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#8C3B1B] focus:ring-1 focus:ring-[#8C3B1B] transition-colors"
            />
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1.5">
              Password
            </label>
            <input
              type="password"
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2.5 border border-slate-200 rounded-lg bg-slate-50/60 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#8C3B1B] focus:ring-1 focus:ring-[#8C3B1B] transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#8C3B1B] hover:bg-[#722F15] text-white font-bold py-2.5 px-4 text-xs rounded-lg transition-colors flex items-center justify-center gap-2 shadow-2xs disabled:opacity-50"
          >
            <Lock className="w-3.5 h-3.5" />
            {loading ? 'Signing in...' : 'Sign In to Dashboard'}
          </button>
        </form>

        <div className="border-t border-slate-100 pt-4 flex items-center justify-between text-xs text-slate-500">
          <Link to="/" className="hover:text-slate-900 inline-flex items-center gap-1 font-medium transition-colors">
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to store
          </Link>

          <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 font-medium">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            Secure Session
          </span>
        </div>
      </div>
    </div>
  );
};
