import React, { useState, useEffect } from 'react';
import { DB } from '../../services/db';
import { DeliveryPincode, DistanceRoundingMethod } from '../../types';
import { Plus, Save, Navigation } from 'lucide-react';

export const AdminDelivery: React.FC = () => {
  const [pincodes, setPincodes] = useState<DeliveryPincode[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingSettings, setSavingSettings] = useState(false);
  const [showPincodeModal, setShowPincodeModal] = useState(false);

  // Form for Geolocation Delivery Settings (Local Store Area Delivery)
  const [distanceSettings, setDistanceSettings] = useState({
    shop_latitude: 23.1610,
    shop_longitude: 72.5830,
    max_service_radius_km: 3.0,
    free_delivery_radius_km: 2.0,
    min_order_free_delivery: 250.0,
    charge_per_km: 10.0,
    distance_rounding_method: 'EXACT' as DistanceRoundingMethod,
    min_delivery_charge: 20.0
  });

  const [pincodeFormData, setPincodeFormData] = useState<Partial<DeliveryPincode>>({
    pincode: '',
    area_name: '',
    city: 'Gandhinagar',
    state: 'Gujarat',
    delivery_charge: 25,
    min_order_free_delivery: 250,
    estimated_days: 1,
    is_active: true
  });

  useEffect(() => {
    async function loadData() {
      const [pinData, bSettings] = await Promise.all([
        DB.getPincodes(),
        DB.getBusinessSettings()
      ]);
      setPincodes(pinData);
      if (bSettings) {
        setDistanceSettings({
          shop_latitude: bSettings.shop_latitude || 22.7196,
          shop_longitude: bSettings.shop_longitude || 75.8577,
          max_service_radius_km: bSettings.max_service_radius_km || 4.0,
          free_delivery_radius_km: bSettings.free_delivery_radius_km || 1.0,
          min_order_free_delivery: bSettings.min_order_free_delivery || 250.0,
          charge_per_km: bSettings.charge_per_km || 10.0,
          distance_rounding_method: bSettings.distance_rounding_method || 'EXACT',
          min_delivery_charge: bSettings.min_delivery_charge || 0.0
        });
      }
      setLoading(false);
    }
    loadData();
  }, []);

  const handleSaveDistanceSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      await DB.saveBusinessSettings(distanceSettings, 'Store Admin');
      alert('Distance Delivery Settings successfully saved to Database!');
    } catch (err: any) {
      alert(err.message || 'Failed to save delivery settings');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleSavePincode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pincodeFormData.pincode || !pincodeFormData.area_name) {
      alert('Please fill in pincode and area name.');
      return;
    }
    await DB.savePincode(pincodeFormData, 'Store Admin');
    const updated = await DB.getPincodes();
    setPincodes(updated);
    setShowPincodeModal(false);
  };

  if (loading) return <div className="p-8 text-center text-xs font-mono text-slate-400">Loading Delivery Configuration...</div>;

  return (
    <div className="space-y-6 font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Delivery Area & Distance Pricing Engine</h1>
          <p className="text-xs text-slate-500">Configure shop coordinates, maximum service radius, per-KM charges, and pincodes</p>
        </div>
        <button
          type="button"
          onClick={() => setShowPincodeModal(true)}
          className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-4 py-2.5 rounded-lg text-xs flex items-center gap-2 transition shrink-0"
        >
          <Plus className="w-4 h-4" /> Add Pincode
        </button>
      </div>

      {/* 1. GEOLOCATION & DISTANCE PRICING SAAS CONFIGURATION PANEL */}
      <form onSubmit={handleSaveDistanceSettings} className="bg-white border border-slate-200 rounded-xl p-6 space-y-6 shadow-2xs">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Navigation className="w-5 h-5 text-slate-900" />
            <h2 className="text-sm font-black text-slate-900 uppercase tracking-wider">
              Distance-Based Delivery Pricing Rules
            </h2>
          </div>
          <button
            type="submit"
            disabled={savingSettings}
            className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-4 py-2 rounded-lg flex items-center gap-2 transition"
          >
            <Save className="w-3.5 h-3.5" />
            {savingSettings ? 'Saving...' : 'Save Settings'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          {/* Shop Coordinates */}
          <div className="space-y-1">
            <label className="font-bold text-slate-700 block">Shop Latitude</label>
            <input
              type="number"
              step="any"
              required
              value={distanceSettings.shop_latitude}
              onChange={(e) => setDistanceSettings({ ...distanceSettings, shop_latitude: Number(e.target.value) })}
              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 font-mono font-bold"
            />
          </div>

          <div className="space-y-1">
            <label className="font-bold text-slate-700 block">Shop Longitude</label>
            <input
              type="number"
              step="any"
              required
              value={distanceSettings.shop_longitude}
              onChange={(e) => setDistanceSettings({ ...distanceSettings, shop_longitude: Number(e.target.value) })}
              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 font-mono font-bold"
            />
          </div>

          {/* Service Radius Restriction */}
          <div className="space-y-1">
            <label className="font-bold text-slate-700 block">Service Radius Restriction (KM)</label>
            <input
              type="number"
              step="0.1"
              min="0"
              max="500"
              value={distanceSettings.max_service_radius_km}
              onChange={(e) => setDistanceSettings({ ...distanceSettings, max_service_radius_km: Number(e.target.value) })}
              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 font-bold"
            />
            <span className="text-[10px] text-emerald-600 font-bold block">
              Set to 0 / NULL = Unrestricted Ordering (All Locations Accepted)
            </span>
          </div>

          {/* Free Delivery Radius */}
          <div className="space-y-1">
            <label className="font-bold text-slate-700 block">Free Delivery Radius (KM)</label>
            <input
              type="number"
              step="0.1"
              min="0"
              required
              value={distanceSettings.free_delivery_radius_km}
              onChange={(e) => setDistanceSettings({ ...distanceSettings, free_delivery_radius_km: Number(e.target.value) })}
              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 font-bold"
            />
          </div>

          {/* Min Order for Free Delivery */}
          <div className="space-y-1">
            <label className="font-bold text-slate-700 block">Min Order For Free Delivery (₹)</label>
            <input
              type="number"
              min="0"
              required
              value={distanceSettings.min_order_free_delivery}
              onChange={(e) => setDistanceSettings({ ...distanceSettings, min_order_free_delivery: Number(e.target.value) })}
              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 font-bold"
            />
          </div>

          {/* Charge Per KM */}
          <div className="space-y-1">
            <label className="font-bold text-slate-700 block">Delivery Charge Per KM (₹ / KM)</label>
            <input
              type="number"
              step="1"
              min="0"
              required
              value={distanceSettings.charge_per_km}
              onChange={(e) => setDistanceSettings({ ...distanceSettings, charge_per_km: Number(e.target.value) })}
              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 font-bold text-slate-900"
            />
          </div>

          {/* Distance Rounding Method */}
          <div className="space-y-1">
            <label className="font-bold text-slate-700 block">Distance Rounding Behavior</label>
            <select
              value={distanceSettings.distance_rounding_method}
              onChange={(e) => setDistanceSettings({ ...distanceSettings, distance_rounding_method: e.target.value as DistanceRoundingMethod })}
              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 font-bold"
            >
              <option value="EXACT">Exact Calculated Distance</option>
              <option value="ROUND_UP">Round Up to Next KM (e.g. 2.1 KM ➔ 3 KM)</option>
              <option value="ROUND_DOWN">Round Down (e.g. 2.9 KM ➔ 2 KM)</option>
              <option value="NEAREST">Nearest KM (e.g. 2.4 KM ➔ 2 KM, 2.6 KM ➔ 3 KM)</option>
            </select>
          </div>

          {/* Min Delivery Charge */}
          <div className="space-y-1">
            <label className="font-bold text-slate-700 block">Min Delivery Charge (₹)</label>
            <input
              type="number"
              min="0"
              required
              value={distanceSettings.min_delivery_charge}
              onChange={(e) => setDistanceSettings({ ...distanceSettings, min_delivery_charge: Number(e.target.value) })}
              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 font-bold"
            />
          </div>
        </div>
      </form>

      {/* 2. PINCODES TABLE */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-2xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Registered Serviceable Pincodes List</h2>
          <span className="text-[10px] text-slate-500 font-mono">Total Areas: {pincodes.length}</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px] tracking-wider">
                <th className="p-4">Pincode</th>
                <th className="p-4">Area Name</th>
                <th className="p-4">City / State</th>
                <th className="p-4">Delivery Fee</th>
                <th className="p-4">Free Shipping Min</th>
                <th className="p-4">Estimated ETA</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {pincodes.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="p-4 font-mono font-black text-slate-900">{p.pincode}</td>
                  <td className="p-4 font-bold text-slate-900">{p.area_name}</td>
                  <td className="p-4 text-slate-600">{p.city}, {p.state}</td>
                  <td className="p-4 font-bold text-slate-900">₹{p.delivery_charge}</td>
                  <td className="p-4 font-bold text-emerald-700">₹{p.min_order_free_delivery}</td>
                  <td className="p-4 text-slate-600">{p.estimated_days} Day(s)</td>
                  <td className="p-4">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                      p.is_active ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-rose-50 text-rose-700 border-rose-200'
                    }`}>
                      {p.is_active ? 'Serviceable' : 'Disabled'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Pincode Modal */}
      {showPincodeModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-black text-slate-900">Add Serviceable Pincode</h2>
              <button type="button" onClick={() => setShowPincodeModal(false)} className="text-slate-400 hover:text-slate-900 font-bold">X</button>
            </div>

            <form onSubmit={handleSavePincode} className="space-y-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Pincode *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 452001"
                  value={pincodeFormData.pincode || ''}
                  onChange={(e) => setPincodeFormData({ ...pincodeFormData, pincode: e.target.value })}
                  className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50 font-mono font-bold"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Area / Locality Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Rajwada Market"
                  value={pincodeFormData.area_name || ''}
                  onChange={(e) => setPincodeFormData({ ...pincodeFormData, area_name: e.target.value })}
                  className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Delivery Charge (₹)</label>
                  <input
                    type="number"
                    value={pincodeFormData.delivery_charge}
                    onChange={(e) => setPincodeFormData({ ...pincodeFormData, delivery_charge: Number(e.target.value) })}
                    className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50 font-bold"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Est. Delivery (Days)</label>
                  <input
                    type="number"
                    value={pincodeFormData.estimated_days}
                    onChange={(e) => setPincodeFormData({ ...pincodeFormData, estimated_days: Number(e.target.value) })}
                    className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50 font-bold"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setShowPincodeModal(false)} className="px-4 py-2 border rounded-lg font-bold">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-slate-900 text-white rounded-lg font-bold">Save Pincode</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
