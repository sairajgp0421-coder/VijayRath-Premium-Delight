import React from 'react';

interface VijayrathLogoProps {
  className?: string;
  variant?: 'full' | 'icon-only' | 'light';
  height?: number | string;
}

export const VijayrathLogo: React.FC<VijayrathLogoProps> = ({
  className = '',
  height
}) => {
  return (
    <img
      src="/logo-transparent.png"
      alt="VIJAYRATH PREMIUM DELIGHTS - SINCE 1996"
      className={`object-contain transition-transform duration-300 ${className}`}
      style={height ? { height } : undefined}
      loading="eager"
    />
  );
};
