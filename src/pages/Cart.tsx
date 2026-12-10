import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { DB } from '../services/db';
import { Coupon } from '../types';
import { 
  ShoppingCart, Trash2, ArrowRight, ArrowLeft, ShieldCheck, Ticket, 
  Truck, CheckCircle, Sparkles 
} from 'lucide-react';

export const Cart: React.FC = () => {
  const { 
    items, updateQuantity, removeFromCart, clearCart, cartSubtotal, shippingFee, 
    cartTotal, appliedCoupon, discountAmount, applyCoupon, removeCoupon 
  } = useCart();
  const navigate = useNavigate();

  const [couponCodeInput, setCouponCodeInput] = useState('');
  const [couponMsg, setCouponMsg] = useState<{ success: boolean; text: string } | null>(null);
  const [availableCoupons, setAvailableCoupons] = useState<Coupon[]>([]);

  useEffect(() => {
    async function loadCoupons() {
      try {
        const list = await DB.getCoupons();
        setAvailableCoupons(list.filter(c => c.is_active));
      } catch (e) {
        console.warn('Failed to load coupons in Cart:', e);
      }
    }
    loadCoupons();
  }, []);

  // Free delivery threshold (Store Local Policy)
  const FREE_SHIPPING_THRESHOLD = 250;
  const amountLeftForFree = Math.max(0, FREE_SHIPPING_THRESHOLD - cartSubtotal);
  const freeShippingProgress = Math.min(100, Math.round((cartSubtotal / FREE_SHIPPING_THRESHOLD) * 100));

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCodeInput.trim()) return;
    const res = await applyCoupon(couponCodeInput);
    setCouponMsg({ success: res.success, text: res.message });
    if (res.success) setCouponCodeInput('');
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] py-12 px-3 font-sans">
        <div className="max-w-md mx-auto bg-white border border-stone-200 rounded-lg p-6 text-center space-y-3 shadow-2xs">
          <div className="w-12 h-12 rounded-full bg-amber-100 text-[#8C3B1B] mx-auto flex items-center justify-center">
            <ShoppingCart className="w-6 h-6" />
          </div>
          <h1 className="text-lg font-bold text-stone-900">Your Cart is Empty</h1>
          <p className="text-xs text-stone-500">
            Looks like you haven't added any Namkeen or Bakery delights to your cart yet.
          </p>
          <Link to="/products" className="vr-btn-primary w-full text-xs py-2.5">
            Start Shopping Now
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6] py-4 sm:py-8 px-3 sm:px-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-4 sm:space-y-6">
        {/* Back Button -> Back to Products */}
        <div>
          <Link
            to="/products"
            className="inline-flex items-center gap-1 text-xs font-bold text-[#8C3B1B] hover:underline bg-stone-100/80 px-2.5 py-1 rounded border border-stone-200"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Products
          </Link>
        </div>

        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-200 pb-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-stone-900">Shopping Cart</h1>
            <p className="text-xs text-stone-500">Review items before proceeding to checkout</p>
          </div>
          <button
            type="button"
            onClick={clearCart}
            className="text-xs text-red-600 hover:underline font-semibold flex items-center gap-1"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear
          </button>
        </div>

        {/* DYNAMIC FREE DELIVERY PROGRESS BAR (HALDIRAM'S & BIKAJI STYLE) */}
        <div className={`p-4 rounded-xl border transition shadow-2xs ${
          amountLeftForFree === 0
            ? 'bg-emerald-50 border-emerald-300'
            : 'bg-white border-amber-200'
        }`}>
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2.5">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                amountLeftForFree === 0 ? 'bg-emerald-600 text-white' : 'bg-amber-100 text-[#8C3B1B]'
              }`}>
                {amountLeftForFree === 0 ? <CheckCircle className="w-4 h-4" /> : <Truck className="w-4 h-4" />}
              </div>
              <div>
                <p className="text-xs sm:text-sm font-extrabold text-stone-900">
                  {amountLeftForFree === 0 ? (
                    <span className="text-emerald-800">
                      🎉 Congratulations! You have unlocked <strong>FREE Express Delivery</strong>!
                    </span>
                  ) : (
                    <span>
                      Add <strong className="text-[#8C3B1B]">₹{amountLeftForFree}</strong> more to unlock <strong>FREE Express Delivery</strong>!
                    </span>
                  )}
                </p>
                <p className="text-[10px] text-stone-400">
                  {amountLeftForFree === 0 
                    ? 'Free local direct delivery applied automatically at checkout' 
                    : `Free shipping on orders ₹${FREE_SHIPPING_THRESHOLD}+ within store service area`}
                </p>
              </div>
            </div>
            <span className="text-xs font-mono font-bold text-stone-600 shrink-0 bg-stone-100 px-2 py-1 rounded">
              ₹{cartSubtotal} / ₹{FREE_SHIPPING_THRESHOLD}
            </span>
          </div>

          {/* Animated Progress Bar */}
          <div className="w-full bg-stone-100 h-2 rounded-full overflow-hidden border border-stone-200">
            <div 
              className={`h-full transition-all duration-500 rounded-full ${
                amountLeftForFree === 0 ? 'bg-emerald-500' : 'bg-gradient-to-r from-amber-500 to-[#8C3B1B]'
              }`}
              style={{ width: `${freeShippingProgress}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-8">
          {/* CART ITEMS TABLE */}
          <div className="lg:col-span-8 space-y-3">
            <div className="bg-white border border-stone-200 rounded-lg divide-y divide-stone-100 shadow-2xs">
              {items.map((item) => {
                const unitPrice = item.variant.discount_price || item.variant.price || item.product.discount_price || item.product.price;
                const totalItemPrice = unitPrice * item.quantity;

                return (
                  <div key={item.id} className="p-3 sm:p-5 flex flex-row items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-3 truncate">
                      <Link to={`/products/${item.product.slug}`} className="w-14 h-14 sm:w-20 sm:h-20 bg-stone-50 rounded border border-stone-200 overflow-hidden shrink-0">
                        <img src={item.product.image_url} alt={item.product.name} className="w-full h-full object-cover" />
                      </Link>

                      <div className="space-y-0.5 truncate">
                        <Link to={`/products/${item.product.slug}`} className="font-bold text-stone-900 text-xs sm:text-sm hover:text-[#8C3B1B] block truncate">
                          {item.product.name}
                        </Link>
                        <div className="flex items-center gap-2 text-[11px] text-stone-500">
                          <span className="bg-stone-100 px-1.5 py-0.2 rounded font-semibold text-stone-700">
                            {item.variant.weight_label}
                          </span>
                          <span>₹{unitPrice}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-end sm:items-center justify-between gap-2 shrink-0">
                      {/* Quantity Selector */}
                      <div className="flex items-center border border-stone-300 rounded bg-white overflow-hidden text-xs">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="px-2 py-0.5 text-stone-600 hover:bg-stone-100 font-bold"
                        >
                          -
                        </button>
                        <span className="px-2.5 py-0.5 font-bold text-stone-900 border-x border-stone-200">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="px-2 py-0.5 text-stone-600 hover:bg-stone-100 font-bold"
                        >
                          +
                        </button>
                      </div>

                      {/* Total Item Price */}
                      <div className="text-right">
                        <span className="font-extrabold text-[#8C3B1B] text-xs sm:text-base block">
                          ₹{totalItemPrice}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.id)}
                          className="text-[10px] text-stone-400 hover:text-red-600 font-medium"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <Link to="/products" className="inline-flex items-center gap-1 text-xs font-bold text-[#8C3B1B] hover:underline">
              <ArrowLeft className="w-3.5 h-3.5" />
              Continue Shopping
            </Link>
          </div>

          {/* ORDER SUMMARY SIDEBAR */}
          <div className="lg:col-span-4 space-y-4">
            {/* COUPON CODE BOX */}
            <div className="bg-white border border-stone-200 rounded-lg p-4 space-y-2 shadow-2xs">
              <div className="flex items-center gap-1.5">
                <Ticket className="w-3.5 h-3.5 text-[#8C3B1B]" />
                <span className="text-xs font-bold text-stone-800">Apply Promo Coupon Code:</span>
              </div>

              {appliedCoupon ? (
                <div className="bg-emerald-50 border border-emerald-200 p-2.5 rounded-lg flex items-center justify-between text-xs">
                  <div>
                    <span className="font-mono font-extrabold text-emerald-900">{appliedCoupon.code}</span>
                    <span className="text-emerald-700 block text-[10px]">Saved ₹{discountAmount} on this order!</span>
                  </div>
                  <button type="button" onClick={removeCoupon} className="text-red-600 font-bold text-xs hover:underline">
                    Remove
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  <form onSubmit={handleApplyCoupon} className="space-y-1.5">
                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        placeholder="e.g. NAMKEEN50"
                        value={couponCodeInput}
                        onChange={(e) => setCouponCodeInput(e.target.value.toUpperCase())}
                        className="w-full p-2 border border-stone-300 rounded-lg text-xs font-mono uppercase font-bold bg-stone-50"
                      />
                      <button type="submit" className="bg-[#8C3B1B] hover:bg-[#6e2d14] text-white font-bold text-xs px-3.5 py-2 rounded-lg shrink-0 transition">
                        Apply
                      </button>
                    </div>
                    {couponMsg && (
                      <p className={`text-[11px] font-semibold ${couponMsg.success ? 'text-emerald-600' : 'text-red-600'}`}>
                        {couponMsg.text}
                      </p>
                    )}
                  </form>

                  {/* 1-CLICK APPLY STORE COUPONS LIST */}
                  {availableCoupons.length > 0 && (
                    <div className="pt-2 border-t border-stone-100 space-y-1.5">
                      <span className="text-[10px] uppercase font-bold tracking-wider text-stone-400 block">
                        Available Store Offers:
                      </span>
                      <div className="space-y-1.5">
                        {availableCoupons.slice(0, 3).map((cp) => (
                          <div 
                            key={cp.id}
                            className="flex items-center justify-between p-2 rounded-lg bg-amber-50/70 border border-amber-200 text-xs"
                          >
                            <div className="truncate pr-2">
                              <span className="font-mono font-extrabold text-[#8C3B1B] block">{cp.code}</span>
                              <span className="text-[10px] text-stone-600 truncate block">
                                {cp.type === 'PERCENTAGE' ? `${cp.value}% OFF` : `Flat ₹${cp.value} OFF`} 
                                {cp.min_order_value ? ` (Min. ₹${cp.min_order_value})` : ''}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={async () => {
                                const res = await applyCoupon(cp.code);
                                setCouponMsg({ success: res.success, text: res.message });
                              }}
                              className="px-2.5 py-1 bg-stone-900 hover:bg-[#8C3B1B] text-white rounded font-bold text-[10px] uppercase transition shrink-0 shadow-2xs"
                            >
                              Apply
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* ORDER SUMMARY */}
            <div className="bg-white border border-stone-200 rounded-lg p-4 sm:p-6 space-y-3 shadow-2xs">
              <h2 className="font-bold text-stone-900 text-sm border-b border-stone-200 pb-2">
                Order Summary
              </h2>

              <div className="space-y-1.5 text-xs text-stone-600">
                <div className="flex justify-between">
                  <span>Subtotal ({items.length} items):</span>
                  <span className="font-bold text-stone-900">₹{cartSubtotal}</span>
                </div>

                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>Coupon ({appliedCoupon?.code}):</span>
                    <span className="font-bold">-₹{discountAmount}</span>
                  </div>
                )}

                <div className="flex justify-between">
                  <span>Shipping Fee:</span>
                  <span className="font-bold text-stone-900">
                    {shippingFee === 0 ? <span className="text-green-600">FREE</span> : `₹${shippingFee}`}
                  </span>
                </div>

                <div className="border-t border-stone-200 pt-2 flex justify-between text-sm font-extrabold text-stone-900">
                  <span>Total Amount:</span>
                  <span className="text-[#8C3B1B]">₹{cartTotal}</span>
                </div>
              </div>

              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  onClick={() => navigate('/checkout')}
                  className="vr-btn-primary w-full text-xs py-2.5 font-bold flex items-center justify-center gap-1.5"
                >
                  Proceed to Checkout
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex items-center justify-center gap-1 text-[10px] text-stone-500 pt-1">
                <ShieldCheck className="w-3.5 h-3.5 text-[#8C3B1B]" />
                Secure Checkout Guarantee
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
