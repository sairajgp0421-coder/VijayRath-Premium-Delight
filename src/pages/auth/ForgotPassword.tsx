import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { KeyRound, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { sendPasswordResetEmail } from 'firebase/auth';
import { firebaseAuth, isFirebaseConfigured } from '../../lib/firebase';

export const ForgotPassword: React.FC = () => {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setErrorMsg(null);
    setLoading(true);

    if (!isFirebaseConfigured) {
      setErrorMsg('Firebase Authentication is not configured.');
      setLoading(false);
      return;
    }

    try {
      await sendPasswordResetEmail(firebaseAuth, email.trim());
      setSent(true);
    } catch (err: any) {
      console.error('Password reset error:', err);
      setErrorMsg(err.message || 'Failed to send reset email.');
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="min-h-screen bg-[#FAF9F6] py-12 px-4 flex items-center justify-center">
      <div className="max-w-md w-full bg-white border border-stone-200 rounded-lg p-6 sm:p-8 space-y-6 shadow-xs">
        <div className="text-center space-y-2">
          <Link to="/" className="inline-block mb-1">
            <img
              src="/logo-transparent.png"
              alt="VIJAYRATH PREMIUM DELIGHTS"
              className="h-16 w-auto mx-auto object-contain hover:opacity-90 transition-opacity"
            />
          </Link>
          <div className="w-10 h-10 rounded-full bg-amber-100 text-[#8C3B1B] mx-auto flex items-center justify-center">
            <KeyRound className="w-5 h-5" />
          </div>
          <h1 className="text-xl font-bold text-stone-900">Reset Password</h1>
          <p className="text-xs text-stone-500">Enter your registered email address to receive password reset instructions</p>
        </div>

        {sent ? (
          <div className="bg-green-50 border border-green-200 p-6 rounded text-center space-y-3">
            <CheckCircle2 className="w-10 h-10 text-green-600 mx-auto" />
            <h2 className="font-bold text-green-900 text-sm">Reset Link Sent!</h2>
            <p className="text-xs text-green-700">
              We have sent password recovery instructions to <strong>{email}</strong>. Please check your inbox.
            </p>
            <Link to="/login" className="vr-btn-primary w-full text-xs">
              Return to Login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            {errorMsg && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-xs p-3 rounded font-medium">
                {errorMsg}
              </div>
            )}
            <div>
              <label className="font-bold text-stone-700 block mb-1">Your Registered Email *</label>
              <input
                type="email"
                required
                placeholder="customer@vijayrathfood.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full p-2.5 border border-stone-300 rounded bg-stone-50 text-stone-900"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="vr-btn-primary w-full py-3 font-bold text-xs uppercase tracking-wider disabled:opacity-60"
            >
              {loading ? 'SENDING LINK...' : 'SEND RESET LINK'}
            </button>
          </form>
        )}

        <div className="border-t border-stone-100 pt-4 space-y-3 text-center text-xs text-stone-600">
          <div>
            <Link to="/login" className="text-[#8C3B1B] font-bold hover:underline inline-flex items-center gap-1">
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Customer Login
            </Link>
          </div>
          <div>
            <Link to="/" className="text-stone-400 hover:text-stone-700 inline-flex items-center gap-1 font-medium text-[11px] transition-colors">
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Store
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
