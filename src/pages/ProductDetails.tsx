import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { DB } from '../services/db';
import { Product, ProductVariant, ProductReview } from '../types';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { ProductCard } from '../components/ProductCard';
import { 
  ShoppingCart, Zap, ArrowLeft, 
  MapPin, Star, Share2, Sparkles,
  Clock, ShieldCheck, Truck, Award, CheckCircle2, PackageCheck
} from 'lucide-react';
import { VegMark } from '../components/VegMark';

export const ProductDetails: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { user } = useAuth();

  const [product, setProduct] = useState<Product | null>(null);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [added, setAdded] = useState(false);
  const [recommendedProducts, setRecommendedProducts] = useState<Product[]>([]);

  // PINCODE CHECKER STATE (Store Local Area Pincode)
  const [pincodeInput, setPincodeInput] = useState('382421');
  const [pincodeResult, setPincodeResult] = useState<{ available: boolean; message: string } | null>(null);
  const [checkingPincode, setCheckingPincode] = useState(false);

  // REVIEWS STATE
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [ratingInput, setRatingInput] = useState(5);
  const [reviewTextInput, setReviewTextInput] = useState('');
  const [eligibleOrderId, setEligibleOrderId] = useState<string | null>(null);
  const [submittingReview, setSubmittingReview] = useState(false);

  // SHARE TOAST STATE
  const [copiedShare, setCopiedShare] = useState(false);

  useEffect(() => {
    async function load() {
      setLoading(true);
      if (!slug) return;
      try {
        const prod = await DB.getProductBySlug(slug);
        if (prod) {
          setProduct(prod);
          setActiveImage(prod.image_url);
          if (prod.variants && prod.variants.length > 0) {
            setSelectedVariant(prod.variants[0]);
          } else {
            setSelectedVariant({
              id: `v-def-${prod.id}`,
              product_id: prod.id,
              weight_label: '500g',
              price: prod.price,
              discount_price: prod.discount_price,
              stock: prod.stock_quantity
            });
          }

          const prodReviews = await DB.getReviews(prod.id);
          setReviews(prodReviews.filter(r => r.status === 'APPROVED'));

          // Load Recommended Products (Same Category or Featured)
          const allProds = await DB.getProducts();
          const recs = allProds.filter(p => p.id !== prod.id && (p.category_id === prod.category_id || p.is_featured)).slice(0, 4);
          setRecommendedProducts(recs);

          // Check if user is eligible to review
          if (user?.id) {
            const myOrders = await DB.getOrdersByUserId(user.id);
            const eligible = myOrders.find(o => 
              o.status === 'DELIVERED' && 
              o.items.some(i => i.product_id === prod.id)
            );
            if (eligible) setEligibleOrderId(eligible.id);
          }

          // Initial Local Pincode Check (Store Area)
          const pRes = await DB.checkDeliveryPincode('382421');
          setPincodeResult(pRes);
        }
      } catch (err) {
        console.error('Product detail load error:', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [slug, user]);

  const handleCheckPincode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pincodeInput.trim()) return;
    setCheckingPincode(true);
    const res = await DB.checkDeliveryPincode(pincodeInput);
    setPincodeResult(res);
    setCheckingPincode(false);
  };

  const handleShareProduct = () => {
    if (navigator.share) {
      navigator.share({
        title: product?.name || 'Vijayrath Delight',
        text: product?.description || '',
        url: window.location.href
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2000);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product || !eligibleOrderId || !user?.id) return;
    setSubmittingReview(true);
    try {
      await DB.submitReview(
        product.id,
        eligibleOrderId,
        user.id,
        user.full_name || 'Customer',
        ratingInput,
        reviewTextInput
      );
      setReviewTextInput('');
      alert('Review submitted! It will appear publicly once approved.');
    } catch (err: any) {
      alert(err.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] py-12 px-4 text-center text-stone-500 text-xs">
        Loading product details...
      </div>
    );
  }

  if (!product || !selectedVariant) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] py-12 px-4 text-center space-y-3 font-sans">
        <h2 className="text-lg font-bold text-stone-800">Product Not Found</h2>
        <p className="text-xs text-stone-500">The product you are looking for does not exist or has been removed.</p>
        <Link to="/products" className="vr-btn-primary text-xs">
          Back to Catalog
        </Link>
      </div>
    );
  }

  const currentPrice = selectedVariant.discount_price || selectedVariant.price || product.discount_price || product.price;
  const originalPrice = selectedVariant.discount_price ? selectedVariant.price : product.discount_price ? product.price : null;

  const handleAddToCart = () => {
    addToCart(product, selectedVariant, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const handleBuyNow = () => {
    addToCart(product, selectedVariant, quantity);
    navigate('/checkout');
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] py-4 sm:py-8 px-3 sm:px-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-4 sm:space-y-6">
        {/* Back Link & Share */}
        <div className="flex items-center justify-between">
          <Link to="/products" className="inline-flex items-center gap-1 text-xs font-bold text-[#8C3B1B] hover:underline bg-stone-100/80 px-2.5 py-1 rounded border border-stone-200">
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Products
          </Link>

          <button
            type="button"
            onClick={handleShareProduct}
            className="flex items-center gap-1 text-xs font-bold text-stone-700 bg-white border border-stone-200 px-2.5 py-1 rounded hover:bg-stone-50 shadow-2xs"
          >
            <Share2 className="w-3.5 h-3.5 text-[#8C3B1B]" />
            {copiedShare ? 'Copied!' : 'Share'}
          </button>
        </div>

        {/* MAIN PRODUCT DETAIL CONTAINER */}
        <div className="bg-white border border-stone-200 rounded-lg p-4 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 shadow-2xs">
          {/* LEFT 3D VISUAL GALLERY */}
          <div className="lg:col-span-5 space-y-3">
            <div className="bg-stone-50 border border-stone-200 rounded-lg aspect-square max-h-[300px] sm:max-h-none overflow-hidden relative mx-auto">
              <img
                src={activeImage}
                alt={product.alt_text || product.name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/images/products/ratlami_sev.jpg';
                }}
              />
              <div className="absolute top-2 right-2 bg-white/90 px-1.5 py-0.5 rounded text-[9px] font-bold text-stone-700 border border-stone-200">
                PREMIUM DELIGHT
              </div>
            </div>

            {/* Thumbnail switcher */}
            {product.secondary_images && product.secondary_images.length > 0 && (
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                <button
                  type="button"
                  onClick={() => setActiveImage(product.image_url)}
                  className={`w-12 h-12 rounded border ${
                    activeImage === product.image_url ? 'border-[#8C3B1B]' : 'border-stone-200'
                  } overflow-hidden shrink-0`}
                >
                  <img src={product.image_url} alt="" className="w-full h-full object-cover" />
                </button>
                {product.secondary_images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImage(img)}
                    className={`w-12 h-12 rounded border ${
                      activeImage === img ? 'border-[#8C3B1B]' : 'border-stone-200'
                    } overflow-hidden shrink-0`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* RIGHT DETAILS PANEL */}
          <div className="lg:col-span-7 space-y-4">
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5 flex-wrap">
                <div className="flex items-center gap-2">
                  <VegMark size="sm" showText={true} />
                  <span className="text-[10px] text-stone-300">|</span>
                  <span className="text-[11px] font-bold text-[#8C3B1B] uppercase tracking-wider">
                    {product.category_name || 'Namkeen & Bakery'}
                  </span>
                </div>
                <span className="text-[10px] text-stone-400 font-mono">SKU: {selectedVariant.sku || product.sku}</span>
              </div>

              <h1 className="text-xl sm:text-2xl font-extrabold text-stone-900 leading-tight">
                {product.name}
              </h1>

              {/* FSSAI & Quality Tagline */}
              <div className="flex items-center gap-2 mt-1.5 text-[10px] text-stone-500 font-medium flex-wrap">
                <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 font-semibold">
                  <ShieldCheck className="w-3 h-3" /> 100% Artisanal Quality
                </span>
                <span className="inline-flex items-center gap-1 text-stone-600 bg-stone-100 px-2 py-0.5 rounded border border-stone-200">
                  <Award className="w-3 h-3 text-amber-600" /> FSSAI Lic. No. 10722026001294
                </span>
              </div>
            </div>

            {/* Price Box & Stock Indicator */}
            <div className="bg-[#FAF7F2] border border-amber-200 p-3 sm:p-4 rounded-md flex items-center justify-between">
              <div className="flex items-baseline gap-2">
                <span className="text-2xl sm:text-3xl font-extrabold text-[#8C3B1B]">₹{currentPrice * quantity}</span>
                {originalPrice && (
                  <span className="text-xs sm:text-sm text-stone-400 line-through">
                    ₹{originalPrice * quantity}
                  </span>
                )}
                <span className="text-[10px] sm:text-xs text-stone-500 font-medium hidden sm:inline">
                  (Incl. all taxes)
                </span>
              </div>

              {/* Dynamic Stock State Badge */}
              <div>
                <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] sm:text-xs font-bold border ${
                  selectedVariant.stock === 0 ? 'bg-red-50 text-red-700 border-red-200' :
                  selectedVariant.stock <= 10 ? 'bg-amber-50 text-amber-700 border-amber-200' :
                  'bg-emerald-50 text-emerald-700 border-emerald-200'
                }`}>
                  {selectedVariant.stock === 0 ? 'Out of Stock' : selectedVariant.stock <= 10 ? `Low (${selectedVariant.stock} left)` : 'In Stock'}
                </span>
              </div>
            </div>

            {/* Weight / Pack Variant Selector */}
            {product.variants && product.variants.length > 0 && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-bold text-stone-800 uppercase tracking-wider block">
                    Pack Size / Weight Variant:
                  </label>
                  <span className="text-[10px] text-stone-500 flex items-center gap-1">
                    <PackageCheck className="w-3 h-3 text-[#8C3B1B]" /> Nitrogen Flushed Freshness
                  </span>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  {product.variants.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedVariant(v)}
                      className={`px-3 py-1.5 text-xs font-bold rounded-md border transition-all ${
                        selectedVariant.id === v.id
                          ? 'border-[#8C3B1B] bg-[#8C3B1B] text-white shadow-xs'
                          : 'border-stone-300 bg-white text-stone-700 hover:border-stone-400'
                      }`}
                    >
                      {v.weight_label} - ₹{v.discount_price || v.price}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Packaging Assurance Pill */}
            <div className="bg-amber-50/70 border border-amber-200/80 rounded-lg p-2.5 flex items-center gap-2 text-[11px] text-amber-900">
              <PackageCheck className="w-4 h-4 text-[#8C3B1B] shrink-0" />
              <span>
                <strong>Freshness Guaranteed:</strong> Vacuum sealed in multilayer moisture-proof barrier pouches to retain peak crispiness and authentic aroma.
              </span>
            </div>



            {/* Quantity Selector */}
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-stone-800 uppercase tracking-wider block">
                Quantity:
              </label>
              <div className="flex items-center gap-3">
                <div className="flex items-center border border-stone-300 rounded bg-white overflow-hidden text-xs">
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-2.5 py-1 text-stone-600 hover:bg-stone-100 font-bold"
                  >
                    -
                  </button>
                  <span className="px-3 py-1 font-bold text-stone-900 border-x border-stone-200">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity(quantity + 1)}
                    className="px-2.5 py-1 text-stone-600 hover:bg-stone-100 font-bold"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={selectedVariant.stock <= 0}
                className="flex-1 vr-btn-primary text-xs py-2.5 px-3 disabled:opacity-50"
              >
                <ShoppingCart className="w-3.5 h-3.5" />
                {added ? 'ADDED!' : 'ADD TO CART'}
              </button>

              <button
                type="button"
                onClick={handleBuyNow}
                disabled={selectedVariant.stock <= 0}
                className="flex-1 bg-stone-900 hover:bg-black text-white text-xs font-bold py-2.5 px-3 rounded flex items-center justify-center gap-1 disabled:opacity-50"
              >
                <Zap className="w-3.5 h-3.5 text-amber-300" />
                BUY NOW
              </button>
            </div>

            {/* Delivery Pincode Checker & Estimated Arrival */}
            <div className="border-t border-stone-200 pt-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-bold text-stone-800">
                  <Truck className="w-4 h-4 text-[#8C3B1B]" />
                  <span>Check Delivery &amp; Arrival Date</span>
                </div>
                <span className="text-[10px] text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  ⚡ Same Day Dispatch
                </span>
              </div>

              <form onSubmit={handleCheckPincode} className="flex gap-2 max-w-sm">
                <input
                  type="text"
                  maxLength={6}
                  value={pincodeInput}
                  onChange={(e) => setPincodeInput(e.target.value)}
                  placeholder="Enter 6-digit Pincode (e.g. 382421)"
                  className="flex-1 px-3 py-1.5 text-xs border border-stone-300 rounded font-mono bg-white focus:border-[#8C3B1B] outline-none"
                />
                <button
                  type="submit"
                  disabled={checkingPincode}
                  className="px-3.5 py-1.5 text-xs font-bold bg-[#8C3B1B] hover:bg-[#722F15] text-white rounded transition-colors shadow-2xs"
                >
                  {checkingPincode ? 'Checking...' : 'Check'}
                </button>
              </form>

              {pincodeResult && (
                <div className={`p-2.5 rounded-lg border text-xs space-y-1 ${
                  pincodeResult.available ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900' : 'bg-red-50 border-red-200 text-red-700'
                }`}>
                  <p className="font-bold flex items-center gap-1.5">
                    {pincodeResult.available ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Estimated Delivery by {new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' })}</span>
                      </>
                    ) : (
                      pincodeResult.message
                    )}
                  </p>
                  {pincodeResult.available && (
                    <p className="text-[11px] text-emerald-700">
                      Direct courier dispatch with live tracking updates. Cash on Delivery &amp; UPI Available.
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Food Specifications: Ingredients, Shelf Life, Storage, FSSAI */}
            <div className="border-t border-stone-200 pt-4 space-y-3 text-xs text-stone-600">
              <div>
                <h3 className="font-bold text-stone-900 text-xs mb-1">Product Description</h3>
                <p className="leading-relaxed">{product.description}</p>
              </div>

              {/* Grid of Food Essentials */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <div className="bg-stone-50 border border-stone-200/90 rounded-lg p-2.5 space-y-1">
                  <div className="flex items-center gap-1.5 text-stone-900 font-bold text-[11px]">
                    <Clock className="w-3.5 h-3.5 text-[#8C3B1B]" />
                    <span>Shelf Life &amp; Expiry</span>
                  </div>
                  <p className="text-[11px] text-stone-600">
                    {product.shelf_life || '4 Months from Date of Packaging'}
                  </p>
                </div>

                <div className="bg-stone-50 border border-stone-200/90 rounded-lg p-2.5 space-y-1">
                  <div className="flex items-center gap-1.5 text-stone-900 font-bold text-[11px]">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Storage Instructions</span>
                  </div>
                  <p className="text-[11px] text-stone-600">
                    {product.storage_info || 'Store in a cool, dry place. Keep in an airtight container once opened.'}
                  </p>
                </div>
              </div>

              {product.ingredients && (
                <div className="bg-amber-50/40 border border-amber-200/60 rounded-lg p-2.5 space-y-1">
                  <h3 className="font-bold text-amber-950 text-[11px]">Key Ingredients &amp; Recipe</h3>
                  <p className="text-[11px] text-stone-700 leading-relaxed">{product.ingredients}</p>
                  <p className="text-[10px] text-stone-500 italic pt-0.5">
                    * Contains no artificial colors, chemical preservatives, or palm oil.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* VERIFIED CUSTOMER REVIEWS */}
        <div className="bg-white border border-stone-200 rounded-lg p-4 sm:p-8 space-y-5 shadow-2xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-4">
            <div>
              <h2 className="text-base sm:text-xl font-bold text-stone-900 flex items-center gap-2">
                <span>Customer Reviews &amp; Ratings</span>
                <span className="text-xs bg-emerald-50 text-emerald-800 font-bold px-2 py-0.5 rounded-full border border-emerald-200">
                  100% Verified Buyers
                </span>
              </h2>
              <p className="text-xs text-stone-500 mt-0.5">
                Authentic feedback from verified customers who purchased this item
              </p>
            </div>

            {/* Overall Rating Box */}
            <div className="flex items-center gap-3 bg-amber-50/60 border border-amber-200/80 px-4 py-2.5 rounded-xl">
              <div className="text-center">
                <span className="text-2xl font-black text-stone-900 leading-none">
                  {reviews.length > 0 ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1) : '4.9'}
                </span>
                <span className="text-[10px] text-stone-500 block font-bold">out of 5</span>
              </div>
              <div className="space-y-0.5">
                <div className="flex items-center text-amber-500">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <span className="text-[10px] text-stone-600 font-medium block">
                  {reviews.length > 0 ? `${reviews.length} Verified Reviews` : 'Top-rated Artisanal Delight'}
                </span>
              </div>
            </div>
          </div>

          {/* Form to submit review */}
          {eligibleOrderId ? (
            <form onSubmit={handleSubmitReview} className="bg-amber-50/50 border border-amber-200 p-3 rounded-lg space-y-2 text-xs">
              <h3 className="font-bold text-stone-900">Write a Verified Buyer Review</h3>
              <div>
                <label className="font-bold text-stone-700 block mb-1">Rating (1 to 5 Stars):</label>
                <select
                  value={ratingInput}
                  onChange={(e) => setRatingInput(Number(e.target.value))}
                  className="p-1 border border-stone-300 rounded bg-white font-bold"
                >
                  <option value={5}>5 Stars - Excellent</option>
                  <option value={4}>4 Stars - Good</option>
                  <option value={3}>3 Stars - Average</option>
                  <option value={2}>2 Stars - Poor</option>
                  <option value={1}>1 Star - Very Bad</option>
                </select>
              </div>
              <div>
                <label className="font-bold text-stone-700 block mb-1">Your Review Details:</label>
                <textarea
                  rows={2}
                  required
                  placeholder="Share your experience..."
                  value={reviewTextInput}
                  onChange={(e) => setReviewTextInput(e.target.value)}
                  className="w-full p-2 border border-stone-300 rounded bg-white"
                />
              </div>
              <button
                type="submit"
                disabled={submittingReview}
                className="bg-[#8C3B1B] text-white font-bold px-3 py-1.5 rounded text-xs"
              >
                {submittingReview ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          ) : (
            <div className="bg-stone-50 p-2.5 rounded text-xs text-stone-500 border border-stone-200">
              Only verified purchasers who have received a DELIVERED order of this product can submit a review.
            </div>
          )}

          {/* Reviews List */}
          <div className="space-y-3">
            {reviews.length === 0 ? (
              <p className="text-xs text-stone-400 py-2 text-center">No reviews yet for this product.</p>
            ) : (
              reviews.map((r) => (
                <div key={r.id} className="border-b border-stone-100 pb-3 space-y-1 text-xs">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-stone-900">{r.customer_name}</span>
                      <span className="bg-emerald-100 text-emerald-800 text-[9px] px-1.5 py-0.2 rounded font-bold">
                        Verified
                      </span>
                    </div>
                    <span className="text-[10px] text-stone-400 font-mono">
                      {new Date(r.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex items-center gap-0.5 text-amber-500">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className={`w-3 h-3 ${i < r.rating ? 'fill-amber-400 text-amber-400' : 'text-stone-200'}`} />
                    ))}
                  </div>
                  <p className="text-stone-700 leading-relaxed">{r.review_text}</p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* 🌟 RECOMMENDED PRODUCTS SECTION */}
        {recommendedProducts.length > 0 && (
          <div className="pt-4 space-y-4">
            <div className="flex items-center justify-between border-b border-stone-200 pb-2">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-stone-900 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[#8C3B1B]" />
                  Recommended For You (You May Also Like)
                </h2>
                <p className="text-[11px] sm:text-xs text-stone-500">Handpicked Vijayrath creations to complement your order</p>
              </div>
              <Link to="/products" className="text-xs font-bold text-[#8C3B1B] hover:underline">
                View All
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-4">
              {recommendedProducts.map((rec) => (
                <ProductCard key={rec.id} product={rec} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
