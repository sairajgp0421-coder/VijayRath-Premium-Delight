import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { DB } from '../../services/db';
import { Order, OrderStatus } from '../../types';
import { Package, Eye, RefreshCw, ArrowLeft, Printer, ShoppingBag } from 'lucide-react';
import { InvoiceModal } from '../../components/InvoiceModal';

export const MyOrders: React.FC = () => {
  const { user } = useAuth();
  const { reorderItems } = useCart();
  const navigate = useNavigate();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<string>('ALL');
  const [selectedInvoiceOrder, setSelectedInvoiceOrder] = useState<Order | null>(null);
  const [reorderingId, setReorderingId] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      if (user) {
        const data = await DB.getOrdersByUserId(user.id);
        setOrders(data);
      }
      setLoading(false);
    }
    load();
  }, [user]);

  const handleReorder = async (order: Order) => {
    setReorderingId(order.id);
    const count = await reorderItems(order.items);
    setReorderingId(null);
    if (count > 0) {
      alert(`Success! Added ${count} items from Order ${order.order_number} to your cart.`);
      navigate('/cart');
    } else {
      alert('Items from this order are currently out of stock or unavailable.');
    }
  };

  const filteredOrders = orders.filter((o) => {
    if (activeFilter === 'ALL') return true;
    return o.status === activeFilter;
  });

  const getStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case 'ORDER_PLACED':
        return 'bg-blue-100 text-blue-800';
      case 'CONFIRMED':
        return 'bg-indigo-100 text-indigo-800';
      case 'PROCESSING':
        return 'bg-amber-100 text-amber-800';
      case 'READY_DISPATCHED':
        return 'bg-purple-100 text-purple-800';
      case 'DELIVERED':
        return 'bg-green-100 text-green-800';
      case 'CANCELLED':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-stone-100 text-stone-700';
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] py-4 sm:py-8 px-3 sm:px-8 font-sans">
      <div className="max-w-5xl mx-auto space-y-4 sm:space-y-6">
        {/* Navigation Action: Back to Store */}
        <div>
          <Link
            to="/products"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-[#8C3B1B] hover:bg-[#6e2d14] px-3.5 py-1.5 rounded-lg shadow-2xs transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Store</span>
          </Link>
        </div>

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-4">
          <div>
            <h1 className="text-2xl font-extrabold text-stone-900">My Orders & Tracking</h1>
            <p className="text-xs text-stone-500">Track, review, re-order, and download invoices for all your Vijayrath purchases</p>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {['ALL', 'ORDER_PLACED', 'CONFIRMED', 'PROCESSING', 'READY_DISPATCHED', 'DELIVERED', 'CANCELLED'].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setActiveFilter(status)}
                className={`px-3 py-1 text-xs font-bold rounded border ${
                  activeFilter === status
                    ? 'bg-[#8C3B1B] text-white border-[#8C3B1B]'
                    : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-50'
                }`}
              >
                {status === 'ALL' ? 'All Orders' : status.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="bg-white border border-stone-200 rounded-lg p-12 text-center text-stone-500 text-sm">
            Loading order history...
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="bg-white border border-stone-200 rounded-lg p-12 text-center space-y-4">
            <Package className="w-12 h-12 text-stone-400 mx-auto" />
            <h2 className="text-lg font-bold text-stone-800">No Orders Recorded</h2>
            <p className="text-xs text-stone-500 max-w-sm mx-auto">
              You haven't placed any orders matching this status yet.
            </p>
            <Link to="/products" className="vr-btn-primary text-xs inline-block">
              Explore Fresh Snacks
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((order) => (
              <div key={order.id} className="bg-white border border-stone-200 rounded-lg p-5 space-y-4 shadow-2xs hover:border-stone-300 transition">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-100 pb-3 text-xs">
                  <div>
                    <span className="font-bold text-stone-900 text-sm">{order.order_number}</span>
                    <span className="text-stone-400 block sm:inline sm:ml-3">
                      Date: {new Date(order.created_at).toLocaleDateString()}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className={`px-2.5 py-1 text-[11px] font-bold rounded ${getStatusBadge(order.status)}`}>
                      {order.status.replace('_', ' ')}
                    </span>
                    <span className="font-extrabold text-stone-900 text-sm">₹{order.total_amount}</span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3 overflow-x-auto py-1">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-2 bg-stone-50 p-2 rounded border border-stone-100 shrink-0 text-xs">
                        <img src={item.product_image} alt="" className="w-8 h-8 rounded object-cover" />
                        <div>
                          <p className="font-bold text-stone-800 text-[11px] truncate max-w-[120px]">{item.product_name}</p>
                          <p className="text-stone-400 text-[10px]">{item.weight_label} x {item.quantity}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center gap-2 shrink-0 flex-wrap sm:flex-nowrap">
                    <button
                      type="button"
                      onClick={() => handleReorder(order)}
                      disabled={reorderingId === order.id}
                      className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded text-xs font-bold transition flex items-center gap-1.5 shadow-2xs"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${reorderingId === order.id ? 'animate-spin' : ''}`} />
                      Re-Order
                    </button>

                    <button
                      type="button"
                      onClick={() => setSelectedInvoiceOrder(order)}
                      className="px-3 py-1.5 bg-stone-900 hover:bg-stone-800 text-white rounded text-xs font-bold transition flex items-center gap-1.5 shadow-2xs"
                      title="View & Print Official Thermal POS Bill"
                    >
                      <Printer className="w-3.5 h-3.5 text-amber-400" />
                      Print Bill
                    </button>

                    <Link
                      to={`/user/orders/${order.id}`}
                      className="vr-btn-secondary text-xs shrink-0 py-1.5 px-3 flex items-center justify-center gap-1.5"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Track Timeline
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Invoice Receipt Modal */}
      {selectedInvoiceOrder && (
        <InvoiceModal
          order={selectedInvoiceOrder}
          onClose={() => setSelectedInvoiceOrder(null)}
        />
      )}
    </div>
  );
};
