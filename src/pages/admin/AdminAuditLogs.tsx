import React, { useState, useEffect } from 'react';
import { DB } from '../../services/db';
import { AuditLogEntry } from '../../types';
import { ShieldCheck, Search, Lock } from 'lucide-react';

export const AdminAuditLogs: React.FC = () => {
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    async function load() {
      const data = await DB.getAuditLogs();
      setLogs(data);
      setLoading(false);
    }
    load();
  }, []);

  const filtered = logs.filter(l =>
    l.user_name.toLowerCase().includes(search.toLowerCase()) ||
    l.action.toLowerCase().includes(search.toLowerCase()) ||
    l.target_entity.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <div className="p-8 text-center text-xs font-mono text-slate-400">Loading Security Audit Trail...</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Security Audit Log</h1>
          <p className="text-xs text-slate-500">Immutable record of administrative operations, price edits, order changes, and system settings</p>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs flex items-center justify-between gap-4">
        <div className="relative w-full max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search audit logs by Admin User, Action or Target Entity..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full text-xs pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-hidden"
          />
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px] tracking-wider">
                <th className="p-4">Admin User</th>
                <th className="p-4">Action</th>
                <th className="p-4">Target Entity</th>
                <th className="p-4">Target ID</th>
                <th className="p-4 text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filtered.map((l) => (
                <tr key={l.id} className="hover:bg-slate-50">
                  <td className="p-4 font-bold text-slate-900">{l.user_name}</td>
                  <td className="p-4">
                    <span className="font-mono text-[11px] font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                      {l.action}
                    </span>
                  </td>
                  <td className="p-4 font-semibold text-slate-700">{l.target_entity}</td>
                  <td className="p-4 font-mono text-[11px] text-slate-400">{l.target_id || 'N/A'}</td>
                  <td className="p-4 text-right font-mono text-[11px] text-slate-500">
                    {new Date(l.timestamp).toLocaleString()}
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
