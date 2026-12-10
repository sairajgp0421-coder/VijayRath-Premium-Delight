import React from 'react';
import { Smartphone, QrCode, CreditCard, Banknote, ShieldCheck, Zap, Check } from 'lucide-react';

export type PaymentCategory = 'ONLINE' | 'UPI_QR' | 'COD';
export type UpiAppChoice = 'google_pay' | 'phonepe' | 'paytm' | 'other';

export interface PaymentSelection {
  category: PaymentCategory | null;
  upiApp?: UpiAppChoice | null;
}

interface UpiIntentSelectorProps {
  value: PaymentSelection | null;
  onChange: (selection: PaymentSelection) => void;
  payableAmount: number;
  isSimulated?: boolean;
}

export const UpiIntentSelector: React.FC<UpiIntentSelectorProps> = ({
  value,
  onChange,
  payableAmount,
  isSimulated = false
}) => {
  const selectedCategory = value?.category ?? null;
  const selectedApp = value?.upiApp ?? null;

  const handleCategorySelect = (category: PaymentCategory) => {
    // If user clicks the currently selected category, allow toggle or keep selected
    onChange({
      category,
      upiApp: category === 'ONLINE' ? selectedApp : null
    });
  };

  const handleAppSelect = (app: UpiAppChoice) => {
    onChange({
      category: 'ONLINE',
      upiApp: app
    });
  };

  return (
    <div className="space-y-4 font-sans">
      {isSimulated && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-2.5 text-[11px] text-amber-900 flex items-center gap-2">
          <Zap className="w-4 h-4 text-amber-600 shrink-0" />
          <span>
            <strong>Developer Test Environment:</strong> Razorpay Sandbox active. No real funds will be deducted.
          </span>
        </div>
      )}

      {/* Main Payment Options (Blinkit / Zomato 2-Option Standard) */}
      <div className="space-y-3">
        
        {/* OPTION 1: ONLINE PAYMENT (INSTANT UPI / CARDS / QR / NETBANKING) */}
        <div
          className={`rounded-2xl border-2 transition-all overflow-hidden ${
            selectedCategory === 'ONLINE'
              ? 'border-[#8C3B1B] bg-white shadow-sm ring-1 ring-[#8C3B1B]/20'
              : 'border-stone-200 hover:border-stone-300 bg-white'
          }`}
        >
          {/* Main Card Header */}
          <div
            onClick={() => handleCategorySelect('ONLINE')}
            className={`cursor-pointer p-3.5 sm:p-4 flex items-start justify-between gap-3 ${
              selectedCategory === 'ONLINE' ? 'bg-amber-50/50' : 'bg-white'
            }`}
          >
            <div className="flex items-start gap-3">
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  selectedCategory === 'ONLINE' ? 'bg-[#8C3B1B] text-white' : 'bg-stone-100 text-stone-600'
                }`}
              >
                <Smartphone className="w-5 h-5" />
              </div>

              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="font-extrabold text-xs sm:text-sm text-stone-900">
                    Online Payment (Instant UPI, Cards &amp; QR)
                  </h4>
                  <span className="bg-[#8C3B1B] text-white text-[9px] font-black px-1.5 py-0.5 rounded uppercase tracking-wider">
                    RECOMMENDED
                  </span>
                </div>
                <p className="text-[11px] text-stone-600 mt-0.5">
                  Pay securely via Google Pay, PhonePe, Paytm, Any UPI QR, Card or Net Banking.
                </p>
              </div>
            </div>

            <div
              className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                selectedCategory === 'ONLINE'
                  ? 'border-[#8C3B1B] bg-[#8C3B1B] text-white'
                  : 'border-stone-300 bg-white'
              }`}
            >
              {selectedCategory === 'ONLINE' && <Check className="w-3 h-3 stroke-[3]" />}
            </div>
          </div>

          {/* Sub-App Chooser (Visible ONLY when ONLINE is selected) */}
          {selectedCategory === 'ONLINE' && (
            <div className="border-t border-amber-200/60 bg-amber-50/30 p-3 sm:p-4 space-y-2.5">
              <span className="text-[11px] font-bold text-stone-800 block">
                Select your preferred UPI App or payment method:
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {/* Google Pay */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleAppSelect('google_pay');
                  }}
                  className={`flex items-center justify-between p-2.5 rounded-xl border text-left transition-all ${
                    selectedApp === 'google_pay'
                      ? 'border-[#8C3B1B] bg-white shadow-2xs font-bold text-stone-900 ring-1 ring-[#8C3B1B]/30'
                      : 'border-stone-200 hover:border-stone-300 bg-white text-stone-700'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-md bg-stone-100 flex items-center justify-center text-[11px] font-black text-blue-600 border border-stone-200">
                      G
                    </span>
                    <span className="text-xs">Google Pay</span>
                  </div>
                  <div
                    className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                      selectedApp === 'google_pay' ? 'border-[#8C3B1B] bg-[#8C3B1B] text-white' : 'border-stone-300 bg-white'
                    }`}
                  >
                    {selectedApp === 'google_pay' && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                  </div>
                </button>

                {/* PhonePe */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleAppSelect('phonepe');
                  }}
                  className={`flex items-center justify-between p-2.5 rounded-xl border text-left transition-all ${
                    selectedApp === 'phonepe'
                      ? 'border-[#8C3B1B] bg-white shadow-2xs font-bold text-stone-900 ring-1 ring-[#8C3B1B]/30'
                      : 'border-stone-200 hover:border-stone-300 bg-white text-stone-700'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-md bg-purple-100 flex items-center justify-center text-[10px] font-black text-purple-700 border border-purple-200">
                      Pe
                    </span>
                    <span className="text-xs">PhonePe</span>
                  </div>
                  <div
                    className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                      selectedApp === 'phonepe' ? 'border-[#8C3B1B] bg-[#8C3B1B] text-white' : 'border-stone-300 bg-white'
                    }`}
                  >
                    {selectedApp === 'phonepe' && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                  </div>
                </button>

                {/* Paytm */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleAppSelect('paytm');
                  }}
                  className={`flex items-center justify-between p-2.5 rounded-xl border text-left transition-all ${
                    selectedApp === 'paytm'
                      ? 'border-[#8C3B1B] bg-white shadow-2xs font-bold text-stone-900 ring-1 ring-[#8C3B1B]/30'
                      : 'border-stone-200 hover:border-stone-300 bg-white text-stone-700'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-md bg-sky-100 flex items-center justify-center text-[9px] font-black text-sky-700 border border-sky-200">
                      Pay
                    </span>
                    <span className="text-xs">Paytm</span>
                  </div>
                  <div
                    className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                      selectedApp === 'paytm' ? 'border-[#8C3B1B] bg-[#8C3B1B] text-white' : 'border-stone-300 bg-white'
                    }`}
                  >
                    {selectedApp === 'paytm' && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                  </div>
                </button>

                {/* Other UPI / Cards / Net Banking */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleAppSelect('other');
                  }}
                  className={`flex items-center justify-between p-2.5 rounded-xl border text-left transition-all ${
                    selectedApp === 'other'
                      ? 'border-[#8C3B1B] bg-white shadow-2xs font-bold text-stone-900 ring-1 ring-[#8C3B1B]/30'
                      : 'border-stone-200 hover:border-stone-300 bg-white text-stone-700'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-md bg-stone-100 flex items-center justify-center text-stone-600 border border-stone-200">
                      <CreditCard className="w-3.5 h-3.5" />
                    </span>
                    <span className="text-xs">Other UPI / Cards / Net Banking</span>
                  </div>
                  <div
                    className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                      selectedApp === 'other' ? 'border-[#8C3B1B] bg-[#8C3B1B] text-white' : 'border-stone-300 bg-white'
                    }`}
                  >
                    {selectedApp === 'other' && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                  </div>
                </button>
              </div>

              {/* Informative Note */}
              <p className="text-[10px] text-stone-500 pt-1">
                🔒 When you proceed, your selected app will open securely. Enter your UPI PIN only inside your bank app.
              </p>
            </div>
          )}
        </div>

        {/* OPTION 2: CASH ON DELIVERY (COD) */}
        <div
          onClick={() => handleCategorySelect('COD')}
          className={`cursor-pointer rounded-2xl p-3.5 sm:p-4 border-2 transition-all relative ${
            selectedCategory === 'COD'
              ? 'border-[#8C3B1B] bg-amber-50/40 shadow-xs ring-1 ring-[#8C3B1B]/20'
              : 'border-stone-200 hover:border-stone-300 bg-white'
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  selectedCategory === 'COD' ? 'bg-[#8C3B1B] text-white' : 'bg-stone-100 text-stone-600'
                }`}
              >
                <Banknote className="w-5 h-5" />
              </div>

              <div>
                <h4 className="font-extrabold text-xs sm:text-sm text-stone-900">
                  Cash on Delivery (COD)
                </h4>
                <p className="text-[11px] text-stone-600 mt-0.5">
                  Pay cash directly to our delivery courier at your doorstep upon receiving your parcel.
                </p>
              </div>
            </div>

            <div
              className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                selectedCategory === 'COD'
                  ? 'border-[#8C3B1B] bg-[#8C3B1B] text-white'
                  : 'border-stone-300 bg-white'
              }`}
            >
              {selectedCategory === 'COD' && <Check className="w-3 h-3 stroke-[3]" />}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
