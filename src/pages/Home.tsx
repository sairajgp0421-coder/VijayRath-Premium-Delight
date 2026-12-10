import React, { useEffect, useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { DB } from '../services/db';
import { Product, Category, FAQItem, BusinessSettings, ProductVariant } from '../types';
import { useCart } from '../context/CartContext';
import { ProductCard } from '../components/ProductCard';
import { ShieldCheck, Award, Truck, Sparkles, ArrowRight, HelpCircle, PhoneCall, CheckCircle, Search, Flame, Plus, Check, Gift } from 'lucide-react';
import { CorporateBulkModal } from '../components/CorporateBulkModal';

export const Home: React.FC = () => {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [faqs, setFaqs] = useState<FAQItem[]>([]);
  const [settings, setSettings] = useState<BusinessSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
  const [homeSearchQuery, setHomeSearchQuery] = useState('');
  const [showHomeSuggestions, setShowHomeSuggestions] = useState(false);
  const [addedItemMap, setAddedItemMap] = useState<Record<string, boolean>>({});
  const homeSearchRef = useRef<HTMLDivElement>(null);

  const popularTags = ['Ratlami Sev', 'Bikaneri Bhujia', 'Almond Cookie', 'Khari', 'Chavanu', 'Bakery'];

  useEffect(() => {
    async function loadData() {
      try {
        const [prods, cats, faqData, bizSettings] = await Promise.all([
          DB.getProducts(),
          DB.getCategories(),
          DB.getFAQs(),
          DB.getBusinessSettings()
        ]);
        setProducts(prods.filter(p => p.is_available !== false && !p.is_deleted));
        setCategories(cats.filter(c => c.is_active !== false && !c.is_deleted));
        setFaqs(faqData.filter(f => f.is_active !== false).slice(0, 4));
        setSettings(bizSettings);
      } catch (err) {
        console.error('Home page data load error:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (homeSearchRef.current && !homeSearchRef.current.contains(e.target as Node)) {
        setShowHomeSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleHomeSearch = (e: React.FormEvent, term?: string) => {
    if (e) e.preventDefault();
    const queryToUse = term !== undefined ? term : homeSearchQuery;
    if (queryToUse.trim()) {
      navigate(`/products?search=${encodeURIComponent(queryToUse.trim())}`);
      setShowHomeSuggestions(false);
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

  const hasComboCategory = categories.some(
    c => c.name.toLowerCase() === 'festive combos & hampers'
  );
  const comboPacksUrl = hasComboCategory
    ? '/products?category=Festive%20Combos%20%26%20Hampers'
    : '/products';

  const searchRecommendations = homeSearchQuery.trim().length >= 1
    ? products.filter(p =>
        p.name.toLowerCase().includes(homeSearchQuery.toLowerCase()) ||
        p.category_name?.toLowerCase().includes(homeSearchQuery.toLowerCase()) ||
        p.description.toLowerCase().includes(homeSearchQuery.toLowerCase())
      ).slice(0, 5)
    : products.filter(p => p.is_featured).slice(0, 4);

  const featuredProducts = products.filter(p => p.is_featured);

  const namkeenProducts = products.filter(p => {
    const matched = categories.find(c => c.id === p.category_id || c.name === p.category_name);
    if (matched) return matched.type === 'Namkeen';
    return p.category_name?.match(/sev|bhujia|mixture|gathiya|farsan|namkeen/i);
  });

  const bakeryProducts = products.filter(p => {
    const matched = categories.find(c => c.id === p.category_id || c.name === p.category_name);
    if (matched) return matched.type === 'Bakery';
    return p.category_name?.match(/cookie|cake|snack|biscuit|puff|khari|bakery/i);
  });

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-stone-800 font-sans">
      {/* 1. BRAND INTRODUCTION */}
      <section className="bg-white border-b border-stone-200 py-6 sm:py-10 px-3 sm:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-7 space-y-3">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-amber-50 border border-amber-200 text-[#8C3B1B] text-[10px] sm:text-xs font-bold rounded">
              <Award className="w-3.5 h-3.5" />
              ESTABLISHED IN 1996 • 30+ YEARS HERITAGE
            </div>
            <h1 className="text-xl sm:text-3xl lg:text-4xl font-extrabold text-stone-900 tracking-tight leading-tight">
              VIJAYRATH PREMIUM DELIGHT <br />
              <span className="text-[#8C3B1B] font-bold">Namkeen &amp; Bakery</span>
            </h1>
            <p className="text-stone-600 text-xs sm:text-sm leading-relaxed max-w-2xl">
              Authentic Indian Namkeen and traditional Bakery creations. Spicy Ratlami Sev, Bikaneri Bhujia, handcrafted butter almond cookies, and rich fruit cakes made with pure ingredients.
            </p>
            <div className="flex items-center gap-2 pt-1 flex-wrap">
              <Link to="/products" className="vr-btn-primary text-xs py-2 px-3">
                Explore Catalog
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link to="/about" className="vr-btn-secondary text-xs py-2 px-3">
                Our Story
              </Link>
            </div>

            {/* Quick Product Search Bar with Live Recommendations */}
            <div ref={homeSearchRef} className="relative max-w-md pt-2">
              <form onSubmit={(e) => handleHomeSearch(e)} className="relative">
                <input
                  type="text"
                  placeholder="Search products (e.g. Ratlami Sev, Bikaneri Bhujia, Cookie)..."
                  value={homeSearchQuery}
                  onChange={(e) => {
                    setHomeSearchQuery(e.target.value);
                    setShowHomeSuggestions(true);
                  }}
                  onFocus={() => setShowHomeSuggestions(true)}
                  className="w-full pl-8 pr-20 py-2 text-xs sm:text-sm border border-stone-300 rounded-lg focus:outline-none focus:border-[#8C3B1B] bg-stone-50 text-stone-900 placeholder-stone-400 shadow-2xs"
                />
                <Search className="w-4 h-4 absolute left-2.5 top-3 text-stone-400" />
                <button
                  type="submit"
                  className="absolute right-1 top-1 bottom-1 px-3 bg-[#8C3B1B] hover:bg-[#6D2E15] text-white text-xs font-bold rounded-md transition"
                >
                  Search
                </button>
              </form>

              {/* LIVE RECOMMENDATIONS DROPDOWN (Home Search) */}
              {showHomeSuggestions && (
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
                            setHomeSearchQuery(tag);
                            handleHomeSearch(null as any, tag);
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
                        {homeSearchQuery.trim().length >= 1 ? `Matching Recommendations (${searchRecommendations.length})` : '⭐ Trending Bestseller Recommendations'}
                      </span>
                    </div>

                    {searchRecommendations.length === 0 ? (
                      <div className="p-4 text-center text-xs text-stone-400">
                        No matching products found for "{homeSearchQuery}".
                      </div>
                    ) : (
                      searchRecommendations.map((item) => {
                        const firstStock = item.variants?.[0]?.stock ?? item.stock_quantity ?? 0;
                        const isOutOfStock = firstStock <= 0;
                        return (
                        <div
                          key={item.id}
                          className="flex items-center justify-between p-2 sm:p-2.5 hover:bg-amber-50/30 transition border-b border-stone-50 last:border-0"
                        >
                          <Link
                            to={`/products/${item.slug}`}
                            onClick={() => setShowHomeSuggestions(false)}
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

                  {homeSearchQuery.trim().length >= 1 && (
                    <button
                      type="button"
                      onClick={(e) => handleHomeSearch(e)}
                      className="w-full text-center py-2 bg-stone-50 hover:bg-stone-100 text-[11px] font-bold text-[#8C3B1B] flex items-center justify-center gap-1 transition"
                    >
                      View all results for "{homeSearchQuery}"
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="md:col-span-5 flex justify-center">
            <div className="bg-stone-50 border border-stone-200 p-3 sm:p-4 rounded-xl max-w-md w-full flex flex-row items-center gap-3 sm:gap-4 shadow-2xs">
              {/* Left Side: Logo */}
              <div className="shrink-0 bg-white p-2.5 rounded-lg border border-stone-200/90 shadow-2xs flex items-center justify-center">
                <img
                  src="/logo-transparent.png"
                  alt="VIJAYRATH OFFICIAL LOGO"
                  className="h-16 sm:h-20 w-auto object-contain"
                />
              </div>

              {/* Right Side: Title Line & 4 Trust Points */}
              <div className="space-y-2 flex-grow min-w-0">
                <p className="text-xs sm:text-sm font-extrabold text-stone-900 leading-tight">
                  Pure Ingredients • 100% Quality Guaranteed
                </p>
                <div className="grid grid-cols-2 gap-1.5 text-[10px] sm:text-[11px] text-stone-700 border-t border-stone-200/80 pt-2">
                  <div className="flex items-center gap-1 font-medium">
                    <CheckCircle className="w-3 h-3 text-[#8C3B1B] shrink-0" />
                    <span>Freshly Prepared</span>
                  </div>
                  <div className="flex items-center gap-1 font-medium">
                    <CheckCircle className="w-3 h-3 text-[#8C3B1B] shrink-0" />
                    <span>Hygienic Packaging</span>
                  </div>
                  <div className="flex items-center gap-1 font-medium">
                    <CheckCircle className="w-3 h-3 text-[#8C3B1B] shrink-0" />
                    <span>Local Direct Delivery</span>
                  </div>
                  <div className="flex items-center gap-1 font-medium">
                    <CheckCircle className="w-3 h-3 text-[#8C3B1B] shrink-0" />
                    <span>COD Supported</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. PRODUCT CATEGORIES GRID (COMPACT & SPACE-SAVING) */}
      <section className="max-w-7xl mx-auto px-2 sm:px-8 py-3 sm:py-6">
        <div className="flex items-center justify-between mb-2 sm:mb-4">
          <div>
            <h2 className="text-sm sm:text-lg font-bold text-stone-900">Product Categories</h2>
            <p className="text-[10px] sm:text-xs text-stone-500">Authentic Namkeen & Bakery collections</p>
          </div>
          <Link to="/categories" className="text-[11px] sm:text-xs font-bold text-[#8C3B1B] hover:underline flex items-center gap-0.5">
            View All
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        {loading ? (
          <div className="py-6 text-center text-stone-500 text-xs">Loading categories...</div>
        ) : categories.length === 0 ? (
          <div className="py-6 text-center text-stone-500 text-xs bg-white border border-stone-200 rounded-lg">
            Categories are being updated. Please check back shortly.
          </div>
        ) : (
          <div className="grid grid-cols-3 sm:grid-cols-3 lg:grid-cols-6 gap-1.5 sm:gap-3">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/products?category=${encodeURIComponent(cat.name)}`}
                className="bg-white border border-stone-200/90 rounded-lg p-1.5 sm:p-2 text-center block group hover:border-[#8C3B1B] shadow-[0_2px_6px_rgba(0,0,0,0.06)] hover:shadow-[0_6px_14px_rgba(0,0,0,0.12)] transition-all duration-200"
              >
                <div className="h-14 sm:h-20 w-full rounded-md bg-stone-100/80 overflow-hidden mb-1 border border-stone-200/60 shadow-inner relative">
                  <img
                    src={cat.image_url}
                    alt={cat.name}
                    loading="lazy"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = '/images/products/ratlami_sev.jpg';
                    }}
                    className="w-full h-full object-cover object-center transform group-hover:scale-105 transition-transform duration-300 rounded-md"
                  />
                  <div className="absolute inset-0 ring-1 ring-black/5 rounded-md pointer-events-none"></div>
                </div>
                <h3 className="font-extrabold text-stone-900 text-[10px] sm:text-xs line-clamp-1 group-hover:text-[#8C3B1B]">
                  {cat.name}
                </h3>
                <span className="text-[8px] sm:text-[10px] text-stone-500 font-semibold block uppercase tracking-wider">{cat.type}</span>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* 3. FEATURED PRODUCTS (2 PER ROW ON MOBILE) */}
      <section className="bg-white border-y border-stone-200 py-6 sm:py-10 px-3 sm:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-4 sm:mb-6">
            <div>
              <div className="inline-flex items-center gap-1 text-[10px] sm:text-xs font-bold text-[#8C3B1B] uppercase tracking-wider mb-0.5">
                <Sparkles className="w-3 h-3" />
                Handpicked Specials
              </div>
              <h2 className="text-base sm:text-xl font-bold text-stone-900">Featured Products</h2>
            </div>
            <Link to="/products" className="text-xs font-bold text-[#8C3B1B] hover:underline">
              See All →
            </Link>
          </div>

          {loading ? (
            <div className="py-8 text-center text-stone-500 text-xs">Loading catalog...</div>
          ) : featuredProducts.length === 0 ? (
            <div className="py-8 text-center text-stone-500 text-xs">
              Featured products will appear here soon. <Link to="/products" className="text-[#8C3B1B] font-bold underline">Browse all products</Link>.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-6">
              {featuredProducts.slice(0, 4).map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. NAMKEEN SPECIALTIES SECTION */}
      <section className="max-w-7xl mx-auto px-2 sm:px-8 py-4 sm:py-10">
        <div className="bg-[#FAF7F2] border border-amber-200/70 rounded-lg p-2.5 sm:p-8">
          <div className="flex flex-row items-center justify-between gap-2 border-b border-amber-200 pb-2 mb-3">
            <div>
              <span className="text-[9px] sm:text-xs font-bold uppercase tracking-wider text-[#8C3B1B]">Traditional Savories</span>
              <h2 className="text-sm sm:text-xl font-bold text-stone-900">Signature Namkeen</h2>
            </div>
            <Link to="/products?type=Namkeen" className="vr-btn-primary text-xs py-1 px-2">
              Shop Namkeen
            </Link>
          </div>

          {loading ? (
            <div className="py-6 text-center text-stone-500 text-xs">Loading Namkeen specialties...</div>
          ) : namkeenProducts.length === 0 ? (
            <div className="py-6 text-center text-stone-500 text-xs">No Namkeen items available right now.</div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-6">
              {namkeenProducts.slice(0, 3).map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 5. BAKERY DELIGHTS SECTION */}
      <section className="max-w-7xl mx-auto px-2 sm:px-8 pb-4 sm:pb-10">
        <div className="bg-white border border-stone-200 rounded-lg p-2.5 sm:p-8">
          <div className="flex flex-row items-center justify-between gap-2 border-b border-stone-200 pb-2 mb-3">
            <div>
              <span className="text-[9px] sm:text-xs font-bold uppercase tracking-wider text-[#8C3B1B]">Oven Delicacies</span>
              <h2 className="text-sm sm:text-xl font-bold text-stone-900">Fresh Bakery</h2>
            </div>
            <Link to="/products?type=Bakery" className="vr-btn-secondary text-xs py-1 px-2">
              Shop Bakery
            </Link>
          </div>

          {loading ? (
            <div className="py-6 text-center text-stone-500 text-xs">Loading Bakery delights...</div>
          ) : bakeryProducts.length === 0 ? (
            <div className="py-6 text-center text-stone-500 text-xs">No Bakery items available right now.</div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-6">
              {bakeryProducts.slice(0, 3).map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* FESTIVE & CORPORATE BULK GIFTING BANNER */}
      <section className="max-w-7xl mx-auto px-2 sm:px-8 pb-4 sm:pb-8">
        <div className="bg-gradient-to-r from-[#722F15] via-[#8C3B1B] to-[#993F1C] text-white rounded-2xl p-5 sm:p-8 shadow-md relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl text-center md:text-left z-10">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-400/20 text-amber-200 rounded-full text-[10px] font-black uppercase tracking-wider border border-amber-300/30">
              <Gift className="w-3.5 h-3.5" /> Festive &amp; Corporate Hampers
            </div>
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-black text-white tracking-tight">
              Celebrate with Artisanal Vijayrath Gift Hampers
            </h2>
            <p className="text-xs sm:text-sm text-amber-100/90 leading-relaxed">
              Planning Diwali gifts, wedding souvenirs, or bulk employee appreciation packages? We craft customized, beautifully branded gift boxes with signature Namkeen &amp; Sweets.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 z-10 shrink-0 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setIsBulkModalOpen(true)}
              className="bg-white hover:bg-amber-50 text-[#8C3B1B] font-black text-xs sm:text-sm py-3 px-6 rounded-xl shadow transition transform hover:scale-105 active:scale-95 flex items-center justify-center gap-2"
            >
              <Gift className="w-4 h-4 text-[#8C3B1B]" />
              <span>Get Bulk Gifting Quote</span>
            </button>
            <Link
              to={comboPacksUrl}
              className="bg-black/30 hover:bg-black/50 text-white font-bold text-xs sm:text-sm py-3 px-5 rounded-xl border border-white/20 transition flex items-center justify-center gap-1 text-center"
            >
              <span>View Combo Packs</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Background decorative watermark */}
          <div className="absolute -right-8 -bottom-8 opacity-10 pointer-events-none text-white">
            <Gift className="w-64 h-64" />
          </div>
        </div>
      </section>

      {/* 6. WHY CHOOSE US / QUALITY FEATURES */}
      <section className="bg-white border-y border-stone-200 py-6 sm:py-10 px-3 sm:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-6">
            <h2 className="text-base sm:text-xl font-bold text-stone-900 mb-1">Why Choose Vijayrath Premium Delight</h2>
            <p className="text-xs text-stone-500">Committed to perfection in every bite since 1996</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6">
            <div className="bg-[#FAF9F6] border border-stone-200 p-3 sm:p-5 rounded-lg text-center space-y-1.5">
              <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-full bg-amber-100 text-[#8C3B1B] mx-auto flex items-center justify-center">
                <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <h3 className="font-bold text-stone-900 text-xs sm:text-sm">100% Pure</h3>
              <p className="text-[11px] text-stone-500 leading-tight">High-grade chickpea flour & edible oil. Zero harmful additives.</p>
            </div>

            <div className="bg-[#FAF9F6] border border-stone-200 p-3 sm:p-5 rounded-lg text-center space-y-1.5">
              <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-full bg-amber-100 text-[#8C3B1B] mx-auto flex items-center justify-center">
                <Award className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <h3 className="font-bold text-stone-900 text-xs sm:text-sm">30+ Yrs Heritage</h3>
              <p className="text-[11px] text-stone-500 leading-tight">Authentic heirloom recipes preserving genuine Indian taste.</p>
            </div>

            <div className="bg-[#FAF9F6] border border-stone-200 p-3 sm:p-5 rounded-lg text-center space-y-1.5">
              <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-full bg-amber-100 text-[#8C3B1B] mx-auto flex items-center justify-center">
                <Truck className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <h3 className="font-bold text-stone-900 text-xs sm:text-sm">Express Delivery</h3>
              <p className="text-[11px] text-stone-500 leading-tight">Fresh direct doorstep delivery in protective 3-layer sealed packaging.</p>
            </div>

            <div className="bg-[#FAF9F6] border border-stone-200 p-3 sm:p-5 rounded-lg text-center space-y-1.5">
              <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-full bg-amber-100 text-[#8C3B1B] mx-auto flex items-center justify-center">
                <PhoneCall className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <h3 className="font-bold text-stone-900 text-xs sm:text-sm">Customer Care</h3>
              <p className="text-[11px] text-stone-500 leading-tight">Dedicated support for orders, delivery status &amp; feedback.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 7. FAQ PREVIEW & CUSTOMER SUPPORT */}
      <section className="max-w-7xl mx-auto px-3 sm:px-8 py-6 sm:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* FAQ PREVIEW */}
          <div className="lg:col-span-7 space-y-3">
            <div className="flex items-center justify-between mb-2">
              <div>
                <h2 className="text-base sm:text-xl font-bold text-stone-900">Frequently Asked Questions</h2>
                <p className="text-xs text-stone-500">Quick answers about our products &amp; shipping</p>
              </div>
              <Link to="/faq" className="text-xs font-bold text-[#8C3B1B] hover:underline">
                View All
              </Link>
            </div>

            <div className="space-y-2">
              {faqs.length === 0 ? (
                <div className="bg-white border border-stone-200 rounded-md p-4 text-xs text-stone-500">
                  {loading ? 'Loading FAQs...' : 'No FAQs available right now.'}
                </div>
              ) : (
                faqs.map((faq) => (
                  <div key={faq.id} className="bg-white border border-stone-200 rounded-md p-3">
                    <h3 className="font-bold text-stone-900 text-xs mb-1 flex items-center gap-1.5">
                      <HelpCircle className="w-3.5 h-3.5 text-[#8C3B1B] shrink-0" />
                      {faq.question}
                    </h3>
                    <p className="text-[11px] text-stone-600 pl-5 leading-relaxed">
                      {faq.answer}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* CUSTOMER SUPPORT BOX */}
          <div className="lg:col-span-5">
            <div className="bg-[#8C3B1B] text-white rounded-lg p-5 space-y-3">
              <h3 className="text-base sm:text-lg font-bold">Need Assistance with your Order?</h3>
              <p className="text-xs text-amber-100 leading-relaxed">
                Contact our customer care team for order inquiries, delivery status, or bulk requests.
              </p>

              <div className="bg-white/10 p-3 rounded space-y-1.5 text-xs">
                <div className="flex items-center gap-2">
                  <PhoneCall className="w-3.5 h-3.5 text-amber-200" />
                  <span>Call Us: {settings?.customer_care_phone || '+91 63551 41378'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <HelpCircle className="w-3.5 h-3.5 text-amber-200" />
                  <span>Support: {settings?.customer_care_email || 'support@vijayrathfood.com'}</span>
                </div>
              </div>

              <Link
                to="/customer-care"
                className="block text-center bg-white text-[#8C3B1B] font-bold text-xs py-2 px-3 rounded hover:bg-amber-50"
              >
                Contact Customer Care
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Corporate & Festive Bulk Inquiry Modal */}
      <CorporateBulkModal
        isOpen={isBulkModalOpen}
        onClose={() => setIsBulkModalOpen(false)}
      />
    </div>
  );
};
