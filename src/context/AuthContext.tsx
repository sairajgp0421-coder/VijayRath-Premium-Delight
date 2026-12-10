import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { UserProfile, UserRole } from '../types';
import {
  signInWithPhoneNumber,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  ConfirmationResult,
  ApplicationVerifier,
  RecaptchaVerifier
} from 'firebase/auth';
import {
  doc,
  getDoc,
  setDoc,
  updateDoc
} from 'firebase/firestore';
import { firebaseAuth, firestore, isFirebaseConfigured } from '../lib/firebase';
import { validateIndianMobile, validateOtpCode } from '../utils/phoneAuth';

interface AuthContextType {
  user: UserProfile | null;
  role: UserRole;
  isAuthenticated: boolean;
  loading: boolean;
  sendPhoneOtp: (phone: string, appVerifier?: ApplicationVerifier) => Promise<{ success: boolean; error?: string }>;
  verifyPhoneOtp: (phoneOrToken: string, token?: string) => Promise<{ success: boolean; error?: string }>;
  login: (email: string, password?: string, role?: UserRole) => Promise<{ success: boolean; error?: string }>;
  register: (name: string, email: string, phone: string, password?: string, role?: UserRole) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  updateProfile: (data: Partial<UserProfile>) => Promise<boolean>;
  updateLoyaltyPoints: (delta: number) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTH_STORAGE_KEY = 'vr_auth_user_session';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const confirmationResultRef = useRef<ConfirmationResult | null>(null);
  const pendingPhoneRef = useRef<string>('');

  // Sync or auto-provision profile from Firestore profiles collection
  const syncUserProfile = useCallback(async (userId: string, email?: string, phone?: string) => {
    if (!isFirebaseConfigured) return;
    try {
      const profileRef = doc(firestore, 'profiles', userId);
      const snap = await getDoc(profileRef);
      let profile: any = null;

      if (snap.exists()) {
        profile = snap.data();
      } else {
        const userPhone = phone || '';
        const fallbackEmail = email || (userPhone ? `${userPhone.replace(/[^0-9]/g, '')}@customer.vijayrath.com` : `${userId}@customer.vijayrath.com`);
        const fullName = userPhone ? `Customer ${userPhone.slice(-4)}` : 'Valued Customer';

        // Always provision new users strictly as CUSTOMER; ADMIN must be granted explicitly in Firestore
        const newProfile = {
          id: userId,
          email: fallbackEmail,
          full_name: fullName,
          phone: userPhone,
          role: 'CUSTOMER' as UserRole,
          loyalty_points: 0,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };

        await setDoc(profileRef, newProfile, { merge: true });
        profile = newProfile;
      }

      const resolvedRole: UserRole = profile?.role === 'ADMIN' ? 'ADMIN' : 'CUSTOMER';
      const userEmail = profile?.email || email || '';

      const activeUser: UserProfile = {
        id: userId,
        email: userEmail || (phone ? `${phone.replace(/[^0-9]/g, '')}@customer.vijayrath.com` : ''),
        full_name: profile?.full_name || (resolvedRole === 'ADMIN' ? 'Store Administrator' : (phone ? `Customer ${phone.slice(-4)}` : 'Valued Customer')),
        phone: profile?.phone || phone || '',
        role: resolvedRole,
        loyalty_points: profile?.loyalty_points ?? 0,
        created_at: profile?.created_at || new Date().toISOString()
      };

      setUser(activeUser);
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(activeUser));
    } catch (err) {
      console.error('Firestore sync user profile exception:', err);
    }
  }, []);

  // Initialize Firebase Auth listener (strictly bound to Firebase session; no unauthenticated localStorage fallback)
  useEffect(() => {
    let mounted = true;

    if (!isFirebaseConfigured) {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      setUser(null);
      setLoading(false);
      return () => {
        mounted = false;
      };
    }

    const unsubscribe = onAuthStateChanged(firebaseAuth, async (fbUser) => {
      if (!mounted) return;
      if (fbUser) {
        await syncUserProfile(fbUser.uid, fbUser.email || '', fbUser.phoneNumber || '');
      } else {
        localStorage.removeItem(AUTH_STORAGE_KEY);
        if (mounted) setUser(null);
      }
      if (mounted) setLoading(false);
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, [syncUserProfile]);

  /**
   * Send SMS OTP to an Indian mobile number (+91) via Firebase Phone Auth
   */
  const sendPhoneOtp = async (phone: string, customVerifier?: ApplicationVerifier): Promise<{ success: boolean; error?: string }> => {
    if (!isFirebaseConfigured) {
      return { success: false, error: 'Firebase Authentication is not configured.' };
    }

    const validation = validateIndianMobile(phone);
    if (!validation.isValid || !validation.e164Format) {
      return { success: false, error: validation.error || 'Please enter a valid 10-digit Indian mobile number.' };
    }

    pendingPhoneRef.current = validation.e164Format;

    try {
      let appVerifier = customVerifier;
      if (!appVerifier) {
        if ((window as any).recaptchaVerifier) {
          appVerifier = (window as any).recaptchaVerifier;
        } else {
          const container = document.getElementById('recaptcha-container');
          if (container) {
            appVerifier = new RecaptchaVerifier(firebaseAuth, 'recaptcha-container', {
              size: 'invisible'
            });
            (window as any).recaptchaVerifier = appVerifier;
          }
        }
      }

      if (!appVerifier) {
        return { success: false, error: 'Security verification (reCAPTCHA) could not be initialized. Please refresh and try again.' };
      }

      const confirmation = await signInWithPhoneNumber(firebaseAuth, validation.e164Format, appVerifier);
      confirmationResultRef.current = confirmation;
      return { success: true };
    } catch (err: any) {
      console.error('Firebase sendPhoneOtp error:', err);
      // Clear cached reCAPTCHA widget so subsequent retries can re-initialize cleanly
      if ((window as any).recaptchaVerifier) {
        try {
          (window as any).recaptchaVerifier.clear();
        } catch {
          // ignore cleanup errors
        }
        (window as any).recaptchaVerifier = null;
      }

      let errorMsg = err?.message || 'Failed to send OTP. Please try again.';
      if (err?.code === 'auth/invalid-phone-number') {
        errorMsg = 'Invalid mobile number format. Please enter a valid 10-digit Indian mobile number.';
      } else if (err?.code === 'auth/too-many-requests') {
        errorMsg = 'Too many OTP requests. Please wait a few minutes before trying again.';
      } else if (err?.code === 'auth/quota-exceeded') {
        errorMsg = 'SMS quota exceeded for this project. Please contact store support.';
      } else if (err?.code === 'auth/operation-not-allowed') {
        const rawMsg = String(err?.message || '');
        if (rawMsg.toLowerCase().includes('region') || rawMsg.toLowerCase().includes('sms unable to be sent')) {
          errorMsg = 'SMS delivery for this region (+91 India) is disabled in Firebase SMS Region Policy.';
        } else {
          errorMsg = rawMsg || 'Phone OTP login is not enabled in Firebase Authentication.';
        }
      } else if (err?.code === 'auth/captcha-check-failed') {
        errorMsg = 'reCAPTCHA verification failed. Please refresh the page and try again.';
      }

      return { success: false, error: errorMsg };
    }
  };

  /**
   * Verify SMS OTP code strictly via Firebase Phone Auth confirmation session
   */
  const verifyPhoneOtp = async (phoneOrToken: string, tokenArg?: string): Promise<{ success: boolean; error?: string }> => {
    if (!isFirebaseConfigured) {
      return { success: false, error: 'Firebase Authentication is not configured.' };
    }

    const rawOtp = tokenArg !== undefined ? tokenArg : phoneOrToken;
    const phone = tokenArg !== undefined ? phoneOrToken : (pendingPhoneRef.current || '');

    const otpVal = validateOtpCode(rawOtp);
    if (!otpVal.isValid || !otpVal.cleanCode) {
      return { success: false, error: otpVal.error || 'OTP must be 6 digits.' };
    }

    if (!confirmationResultRef.current) {
      return { success: false, error: 'OTP session expired or not found. Please request a new OTP.' };
    }

    const cleanPhone = phone || pendingPhoneRef.current || '';

    try {
      const userCredential = await confirmationResultRef.current.confirm(otpVal.cleanCode);
      confirmationResultRef.current = null;
      if (userCredential.user) {
        await syncUserProfile(userCredential.user.uid, userCredential.user.email || '', userCredential.user.phoneNumber || cleanPhone);
        return { success: true };
      }
      return { success: false, error: 'Verification succeeded but user session could not be established.' };
    } catch (err: any) {
      console.error('Firebase OTP verification error:', err);
      let errorMsg = 'Invalid verification code. Please check and try again.';
      if (err?.code === 'auth/invalid-verification-code') {
        errorMsg = 'Invalid OTP entered. Please check the 6-digit code sent to your mobile.';
      } else if (err?.code === 'auth/code-expired') {
        errorMsg = 'The verification code has expired. Please request a new OTP.';
      }
      return { success: false, error: errorMsg };
    }
  };

  /**
   * Password login for Store Administrator or standard email login
   */
  const login = async (email: string, password?: string, requestedRole?: UserRole): Promise<{ success: boolean; error?: string }> => {
    if (!isFirebaseConfigured) {
      return {
        success: false,
        error: 'Firebase Authentication is not configured.'
      };
    }

    if (!email || !password) {
      return { success: false, error: 'Email and password are required.' };
    }

    try {
      const userCredential = await signInWithEmailAndPassword(firebaseAuth, email.trim(), password);
      const fbUser = userCredential.user;

      // Verify explicit role from Firestore profiles collection (never infer admin from email string)
      const profileRef = doc(firestore, 'profiles', fbUser.uid);
      const snap = await getDoc(profileRef);
      const profileData = snap.exists() ? snap.data() : null;

      if (requestedRole === 'ADMIN') {
        if (profileData?.role !== 'ADMIN') {
          await signOut(firebaseAuth);
          localStorage.removeItem(AUTH_STORAGE_KEY);
          return {
            success: false,
            error: 'Unauthorized: This account does not possess Store Administrator privileges.'
          };
        }
      }

      await syncUserProfile(fbUser.uid, fbUser.email || email);
      return { success: true };
    } catch (err: any) {
      console.error('Firebase login error:', err);

      let errorMsg = err?.message || 'Authentication error occurred.';
      if (err?.code === 'auth/invalid-credential' || err?.code === 'auth/wrong-password' || err?.code === 'auth/user-not-found') {
        errorMsg = 'Invalid email or password.';
      } else if (err?.code === 'auth/too-many-requests') {
        errorMsg = 'Too many failed login attempts. Please try again later.';
      }
      return { success: false, error: errorMsg };
    }
  };

  /**
   * Register with email & password in Firebase Auth (always provisioned as CUSTOMER)
   */
  const register = async (
    name: string,
    email: string,
    phone: string,
    password?: string,
    _requestedRole: UserRole = 'CUSTOMER'
  ): Promise<{ success: boolean; error?: string }> => {
    if (!isFirebaseConfigured) {
      return { success: false, error: 'Firebase is not configured.' };
    }

    if (!password || password.length < 6) {
      return { success: false, error: 'Password must be at least 6 characters long.' };
    }

    try {
      const userCredential = await createUserWithEmailAndPassword(firebaseAuth, email.trim(), password);
      const fbUser = userCredential.user;

      const profileRef = doc(firestore, 'profiles', fbUser.uid);
      const newProfile = {
        id: fbUser.uid,
        email: email.trim(),
        full_name: name.trim(),
        phone: phone.trim(),
        role: 'CUSTOMER' as UserRole,
        loyalty_points: 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      await setDoc(profileRef, newProfile);
      await syncUserProfile(fbUser.uid, email, phone);
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Registration failed.' };
    }
  };

  /**
   * Logout from Firebase Auth
   */
  const logout = async () => {
    if (isFirebaseConfigured) {
      try {
        await signOut(firebaseAuth);
      } catch (err) {
        console.error('Firebase signOut error:', err);
      }
    }
    setUser(null);
    confirmationResultRef.current = null;
    localStorage.removeItem(AUTH_STORAGE_KEY);
  };

  /**
   * Update non-privileged user profile fields in Firestore
   */
  const updateProfile = async (data: Partial<UserProfile>): Promise<boolean> => {
    if (!user || !isFirebaseConfigured) return false;

    const { id: _id, role: _role, loyalty_points: _lp, created_at: _ca, ...safeData } = data;

    try {
      const profileRef = doc(firestore, 'profiles', user.id);
      await updateDoc(profileRef, {
        ...safeData,
        updated_at: new Date().toISOString()
      });
    } catch (err) {
      console.error('Firestore updateProfile error:', err);
      return false;
    }

    setUser(prev => {
      if (!prev) return null;
      const next = { ...prev, ...safeData };
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(next));
      return next;
    });
    return true;
  };

  /**
   * Update loyalty points in Firestore
   */
  const updateLoyaltyPoints = async (delta: number) => {
    if (!user) return;
    const current = user.loyalty_points || 0;
    const updated = Math.max(0, current + delta);
    const nextUser = { ...user, loyalty_points: updated };
    setUser(nextUser);
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextUser));

    if (isFirebaseConfigured) {
      try {
        const profileRef = doc(firestore, 'profiles', user.id);
        await updateDoc(profileRef, {
          loyalty_points: updated,
          updated_at: new Date().toISOString()
        });
      } catch (e) {
        console.error('Firestore update loyalty points error:', e);
      }
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user?.role || 'CUSTOMER',
        isAuthenticated: !!user,
        loading,
        sendPhoneOtp,
        verifyPhoneOtp,
        login,
        register,
        logout,
        updateProfile,
        updateLoyaltyPoints
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
