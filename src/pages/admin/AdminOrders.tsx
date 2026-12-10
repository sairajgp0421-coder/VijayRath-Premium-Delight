import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { DB } from '../../services/db';
import { Order, OrderStatus } from '../../types';
import { 
  Search, Filter, Eye, Clock, X, Download, Printer,
  MessageSquare, Send, Smartphone, Truck, CheckCircle2
} from 'lucide-react';
import { exportToCSV } from '../../utils/exportCSV';
import { InvoiceModal } from '../../components/InvoiceModal';

export const AdminOrders: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialSearch = searchParams.get('search') || searchParams.get('id') || '';

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(initialSearch);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showInvoiceOrder, setShowInvoiceOrder] = useState<Order | null>(null);
  const [updating, setUpdating] = useState(false);
  const [statusNotes, setStatusNotes] = useState('');
  const [riderInfo, setRiderInfo] = useState('');
  const [customWhatsAppMsg, setCustomWhatsAppMsg] = useState('');

  const sendCustomerWhatsApp = (
    order: Order,
    type: 'CONFIRMED' | 'DISPATCHED' | 'DELIVERED' | 'CUSTOM' = 'CONFIRMED',
    customMsg: string = '',
    riderDetails: string = ''
  ) => {
    const cleanPhone = (order.customer_phone || '').replace(/[^0-9]/g, '');
    const phone = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;

    let msg = '';
    if (type === 'CONFIRMED') {
      msg = `Namaste ${order.customer_name}! 🙏\n\nYour order *#${order.order_number}* with *VijayRath Premium Delights* is confirmed!\n\n📦 *Order Total:* ₹${order.total_amount}\n💳 *Payment Status:* ${order.payment_status} (${order.payment_method})\n📍 *Delivery Address:* ${order.shipping_address.address_line1}, ${order.shipping_address.city} - ${order.shipping_address.pincode}\n\nOur VijayRath team is preparing your fresh namkeen & sweets for direct delivery.\n\nThank you for choosing VijayRath! 🌟`;
    } else if (type === 'DISPATCHED') {
      const deliveryBoy = riderDetails ? `\n🛵 *Delivery Person:* ${riderDetails}` : '\n🛵 *Delivered Directly By:* VijayRath Team';
      const codNote = (order.payment_method === 'Cash on Delivery' || order.payment_status !== 'PAID') 
        ? `\n💵 *Amount to Pay:* ₹${order.total_amount}` 
        : '\n✅ *Payment:* Already Paid Online';
      msg = `Namaste ${order.customer_name}! 🚀\n\nGreat news! Your VijayRath order *#${order.order_number}* is *OUT FOR DELIVERY*!${deliveryBoy}${codNote}\n📍 *Destination:* ${order.shipping_address.address_line1}, ${order.shipping_address.city}\n\nPlease keep your phone reachable. Our delivery person will arrive shortly.\n\nVijayRath Premium Delights ✨`;
    } else if (type === 'DELIVERED') {
      msg = `Namaste ${order.customer_name}! 🎁\n\nYour VijayRath order *#${order.order_number}* has been successfully delivered by our team!\n\nWe hope you and your family love the taste! Please share your valuable review with us.\n\nHave a delightful day! 😊\n*VijayRath Premium Delights*`;
    } else {
      msg = `Namaste ${order.customer_name}! Regarding your VijayRath order *#${order.order_number}*:\n\n${customMsg}\n\n- VijayRath Premium Delights`;
    }

    const url = `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank');
  };

  useEffect(() => {
    async function load() {
      const data = await DB.getOrders();
      setOrders(data);
      if (initialSearch) {
        const found = data.find(o => o.id === initialSearch || o.order_number === initialSearch);
        if (found) setSelectedOrder(found);
      }
      setLoading(false);
    }
    load();
  }, [initialSearch]);

  const handleExportCSV = () => {
    exportToCSV('Vijayrath_Orders_Report', filteredOrders, [
      { header: 'Order Number', accessor: o => o.order_number },
      { header: 'Date', accessor: o => new Date(o.created_at).toLocaleDateString() },
      { header: 'Customer Name', accessor: o => o.customer_name },
      { header: 'Customer Email', accessor: o => o.customer_email },
      { header: 'Phone', accessor: o => o.customer_phone },
      { header: 'City', accessor: o => o.shipping_address.city },
      { header: 'Subtotal (INR)', accessor: o => o.subtotal },
      { header: 'Discount (INR)', accessor: o => o.discount_amount || 0 },
      { header: 'Total (INR)', accessor: o => o.total_amount },
      { header: 'Status', accessor: o => o.status },
      { header: 'Payment Method', accessor: o => o.payment_method }
    ]);
  };

  const refreshOrders = async () => {
    const data = await DB.getOrders();
    setOrders(data);
    if (selectedOrder) {
      const updatedSel = data.find(o => o.id === selectedOrder.id);
      if (updatedSel) setSelectedOrder(updatedSel);
    }
  };

  const handleStatusUpdate = async (targetOrder: Order, nextStatus: OrderStatus) => {
    setUpdating(true);
    try {
      await DB.updateOrderStatus(targetOrder.id, nextStatus, 'Store Admin', statusNotes);
      setStatusNotes('');
      await refreshOrders();
      alert(`Order #${targetOrder.order_number} status updated to ${nextStatus.replace('_', ' ')}!`);
    } catch (err: any) {
      alert(err.message || 'Failed to update order status');
    } finally {
      setUpdating(false);
    }
  };

  const filteredOrders = orders.filter(o => {
    const matchesSearch = 
      o.order_number.toLowerCase().includes(search.toLowerCase()) ||
      o.customer_name.toLowerCase().includes(search.toLowerCase()) ||
      o.customer_email.toLowerCase().includes(search.toLowerCase()) ||
      o.id.toLowerCase().includes(search.toLowerCase());
    
    const matchesStatus = statusFilter === 'ALL' || o.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case 'ORDER_PLACED':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'CONFIRMED':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      case 'PROCESSING':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'READY_DISPATCHED':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'DELIVERED':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'CANCELLED':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  if (loading) return <div className="p-8 text-center text-xs text-slate-400 font-mono">Loading Orders...</div>;

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Order Lifecycle & Tracking</h1>
          <p className="text-xs text-slate-500">Search, filter, view order history, export reports, and print invoices</p>
        </div>

        <button
          type="button"
          onClick={handleExportCSV}
          className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold transition flex items-center gap-2 shadow-2xs self-start sm:self-auto"
        >
          <Download className="w-4 h-4" />
          Export Orders to CSV
        </button>
      </div>

      {/* FILTER & SEARCH BAR */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by Order #, Customer Name or Email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:border-slate-400"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
          <Filter className="w-4 h-4 text-slate-400 shrink-0" />
          <span className="font-bold text-slate-500 shrink-0">Filter Status:</span>
          {['ALL', 'ORDER_PLACED', 'CONFIRMED', 'PROCESSING', 'READY_DISPATCHED', 'DELIVERED', 'CANCELLED'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition shrink-0 ${
                statusFilter === st 
                  ? 'bg-slate-900 text-white shadow-2xs' 
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st === 'ALL' ? 'All Orders' : st.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* ORDERS DATA TABLE */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px] tracking-wider">
                <th className="p-4">Order Number</th>
                <th className="p-4">Customer Details</th>
                <th className="p-4">Items Count</th>
                <th className="p-4">Total Amount</th>
                <th className="p-4">Payment</th>
                <th className="p-4">Status</th>
                <th className="p-4">Date</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-400">
                    No orders matching search criteria.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((o) => (
                  <tr key={o.id} className="hover:bg-slate-50/80 transition">
                    <td className="p-4">
                      <span className="font-mono font-bold text-slate-900 block">{o.order_number}</span>
                      <span className="text-[10px] text-slate-400 font-mono">{o.id}</span>
                    </td>
                    <td className="p-4">
                      <p className="font-bold text-slate-900">{o.customer_name}</p>
                      <p className="text-[11px] text-slate-500">{o.customer_email}</p>
                      <p className="text-[10px] text-slate-400">{o.customer_phone}</p>
                    </td>
                    <td className="p-4 font-bold text-slate-700">
                      {o.items?.length || 0} Pack(s)
                    </td>
                    <td className="p-4 font-black text-slate-900">
                      ₹{o.total_amount}
                      {o.discount_amount ? (
                        <span className="block text-[10px] text-emerald-600 font-medium">
                          Saved ₹{o.discount_amount} ({o.coupon_code})
                        </span>
                      ) : null}
                    </td>
                    <td className="p-4">
                      <span className="font-semibold text-slate-700 block">{o.payment_method}</span>
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${
                        o.payment_status === 'PAID' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'
                      }`}>
                        {o.payment_status}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border ${getStatusBadge(o.status)}`}>
                        {o.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="p-4 font-mono text-[11px] text-slate-500">
                      {new Date(o.created_at).toLocaleDateString()}
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-1.5 flex-wrap">
                        {/* 1-Click WhatsApp Quick Update */}
                        <button
                          type="button"
                          onClick={() => sendCustomerWhatsApp(o, o.status === 'READY_DISPATCHED' ? 'DISPATCHED' : o.status === 'DELIVERED' ? 'DELIVERED' : 'CONFIRMED')}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-2.5 py-1.5 rounded-lg text-xs flex items-center gap-1 shadow-2xs transition"
                          title="Send One-Click WhatsApp Update to Customer"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span>WhatsApp</span>
                        </button>

                        {/* 1-Click Quick Print Invoice / Bill */}
                        <button
                          type="button"
                          onClick={() => setShowInvoiceOrder(o)}
                          className="bg-slate-900 hover:bg-black text-white font-bold px-2.5 py-1.5 rounded-lg text-xs flex items-center gap-1 shadow-2xs transition"
                          title="1-Click Print A4 GST Invoice & Thermal POS Receipt"
                        >
                          <Printer className="w-3.5 h-3.5 text-amber-300" />
                          <span>Print Bill</span>
                        </button>

                        {/* Order Details & Workflow */}
                        <button
                          type="button"
                          onClick={() => setSelectedOrder(o)}
                          className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold px-3 py-1.5 rounded-lg text-xs flex items-center gap-1.5 transition border border-slate-200"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Details</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ORDER DETAILS & STATUS UPDATE MODAL */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-3xl w-full p-6 space-y-6 shadow-xl max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block">ORDER DETAILS & TIMELINE</span>
                <h2 className="text-xl font-black text-slate-900">Order #{selectedOrder.order_number}</h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowInvoiceOrder(selectedOrder)}
                  className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-3 py-1.5 rounded-lg text-xs flex items-center gap-1.5 shadow-2xs transition"
                  title="Print Thermal POS Bill"
                >
                  <Printer className="w-3.5 h-3.5 text-amber-400" />
                  Print POS Bill
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="p-1.5 text-slate-400 hover:text-slate-900 rounded-lg transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Quick Status Bar & Actions */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="text-xs text-slate-500 font-semibold block">Current Lifecycle Status:</span>
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black border mt-1 ${getStatusBadge(selectedOrder.status)}`}>
                    {selectedOrder.status.replace('_', ' ')}
                  </span>
                </div>

                {/* Transition Action Buttons */}
                <div className="flex flex-wrap items-center gap-2">
                  {selectedOrder.status === 'ORDER_PLACED' && (
                    <>
                      <button
                        type="button"
                        disabled={updating}
                        onClick={() => handleStatusUpdate(selectedOrder, 'CONFIRMED')}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-3 py-1.5 rounded-lg text-xs"
                      >
                        Confirm Order
                      </button>
                      <button
                        type="button"
                        disabled={updating}
                        onClick={() => handleStatusUpdate(selectedOrder, 'CANCELLED')}
                        className="bg-rose-600 hover:bg-rose-700 text-white font-bold px-3 py-1.5 rounded-lg text-xs"
                      >
                        Cancel Order
                      </button>
                    </>
                  )}

                  {selectedOrder.status === 'CONFIRMED' && (
                    <>
                      <button
                        type="button"
                        disabled={updating}
                        onClick={() => handleStatusUpdate(selectedOrder, 'PROCESSING')}
                        className="bg-amber-600 hover:bg-amber-700 text-white font-bold px-3 py-1.5 rounded-lg text-xs"
                      >
                        Start Processing
                      </button>
                      <button
                        type="button"
                        disabled={updating}
                        onClick={() => handleStatusUpdate(selectedOrder, 'CANCELLED')}
                        className="bg-rose-600 hover:bg-rose-700 text-white font-bold px-3 py-1.5 rounded-lg text-xs"
                      >
                        Cancel Order
                      </button>
                    </>
                  )}

                  {selectedOrder.status === 'PROCESSING' && (
                    <button
                      type="button"
                      disabled={updating}
                      onClick={() => handleStatusUpdate(selectedOrder, 'READY_DISPATCHED')}
                      className="bg-purple-600 hover:bg-purple-700 text-white font-bold px-3 py-1.5 rounded-lg text-xs"
                    >
                      Mark Dispatched
                    </button>
                  )}

                  {selectedOrder.status === 'READY_DISPATCHED' && (
                    <button
                      type="button"
                      disabled={updating}
                      onClick={() => handleStatusUpdate(selectedOrder, 'DELIVERED')}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-1.5 rounded-lg text-xs"
                    >
                      Mark Delivered
                    </button>
                  )}
                </div>
              </div>

              {/* Status Note input */}
              {selectedOrder.status !== 'DELIVERED' && selectedOrder.status !== 'CANCELLED' && (
                <div className="pt-2">
                  <input
                    type="text"
                    placeholder="Optional admin note for this status update..."
                    value={statusNotes}
                    onChange={(e) => setStatusNotes(e.target.value)}
                    className="w-full text-xs p-2 border border-slate-200 rounded-lg bg-white"
                  />
                </div>
              )}
            </div>

            {/* Customer & Address Details Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="bg-white border border-slate-200 p-4 rounded-xl space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-400 uppercase text-[10px] tracking-wider block">Customer Info</span>
                  <button
                    type="button"
                    onClick={() => sendCustomerWhatsApp(selectedOrder, 'CONFIRMED')}
                    className="text-emerald-700 hover:text-emerald-800 font-bold text-[11px] flex items-center gap-1 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200"
                  >
                    <MessageSquare className="w-3 h-3 text-emerald-600" />
                    <span>WhatsApp</span>
                  </button>
                </div>
                <p className="font-bold text-slate-900 text-sm">{selectedOrder.customer_name}</p>
                <p className="text-slate-600">{selectedOrder.customer_email}</p>
                <p className="text-slate-600 font-mono">{selectedOrder.customer_phone}</p>
              </div>

              <div className="bg-white border border-slate-200 p-4 rounded-xl space-y-1">
                <span className="font-bold text-slate-400 uppercase text-[10px] tracking-wider block">Shipping Address</span>
                <p className="font-bold text-slate-900">{selectedOrder.shipping_address.full_name}</p>
                <p className="text-slate-600">{selectedOrder.shipping_address.address_line1}, {selectedOrder.shipping_address.address_line2}</p>
                <p className="text-slate-600">{selectedOrder.shipping_address.city}, {selectedOrder.shipping_address.state} - {selectedOrder.shipping_address.pincode}</p>
              </div>
            </div>

            {/* Self-Delivery & WhatsApp Direct Communication Panel */}
            <div className="bg-emerald-50/60 border border-emerald-200 rounded-xl p-4 space-y-3 text-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-md bg-emerald-600 text-white flex items-center justify-center">
                    <MessageSquare className="w-3.5 h-3.5" />
                  </span>
                  <div>
                    <h4 className="font-extrabold text-slate-900 text-xs">VijayRath Self-Delivery & WhatsApp Updates</h4>
                    <p className="text-[11px] text-slate-500">Send direct WhatsApp notifications to {selectedOrder.customer_name} ({selectedOrder.customer_phone})</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowInvoiceOrder(selectedOrder)}
                  className="bg-slate-900 hover:bg-black text-white font-bold px-3 py-1.5 rounded-lg text-xs flex items-center gap-1.5 shadow-2xs self-start sm:self-auto"
                >
                  <Printer className="w-3.5 h-3.5 text-amber-300" />
                  <span>Print Tax Invoice & POS Bill</span>
                </button>
              </div>

              {/* Delivery Person Details for Self-Delivery */}
              <div className="bg-white border border-emerald-200/80 rounded-lg p-2.5 space-y-1">
                <label className="font-bold text-slate-700 block text-[11px]">
                  🛵 Self-Delivery Person / Rider Details (Optional):
                </label>
                <input
                  type="text"
                  placeholder="e.g. Ramesh Bhai - 98260XXXXX (Will be included in Out For Delivery WhatsApp msg)"
                  value={riderInfo}
                  onChange={(e) => setRiderInfo(e.target.value)}
                  className="w-full text-xs p-2 border border-slate-200 rounded bg-slate-50 focus:bg-white"
                />
              </div>

              {/* Quick WhatsApp Action Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => sendCustomerWhatsApp(selectedOrder, 'CONFIRMED')}
                  className="bg-white hover:bg-emerald-50 border border-emerald-300 text-emerald-800 font-bold p-2.5 rounded-lg text-left transition flex items-center justify-between"
                >
                  <div>
                    <span className="block font-extrabold text-[11px]">1. Order Confirmed</span>
                    <span className="text-[10px] text-slate-500">Send confirmation message</span>
                  </div>
                  <Send className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => sendCustomerWhatsApp(selectedOrder, 'DISPATCHED', '', riderInfo)}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold p-2.5 rounded-lg text-left transition flex items-center justify-between shadow-2xs"
                >
                  <div>
                    <span className="block font-extrabold text-[11px]">2. Out For Delivery 🛵</span>
                    <span className="text-[10px] text-emerald-100">Send rider details & COD info</span>
                  </div>
                  <Truck className="w-3.5 h-3.5 text-white shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => sendCustomerWhatsApp(selectedOrder, 'DELIVERED')}
                  className="bg-white hover:bg-emerald-50 border border-emerald-300 text-emerald-800 font-bold p-2.5 rounded-lg text-left transition flex items-center justify-between"
                >
                  <div>
                    <span className="block font-extrabold text-[11px]">3. Order Delivered ✅</span>
                    <span className="text-[10px] text-slate-500">Thank you & Review request</span>
                  </div>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                </button>
              </div>

              {/* Custom WhatsApp Note Sender */}
              <div className="flex gap-2 pt-1">
                <input
                  type="text"
                  placeholder="Write a custom WhatsApp message to customer..."
                  value={customWhatsAppMsg}
                  onChange={(e) => setCustomWhatsAppMsg(e.target.value)}
                  className="flex-1 text-xs p-2 border border-slate-200 rounded-lg bg-white"
                />
                <button
                  type="button"
                  disabled={!customWhatsAppMsg.trim()}
                  onClick={() => {
                    sendCustomerWhatsApp(selectedOrder, 'CUSTOM', customWhatsAppMsg);
                    setCustomWhatsAppMsg('');
                  }}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-2 rounded-lg text-xs flex items-center gap-1.5 transition disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send</span>
                </button>
              </div>
            </div>

            {/* Items List Table */}
            <div className="space-y-2">
              <h3 className="font-extrabold text-slate-900 text-xs uppercase tracking-wider">Ordered Products</h3>
              <div className="border border-slate-200 rounded-xl divide-y divide-slate-100 text-xs">
                {selectedOrder.items.map((item, i) => (
                  <div key={i} className="p-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <img src={item.product_image} alt="" className="w-10 h-10 rounded border border-slate-200 object-cover" />
                      <div>
                        <p className="font-bold text-slate-900">{item.product_name}</p>
                        <span className="bg-slate-100 px-2 py-0.5 rounded text-[10px] font-bold text-slate-600">
                          Pack: {item.weight_label} x {item.quantity}
                        </span>
                      </div>
                    </div>
                    <span className="font-black text-slate-900">₹{item.total_price}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Financial & Payment Summary */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-slate-50 p-4 rounded-xl text-xs space-y-2 text-slate-600 font-medium">
                <span className="font-bold text-slate-400 uppercase text-[10px] tracking-wider block">Financial Summary</span>
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span className="font-bold text-slate-900">₹{selectedOrder.subtotal}</span>
                </div>
                {selectedOrder.discount_amount ? (
                  <div className="flex justify-between text-emerald-600">
                    <span>Coupon Discount ({selectedOrder.coupon_code}):</span>
                    <span className="font-bold">-₹{selectedOrder.discount_amount}</span>
                  </div>
                ) : null}
                <div className="flex justify-between">
                  <span>Shipping Fee:</span>
                  <span className="font-bold text-slate-900">₹{selectedOrder.shipping_fee}</span>
                </div>
                <div className="border-t border-slate-200 pt-2 flex justify-between text-sm font-black text-slate-900">
                  <span>Total Amount:</span>
                  <span className="text-slate-900">₹{selectedOrder.total_amount}</span>
                </div>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl text-xs space-y-2 text-slate-600 font-medium">
                <span className="font-bold text-slate-400 uppercase text-[10px] tracking-wider block">Payment Gateway Details</span>
                <div className="flex justify-between">
                  <span>Method:</span>
                  <span className="font-bold text-slate-900">{selectedOrder.payment_method}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Status:</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                    selectedOrder.payment_status === 'PAID'
                      ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                      : selectedOrder.payment_status === 'FAILED'
                      ? 'bg-red-100 text-red-800 border-red-300'
                      : selectedOrder.payment_status === 'CANCELLED'
                      ? 'bg-slate-100 text-slate-800 border-slate-300'
                      : 'bg-amber-100 text-amber-800 border-amber-300'
                  }`}>
                    {selectedOrder.payment_status}
                  </span>
                </div>
                {selectedOrder.payment_provider && (
                  <div className="flex justify-between">
                    <span>Provider:</span>
                    <span className="font-bold text-slate-900">{selectedOrder.payment_provider}</span>
                  </div>
                )}
                {selectedOrder.gateway_order_id && (
                  <div className="flex justify-between">
                    <span>Razorpay Order ID:</span>
                    <span className="font-mono text-[11px] text-slate-800">{selectedOrder.gateway_order_id}</span>
                  </div>
                )}
                {selectedOrder.gateway_payment_id && (
                  <div className="flex justify-between">
                    <span>Payment ID:</span>
                    <span className="font-mono text-[11px] text-slate-800">{selectedOrder.gateway_payment_id}</span>
                  </div>
                )}
                {selectedOrder.payment_verified_at && (
                  <div className="flex justify-between text-[11px]">
                    <span>Verified:</span>
                    <span className="text-slate-800">{new Date(selectedOrder.payment_verified_at).toLocaleString()}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Database Status History Audit Log Timeline */}
            <div className="space-y-3">
              <h3 className="font-extrabold text-slate-900 text-xs uppercase tracking-wider flex items-center gap-2">
                <Clock className="w-4 h-4 text-slate-500" />
                Status History Audit Timeline
              </h3>
              <div className="border-l-2 border-slate-200 ml-2 pl-4 space-y-4 text-xs">
                {selectedOrder.status_history?.map((sh, idx) => (
                  <div key={idx} className="relative">
                    <div className="w-2.5 h-2.5 rounded-full bg-slate-900 absolute -left-[21px] top-1"></div>
                    <p className="font-bold text-slate-900">{sh.new_status.replace('_', ' ')}</p>
                    <p className="text-[11px] text-slate-500">Changed by: {sh.changed_by}</p>
                    <p className="text-[10px] font-mono text-slate-400">{new Date(sh.timestamp).toLocaleString()}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {showInvoiceOrder && (
        <InvoiceModal
          order={showInvoiceOrder}
          onClose={() => setShowInvoiceOrder(null)}
        />
      )}
    </div>
  );
};
