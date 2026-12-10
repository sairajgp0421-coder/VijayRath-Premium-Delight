import React, { useEffect, useState } from 'react';
import { DB } from '../../services/db';
import { SupportTicket, SupportStatus } from '../../types';
import { MessageSquare, CheckCircle2, Clock } from 'lucide-react';

export const AdminSupport: React.FC = () => {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);

  const loadTickets = async () => {
    const data = await DB.getSupportTickets();
    setTickets(data);
    setLoading(false);
  };

  useEffect(() => {
    loadTickets();
  }, []);

  const handleStatusChange = async (id: string, newStatus: SupportStatus) => {
    await DB.updateSupportTicket(id, newStatus, undefined, 'Store Admin');
    await loadTickets();
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">Customer Support Requests</h1>
        <p className="text-xs text-slate-500">Respond to customer inquiries and update support resolution states</p>
      </div>

      {loading ? (
        <div className="text-slate-400 text-xs text-center py-8 font-mono">Loading support requests...</div>
      ) : (
        <div className="space-y-4">
          {tickets.map((t) => (
            <div key={t.id} className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3 text-xs">
                <div>
                  <h2 className="font-bold text-slate-900 text-sm">{t.subject}</h2>
                  <p className="text-slate-500">
                    From: <strong className="text-slate-800">{t.name}</strong> ({t.email}) • Phone: {t.phone || 'N/A'}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-slate-500 font-bold">Status:</span>
                  <select
                    value={t.status}
                    onChange={(e) => handleStatusChange(t.id, e.target.value as SupportStatus)}
                    className="text-xs font-bold px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-900"
                  >
                    <option value="PENDING">PENDING</option>
                    <option value="IN_PROGRESS">IN_PROGRESS</option>
                    <option value="RESOLVED">RESOLVED</option>
                  </select>
                </div>
              </div>

              <p className="text-xs text-slate-700 bg-slate-50 p-3 rounded-lg leading-relaxed border border-slate-200">
                "{t.message}"
              </p>

              <div className="text-[10px] text-slate-400 font-mono">
                Submitted on: {new Date(t.created_at).toLocaleString()}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
