import React, { useState, useEffect } from 'react';
import { DB } from '../../services/db';
import { Product, InventoryLog } from '../../types';
import { History, Search, Download } from 'lucide-react';
import { exportToCSV } from '../../utils/exportCSV';

export const AdminInventory: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [logs, setLogs] = useState<InventoryLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [editingStock, setEditingStock] = useState<{ productId: string; variantId?: string; currentStock: number } | null>(null);
  const [newStockVal, setNewStockVal] = useState<number>(0);
  const [reasonVal, setReasonVal] = useState('Admin Manual Adjustment');

  useEffect(() => {
    async function load() {
      const [prods, invLogs] = await Promise.all([DB.getProducts(), DB.getInventoryLogs()]);
      setProducts(prods);
      setLogs(invLogs);
      setLoading(false);
    }
    load();
  }, []);

  const handleExportCSV = () => {
    const stockRows: any[] = [];
    filteredProducts.forEach(p => {
      if (p.variants && p.variants.length > 0) {
        p.variants.forEach(v => {
          stockRows.push({
            name: p.name,
            sku: p.sku || v.sku || 'N/A',
            category: p.category_name || 'N/A',
            variant: v.weight_label,
            price: v.discount_price || v.price,
            stock: v.stock,
            status: v.stock === 0 ? 'Out of Stock' : v.stock <= 5 ? 'Low Stock' : 'In Stock'
          });
        });
      } else {
        stockRows.push({
          name: p.name,
          sku: p.sku || 'N/A',
          category: p.category_name || 'N/A',
          variant: 'Standard',
          price: p.discount_price || p.price,
          stock: p.stock_quantity,
          status: p.stock_quantity === 0 ? 'Out of Stock' : p.stock_quantity <= 5 ? 'Low Stock' : 'In Stock'
        });
      }
    });

    exportToCSV('Vijayrath_Stock_Inventory_Report', stockRows, [
      { header: 'Product Name', accessor: r => r.name },
      { header: 'SKU', accessor: r => r.sku },
      { header: 'Category', accessor: r => r.category },
      { header: 'Variant', accessor: r => r.variant },
      { header: 'Price (INR)', accessor: r => r.price },
      { header: 'Current Stock', accessor: r => r.stock },
      { header: 'Stock Status', accessor: r => r.status }
    ]);
  };

  const refreshData = async () => {
    const [prods, invLogs] = await Promise.all([DB.getProducts(), DB.getInventoryLogs()]);
    setProducts(prods);
    setLogs(invLogs);
  };

  const handleUpdateStockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStock) return;
    try {
      await DB.updateStock(editingStock.productId, editingStock.variantId, newStockVal, reasonVal, 'Store Admin');
      await refreshData();
      setEditingStock(null);
      alert('Stock updated successfully!');
    } catch (err) {
      alert('Failed to update stock');
    }
  };

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.sku.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <div className="p-8 text-center text-xs font-mono text-slate-400">Loading Inventory System...</div>;

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Real-Time Inventory Control</h1>
          <p className="text-xs text-slate-500">Monitor stock levels, set variant availability, and export inventory reports</p>
        </div>

        <button
          type="button"
          onClick={handleExportCSV}
          className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold transition flex items-center gap-2 shadow-2xs self-start sm:self-auto"
        >
          <Download className="w-4 h-4" />
          Export Stock CSV
        </button>
      </div>

      {/* SEARCH BAR */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs flex items-center justify-between gap-4">
        <div className="relative w-full max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search inventory by Product Name or SKU..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full text-xs pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:border-slate-400"
          />
        </div>
      </div>

      {/* INVENTORY TABLE */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px] tracking-wider">
                <th className="p-4">Product Details</th>
                <th className="p-4">SKU</th>
                <th className="p-4">Variant Weight</th>
                <th className="p-4">Available Stock</th>
                <th className="p-4">Stock Status</th>
                <th className="p-4 text-right">Stock Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filteredProducts.map((p) => (
                <React.Fragment key={p.id}>
                  {p.variants?.map((v) => (
                    <tr key={v.id} className="hover:bg-slate-50/80 transition">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <img src={p.image_url} alt="" className="w-9 h-9 rounded border border-slate-200 object-cover" />
                          <div>
                            <p className="font-bold text-slate-900">{p.name}</p>
                            <p className="text-[10px] text-slate-400">{p.category_name}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 font-mono text-[11px] text-slate-600">{v.sku || p.sku}</td>
                      <td className="p-4 font-bold text-slate-800">
                        <span className="bg-slate-100 px-2 py-0.5 rounded text-xs">
                          {v.weight_label}
                        </span>
                      </td>
                      <td className="p-4 font-mono font-black text-slate-900 text-sm">
                        {v.stock} units
                      </td>
                      <td className="p-4">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                          v.stock === 0 ? 'bg-rose-50 text-rose-700 border-rose-200' :
                          v.stock <= 10 ? 'bg-amber-50 text-amber-700 border-amber-200' :
                          'bg-emerald-50 text-emerald-700 border-emerald-200'
                        }`}>
                          {v.stock === 0 ? 'Out of Stock' : v.stock <= 10 ? 'Low Stock' : 'In Stock'}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingStock({ productId: p.id, variantId: v.id, currentStock: v.stock });
                            setNewStockVal(v.stock);
                          }}
                          className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-3 py-1.5 rounded-lg text-xs"
                        >
                          Adjust Stock
                        </button>
                      </td>
                    </tr>
                  ))}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* STOCK ADJUSTMENT MODAL */}
      {editingStock && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-xl text-xs">
            <h2 className="font-black text-slate-900 text-base">Adjust Stock Level</h2>
            <form onSubmit={handleUpdateStockSubmit} className="space-y-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">New Stock Quantity *</label>
                <input
                  type="number"
                  required
                  min={0}
                  value={newStockVal}
                  onChange={(e) => setNewStockVal(Number(e.target.value))}
                  className="w-full p-2 border border-slate-200 rounded-lg text-sm font-mono font-bold"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Adjustment Reason *</label>
                <select
                  value={reasonVal}
                  onChange={(e) => setReasonVal(e.target.value)}
                  className="w-full p-2 border border-slate-200 rounded-lg font-bold"
                >
                  <option value="Admin Manual Adjustment">Admin Manual Adjustment</option>
                  <option value="Restock Shipment Received">Restock Shipment Received</option>
                  <option value="Damaged / Expired Inventory">Damaged / Expired Inventory</option>
                  <option value="Audit Reconciliation">Audit Reconciliation</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button type="button" onClick={() => setEditingStock(null)} className="px-3 py-1.5 border rounded-lg font-bold">Cancel</button>
                <button type="submit" className="px-4 py-1.5 bg-slate-900 text-white rounded-lg font-bold">Update Stock</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* INVENTORY ADJUSTMENT AUDIT LOG TABLE */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-2xs space-y-4">
        <h2 className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
          <History className="w-4 h-4 text-slate-500" />
          Recent Inventory Adjustment Records
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px] tracking-wider">
                <th className="p-3">Product Name</th>
                <th className="p-3">Variant</th>
                <th className="p-3">Change Qty</th>
                <th className="p-3">Previous stock</th>
                <th className="p-3">New Stock</th>
                <th className="p-3">Reason</th>
                <th className="p-3">Changed By</th>
                <th className="p-3 text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {logs.length === 0 ? (
                <tr><td colSpan={8} className="p-4 text-center text-slate-400">No inventory adjustment records found.</td></tr>
              ) : (
                logs.slice(0, 10).map((l) => (
                  <tr key={l.id} className="hover:bg-slate-50">
                    <td className="p-3 font-bold text-slate-900">{l.product_name}</td>
                    <td className="p-3">{l.variant_label || 'Standard'}</td>
                    <td className={`p-3 font-mono font-bold ${l.change_quantity >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {l.change_quantity >= 0 ? `+${l.change_quantity}` : l.change_quantity}
                    </td>
                    <td className="p-3 font-mono">{l.previous_stock}</td>
                    <td className="p-3 font-mono font-bold text-slate-900">{l.new_stock}</td>
                    <td className="p-3 text-slate-600">{l.reason}</td>
                    <td className="p-3 text-slate-600">{l.changed_by}</td>
                    <td className="p-3 text-right font-mono text-[10px] text-slate-400">
                      {new Date(l.timestamp).toLocaleString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
