import React, { useEffect, useState } from 'react';
import { DB } from '../../services/db';
import { FAQItem } from '../../types';
import { Plus, Edit2, X } from 'lucide-react';

export const AdminFAQs: React.FC = () => {
  const [faqs, setFaqs] = useState<FAQItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingFaq, setEditingFaq] = useState<Partial<FAQItem> | null>(null);

  const loadFaqs = async () => {
    const data = await DB.getFAQs();
    setFaqs(data);
    setLoading(false);
  };

  useEffect(() => {
    loadFaqs();
  }, []);

  const handleOpenAdd = () => {
    setEditingFaq({
      category: 'General',
      question: '',
      answer: '',
      is_active: true
    });
    setShowModal(true);
  };

  const handleOpenEdit = (faq: FAQItem) => {
    setEditingFaq({ ...faq });
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFaq || !editingFaq.question || !editingFaq.answer) return;

    await DB.saveFAQ(editingFaq, 'Store Admin');
    setShowModal(false);
    setEditingFaq(null);
    await loadFaqs();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">FAQ Content Management</h1>
          <p className="text-xs text-slate-500">Add, edit, or remove store help center questions and answers</p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold py-2.5 px-4 rounded-lg flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Add FAQ Item
        </button>
      </div>

      {loading ? (
        <div className="text-slate-400 text-xs text-center py-8 font-mono">Loading FAQs...</div>
      ) : (
        <div className="space-y-3">
          {faqs.map((faq) => (
            <div key={faq.id} className="bg-white border border-slate-200 rounded-xl p-4 space-y-2 shadow-2xs">
              <div className="flex items-center justify-between">
                <span className="bg-slate-100 font-bold text-slate-700 text-[10px] px-2 py-0.5 rounded border border-slate-200">
                  {faq.category}
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(faq)}
                    className="p-1 text-slate-400 hover:text-slate-900"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <h2 className="font-bold text-slate-900 text-sm">{faq.question}</h2>
              <p className="text-xs text-slate-600 leading-relaxed">{faq.answer}</p>
            </div>
          ))}
        </div>
      )}

      {/* Edit / Add Modal */}
      {showModal && editingFaq && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-black text-slate-900">
                {editingFaq.id ? 'Edit FAQ Item' : 'Add FAQ Item'}
              </h2>
              <button type="button" onClick={() => setShowModal(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>

            <form onSubmit={handleSave} className="space-y-3 text-xs">
              <div>
                <label className="text-slate-700 font-bold block mb-1">Category *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Products & Quality"
                  value={editingFaq.category || ''}
                  onChange={(e) => setEditingFaq({ ...editingFaq, category: e.target.value })}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                />
              </div>

              <div>
                <label className="text-slate-700 font-bold block mb-1">Question *</label>
                <input
                  type="text"
                  required
                  value={editingFaq.question || ''}
                  onChange={(e) => setEditingFaq({ ...editingFaq, question: e.target.value })}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                />
              </div>

              <div>
                <label className="text-slate-700 font-bold block mb-1">Answer *</label>
                <textarea
                  rows={3}
                  required
                  value={editingFaq.answer || ''}
                  onChange={(e) => setEditingFaq({ ...editingFaq, answer: e.target.value })}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                ></textarea>
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-3 py-1.5 border rounded-lg font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-slate-900 text-white rounded-lg font-bold"
                >
                  Save FAQ
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
