import React from 'react';

interface VegMarkProps {
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
  showText?: boolean;
}

export const VegMark: React.FC<VegMarkProps> = ({ size = 'sm', className = '', showText = false }) => {
  const dims = {
    xs: { box: 'w-2.5 h-2.5 p-[1px]', dot: 'w-1 h-1', text: 'text-[8px]' },
    sm: { box: 'w-3 h-3 p-[1.5px]', dot: 'w-1.5 h-1.5', text: 'text-[9px]' },
    md: { box: 'w-4 h-4 p-0.5', dot: 'w-2 h-2', text: 'text-[11px]' },
    lg: { box: 'w-5 h-5 p-0.5', dot: 'w-2.5 h-2.5', text: 'text-xs' }
  }[size];

  return (
    <div className={`inline-flex items-center gap-1.5 ${className}`} title="100% Pure Vegetarian">
      <div className={`inline-flex items-center justify-center border-2 border-emerald-600 bg-white rounded-xs ${dims.box}`}>
        <div className={`rounded-full bg-emerald-600 ${dims.dot}`} />
      </div>
      {showText && (
        <span className={`font-bold tracking-wider text-emerald-800 uppercase ${dims.text}`}>
          100% Pure Veg
        </span>
      )}
    </div>
  );
};
