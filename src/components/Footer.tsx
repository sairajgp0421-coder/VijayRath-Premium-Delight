import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { DB } from '../services/db';
import { BusinessSettings } from '../types';
import { Phone, Mail, MapPin, Clock } from 'lucide-react';

export const Footer: React.FC = () => {
  const [settings, setSettings] = useState<BusinessSettings | null>(null);

  useEffect(() => {
    async function load() {
      const data = await DB.getBusinessSettings();
      setSettings(data);
    }
    load();
  }, []);

  return (
    <footer className="bg-white border-t border-stone-200 text-stone-700 text-xs mt-8 sm:mt-16 font-sans">
      <div className="max-w-7xl mx-auto px-3 sm:px-8 py-6 sm:py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5 sm:gap-8">
          {/* BRAND COLUMN */}
          <div className="col-span-2 md:col-span-1 space-y-2.5">
            <img
              src={settings?.logo_url || "/logo-transparent.png"}
              alt={settings?.shop_name || "VIJAYRATH PREMIUM DELIGHTS"}
              className="h-10 sm:h-14 w-auto object-contain"
            />
            <p className="text-stone-600 text-[11px] leading-relaxed">
              {settings?.shop_tagline || "Crafting premium Indian Namkeen and traditional Bakery delicacies since 1996."}
            </p>

            {/* FSSAI & GOVT COMPLIANCE BADGE */}
            <div className="pt-1 space-y-1 text-[10px] text-stone-500 font-medium">
              <div className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-800 border border-emerald-200/80 px-2 py-0.5 rounded font-bold">
                <span className="w-2 h-2 rounded-full bg-emerald-600 inline-block" />
                100% Pure Vegetarian
              </div>
              <p className="font-mono text-stone-600">
                <strong>FSSAI Lic. No:</strong> {settings?.fssai_number || '10722026001294'}
              </p>
              <p className="font-mono text-stone-500 text-[9px]">
                <strong>GSTIN:</strong> {settings?.gst_number || '24AABCV1234F1Z5'}
              </p>
            </div>
          </div>

          {/* QUICK LINKS */}
          <div>
            <h3 className="text-stone-900 font-bold text-xs mb-2 uppercase tracking-wider">Quick Links</h3>
            <ul className="space-y-1 text-[11px]">
              <li><Link to="/" className="hover:text-[#8C3B1B]">Home</Link></li>
              <li><Link to="/about" className="hover:text-[#8C3B1B]">About Us</Link></li>
              <li><Link to="/products" className="hover:text-[#8C3B1B]">Products</Link></li>
              <li><Link to="/categories" className="hover:text-[#8C3B1B]">Categories</Link></li>
              <li><Link to="/customer-care" className="hover:text-[#8C3B1B]">Customer Support</Link></li>
              <li><Link to="/faq" className="hover:text-[#8C3B1B]">FAQ</Link></li>
            </ul>
          </div>

          {/* PRODUCTS CATEGORIES */}
          <div>
            <h3 className="text-stone-900 font-bold text-xs mb-2 uppercase tracking-wider">Specialties</h3>
            <ul className="space-y-1 text-[11px]">
              <li><Link to="/products?category=Sev%20%26%20Gathiya" className="hover:text-[#8C3B1B]">Ratlami Sev</Link></li>
              <li><Link to="/products?category=Bhujia%20%26%20Farsan" className="hover:text-[#8C3B1B]">Bikaneri Bhujia</Link></li>
              <li><Link to="/products?category=Royal%20Mixtures" className="hover:text-[#8C3B1B]">Navratan Mixture</Link></li>
              <li><Link to="/products?category=Cookies%20%26%20Biscuits" className="hover:text-[#8C3B1B]">Butter Cookies</Link></li>
              <li><Link to="/products?category=Cakes%20%26%20Pastries" className="hover:text-[#8C3B1B]">Sponge Cakes</Link></li>
            </ul>
          </div>

          {/* CONTACT INFO */}
          <div className="col-span-2 md:col-span-1 space-y-2">
            <h3 className="text-stone-900 font-bold text-xs mb-2 uppercase tracking-wider">Contact & Hours</h3>
            <div className="space-y-1.5 text-[11px] text-stone-600">
              <div className="flex items-start gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#8C3B1B] shrink-0 mt-0.5" />
                <span>{settings?.address || 'Shop No. 1, Opp. Vaishnavi Garden View, Shaligram Lake View, Khoraj, Gandhinagar, Gujarat - 382421'}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-[#8C3B1B] shrink-0" />
                <span>{settings?.customer_care_phone || '+91 63551 41378'}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-[#8C3B1B] shrink-0" />
                <span>{settings?.customer_care_email || 'support@vijayrathfood.com'}</span>
              </div>
              <div className="flex items-start gap-1.5 pt-1 border-t border-stone-100">
                <Clock className="w-3.5 h-3.5 text-[#8C3B1B] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-stone-900">Store Hours:</p>
                  <p>{settings?.business_hours || 'Mon - Sat: 9:00 AM - 9:00 PM'}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* BOTTOM COPYRIGHT & LEGAL */}
        <div className="border-t border-stone-200 mt-6 pt-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-[10px] text-stone-500 text-center sm:text-left">
          <p>© 1996 - {new Date().getFullYear()} {settings?.shop_name || 'VIJAYRATH PREMIUM DELIGHT'}. All rights reserved.</p>
          <div className="flex items-center gap-3">
            <Link to="/privacy-policy" className="hover:underline">Privacy Policy</Link>
            <span>•</span>
            <Link to="/terms-conditions" className="hover:underline">Terms &amp; Conditions</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
