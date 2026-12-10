import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { Package, MapPin, CheckCircle2, ArrowLeft } from 'lucide-react';

export const UserProfile: React.FC = () => {
  const { user, updateProfile } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    full_name: user?.full_name || '',
    email: user?.email || '',
    phone: user?.phone || ''
  });
  const [saved, setSaved] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfile(formData);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] py-4 sm:py-8 px-3 sm:px-8">
      <div className="max-w-4xl mx-auto space-y-4 sm:space-y-6">
        {/* Back Button */}
        <div>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#8C3B1B] hover:underline bg-stone-100/80 px-2.5 py-1 rounded border border-stone-200"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back
          </button>
        </div>
        {/* Header */}
        <div className="bg-white border border-stone-200 rounded-lg p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-amber-100 text-[#8C3B1B] font-extrabold text-xl flex items-center justify-center border border-amber-200">
              {user?.full_name.charAt(0).toUpperCase() || 'U'}
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-stone-900">{user?.full_name}</h1>
              <p className="text-xs text-stone-500">{user?.email} • Account Dashboard</p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <Link to="/products" className="vr-btn-primary text-xs">
              <ArrowLeft className="w-4 h-4" />
              Back to Store
            </Link>
            <Link to="/user/orders" className="vr-btn-secondary text-xs">
              <Package className="w-4 h-4" />
              My Orders
            </Link>
            <Link to="/user/addresses" className="vr-btn-secondary text-xs">
              <MapPin className="w-4 h-4" />
              Saved Addresses
            </Link>
          </div>
        </div>

        {/* Edit Form */}
        <div className="bg-white border border-stone-200 rounded-lg p-6 sm:p-8 space-y-6">
          <div className="border-b border-stone-200 pb-3 flex justify-between items-center">
            <h2 className="font-bold text-stone-900 text-sm">Personal Profile Details</h2>
            {saved && (
              <span className="text-xs text-green-700 font-bold flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" />
                Profile Updated!
              </span>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="font-bold text-stone-700 block mb-1">Full Name</label>
                <input
                  type="text"
                  value={formData.full_name}
                  onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                  className="w-full p-2.5 border border-stone-300 rounded bg-stone-50 text-stone-900"
                />
              </div>

              <div>
                <label className="font-bold text-stone-700 block mb-1">Email Address</label>
                <input
                  type="email"
                  disabled
                  value={formData.email}
                  className="w-full p-2.5 border border-stone-200 rounded bg-stone-100 text-stone-500 cursor-not-allowed"
                />
              </div>
            </div>

            <div>
              <label className="font-bold text-stone-700 block mb-1">Phone Number</label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full p-2.5 border border-stone-300 rounded bg-stone-50 text-stone-900"
              />
            </div>

            <button type="submit" className="vr-btn-primary text-xs py-2.5 px-6 font-bold">
              Save Profile Changes
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
