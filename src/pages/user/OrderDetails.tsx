import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { DB } from '../../services/db';
import { Order, OrderStatus } from '../../types';
import { ArrowLeft, Clock, CheckCircle2, Star, RefreshCw, Printer } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { InvoiceModal } from '../../components/InvoiceModal';

export const OrderDetails: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const { reorderItems } = useCart();
  const navigate = useNavigate();

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [isReordering, setIsReordering] = useState(false);

  useEffect(() => {
    async function load() {
      if (orderId) {
        const data = await DB.getOrderById(orderId);
        if (data) setOrder(data);
      }
      setLoading(false);
    }
    load();
  }, [orderId]);

  const handleReorder = async () => {
    if (!order) return;
    setIsReordering(true);
    const count = await reorderItems(order.items);
    setIsReordering(false);
    if (count > 0) {
      alert(`Added ${count} items from Order ${order.order_number} to your cart.`);
      navigate('/cart');
    } else {
      alert('Items from this order are currently unavailable or out of stock.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] py-16 px-4 text-center text-stone-500 text-sm font-mono">
        Loading order tracking timeline...
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] py-16 px-4 text-center space-y-4 font-sans">
        <h1 className="text-xl font-bold text-stone-800">Order Not Found</h1>
        <Link to="/user/orders" className="vr-btn-primary text-xs">
          Back to My Orders
        </Link>
      </div>
    );
  }

  const steps: OrderStatus[] = ['ORDER_PLACED', 'CONFIRMED', 'PROCESSING', 'READY_DISPATCHED', 'DELIVERED'];
  const currentStepIdx = order.status === 'CANCELLED' ? -1 : steps.indexOf(order.status);

  return (
    <div className="min-h-screen bg-[#FAF9F6] py-10 px-4 sm:px-8 font-sans">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center gap-2 flex-wrap">
          <Link to="/products" className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-[#8C3B1B] hover:bg-[#6e2d14] px-3.5 py-1.5 rounded-lg shadow-2xs transition">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Store</span>
          </Link>
          <Link to="/user/orders" className="inline-flex items-center gap-1 text-xs font-medium text-stone-600 hover:text-stone-900 bg-white hover:bg-stone-50 px-3 py-1.5 rounded-lg border border-stone-200 transition">
            Back to My Orders
          </Link>
        </div>

        <div className="bg-white border border-stone-200 rounded-lg p-6 sm:p-8 space-y-8 shadow-xs">
          {/* HEADER */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-4">
            <div>
              <span className="text-xs text-stone-400 block font-mono">ORDER REFERENCE</span>
              <h1 className="text-2xl font-extrabold text-stone-900">{order.order_number}</h1>
              <p className="text-xs text-stone-500">Placed on: {new Date(order.created_at).toLocaleString()}</p>
            </div>

            <div className="flex items-center gap-2.5 flex-wrap">
              <span className={`px-3 py-1.5 text-xs font-bold rounded ${
                order.status === 'DELIVERED' ? 'bg-green-100 text-green-800' :
                order.status === 'CANCELLED' ? 'bg-red-100 text-red-800' :
                'bg-amber-100 text-[#8C3B1B]'
              }`}>
                {order.status.replace('_', ' ')}
              </span>

              <button
                type="button"
                onClick={handleReorder}
                disabled={isReordering}
                className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded text-xs font-bold transition flex items-center gap-1.5 shadow-2xs"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isReordering ? 'animate-spin' : ''}`} />
                Re-Order Items
              </button>

              <button
                type="button"
                onClick={() => setShowInvoiceModal(true)}
                className="px-3.5 py-1.5 bg-[#8C3B1B] hover:bg-[#722F15] text-white rounded text-xs font-bold transition flex items-center gap-1.5 shadow-2xs"
                title="View & Print Official GST Tax Invoice"
              >
                <Printer className="w-3.5 h-3.5 text-amber-200" />
                Print / Save Invoice
              </button>
            </div>
          </div>

          {/* STEP-BY-STEP ORDER LIFECYCLE TIMELINE PROGRESS */}
          {order.status !== 'CANCELLED' ? (
            <div className="bg-stone-50 border border-stone-200 rounded-lg p-6 space-y-4">
              <h2 className="text-xs font-bold text-stone-900 uppercase tracking-wider">Order Progress Timeline:</h2>
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 relative">
                {steps.map((st, idx) => {
                  const isCompleted = idx <= currentStepIdx;
                  return (
                    <div key={st} className="flex flex-col items-center text-center space-y-1 z-10">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs border ${
                        isCompleted ? 'bg-[#8C3B1B] text-white border-[#8C3B1B]' : 'bg-white text-stone-400 border-stone-300'
                      }`}>
                        {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                      </div>
                      <span className={`text-[11px] font-bold ${isCompleted ? 'text-stone-900' : 'text-stone-400'}`}>
                        {st.replace('_', ' ')}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded text-xs font-bold">
              This order has been CANCELLED and any charged amount is processed according to business return rules.
            </div>
          )}

          {/* ADDRESS & PAYMENT INFO */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-stone-700">
            <div className="bg-stone-50 p-4 rounded border border-stone-200 space-y-1">
              <h2 className="font-bold text-stone-900 text-sm mb-2 border-b border-stone-200 pb-1">Shipping Address</h2>
              <p className="font-bold">{order.shipping_address.full_name}</p>
              <p>{order.shipping_address.address_line1}</p>
              <p>{order.shipping_address.city}, {order.shipping_address.state} - {order.shipping_address.pincode}</p>
              <p className="pt-2 text-stone-500">Phone: {order.shipping_address.phone}</p>
            </div>

            <div className="bg-stone-50 p-4 rounded border border-stone-200 space-y-1">
              <h2 className="font-bold text-stone-900 text-sm mb-2 border-b border-stone-200 pb-1">Payment & Order Notes</h2>
              <p><span className="font-bold">Payment Method:</span> {order.payment_method}</p>
              <p>
                <span className="font-bold">Payment Status:</span>{' '}
                <span className={`font-bold px-1.5 py-0.5 rounded text-[10px] ${
                  order.payment_status === 'PAID' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                }`}>
                  {order.payment_status}
                </span>
              </p>
              {order.gateway_payment_id && (
                <p><span className="font-bold">Transaction Ref:</span> <span className="font-mono text-stone-600">{order.gateway_payment_id}</span></p>
              )}
              {order.payment_verified_at && (
                <p><span className="font-bold">Verified At:</span> {new Date(order.payment_verified_at).toLocaleString()}</p>
              )}
              {order.coupon_code && <p><span className="font-bold text-emerald-700">Applied Coupon:</span> {order.coupon_code} (-₹{order.discount_amount})</p>}
              {order.notes && <p><span className="font-bold">Notes:</span> {order.notes}</p>}
            </div>
          </div>

          {/* ORDER ITEMS TABLE WITH REVIEW LINKS */}
          <div>
            <h2 className="font-bold text-stone-900 text-sm mb-3">Itemized Order Summary</h2>
            <div className="divide-y divide-stone-100 border border-stone-200 rounded overflow-hidden">
              {order.items.map((item, idx) => (
                <div key={idx} className="p-4 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-3">
                    <img src={item.product_image} alt="" className="w-12 h-12 rounded border border-stone-200 object-cover" />
                    <div>
                      <p className="font-bold text-stone-900 text-sm">{item.product_name}</p>
                      <p className="text-stone-500">Weight Pack: {item.weight_label} • Unit Price: ₹{item.unit_price} • Qty: {item.quantity}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4">
                    <span className="font-black text-[#8C3B1B] text-sm">₹{item.total_price}</span>

                    {/* Review Button if order is DELIVERED */}
                    {order.status === 'DELIVERED' && (
                      <Link
                        to={`/products/${item.product_id}`}
                        className="bg-amber-50 hover:bg-amber-100 text-[#8C3B1B] font-bold px-3 py-1.5 rounded border border-amber-200 text-xs flex items-center gap-1"
                      >
                        <Star className="w-3.5 h-3.5 fill-amber-400" />
                        Write Review
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* STATUS HISTORY AUDIT LOG */}
          <div className="space-y-3 pt-2">
            <h3 className="font-bold text-stone-900 text-xs uppercase tracking-wider flex items-center gap-2">
              <Clock className="w-4 h-4 text-stone-500" />
              Status Change History Log
            </h3>
            <div className="border-l-2 border-stone-200 ml-2 pl-4 space-y-3 text-xs">
              {order.status_history?.map((sh, idx) => (
                <div key={idx} className="relative">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#8C3B1B] absolute -left-[21px] top-1"></div>
                  <p className="font-bold text-stone-900">{sh.new_status.replace('_', ' ')}</p>
                  <p className="text-[11px] text-stone-500">{sh.changed_by}</p>
                  <p className="text-[10px] font-mono text-stone-400">{new Date(sh.timestamp).toLocaleString()}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {showInvoiceModal && (
        <InvoiceModal
          order={order}
          onClose={() => setShowInvoiceModal(false)}
        />
      )}
    </div>
  );
};
