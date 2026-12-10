import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { DB } from '../services/db';
import { Category } from '../types';
import { ArrowRight, Layers, ArrowLeft } from 'lucide-react';

export const Categories: React.FC = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const cats = await DB.getCategories();
        setCategories(cats);
      } catch (err) {
        console.error('Categories load error:', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const namkeenCats = categories.filter(c => c.type === 'Namkeen');
  const bakeryCats = categories.filter(c => c.type === 'Bakery');

  return (
    <div className="min-h-screen bg-[#FAF9F6] py-4 sm:py-8 px-3 sm:px-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-4 sm:space-y-6">
        {/* Back Button -> Always Back to Home */}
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
        <div className="bg-white border border-stone-200 rounded-lg p-4 sm:p-8 text-center space-y-2 shadow-2xs">
          <div className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-amber-50 border border-amber-200 text-[#8C3B1B] text-[10px] sm:text-xs font-bold rounded">
            <Layers className="w-3.5 h-3.5" />
            OUR SPECIALTY DEPARTMENTS
          </div>
          <h1 className="text-xl sm:text-3xl font-extrabold text-stone-900">
            Vijayrath Product Categories
          </h1>
          <p className="text-xs sm:text-sm text-stone-600 max-w-xl mx-auto">
            Browse through our authentic Namkeen and premium Bakery collections.
          </p>
        </div>

        {/* NAMKEEN SECTION */}
        <div className="space-y-3">
          <div className="border-b border-stone-200 pb-2">
            <h2 className="text-base sm:text-xl font-bold text-stone-900">Indian Namkeen Collections</h2>
            <p className="text-xs text-stone-500">Spicy, crispy, and savory snacks prepared fresh daily</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-6">
            {namkeenCats.map((cat) => (
              <div key={cat.id} className="bg-white border border-stone-200 rounded-lg overflow-hidden flex flex-col justify-between shadow-2xs">
                <div className="aspect-video bg-stone-50 overflow-hidden relative">
                  <img src={cat.image_url} alt={cat.name} className="w-full h-full object-cover" />
                  <span className="absolute top-1.5 left-1.5 bg-[#8C3B1B] text-white text-[9px] sm:text-[10px] font-bold px-1.5 py-0.5 rounded">
                    NAMKEEN
                  </span>
                </div>
                <div className="p-3 sm:p-5 space-y-1">
                  <h3 className="font-bold text-stone-900 text-xs sm:text-lg">{cat.name}</h3>
                  <p className="text-[11px] sm:text-xs text-stone-500 line-clamp-2 leading-relaxed">{cat.description}</p>
                </div>
                <div className="p-2.5 sm:p-4 border-t border-stone-100 bg-stone-50">
                  <Link
                    to={`/products?category=${encodeURIComponent(cat.name)}`}
                    className="vr-btn-primary w-full text-[11px] sm:text-xs py-1.5"
                  >
                    View Products
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* BAKERY SECTION */}
        <div className="space-y-3 pt-4">
          <div className="border-b border-stone-200 pb-2">
            <h2 className="text-base sm:text-xl font-bold text-stone-900">Bakery Specialties</h2>
            <p className="text-xs text-stone-500">Butter cookies, sponge cakes, khari, and tea-time snacks</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-6">
            {bakeryCats.map((cat) => (
              <div key={cat.id} className="bg-white border border-stone-200 rounded-lg overflow-hidden flex flex-col justify-between shadow-2xs">
                <div className="aspect-video bg-stone-50 overflow-hidden relative">
                  <img src={cat.image_url} alt={cat.name} className="w-full h-full object-cover" />
                  <span className="absolute top-1.5 left-1.5 bg-stone-900 text-white text-[9px] sm:text-[10px] font-bold px-1.5 py-0.5 rounded">
                    BAKERY
                  </span>
                </div>
                <div className="p-3 sm:p-5 space-y-1">
                  <h3 className="font-bold text-stone-900 text-xs sm:text-lg">{cat.name}</h3>
                  <p className="text-[11px] sm:text-xs text-stone-500 line-clamp-2 leading-relaxed">{cat.description}</p>
                </div>
                <div className="p-2.5 sm:p-4 border-t border-stone-100 bg-stone-50">
                  <Link
                    to={`/products?category=${encodeURIComponent(cat.name)}`}
                    className="vr-btn-secondary w-full text-[11px] sm:text-xs py-1.5"
                  >
                    View Products
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
