import React from 'react';
import { Link } from 'react-router-dom';
import { Shield, ArrowLeft } from 'lucide-react';

export const PrivacyPolicy: React.FC = () => {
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
              <Shield className="w-4 h-4" />
              LEGAL INFORMATION
            </div>
            <h1 className="text-2xl font-extrabold text-stone-900">Privacy Policy</h1>
            <p className="text-xs text-stone-500">Last updated: August 2026 • Official Vijayrath Premium Delight Website</p>
          </div>

          <p>
            At <strong>VIJAYRATH PREMIUM DELIGHT</strong> (https://vijayrathfood.com/), we are committed to protecting your privacy and ensuring the security of your personal information.
          </p>

          <h2 className="font-bold text-stone-900 text-base">1. Information We Collect</h2>
          <p>
            We collect personal information necessary to fulfill your Namkeen and Bakery orders, including your name, email address, phone number, delivery address, and order transaction history.
          </p>

          <h2 className="font-bold text-stone-900 text-base">2. How We Use Your Information</h2>
          <ul className="list-disc pl-5 space-y-1">
            <li>To process and deliver your orders accurately.</li>
            <li>To send order status updates and shipping tracking info.</li>
            <li>To respond to customer care inquiries and support requests.</li>
            <li>To improve our online store performance and product offerings.</li>
          </ul>

          <h2 className="font-bold text-stone-900 text-base">3. Data Security & Integrity</h2>
          <p>
            We use industry-standard encryption protocols and secure database policies (Row Level Security) to prevent unauthorized access, loss, or alteration of user data.
          </p>

          <h2 className="font-bold text-stone-900 text-base">4. Contact Us</h2>
          <p>
            If you have any questions regarding our Privacy Policy, please contact customer support at <strong>support@vijayrathfood.com</strong>.
          </p>
        </div>
      </div>
    </div>
  );
};
