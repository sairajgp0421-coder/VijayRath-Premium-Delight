import React, { useState, useEffect } from 'react';
import { DB } from '../../services/db';
import { Category } from '../../types';
import { Plus, Edit3, Trash2, X } from 'lucide-react';

export const AdminCategories: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Partial<Category> | null>(null);

  const [formData, setFormData] = useState<Partial<Category>>({
    name: '',
    type: 'Namkeen',
    description: '',
    image_url: '/images/products/ratlami_sev.jpg',
    is_active: true,
    display_order: 1
  });

  useEffect(() => {
    async function load() {
      const cats = await DB.getCategories();
      setCategories(cats);
      setLoading(false);
    }
    load();
  }, []);

  const refreshCategories = async () => {
    const cats = await DB.getCategories();
    setCategories(cats);
  };

  const handleOpenCreate = () => {
    setEditingCategory(null);
    setFormData({
      name: '',
      type: 'Namkeen',
      description: '',
      image_url: '/images/products/ratlami_sev.jpg',
      is_active: true,
      display_order: categories.length + 1
    });
    setShowModal(true);
  };

  const handleOpenEdit = (cat: Category) => {
    setEditingCategory(cat);
    setFormData({ ...cat });
    setShowModal(true);
  };

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to delete category "${name}"?`)) return;
    await DB.deleteCategory(id, 'Store Admin');
    await refreshCategories();
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) return;
    await DB.saveCategory(formData, 'Store Admin');
    await refreshCategories();
    setShowModal(false);
  };

  if (loading) return <div className="p-8 text-center text-xs text-slate-400 font-mono">Loading Categories...</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Category Management</h1>
          <p className="text-xs text-slate-500">Organize Namkeen & Bakery collections</p>
        </div>
        <button
          type="button"
          onClick={handleOpenCreate}
          className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-4 py-2.5 rounded-lg text-xs flex items-center gap-2 transition"
        >
          <Plus className="w-4 h-4" /> Add Category
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((c) => (
          <div key={c.id} className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase ${
                c.type === 'Namkeen' ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-purple-50 text-purple-700 border-purple-200'
              }`}>
                {c.type}
              </span>
              <div className="flex items-center gap-1">
                <button type="button" onClick={() => handleOpenEdit(c)} className="text-slate-400 hover:text-slate-900 p-1" title="Edit Category">
                  <Edit3 className="w-4 h-4" />
                </button>
                <button type="button" onClick={() => handleDelete(c.id, c.name)} className="text-slate-400 hover:text-rose-600 p-1" title="Delete Category">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <img src={c.image_url} alt="" className="w-12 h-12 rounded-lg border border-slate-200 object-cover" />
              <div>
                <h3 className="font-extrabold text-slate-900 text-sm">{c.name}</h3>
                <p className="text-[11px] text-slate-500 line-clamp-1">{c.description}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-black text-slate-900">
                {editingCategory ? `Edit Category` : 'New Category'}
              </h2>
              <button type="button" onClick={() => setShowModal(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Category Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name || ''}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Category Type *</label>
                <select
                  value={formData.type || 'Namkeen'}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                  className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50 font-bold"
                >
                  <option value="Namkeen">Namkeen</option>
                  <option value="Bakery">Bakery</option>
                </select>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Description</label>
                <textarea
                  rows={2}
                  value={formData.description || ''}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 border rounded-lg font-bold">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-slate-900 text-white rounded-lg font-bold">Save Category</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
