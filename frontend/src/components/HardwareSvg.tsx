import React, { useId } from 'react';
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
  const uid = useId().replace(/:/g, '');
  const isOled = productId.includes('oled') || productId.includes('20k') || productId.includes('25k');
  const isQi2 = productId.includes('qi2');
  const isLightning = productId.includes('lightning');

  if (category === 'charger') {
    const isMulti = !productId.includes('30w') && !productId.includes('35w');
    const bodyId = `ganBody-${uid}`;
    const faceId = `ganFace-${uid}`;
    const glowId = `ganGlow-${uid}`;
    return (
      <svg
        viewBox="0 0 240 150"
        className={className}
        fill="none"
        role="img"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Minh họa củ sạc GaN chính xác"
      >
        <defs>
          <linearGradient id={bodyId} x1="50" y1="22" x2="188" y2="132" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#334155" />
            <stop offset="45%" stopColor="#18181B" />
            <stop offset="100%" stopColor="#090D16" />
          </linearGradient>
          <linearGradient id={faceId} x1="148" y1="36" x2="174" y2="112" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1E293B" />
            <stop offset="100%" stopColor="#090D16" />
          </linearGradient>
          <radialGradient id={glowId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#22D3EE" stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* Blueprint halo & reticle ticks */}
        <circle cx="120" cy="75" r="64" fill={`url(#${glowId})`} />
        <circle cx="120" cy="75" r="60" stroke="#22D3EE" strokeOpacity="0.18" strokeDasharray="3 5" />
        <path d="M120 8 V16 M120 134 V142 M18 75 H28 M212 75 H222" stroke="#22D3EE" strokeOpacity="0.28" strokeWidth="1.2" />
        {/* Foldable anodized prongs */}
        <rect x="42" y="54" width="24" height="10" rx="2" fill="#CBD5E1" />
        <rect x="42" y="84" width="24" height="10" rx="2" fill="#94A3B8" />
        <rect x="42" y="54" width="7" height="10" rx="1" fill="#F1F5F9" />
        <rect x="42" y="84" width="7" height="10" rx="1" fill="#CBD5E1" />
        {/* Soft chassis drop shadow */}
        <rect x="66" y="34" width="114" height="90" rx="15" fill="#000000" fillOpacity="0.28" />
        {/* Main GaN chassis */}
        <rect x="64" y="29" width="114" height="90" rx="14" fill={`url(#${bodyId})`} stroke="#475569" strokeWidth="1.4" />
        <rect x="69" y="34" width="104" height="80" rx="10" stroke="#22D3EE" strokeOpacity="0.26" strokeWidth="0.9" />
        {/* Top metallic chamfer */}
        <line x1="78" y1="30.5" x2="164" y2="30.5" stroke="#94A3B8" strokeOpacity="0.45" strokeWidth="1" />
        {/* GaN chip mark */}
        <rect x="82" y="47" width="48" height="26" rx="5" fill="#0B1120" stroke="#22D3EE" strokeOpacity="0.55" />
        <text x="106" y="64" textAnchor="middle" fill="#22D3EE" fontSize="11.5" fontWeight="700" fontFamily="monospace">
          GaN III
        </text>
        {/* Status LED + protocol readout */}
        <circle cx="88" cy="96" r="4" fill="#22D3EE" fillOpacity="0.25" className="vg-led-blink" />
        <circle cx="88" cy="96" r="2.2" fill="#67E8F9" className="vg-led-blink" />
        <text x="97" y="99" fill="#CBD5E1" fontSize="8" fontWeight="600" fontFamily="monospace">
          PD 3.1
        </text>
        {/* Port faceplate */}
        <rect x="148" y="37" width="22" height="74" rx="5" fill={`url(#${faceId})`} stroke="#64748B" strokeWidth="1" />
        <rect x="153" y="45" width="12" height="6" rx="3" fill="#020617" stroke="#22D3EE" strokeWidth="1.2" />
        {isMulti && (
          <>
            <rect x="153" y="59" width="12" height="6" rx="3" fill="#020617" stroke="#22D3EE" strokeWidth="1.2" />
            <rect x="153" y="73" width="12" height="6" rx="3" fill="#020617" stroke="#38BDF8" strokeWidth="1.2" />
            <rect x="152" y="88" width="14" height="11" rx="2" fill="#020617" stroke="#CBD5E1" strokeWidth="1.2" />
          </>
        )}
      </svg>
    );
  }

  if (category === 'cable') {
    const glowId = `cabGlow-${uid}`;
    return (
      <svg
        viewBox="0 0 240 150"
        className={className}
        fill="none"
        role="img"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Minh họa cáp sạc bện Kevlar"
      >
        <defs>
          <radialGradient id={glowId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#22D3EE" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="120" cy="80" rx="92" ry="50" fill={`url(#${glowId})`} />
        {/* Coiled braided cable */}
        <path
          d="M36 96 C36 38, 204 38, 204 96 C204 128, 76 128, 76 94"
          stroke="#1E293B"
          strokeWidth="11"
          strokeLinecap="round"
        />
        <path
          d="M36 96 C36 38, 204 38, 204 96 C204 128, 76 128, 76 94"
          stroke="#475569"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <path
          d="M36 96 C36 38, 204 38, 204 96 C204 128, 76 128, 76 94"
          stroke="#22D3EE"
          strokeOpacity="0.7"
          strokeWidth="2"
          strokeLinecap="round"
          className="vg-energy-flow"
        />
        {/* Left connector */}
        <rect x="20" y="90" width="32" height="22" rx="4" fill="#0F172A" stroke="#64748B" strokeWidth="1.4" />
        <line x1="25" y1="95" x2="47" y2="95" stroke="#94A3B8" strokeOpacity="0.4" />
        <rect x="28" y="112" width="16" height="12" rx="2" fill="#E2E8F0" />
        {/* Right connector with optional OLED Wattmeter */}
        <rect x="182" y="86" width="44" height="26" rx="5" fill="#090D16" stroke="#22D3EE" strokeWidth="1.5" />
        {isOled ? (
          <>
            <rect x="187" y="91" width="34" height="16" rx="2.5" fill="#022C22" stroke="#34D399" strokeOpacity="0.7" />
            <text x="204" y="102" textAnchor="middle" fill="#6EE7B7" fontSize="8.5" fontWeight="700" fontFamily="monospace">
              240W
            </text>
          </>
        ) : (
          <text x="204" y="102" textAnchor="middle" fill="#CBD5E1" fontSize="8" fontWeight="700" fontFamily="monospace">
            {isLightning ? 'MFi' : 'E-MK'}
          </text>
        )}
        <rect x="196" y="112" width="16" height="12" rx="2" fill={isLightning ? '#FBBF24' : '#E2E8F0'} />
      </svg>
    );
  }

  if (category === 'powerbank') {
    const bodyId = `pbBody-${uid}`;
    const glowId = `pbGlow-${uid}`;
    return (
      <svg
        viewBox="0 0 240 150"
        className={className}
        fill="none"
        role="img"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Minh họa pin dự phòng thông minh"
      >
        <defs>
          <linearGradient id={bodyId} x1="66" y1="22" x2="174" y2="128" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#334155" />
            <stop offset="50%" stopColor="#18181B" />
            <stop offset="100%" stopColor="#090D16" />
          </linearGradient>
          <radialGradient id={glowId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#22D3EE" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="120" cy="75" r="62" fill={`url(#${glowId})`} />
        <rect x="68" y="25" width="108" height="106" rx="16" fill="#000000" fillOpacity="0.28" />
        <rect x="66" y="21" width="108" height="106" rx="16" fill={`url(#${bodyId})`} stroke="#475569" strokeWidth="1.6" />
        <rect x="72" y="27" width="96" height="94" rx="12" stroke="#22D3EE" strokeOpacity="0.25" />
        <line x1="84" y1="22.5" x2="156" y2="22.5" stroke="#94A3B8" strokeOpacity="0.45" />
        {isQi2 ? (
          <>
            {/* Magnetic Qi2 Ring */}
            <circle cx="120" cy="70" r="30" stroke="#22D3EE" strokeOpacity="0.2" strokeWidth="1.5" strokeDasharray="4 4" />
            <circle cx="120" cy="70" r="24" stroke="#22D3EE" strokeWidth="5" strokeOpacity="0.9" />
            <circle cx="120" cy="70" r="15" stroke="#38BDF8" strokeWidth="1.4" strokeDasharray="3 3" />
            <rect x="117" y="99" width="6" height="13" rx="3" fill="#22D3EE" className="vg-led-blink" />
            <text x="120" y="74" textAnchor="middle" fill="#F8FAFC" fontSize="10.5" fontWeight="700" fontFamily="monospace">
              Qi2
            </text>
          </>
        ) : (
          <>
            {/* Smart TFT OLED Screen */}
            <rect x="81" y="37" width="78" height="48" rx="8" fill="#020617" stroke="#22D3EE" strokeOpacity="0.7" strokeWidth="1.2" />
            <text x="120" y="57" textAnchor="middle" fill="#22D3EE" fontSize="14" fontWeight="700" fontFamily="monospace">
              140W
            </text>
            <text x="120" y="73" textAnchor="middle" fill="#6EE7B7" fontSize="8.5" fontWeight="600" fontFamily="monospace">
              98% · OLED
            </text>
            <rect x="86" y="96" width="68" height="12" rx="4" fill="#1E293B" />
            <rect x="88" y="98" width="54" height="8" rx="3" fill="#22D3EE" fillOpacity="0.85" />
          </>
        )}
      </svg>
    );
  }

  if (category === 'hub') {
    const bodyId = `hubBody-${uid}`;
    return (
      <svg
        viewBox="0 0 240 150"
        className={className}
        fill="none"
        role="img"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Minh họa Thunderbolt Hub và Dock"
      >
        <defs>
          <linearGradient id={bodyId} x1="68" y1="42" x2="212" y2="108" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#334155" />
            <stop offset="55%" stopColor="#18181B" />
            <stop offset="100%" stopColor="#090D16" />
          </linearGradient>
        </defs>
        {/* Host Thunderbolt cable */}
        <path d="M40 75 H68" stroke="#0F172A" strokeWidth="7" strokeLinecap="round" />
        <path d="M40 75 H68" stroke="#22D3EE" strokeWidth="2.5" strokeLinecap="round" className="vg-energy-flow" />
        <rect x="20" y="66" width="20" height="18" rx="3.5" fill="#1E293B" stroke="#22D3EE" strokeWidth="1.2" />
        {/* Aluminum ribbed dock chassis */}
        <rect x="70" y="46" width="144" height="66" rx="11" fill="#000000" fillOpacity="0.28" />
        <rect x="68" y="41" width="144" height="66" rx="10" fill={`url(#${bodyId})`} stroke="#64748B" strokeWidth="1.5" />
        {/* Heat-sink ribs */}
        <line x1="78" y1="50" x2="202" y2="50" stroke="#475569" strokeWidth="1.4" />
        <line x1="78" y1="56" x2="202" y2="56" stroke="#334155" strokeWidth="1.4" />
        {/* Status LED */}
        <circle cx="198" cy="64" r="2.2" fill="#34D399" className="vg-led-blink" />
        {/* Ports array */}
        <rect x="80" y="72" width="16" height="8" rx="3" fill="#020617" stroke="#22D3EE" strokeWidth="1.3" />
        <rect x="102" y="72" width="16" height="8" rx="3" fill="#020617" stroke="#22D3EE" strokeWidth="1.3" />
        <rect x="124" y="70" width="22" height="12" rx="2" fill="#020617" stroke="#CBD5E1" strokeWidth="1.2" />
        <rect x="152" y="70" width="18" height="12" rx="2" fill="#020617" stroke="#34D399" strokeWidth="1.2" />
        <rect x="176" y="70" width="22" height="12" rx="2" fill="#020617" stroke="#38BDF8" strokeWidth="1.2" />
        <text x="140" y="98" textAnchor="middle" fill="#CBD5E1" fontSize="8.5" fontWeight="600" fontFamily="monospace">
          40Gbps · 4K/8K · PD 100W
        </text>
      </svg>
    );
  }

  // protection / MagSafe case
  const caseId = `caseBody-${uid}`;
  const glowId = `caseGlow-${uid}`;
  return (
    <svg
      viewBox="0 0 240 150"
      className={className}
      fill="none"
      role="img"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Minh họa ốp bảo vệ sợi Aramid MagSafe"
    >
      <defs>
        <linearGradient id={caseId} x1="86" y1="18" x2="154" y2="132" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#334155" />
          <stop offset="50%" stopColor="#18181B" />
          <stop offset="100%" stopColor="#090D16" />
        </linearGradient>
        <radialGradient id={glowId} cx="50%" cy="54%" r="48%">
          <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#22D3EE" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="120" cy="80" r="56" fill={`url(#${glowId})`} />
      <rect x="88" y="21" width="68" height="114" rx="14" fill="#000000" fillOpacity="0.28" />
      <rect x="86" y="17" width="68" height="114" rx="14" fill={`url(#${caseId})`} stroke="#64748B" strokeWidth="1.8" />
      {/* Camera island */}
      <rect x="93" y="24" width="27" height="27" rx="6.5" fill="#020617" stroke="#475569" strokeWidth="1.2" />
      <circle cx="100.5" cy="31.5" r="4" fill="#1E293B" stroke="#94A3B8" strokeWidth="0.9" />
      <circle cx="113" cy="37.5" r="4" fill="#1E293B" stroke="#94A3B8" strokeWidth="0.9" />
      <circle cx="100.5" cy="43.5" r="4" fill="#1E293B" stroke="#94A3B8" strokeWidth="0.9" />
      {/* MagSafe N52 Ring */}
      <circle cx="120" cy="80" r="24" stroke="#22D3EE" strokeOpacity="0.2" strokeWidth="1.2" strokeDasharray="3 4" />
      <circle cx="120" cy="80" r="19" stroke="#22D3EE" strokeWidth="4.5" strokeOpacity="0.9" />
      <rect x="117.5" y="102" width="5" height="10" rx="2.5" fill="#22D3EE" className="vg-led-blink" />
      {/* Aramid weave ticks */}
      <path d="M93 58 H147 M93 121 H147" stroke="#475569" strokeOpacity="0.45" strokeDasharray="3 3" />
    </svg>
  );
};
