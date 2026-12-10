import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { DB } from '../services/db';
import { FAQItem } from '../types';
import { HelpCircle, ChevronDown, ChevronUp, ArrowLeft } from 'lucide-react';

export const FAQ: React.FC = () => {
  const [faqs, setFaqs] = useState<FAQItem[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>('ALL');
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const data = await DB.getFAQs();
        setFaqs(data);
        if (data.length > 0) {
          setOpenIds({ [data[0].id]: true });
        }
      } catch (err) {
        console.error('FAQ load error:', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const categories = ['ALL', ...Array.from(new Set(faqs.map(f => f.category)))];

  const filteredFaqs = faqs.filter(f => activeCategory === 'ALL' || f.category === activeCategory);

  const toggleAccordion = (id: string) => {
    setOpenIds(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] py-4 sm:py-8 px-3 sm:px-8">
      <div className="max-w-4xl mx-auto space-y-4 sm:space-y-6">
        {/* Back Button */}
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-1 text-xs font-bold text-[#8C3B1B] hover:underline bg-stone-100/80 px-2.5 py-1 rounded border border-stone-200"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Home
          </Link>
        </div>

        {/* Header */}
        <div className="bg-white border border-stone-200 rounded-lg p-6 sm:p-8 text-center space-y-2">
          <div className="w-12 h-12 rounded-full bg-amber-100 text-[#8C3B1B] mx-auto flex items-center justify-center">
            <HelpCircle className="w-6 h-6" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900">
            Frequently Asked Questions
          </h1>
          <p className="text-xs sm:text-sm text-stone-600 max-w-xl mx-auto">
            Find answers to commonly asked questions regarding our Namkeen, Bakery products, shelf life, shipping, and order processing.
          </p>
        </div>

        {/* Category Tabs */}
        <div className="flex items-center justify-center gap-2 flex-wrap">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 text-xs font-bold rounded-md border ${
                activeCategory === cat
                  ? 'bg-[#8C3B1B] text-white border-[#8C3B1B]'
                  : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* FAQ Accordion List */}
        {loading ? (
          <div className="bg-white border border-stone-200 rounded-lg p-12 text-center text-stone-500 text-sm">
            Loading FAQs...
          </div>
        ) : (
          <div className="space-y-4">
            {filteredFaqs.map((faq) => {
              const isOpen = !!openIds[faq.id];
              return (
                <div key={faq.id} className="bg-white border border-stone-200 rounded-lg overflow-hidden">
                  <button
                    type="button"
                    onClick={() => toggleAccordion(faq.id)}
                    className="w-full p-4 text-left font-bold text-stone-900 text-sm sm:text-base flex items-center justify-between gap-4 hover:bg-stone-50"
                  >
                    <span className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-[#8C3B1B]" />
                      {faq.question}
                    </span>
                    {isOpen ? (
                      <ChevronUp className="w-5 h-5 text-[#8C3B1B] shrink-0" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-stone-400 shrink-0" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 pt-1 border-t border-stone-100 text-xs sm:text-sm text-stone-600 leading-relaxed bg-stone-50/50">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
