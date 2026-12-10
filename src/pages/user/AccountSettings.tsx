import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';
import { Key, Shield, CheckCircle2, ArrowLeft } from 'lucide-react';
import { EmailAuthProvider, reauthenticateWithCredential, updatePassword } from 'firebase/auth';
import { firebaseAuth, isFirebaseConfigured } from '../../lib/firebase';

export const AccountSettings: React.FC = () => {
  const { user, logout } = useAuth();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const [updating, setUpdating] = useState(false);

  const fbUser = firebaseAuth?.currentUser || null;
  const hasPasswordProvider = Boolean(
    fbUser?.providerData?.some(p => p.providerId === 'password')
  );

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFirebaseConfigured || !fbUser || !fbUser.email) {
      setError('Password update requires an active email/password session.');
      return;
    }
    if (!currentPassword) {
      setError('Please enter your current password.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('New passwords do not match!');
      return;
    }
    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    setError('');
    setUpdating(true);

    try {
      const credential = EmailAuthProvider.credential(fbUser.email, currentPassword);
      await reauthenticateWithCredential(fbUser, credential);
      await updatePassword(fbUser, newPassword);

      setSaved(true);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => setSaved(false), 3000);
    } catch (err: any) {
      if (err?.code === 'auth/wrong-password' || err?.code === 'auth/invalid-credential') {
        setError('Current password is incorrect.');
      } else {
        setError(err?.message || 'Failed to update password.');
      }
    } finally {
      setUpdating(false);
    }
  };


  return (
    <div className="min-h-screen bg-[#FAF9F6] py-4 sm:py-8 px-3 sm:px-8">
      <div className="max-w-4xl mx-auto space-y-4 sm:space-y-6">
        {/* Navigation Action: Back to Store */}
        <div>
          <Link
            to="/products"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-[#8C3B1B] hover:bg-[#6e2d14] px-3.5 py-1.5 rounded-lg shadow-2xs transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Store</span>
          </Link>
        </div>

        <div className="border-b border-stone-200 pb-4">
          <h1 className="text-2xl font-extrabold text-stone-900">Account Security & Password</h1>
          <p className="text-xs text-stone-500">Manage security settings and update password for {user?.email}</p>
        </div>

        <div className="bg-white border border-stone-200 rounded-lg p-6 sm:p-8 space-y-6">
          <h2 className="font-bold text-stone-900 text-sm border-b border-stone-200 pb-2 flex items-center gap-2">
            <Key className="w-4 h-4 text-[#8C3B1B]" />
            Change Password
          </h2>

          {saved && (
            <div className="bg-green-50 border border-green-200 p-3 rounded text-xs text-green-800 font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-green-600" />
              Password updated successfully!
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 p-3 rounded text-xs text-red-700 font-bold">
              {error}
            </div>
          )}

          {hasPasswordProvider ? (
            <form onSubmit={handlePasswordChange} className="space-y-4 text-xs max-w-md">
              <div>
                <label className="font-bold text-stone-700 block mb-1">Current Password *</label>
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full p-2.5 border border-stone-300 rounded bg-stone-50"
                />
              </div>

              <div>
                <label className="font-bold text-stone-700 block mb-1">New Password *</label>
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full p-2.5 border border-stone-300 rounded bg-stone-50"
                />
              </div>

              <div>
                <label className="font-bold text-stone-700 block mb-1">Confirm New Password *</label>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full p-2.5 border border-stone-300 rounded bg-stone-50"
                />
              </div>

              <button
                type="submit"
                disabled={updating}
                className="vr-btn-primary text-xs py-2.5 px-6 font-bold disabled:opacity-60"
              >
                {updating ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          ) : (
            <div className="bg-amber-50 border border-amber-200 p-4 rounded-lg text-xs text-amber-900 flex items-start gap-2.5">
              <Shield className="w-4 h-4 text-[#8C3B1B] shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Mobile OTP Authentication Active</p>
                <p className="text-amber-800 mt-0.5">
                  Your account is secured via SMS OTP verification ({user?.phone || 'registered mobile'}). Password login is not enabled for OTP-only accounts.
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="bg-white border border-stone-200 rounded-lg p-6 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-stone-900 text-sm">Session Termination</h3>
            <p className="text-xs text-stone-500">Log out from your current session securely</p>
          </div>
          <button type="button" onClick={logout} className="text-xs font-bold text-red-600 hover:underline">
            Logout Now
          </button>
        </div>
      </div>
    </div>
  );
};
