import React, { useState, useEffect, useRef } from 'react';
import {
  Clock,
  CheckCircle2,
  XCircle,
  RotateCw,
  Copy,
  Check,
  Smartphone
} from 'lucide-react';
import { CreateQrResponse, PaymentAPI, PaymentStatusResponse } from '../../services/paymentApi';
import { PaymentStatus } from '../../types';

interface UpiQrPaymentModalProps {
  paymentData: CreateQrResponse;
  onPaymentSuccess: (orderId: string) => void;
  onRetry: () => void;
  onClose: () => void;
}

export const UpiQrPaymentModal: React.FC<UpiQrPaymentModalProps> = ({
  paymentData,
  onPaymentSuccess,
  onRetry,
  onClose
}) => {
  const [secondsRemaining, setSecondsRemaining] = useState<number>(() => {
    if (paymentData.expires_at) {
      const diff = Math.floor((new Date(paymentData.expires_at).getTime() - Date.now()) / 1000);
      return Math.max(0, Math.min(diff, 12 * 60));
    }
    return 12 * 60; // 12 minutes default
  });

  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus | 'CHECKING'>(
    paymentData.status || 'PENDING'
  );
  const [statusMessage, setStatusMessage] = useState<string>('Scan QR with any UPI app on your phone');
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [isManualChecking, setIsManualChecking] = useState(false);
  const [simulating, setSimulating] = useState(false);

  const pollIntervalRef = useRef<any>(null);
  const pollCountRef = useRef<number>(0);

  // 1. Countdown Timer
  useEffect(() => {
    if (paymentStatus === 'PAID' || paymentStatus === 'FAILED' || paymentStatus === 'EXPIRED') {
      return;
    }

    const timer = setInterval(() => {
      setSecondsRemaining(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          setPaymentStatus('EXPIRED');
          setStatusMessage('This UPI QR code has expired. No money was deducted from your account.');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [paymentStatus]);

  // 2. Safe Authoritative Polling
  const checkStatusAuthoritatively = React.useCallback(async (isManual = false) => {
    if (isManual) setIsManualChecking(true);
    try {
      const res: PaymentStatusResponse = await PaymentAPI.checkPaymentStatus(paymentData.order_id);

      if (res.is_paid || res.status === 'PAID') {
        setPaymentStatus('PAID');
        setStatusMessage('Payment verified successfully! Redirecting...');
        if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
        // Delay slightly for smooth user transition
        setTimeout(() => {
          onPaymentSuccess(paymentData.order_id);
        }, 1500);
      } else if (res.status === 'EXPIRED') {
        setPaymentStatus('EXPIRED');
        setStatusMessage('Payment request has expired.');
        if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
      } else if (res.status === 'FAILED') {
        setPaymentStatus('FAILED');
        setStatusMessage(res.error || 'Payment failed or declined by your bank.');
        if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
      }
    } catch (err: any) {
      console.warn('Payment status polling check error:', err);
    } finally {
      if (isManual) setIsManualChecking(false);
    }
  }, [paymentData.order_id, onPaymentSuccess]);

  useEffect(() => {
    // Only poll while pending
    if (paymentStatus !== 'PENDING') return;

    pollIntervalRef.current = setInterval(() => {
      pollCountRef.current += 1;
      // After 3 minutes (approx 45 checks at 4s intervals), slow down polling to 8s
      checkStatusAuthoritatively(false);
    }, 4000);

    return () => {
      if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
    };
  }, [paymentStatus, checkStatusAuthoritatively]);

  // Format seconds to mm:ss
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Copy UPI string
  const handleCopyUpiString = () => {
    if (navigator.clipboard && paymentData.upi_intent_url) {
      navigator.clipboard.writeText(paymentData.upi_intent_url);
      setCopiedUpi(true);
      setTimeout(() => setCopiedUpi(false), 2000);
    }
  };

  // Development simulation trigger
  const handleSimulate = async (outcome: 'SUCCESS' | 'FAILURE') => {
    setSimulating(true);
    try {
      await PaymentAPI.simulatePayment(paymentData.order_id, outcome);
      await checkStatusAuthoritatively(true);
    } catch (e: any) {
      alert('Simulation error: ' + e.message);
    } finally {
      setSimulating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-900/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 font-sans">
      <div className="relative bg-white rounded-3xl shadow-2xl max-w-sm sm:max-w-md w-full overflow-hidden border border-stone-200">
        
        {/* TOP CLOSE BUTTON */}
        {paymentStatus !== 'PAID' && (
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-500 hover:text-stone-800 flex items-center justify-center transition text-sm z-10"
            title="Cancel & Close"
            aria-label="Close"
          >
            ✕
          </button>
        )}

        {/* 1. CLEAN LOGO HEADER */}
        <div className="pt-6 pb-4 px-6 text-center border-b border-stone-100">
          <div className="flex justify-center items-center mb-2">
            <img
              src="/logo-transparent.png"
              alt="VijayRath"
              className="h-12 w-auto object-contain mx-auto"
            />
          </div>
          <h3 className="font-extrabold text-base text-stone-900 tracking-tight">
            Scan &amp; Pay with UPI
          </h3>
          <p className="text-xs text-stone-500 mt-0.5">
            Use Google Pay, PhonePe, Paytm or any UPI app
          </p>

          {/* Amount & Order Reference Pill */}
          <div className="mt-3 py-2.5 px-4 bg-amber-50/80 rounded-xl border border-amber-200/70 flex items-center justify-between">
            <div className="text-left">
              <span className="text-[10px] text-stone-500 font-semibold uppercase tracking-wider block">
                Order Reference
              </span>
              <span className="text-xs font-mono font-bold text-stone-900">
                {paymentData.order_number}
              </span>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-stone-500 font-semibold uppercase tracking-wider block">
                Payable Amount
              </span>
              <span className="text-lg font-black text-[#8C3B1B]">
                ₹{paymentData.amount.toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        {/* 2. MAIN CONTENT BODY */}
        <div className="p-5 sm:p-6 space-y-4">

          {/* SUCCESS STATE */}
          {paymentStatus === 'PAID' ? (
            <div className="text-center py-6 space-y-3">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center animate-bounce">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h4 className="text-xl font-extrabold text-stone-900">
                Payment Successful!
              </h4>
              <p className="text-xs text-stone-600 max-w-xs mx-auto">
                Received <strong className="text-stone-900">₹{paymentData.amount.toFixed(2)}</strong> for Order #{paymentData.order_number}.
              </p>
              <div className="inline-block bg-emerald-50 text-emerald-800 text-xs font-mono font-bold px-3 py-1.5 rounded-full border border-emerald-200">
                Confirmed &amp; Verified
              </div>
              <p className="text-[11px] text-stone-400">Redirecting to order confirmation...</p>
            </div>
          ) : paymentStatus === 'EXPIRED' ? (
            /* EXPIRED STATE */
            <div className="text-center py-6 space-y-3">
              <div className="w-14 h-14 rounded-full bg-amber-100 text-amber-700 mx-auto flex items-center justify-center">
                <Clock className="w-8 h-8" />
              </div>
              <h4 className="text-base font-bold text-stone-900">QR Code Expired</h4>
              <p className="text-xs text-stone-500 max-w-xs mx-auto">
                For security, dynamic UPI QR codes expire after 12 minutes. No money was deducted.
              </p>
              <button
                type="button"
                onClick={onRetry}
                className="vr-btn-primary text-xs py-2.5 px-6 font-bold flex items-center justify-center gap-2 mx-auto mt-2"
              >
                <RotateCw className="w-3.5 h-3.5" />
                Generate New QR Code
              </button>
            </div>
          ) : paymentStatus === 'FAILED' ? (
            /* FAILED STATE */
            <div className="text-center py-6 space-y-3">
              <div className="w-14 h-14 rounded-full bg-red-100 text-red-600 mx-auto flex items-center justify-center">
                <XCircle className="w-8 h-8" />
              </div>
              <h4 className="text-base font-bold text-stone-900">Payment Failed</h4>
              <p className="text-xs text-red-700">{statusMessage}</p>
              <button
                type="button"
                onClick={onRetry}
                className="vr-btn-primary text-xs py-2.5 px-6 font-bold flex items-center justify-center gap-2 mx-auto mt-2"
              >
                <RotateCw className="w-3.5 h-3.5" />
                Try Again
              </button>
            </div>
          ) : (
            /* ACTIVE QR CODE VIEW */
            <div className="space-y-4">
              
              {/* QR Code Container */}
              <div className="bg-white border border-stone-200 rounded-2xl p-4 flex flex-col items-center justify-center shadow-xs">
                <div className="p-2 bg-white rounded-xl shadow-2xs border border-stone-100">
                  <img
                    src={paymentData.qr_image_url}
                    alt="VijayRath Dynamic UPI QR Code"
                    className="w-52 h-52 sm:w-56 sm:h-56 object-contain rounded-lg"
                  />
                </div>

                {/* Expiry Timer Pill */}
                <div className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-stone-600 bg-stone-50 px-3 py-1 rounded-full border border-stone-200">
                  <Clock className={`w-3.5 h-3.5 ${secondsRemaining < 120 ? 'text-red-600 animate-pulse' : 'text-[#8C3B1B]'}`} />
                  <span>
                    Expires in: <span className="font-mono font-bold text-stone-900">{formatTime(secondsRemaining)}</span>
                  </span>
                </div>
              </div>

              {/* Supported UPI Apps Row */}
              <div className="flex items-center justify-center gap-1.5 flex-wrap text-[11px] font-bold text-stone-700">
                <span className="bg-stone-50 border border-stone-200 px-2 py-0.5 rounded-md">Google Pay</span>
                <span className="bg-stone-50 border border-stone-200 px-2 py-0.5 rounded-md">PhonePe</span>
                <span className="bg-stone-50 border border-stone-200 px-2 py-0.5 rounded-md">Paytm</span>
                <span className="bg-stone-50 border border-stone-200 px-2 py-0.5 rounded-md">BHIM</span>
                <span className="bg-stone-50 border border-stone-200 px-2 py-0.5 rounded-md">Cred</span>
              </div>

              {/* Mobile UPI App Intent (Only on Mobile) */}
              <div className="block sm:hidden pt-1">
                <a
                  href={paymentData.upi_intent_url}
                  className="w-full bg-[#8C3B1B] hover:bg-[#6e2d14] text-white py-2.5 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow transition"
                >
                  <Smartphone className="w-4 h-4" />
                  Tap to Pay in UPI App
                </a>
              </div>

              {/* Real-time Status Pulse & Action Bar */}
              <div className="pt-2 border-t border-stone-100 space-y-2">
                <div className="flex items-center justify-between text-xs px-1">
                  <div className="flex items-center gap-2 text-stone-600 text-[11px]">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                    </span>
                    <span>Waiting for payment...</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => checkStatusAuthoritatively(true)}
                    disabled={isManualChecking}
                    className="text-xs font-bold text-[#8C3B1B] hover:underline flex items-center gap-1"
                  >
                    <RotateCw className={`w-3 h-3 ${isManualChecking ? 'animate-spin' : ''}`} />
                    <span>{isManualChecking ? 'Checking...' : 'Check Status'}</span>
                  </button>
                </div>

                <div className="text-center pt-1">
                  <button
                    type="button"
                    onClick={handleCopyUpiString}
                    className="text-[11px] text-stone-500 hover:text-stone-800 transition flex items-center justify-center gap-1 mx-auto"
                  >
                    {copiedUpi ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedUpi ? 'UPI Link Copied!' : 'Copy UPI Link'}</span>
                  </button>
                </div>
              </div>

              {/* DISCREET DEVELOPER SIMULATION (Minimal & Unobtrusive) */}
              {paymentData.is_simulated && (
                <div className="pt-2 text-center border-t border-dashed border-stone-200">
                  <p className="text-[10px] text-stone-400 mb-1.5">
                    Test Mode Simulator
                  </p>
                  <div className="flex justify-center gap-2">
                    <button
                      type="button"
                      disabled={simulating}
                      onClick={() => handleSimulate('SUCCESS')}
                      className="px-2.5 py-1 text-[10px] font-bold bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded transition"
                    >
                      ✓ Simulate Success
                    </button>
                    <button
                      type="button"
                      disabled={simulating}
                      onClick={() => handleSimulate('FAILURE')}
                      className="px-2.5 py-1 text-[10px] font-bold bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 rounded transition"
                    >
                      ✕ Simulate Fail
                    </button>
                  </div>
                </div>
              )}

            </div>
          )}

        </div>
      </div>
    </div>
  );
};
