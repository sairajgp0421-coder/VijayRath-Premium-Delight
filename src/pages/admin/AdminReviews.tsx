import React, { useState, useEffect } from 'react';
import { DB } from '../../services/db';
import { ProductReview } from '../../types';
import { Star, CheckCircle2, XCircle, EyeOff, ShieldCheck, Filter } from 'lucide-react';

export const AdminReviews: React.FC = () => {
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  useEffect(() => {
    async function load() {
      const data = await DB.getReviews();
      setReviews(data);
      setLoading(false);
    }
    load();
  }, []);

  const refreshReviews = async () => {
    const data = await DB.getReviews();
    setReviews(data);
  };

  const handleModerate = async (id: string, status: ProductReview['status']) => {
    await DB.moderateReview(id, status, 'Store Admin');
    await refreshReviews();
  };

  const filtered = reviews.filter(r => statusFilter === 'ALL' || r.status === statusFilter);

  if (loading) return <div className="p-8 text-center text-xs font-mono text-slate-400">Loading Customer Reviews...</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Review Moderation Center</h1>
          <p className="text-xs text-slate-500">Approve, reject, or hide verified customer product reviews</p>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs flex items-center gap-3 text-xs">
        <Filter className="w-4 h-4 text-slate-400" />
        <span className="font-bold text-slate-500">Filter Status:</span>
        {['ALL', 'PENDING', 'APPROVED', 'REJECTED', 'HIDDEN'].map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              statusFilter === st ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-slate-400 text-xs">
            No customer reviews found matching filter.
          </div>
        ) : (
          filtered.map((r) => (
            <div key={r.id} className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-900 text-xs">{r.customer_name}</span>
                  <span className="bg-emerald-50 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded border border-emerald-200">
                    Verified Buyer
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                    r.status === 'APPROVED' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                    r.status === 'REJECTED' ? 'bg-rose-50 text-rose-700 border-rose-200' :
                    r.status === 'HIDDEN' ? 'bg-slate-100 text-slate-600 border-slate-200' :
                    'bg-amber-50 text-amber-700 border-amber-200'
                  }`}>
                    {r.status}
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">
                    {new Date(r.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-1 text-amber-500">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className={`w-3.5 h-3.5 ${i < r.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`} />
                  ))}
                </div>
                <p className="text-slate-800 text-xs">{r.review_text}</p>
              </div>

              {/* Action Moderation Buttons */}
              <div className="flex items-center gap-2 pt-2 border-t border-slate-100 text-xs">
                {r.status !== 'APPROVED' && (
                  <button
                    type="button"
                    onClick={() => handleModerate(r.id, 'APPROVED')}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-1 rounded text-xs flex items-center gap-1"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                  </button>
                )}
                {r.status !== 'REJECTED' && (
                  <button
                    type="button"
                    onClick={() => handleModerate(r.id, 'REJECTED')}
                    className="bg-rose-600 hover:bg-rose-700 text-white font-bold px-3 py-1 rounded text-xs flex items-center gap-1"
                  >
                    <XCircle className="w-3.5 h-3.5" /> Reject
                  </button>
                )}
                {r.status !== 'HIDDEN' && (
                  <button
                    type="button"
                    onClick={() => handleModerate(r.id, 'HIDDEN')}
                    className="bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold px-3 py-1 rounded text-xs flex items-center gap-1"
                  >
                    <EyeOff className="w-3.5 h-3.5" /> Hide
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
