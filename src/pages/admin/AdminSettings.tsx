import React, { useState, useEffect } from 'react';
import { DB } from '../../services/db';
import { BusinessSettings } from '../../types';
import { Settings, Save, CheckCircle2 } from 'lucide-react';

export const AdminSettings: React.FC = () => {
  const [settings, setSettings] = useState<BusinessSettings | null>(null);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    async function load() {
      const data = await DB.getBusinessSettings();
      setSettings(data);
    }
    load();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    try {
      await DB.saveBusinessSettings(settings, 'Store Admin');
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      alert('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  if (!settings) return <div className="p-8 text-center text-xs font-mono text-slate-400">Loading Business Settings...</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Business Information & Store Settings</h1>
          <p className="text-xs text-slate-500">Manage public contact details, customer care phone/email, social links & default SEO parameters</p>
        </div>
      </div>

      {success && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs p-3 rounded-xl flex items-center gap-2 font-bold">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          Business settings updated successfully and deployed to public website.
        </div>
      )}

      <form onSubmit={handleSave} className="bg-white border border-slate-200 rounded-xl p-6 shadow-2xs space-y-6 max-w-4xl text-xs">
        {/* SHOP INFO */}
        <div className="space-y-4">
          <h2 className="font-extrabold text-slate-900 text-sm border-b border-slate-100 pb-2">1. Shop Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Shop Name *</label>
              <input
                type="text"
                required
                value={settings.shop_name}
                onChange={(e) => setSettings({ ...settings, shop_name: e.target.value })}
                className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50 font-bold"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Shop Tagline</label>
              <input
                type="text"
                value={settings.shop_tagline}
                onChange={(e) => setSettings({ ...settings, shop_tagline: e.target.value })}
                className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Main Store Phone *</label>
              <input
                type="text"
                required
                value={settings.phone}
                onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Main Store Email *</label>
              <input
                type="email"
                required
                value={settings.email}
                onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="font-bold text-slate-700 block mb-1">Physical Store Address *</label>
              <input
                type="text"
                required
                value={settings.address}
                onChange={(e) => setSettings({ ...settings, address: e.target.value })}
                className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50"
              />
            </div>
          </div>
        </div>

        {/* CUSTOMER CARE */}
        <div className="space-y-4">
          <h2 className="font-extrabold text-slate-900 text-sm border-b border-slate-100 pb-2">2. Customer Care Contacts</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Customer Care Phone *</label>
              <input
                type="text"
                required
                value={settings.customer_care_phone}
                onChange={(e) => setSettings({ ...settings, customer_care_phone: e.target.value })}
                className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Customer Care Email *</label>
              <input
                type="email"
                required
                value={settings.customer_care_email}
                onChange={(e) => setSettings({ ...settings, customer_care_email: e.target.value })}
                className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50"
              />
            </div>
          </div>
        </div>

        {/* DEFAULT SEO */}
        <div className="space-y-4">
          <h2 className="font-extrabold text-slate-900 text-sm border-b border-slate-100 pb-2">3. Default Storefront SEO</h2>
          <div className="space-y-3">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Default Meta Title</label>
              <input
                type="text"
                value={settings.meta_title}
                onChange={(e) => setSettings({ ...settings, meta_title: e.target.value })}
                className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50 font-semibold"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Default Meta Description</label>
              <textarea
                rows={2}
                value={settings.meta_description}
                onChange={(e) => setSettings({ ...settings, meta_description: e.target.value })}
                className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50"
              />
            </div>
          </div>
        </div>

        {/* GOVERNMENT COMPLIANCE & LEGAL */}
        <div className="space-y-4">
          <h2 className="font-extrabold text-slate-900 text-sm border-b border-slate-100 pb-2">4. Legal &amp; Food Safety Compliance (FSSAI / GST / WhatsApp)</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="font-bold text-slate-700 block mb-1">FSSAI License Number (14 Digits) *</label>
              <input
                type="text"
                placeholder="10722026001294"
                value={settings.fssai_number || ''}
                onChange={(e) => setSettings({ ...settings, fssai_number: e.target.value })}
                className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50 font-mono font-bold"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">GSTIN (Tax Identification Number) *</label>
              <input
                type="text"
                placeholder="24AABCV1234F1Z5"
                value={settings.gst_number || ''}
                onChange={(e) => setSettings({ ...settings, gst_number: e.target.value })}
                className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50 font-mono font-bold"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">WhatsApp Support Number *</label>
              <input
                type="text"
                placeholder="+916355141378"
                value={settings.whatsapp_number || ''}
                onChange={(e) => setSettings({ ...settings, whatsapp_number: e.target.value })}
                className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50 font-mono"
              />
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-6 py-2.5 rounded-lg text-xs flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving Changes...' : 'Save Settings'}
          </button>
        </div>
      </form>
    </div>
  );
};
