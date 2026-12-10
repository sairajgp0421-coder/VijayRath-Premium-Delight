import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { DB } from '../../services/db';
import { DashboardStats, Order, Product, SupportTicket, AuditLogEntry } from '../../types';
import { 
  IndianRupee, ShoppingBag, ShoppingCart, Clock, CheckCircle2, XCircle, Users, 
  AlertTriangle, ArrowUpRight, ShieldCheck, ChevronRight, Package, MessageSquare 
} from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [st, ords, prods, sups, logs] = await Promise.all([
          DB.getDashboardStats(),
          DB.getOrders(),
          DB.getProducts(),
          DB.getSupportTickets(),
          DB.getAuditLogs()
        ]);
        setStats(st);
        setRecentOrders(ords.slice(0, 5));
        setProducts(prods);
        setSupportTickets(sups.slice(0, 4));
        setAuditLogs(logs.slice(0, 5));
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading || !stats) {
    return (
      <div className="p-8 text-center text-xs font-mono text-slate-400">
        Loading SaaS Management Metrics...
      </div>
    );
  }

  const kpis = [
    { label: 'Total Revenue', value: `₹${stats.totalRevenue.toLocaleString('en-IN')}`, icon: IndianRupee, badge: 'Delivered Sales', color: 'text-slate-900', bg: 'bg-white' },
    { label: 'Total Orders', value: stats.totalOrders, icon: ShoppingCart, badge: 'Lifetime', color: 'text-slate-900', bg: 'bg-white' },
    { label: 'Pending Orders', value: stats.pendingOrders, icon: Clock, badge: 'Requires Action', color: 'text-amber-700', bg: 'bg-amber-50/50' },
    { label: 'Completed Orders', value: stats.completedOrders, icon: CheckCircle2, badge: 'Fulfilled', color: 'text-emerald-700', bg: 'bg-emerald-50/50' },
    { label: 'Cancelled Orders', value: stats.cancelledOrders, icon: XCircle, badge: 'Refunded/Returned', color: 'text-rose-700', bg: 'bg-rose-50/50' },
    { label: 'Total Customers', value: stats.totalCustomers, icon: Users, badge: 'Registered', color: 'text-slate-900', bg: 'bg-white' },
    { label: 'Total Products', value: stats.totalProducts, icon: ShoppingBag, badge: 'In Catalog', color: 'text-slate-900', bg: 'bg-white' },
    { label: 'Low Stock Products', value: stats.lowStockProducts, icon: AlertTriangle, badge: 'Stock <= 10', color: 'text-amber-700', bg: 'bg-amber-50/50' },
    { label: 'Out of Stock', value: stats.outOfStockProducts, icon: Package, badge: 'Zero Stock', color: 'text-rose-700', bg: 'bg-rose-50/50' }
  ];

  const lowStockList = products.filter(p => p.stock_quantity <= 10);
  const bestSellers = [...products].sort((a, b) => (b.is_popular ? 1 : 0) - (a.is_popular ? 1 : 0)).slice(0, 4);

  return (
    <div className="space-y-8">
      {/* PAGE HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">SaaS Store Dashboard</h1>
          <p className="text-xs text-slate-500 font-medium">Real-time overview of orders, inventory, revenue & system activity</p>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/admin/orders" className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-4 py-2 rounded-lg text-xs transition shadow-2xs">
            Manage Orders
          </Link>
          <Link to="/admin/products" className="bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 font-bold px-4 py-2 rounded-lg text-xs transition">
            Add Product
          </Link>
        </div>
      </div>

      {/* KPI METRIC CARDS GRID (WHITE MINIMAL SAAS CARDS) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-4">
        {kpis.map((kpi, idx) => (
          <div key={idx} className={`border border-slate-200 rounded-xl p-5 ${kpi.bg} shadow-2xs space-y-3`}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{kpi.label}</span>
              <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center border border-slate-200">
                <kpi.icon className="w-4 h-4" />
              </div>
            </div>
            <div className="flex items-baseline justify-between">
              <span className={`text-2xl font-black tracking-tight ${kpi.color}`}>{kpi.value}</span>
              <span className="text-[11px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200">
                {kpi.badge}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* SALES OVERVIEW & CATEGORY BREAKDOWN SECTION */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* RECENT ORDERS TABLE */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h2 className="font-extrabold text-slate-900 text-base">Recent Customer Orders</h2>
              <p className="text-xs text-slate-500">Latest transactions from customer checkout</p>
            </div>
            <Link to="/admin/orders" className="text-xs text-slate-600 font-bold hover:text-slate-900 flex items-center gap-1">
              View All Orders <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 uppercase font-bold text-[10px] tracking-wider">
                  <th className="p-3">Order No.</th>
                  <th className="p-3">Customer</th>
                  <th className="p-3">Total Amount</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {recentOrders.map((o) => (
                  <tr key={o.id} className="hover:bg-slate-50/80 transition">
                    <td className="p-3">
                      <Link to={`/admin/orders?id=${o.id}`} className="font-mono font-bold text-slate-900 hover:underline">
                        {o.order_number}
                      </Link>
                    </td>
                    <td className="p-3">
                      <p className="font-bold text-slate-900">{o.customer_name}</p>
                      <p className="text-[11px] text-slate-500 truncate max-w-[150px]">{o.customer_email}</p>
                    </td>
                    <td className="p-3 font-extrabold text-slate-900">
                      ₹{o.total_amount}
                    </td>
                    <td className="p-3">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                        o.status === 'DELIVERED' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                        o.status === 'CANCELLED' ? 'bg-rose-50 text-rose-700 border-rose-200' :
                        'bg-amber-50 text-amber-700 border-amber-200'
                      }`}>
                        {o.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="p-3 text-right text-slate-500 font-mono text-[11px]">
                      {new Date(o.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* LOW STOCK ALERTS & BEST SELLERS */}
        <div className="lg:col-span-4 space-y-6">
          {/* Low Stock Alert Box */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                Low Stock Warning ({lowStockList.length})
              </h3>
              <Link to="/admin/inventory" className="text-[11px] text-slate-600 font-bold hover:underline">
                Update Stock
              </Link>
            </div>
            {lowStockList.length === 0 ? (
              <p className="text-xs text-slate-500 py-2">All product inventory levels are healthy.</p>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {lowStockList.map((p) => (
                  <div key={p.id} className="p-2.5 bg-amber-50/50 border border-amber-200 rounded-lg flex items-center justify-between text-xs">
                    <div className="truncate pr-2">
                      <p className="font-bold text-slate-900 truncate">{p.name}</p>
                      <p className="text-[10px] text-slate-500">SKU: {p.sku}</p>
                    </div>
                    <span className="font-mono font-black text-amber-700 bg-white px-2 py-0.5 rounded border border-amber-200 shrink-0">
                      {p.stock_quantity} left
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Best Sellers */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-slate-700" />
                Popular Delights
              </h3>
            </div>
            <div className="space-y-2">
              {bestSellers.map((p) => (
                <div key={p.id} className="flex items-center justify-between text-xs p-2 bg-slate-50 rounded-lg">
                  <div className="flex items-center gap-2.5 truncate">
                    <img src={p.image_url} alt="" className="w-8 h-8 rounded border border-slate-200 object-cover" />
                    <div className="truncate">
                      <p className="font-bold text-slate-900 truncate">{p.name}</p>
                      <p className="text-[10px] text-slate-500">₹{p.discount_price || p.price}</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    High Demand
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* RECENT SUPPORT & AUDIT ACTIVITY */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Support Tickets */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-slate-600" />
              Recent Customer Support Tickets
            </h2>
            <Link to="/admin/support" className="text-xs text-slate-600 font-bold hover:underline">
              View All
            </Link>
          </div>
          <div className="space-y-3">
            {supportTickets.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">No pending support tickets.</p>
            ) : (
              supportTickets.map((st) => (
                <div key={st.id} className="p-3 border border-slate-200 rounded-lg text-xs space-y-1 bg-slate-50/50">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">{st.name} ({st.email})</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                      st.status === 'RESOLVED' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'
                    }`}>
                      {st.status}
                    </span>
                  </div>
                  <p className="font-semibold text-slate-800">{st.subject}</p>
                  <p className="text-slate-500 text-[11px] line-clamp-2">{st.message}</p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Security Audit Activity */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-slate-600" />
              Recent Security Audit Logs
            </h2>
            <Link to="/admin/audit-logs" className="text-xs text-slate-600 font-bold hover:underline">
              Full Audit Trail
            </Link>
          </div>
          <div className="space-y-2.5">
            {auditLogs.map((log) => (
              <div key={log.id} className="flex items-start justify-between text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">{log.user_name}</span>
                    <span className="text-[10px] font-mono text-slate-600 bg-white px-1.5 py-0.5 rounded border border-slate-200">
                      {log.action}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">Target: {log.target_entity} {log.target_id ? `#${log.target_id}` : ''}</p>
                </div>
                <span className="text-[10px] font-mono text-slate-400 shrink-0">
                  {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
