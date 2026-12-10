import React from 'react';
import { Link } from 'react-router-dom';
import { Award, ShieldCheck, Heart, Sparkles, CheckCircle, ArrowLeft } from 'lucide-react';

export const AboutUs: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#FAF9F6] text-stone-800 py-4 sm:py-8 px-3 sm:px-8">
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
        {/* Header Title */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 border border-amber-200 text-[#8C3B1B] text-xs font-bold rounded">
            <Award className="w-4 h-4" />
            SINCE 1996
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-stone-900">
            About VIJAYRATH PREMIUM DELIGHT
          </h1>
          <p className="text-sm text-stone-600 max-w-2xl mx-auto">
            Traditional Indian Namkeen & Bakery craftsmanship perfected over three decades.
          </p>
        </div>

        {/* Official Brand Logo Showcase */}
        <div className="bg-white border border-stone-200 rounded-lg p-8 text-center shadow-xs space-y-4">
          <img
            src="/official-logo.png"
            alt="VIJAYRATH PREMIUM DELIGHTS OFFICIAL LOGO"
            className="h-36 sm:h-48 w-auto mx-auto object-contain drop-shadow-md rounded-lg"
          />
          <h2 className="text-xl font-bold text-stone-900">Namkeen & Bakery Excellence</h2>
          <p className="text-xs text-stone-500 max-w-xl mx-auto">
            Official Brand Portal: <a href="https://vijayrathfood.com/" target="_blank" rel="noreferrer" className="text-[#8C3B1B] font-semibold underline">https://vijayrathfood.com/</a>
          </p>
        </div>

        {/* Heritage Story */}
        <div className="bg-white border border-stone-200 rounded-lg p-6 sm:p-8 space-y-4">
          <h2 className="text-xl font-bold text-stone-900 border-b border-stone-200 pb-3 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#8C3B1B]" />
            Our Heritage & Tradition
          </h2>
          <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
            Founded in 1996, <strong>VIJAYRATH PREMIUM DELIGHT</strong> began with a simple mission: to preserve authentic Indian flavors and deliver pure, unadulterated Namkeen and Bakery delights to households across India.
          </p>
          <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
            What started as a boutique confectionery shop has grown into a trusted national brand renowned for iconic Ratlami Sev, Bikaneri Bhujia, Navratan mixtures, pure butter almond cookies, and moist dry fruit sponge cakes. Every batch is slow-prepared using heirloom spice recipes, pure gram flour, and top-tier ingredients.
          </p>
        </div>

        {/* Quality Commitments */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="bg-white border border-stone-200 p-6 rounded-lg space-y-2">
            <ShieldCheck className="w-8 h-8 text-[#8C3B1B]" />
            <h3 className="font-bold text-stone-900 text-sm">Purity Guaranteed</h3>
            <p className="text-xs text-stone-500">We strictly prohibit synthetic dyes, artificial flavors, and harmful chemicals. 100% vegetarian.</p>
          </div>

          <div className="bg-white border border-stone-200 p-6 rounded-lg space-y-2">
            <Heart className="w-8 h-8 text-[#8C3B1B]" />
            <h3 className="font-bold text-stone-900 text-sm">Artisanal Passion</h3>
            <p className="text-xs text-stone-500">Handcrafted by seasoned masters who understand the perfect balance of crunch, spice, and aroma.</p>
          </div>

          <div className="bg-white border border-stone-200 p-6 rounded-lg space-y-2">
            <Award className="w-8 h-8 text-[#8C3B1B]" />
            <h3 className="font-bold text-stone-900 text-sm">Hygienic Sealed Pack</h3>
            <p className="text-xs text-stone-500">Packed in nitrogen-flushed food-grade multi-layer pouches to maintain farm-fresh crispness.</p>
          </div>
        </div>

        {/* CTA */}
        <div className="bg-[#FAF7F2] border border-amber-200 p-8 rounded-lg text-center space-y-4">
          <h2 className="text-xl font-bold text-stone-900">Taste The Authentic Legacy</h2>
          <p className="text-xs text-stone-600 max-w-lg mx-auto">
            Experience the rich heritage of Vijayrath Delight today. Browse our full online catalog and order fresh Namkeen & Bakery directly to your doorstep.
          </p>
          <Link to="/products" className="vr-btn-primary">
            Explore All Products
          </Link>
        </div>
      </div>
    </div>
  );
};
