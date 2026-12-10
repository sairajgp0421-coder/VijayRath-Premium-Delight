import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { DB } from '../services/db';
import { Product, Category } from '../types';
import { ProductCard } from '../components/ProductCard';
import { Search, SlidersHorizontal, PackageX, RotateCcw, Filter, ArrowLeft } from 'lucide-react';

export const Products: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showMobileFilter, setShowMobileFilter] = useState(false);

  // Filters State
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'ALL');
  const [selectedType, setSelectedType] = useState(searchParams.get('type') || 'ALL');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'featured' | 'price-low' | 'price-high' | 'name'>('featured');

  useEffect(() => {
    async function load() {
      try {
        const [prods, cats] = await Promise.all([
          DB.getProducts(),
          DB.getCategories()
        ]);
        setProducts(prods);
        setCategories(cats);
      } catch (err) {
        console.error('Products load error:', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  // Update filter when query params change (resetting to defaults when param is omitted)
  useEffect(() => {
    const s = searchParams.get('search');
    const c = searchParams.get('category');
    const t = searchParams.get('type');
    setSearchTerm(s || '');
    setSelectedCategory(c || 'ALL');
    setSelectedType(t || 'ALL');
  }, [searchParams]);

  // Filtering Logic
  const filteredProducts = products.filter((p) => {
    // Search matching name or description
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      const match = p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q);
      if (!match) return false;
    }
    // Category match
    if (selectedCategory !== 'ALL' && p.category_name !== selectedCategory) {
      return false;
    }
    // Type match (Namkeen vs Bakery) - dynamically resolved from category records with fallback
    if (selectedType !== 'ALL') {
      const matchedCat = categories.find(c => c.id === p.category_id || c.name === p.category_name);
      if (matchedCat) {
        if (matchedCat.type !== selectedType) return false;
      } else {
        if (selectedType === 'Namkeen' && !p.category_name?.match(/sev|bhujia|mixture|gathiya|farsan|namkeen/i)) {
          return false;
        }
        if (selectedType === 'Bakery' && !p.category_name?.match(/cookie|cake|snack|biscuit|puff|khari|bakery/i)) {
          return false;
        }
      }
    }
    // Availability
    if (inStockOnly && p.stock_quantity <= 0) {
      return false;
    }
    return true;
  });

  // Sorting
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === 'price-low') return a.price - b.price;
    if (sortBy === 'price-high') return b.price - a.price;
    if (sortBy === 'name') return a.name.localeCompare(b.name);
    return 0; // default featured order
  });

  const resetFilters = () => {
    setSearchTerm('');
    setSelectedCategory('ALL');
    setSelectedType('ALL');
    setInStockOnly(false);
    setSortBy('featured');
    setSearchParams({});
  };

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

        {/* Page Header */}
        <div className="bg-white border border-stone-200 rounded-lg p-4 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-2xs">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-stone-900">Vijayrath Product Catalog</h1>
            <p className="text-xs text-stone-500">Explore authentic Indian Namkeen & Bakery specialties</p>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowMobileFilter(!showMobileFilter)}
              className="lg:hidden vr-btn-secondary text-xs py-1.5 px-3 flex items-center gap-1.5"
            >
              <Filter className="w-3.5 h-3.5 text-[#8C3B1B]" />
              Filter Catalog
            </button>

            <div className="flex items-center gap-2">
              <span className="text-xs text-stone-500 font-medium hidden sm:inline">Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="text-xs border border-stone-300 rounded px-2.5 py-1.5 bg-stone-50 text-stone-800 font-semibold focus:outline-none focus:border-[#8C3B1B]"
              >
                <option value="featured">Featured First</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="name">Name (A-Z)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-8">
          {/* LEFT FILTER SIDEBAR (Responsive drawer on mobile) */}
          <div className={`lg:col-span-3 bg-white border border-stone-200 rounded-lg p-4 space-y-4 h-fit ${
            showMobileFilter ? 'block' : 'hidden lg:block'
          }`}>
            <div className="flex items-center justify-between border-b border-stone-200 pb-2.5">
              <h2 className="font-bold text-stone-900 text-xs sm:text-sm flex items-center gap-2">
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#8C3B1B]" />
                Filter Catalog
              </h2>
              <button
                type="button"
                onClick={resetFilters}
                className="text-[11px] text-[#8C3B1B] hover:underline flex items-center gap-1 font-semibold"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
            </div>

            {/* Search Input */}
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-stone-700 block">Search Products</label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="e.g. Sev, Cookies..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-3 pr-8 py-1.5 text-xs border border-stone-300 rounded bg-stone-50 text-stone-900 focus:outline-none focus:border-[#8C3B1B]"
                />
                <Search className="w-3.5 h-3.5 absolute right-2.5 top-2 text-stone-400" />
              </div>
            </div>

            {/* Department Type */}
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-stone-700 block">Department</label>
              <div className="grid grid-cols-3 gap-1">
                {['ALL', 'Namkeen', 'Bakery'].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setSelectedType(t)}
                    className={`text-xs py-1 rounded font-semibold border ${
                      selectedType === t
                        ? 'bg-[#8C3B1B] text-white border-[#8C3B1B]'
                        : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* Category Filter */}
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-stone-700 block">Specific Category</label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full text-xs border border-stone-300 rounded p-1.5 bg-stone-50 text-stone-900 focus:outline-none focus:border-[#8C3B1B]"
              >
                <option value="ALL">All Categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name} ({c.type})
                  </option>
                ))}
              </select>
            </div>

            {/* Stock Availability */}
            <div className="pt-2 border-t border-stone-100">
              <label className="flex items-center gap-2 text-xs font-semibold text-stone-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="rounded text-[#8C3B1B] focus:ring-0"
                />
                In Stock Items Only
              </label>
            </div>
          </div>

          {/* RIGHT PRODUCTS LIST (2 PER ROW ON MOBILE) */}
          <div className="lg:col-span-9">
            {loading ? (
              <div className="bg-white border border-stone-200 rounded-lg p-12 text-center text-stone-500 text-xs">
                Loading product catalog...
              </div>
            ) : sortedProducts.length === 0 ? (
              <div className="bg-white border border-stone-200 rounded-lg p-8 sm:p-12 text-center space-y-3">
                <PackageX className="w-10 h-10 text-stone-400 mx-auto" />
                <h3 className="text-base font-bold text-stone-800">No Products Found</h3>
                <p className="text-xs text-stone-500 max-w-sm mx-auto">
                  We couldn't find any products matching your search criteria.
                </p>
                <button type="button" onClick={resetFilters} className="vr-btn-primary text-xs py-2 px-3">
                  Reset All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 sm:gap-6">
                {sortedProducts.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
