import React, { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { ProfileDropdown } from './ProfileDropdown';
import { LocationSelector } from './LocationSelector';
import { DB } from '../services/db';
import { Product, ProductVariant } from '../types';
import { ShoppingCart, Search, Phone, Clock, ArrowRight, Flame, Sparkles, Plus, Check, Menu, X } from 'lucide-react';

export const Header: React.FC = () => {
  const { cartCount, addToCart } = useCart();
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileSearchQuery, setMobileSearchQuery] = useState('');
  const [productsList, setProductsList] = useState<Product[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [addedItemMap, setAddedItemMap] = useState<Record<string, boolean>>({});
  const [showHeader, setShowHeader] = useState(true);
  const lastScrollYRef = useRef(0);
  const searchRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const popularTags = ['Ratlami Sev', 'Bikaneri Bhujia', 'Almond Cookie', 'Khari', 'Chavanu', 'Bakery'];

  // Smart Scroll Behavior (Zomato Style)
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY < 30) {
        setShowHeader(true);
      } else if (currentScrollY > lastScrollYRef.current && currentScrollY > 70) {
        setShowHeader(false);
        setMobileMenuOpen(false);
      } else if (currentScrollY < lastScrollYRef.current) {
        setShowHeader(true);
      }
      lastScrollYRef.current = currentScrollY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    async function loadProducts() {
      try {
        const data = await DB.getProducts();
        setProductsList(data.filter(p => p.is_available !== false && !p.is_deleted));
      } catch (err) {
        console.error('Search products load error:', err);
      }
    }
    loadProducts();
  }, []);

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = (e: React.FormEvent, term?: string) => {
    if (e) e.preventDefault();
    const queryToUse = term !== undefined ? term : searchQuery;
    if (queryToUse.trim()) {
      navigate(`/products?search=${encodeURIComponent(queryToUse.trim())}`);
      setSearchQuery('');
      setShowSuggestions(false);
    }
  };

  const handleQuickAdd = (e: React.MouseEvent, product: Product) => {
    e.preventDefault();
    e.stopPropagation();
    const defaultVariant: ProductVariant =
      product.variants && product.variants.length > 0
        ? product.variants[0]
        : {
            id: `v-default-${product.id}`,
            product_id: product.id,
            weight_label: '500g',
            price: product.price,
            discount_price: product.discount_price,
            stock: product.stock_quantity
          };
    const availableStock = defaultVariant.stock ?? product.stock_quantity ?? 0;
    if (availableStock <= 0) return;

    addToCart(product, defaultVariant, 1);
    setAddedItemMap(prev => ({ ...prev, [product.id]: true }));
    setTimeout(() => {
      setAddedItemMap(prev => ({ ...prev, [product.id]: false }));
    }, 1500);
  };

  // Recommendations logic: matching products or top popular bestsellers
  const suggestions = searchQuery.trim().length >= 1
    ? productsList.filter(p =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.category_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description.toLowerCase().includes(searchQuery.toLowerCase())
      ).slice(0, 5)
    : productsList.filter(p => p.is_featured).slice(0, 4);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-xs sm:text-sm font-semibold tracking-wide py-1.5 ${
      isActive ? 'text-[#8C3B1B] border-b-2 border-[#8C3B1B]' : 'text-stone-700 hover:text-[#8C3B1B]'
    }`;

  const renderSuggestionsDropdown = () => (
    <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-stone-200 rounded-xl shadow-2xl z-50 overflow-hidden divide-y divide-stone-100 text-left font-sans">
      {/* POPULAR SEARCH TAGS */}
      <div className="p-2.5 bg-stone-50/90">
        <p className="text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1.5 flex items-center gap-1">
          <Flame className="w-3 h-3 text-amber-600" />
          Popular Searches
        </p>
        <div className="flex items-center gap-1.5 flex-wrap">
          {popularTags.map(tag => (
            <button
              key={tag}
              type="button"
              onClick={() => {
                setSearchQuery(tag);
                handleSearch(null as any, tag);
              }}
              className="text-[10px] font-semibold bg-white border border-stone-200 hover:border-[#8C3B1B] hover:text-[#8C3B1B] text-stone-700 px-2 py-0.5 rounded-full transition shadow-2xs"
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      {/* RECOMMENDED PRODUCTS LIST */}
      <div>
        <div className="px-3 py-1.5 bg-amber-50/70 text-[10px] font-bold text-[#8C3B1B] uppercase tracking-wider flex items-center justify-between">
          <span className="flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-[#8C3B1B]" />
            {searchQuery.trim().length >= 1 ? `Matching Recommendations (${suggestions.length})` : '⭐ Trending Bestseller Recommendations'}
          </span>
        </div>

        {suggestions.length === 0 ? (
          <div className="p-4 text-center text-xs text-stone-400">
            No matching products found for "{searchQuery}".
          </div>
        ) : (
          suggestions.map((item) => {
            const firstStock = item.variants?.[0]?.stock ?? item.stock_quantity ?? 0;
            const isOutOfStock = firstStock <= 0;
            return (
            <div
              key={item.id}
              className="flex items-center justify-between p-2 sm:p-2.5 hover:bg-amber-50/30 transition border-b border-stone-50 last:border-0"
            >
              <Link
                to={`/products/${item.slug}`}
                onClick={() => {
                  setShowSuggestions(false);
                  setSearchQuery('');
                }}
                className="flex items-center gap-2.5 flex-1 min-w-0"
              >
                <img
                  src={item.image_url}
                  alt={item.name}
                  loading="lazy"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = '/images/products/ratlami_sev.jpg';
                  }}
                  className="w-10 h-10 object-cover rounded-md bg-stone-100 shrink-0 border border-stone-200 shadow-2xs"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-stone-900 truncate group-hover:text-[#8C3B1B]">
                    {item.name}
                  </p>
                  <div className="flex items-center gap-1.5 text-[10px]">
                    <span className="text-stone-500">{item.category_name}</span>
                    <span className="text-stone-300">•</span>
                    <span className="font-extrabold text-[#8C3B1B]">
                      ₹{item.discount_price || item.price}
                    </span>
                  </div>
                </div>
              </Link>

              <button
                type="button"
                disabled={isOutOfStock}
                onClick={(e) => handleQuickAdd(e, item)}
                className={`ml-2 px-2 py-1 text-[10px] font-bold rounded transition shrink-0 flex items-center gap-0.5 ${
                  isOutOfStock
                    ? 'bg-stone-200 text-stone-500 cursor-not-allowed'
                    : addedItemMap[item.id]
                    ? 'bg-green-700 text-white'
                    : 'bg-[#8C3B1B] hover:bg-[#6D2E15] text-white shadow-2xs'
                }`}
              >
                {isOutOfStock ? (
                  <span>OUT</span>
                ) : addedItemMap[item.id] ? (
                  <>
                    <Check className="w-3 h-3" />
                    Added
                  </>
                ) : (
                  <>
                    <Plus className="w-3 h-3" />
                    ADD
                  </>
                )}
              </button>
            </div>
            );
          })
        )}
      </div>

      {searchQuery.trim().length >= 1 && (
        <button
          type="button"
          onClick={(e) => handleSearch(e)}
          className="w-full text-center py-2 bg-stone-50 hover:bg-stone-100 text-[11px] font-bold text-[#8C3B1B] flex items-center justify-center gap-1 transition"
        >
          View all results for "{searchQuery}"
          <ArrowRight className="w-3 h-3" />
        </button>
      )}
    </div>
  );

  return (
    <header className={`sticky top-0 z-40 bg-white border-b border-stone-200 shadow-2xs font-sans transition-transform duration-300 ease-in-out ${
      showHeader ? 'translate-y-0' : '-translate-y-full'
    }`}>
      {/* Top Utility Bar */}
      <div className="bg-[#FAF7F2] border-b border-stone-200 text-stone-600 text-[10px] sm:text-xs py-1 px-3 sm:px-8">
        <div className="max-w-7xl mx-auto flex justify-between items-center gap-2">
          <div className="flex items-center gap-3">
            <a href="tel:+916355141378" className="flex items-center gap-1 font-semibold hover:text-[#8C3B1B] transition">
              <Phone className="w-3 h-3 text-[#8C3B1B]" />
              +91 63551 41378
            </a>
            <span className="hidden md:flex items-center gap-1">
              <Clock className="w-3 h-3 text-[#8C3B1B]" />
              Mon - Sun: 9 AM - 10 PM
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden sm:inline text-stone-500 font-medium">Authentic Since 1996</span>
            <Link to="/customer-care" className="hover:underline text-[#8C3B1B] font-bold">
              Customer Support
            </Link>
          </div>
        </div>
      </div>

      {/* Main Header Container */}
      <div className="max-w-7xl mx-auto px-3 sm:px-8 py-2 sm:py-3 flex items-center justify-between gap-2 sm:gap-4">
        {/* LOGO AREA & LOCATION SELECTOR */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink min-w-0">
          <Link to="/" className="flex items-center shrink-0 py-0.5">
            <img
              src="/logo-transparent.png"
              alt="VIJAYRATH PREMIUM DELIGHTS"
              className="h-10 sm:h-14 w-auto object-contain"
            />
          </Link>

          {/* DELIVERY LOCATION SELECTOR (Right next to Logo) */}
          <LocationSelector />
        </div>

        {/* LIVE SEARCH BAR (Desktop) */}
        <div ref={searchRef} className="hidden md:flex flex-1 max-w-md mx-4 relative">
          <form onSubmit={handleSearch} className="w-full relative">
            <input
              type="text"
              placeholder="Search Ratlami Sev, Bikaneri Bhujia, Almond Cookies..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowSuggestions(true);
              }}
              onFocus={() => setShowSuggestions(true)}
              className="w-full pl-3 pr-8 py-1.5 text-xs border border-stone-300 rounded-md focus:outline-none focus:border-[#8C3B1B] bg-stone-50 text-stone-900 placeholder-stone-400"
            />
            <button
              type="submit"
              className="absolute right-0 top-0 bottom-0 px-2.5 flex items-center justify-center text-stone-500 hover:text-[#8C3B1B]"
              aria-label="Search Products"
            >
              <Search className="w-3.5 h-3.5" />
            </button>
          </form>

          {/* LIVE RECOMMENDATIONS DROPDOWN (Desktop) */}
          {showSuggestions && renderSuggestionsDropdown()}
        </div>

        {/* DESKTOP MAIN NAVIGATION */}
        <nav className="hidden lg:flex items-center gap-5">
          <NavLink to="/" className={navLinkClass}>Home</NavLink>
          <NavLink to="/about" className={navLinkClass}>About Us</NavLink>
          <NavLink to="/products" className={navLinkClass}>Products</NavLink>
          <NavLink to="/categories" className={navLinkClass}>Categories</NavLink>
          <NavLink to="/faq" className={navLinkClass}>FAQ</NavLink>
          <NavLink to="/customer-care" className={navLinkClass}>Customer Care</NavLink>
        </nav>

        {/* RIGHT ACTION BUTTONS */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* CART ICON */}
          <Link
            to="/cart"
            className="relative p-1.5 sm:p-2 text-stone-700 hover:text-[#8C3B1B] border border-stone-200 rounded-full hover:bg-stone-50"
            title="Shopping Cart"
            aria-label="Shopping Cart"
          >
            <ShoppingCart className="w-4 h-4 sm:w-5 sm:h-5" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-[#8C3B1B] text-white text-[9px] sm:text-[11px] font-extrabold w-4 h-4 sm:w-5 sm:h-5 rounded-full flex items-center justify-center border-2 border-white">
                {cartCount}
              </span>
            )}
          </Link>

          {/* PROFILE ICON DROPDOWN */}
          <ProfileDropdown />

          {/* MOBILE MENU TOGGLE */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(prev => !prev)}
            className="lg:hidden p-1.5 sm:p-2 text-stone-700 hover:text-[#8C3B1B] border border-stone-200 rounded-full hover:bg-stone-50"
            aria-label={mobileMenuOpen ? 'Close Navigation Menu' : 'Open Navigation Menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-4 h-4 sm:w-5 sm:h-5" /> : <Menu className="w-4 h-4 sm:w-5 sm:h-5" />}
          </button>
        </div>
      </div>

      {/* MOBILE NAVIGATION & SEARCH DRAWER */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-stone-200 bg-white px-4 py-3 space-y-3 shadow-md">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (mobileSearchQuery.trim()) {
                navigate(`/products?search=${encodeURIComponent(mobileSearchQuery.trim())}`);
                setMobileSearchQuery('');
                setMobileMenuOpen(false);
              }
            }}
            className="md:hidden relative"
          >
            <input
              type="text"
              placeholder="Search Namkeen, Cookies, Cakes..."
              value={mobileSearchQuery}
              onChange={(e) => setMobileSearchQuery(e.target.value)}
              className="w-full pl-3 pr-9 py-2 text-xs border border-stone-300 rounded-md focus:outline-none focus:border-[#8C3B1B] bg-stone-50 text-stone-900"
            />
            <button
              type="submit"
              className="absolute right-0 top-0 bottom-0 px-3 flex items-center justify-center text-stone-500 hover:text-[#8C3B1B]"
              aria-label="Search Products"
            >
              <Search className="w-4 h-4" />
            </button>
          </form>

          <nav className="grid grid-cols-2 gap-1.5 text-xs font-semibold">
            <Link to="/" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-md hover:bg-amber-50 text-stone-800 hover:text-[#8C3B1B]">Home</Link>
            <Link to="/products" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-md hover:bg-amber-50 text-stone-800 hover:text-[#8C3B1B]">Products</Link>
            <Link to="/categories" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-md hover:bg-amber-50 text-stone-800 hover:text-[#8C3B1B]">Categories</Link>
            <Link to="/about" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-md hover:bg-amber-50 text-stone-800 hover:text-[#8C3B1B]">About Us</Link>
            <Link to="/faq" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-md hover:bg-amber-50 text-stone-800 hover:text-[#8C3B1B]">FAQ</Link>
            <Link to="/customer-care" onClick={() => setMobileMenuOpen(false)} className="px-3 py-2 rounded-md hover:bg-amber-50 text-stone-800 hover:text-[#8C3B1B]">Customer Care</Link>
          </nav>
        </div>
      )}
    </header>
  );
};
