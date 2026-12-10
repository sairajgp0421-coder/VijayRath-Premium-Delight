import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { DB } from '../services/db';
import { Order } from '../types';
import { CheckCircle, Home, MessageSquare, ShoppingBag } from 'lucide-react';

export const OrderConfirmation: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    async function load() {
      if (orderId) {
        let data = await DB.getOrderById(orderId);
        if (!data) {
          // Brief retry in case of asynchronous write propagation
          await new Promise(r => setTimeout(r, 600));
          data = await DB.getOrderById(orderId);
        }
        if (isMounted && data) {
          setOrder(data);
        }
      }
      if (isMounted) {
        setLoading(false);
      }
    }
    load();
    return () => {
      isMounted = false;
    };
  }, [orderId]);

  const handleShareToWhatsApp = () => {
    if (!order) return;
    const cleanPhone = (order.shipping_address?.phone || order.customer_phone || '').replace(/[^0-9]/g, '');
    const phone = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;

    const itemsList = (order.items || [])
      .map(it => `• ${it.product_name} (${it.weight_label || 'Standard'}) x ${it.quantity} = ₹${it.total_price}`)
      .join('\n');

    const addressText = order.shipping_address
      ? `${order.shipping_address.address_line1 || ''}, ${order.shipping_address.city || ''} - ${order.shipping_address.pincode || ''}`
      : 'Local Store Delivery';

    const message = `Namaste ${order.customer_name || 'Customer'}! 🙏\nThank you for ordering with *VijayRath Premium Delights*! ✨\n\n🧾 *ORDER CONFIRMATION & BILL RECEIPT*\n━━━━━━━━━━━━━━━━━━━━\n📌 *Order Ref:* #${order.order_number}\n📅 *Date:* ${new Date(order.created_at || Date.now()).toLocaleString()}\n💳 *Payment Method:* ${order.payment_method}\n💰 *Payment Status:* ${order.payment_status}\n━━━━━━━━━━━━━━━━━━━━\n🛒 *ITEMS ORDERED:*\n${itemsList}\n━━━━━━━━━━━━━━━━━━━━\n💵 *Subtotal:* ₹${order.subtotal}\n🚚 *Shipping:* ${order.shipping_fee === 0 ? 'FREE' : `₹${order.shipping_fee}`}\n⭐ *Total Amount:* ₹${order.total_amount}\n━━━━━━━━━━━━━━━━━━━━\n📍 *Delivery Address:*\n${addressText}\n\n🛵 *Direct Delivery by VijayRath Team*\n📄 *View Order Details:* ${window.location.origin}/order-confirmation/${order.id}\n\nThank you for choosing VijayRath! 🌟`;

    const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] py-16 px-4 text-center text-stone-500 text-sm font-sans">
        Retrieving order receipt...
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] py-16 px-4 text-center space-y-4 font-sans">
        <h1 className="text-xl font-bold text-stone-800">Order Record Not Found</h1>
        <p className="text-xs text-stone-500">We couldn't locate this order ID in our database.</p>
        <Link to="/" className="vr-btn-primary text-xs inline-flex items-center gap-1.5">
          <Home className="w-4 h-4" />
          <span>Go to Home Page</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6] py-6 sm:py-10 px-3 sm:px-8 font-sans">
      <div className="max-w-3xl mx-auto space-y-6">
        
        {/* Main Confirmed Card Header with Logo */}
        <div className="bg-white border border-stone-200 rounded-2xl p-6 sm:p-8 text-center space-y-4 shadow-sm">
          {/* Brand Logo */}
          <div className="flex justify-center">
            <img 
              src="/admin-logo-cropped.png" 
              alt="VijayRath Premium Delights" 
              className="h-16 w-auto object-contain"
            />
          </div>

          {/* Green Check Circle Badge */}
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center ring-8 ring-emerald-50">
            <CheckCircle className="w-10 h-10" />
          </div>

          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-black text-stone-900 tracking-tight">
              Order Confirmed!
            </h1>
            <p className="text-xs sm:text-sm text-stone-600 max-w-md mx-auto">
              Thank you for ordering with <strong>VijayRath Premium Delights</strong>. Your order has been registered in our database and our team is preparing your fresh namkeen and sweets.
            </p>
          </div>

          {/* Order Reference Badge */}
          <div className="inline-flex items-center gap-2 bg-amber-50 border border-amber-300/80 px-4 py-2 rounded-xl text-xs font-extrabold text-[#8C3B1B] shadow-2xs">
            <span>Order Reference Number:</span>
            <span className="font-mono text-sm tracking-wide">{order.order_number}</span>
          </div>

          {/* WhatsApp Bill Delivery Button */}
          <div className="flex items-center justify-center pt-2">
            <button
              type="button"
              onClick={handleShareToWhatsApp}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs sm:text-sm font-extrabold transition shadow-md hover:shadow-lg"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Get Bill &amp; Order on WhatsApp</span>
            </button>
          </div>
        </div>

        {/* Order Details Breakdown Card */}
        <div className="bg-white border border-stone-200 rounded-2xl p-6 space-y-6 shadow-sm">
          {/* Header Metadata */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 border-b border-stone-200 pb-4 text-xs">
            <div>
              <span className="text-stone-400 font-semibold block text-[11px] uppercase tracking-wider">Date &amp; Time</span>
              <span className="font-bold text-stone-900 mt-0.5 block">{new Date(order.created_at).toLocaleString()}</span>
            </div>
            <div>
              <span className="text-stone-400 font-semibold block text-[11px] uppercase tracking-wider">Payment Method</span>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="font-bold text-stone-900">{order.payment_method}</span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                  order.payment_status === 'PAID'
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                    : 'bg-amber-100 text-amber-800 border border-amber-300'
                }`}>
                  {order.payment_status}
                </span>
              </div>
              {order.gateway_payment_id && (
                <span className="text-[10px] text-stone-400 font-mono block mt-0.5">
                  Ref: {order.gateway_payment_id}
                </span>
              )}
            </div>
            <div>
              <span className="text-stone-400 font-semibold block text-[11px] uppercase tracking-wider">Order Status</span>
              <span className="px-2.5 py-0.5 rounded-full font-bold bg-amber-100 text-[#8C3B1B] text-[11px] inline-block mt-0.5 border border-amber-200">
                {(order.status || 'ORDER_PLACED').replace('_', ' ')}
              </span>
            </div>
          </div>

          {/* Shipping Address */}
          <div>
            <h2 className="font-extrabold text-stone-900 text-xs uppercase tracking-wider mb-2">
              Delivery Address:
            </h2>
            <div className="bg-stone-50 p-3.5 rounded-xl border border-stone-200 text-xs text-stone-700 space-y-0.5">
              <p className="font-bold text-stone-900">
                {order.shipping_address?.full_name || order.customer_name} ({order.shipping_address?.phone || order.customer_phone})
              </p>
              <p>{order.shipping_address?.address_line1 || ''} {order.shipping_address?.address_line2 || ''}</p>
              <p>
                {order.shipping_address?.city || ''}{order.shipping_address?.state ? `, ${order.shipping_address.state}` : ''} {order.shipping_address?.pincode ? `- ${order.shipping_address.pincode}` : ''}
              </p>
              <p className="text-[11px] text-emerald-700 font-semibold pt-1">
                🛵 Delivery: Direct Delivery by VijayRath Delivery Team
              </p>
            </div>
          </div>

          {/* Purchased Items List */}
          <div>
            <h2 className="font-extrabold text-stone-900 text-xs uppercase tracking-wider mb-3">
              Items Ordered ({(order.items || []).length}):
            </h2>
            <div className="space-y-3">
              {(order.items || []).map((item, idx) => (
                <div key={idx} className="flex items-center justify-between text-xs border-b border-stone-100 pb-2.5">
                  <div className="flex items-center gap-3">
                    {item.product_image ? (
                      <img 
                        src={item.product_image} 
                        alt="" 
                        className="w-12 h-12 rounded-lg object-cover border border-stone-200 shadow-2xs" 
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-lg bg-amber-50 border border-stone-200 flex items-center justify-center text-xs font-bold text-[#8C3B1B]">
                        VR
                      </div>
                    )}
                    <div>
                      <p className="font-bold text-stone-900 text-sm">{item.product_name}</p>
                      <p className="text-stone-500 text-[11px]">
                        {item.weight_label ? `Weight: ${item.weight_label} • ` : ''}Qty: {item.quantity}
                      </p>
                    </div>
                  </div>
                  <span className="font-extrabold text-stone-900 text-sm">₹{item.total_price}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Price Totals */}
          <div className="border-t border-stone-200 pt-4 space-y-2 text-xs text-stone-600 max-w-xs ml-auto">
            <div className="flex justify-between">
              <span>Subtotal:</span>
              <span className="font-bold text-stone-900">₹{order.subtotal}</span>
            </div>
            {order.discount_amount ? (
              <div className="flex justify-between text-emerald-600 font-bold">
                <span>Discount ({order.coupon_code}):</span>
                <span>-₹{order.discount_amount}</span>
              </div>
            ) : null}
            <div className="flex justify-between">
              <span>Delivery Fee:</span>
              <span className="font-bold text-stone-900">
                {order.shipping_fee === 0 ? <span className="text-emerald-700">FREE</span> : `₹${order.shipping_fee}`}
              </span>
            </div>
            <div className="border-t border-stone-200 pt-2 flex justify-between text-base font-black text-stone-900">
              <span>Total Paid:</span>
              <span className="text-[#8C3B1B]">₹{order.total_amount}</span>
            </div>
          </div>
        </div>

        {/* PROMINENT BOTTOM NAVIGATION CTAS */}
        <div className="bg-white border border-stone-200 rounded-2xl p-5 shadow-sm space-y-3 text-center">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            {/* Prominent Go to Home Page Button */}
            <Link 
              to="/" 
              className="w-full sm:w-auto min-w-[220px] inline-flex items-center justify-center gap-2 px-8 py-3.5 bg-[#8C3B1B] hover:bg-[#722F15] text-white rounded-xl text-xs sm:text-sm font-black uppercase tracking-wider shadow-md hover:shadow-lg transition"
            >
              <Home className="w-4 h-4 text-amber-300" />
              <span>Go to Home Page</span>
            </Link>

            {/* Continue Shopping */}
            <Link 
              to="/products" 
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-xl text-xs sm:text-sm font-bold transition border border-stone-200"
            >
              <ShoppingBag className="w-4 h-4 text-stone-600" />
              <span>Continue Shopping</span>
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
};
