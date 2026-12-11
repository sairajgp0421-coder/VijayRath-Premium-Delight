import React, { useEffect, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';

interface SplashScreenProps {
  onFinish?: () => void;
}

const SPLASH_DURATION_MS = 7000;
const FADE_OUT_DURATION_MS = 500;
const PROGRESS_DURATION_MS = SPLASH_DURATION_MS - FADE_OUT_DURATION_MS;

export const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  const [progress, setProgress] = useState(0);
  const [isExiting, setIsExiting] = useState(false);
  const onFinishRef = useRef(onFinish);

  useEffect(() => {
    onFinishRef.current = onFinish;
  }, [onFinish]);

  useEffect(() => {
    let rafId = 0;
    const startTime = performance.now();

    const updateProgress = (now: number) => {
      const elapsed = now - startTime;
      const ratio = Math.min(1, elapsed / PROGRESS_DURATION_MS);
      // Smooth ease-out curve reaching 100% right before fade-out begins
      const eased = 1 - Math.pow(1 - ratio, 1.35);
      const nextValue = Math.min(100, Math.round(eased * 100));
      setProgress(nextValue);

      if (ratio < 1) {
        rafId = requestAnimationFrame(updateProgress);
      }
    };

    rafId = requestAnimationFrame(updateProgress);

    const fadeTimer = setTimeout(() => {
      setProgress(100);
      setIsExiting(true);
    }, PROGRESS_DURATION_MS);

    const finishTimer = setTimeout(() => {
      onFinishRef.current?.();
    }, SPLASH_DURATION_MS);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(fadeTimer);
      clearTimeout(finishTimer);
    };
  }, []);

  return (
    <div
      className={`fixed inset-0 z-50 bg-gradient-to-b from-[#FAF9F6] via-[#FFFFFF] to-[#F7EFEA] flex flex-col items-center justify-center px-5 py-6 min-h-screen min-h-[100dvh] w-full select-none font-sans overflow-hidden transition-all duration-500 ease-out ${
        isExiting ? 'opacity-0 scale-[1.01] pointer-events-none' : 'opacity-100 scale-100'
      }`}
      aria-label="Vijayrath Premium Delight Loading Screen"
      role="status"
      aria-live="polite"
    >
      {/* Subtle decorative radial accent */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,rgba(140,59,27,0.06)_0%,transparent_60%)]"
      />

      <div className="relative z-10 flex flex-col items-center justify-center text-center max-w-md w-full space-y-6 sm:space-y-7">
        {/* Heritage Pill */}
        <div className="vr-splash-text inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200/80 text-[#8C3B1B] text-[10px] sm:text-xs font-bold uppercase tracking-widest shadow-2xs">
          <Sparkles className="w-3 h-3 shrink-0" />
          <span>Artisans Since 1996</span>
        </div>

        {/* Brand Logo Container (Reserved aspect prevents CLS) */}
        <div className="vr-splash-logo relative flex items-center justify-center p-4 sm:p-5 rounded-2xl bg-white border border-stone-200/80 shadow-[0_10px_30px_rgba(140,59,27,0.08)]">
          <img
            src="/logo-transparent.png"
            alt="VijayRath Premium Delight Logo"
            width={220}
            height={112}
            onError={(e) => {
              (e.target as HTMLImageElement).src = '/logo.svg';
            }}
            className="h-20 sm:h-24 md:h-28 w-auto object-contain"
            loading="eager"
          />
        </div>

        {/* Brand Title & Tagline */}
        <div className="vr-splash-text space-y-1.5 px-2">
          <h1 className="text-xl sm:text-2xl md:text-3xl font-black tracking-tight text-stone-900">
            VIJAYRATH <span className="text-[#8C3B1B]">PREMIUM DELIGHT</span>
          </h1>
          <p className="text-xs sm:text-sm text-stone-600 font-medium">
            Authentic Indian Namkeen &amp; Traditional Bakery
          </p>
        </div>

        {/* Smooth 0% - 100% Progress Indicator */}
        <div className="vr-splash-text w-full max-w-[260px] sm:max-w-xs space-y-2 pt-1">
          <div
            className="w-full h-1.5 bg-[#EAE5DF] rounded-full overflow-hidden shadow-inner"
            role="progressbar"
            aria-label="Storefront loading progress"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full bg-gradient-to-r from-[#6F2E14] via-[#8C3B1B] to-[#C2592B] rounded-full transition-[width] duration-100 ease-linear"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[11px] text-stone-500 font-semibold px-0.5">
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#8C3B1B] animate-pulse" />
              <span>Preparing your fresh store...</span>
            </span>
            <span className="font-mono font-bold text-[#8C3B1B] tabular-nums">
              {progress}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
