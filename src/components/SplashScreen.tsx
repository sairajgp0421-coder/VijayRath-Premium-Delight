import React, { useEffect, useRef } from 'react';

interface SplashScreenProps {
  onFinish?: () => void;
}

const SPLASH_DURATION_MS = 7000;

export const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  const onFinishRef = useRef(onFinish);

  useEffect(() => {
    onFinishRef.current = onFinish;
  }, [onFinish]);

  useEffect(() => {
    const timer = setTimeout(() => {
      onFinishRef.current?.();
    }, SPLASH_DURATION_MS);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 bg-white flex flex-col items-center justify-center p-4 min-h-screen min-h-[100dvh] w-full select-none font-sans overflow-hidden"
      aria-label="Vijayrath Premium Delight Loading Screen"
      role="region"
    >
      <div className="flex flex-col items-center justify-center text-center space-y-4 max-w-lg w-full h-full max-h-[90vh]">
        {/* Full A4 Size Official Logo Card (Exact Aspect Ratio maintained, centered) */}
        <div className="flex-1 flex items-center justify-center w-full max-h-[75vh]">
          <img
            src="/official-logo.png"
            alt="VIJAYRATH PREMIUM DELIGHTS SINCE 1996 - OFFICIAL HD LOGO"
            className="max-w-full max-h-full w-auto h-auto object-contain drop-shadow-xl rounded-xl"
            loading="eager"
          />
        </div>

        {/* Minimal Static Footer Status */}
        <div className="shrink-0 space-y-1.5 pb-2">
          <span className="text-[11px] font-bold text-stone-500 bg-stone-50 px-3.5 py-1 rounded border border-stone-200 uppercase tracking-wider block">
            Initializing Vijayrath Portal...
          </span>
          <p className="text-[10px] text-stone-400 font-medium">
            AUTHENTIC INDIAN NAMKEEN & BAKERY • SINCE 1996
          </p>
        </div>
      </div>
    </div>
  );
};
