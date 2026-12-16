import React from 'react';
import type { ProductCategory } from '../types/api';

interface HardwareSvgProps {
  category: ProductCategory;
  productId?: string;
  className?: string;
}

export const HardwareSvg: React.FC<HardwareSvgProps> = ({
  category,
  productId = '',
  className = 'w-full h-36',
}) => {
  const isOled = productId.includes('oled') || productId.includes('20k') || productId.includes('25k');
  const isQi2 = productId.includes('qi2');
  const isLightning = productId.includes('lightning');

  if (category === 'charger') {
    const isMulti = !productId.includes('30w') && !productId.includes('35w');
    return (
      <svg
        viewBox="0 0 240 150"
        className={className}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Minh họa củ sạc GaN"
      >
        <defs>
          <linearGradient id="ganBody" x1="40" y1="20" x2="190" y2="135" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#27272A" />
            <stop offset="100%" stopColor="#09090B" />
          </linearGradient>
          <linearGradient id="cyanGlow" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#22D3EE" />
            <stop offset="100%" stopColor="#0EA5E9" />
          </linearGradient>
        </defs>
        {/* Subtle blueprint rings */}
        <circle cx="120" cy="75" r="62" stroke="#22D3EE" strokeOpacity="0.12" strokeDasharray="4 4" />
        {/* Foldable prongs */}
        <rect x="44" y="54" width="22" height="10" rx="2" fill="#A1A1AA" />
        <rect x="44" y="84" width="22" height="10" rx="2" fill="#71717A" />
        {/* GaN main chassis */}
        <rect x="64" y="30" width="114" height="90" rx="14" fill="url(#ganBody)" stroke="#3F3F46" strokeWidth="1.5" />
        <rect x="69" y="35" width="104" height="80" rx="10" stroke="#22D3EE" strokeOpacity="0.22" strokeWidth="1" />
        {/* GaN chip mark */}
        <rect x="82" y="48" width="44" height="24" rx="5" fill="#18181B" stroke="#22D3EE" strokeOpacity="0.5" />
        <text x="104" y="64" textAnchor="middle" fill="#22D3EE" fontSize="11" fontWeight="700" fontFamily="monospace">
          GaN
        </text>
        {/* Status LED */}
        <circle cx="88" cy="96" r="3.5" fill="url(#cyanGlow)" />
        <text x="97" y="99" fill="#A1A1AA" fontSize="8" fontFamily="monospace">
          PD 3.1
        </text>
        {/* USB-C / USB-A Port Faceplate */}
        <rect x="148" y="38" width="22" height="74" rx="5" fill="#18181B" stroke="#52525B" />
        <rect x="153" y="46" width="12" height="6" rx="3" fill="#09090B" stroke="#22D3EE" strokeWidth="1.2" />
        {isMulti && (
          <>
            <rect x="153" y="60" width="12" height="6" rx="3" fill="#09090B" stroke="#22D3EE" strokeWidth="1.2" />
            <rect x="153" y="74" width="12" height="6" rx="3" fill="#09090B" stroke="#38BDF8" strokeWidth="1.2" />
            <rect x="152" y="89" width="14" height="11" rx="2" fill="#09090B" stroke="#A1A1AA" strokeWidth="1.2" />
          </>
        )}
      </svg>
    );
  }

  if (category === 'cable') {
    return (
      <svg
        viewBox="0 0 240 150"
        className={className}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Minh họa cáp sạc Kevlar"
      >
        {/* Coiled braided cable arc */}
        <path
          d="M36 96 C36 38, 204 38, 204 96 C204 128, 76 128, 76 94"
          stroke="#52525B"
          strokeWidth="8"
          strokeLinecap="round"
        />
        <path
          d="M36 96 C36 38, 204 38, 204 96 C204 128, 76 128, 76 94"
          stroke="#22D3EE"
          strokeOpacity="0.45"
          strokeWidth="2"
          strokeDasharray="6 6"
          strokeLinecap="round"
        />
        {/* Left connector */}
        <rect x="20" y="92" width="32" height="20" rx="4" fill="#18181B" stroke="#71717A" strokeWidth="1.4" />
        <rect x="28" y="112" width="16" height="12" rx="2" fill="#D4D4D8" />
        {/* Right connector with optional OLED Wattmeter */}
        <rect x="184" y="88" width="40" height="24" rx="5" fill="#09090B" stroke="#22D3EE" strokeWidth="1.5" />
        {isOled ? (
          <>
            <rect x="189" y="92" width="30" height="16" rx="2.5" fill="#042F2E" stroke="#22D3EE" strokeOpacity="0.6" />
            <text x="204" y="103" textAnchor="middle" fill="#34D399" fontSize="8.5" fontWeight="700" fontFamily="monospace">
              240W
            </text>
          </>
        ) : (
          <text x="204" y="103" textAnchor="middle" fill="#A1A1AA" fontSize="7.5" fontFamily="monospace">
            {isLightning ? 'MFi' : 'PD'}
          </text>
        )}
        <rect x="196" y="112" width="16" height="12" rx="2" fill={isLightning ? '#FBBF24' : '#D4D4D8'} />
      </svg>
    );
  }

  if (category === 'powerbank') {
    return (
      <svg
        viewBox="0 0 240 150"
        className={className}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Minh họa pin dự phòng"
      >
        <rect x="66" y="22" width="108" height="106" rx="16" fill="#18181B" stroke="#3F3F46" strokeWidth="1.6" />
        <rect x="72" y="28" width="96" height="94" rx="12" stroke="#22D3EE" strokeOpacity="0.22" />
        {isQi2 ? (
          <>
            {/* Magnetic Qi2 Ring */}
            <circle cx="120" cy="72" r="28" stroke="#22D3EE" strokeWidth="5" strokeOpacity="0.85" />
            <circle cx="120" cy="72" r="18" stroke="#38BDF8" strokeWidth="1.5" strokeDasharray="3 3" />
            <rect x="117" y="103" width="6" height="12" rx="3" fill="#22D3EE" />
            <text x="120" y="76" textAnchor="middle" fill="#FAFAFA" fontSize="10" fontWeight="700" fontFamily="monospace">
              Qi2
            </text>
          </>
        ) : (
          <>
            {/* Smart TFT OLED Screen */}
            <rect x="82" y="38" width="76" height="46" rx="7" fill="#09090B" stroke="#22D3EE" strokeWidth="1.2" />
            <text x="120" y="56" textAnchor="middle" fill="#22D3EE" fontSize="13" fontWeight="700" fontFamily="monospace">
              140W
            </text>
            <text x="120" y="72" textAnchor="middle" fill="#34D399" fontSize="8.5" fontFamily="monospace">
              98% · 20KmAh
            </text>
            <rect x="86" y="96" width="68" height="12" rx="4" fill="#27272A" />
            <rect x="88" y="98" width="52" height="8" rx="3" fill="#22D3EE" fillOpacity="0.7" />
          </>
        )}
      </svg>
    );
  }

  if (category === 'hub') {
    return (
      <svg
        viewBox="0 0 240 150"
        className={className}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Minh họa Thunderbolt Hub & Dock"
      >
        {/* Host Thunderbolt cable */}
        <path d="M40 75 H68" stroke="#22D3EE" strokeWidth="4" strokeLinecap="round" />
        <rect x="22" y="67" width="18" height="16" rx="3" fill="#27272A" stroke="#22D3EE" />
        {/* Aluminum ribbed dock chassis */}
        <rect x="68" y="42" width="144" height="66" rx="10" fill="#18181B" stroke="#52525B" strokeWidth="1.6" />
        {/* Heat-sink lines */}
        <line x1="78" y1="50" x2="202" y2="50" stroke="#3F3F46" strokeWidth="1.5" />
        <line x1="78" y1="56" x2="202" y2="56" stroke="#3F3F46" strokeWidth="1.5" />
        {/* Ports array */}
        <rect x="80" y="72" width="16" height="8" rx="3" fill="#09090B" stroke="#22D3EE" strokeWidth="1.2" />
        <rect x="102" y="72" width="16" height="8" rx="3" fill="#09090B" stroke="#22D3EE" strokeWidth="1.2" />
        <rect x="124" y="70" width="22" height="12" rx="2" fill="#09090B" stroke="#A1A1AA" strokeWidth="1.2" />
        <rect x="152" y="70" width="18" height="12" rx="2" fill="#09090B" stroke="#34D399" strokeWidth="1.2" />
        <rect x="176" y="70" width="22" height="12" rx="2" fill="#09090B" stroke="#38BDF8" strokeWidth="1.2" />
        <text x="140" y="98" textAnchor="middle" fill="#A1A1AA" fontSize="8.5" fontFamily="monospace">
          40Gbps · 4K/8K · PD 100W
        </text>
      </svg>
    );
  }

  // protection / MagSafe case
  return (
    <svg
      viewBox="0 0 240 150"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Minh họa ốp bảo vệ từ tính"
    >
      <rect x="86" y="18" width="68" height="114" rx="14" fill="#18181B" stroke="#52525B" strokeWidth="2" />
      {/* Camera island */}
      <rect x="93" y="25" width="26" height="26" rx="6" fill="#09090B" stroke="#3F3F46" />
      <circle cx="100" cy="32" r="4" fill="#27272A" stroke="#71717A" />
      <circle cx="112" cy="38" r="4" fill="#27272A" stroke="#71717A" />
      <circle cx="100" cy="44" r="4" fill="#27272A" stroke="#71717A" />
      {/* MagSafe N52 Ring */}
      <circle cx="120" cy="80" r="20" stroke="#22D3EE" strokeWidth="4.5" strokeOpacity="0.85" />
      <rect x="117.5" y="103" width="5" height="10" rx="2.5" fill="#22D3EE" />
      {/* Aramid weave subtle lines */}
      <path d="M92 60 L148 60 M92 122 L148 122" stroke="#27272A" strokeDasharray="3 3" />
    </svg>
  );
};
