import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { RecaptchaVerifier } from 'firebase/auth';
import { firebaseAuth, isFirebaseConfigured } from '../../lib/firebase';
import {
  validateIndianMobile,
  maskPhoneNumber,
  formatDisplayMobile,
  validateOtpCode,
  sanitizeReturnUrl
} from '../../utils/phoneAuth';
import {
  ShieldCheck,
  ArrowRight,
  Edit2,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Lock,
  Sparkles
} from 'lucide-react';

const RESEND_COOLDOWN_SECONDS = 30;

export const Login: React.FC = () => {
  const { isAuthenticated, sendPhoneOtp, verifyPhoneOtp } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Determine safe redirect destination
  const safeReturnUrl = sanitizeReturnUrl(searchParams.get('returnUrl'));

  // Step 1: 'phone' | Step 2: 'otp'
  const [step, setStep] = useState<'phone' | 'otp'>('phone');

  // Phone input state
  const [countryCode] = useState('+91');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [phoneError, setPhoneError] = useState<string | null>(null);

  // OTP inputs state (6 individual digits)
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [otpError, setOtpError] = useState<string | null>(null);

  // Request state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);

  // Focus management for OTP inputs
  const otpInputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const phoneInputRef = useRef<HTMLInputElement | null>(null);

  // If already authenticated, do not show login; redirect immediately
  useEffect(() => {
    if (isAuthenticated) {
      navigate(safeReturnUrl, { replace: true });
    }
  }, [isAuthenticated, navigate, safeReturnUrl]);

  // Focus phone input on initial mount
  useEffect(() => {
    if (step === 'phone' && phoneInputRef.current) {
      phoneInputRef.current.focus();
    }
  }, [step]);

  // Resend cooldown countdown timer
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  // Focus first OTP input when entering 'otp' step
  useEffect(() => {
    if (step === 'otp') {
      const firstInput = otpInputRefs.current[0];
      if (firstInput) {
        setTimeout(() => firstInput.focus(), 50);
      }
    }
  }, [step]);

  // Helper to get or initialize invisible RecaptchaVerifier
  const getRecaptchaVerifier = () => {
    if (!isFirebaseConfigured || !firebaseAuth) return null;
    try {
      if ((window as any).recaptchaVerifier) {
        return (window as any).recaptchaVerifier;
      }
      const container = document.getElementById('recaptcha-container');
      if (!container) return null;

      const verifier = new RecaptchaVerifier(firebaseAuth, 'recaptcha-container', {
        size: 'invisible'
      });
      (window as any).recaptchaVerifier = verifier;
      return verifier;
    } catch (e) {
      console.warn('reCAPTCHA init error:', e);
      return null;
    }
  };

  // Handle phone number input change
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value.replace(/\D/g, '').slice(0, 10);
    setPhoneNumber(rawValue);
    if (phoneError) setPhoneError(null);
  };

  // Step 1: Send OTP
  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setPhoneError(null);
    setOtpError(null);

    const validation = validateIndianMobile(phoneNumber);
    if (!validation.isValid || !validation.cleanDigits) {
      setPhoneError(validation.error || 'Please enter a valid 10-digit Indian mobile number.');
      return;
    }

    setIsSubmitting(true);
    try {
      const appVerifier = getRecaptchaVerifier();
      const res = await sendPhoneOtp(validation.cleanDigits, appVerifier);
      if (res.success) {
        setStep('otp');
        setResendCooldown(RESEND_COOLDOWN_SECONDS);
        setSuccessNotice(`Verification code sent to +91 ${validation.cleanDigits.slice(0, 5)} ${validation.cleanDigits.slice(5)}`);
      } else {
        setPhoneError(res.error || 'Failed to send OTP. Please check the mobile number and try again.');
      }
    } catch (err: any) {
      setPhoneError(err.message || 'An unexpected error occurred while requesting OTP.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle individual digit input in OTP step
  const handleDigitChange = (index: number, value: string) => {
    const cleaned = value.replace(/\D/g, '');
    const newDigits = [...otpDigits];

    if (cleaned.length > 1) {
      const pasteDigits = cleaned.slice(0, 6).split('');
      for (let i = 0; i < 6; i++) {
        newDigits[i] = pasteDigits[i] || '';
      }
      setOtpDigits(newDigits);
      const nextIndex = Math.min(pasteDigits.length, 5);
      otpInputRefs.current[nextIndex]?.focus();
      return;
    }

    newDigits[index] = cleaned;
    setOtpDigits(newDigits);
    if (otpError) setOtpError(null);

    if (cleaned && index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  // Handle key navigation (Backspace, Arrow keys) in OTP inputs
  const handleDigitKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      if (!otpDigits[index] && index > 0) {
        const newDigits = [...otpDigits];
        newDigits[index - 1] = '';
        setOtpDigits(newDigits);
        otpInputRefs.current[index - 1]?.focus();
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  // Handle OTP paste anywhere on the OTP screen
  const handleOtpPaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasteData) return;

    const newDigits = [...otpDigits];
    for (let i = 0; i < 6; i++) {
      newDigits[i] = pasteData[i] || '';
    }
    setOtpDigits(newDigits);
    if (otpError) setOtpError(null);

    const targetFocus = Math.min(pasteData.length, 5);
    otpInputRefs.current[targetFocus]?.focus();
  };

  // Step 2: Verify OTP
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setOtpError(null);

    const fullOtp = otpDigits.join('');
    const validation = validateOtpCode(fullOtp);

    if (!validation.isValid || !validation.cleanCode) {
      setOtpError(validation.error || 'Please enter all 6 digits of the OTP.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await verifyPhoneOtp(phoneNumber, validation.cleanCode);
      if (res.success) {
        navigate(safeReturnUrl, { replace: true });
      } else {
        setOtpError(res.error || 'Invalid verification code. Please check and try again.');
      }
    } catch (err: any) {
      setOtpError(err.message || 'OTP verification failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Resend OTP handler
  const handleResendOtp = async () => {
    if (resendCooldown > 0 || isResending) return;

    setIsResending(true);
    setOtpError(null);
    setSuccessNotice(null);

    try {
      const appVerifier = getRecaptchaVerifier();
      const res = await sendPhoneOtp(phoneNumber, appVerifier);
      if (res.success) {
        setResendCooldown(RESEND_COOLDOWN_SECONDS);
        setSuccessNotice('New verification code sent via SMS.');
        setOtpDigits(['', '', '', '', '', '']);
        otpInputRefs.current[0]?.focus();
      } else {
        setOtpError(res.error || 'Unable to resend OTP at this time. Please wait before trying again.');
      }
    } catch (err: any) {
      setOtpError(err.message || 'Failed to resend verification code.');
    } finally {
      setIsResending(false);
    }
  };

  // Allow user to edit their phone number
  const handleEditPhone = () => {
    setStep('phone');
    setOtpDigits(['', '', '', '', '', '']);
    setOtpError(null);
    setSuccessNotice(null);
  };

  const isPhoneValid = phoneNumber.length === 10 && /^[6-9]/.test(phoneNumber);
  const isOtpComplete = otpDigits.every(d => d.length === 1);

  return (
    <div className="min-h-screen bg-[#FAF9F6] py-8 sm:py-14 px-4 flex flex-col items-center justify-center font-sans">
      {/* Invisible reCAPTCHA container for Firebase Phone Auth */}
      <div id="recaptcha-container"></div>

      <div className="max-w-md w-full bg-white border border-stone-200 rounded-2xl p-6 sm:p-9 shadow-sm space-y-6 relative">
        {/* Brand Emblem & Welcome Header */}
        <div className="text-center space-y-3">
          <Link to="/" className="inline-block transition-transform hover:scale-102">
            <img
              src="/logo-transparent.png"
              alt="VijayRath Premium Delite"
              className="h-16 w-auto mx-auto object-contain"
            />
          </Link>
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-50 text-[#8C3B1B] border border-amber-200/80 mb-1">
              <Sparkles className="w-3 h-3 text-[#8C3B1B]" /> Artisans Since 1996
            </span>
            <h1 className="text-xl sm:text-2xl font-black text-stone-900 tracking-tight">
              {step === 'phone' ? 'Login or Sign Up' : 'Verify Mobile Number'}
            </h1>
            <p className="text-xs text-stone-500 mt-1">
              {step === 'phone'
                ? 'Enter your Indian mobile number to access exclusive namkeen, bakery & rewards'
                : 'Enter the 6-digit verification code sent to your phone'}
            </p>
          </div>
        </div>

        {/* STEP 1: PHONE NUMBER FORM */}
        {step === 'phone' && (
          <form onSubmit={handleRequestOtp} className="space-y-5">
            {phoneError && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-xs p-3 rounded-xl flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                <span>{phoneError}</span>
              </div>
            )}

            <div>
              <label htmlFor="phone-input" className="block text-xs font-bold text-stone-800 mb-1.5">
                Indian Mobile Number
              </label>
              <div className="flex items-center rounded-xl border border-stone-300 bg-stone-50/50 focus-within:bg-white focus-within:border-[#8C3B1B] focus-within:ring-2 focus-within:ring-[#8C3B1B]/15 transition-all overflow-hidden">
                {/* +91 Country Badge */}
                <div className="flex items-center gap-1.5 px-3 py-3 bg-stone-100 border-r border-stone-200 text-stone-700 select-none text-xs font-bold">
                  <span className="text-base leading-none" role="img" aria-label="India Flag">🇮🇳</span>
                  <span>{countryCode}</span>
                </div>

                {/* 10-Digit Mobile Input */}
                <input
                  id="phone-input"
                  ref={phoneInputRef}
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  placeholder="98765 43210"
                  value={formatDisplayMobile(phoneNumber)}
                  onChange={handlePhoneChange}
                  maxLength={11}
                  className="flex-1 px-3 py-3 bg-transparent text-stone-900 text-sm font-semibold tracking-wide placeholder:text-stone-400 placeholder:font-normal focus:outline-none"
                  aria-describedby="phone-hint"
                />

                {isPhoneValid && (
                  <div className="pr-3 text-emerald-600">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                )}
              </div>
              <p id="phone-hint" className="text-[11px] text-stone-500 mt-1.5">
                A 6-digit OTP will be sent via SMS to verify this number
              </p>
            </div>

            {/* GET OTP Button */}
            <button
              type="submit"
              disabled={isSubmitting || !isPhoneValid}
              className="w-full bg-[#8C3B1B] hover:bg-[#722F15] text-white font-extrabold py-3.5 px-4 text-xs tracking-wider uppercase rounded-xl transition-all flex items-center justify-center gap-2 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer active:scale-[0.99]"
            >
              {isSubmitting ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Sending OTP...</span>
                </>
              ) : (
                <>
                  <span>Get OTP</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            {/* Terms and Privacy policy notice */}
            <div className="text-center text-[11px] text-stone-500 leading-relaxed pt-1">
              By proceeding, you agree to VijayRath's{' '}
              <Link to="/terms-conditions" className="text-[#8C3B1B] underline hover:text-[#722F15] font-semibold">
                Terms & Conditions
              </Link>{' '}
              and{' '}
              <Link to="/privacy-policy" className="text-[#8C3B1B] underline hover:text-[#722F15] font-semibold">
                Privacy Policy
              </Link>
            </div>
          </form>
        )}

        {/* STEP 2: DEDICATED OTP VERIFICATION FORM */}
        {step === 'otp' && (
          <form onSubmit={handleVerifyOtp} className="space-y-5">
            {/* Masked destination number card with Edit button */}
            <div className="bg-stone-50 border border-stone-200 rounded-xl p-3 flex items-center justify-between">
              <div className="space-y-0.5">
                <span className="text-[10px] uppercase font-bold text-stone-500 tracking-wider">
                  Sent to mobile
                </span>
                <p className="text-xs font-black text-stone-900 tracking-wider font-mono">
                  {maskPhoneNumber(phoneNumber)}
                </p>
              </div>
              <button
                type="button"
                onClick={handleEditPhone}
                className="text-xs font-bold text-[#8C3B1B] hover:text-[#722F15] inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg hover:bg-stone-100 transition-colors cursor-pointer"
              >
                <Edit2 className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>
            </div>

            {/* Success Notice if OTP just sent/resent */}
            {successNotice && (
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs p-3 rounded-xl flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                <span>{successNotice}</span>
              </div>
            )}

            {/* Error Message banner */}
            {otpError && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-xs p-3 rounded-xl flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                <span>{otpError}</span>
              </div>
            )}

            {/* 6 Individual Digit Inputs */}
            <div>
              <label className="block text-xs font-bold text-stone-800 mb-2.5 text-center">
                Enter 6-Digit Verification Code
              </label>
              <div
                className="flex items-center justify-center gap-2 sm:gap-3"
                onPaste={handleOtpPaste}
              >
                {otpDigits.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={el => { otpInputRefs.current[idx] = el; }}
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={1}
                    value={digit}
                    onChange={e => handleDigitChange(idx, e.target.value)}
                    onKeyDown={e => handleDigitKeyDown(idx, e)}
                    className="w-10 h-12 sm:w-12 sm:h-14 text-center text-lg sm:text-xl font-black text-stone-900 bg-stone-50 border-2 border-stone-200 rounded-xl focus:bg-white focus:border-[#8C3B1B] focus:ring-2 focus:ring-[#8C3B1B]/15 focus:outline-none transition-all"
                    aria-label={`Digit ${idx + 1}`}
                  />
                ))}
              </div>
            </div>

            {/* VERIFY & CONTINUE Button */}
            <button
              type="submit"
              disabled={isSubmitting || !isOtpComplete}
              className="w-full bg-[#8C3B1B] hover:bg-[#722F15] text-white font-extrabold py-3.5 px-4 text-xs tracking-wider uppercase rounded-xl transition-all flex items-center justify-center gap-2 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer active:scale-[0.99]"
            >
              {isSubmitting ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Verifying Code...</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>Verify & Proceed</span>
                </>
              )}
            </button>

            {/* RESEND OTP SECTION */}
            <div className="text-center pt-1 text-xs">
              {resendCooldown > 0 ? (
                <span className="text-stone-500 font-medium">
                  Resend code in <strong className="text-stone-800 font-mono">{resendCooldown}s</strong>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={isResending}
                  className="text-[#8C3B1B] hover:text-[#722F15] font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isResending ? 'animate-spin' : ''}`} />
                  <span>{isResending ? 'Resending...' : 'Resend OTP'}</span>
                </button>
              )}
            </div>
          </form>
        )}

        {/* Footer: Security Emblem & Brand Assurance */}
        <div className="border-t border-stone-100 pt-4 flex items-center justify-center text-xs text-stone-400">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>100% Secure &amp; 256-bit SSL Encrypted</span>
          </span>
        </div>
      </div>
    </div>
  );
};
