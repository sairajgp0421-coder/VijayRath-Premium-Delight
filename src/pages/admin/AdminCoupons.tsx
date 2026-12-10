import React, { useState, useEffect } from 'react';
import { DB } from '../../services/db';
import { Coupon } from '../../types';
import { Plus, X } from 'lucide-react';

export const AdminCoupons: React.FC = () => {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [_editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);

  const [formData, setFormData] = useState<Partial<Coupon>>({
    code: '',
    type: 'PERCENTAGE',
    value: 10,
    min_order_value: 300,
    max_discount_amount: 150,
    usage_limit: 100,
    is_active: true
  });

  useEffect(() => {
    async function load() {
      const data = await DB.getCoupons();
      setCoupons(data);
      setLoading(false);
    }
    load();
  }, []);

  const refreshCoupons = async () => {
    const data = await DB.getCoupons();
    setCoupons(data);
  };

  const handleOpenCreate = () => {
    setEditingCoupon(null);
    setFormData({
      code: '',
      type: 'PERCENTAGE',
      value: 10,
      min_order_value: 300,
      max_discount_amount: 150,
      usage_limit: 100,
      is_active: true
    });
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.code || !formData.value) {
      alert('Please fill coupon code and value.');
      return;
    }
    await DB.saveCoupon(formData, 'Store Admin');
    await refreshCoupons();
    setShowModal(false);
  };

  if (loading) return <div className="p-8 text-center text-xs font-mono text-slate-400">Loading Coupons...</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Coupons & Promo Discounts</h1>
          <p className="text-xs text-slate-500">Create, validate, and manage promotional codes with usage limits</p>
        </div>
        <button
          type="button"
          onClick={handleOpenCreate}
          className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-4 py-2.5 rounded-lg text-xs flex items-center gap-2 transition"
        >
          <Plus className="w-4 h-4" /> Create Coupon
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {coupons.map((c) => (
          <div key={c.id} className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-mono font-black text-slate-900 text-sm bg-slate-100 px-2.5 py-1 rounded border border-slate-200">
                {c.code}
              </span>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                c.is_active ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-rose-50 text-rose-700 border-rose-200'
              }`}>
                {c.is_active ? 'Active' : 'Disabled'}
              </span>
            </div>

            <div className="text-xs space-y-1">
              <p className="font-extrabold text-slate-900 text-base">
                {c.type === 'PERCENTAGE' ? `${c.value}% OFF` : `₹${c.value} OFF`}
              </p>
              <p className="text-slate-600">Min Order: ₹{c.min_order_value}</p>
              <p className="text-slate-500 text-[11px]">Usage: {c.used_count} / {c.usage_limit} redeemed</p>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-black text-slate-900">Create Discount Coupon</h2>
              <button type="button" onClick={() => setShowModal(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>

            <form onSubmit={handleSave} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Coupon Code (Uppercase) *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. WELCOME10"
                  value={formData.code || ''}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                  className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50 font-mono uppercase font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Discount Type *</label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                    className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50 font-bold"
                  >
                    <option value="PERCENTAGE">Percentage (%)</option>
                    <option value="FIXED">Fixed Amount (₹)</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Discount Value *</label>
                  <input
                    type="number"
                    required
                    value={formData.value}
                    onChange={(e) => setFormData({ ...formData, value: Number(e.target.value) })}
                    className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50 font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Min Order Value (₹)</label>
                  <input
                    type="number"
                    value={formData.min_order_value}
                    onChange={(e) => setFormData({ ...formData, min_order_value: Number(e.target.value) })}
                    className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Usage Limit</label>
                  <input
                    type="number"
                    value={formData.usage_limit}
                    onChange={(e) => setFormData({ ...formData, usage_limit: Number(e.target.value) })}
                    className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 border rounded-lg font-bold">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-slate-900 text-white rounded-lg font-bold">Save Coupon</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
