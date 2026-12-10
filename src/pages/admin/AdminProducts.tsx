import React, { useState, useEffect } from 'react';
import { DB } from '../../services/db';
import { Product, Category, ProductVariant } from '../../types';
import { 
  Plus, Search, Edit3, Trash2, X 
} from 'lucide-react';

export const AdminProducts: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);

  // Form State
  const [formData, setFormData] = useState<Partial<Product>>({
    name: '',
    category_id: '',
    price: 100,
    discount_price: 90,
    stock_quantity: 50,
    sku: '',
    description: '',
    ingredients: '',
    packaging_info: '',
    image_url: '/images/products/ratlami_sev.jpg',
    is_available: true,
    is_featured: false,
    is_popular: false,
    is_new: false,
    seo_title: '',
    seo_description: '',
    variants: [
      { id: 'v-1', product_id: '', weight_label: '200g', price: 100, discount_price: 90, stock: 30, sku: 'SKU-200' },
      { id: 'v-2', product_id: '', weight_label: '500g', price: 240, discount_price: 220, stock: 20, sku: 'SKU-500' }
    ]
  });

  useEffect(() => {
    async function load() {
      const [prods, cats] = await Promise.all([DB.getProducts(), DB.getCategories()]);
      setProducts(prods);
      setCategories(cats);
      setLoading(false);
    }
    load();
  }, []);

  const refreshProducts = async () => {
    const prods = await DB.getProducts();
    setProducts(prods);
  };

  const handleOpenCreate = () => {
    setEditingProduct(null);
    setFormData({
      name: '',
      category_id: categories[0]?.id || '',
      price: 200,
      discount_price: 180,
      stock_quantity: 50,
      sku: 'VR-SKU-' + Math.floor(100 + Math.random() * 900),
      description: '',
      ingredients: '',
      packaging_info: '',
      image_url: '/images/products/ratlami_sev.jpg',
      is_available: true,
      is_featured: false,
      is_popular: false,
      is_new: true,
      seo_title: '',
      seo_description: '',
      variants: [
        { id: 'v-' + Date.now() + '-1', product_id: '', weight_label: '250g', price: 110, stock: 30, sku: 'VR-SKU-250' },
        { id: 'v-' + Date.now() + '-2', product_id: '', weight_label: '500g', price: 200, discount_price: 180, stock: 20, sku: 'VR-SKU-500' }
      ]
    });
    setShowModal(true);
  };

  const handleOpenEdit = (p: Product) => {
    setEditingProduct(p);
    setFormData({ ...p });
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.category_id || !formData.price) {
      alert('Please fill in product name, category, and standard price.');
      return;
    }

    try {
      const cat = categories.find(c => c.id === formData.category_id);
      await DB.saveProduct({
        ...formData,
        category_name: cat?.name || 'General'
      }, 'Store Admin');

      await refreshProducts();
      setShowModal(false);
      alert('Product saved successfully!');
    } catch (err) {
      alert('Failed to save product.');
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to soft-delete this product? Historical orders will be preserved.')) {
      await DB.softDeleteProduct(id, 'Store Admin');
      await refreshProducts();
    }
  };

  const addVariant = () => {
    const vars = formData.variants || [];
    setFormData({
      ...formData,
      variants: [
        ...vars,
        { id: 'v-' + Date.now(), product_id: editingProduct?.id || '', weight_label: '1kg', price: 400, stock: 25, sku: (formData.sku || 'SKU') + '-1000' }
      ]
    });
  };

  const updateVariant = (idx: number, field: keyof ProductVariant, value: any) => {
    const vars = [...(formData.variants || [])];
    vars[idx] = { ...vars[idx], [field]: value };
    setFormData({ ...formData, variants: vars });
  };

  const removeVariant = (idx: number) => {
    const vars = [...(formData.variants || [])];
    if (vars.length <= 1) {
      alert('Product must have at least 1 valid variant.');
      return;
    }
    vars.splice(idx, 1);
    setFormData({ ...formData, variants: vars });
  };

  const filtered = products.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.sku.toLowerCase().includes(search.toLowerCase()) ||
    p.category_name?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <div className="p-8 text-center text-xs text-slate-400 font-mono">Loading Product Catalog...</div>;

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Product Catalog & Variant System</h1>
          <p className="text-xs text-slate-500">Manage products, weight variants, pricing, stock levels, and SEO parameters</p>
        </div>
        <button
          type="button"
          onClick={handleOpenCreate}
          className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-4 py-2.5 rounded-lg text-xs flex items-center gap-2 transition shadow-2xs self-start"
        >
          <Plus className="w-4 h-4" />
          Add New Product
        </button>
      </div>

      {/* SEARCH BAR */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs flex items-center justify-between gap-4">
        <div className="relative w-full max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by Product Name, SKU or Category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full text-xs pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:border-slate-400"
          />
        </div>
        <span className="text-xs font-bold text-slate-500">Total Active Products: {filtered.length}</span>
      </div>

      {/* PRODUCTS DATA TABLE */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px] tracking-wider">
                <th className="p-4">Product Info</th>
                <th className="p-4">Category</th>
                <th className="p-4">SKU</th>
                <th className="p-4">Base Price</th>
                <th className="p-4">Total Stock</th>
                <th className="p-4">Variants Count</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/80 transition">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <img src={p.image_url} alt="" className="w-10 h-10 rounded border border-slate-200 object-cover shrink-0" />
                      <div>
                        <p className="font-bold text-slate-900 text-xs">{p.name}</p>
                        <p className="text-[10px] text-slate-400 truncate max-w-[200px]">{p.description}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 font-bold text-slate-700">{p.category_name}</td>
                  <td className="p-4 font-mono text-[11px] text-slate-600">{p.sku}</td>
                  <td className="p-4 font-black text-slate-900">
                    ₹{p.discount_price || p.price}
                    {p.discount_price ? <span className="line-through text-[10px] text-slate-400 ml-1">₹{p.price}</span> : null}
                  </td>
                  <td className="p-4 font-mono font-bold">
                    <span className={`px-2 py-0.5 rounded text-[11px] ${
                      p.stock_quantity === 0 ? 'bg-rose-50 text-rose-700 border border-rose-200 font-black' :
                      p.stock_quantity <= 10 ? 'bg-amber-50 text-amber-700 border border-amber-200 font-bold' :
                      'text-slate-800'
                    }`}>
                      {p.stock_quantity} units
                    </span>
                  </td>
                  <td className="p-4 font-semibold text-slate-600">
                    {p.variants?.length || 0} Variants
                  </td>
                  <td className="p-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                      p.is_available ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-rose-50 text-rose-700 border-rose-200'
                    }`}>
                      {p.is_available ? 'In Stock' : 'Out of Stock'}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(p)}
                        className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg"
                        title="Edit Product"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(p.id)}
                        className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg"
                        title="Soft Delete Product"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* PRODUCT FORM MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-3xl w-full p-6 space-y-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-lg font-black text-slate-900">
                {editingProduct ? `Edit Product: ${editingProduct.name}` : 'Create New Product'}
              </h2>
              <button type="button" onClick={() => setShowModal(false)} className="p-1 text-slate-400 hover:text-slate-900">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-6 text-xs">
              {/* Basic Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Product Title *</label>
                  <input
                    type="text"
                    required
                    value={formData.name || ''}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Category *</label>
                  <select
                    value={formData.category_id || ''}
                    onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50 font-semibold"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name} ({c.type})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">SKU *</label>
                  <input
                    type="text"
                    required
                    value={formData.sku || ''}
                    onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50 font-mono"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Main Image URL</label>
                  <input
                    type="text"
                    value={formData.image_url || ''}
                    onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                    className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Product Description</label>
                <textarea
                  rows={3}
                  value={formData.description || ''}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50"
                />
              </div>

              {/* VARIANTS MANAGEMENT SECTION */}
              <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-slate-900 text-xs uppercase tracking-wider">Product Variant Matrix (Required)</span>
                  <button
                    type="button"
                    onClick={addVariant}
                    className="bg-slate-900 text-white font-bold px-2.5 py-1 rounded text-[11px] flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" /> Add Variant
                  </button>
                </div>

                <div className="space-y-2">
                  {formData.variants?.map((v, idx) => (
                    <div key={idx} className="bg-white border border-slate-200 p-2.5 rounded-lg grid grid-cols-12 gap-2 items-center text-xs">
                      <div className="col-span-3">
                        <label className="text-[10px] text-slate-500 font-bold block">Weight Label</label>
                        <input
                          type="text"
                          value={v.weight_label}
                          onChange={(e) => updateVariant(idx, 'weight_label', e.target.value)}
                          className="w-full p-1 border border-slate-200 rounded text-xs"
                          placeholder="e.g. 500g"
                        />
                      </div>
                      <div className="col-span-3">
                        <label className="text-[10px] text-slate-500 font-bold block">Price (₹)</label>
                        <input
                          type="number"
                          value={v.price}
                          onChange={(e) => updateVariant(idx, 'price', Number(e.target.value))}
                          className="w-full p-1 border border-slate-200 rounded text-xs font-bold"
                        />
                      </div>
                      <div className="col-span-3">
                        <label className="text-[10px] text-slate-500 font-bold block">Stock Quantity</label>
                        <input
                          type="number"
                          value={v.stock}
                          onChange={(e) => updateVariant(idx, 'stock', Number(e.target.value))}
                          className="w-full p-1 border border-slate-200 rounded text-xs font-mono font-bold"
                        />
                      </div>
                      <div className="col-span-2">
                        <label className="text-[10px] text-slate-500 font-bold block">Variant SKU</label>
                        <input
                          type="text"
                          value={v.sku || ''}
                          onChange={(e) => updateVariant(idx, 'sku', e.target.value)}
                          className="w-full p-1 border border-slate-200 rounded text-[11px] font-mono"
                        />
                      </div>
                      <div className="col-span-1 text-right pt-3">
                        <button
                          type="button"
                          onClick={() => removeVariant(idx)}
                          className="text-rose-500 hover:text-rose-700"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* SEO Parameters */}
              <div className="bg-white border border-slate-200 p-4 rounded-xl space-y-3">
                <span className="font-extrabold text-slate-900 text-xs uppercase tracking-wider block">Product SEO Optimization</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Meta Title</label>
                    <input
                      type="text"
                      placeholder="SEO Title Tag..."
                      value={formData.seo_title || ''}
                      onChange={(e) => setFormData({ ...formData, seo_title: e.target.value })}
                      className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Meta Description</label>
                    <input
                      type="text"
                      placeholder="SEO Description..."
                      value={formData.seo_description || ''}
                      onChange={(e) => setFormData({ ...formData, seo_description: e.target.value })}
                      className="w-full p-2 border border-slate-200 rounded-lg bg-slate-50"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-600 rounded-lg font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg font-bold"
                >
                  Save Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
