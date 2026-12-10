import React, { useState } from 'react';
import { X, Gift, Sparkles, Send, CheckCircle2, MessageCircle } from 'lucide-react';
import { DB } from '../services/db';

interface CorporateBulkModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CorporateBulkModal: React.FC<CorporateBulkModalProps> = ({ isOpen, onClose }) => {
  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [quantity, setQuantity] = useState('50 - 100 Boxes');
  const [occasion, setOccasion] = useState('Diwali & Festive Gifting');
  const [requirements, setRequirements] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !phone) return;

    setSubmitting(true);
    setErrorMsg(null);
    try {
      const inquiryMessage = `[Corporate / Bulk Inquiry] Occasion: ${occasion} | Qty: ${quantity} | Company: ${companyName || 'Individual'} | Notes: ${requirements}`;
      
      // Submit as a high-priority support ticket in DB
      await DB.createSupportTicket({
        name: fullName.trim(),
        email: email.trim() || `${phone.replace(/\D/g, '')}@bulk.vijayrath.com`,
        phone: phone.trim(),
        subject: `Corporate / Festive Bulk Inquiry: ${quantity} for ${occasion}`,
        message: inquiryMessage
      });

      setSubmitted(true);
    } catch (err) {
      console.error('Failed to submit bulk inquiry:', err);
      setErrorMsg('Unable to submit inquiry right now. Please try again or reach us directly on WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappMessage = `*Hello VijayRath! I have submitted an inquiry for Corporate / Bulk Gifting:*
• Name: ${fullName}
• Company: ${companyName || 'Individual'}
• Contact: ${phone}
• Occasion: ${occasion}
• Estimated Quantity: ${quantity}
• Requirements: ${requirements || 'Please send custom gift hampers catalog and bulk pricing.'}`;

  const whatsappInquiryUrl = `https://wa.me/916355141378?text=${encodeURIComponent(whatsappMessage)}`;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-900/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 font-sans animate-fade-in">
      <div className="relative bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-stone-200">
        
        {/* MODAL HEADER */}
        <div className="bg-gradient-to-r from-[#722F15] via-[#8C3B1B] to-[#A3431F] text-white p-5 sm:p-6 relative">
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-black/20 hover:bg-black/40 text-white flex items-center justify-center transition"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2 mb-1.5">
            <span className="p-1.5 bg-amber-400/20 rounded-lg text-amber-300">
              <Gift className="w-5 h-5" />
            </span>
            <span className="text-[11px] font-black uppercase tracking-widest text-amber-200">
              Custom Hampers &amp; Celebrations
            </span>
          </div>

          <h2 className="text-lg sm:text-xl font-black tracking-tight text-white">
            Corporate &amp; Festive Bulk Gifting
          </h2>
          <p className="text-xs text-amber-100/90 mt-1 leading-relaxed">
            Premium artisanal Namkeen &amp; Sweets gift hampers tailored for Diwali, weddings, and corporate celebrations.
          </p>
        </div>

        {/* CONTENT */}
        <div className="p-5 sm:p-6 text-xs text-stone-700">
          {submitted ? (
            <div className="text-center py-6 space-y-4">
              <div className="w-14 h-14 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto shadow-sm">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <div className="space-y-1">
                <h3 className="text-base font-bold text-stone-900">
                  Inquiry Received Successfully!
                </h3>
                <p className="text-stone-500 text-xs max-w-sm mx-auto">
                  Our corporate gifting team will review your requirements and reach out to ({phone}) with a tailored catalog and exclusive bulk pricing.
                </p>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row gap-2 justify-center">
                <a
                  href={whatsappInquiryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-[#25D366] hover:bg-[#20ba59] text-white font-bold py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 transition shadow-sm"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Chat Instantly on WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={onClose}
                  className="bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold py-2.5 px-4 rounded-xl transition"
                >
                  Close
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5">
              {errorMsg && (
                <div className="bg-red-50 border border-red-200 text-red-700 text-xs p-2.5 rounded-lg font-medium">
                  {errorMsg}
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-stone-700 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Rajesh Patel"
                    className="w-full px-3 py-2 border border-stone-300 rounded-lg bg-stone-50/50 text-stone-900 focus:bg-white focus:border-[#8C3B1B] outline-none transition"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-stone-700 mb-1">
                    Company / Organization
                  </label>
                  <input
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="e.g. Patel Industries / Individual"
                    className="w-full px-3 py-2 border border-stone-300 rounded-lg bg-stone-50/50 text-stone-900 focus:bg-white focus:border-[#8C3B1B] outline-none transition"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-stone-700 mb-1">
                    Mobile Number (10 Digits) *
                  </label>
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="9876543210"
                    className="w-full px-3 py-2 border border-stone-300 rounded-lg bg-stone-50/50 text-stone-900 focus:bg-white focus:border-[#8C3B1B] outline-none transition font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-stone-700 mb-1">
                    Email Address (Optional)
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="corporate@company.com"
                    className="w-full px-3 py-2 border border-stone-300 rounded-lg bg-stone-50/50 text-stone-900 focus:bg-white focus:border-[#8C3B1B] outline-none transition"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-stone-700 mb-1">
                    Occasion / Purpose
                  </label>
                  <select
                    value={occasion}
                    onChange={(e) => setOccasion(e.target.value)}
                    className="w-full px-3 py-2 border border-stone-300 rounded-lg bg-white text-stone-900 focus:border-[#8C3B1B] outline-none transition font-medium"
                  >
                    <option value="Diwali & Festive Gifting">Diwali &amp; Festive Celebrations</option>
                    <option value="Wedding / Family Function">Wedding &amp; Family Celebrations</option>
                    <option value="Corporate Client Gifts">Corporate Client Gifts</option>
                    <option value="Employee Appreciation">Employee Appreciation Hampers</option>
                    <option value="Wholesale / Bulk Store Order">Wholesale &amp; Retail Bulk Orders</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-stone-700 mb-1">
                    Estimated Quantity
                  </label>
                  <select
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="w-full px-3 py-2 border border-stone-300 rounded-lg bg-white text-stone-900 focus:border-[#8C3B1B] outline-none transition font-medium"
                  >
                    <option value="25 - 50 Boxes">25 - 50 Gift Boxes</option>
                    <option value="50 - 100 Boxes">50 - 100 Gift Boxes (Popular)</option>
                    <option value="100 - 250 Boxes">100 - 250 Gift Boxes</option>
                    <option value="250 - 500 Boxes">250 - 500 Gift Boxes</option>
                    <option value="500+ Mega Bulk">500+ Mega Bulk Orders</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-stone-700 mb-1">
                  Special Preferences or Requirements
                </label>
                <textarea
                  rows={2}
                  value={requirements}
                  onChange={(e) => setRequirements(e.target.value)}
                  placeholder="e.g. Custom packaging, dry fruits &amp; Ratlami Sev combo, corporate logo branding..."
                  className="w-full px-3 py-2 border border-stone-300 rounded-lg bg-stone-50/50 text-stone-900 focus:bg-white focus:border-[#8C3B1B] outline-none transition"
                />
              </div>

              <div className="pt-2 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-stone-500 hover:text-stone-800 font-semibold text-xs"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 bg-[#8C3B1B] hover:bg-[#722F15] text-white font-bold py-2.5 px-4 rounded-xl transition flex items-center justify-center gap-2 shadow-sm disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{submitting ? 'Submitting Inquiry...' : 'Submit Bulk Inquiry'}</span>
                </button>
              </div>
            </form>
          )}
        </div>

        {/* FOOTER PERKS */}
        <div className="bg-amber-50/80 border-t border-amber-100 p-3.5 px-6 flex items-center justify-between text-[11px] text-amber-900">
          <div className="flex items-center gap-1.5 font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            <span>Custom Branding &amp; Special Volume Discounts Available</span>
          </div>
          <span className="font-mono text-[10px] text-amber-800/80">
            FSSAI Certified
          </span>
        </div>

      </div>
    </div>
  );
};
