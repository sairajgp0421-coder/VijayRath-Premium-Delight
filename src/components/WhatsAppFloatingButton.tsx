import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { MessageCircle, X } from 'lucide-react';
import { DB } from '../services/db';

export const WhatsAppFloatingButton: React.FC = () => {
  const location = useLocation();
  const [whatsappNumber, setWhatsappNumber] = useState('916355141378');
  const [showTooltip, setShowTooltip] = useState(true);

  useEffect(() => {
    async function fetchSettings() {
      try {
        const settings = await DB.getBusinessSettings();
        if (settings?.whatsapp_number) {
          const clean = settings.whatsapp_number.replace(/\D/g, '');
          setWhatsappNumber(clean.startsWith('91') ? clean : `91${clean}`);
        }
      } catch (e) {
        console.warn('Failed to load whatsapp settings:', e);
      }
    }
    fetchSettings();
  }, []);

  // Hide on admin routes or checkout
  const isAdmin = location.pathname.startsWith('/admin');
  if (isAdmin) return null;

  const currentUrl = window.location.href;
  const isProductPage = location.pathname.startsWith('/products/');

  const defaultMessage = isProductPage
    ? `નમસ્તે Vijayrath Store! હું તમારી વેબસાઈટ પર આ પ્રોડક્ટ જોઈ રહ્યો છું અને ઓર્ડર કરવામાં મદદ જોઈએ છે: ${currentUrl}`
    : `નમસ્તે Vijayrath Premium Delite! મને તમારી પ્રોડક્ટ્સ અને ઓર્ડર બાબતે પૂછપરછ કરવી છે.`;

  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(defaultMessage)}`;

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2 font-sans print:hidden">
      {/* Tooltip bubble */}
      {showTooltip && (
        <div className="relative bg-white text-stone-800 text-xs py-2 px-3 rounded-2xl shadow-xl border border-stone-200 max-w-[220px] animate-fade-in flex items-start gap-2">
          <div className="space-y-0.5">
            <p className="font-extrabold text-[11px] text-emerald-700 flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping inline-block" />
              WhatsApp Helpdesk
            </p>
            <p className="text-[10px] text-stone-600 leading-tight">
              ઓર્ડર અથવા સહાયતા માટે સીધો WhatsApp પર સંપર્ક કરો!
            </p>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setShowTooltip(false);
            }}
            className="text-stone-400 hover:text-stone-700 -mr-1 -mt-1 p-0.5"
            aria-label="Close tooltip"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}

      {/* Floating Action Button */}
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Vijayrath on WhatsApp"
        className="group relative flex items-center justify-center w-13 h-13 sm:w-14 sm:h-14 bg-[#25D366] hover:bg-[#20ba59] text-white rounded-full shadow-[0_4px_16px_rgba(37,211,102,0.4)] hover:shadow-[0_6px_22px_rgba(37,211,102,0.6)] transform hover:scale-105 active:scale-95 transition-all duration-200"
      >
        <MessageCircle className="w-7 h-7 sm:w-8 sm:h-8 fill-white text-[#25D366]" />

        {/* Pulse Ring */}
        <span className="absolute -inset-1 rounded-full border-2 border-[#25D366]/40 animate-ping pointer-events-none" />
      </a>
    </div>
  );
};
