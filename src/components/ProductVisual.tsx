import React, { useEffect, useState } from 'react';
import { Laptop, ShieldCheck, Smartphone, Wifi } from 'lucide-react';
import type { Product } from '../../shared/types';

interface ProductVisualProps {
  src: string;
  alt: string;
  visualStyle?: Product['visualStyle'];
  brand?: string;
  className?: string;
}

export function ProductVisual({
  src,
  alt,
  visualStyle = 'photo',
  brand = 'ABTAK',
  className = '',
}: ProductVisualProps) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [src]);

  const isUploadedPhoto =
    typeof src === 'string' && (src.startsWith('/uploads/') || src.startsWith('data:image/'));

  if (visualStyle !== 'photo' && !isUploadedPhoto) {
    return (
      <div
        className={`relative w-full h-full flex items-center justify-center bg-gradient-to-br from-[#F4F7FC] via-white to-[#EAF0FB] overflow-hidden ${className}`}
      >
        {/* Smartwatches */}
        {visualStyle === 'sw_galaxy7' && (
          <svg viewBox="0 0 240 180" className="w-4/5 h-4/5 drop-shadow-md" aria-label={alt}>
            <ellipse cx="120" cy="158" rx="44" ry="7" fill="#03174E" opacity="0.12" />
            <rect x="100" y="16" width="40" height="40" rx="8" fill="#2A4A43" />
            <rect x="100" y="122" width="40" height="40" rx="8" fill="#2A4A43" />
            <circle cx="120" cy="90" r="44" fill="#CBD5E1" stroke="#64748B" strokeWidth="2.5" />
            <circle cx="120" cy="90" r="38" fill="#03174E" />
            <circle cx="120" cy="90" r="32" stroke="#10B981" strokeWidth="3.5" strokeDasharray="150 60" fill="none" />
            <text x="120" y="92" textAnchor="middle" fill="#FFFFFF" fontSize="16" fontWeight="800">10:09</text>
            <text x="120" y="108" textAnchor="middle" fill="#F6C300" fontSize="8" fontWeight="700">94% ENERGY</text>
            <rect x="163" y="75" width="5" height="12" rx="2" fill="#64748B" />
            <rect x="163" y="95" width="5" height="12" rx="2" fill="#64748B" />
          </svg>
        )}

        {visualStyle === 'sw_oraimo' && (
          <svg viewBox="0 0 240 180" className="w-4/5 h-4/5 drop-shadow-md" aria-label={alt}>
            <ellipse cx="120" cy="160" rx="38" ry="6" fill="#03174E" opacity="0.12" />
            <rect x="102" y="14" width="36" height="44" rx="10" fill="#062575" />
            <rect x="102" y="122" width="36" height="44" rx="10" fill="#062575" />
            <rect x="90" y="42" width="60" height="96" rx="18" fill="#1E293B" stroke="#0B38A4" strokeWidth="2.5" />
            <rect x="96" y="49" width="48" height="82" rx="14" fill="#03174E" />
            <text x="120" y="84" textAnchor="middle" fill="#FFFFFF" fontSize="16" fontWeight="800">10:09</text>
            <rect x="104" y="94" width="32" height="5" rx="2.5" fill="#F6C300" />
            <text x="120" y="113" textAnchor="middle" fill="#93C5FD" fontSize="8" fontWeight="700">8,420 STEPS</text>
          </svg>
        )}

        {/* Digital Watches */}
        {visualStyle === 'dw_worldtime' && (
          <svg viewBox="0 0 240 180" className="w-4/5 h-4/5 drop-shadow-md" aria-label={alt}>
            <ellipse cx="120" cy="158" rx="46" ry="7" fill="#03174E" opacity="0.14" />
            <rect x="98" y="14" width="44" height="36" rx="3" fill="#CBD5E1" stroke="#94A3B8" strokeWidth="1.5" />
            <rect x="98" y="130" width="44" height="36" rx="3" fill="#CBD5E1" stroke="#94A3B8" strokeWidth="1.5" />
            <line x1="98" y1="28" x2="142" y2="28" stroke="#94A3B8" strokeWidth="1.5" />
            <line x1="98" y1="146" x2="142" y2="146" stroke="#94A3B8" strokeWidth="1.5" />
            <rect x="82" y="44" width="76" height="92" rx="14" fill="#E2E8F0" stroke="#64748B" strokeWidth="2.5" />
            <rect x="90" y="52" width="60" height="76" rx="8" fill="#1E293B" />
            <rect x="95" y="58" width="24" height="22" rx="3" fill="#CBD5E1" />
            <circle cx="107" cy="69" r="8" stroke="#062575" strokeWidth="1.5" fill="none" />
            <rect x="122" y="58" width="23" height="22" rx="3" fill="#CBD5E1" />
            <ellipse cx="133" cy="69" rx="9" ry="6" fill="#062575" opacity="0.85" />
            <rect x="95" y="86" width="50" height="34" rx="4" fill="#D9E2EC" />
            <text x="120" y="108" textAnchor="middle" fill="#0F172A" fontSize="14" fontWeight="800" fontFamily="monospace">10:09:42</text>
          </svg>
        )}

        {visualStyle === 'dw_skmei_olive' && (
          <svg viewBox="0 0 240 180" className="w-4/5 h-4/5 drop-shadow-md" aria-label={alt}>
            <ellipse cx="120" cy="158" rx="46" ry="7" fill="#03174E" opacity="0.14" />
            <rect x="99" y="14" width="42" height="38" rx="6" fill="#3F4E3A" />
            <rect x="99" y="128" width="42" height="38" rx="6" fill="#3F4E3A" />
            <circle cx="120" cy="90" r="46" fill="#3F4E3A" stroke="#1E293B" strokeWidth="3" />
            <circle cx="120" cy="90" r="36" fill="#0F172A" stroke="#A3B18A" strokeWidth="1.5" />
            <rect x="93" y="74" width="54" height="32" rx="4" fill="#1E293B" />
            <text x="120" y="95" textAnchor="middle" fill="#F6C300" fontSize="14" fontWeight="800" fontFamily="monospace">20:45:18</text>
            <text x="120" y="65" textAnchor="middle" fill="#A3B18A" fontSize="7" fontWeight="700">WR 50M · DUAL</text>
          </svg>
        )}

        {/* Wristwatches */}
        {visualStyle === 'ww_poedagar_steel' && (
          <svg viewBox="0 0 240 180" className="w-4/5 h-4/5 drop-shadow-md" aria-label={alt}>
            <ellipse cx="120" cy="158" rx="46" ry="7" fill="#03174E" opacity="0.14" />
            <rect x="99" y="14" width="42" height="36" rx="3" fill="#CBD5E1" stroke="#64748B" strokeWidth="1.5" />
            <rect x="99" y="130" width="42" height="36" rx="3" fill="#CBD5E1" stroke="#64748B" strokeWidth="1.5" />
            <line x1="112" y1="14" x2="112" y2="50" stroke="#94A3B8" strokeWidth="1.5" />
            <line x1="128" y1="14" x2="128" y2="50" stroke="#94A3B8" strokeWidth="1.5" />
            <circle cx="120" cy="90" r="43" fill="#E2E8F0" stroke="#475569" strokeWidth="2.5" />
            <circle cx="120" cy="90" r="36" fill="#062575" />
            <circle cx="120" cy="90" r="32" stroke="#F6C300" strokeWidth="0.75" strokeDasharray="2 6" fill="none" />
            <rect x="136" y="86" width="12" height="8" rx="1.5" fill="#FFFFFF" />
            <line x1="120" y1="90" x2="120" y2="66" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="120" y1="90" x2="138" y2="78" stroke="#F6C300" strokeWidth="2" strokeLinecap="round" />
            <circle cx="120" cy="90" r="3" fill="#F6C300" />
            <rect x="162" y="85" width="6" height="10" rx="2" fill="#94A3B8" />
          </svg>
        )}

        {visualStyle === 'ww_fossil_roman' && (
          <svg viewBox="0 0 240 180" className="w-4/5 h-4/5 drop-shadow-md" aria-label={alt}>
            <ellipse cx="120" cy="158" rx="46" ry="7" fill="#03174E" opacity="0.14" />
            <rect x="100" y="14" width="40" height="36" rx="4" fill="#7C4A2D" />
            <rect x="100" y="130" width="40" height="36" rx="4" fill="#7C4A2D" />
            <circle cx="120" cy="90" r="44" fill="#CBD5E1" stroke="#475569" strokeWidth="2.5" />
            <circle cx="120" cy="90" r="37" fill="#FAF7F0" />
            <circle cx="106" cy="90" r="9" fill="#E2E8F0" stroke="#062575" strokeWidth="1" />
            <circle cx="134" cy="90" r="9" fill="#E2E8F0" stroke="#062575" strokeWidth="1" />
            <circle cx="120" cy="107" r="9" fill="#E2E8F0" stroke="#062575" strokeWidth="1" />
            <text x="120" y="65" textAnchor="middle" fill="#041B58" fontSize="9" fontWeight="700">XII</text>
            <line x1="120" y1="90" x2="108" y2="72" stroke="#041B58" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="120" y1="90" x2="142" y2="82" stroke="#062575" strokeWidth="2" strokeLinecap="round" />
            <circle cx="120" cy="90" r="3" fill="#041B58" />
          </svg>
        )}

        {/* Gaming Headset */}
        {visualStyle === 'au_hyperstrike' && (
          <svg viewBox="0 0 240 180" className="w-4/5 h-4/5 drop-shadow-md" aria-label={alt}>
            <ellipse cx="120" cy="156" rx="54" ry="8" fill="#03174E" opacity="0.14" />
            <path d="M64 95 C64 40 176 40 176 95" stroke="#0F172A" strokeWidth="12" fill="none" strokeLinecap="round" />
            <path d="M74 88 C74 48 166 48 166 88" stroke="#F6C300" strokeWidth="2.5" fill="none" />
            <rect x="52" y="84" width="24" height="44" rx="10" fill="#1E293B" stroke="#062575" strokeWidth="2" />
            <rect x="164" y="84" width="24" height="44" rx="10" fill="#1E293B" stroke="#062575" strokeWidth="2" />
            <circle cx="62" cy="106" r="7" stroke="#F6C300" strokeWidth="2.5" fill="none" />
            <circle cx="178" cy="106" r="7" stroke="#F6C300" strokeWidth="2.5" fill="none" />
            <path d="M64 126 Q72 146 106 142" stroke="#334155" strokeWidth="4" fill="none" strokeLinecap="round" />
            <circle cx="109" cy="142" r="4" fill="#F6C300" />
          </svg>
        )}

        {/* Laptops */}
        {visualStyle === 'lp_spectre' && (
          <svg viewBox="0 0 240 180" className="w-4/5 h-4/5 drop-shadow-md" aria-label={alt}>
            <ellipse cx="120" cy="154" rx="74" ry="9" fill="#03174E" opacity="0.12" />
            <polygon points="48,136 120,38 192,136" fill="#0F172A" stroke="#D9A400" strokeWidth="2" />
            <polygon points="62,132 120,52 178,132" fill="#062575" />
            <path d="M88 118 Q120 75 152 118" stroke="#F6C300" strokeWidth="3.5" fill="none" />
            <rect x="40" y="144" width="84" height="6" rx="3" fill="#D9A400" />
          </svg>
        )}

        {visualStyle === 'lp_zenbook' && (
          <svg viewBox="0 0 240 180" className="w-4/5 h-4/5 drop-shadow-md" aria-label={alt}>
            <ellipse cx="120" cy="154" rx="76" ry="9" fill="#03174E" opacity="0.12" />
            <rect x="46" y="34" width="148" height="92" rx="8" fill="#0F172A" stroke="#1E3A8A" strokeWidth="2" />
            <rect x="52" y="40" width="136" height="80" rx="4" fill="#062575" />
            <circle cx="120" cy="80" r="24" fill="#0B38A4" />
            <path d="M98 92 L120 62 L144 92" stroke="#F6C300" strokeWidth="3" fill="none" strokeLinecap="round" />
            <polygon points="34,128 206,128 220,146 20,146" fill="#1E293B" />
            <rect x="98" y="135" width="44" height="8" rx="2" fill="#475569" />
          </svg>
        )}

        {/* Tablets */}
        {visualStyle === 'tb_xiaomi' && (
          <svg viewBox="0 0 240 180" className="w-4/5 h-4/5 drop-shadow-md" aria-label={alt}>
            <ellipse cx="120" cy="154" rx="70" ry="8" fill="#03174E" opacity="0.12" />
            <rect x="44" y="34" width="152" height="104" rx="10" fill="#1E293B" stroke="#64748B" strokeWidth="2" />
            <rect x="50" y="40" width="140" height="92" rx="6" fill="#062575" />
            <path d="M50 112 Q115 62 190 92 L190 132 L50 132 Z" fill="#F6C300" opacity="0.9" />
            <rect x="58" y="48" width="22" height="22" rx="4" fill="#03174E" opacity="0.5" />
          </svg>
        )}

        {visualStyle === 'tb_lenovo' && (
          <svg viewBox="0 0 240 180" className="w-4/5 h-4/5 drop-shadow-md" aria-label={alt}>
            <ellipse cx="120" cy="154" rx="76" ry="8" fill="#03174E" opacity="0.12" />
            <rect x="34" y="38" width="172" height="96" rx="9" fill="#334155" stroke="#0F172A" strokeWidth="2" />
            <rect x="40" y="44" width="160" height="84" rx="5" fill="#0B38A4" />
            <rect x="48" y="52" width="70" height="68" rx="4" fill="#FFFFFF" opacity="0.92" />
            <rect x="124" y="52" width="68" height="68" rx="4" fill="#F6C300" opacity="0.92" />
            <rect x="56" y="142" width="128" height="7" rx="3.5" fill="#94A3B8" />
          </svg>
        )}

        {/* Chargers & Cables */}
        {visualStyle === 'cable_lightning' && (
          <svg viewBox="0 0 240 180" className="w-4/5 h-4/5 drop-shadow-md" aria-label={alt}>
            <ellipse cx="120" cy="154" rx="58" ry="8" fill="#03174E" opacity="0.1" />
            <circle cx="120" cy="92" r="46" stroke="#FFFFFF" strokeWidth="8" fill="none" />
            <circle cx="120" cy="92" r="46" stroke="#CBD5E1" strokeWidth="2" fill="none" />
            <circle cx="120" cy="92" r="38" stroke="#E2E8F0" strokeWidth="5" fill="none" />
            <rect x="64" y="34" width="24" height="12" rx="3" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="1.5" />
            <rect x="88" y="36" width="10" height="8" rx="1" fill="#F6C300" />
            <rect x="150" y="34" width="22" height="12" rx="3" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="1.5" />
          </svg>
        )}

        {visualStyle === 'charger_samsung45' && (
          <svg viewBox="0 0 240 180" className="w-4/5 h-4/5 drop-shadow-md" aria-label={alt}>
            <ellipse cx="120" cy="156" rx="54" ry="8" fill="#03174E" opacity="0.14" />
            <rect x="84" y="44" width="72" height="92" rx="12" fill="#0F172A" stroke="#334155" strokeWidth="2" />
            <rect x="108" y="22" width="12" height="22" rx="2" fill="#CBD5E1" />
            <rect x="128" y="28" width="10" height="16" rx="2" fill="#CBD5E1" />
            <text x="120" y="88" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="800">45W</text>
            <text x="120" y="104" textAnchor="middle" fill="#F6C300" fontSize="8" fontWeight="700">SUPER FAST</text>
            <rect x="112" y="118" width="16" height="6" rx="3" fill="#062575" stroke="#94A3B8" strokeWidth="1" />
          </svg>
        )}

        {/* Power Banks */}
        {visualStyle === 'pb_prime' && (
          <svg viewBox="0 0 240 180" className="w-4/5 h-4/5 drop-shadow-md" aria-label={alt}>
            <ellipse cx="120" cy="158" rx="46" ry="7" fill="#03174E" opacity="0.14" />
            <rect x="84" y="24" width="72" height="126" rx="12" fill="#1E293B" stroke="#062575" strokeWidth="2.5" />
            <rect x="94" y="40" width="52" height="58" rx="6" fill="#03174E" stroke="#F6C300" strokeWidth="1.5" />
            <text x="120" y="65" textAnchor="middle" fill="#F6C300" fontSize="15" fontWeight="800">250W</text>
            <text x="120" y="83" textAnchor="middle" fill="#93C5FD" fontSize="8" fontWeight="700">27,650mAh</text>
            <text x="120" y="128" textAnchor="middle" fill="#CBD5E1" fontSize="8" fontWeight="700">PRIME PD 3.1</text>
          </svg>
        )}

        {visualStyle === 'pb_samsung' && (
          <svg viewBox="0 0 240 180" className="w-4/5 h-4/5 drop-shadow-md" aria-label={alt}>
            <ellipse cx="120" cy="156" rx="64" ry="8" fill="#03174E" opacity="0.12" />
            <rect x="52" y="54" width="136" height="74" rx="16" fill="#E7E5E4" stroke="#A8A29E" strokeWidth="2" />
            <circle cx="80" cy="91" r="6" fill="#062575" />
            <rect x="102" y="87" width="16" height="8" rx="4" fill="#44403C" />
            <rect x="124" y="87" width="16" height="8" rx="4" fill="#44403C" />
            <text x="120" y="74" textAnchor="middle" fill="#041B58" fontSize="9" fontWeight="800">25W DUAL USB-C</text>
            <text x="120" y="114" textAnchor="middle" fill="#57534E" fontSize="8" fontWeight="700">10,000mAh</text>
          </svg>
        )}

        {/* Phone Accessories */}
        {visualStyle === 'acc_carmount' && (
          <svg viewBox="0 0 240 180" className="w-4/5 h-4/5 drop-shadow-md" aria-label={alt}>
            <ellipse cx="120" cy="156" rx="46" ry="7" fill="#03174E" opacity="0.14" />
            <circle cx="120" cy="76" r="42" fill="#0F172A" stroke="#062575" strokeWidth="3" />
            <circle cx="120" cy="76" r="24" stroke="#F6C300" strokeWidth="3.5" fill="none" />
            <rect x="117" y="103" width="6" height="10" rx="2" fill="#F6C300" />
            <rect x="112" y="118" width="16" height="28" rx="4" fill="#334155" />
            <rect x="92" y="142" width="56" height="10" rx="5" fill="#041B58" />
          </svg>
        )}

        {visualStyle === 'case' && (
          <svg viewBox="0 0 240 180" className="w-4/5 h-4/5 drop-shadow-md" aria-label={alt}>
            <rect x="76" y="18" width="88" height="144" rx="18" fill="#062575" />
            <rect x="82" y="24" width="76" height="132" rx="14" fill="#0B38A4" />
            <rect x="90" y="30" width="28" height="28" rx="8" fill="#03174E" stroke="#F6C300" strokeWidth="1.5" />
            <circle cx="99" cy="39" r="4.5" fill="#F6C300" />
            <circle cx="109" cy="49" r="4.5" fill="#FFFFFF" opacity="0.85" />
            <circle cx="120" cy="94" r="21" stroke="#F6C300" strokeWidth="4" fill="none" />
            <rect x="117" y="121" width="6" height="14" rx="3" fill="#F6C300" />
          </svg>
        )}

        {visualStyle === 'protector' && (
          <svg viewBox="0 0 240 180" className="w-4/5 h-4/5 drop-shadow-md" aria-label={alt}>
            <rect x="64" y="22" width="82" height="136" rx="14" fill="#03174E" opacity="0.2" />
            <rect x="84" y="16" width="84" height="142" rx="14" fill="#FFFFFF" stroke="#062575" strokeWidth="2.5" />
            <path d="M96 42L148 94M96 64L134 102" stroke="#F6C300" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
            <rect x="114" y="24" width="24" height="5" rx="2.5" fill="#062575" />
            <text x="126" y="142" textAnchor="middle" fill="#062575" fontSize="11" fontWeight="700">9H SAPPHIRE</text>
          </svg>
        )}

        {visualStyle === 'stand' && (
          <svg viewBox="0 0 240 180" className="w-4/5 h-4/5 drop-shadow-md" aria-label={alt}>
            <ellipse cx="120" cy="148" rx="54" ry="12" fill="#041B58" />
            <rect x="112" y="78" width="16" height="70" rx="4" fill="#64748B" />
            <rect x="78" y="26" width="84" height="66" rx="10" fill="#062575" stroke="#F6C300" strokeWidth="2" />
            <rect x="86" y="34" width="68" height="50" rx="6" fill="#EEF3FF" />
            <rect x="108" y="142" width="24" height="6" rx="3" fill="#F6C300" />
          </svg>
        )}

        {/* Other Gadgets */}
        {visualStyle === 'other_chromecast' && (
          <svg viewBox="0 0 240 180" className="w-4/5 h-4/5 drop-shadow-md" aria-label={alt}>
            <ellipse cx="120" cy="156" rx="60" ry="8" fill="#03174E" opacity="0.12" />
            <path d="M78 72 L78 44 L98 44" stroke="#CBD5E1" strokeWidth="4" fill="none" strokeLinecap="round" />
            <rect x="96" y="38" width="16" height="12" rx="2" fill="#64748B" />
            <ellipse cx="78" cy="100" rx="34" ry="28" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2.5" />
            <text x="78" y="104" textAnchor="middle" fill="#062575" fontSize="11" fontWeight="800">4K TV</text>
            <rect x="136" y="38" width="38" height="106" rx="16" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="2" />
            <circle cx="155" cy="60" r="10" fill="#E2E8F0" stroke="#062575" strokeWidth="1.5" />
            <circle cx="155" cy="84" r="4" fill="#062575" />
            <circle cx="155" cy="98" r="4" fill="#F6C300" />
          </svg>
        )}

        {visualStyle === 'other_dock' && (
          <svg viewBox="0 0 240 180" className="w-4/5 h-4/5 drop-shadow-md" aria-label={alt}>
            <ellipse cx="120" cy="150" rx="76" ry="8" fill="#03174E" opacity="0.14" />
            <rect x="34" y="70" width="172" height="44" rx="10" fill="#1E293B" stroke="#062575" strokeWidth="2" />
            <rect x="46" y="86" width="20" height="12" rx="2" fill="#F6C300" />
            <rect x="74" y="86" width="20" height="12" rx="2" fill="#FFFFFF" />
            <rect x="102" y="86" width="22" height="12" rx="2" fill="#93C5FD" />
            <rect x="132" y="86" width="22" height="12" rx="2" fill="#93C5FD" />
            <rect x="162" y="84" width="30" height="16" rx="3" fill="#F6C300" />
            <text x="120" y="60" textAnchor="middle" fill="#041B58" fontSize="9" fontWeight="800">10-IN-1 DUAL 4K DOCK</text>
          </svg>
        )}

        {visualStyle === 'hub' && (
          <svg viewBox="0 0 240 180" className="w-4/5 h-4/5 drop-shadow-md" aria-label={alt}>
            <path d="M40 90H82" stroke="#041B58" strokeWidth="6" strokeLinecap="round" />
            <rect x="24" y="81" width="20" height="18" rx="4" fill="#F6C300" stroke="#041B58" strokeWidth="2" />
            <rect x="80" y="64" width="128" height="52" rx="10" fill="#062575" stroke="#03174E" strokeWidth="2" />
            <rect x="94" y="82" width="16" height="14" rx="2" fill="#F6C300" />
            <rect x="118" y="82" width="16" height="14" rx="2" fill="#FFFFFF" />
            <rect x="142" y="82" width="16" height="14" rx="2" fill="#FFFFFF" />
            <rect x="166" y="82" width="26" height="14" rx="3" fill="#F6C300" />
          </svg>
        )}

        {visualStyle === 'router' && (
          <svg viewBox="0 0 240 180" className="w-4/5 h-4/5 drop-shadow-md" aria-label={alt}>
            <rect x="58" y="48" width="124" height="84" rx="18" fill="#041B58" />
            <rect x="66" y="56" width="108" height="68" rx="12" fill="#062575" stroke="#F6C300" strokeWidth="1.5" />
            <path d="M104 94a22 22 0 0 1 32 0M111 102a12 12 0 0 1 18 0" stroke="#F6C300" strokeWidth="3" strokeLinecap="round" fill="none" />
            <circle cx="120" cy="110" r="3.5" fill="#FFFFFF" />
            <text x="120" y="75" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="700">4G / WI-FI 6</text>
          </svg>
        )}

        <span className="absolute bottom-2.5 right-3 text-[10px] font-bold uppercase tracking-wider text-[#062575]/60">
          {brand}
        </span>
      </div>
    );
  }

  if (imgError || !src) {
    return (
      <div
        className={`w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#EEF3FF] to-[#E2E9F7] text-[#062575] p-4 text-center ${className}`}
      >
        <div className="flex items-center gap-2 text-[#062575]">
          <Smartphone className="w-6 h-6" />
          <Laptop className="w-6 h-6" />
          <Wifi className="w-5 h-5 text-[#D9A400]" />
        </div>
        <span className="text-xs font-semibold text-[#041B58] line-clamp-2">{alt}</span>
        <span className="inline-flex items-center gap-1 text-[11px] text-[#51607F]">
          <ShieldCheck className="w-3.5 h-3.5 text-[#062575]" /> {brand}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => setImgError(true)}
      className={`w-full h-full object-cover ${className}`}
    />
  );
}
