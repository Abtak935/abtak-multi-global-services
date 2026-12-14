import React, { useEffect, useState } from 'react';

const DEFAULT_LOGO_PATH = '/src/assets/images/abtak-logo.png';

export function AbtakLogo({
  inverted = false,
  logoUrl = DEFAULT_LOGO_PATH,
  brandName = 'ABTAK',
  brandSubtext = 'Multi Global',
  textColor,
}: {
  inverted?: boolean;
  logoUrl?: string;
  brandName?: string;
  brandSubtext?: string;
  textColor?: string;
}) {
  const [src, setSrc] = useState(logoUrl || DEFAULT_LOGO_PATH);

  useEffect(() => {
    setSrc(logoUrl || DEFAULT_LOGO_PATH);
  }, [logoUrl]);

  return (
    <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <img
        src={src}
        alt="ABTAK Multi Global Services logo"
        width={48}
        height={48}
        onError={() => {
          if (src !== DEFAULT_LOGO_PATH) setSrc(DEFAULT_LOGO_PATH);
        }}
        className={`w-11 h-11 sm:w-12 sm:h-12 shrink-0 rounded-lg object-contain bg-white p-0.5 ${
          inverted
            ? 'ring-1 ring-white/25 shadow-xs'
            : 'border border-[#E3E9F4] shadow-xs'
        }`}
      />
      <div className="flex flex-col leading-none">
        <span
          className={`font-display text-lg font-extrabold tracking-tight ${
            inverted ? 'text-white' : 'text-[#041B58]'
          }`}
          style={textColor ? { color: textColor } : undefined}
        >
          {brandName}
        </span>
        <span
          className={`text-[10px] font-bold tracking-[0.14em] uppercase ${
            inverted ? 'text-[#F6C300]' : 'text-[#0B38A4]'
          }`}
        >
          {brandSubtext}
        </span>
      </div>
    </div>
  );
}

export function WhatsAppIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M16 3C8.82 3 3 8.82 3 16c0 2.48.7 4.88 2.02 6.96L3.65 28.4l5.62-1.47A12.92 12.92 0 0 0 16 29c7.18 0 13-5.82 13-13S23.18 3 16 3zm7.58 18.4c-.32.9-1.87 1.72-2.59 1.82-.68.1-1.54.14-2.49-.16-.58-.18-1.33-.43-2.29-.85-4.02-1.74-6.64-5.78-6.84-6.05-.2-.27-1.63-2.17-1.63-4.14s1.03-2.94 1.4-3.34c.37-.4.8-.5 1.07-.5.27 0 .54 0 .77.01.25.01.58-.1.91.7.34.81 1.14 2.78 1.24 2.98.1.2.17.44.03.7-.13.27-.2.44-.4.67-.2.24-.42.53-.6.71-.2.2-.41.42-.18.82.24.4 1.05 1.73 2.26 2.8 1.55 1.38 2.86 1.81 3.26 2.01.4.2.64.17.87-.1.24-.27 1.01-1.18 1.28-1.58.27-.4.54-.34.9-.2.37.13 2.34 1.1 2.74 1.3.4.2.67.3.77.47.1.17.1.98-.22 1.88z" />
    </svg>
  );
}
