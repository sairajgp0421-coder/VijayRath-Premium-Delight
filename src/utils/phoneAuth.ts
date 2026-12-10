/**
 * Indian Mobile Number and OTP Authentication Utilities
 * For VijayRath Premium Delight E-Commerce
 */

/**
 * Validates an Indian mobile phone number.
 * Standard Indian mobile numbers are 10 digits and start with 6, 7, 8, or 9.
 */
export function validateIndianMobile(rawPhone: string): {
  isValid: boolean;
  cleanDigits?: string;
  e164Format?: string;
  error?: string;
} {
  if (!rawPhone || !rawPhone.trim()) {
    return { isValid: false, error: 'Please enter your 10-digit mobile number.' };
  }

  // Remove spaces, hyphens, parentheses, and leading '+'
  let sanitized = rawPhone.replace(/[\s\-().]/g, '');

  // Strip leading '+91' or '91' if user included the country code
  if (sanitized.startsWith('+91')) {
    sanitized = sanitized.substring(3);
  } else if (sanitized.startsWith('91') && sanitized.length === 12) {
    sanitized = sanitized.substring(2);
  } else if (sanitized.startsWith('0') && sanitized.length === 11) {
    sanitized = sanitized.substring(1);
  }

  // Ensure only numeric digits remain
  if (!/^\d+$/.test(sanitized)) {
    return { isValid: false, error: 'Mobile number must contain digits only.' };
  }

  if (sanitized.length < 10) {
    return { isValid: false, error: `Enter all 10 digits (currently ${sanitized.length} digits).` };
  }

  if (sanitized.length > 10) {
    return { isValid: false, error: 'Mobile number cannot exceed 10 digits.' };
  }

  // Indian mobile numbers must start with 6, 7, 8, or 9
  if (!/^[6-9]/.test(sanitized)) {
    return {
      isValid: false,
      error: 'Please enter a valid Indian mobile number starting with 6, 7, 8, or 9.'
    };
  }

  return {
    isValid: true,
    cleanDigits: sanitized,
    e164Format: `+91${sanitized}`
  };
}

/**
 * Masks an Indian phone number for privacy display on OTP screens.
 * Example: "9876543210" -> "+91 98*** **210"
 */
export function maskPhoneNumber(phone: string): string {
  const validation = validateIndianMobile(phone);
  if (!validation.isValid || !validation.cleanDigits) {
    return phone;
  }
  const digits = validation.cleanDigits;
  const firstTwo = digits.substring(0, 2);
  const lastThree = digits.substring(7);
  return `+91 ${firstTwo}*** **${lastThree}`;
}

/**
 * Formats 10 digits into standard Indian spacing: "98765 43210"
 */
export function formatDisplayMobile(digits: string): string {
  const clean = digits.replace(/\D/g, '').slice(0, 10);
  if (clean.length > 5) {
    return `${clean.slice(0, 5)} ${clean.slice(5)}`;
  }
  return clean;
}

/**
 * Validates a 6-digit SMS OTP token.
 */
export function validateOtpCode(code: string): {
  isValid: boolean;
  cleanCode?: string;
  error?: string;
} {
  if (!code || !code.trim()) {
    return { isValid: false, error: 'Please enter the 6-digit OTP.' };
  }

  const clean = code.replace(/\D/g, '').trim();

  if (clean.length !== 6) {
    return { isValid: false, error: 'OTP must be exactly 6 digits.' };
  }

  return { isValid: true, cleanCode: clean };
}

/**
 * Safely sanitizes return URLs to prevent open redirects and login loops.
 */
export function sanitizeReturnUrl(returnUrl: string | null | undefined): string {
  if (!returnUrl) return '/';

  const decoded = decodeURIComponent(returnUrl).trim();

  // Must begin with a single slash, not double slashes (protocol-relative), and not contain backslashes
  if (
    decoded.startsWith('/') &&
    !decoded.startsWith('//') &&
    !decoded.includes('\\') &&
    !decoded.includes(':') // Prevents "javascript:", "data:", etc.
  ) {
    // Avoid redirecting back to login or register
    if (decoded.startsWith('/login') || decoded.startsWith('/register')) {
      return '/';
    }
    return decoded;
  }

  return '/';
}
