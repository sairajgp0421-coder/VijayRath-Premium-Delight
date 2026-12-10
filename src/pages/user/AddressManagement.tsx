import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { DB } from '../../services/db';
import { Address } from '../../types';
import { Plus, Trash2, ArrowLeft } from 'lucide-react';

export const AddressManagement: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);

  const [formData, setFormData] = useState({
    full_name: user?.full_name || '',
    phone: user?.phone || '',
    address_line1: '',
    address_line2: '',
    city: 'Indore',
    state: 'Madhya Pradesh',
    pincode: '452001',
    is_default: false
  });

  const loadAddresses = async () => {
    if (user) {
      const data = await DB.getAddresses(user.id);
      setAddresses(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadAddresses();
  }, [user]);

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !formData.full_name || !formData.address_line1) return;

    await DB.saveAddress({
      ...formData,
      user_id: user.id
    });
    setShowAddModal(false);
    setFormData({
      full_name: user.full_name,
      phone: user.phone || '',
      address_line1: '',
      address_line2: '',
      city: 'Indore',
      state: 'Madhya Pradesh',
      pincode: '452001',
      is_default: false
    });
    await loadAddresses();
  };

  const handleDelete = async (id: string) => {
    await DB.deleteAddress(id);
    await loadAddresses();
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

        <div className="flex items-center justify-between border-b border-stone-200 pb-4">
          <div>
            <h1 className="text-2xl font-extrabold text-stone-900">Saved Shipping Addresses</h1>
            <p className="text-xs text-stone-500">Manage delivery locations for quick e-commerce checkout</p>
          </div>
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="vr-btn-primary text-xs"
          >
            <Plus className="w-4 h-4" />
            Add New Address
          </button>
        </div>

        {/* Add Address Form Modal / Box */}
        {showAddModal && (
          <div className="bg-white border border-[#8C3B1B] rounded-lg p-6 space-y-4">
            <h2 className="font-bold text-stone-900 text-sm border-b border-stone-200 pb-2">
              Add New Shipping Location
            </h2>
            <form onSubmit={handleAddAddress} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-stone-700 block mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.full_name}
                    onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                    className="w-full p-2 border border-stone-300 rounded bg-stone-50"
                  />
                </div>
                <div>
                  <label className="font-bold text-stone-700 block mb-1">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full p-2 border border-stone-300 rounded bg-stone-50"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-stone-700 block mb-1">Address Line 1 *</label>
                <input
                  type="text"
                  required
                  placeholder="Building, Flat, Street"
                  value={formData.address_line1}
                  onChange={(e) => setFormData({ ...formData, address_line1: e.target.value })}
                  className="w-full p-2 border border-stone-300 rounded bg-stone-50"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-stone-700 block mb-1">City *</label>
                  <input
                    type="text"
                    required
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full p-2 border border-stone-300 rounded bg-stone-50"
                  />
                </div>
                <div>
                  <label className="font-bold text-stone-700 block mb-1">State *</label>
                  <input
                    type="text"
                    required
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    className="w-full p-2 border border-stone-300 rounded bg-stone-50"
                  />
                </div>
                <div>
                  <label className="font-bold text-stone-700 block mb-1">Pincode *</label>
                  <input
                    type="text"
                    required
                    value={formData.pincode}
                    onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                    className="w-full p-2 border border-stone-300 rounded bg-stone-50"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <label className="flex items-center gap-2 font-semibold text-stone-700">
                  <input
                    type="checkbox"
                    checked={formData.is_default}
                    onChange={(e) => setFormData({ ...formData, is_default: e.target.checked })}
                    className="text-[#8C3B1B]"
                  />
                  Set as Default Address
                </label>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="vr-btn-secondary text-xs"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="vr-btn-primary text-xs">
                    Save Address
                  </button>
                </div>
              </div>
            </form>
          </div>
        )}

        {/* Address Cards List */}
        {loading ? (
          <div className="bg-white border border-stone-200 rounded-lg p-12 text-center text-stone-500 text-sm">
            Loading saved addresses...
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {addresses.map((a) => (
              <div key={a.id} className="bg-white border border-stone-200 rounded-lg p-5 space-y-2 relative">
                {a.is_default && (
                  <span className="bg-amber-100 text-[#8C3B1B] text-[10px] font-bold px-2 py-0.5 rounded border border-amber-200">
                    DEFAULT ADDRESS
                  </span>
                )}
                <h2 className="font-bold text-stone-900 text-sm">{a.full_name}</h2>
                <p className="text-xs text-stone-600 leading-relaxed">{a.address_line1} {a.address_line2}</p>
                <p className="text-xs text-stone-600">{a.city}, {a.state} - {a.pincode}</p>
                <p className="text-xs text-stone-500 pt-1 font-mono">Phone: {a.phone}</p>

                <button
                  type="button"
                  onClick={() => handleDelete(a.id)}
                  className="text-red-600 hover:text-red-800 text-xs font-semibold flex items-center gap-1 pt-2 border-t border-stone-100"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Remove Address
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
