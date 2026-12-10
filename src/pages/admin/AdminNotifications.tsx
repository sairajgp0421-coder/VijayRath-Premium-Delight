import React, { useState, useEffect } from 'react';
import { DB } from '../../services/db';
import { NotificationItem } from '../../types';
import { MessageSquare, ShoppingCart, Warehouse, Star } from 'lucide-react';

export const AdminNotifications: React.FC = () => {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const data = await DB.getNotifications('ADMIN');
      setNotifications(data);
      setLoading(false);
    }
    load();
  }, []);

  const handleMarkRead = async (id: string) => {
    await DB.markNotificationRead(id);
    const updated = notifications.map(n => n.id === id ? { ...n, is_read: true } : n);
    setNotifications(updated);
  };

  if (loading) return <div className="p-8 text-center text-xs font-mono text-slate-400">Loading Notifications...</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Notification Center</h1>
          <p className="text-xs text-slate-500">Static system notifications for orders, low stock, reviews & support</p>
        </div>
      </div>

      <div className="space-y-3">
        {notifications.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-slate-400 text-xs">
            No system notifications recorded yet.
          </div>
        ) : (
          notifications.map((n) => (
            <div
              key={n.id}
              className={`border rounded-xl p-4 shadow-2xs flex items-center justify-between gap-4 transition ${
                n.is_read ? 'bg-white border-slate-200' : 'bg-slate-50 border-slate-300'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center border shrink-0 ${
                  n.type === 'ORDER' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                  n.type === 'INVENTORY' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                  n.type === 'REVIEW' ? 'bg-purple-50 text-purple-700 border-purple-200' :
                  'bg-emerald-50 text-emerald-700 border-emerald-200'
                }`}>
                  {n.type === 'ORDER' && <ShoppingCart className="w-4 h-4" />}
                  {n.type === 'INVENTORY' && <Warehouse className="w-4 h-4" />}
                  {n.type === 'REVIEW' && <Star className="w-4 h-4" />}
                  {n.type === 'SUPPORT' && <MessageSquare className="w-4 h-4" />}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-extrabold text-slate-900 text-xs">{n.title}</h3>
                    {!n.is_read && (
                      <span className="bg-slate-900 text-white font-bold text-[9px] px-1.5 py-0.2 rounded-full">
                        NEW
                      </span>
                    )}
                  </div>
                  <p className="text-slate-600 text-xs pt-0.5">{n.message}</p>
                  <span className="text-[10px] font-mono text-slate-400 block pt-1">
                    {new Date(n.created_at).toLocaleString()}
                  </span>
                </div>
              </div>

              {!n.is_read && (
                <button
                  type="button"
                  onClick={() => handleMarkRead(n.id)}
                  className="text-xs font-bold text-slate-600 hover:text-slate-900 bg-white border border-slate-200 px-3 py-1.5 rounded-lg shrink-0"
                >
                  Mark Read
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
