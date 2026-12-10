import React from 'react';
import { Link } from 'react-router-dom';
import { FileText, ArrowLeft } from 'lucide-react';

export const TermsConditions: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#FAF9F6] py-4 sm:py-8 px-3 sm:px-8">
      <div className="max-w-4xl mx-auto space-y-4">
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-1 text-xs font-bold text-[#8C3B1B] hover:underline bg-stone-100/80 px-2.5 py-1 rounded border border-stone-200"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Home
          </Link>
        </div>

        <div className="bg-white border border-stone-200 rounded-lg p-6 sm:p-10 space-y-6 text-stone-700 text-xs sm:text-sm leading-relaxed">
          <div className="border-b border-stone-200 pb-4 space-y-1">
            <div className="flex items-center gap-2 text-[#8C3B1B] font-bold text-xs">
              <FileText className="w-4 h-4" />
              TERMS OF SERVICE
            </div>
            <h1 className="text-2xl font-extrabold text-stone-900">Terms & Conditions</h1>
            <p className="text-xs text-stone-500">Last updated: August 2026 • Official Vijayrath Premium Delight Website</p>
          </div>

          <p>
            Welcome to <strong>VIJAYRATH PREMIUM DELIGHT</strong>. By accessing or purchasing from https://vijayrathfood.com/, you agree to comply with and be bound by the following terms.
          </p>

          <h2 className="font-bold text-stone-900 text-base">1. Product Availability & Pricing</h2>
          <p>
            All product prices, weights, and availability are subject to change. Prices listed on the website are inclusive of applicable taxes unless stated otherwise.
          </p>

          <h2 className="font-bold text-stone-900 text-base">2. Order Acceptance & Shipping</h2>
          <p>
            Orders placed are subject to verification and stock availability. We reserve the right to cancel orders in case of incorrect pricing or unserviceable delivery locations.
          </p>

          <h2 className="font-bold text-stone-900 text-base">3. Intellectual Property & Branding</h2>
          <p>
            The official shop logo, brand names, product photography, and text content are property of VIJAYRATH PREMIUM DELIGHT since 1996.
          </p>

          <h2 className="font-bold text-stone-900 text-base">4. Governing Law</h2>
          <p>
            These terms are governed by and construed in accordance with the laws of India.
          </p>
        </div>
      </div>
    </div>
  );
};
