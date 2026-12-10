import React, { useState, useEffect } from 'react';
import { DB } from '../../services/db';
import { Search, Download } from 'lucide-react';
import { exportToCSV } from '../../utils/exportCSV';

interface CustomerSummary {
  email: string;
  name: string;
  phone: string;
  orderCount: number;
  totalSpent: number;
  lastOrderDate: string;
}

export const AdminCustomers: React.FC = () => {
  const [customers, setCustomers] = useState<CustomerSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    async function load() {
      const orders = await DB.getOrders();
      const map = new Map<string, CustomerSummary>();

      orders.forEach(o => {
        const key = o.customer_email.toLowerCase();
        const existing = map.get(key);
        const orderSpent = o.status === 'CANCELLED' ? 0 : o.total_amount;

        if (existing) {
          existing.orderCount += 1;
          existing.totalSpent += orderSpent;
          if (new Date(o.created_at) > new Date(existing.lastOrderDate)) {
            existing.lastOrderDate = o.created_at;
          }
        } else {
          map.set(key, {
            email: o.customer_email,
            name: o.customer_name,
            phone: o.customer_phone,
            orderCount: 1,
            totalSpent: orderSpent,
            lastOrderDate: o.created_at
          });
        }
      });

      setCustomers(Array.from(map.values()));
      setLoading(false);
    }
    load();
  }, []);

  const handleExportCSV = () => {
    exportToCSV('Vijayrath_Customers_Report', filtered, [
      { header: 'Customer Name', accessor: c => c.name },
      { header: 'Email', accessor: c => c.email },
      { header: 'Phone Number', accessor: c => c.phone },
      { header: 'Total Orders', accessor: c => c.orderCount },
      { header: 'Total Spent (INR)', accessor: c => c.totalSpent },
      { header: 'Last Order Date', accessor: c => new Date(c.lastOrderDate).toLocaleDateString() }
    ]);
  };

  const filtered = customers.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.email.toLowerCase().includes(search.toLowerCase()) ||
    c.phone.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <div className="p-8 text-center text-xs font-mono text-slate-400">Loading Customer Directory...</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Customer Database & Directory</h1>
          <p className="text-xs text-slate-500">Track total orders, lifetime value, and order history for each registered customer</p>
        </div>

        <button
          type="button"
          onClick={handleExportCSV}
          className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold transition flex items-center gap-2 shadow-2xs self-start sm:self-auto"
        >
          <Download className="w-4 h-4" />
          Export Customers CSV
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs flex items-center justify-between gap-4">
        <div className="relative w-full max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by Name, Email or Phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full text-xs pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-hidden"
          />
        </div>
        <span className="text-xs font-bold text-slate-500">Total Registered Buyers: {filtered.length}</span>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px] tracking-wider">
                <th className="p-4">Customer Name</th>
                <th className="p-4">Email</th>
                <th className="p-4">Phone</th>
                <th className="p-4">Total Orders</th>
                <th className="p-4">Lifetime Spend</th>
                <th className="p-4 text-right">Last Purchase</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filtered.map((c, i) => (
                <tr key={i} className="hover:bg-slate-50">
                  <td className="p-4 font-bold text-slate-900">{c.name}</td>
                  <td className="p-4 text-slate-600">{c.email}</td>
                  <td className="p-4 font-mono text-slate-600">{c.phone}</td>
                  <td className="p-4 font-bold text-slate-800">{c.orderCount} Order(s)</td>
                  <td className="p-4 font-black text-slate-900">₹{c.totalSpent}</td>
                  <td className="p-4 text-right font-mono text-slate-400 text-[11px]">
                    {new Date(c.lastOrderDate).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
