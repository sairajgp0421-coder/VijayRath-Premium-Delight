import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { DB } from '../services/db';
import { useAuth } from '../context/AuthContext';
import { Phone, Mail, MapPin, Clock, Send, CheckCircle2, ArrowLeft } from 'lucide-react';

export const CustomerCare: React.FC = () => {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    name: user?.full_name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    subject: '',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.subject || !formData.message) return;

    setSubmitting(true);
    try {
      await DB.createSupportTicket({
        user_id: user?.id,
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        subject: formData.subject,
        message: formData.message
      });
      setSubmitted(true);
      setFormData({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch (err) {
      console.error('Support ticket submission error:', err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] py-4 sm:py-8 px-3 sm:px-8 font-sans">
      <div className="max-w-6xl mx-auto space-y-4 sm:space-y-6">
        {/* Back Button */}
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-1 text-xs font-bold text-[#8C3B1B] hover:underline bg-stone-100/80 px-2.5 py-1 rounded border border-stone-200"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Home
          </Link>
        </div>

        {/* Header */}
        <div className="bg-white border border-stone-200 rounded-lg p-6 sm:p-8 text-center space-y-2">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900">
            Customer Care & Support
          </h1>
          <p className="text-xs sm:text-sm text-stone-600 max-w-xl mx-auto">
            We are here to assist you with order inquiries, bulk corporate gifting, product feedback, or general assistance.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* CONTACT INFO SIDEBAR */}
          <div className="lg:col-span-5 bg-white border border-stone-200 rounded-lg p-6 space-y-6">
            <h2 className="text-lg font-bold text-stone-900 border-b border-stone-200 pb-3">
              Official Contact Info
            </h2>

            <div className="space-y-4 text-xs sm:text-sm text-stone-700">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded bg-amber-100 text-[#8C3B1B] flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-stone-900">Store Address</h3>
                  <p className="text-stone-500">Shop No. 1, Opp. Vaishnavi Garden View, Shaligram Lake View, Khoraj, Gandhinagar, Gujarat - 382421</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded bg-amber-100 text-[#8C3B1B] flex items-center justify-center shrink-0">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-stone-900">Phone Support</h3>
                  <p className="text-stone-500">+91 63551 41378</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded bg-amber-100 text-[#8C3B1B] flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-stone-900">Email Support</h3>
                  <p className="text-stone-500">support@vijayrathfood.com</p>
                </div>
              </div>

              <div className="flex items-start gap-3 border-t border-stone-100 pt-4">
                <div className="w-8 h-8 rounded bg-amber-100 text-[#8C3B1B] flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-stone-900">Business Hours</h3>
                  <p className="text-stone-500">Monday - Sunday: 9:00 AM - 9:00 PM IST</p>
                </div>
              </div>
            </div>

            <div className="bg-[#FAF7F2] border border-amber-200 p-4 rounded-md text-xs space-y-1">
              <p className="font-bold text-stone-900">Official Brand Portal:</p>
              <a href="https://vijayrathfood.com/" target="_blank" rel="noreferrer" className="text-[#8C3B1B] font-semibold underline">
                https://vijayrathfood.com/
              </a>
            </div>
          </div>

          {/* INTERACTIVE FORM */}
          <div className="lg:col-span-7 bg-white border border-stone-200 rounded-lg p-6 sm:p-8">
            <h2 className="text-lg font-bold text-stone-900 border-b border-stone-200 pb-3 mb-6">
              Send Support Request
            </h2>

            {submitted ? (
              <div className="bg-green-50 border border-green-200 p-8 rounded-lg text-center space-y-3">
                <CheckCircle2 className="w-12 h-12 text-green-600 mx-auto" />
                <h3 className="text-lg font-bold text-green-900">Support Request Received!</h3>
                <p className="text-xs text-green-700 max-w-md mx-auto">
                  Thank you for reaching out to Vijayrath Premium Delight. Your ticket has been logged in our system and our store manager will review and respond shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="vr-btn-secondary text-xs"
                >
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-stone-700 block">Full Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Rahul Sharma"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full text-xs p-2.5 border border-stone-300 rounded bg-stone-50 text-stone-900 focus:outline-none focus:border-[#8C3B1B]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-stone-700 block">Email Address *</label>
                    <input
                      type="email"
                      required
                      placeholder="e.g. rahul@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full text-xs p-2.5 border border-stone-300 rounded bg-stone-50 text-stone-900 focus:outline-none focus:border-[#8C3B1B]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-stone-700 block">Phone Number</label>
                    <input
                      type="tel"
                      placeholder="+91 98765 43210"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full text-xs p-2.5 border border-stone-300 rounded bg-stone-50 text-stone-900 focus:outline-none focus:border-[#8C3B1B]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-stone-700 block">Subject / Topic *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Order Delivery Status / Bulk Order"
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      className="w-full text-xs p-2.5 border border-stone-300 rounded bg-stone-50 text-stone-900 focus:outline-none focus:border-[#8C3B1B]"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-stone-700 block">Your Message *</label>
                  <textarea
                    required
                    rows={4}
                    placeholder="Describe how we can help you..."
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="w-full text-xs p-2.5 border border-stone-300 rounded bg-stone-50 text-stone-900 focus:outline-none focus:border-[#8C3B1B]"
                  ></textarea>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="vr-btn-primary w-full text-xs py-3 font-bold"
                >
                  <Send className="w-4 h-4" />
                  {submitting ? 'SUBMITTING TICKET...' : 'SUBMIT SUPPORT TICKET'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
