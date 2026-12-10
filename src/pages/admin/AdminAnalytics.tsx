import React, { useState, useEffect } from 'react';
import { DB } from '../../services/db';
import { DashboardStats, Order, Product } from '../../types';
import { BarChart3, TrendingUp, IndianRupee, ShoppingCart, Users, Award } from 'lucide-react';

export const AdminAnalytics: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [st, ords, prods] = await Promise.all([
        DB.getDashboardStats(),
        DB.getOrders(),
        DB.getProducts()
      ]);
      setStats(st);
      setOrders(ords);
      setProducts(prods);
      setLoading(false);
    }
    load();
  }, []);

  if (loading || !stats) {
    return <div className="p-8 text-center text-xs font-mono text-slate-400">Calculating Real Store Analytics...</div>;
  }

  // Calculate Category Sales Distribution
  const categorySales: Record<string, number> = {};
  orders.forEach(o => {
    if (o.status === 'DELIVERED' || o.status === 'CONFIRMED' || o.status === 'PROCESSING') {
      o.items.forEach(item => {
        const prod = products.find(p => p.id === item.product_id);
        const catName = prod?.category_name || 'General';
        categorySales[catName] = (categorySales[catName] || 0) + item.total_price;
      });
    }
  });

  const categoryArray = Object.entries(categorySales).map(([category, amount]) => ({ category, amount }));
  const maxCategoryAmount = Math.max(...categoryArray.map(c => c.amount), 1);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Store Analytics & Revenue Data</h1>
          <p className="text-xs text-slate-500">Calculated strictly from authoritative database records (No fake numbers)</p>
        </div>
      </div>

      {/* REVENUE SUMMARY METRICS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs space-y-2">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Gross Revenue</span>
          <p className="text-3xl font-black text-slate-900">₹{stats.totalRevenue.toLocaleString('en-IN')}</p>
          <p className="text-[11px] text-emerald-600 font-bold flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" /> 100% Calculated from DB
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs space-y-2">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Average Order Value (AOV)</span>
          <p className="text-3xl font-black text-slate-900">₹{stats.averageOrderValue}</p>
          <p className="text-[11px] text-slate-500 font-medium">Per completed order</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs space-y-2">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Fulfillment Rate</span>
          <p className="text-3xl font-black text-slate-900">
            {stats.totalOrders > 0 ? Math.round((stats.completedOrders / stats.totalOrders) * 100) : 0}%
          </p>
          <p className="text-[11px] text-slate-500 font-medium">{stats.completedOrders} of {stats.totalOrders} fulfilled</p>
        </div>
      </div>

      {/* STATIC RESTRAINED CATEGORY SALES BAR GRAPH */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-2xs space-y-6">
        <div>
          <h2 className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-slate-600" />
            Category Revenue Breakdown (Static Restrained Visuals)
          </h2>
          <p className="text-xs text-slate-500">Revenue generated per product category</p>
        </div>

        {categoryArray.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400">No category sales data available yet.</div>
        ) : (
          <div className="space-y-4">
            {categoryArray.map((cat, idx) => {
              const percentage = Math.round((cat.amount / maxCategoryAmount) * 100);
              return (
                <div key={idx} className="space-y-1 text-xs">
                  <div className="flex justify-between font-bold text-slate-800">
                    <span>{cat.category}</span>
                    <span className="font-mono">₹{cat.amount.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden border border-slate-200">
                    <div
                      className="bg-slate-900 h-full rounded-full transition-all duration-300"
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
