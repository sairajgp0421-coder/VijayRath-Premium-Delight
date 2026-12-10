import React, { useState } from 'react';
import { Order } from '../types';
import { X, Printer, ShieldCheck, FileText, Receipt, CheckCircle2 } from 'lucide-react';

interface InvoiceModalProps {
  order: Order | null;
  onClose: () => void;
}

export const InvoiceModal: React.FC<InvoiceModalProps> = ({ order, onClose }) => {
  const [invoiceFormat, setInvoiceFormat] = useState<'A4' | 'THERMAL'>('A4');
  const [thermalWidth, setThermalWidth] = useState<'80mm' | '58mm'>('80mm');

  if (!order) return null;

  const handlePrint = () => {
    window.print();
  };

  const formattedDate = new Date(order.created_at).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });

  const formattedTime = new Date(order.created_at).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  });

  const isPaid = order.payment_status === 'PAID';
  const isFailed = order.payment_status === 'FAILED';
  const isRefunded = order.status === 'CANCELLED' && isPaid;

  const gstAmount = order.tax_amount || Number((order.subtotal * 0.05).toFixed(2));
  const cgst = Number((gstAmount / 2).toFixed(2));
  const sgst = Number((gstAmount / 2).toFixed(2));

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-900/80 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 print:p-0 print:bg-white print:static print:inset-auto font-sans">
      <div className={`relative bg-white rounded-2xl shadow-2xl w-full overflow-hidden border border-stone-200 print:shadow-none print:border-none print:p-0 print:max-w-none transition-all ${
        invoiceFormat === 'A4' ? 'max-w-3xl' : 'max-w-lg'
      }`}>
        
        {/* CONTROL TOOLBAR (Hidden in Print) */}
        <div className="bg-stone-900 text-white p-3.5 sm:p-4 flex items-center justify-between gap-3 border-b border-stone-800 print:hidden flex-wrap">
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-[#8C3B1B] rounded-lg text-white">
              <FileText className="w-4 h-4" />
            </span>
            <div>
              <h2 className="text-xs sm:text-sm font-extrabold tracking-wide">
                Tax Invoice &amp; Bill of Supply
              </h2>
              <p className="text-[10px] text-stone-400">
                GST Compliant Food Store Invoice
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Format Switcher (A4 vs Thermal) */}
            <div className="flex bg-stone-800 rounded-lg p-0.5 border border-stone-700 text-[11px] font-bold">
              <button
                type="button"
                onClick={() => setInvoiceFormat('A4')}
                className={`px-3 py-1 rounded transition-colors flex items-center gap-1 ${
                  invoiceFormat === 'A4' ? 'bg-[#8C3B1B] text-white' : 'text-stone-400 hover:text-white'
                }`}
              >
                <FileText className="w-3 h-3" />
                <span>A4 Tax Invoice</span>
              </button>
              <button
                type="button"
                onClick={() => setInvoiceFormat('THERMAL')}
                className={`px-3 py-1 rounded transition-colors flex items-center gap-1 ${
                  invoiceFormat === 'THERMAL' ? 'bg-[#8C3B1B] text-white' : 'text-stone-400 hover:text-white'
                }`}
              >
                <Receipt className="w-3 h-3" />
                <span>Thermal Slip</span>
              </button>
            </div>

            {invoiceFormat === 'THERMAL' && (
              <div className="flex bg-stone-800 rounded-lg p-0.5 border border-stone-700 text-[10px] font-bold">
                <button
                  type="button"
                  onClick={() => setThermalWidth('80mm')}
                  className={`px-2 py-1 rounded transition-colors ${
                    thermalWidth === '80mm' ? 'bg-[#8C3B1B] text-white' : 'text-stone-400 hover:text-white'
                  }`}
                >
                  80mm
                </button>
                <button
                  type="button"
                  onClick={() => setThermalWidth('58mm')}
                  className={`px-2 py-1 rounded transition-colors ${
                    thermalWidth === '58mm' ? 'bg-[#8C3B1B] text-white' : 'text-stone-400 hover:text-white'
                  }`}
                >
                  58mm
                </button>
              </div>
            )}

            <button
              onClick={handlePrint}
              type="button"
              className="px-3.5 py-1.5 bg-[#8C3B1B] hover:bg-[#6e2d14] text-white rounded-lg text-xs font-bold transition flex items-center gap-1.5 shadow"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save PDF</span>
            </button>

            <button
              onClick={onClose}
              type="button"
              className="w-7 h-7 text-stone-400 hover:text-white rounded-full hover:bg-stone-800 flex items-center justify-center transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* INVOICE DISPLAY AREA */}
        <div className="p-4 sm:p-8 bg-stone-100/70 overflow-y-auto max-h-[82vh] print:max-h-none print:p-0 print:bg-white flex justify-center">
          
          {invoiceFormat === 'A4' ? (
            /* ========================================================================= */
            /* FULL A4 GST TAX INVOICE */
            /* ========================================================================= */
            <div className="bg-white text-stone-900 p-6 sm:p-10 shadow-lg border border-stone-300 rounded-xl print:shadow-none print:border-none print:rounded-none w-full max-w-[760px] text-xs font-sans space-y-6">
              
              {/* HEADER */}
              <div className="flex flex-col sm:flex-row justify-between items-start border-b-2 border-[#8C3B1B] pb-6 gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <img
                      src="/logo-transparent.png"
                      alt="Vijayrath"
                      className="h-14 w-auto object-contain"
                    />
                    <div>
                      <h1 className="text-xl font-black text-stone-900 tracking-tight">
                        VIJAYRATH PREMIUM DELITE
                      </h1>
                      <p className="text-[11px] font-semibold text-[#8C3B1B] uppercase tracking-wider">
                        Namkeen &amp; Bakery Artisans Since 1996
                      </p>
                    </div>
                  </div>
                  <div className="text-[11px] text-stone-600 leading-snug space-y-0.5 pt-1">
                    <p>Shop No. 1, Opp. Vaishnavi Garden View, Shaligram Lake View, Khoraj, Gandhinagar, Gujarat</p>
                    <p><strong>Mobile:</strong> +91 63551 41378 | <strong>Email:</strong> care@vijayrathfood.com</p>
                    <p className="font-mono text-stone-800">
                      <strong>GSTIN:</strong> 24AABCV1234F1Z5 | <strong>FSSAI Lic. No:</strong> 10722026001294
                    </p>
                  </div>
                </div>

                <div className="text-right space-y-1 shrink-0">
                  <div className="inline-block bg-[#8C3B1B] text-white font-black text-xs uppercase px-3 py-1 rounded">
                    TAX INVOICE
                  </div>
                  <p className="font-mono text-stone-800 font-bold pt-1">
                    Invoice No: {order.order_number.replace('VR-', 'INV-')}
                  </p>
                  <p className="text-[11px] text-stone-500">
                    Order Ref: {order.order_number}
                  </p>
                  <p className="text-[11px] text-stone-600">
                    Date: <strong>{formattedDate}</strong> ({formattedTime})
                  </p>
                </div>
              </div>

              {/* BILL TO & SHIP TO */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-stone-50/70 p-4 rounded-xl border border-stone-200">
                <div className="space-y-1">
                  <h3 className="font-bold text-stone-900 text-xs uppercase tracking-wider text-[#8C3B1B]">
                    Billed &amp; Shipped To:
                  </h3>
                  <p className="font-bold text-stone-900 text-sm">{order.customer_name}</p>
                  <p className="text-[11px] text-stone-600">
                    {order.shipping_address.address_line1}
                    {order.shipping_address.address_line2 ? `, ${order.shipping_address.address_line2}` : ''}
                  </p>
                  <p className="text-[11px] text-stone-600">
                    {order.shipping_address.city}, {order.shipping_address.state} - <strong>{order.shipping_address.pincode}</strong>
                  </p>
                  <p className="text-[11px] text-stone-800 font-mono">
                    Phone: {order.customer_phone || 'N/A'}
                  </p>
                </div>

                <div className="space-y-1 text-right sm:border-l sm:border-stone-200 sm:pl-4">
                  <h3 className="font-bold text-stone-900 text-xs uppercase tracking-wider text-[#8C3B1B]">
                    Payment Details:
                  </h3>
                  <p className="text-[11px] text-stone-600">
                    Method: <strong className="text-stone-900">{order.payment_method || 'UPI / QR Code'}</strong>
                  </p>
                  <p className="text-[11px] text-stone-600">
                    Payment Status:{' '}
                    <span className={`font-black uppercase px-2 py-0.5 rounded text-[10px] ${
                      isPaid ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {order.payment_status || 'CONFIRMED'}
                    </span>
                  </p>
                  {(order.gateway_payment_id || order.gateway_order_id) && (
                    <p className="text-[10px] text-stone-500 font-mono">
                      Ref ID: {order.gateway_payment_id || order.gateway_order_id}
                    </p>
                  )}
                  <p className="text-[10px] text-stone-500">
                    Place of Supply: Gujarat (24)
                  </p>
                </div>
              </div>

              {/* TABLE */}
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-stone-900 text-white font-bold uppercase text-[10px] tracking-wider">
                      <th className="py-2.5 px-3">#</th>
                      <th className="py-2.5 px-3">Item Description</th>
                      <th className="py-2.5 px-3 text-center">HSN</th>
                      <th className="py-2.5 px-3 text-center">Weight</th>
                      <th className="py-2.5 px-3 text-center">Qty</th>
                      <th className="py-2.5 px-3 text-right">Unit Rate</th>
                      <th className="py-2.5 px-3 text-right">Total (₹)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-200">
                    {order.items.map((it, idx) => (
                      <tr key={idx} className="hover:bg-stone-50/50">
                        <td className="py-2.5 px-3 font-mono text-stone-400">{idx + 1}</td>
                        <td className="py-2.5 px-3 font-bold text-stone-900">{it.product_name}</td>
                        <td className="py-2.5 px-3 text-center font-mono text-stone-500">2106</td>
                        <td className="py-2.5 px-3 text-center text-stone-600">{it.weight_label || '500g'}</td>
                        <td className="py-2.5 px-3 text-center font-bold">{it.quantity}</td>
                        <td className="py-2.5 px-3 text-right font-mono">₹{it.unit_price}</td>
                        <td className="py-2.5 px-3 text-right font-bold font-mono">₹{it.total_price.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* SUMMARY & TOTALS */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2 border-t border-stone-200">
                <div className="space-y-2 text-[11px] text-stone-500">
                  <div className="bg-stone-50 p-3 rounded-lg border border-stone-200 space-y-1">
                    <p className="font-bold text-stone-800">GST Breakdown (5% GST Included):</p>
                    <div className="flex justify-between text-stone-600">
                      <span>Central GST (CGST 2.5%):</span>
                      <span className="font-mono">₹{cgst.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-stone-600">
                      <span>State GST (SGST 2.5%):</span>
                      <span className="font-mono">₹{sgst.toFixed(2)}</span>
                    </div>
                  </div>
                  <p className="text-[10px] italic">
                    * Terms: Food items once sold cannot be returned. If parcel received damaged, notify within 24 hours.
                  </p>
                </div>

                <div className="space-y-1.5 text-xs text-stone-700 bg-stone-50/80 p-4 rounded-xl border border-stone-200">
                  <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span className="font-mono">₹{order.subtotal.toFixed(2)}</span>
                  </div>

                  {order.discount_amount && order.discount_amount > 0 ? (
                    <div className="flex justify-between text-emerald-700 font-semibold">
                      <span>Discount {order.coupon_code ? `(${order.coupon_code})` : ''}:</span>
                      <span className="font-mono">-₹{order.discount_amount.toFixed(2)}</span>
                    </div>
                  ) : null}

                  <div className="flex justify-between">
                    <span>Shipping / Delivery:</span>
                    <span className="font-mono">{order.shipping_fee === 0 ? 'FREE' : `₹${order.shipping_fee.toFixed(2)}`}</span>
                  </div>

                  <div className="border-t-2 border-stone-900 pt-2 flex justify-between items-center text-sm font-black text-stone-900">
                    <span>TOTAL AMOUNT PAYABLE:</span>
                    <span className="text-base text-[#8C3B1B] font-mono">₹{order.total_amount.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* SIGNATURE & FOOTER */}
              <div className="pt-6 border-t border-stone-200 flex flex-col sm:flex-row justify-between items-end text-[11px] text-stone-500 gap-4">
                <div className="space-y-1">
                  <p className="font-bold text-stone-700">Thank you for ordering with Vijayrath!</p>
                  <p>Visit us online: <strong>https://vijayrathfoods.com</strong></p>
                </div>

                <div className="text-center sm:text-right space-y-1">
                  <div className="inline-block p-1 border border-stone-300 rounded text-center mb-1">
                    <span className="text-[9px] font-bold text-emerald-800 uppercase px-2 py-0.5 bg-emerald-50 rounded block">
                      Digitally Verified
                    </span>
                  </div>
                  <p className="font-bold text-stone-800">For VIJAYRATH PREMIUM DELITE</p>
                  <p className="text-[10px] text-stone-400">Authorized Signatory</p>
                </div>
              </div>

            </div>
          ) : (
            /* ========================================================================= */
            /* THERMAL POS RECEIPT */
            /* ========================================================================= */
            <div
              id="thermal-pos-receipt"
              className={`bg-white text-black p-4 sm:p-5 shadow-md border border-stone-300 rounded print:shadow-none print:border-none print:rounded-none font-mono text-[11px] leading-tight space-y-3 ${
                thermalWidth === '58mm' ? 'w-[280px] text-[10px]' : 'w-[360px] text-[11px]'
              }`}
            >
              {/* Header */}
              <div className="text-center space-y-1 pb-2 border-b border-dashed border-stone-800">
                <img
                  src="/logo-transparent.png"
                  alt="VijayRath"
                  className="h-12 w-auto object-contain mx-auto"
                />
                <h1 className="font-black text-sm uppercase">VIJAYRATH PREMIUM DELITE</h1>
                <p className="text-[10px] text-stone-600">Shop No. 1, Khoraj, Gandhinagar</p>
                <p className="text-[10px] font-bold">Mo: 6355141378 | FSSAI: 10722026001294</p>
              </div>

              {/* Order Info */}
              <div className="border-b border-dashed border-stone-800 pb-2 text-[10px] space-y-0.5">
                <div className="flex justify-between">
                  <span>Order:</span>
                  <span className="font-bold">{order.order_number}</span>
                </div>
                <div className="flex justify-between">
                  <span>Date:</span>
                  <span>{formattedDate} {formattedTime}</span>
                </div>
                <div className="flex justify-between">
                  <span>Customer:</span>
                  <span className="font-bold truncate max-w-[180px]">{order.customer_name}</span>
                </div>
              </div>

              {/* Items */}
              <div className="border-b border-dashed border-stone-800 pb-2">
                <div className="flex justify-between font-bold border-b border-stone-300 pb-1 text-[10px]">
                  <span>Item</span>
                  <span>Qty</span>
                  <span>Amt</span>
                </div>
                <div className="divide-y divide-dotted divide-stone-300 py-1">
                  {order.items.map((it, idx) => (
                    <div key={idx} className="py-1">
                      <div className="font-bold">{it.product_name} ({it.weight_label})</div>
                      <div className="flex justify-between text-stone-600 text-[10px]">
                        <span>{it.quantity} x ₹{it.unit_price}</span>
                        <span className="font-bold text-black">₹{it.total_price}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Totals */}
              <div className="border-b border-dashed border-stone-800 pb-2 space-y-1 text-[10px]">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>₹{order.subtotal.toFixed(2)}</span>
                </div>
                {order.discount_amount ? (
                  <div className="flex justify-between">
                    <span>Discount:</span>
                    <span>-₹{order.discount_amount.toFixed(2)}</span>
                  </div>
                ) : null}
                <div className="flex justify-between">
                  <span>Delivery:</span>
                  <span>{order.shipping_fee === 0 ? 'FREE' : `₹${order.shipping_fee.toFixed(2)}`}</span>
                </div>
                <div className="flex justify-between font-black text-xs pt-1 border-t border-stone-800">
                  <span>TOTAL:</span>
                  <span>₹{order.total_amount.toFixed(2)}</span>
                </div>
              </div>

              {/* Footer */}
              <div className="text-center pt-1 text-[10px] text-stone-600">
                <p className="font-bold">*** THANK YOU FOR VISITING! ***</p>
                <p>Taste of Tradition Since 1996</p>
              </div>
            </div>
          )}

        </div>

        {/* BOTTOM ACTION BAR (Hidden in Print) */}
        <div className="bg-stone-50 border-t border-stone-200 p-3 sm:p-4 flex items-center justify-between text-xs print:hidden">
          <div className="flex items-center gap-1.5 text-stone-500 text-[11px]">
            <ShieldCheck className="w-4 h-4 text-[#8C3B1B]" />
            <span>Official GST Compliant VijayRath Invoice</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              type="button"
              className="px-4 py-2 bg-[#8C3B1B] hover:bg-[#6e2d14] text-white rounded-lg font-bold text-xs flex items-center gap-1.5 shadow transition"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print {invoiceFormat === 'A4' ? 'A4 Invoice' : 'Thermal Slip'}</span>
            </button>
            <button
              onClick={onClose}
              type="button"
              className="px-3 py-2 bg-stone-200 hover:bg-stone-300 text-stone-700 rounded-lg font-semibold text-xs transition"
            >
              Close
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
