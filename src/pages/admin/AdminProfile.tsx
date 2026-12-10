import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Save, CheckCircle2, AlertCircle } from 'lucide-react';
import { EmailAuthProvider, reauthenticateWithCredential, updatePassword } from 'firebase/auth';
import { firebaseAuth, isFirebaseConfigured } from '../../lib/firebase';

export const AdminProfile: React.FC = () => {
  const { user, updateProfile } = useAuth();
  const [fullName, setFullName] = useState(user?.full_name || 'Vijayrath Store Admin');
  const [phone, setPhone] = useState(user?.phone || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    setErrorMsg('');

    if (newPassword || confirmPassword) {
      if (!currentPassword) {
        setErrorMsg('Current password is required to set a new password.');
        return;
      }
      if (newPassword.length < 6) {
        setErrorMsg('New password must be at least 6 characters long.');
        return;
      }
      if (newPassword !== confirmPassword) {
        setErrorMsg('New passwords do not match.');
        return;
      }
    }

    setSaving(true);
    try {
      const profileUpdated = await updateProfile({ full_name: fullName, phone });
      if (!profileUpdated) {
        setErrorMsg('Failed to update admin profile details.');
        return;
      }

      if (newPassword) {
        const fbUser = firebaseAuth?.currentUser || null;
        if (!isFirebaseConfigured || !fbUser || !fbUser.email) {
          setErrorMsg('Active Firebase email session is required to change password.');
          return;
        }
        const credential = EmailAuthProvider.credential(fbUser.email, currentPassword);
        await reauthenticateWithCredential(fbUser, credential);
        await updatePassword(fbUser, newPassword);
      }

      setMsg(newPassword ? 'Admin profile and password updated successfully!' : 'Admin account profile updated successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => setMsg(''), 3000);
    } catch (err: any) {
      if (err?.code === 'auth/wrong-password' || err?.code === 'auth/invalid-credential') {
        setErrorMsg('Current password is incorrect.');
      } else {
        setErrorMsg(err?.message || 'Failed to update admin security credentials.');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-xl">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">Admin Profile & Security</h1>
        <p className="text-xs text-slate-500">Manage administrator profile credentials and authentication settings</p>
      </div>

      {msg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs p-3 rounded-xl flex items-center gap-2 font-bold">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          {msg}
        </div>
      )}

      {errorMsg && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-xs p-3 rounded-xl flex items-center gap-2 font-bold">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleUpdate} className="bg-white border border-slate-200 rounded-xl p-6 shadow-2xs space-y-4 text-xs">
        <div>
          <label className="font-bold text-slate-700 block mb-1">Admin Account Email (Read-only)</label>
          <input
            type="email"
            disabled
            value={user?.email || ''}
            className="w-full p-2 border border-slate-200 rounded-lg bg-slate-100 font-mono text-slate-500"
          />
        </div>

        <div>
          <label className="font-bold text-slate-700 block mb-1">Full Name *</label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50 font-bold"
          />
        </div>

        <div>
          <label className="font-bold text-slate-700 block mb-1">Phone Number *</label>
          <input
            type="text"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50"
          />
        </div>

        <div className="border-t border-slate-100 pt-3 space-y-3">
          <span className="font-bold text-slate-900 text-xs block">Change Security Password</span>
          <div>
            <label className="font-bold text-slate-700 block mb-1">Current Password</label>
            <input
              type="password"
              placeholder="Required only when changing password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50 font-mono"
            />
          </div>
          <div>
            <label className="font-bold text-slate-700 block mb-1">New Password</label>
            <input
              type="password"
              placeholder="Leave blank to keep current password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50 font-mono"
            />
          </div>
          <div>
            <label className="font-bold text-slate-700 block mb-1">Confirm New Password</label>
            <input
              type="password"
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50 font-mono"
            />
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-5 py-2 rounded-lg text-xs flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Updating Profile...' : 'Save Profile Changes'}
          </button>
        </div>
      </form>
    </div>
  );
};
