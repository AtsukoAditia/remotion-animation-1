import React from 'react';

export interface SceneBgProps {
  layer: 'far' | 'mid' | 'fore';
  frame: number;
  beatIdx: number;
  beatProgress: number;
  frozen?: boolean;
  liveFrame?: number;
}

export const renderAct1Scene = (type: string, props: SceneBgProps): React.ReactNode | null => {
  const { layer, frame, beatIdx, beatProgress } = props;

  // ---------------- SCENE 1: BEDROOM MORNING (08.15) ----------------
  if (type === 'bedroom_morning') {
    const curtainSway = Math.sin(frame * 0.08) * 14;
    const fanSpin = (frame * 11) % 360;
    const clockShake = beatIdx === 0 && frame < 55 ? Math.sin(frame * 2.6) * 3.5 : 0;

    if (layer === 'far') {
      return (
        <g>
          <defs>
            <linearGradient id="bedWallGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FEF3C7" />
              <stop offset="65%" stopColor="#FDE68A" />
              <stop offset="100%" stopColor="#E2E8F0" />
            </linearGradient>
            <linearGradient id="morningRay" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFBEB" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#FEF08A" stopOpacity="0" />
            </linearGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#bedWallGrad)" />

          {/* Bedroom Window */}
          <g transform="translate(120, 120)">
            <rect x="0" y="0" width="440" height="390" rx="10" fill="#7DD3FC" stroke="#78350F" strokeWidth="14" />
            {/* Neighboring Indonesian Roof Silhouettes Outside */}
            <polygon points="10,382 140,260 280,382" fill="#B45309" opacity="0.85" />
            <polygon points="220,382 350,240 434,382" fill="#9A3412" opacity="0.85" />
            <rect x="0" y="340" width="440" height="44" fill="#64748B" opacity="0.55" />
            <line x1="220" y1="0" x2="220" y2="390" stroke="#78350F" strokeWidth="10" />
            <line x1="0" y1="195" x2="440" y2="195" stroke="#78350F" strokeWidth="10" />

            {/* Wind-Blown Sheer Curtains */}
            <path
              d={`M -16 -14 L 120 -14 Q ${104 + curtainSway} 195 ${132 + curtainSway * 1.4} 405 L -16 405 Z`}
              fill="#FFFFFF"
              opacity="0.72"
            />
            <path
              d={`M 320 -14 L 456 -14 L 456 405 L ${308 + curtainSway * 1.2} 405 Q ${334 + curtainSway} 195 320 -14 Z`}
              fill="#FFFFFF"
              opacity="0.72"
            />
          </g>

          {/* Sharp 08:15 Morning God Rays */}
          <polygon points="140,120 560,120 1320,980 540,980" fill="url(#morningRay)" />
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g>
          {/* Wooden Kosan Floor */}
          <rect x="0" y="760" width="1920" height="340" fill="#D97706" />
          <rect x="0" y="760" width="1920" height="22" fill="#92400E" />
          {[220, 520, 860, 1220, 1580].map((lx, idx) => (
            <line key={idx} x1={lx} y1="782" x2={lx - 90} y2="1080" stroke="#B45309" strokeWidth="3" opacity="0.45" />
          ))}

          {/* Round Wall Clock Showing 08:15 (Positioned below HUD and inside 1.42x zoom frame!) */}
          <g transform={`translate(900, 285) scale(0.84) rotate(${clockShake})`}>
            <circle cx="0" cy="0" r="88" fill="#FFFFFF" stroke="#1E293B" strokeWidth="12" />
            <circle cx="0" cy="0" r="74" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="3" />
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
              <line
                key={deg}
                x1={Math.sin((deg * Math.PI) / 180) * 60}
                y1={-Math.cos((deg * Math.PI) / 180) * 60}
                x2={Math.sin((deg * Math.PI) / 180) * 70}
                y2={-Math.cos((deg * Math.PI) / 180) * 70}
                stroke="#334155"
                strokeWidth="4"
              />
            ))}
            {/* Hour hand pointing ~8 (247 deg), Minute hand pointing 3 (90 deg) */}
            <line x1="0" y1="0" x2="-38" y2="16" stroke="#0F172A" strokeWidth="8" strokeLinecap="round" />
            <line x1="0" y1="0" x2="54" y2="0" stroke="#DC2626" strokeWidth="5.5" strokeLinecap="round" />
            <circle cx="0" cy="0" r="7" fill="#DC2626" />
            <rect x="-46" y="96" width="92" height="30" rx="8" fill="#DC2626" />
            <text x="0" y="117" fill="#FFFFFF" fontSize="18" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
              08:15
            </text>
          </g>

          {/* Indonesian Wall Calendar */}
          <g transform="translate(1080, 315) scale(0.92)">
            <rect x="0" y="0" width="124" height="162" rx="6" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="4" />
            <rect x="0" y="0" width="124" height="38" rx="6" fill="#DC2626" />
            <text x="62" y="26" fill="#FFFFFF" fontSize="16" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
              SENIN KERJA
            </text>
            <text x="62" y="118" fill="#0F172A" fontSize="54" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
              01
            </text>
          </g>

          {/* Wooden Wardrobe + Hanging Crisp Collared Work Shirt */}
          <g transform="translate(1310, 280)">
            <rect x="0" y="0" width="210" height="480" rx="8" fill="#78350F" stroke="#451A03" strokeWidth="6" />
            <line x1="105" y1="12" x2="105" y2="468" stroke="#451A03" strokeWidth="4" />
            {/* Hanger + Sleeved Collared White Work Shirt */}
            <path d="M 38 72 L 72 52 L 106 72" stroke="#CBD5E1" strokeWidth="4" fill="none" />
            <polygon points="36,70 108,70 128,125 112,135 104,108 104,195 40,195 40,108 32,135 16,125" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="3" />
            <polygon points="56,70 72,88 88,70" fill="#E2E8F0" />
            <line x1="72" y1="88" x2="72" y2="192" stroke="#CBD5E1" strokeWidth="2.5" />
          </g>

          {/* Bedroom Exit Door (Right — cracks open in Beat 2!) */}
          <g transform="translate(1570, 250)">
            <rect x="0" y="0" width="240" height="510" fill="#0F172A" stroke="#78350F" strokeWidth="10" />
            <g transform={beatIdx === 1 ? 'skewY(6) scale(0.76, 1)' : undefined}>
              <rect x="0" y="0" width="240" height="510" fill="#B45309" stroke="#78350F" strokeWidth="8" />
              <rect x="28" y="34" width="184" height="185" rx="6" fill="#92400E" />
              <rect x="28" y="255" width="184" height="210" rx="6" fill="#92400E" />
              <circle cx="32" cy="255" r="12" fill="#FACC15" />
            </g>
          </g>

          {/* Single Wooden Bed + Rumpled Sheets */}
          <g transform="translate(360, 625)">
            {/* Headboard */}
            <rect x="0" y="-75" width="38" height="255" rx="8" fill="#78350F" stroke="#451A03" strokeWidth="5" />
            {/* Mattress & Bed Frame */}
            <rect x="30" y="65" width="490" height="82" rx="14" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="4" />
            <rect x="26" y="135" width="505" height="44" rx="6" fill="#92400E" />
            <rect x="490" y="100" width="32" height="90" rx="6" fill="#78350F" />
            {/* Pillow */}
            <ellipse cx="105" cy="52" rx="68" ry="28" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="4" />
          </g>

          {/* Small Work Desk: Laptop + Coffee + Lanyard + Power Strip + Alarm Clock */}
          <g transform="translate(960, 585)">
            <rect x="0" y="75" width="320" height="24" rx="6" fill="#92400E" stroke="#451A03" strokeWidth="4" />
            <rect x="24" y="99" width="20" height="145" fill="#78350F" />
            <rect x="276" y="99" width="20" height="145" fill="#78350F" />
            {/* Laptop */}
            <polygon points="48,75 138,75 154,18 64,18" fill="#1E293B" stroke="#475569" strokeWidth="4" />
            <rect x="44" y="70" width="106" height="8" rx="3" fill="#64748B" />
            {/* Coffee mug */}
            <rect x="176" y="40" width="30" height="35" rx="4" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="3" />
            {/* ID Lanyard */}
            <path d="M 225 75 Q 240 120 220 155" stroke="#2563EB" strokeWidth="5" fill="none" />
            <rect x="208" y="150" width="26" height="36" rx="4" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
            {/* Twin-Bell Alarm Clock vibrating */}
            <g transform={`translate(274, 48) rotate(${clockShake * 2.2})`}>
              <circle cx="-12" cy="-22" r="9" fill="#EF4444" />
              <circle cx="12" cy="-22" r="9" fill="#EF4444" />
              <circle cx="0" cy="0" r="22" fill="#EF4444" stroke="#991B1B" strokeWidth="3" />
              <circle cx="0" cy="0" r="16" fill="#FFFFFF" />
            </g>
            {/* Tangled Charger Cables */}
            <path d="M 280 99 Q 310 170 250 225" stroke="#0F172A" strokeWidth="4" fill="none" />
          </g>

          {/* Standing Fan Rotating Slowly */}
          <g transform="translate(215, 455)">
            <rect x="-8" y="80" width="16" height="260" fill="#64748B" />
            <ellipse cx="0" cy="340" rx="64" ry="16" fill="#334155" />
            <circle cx="0" cy="0" r="78" fill="none" stroke="#94A3B8" strokeWidth="5" />
            <g transform={`rotate(${fanSpin})`}>
              <ellipse cx="0" cy="-34" rx="14" ry="34" fill="#38BDF8" opacity="0.8" />
              <ellipse cx="30" cy="18" rx="34" ry="14" transform="rotate(30 30 18)" fill="#38BDF8" opacity="0.8" />
              <ellipse cx="-30" cy="18" rx="34" ry="14" transform="rotate(-30 -30 18)" fill="#38BDF8" opacity="0.8" />
            </g>
            <circle cx="0" cy="0" r="14" fill="#1E293B" />
          </g>
        </g>
      );
    }

    return (
      <g opacity="0.72">
        <polygon points="-20,1080 280,910 340,1080" fill="#1E293B" />
        <polygon points="1680,1080 1940,940 1940,1080" fill="#1E293B" />
      </g>
    );
  }

  // ---------------- SCENE 2: EMPTY ALLEY (GANG PERUMAHAN) ----------------
  if (type === 'empty_alley') {
    const shirtSway = Math.sin(frame * 0.08) * 9;
    const leafSway = Math.sin(frame * 0.07) * 14;

    if (layer === 'far') {
      return (
        <g>
          <defs>
            <linearGradient id="alleySky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0EA5E9" />
              <stop offset="60%" stopColor="#BAE6FD" />
              <stop offset="100%" stopColor="#E0F2FE" />
            </linearGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#alleySky)" />
          {/* Jabodetabek Gated Houses in Distance */}
          <g>
            <rect x="60" y="340" width="380" height="390" fill="#FEF3C7" stroke="#CBD5E1" strokeWidth="4" />
            <polygon points="30,348 250,210 470,348" fill="#B45309" />
            <rect x="1350" y="310" width="460" height="420" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="4" />
            <polygon points="1310,320 1580,175 1840,320" fill="#9A3412" />
          </g>
          {/* Mango Tree Crown */}
          <g transform={`translate(1100, 320) rotate(${leafSway * 0.12})`}>
            <circle cx="0" cy="0" r="145" fill="#15803D" />
            <circle cx="-90" cy="30" r="105" fill="#16A34A" />
            <circle cx="95" cy="25" r="110" fill="#166534" />
          </g>
          {/* Tangled Overhead Indonesian Utility Wires */}
          <path d="M 0 130 Q 480 220 960 155 T 1920 135" stroke="#1E293B" strokeWidth="4" fill="none" />
          <path d="M 0 165 Q 520 265 1040 185 T 1920 175" stroke="#334155" strokeWidth="3" fill="none" />
          <path d="M 0 195 Q 600 285 1120 210 T 1920 200" stroke="#1E293B" strokeWidth="2.5" fill="none" />
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g>
          {/* Alley Paving & Porch */}
          <rect x="0" y="700" width="1920" height="400" fill="#64748B" />
          <rect x="0" y="700" width="1920" height="24" fill="#94A3B8" />
          {/* Left Kosan Wall & Open Neighbor Door + Scattered Sandals */}
          <rect x="0" y="260" width="380" height="450" fill="#FDE68A" stroke="#B45309" strokeWidth="6" />
          <rect x="110" y="360" width="150" height="350" fill="#1E293B" />
          <ellipse cx="145" cy="728" rx="22" ry="9" fill="#EF4444" transform="rotate(-18 145 728)" />
          <ellipse cx="220" cy="738" rx="22" ry="9" fill="#EF4444" transform="rotate(24 220 738)" />

          {/* Hanging Laundry Swaying in Breeze */}
          <path d="M 380 315 Q 640 345 920 310" stroke="#475569" strokeWidth="4" fill="none" />
          <g transform={`translate(490, 326) rotate(${shirtSway})`}>
            <polygon points="-32,0 32,0 44,95 -44,95" fill="#38BDF8" stroke="#0284C7" strokeWidth="3" />
          </g>
          <g transform={`translate(660, 330) rotate(${-shirtSway * 0.8})`}>
            <rect x="-26" y="0" width="52" height="92" rx="4" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="3" />
          </g>

          {/* Parked Matic Scooter Tilted */}
          <g transform="translate(1050, 625)">
            <ellipse cx="95" cy="112" rx="90" ry="14" fill="rgba(0,0,0,0.35)" />
            <circle cx="40" cy="86" r="28" fill="#0F172A" stroke="#94A3B8" strokeWidth="6" />
            <circle cx="150" cy="86" r="28" fill="#0F172A" stroke="#94A3B8" strokeWidth="6" />
            <path d="M 28 76 L 56 36 L 122 36 L 146 76 Z" fill="#1E293B" />
            <path d="M 122 36 L 136 -18 L 154 -18" stroke="#334155" strokeWidth="10" fill="none" strokeLinecap="round" />
          </g>

          {/* Empty Bubur Ayam Cart (Steaming Pot, Zero Vendor!) */}
          <g transform="translate(1360, 425)">
            <ellipse cx="180" cy="310" rx="175" ry="18" fill="rgba(0,0,0,0.35)" />
            {/* Cart canopy */}
            <rect x="0" y="0" width="360" height="48" rx="8" fill="#DC2626" />
            <rect x="18" y="48" width="12" height="120" fill="#64748B" />
            <rect x="330" y="48" width="12" height="120" fill="#64748B" />
            {/* Glass food box */}
            <rect x="20" y="110" width="320" height="180" rx="8" fill="#FDE047" stroke="#B45309" strokeWidth="5" />
            <rect x="44" y="130" width="272" height="72" fill="#E0F2FE" opacity="0.8" />
            <text x="180" y="258" fill="#991B1B" fontSize="28" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
              BUBUR AYAM
            </text>
            {/* Pot + Rising Steam */}
            <rect x="210" y="64" width="76" height="46" rx="6" fill="#94A3B8" stroke="#475569" strokeWidth="3" />
            {[0, 1, 2].map((s) => {
              const p = ((frame + s * 18) % 54) / 54;
              return (
                <circle
                  key={s}
                  cx={248 + Math.sin(p * 6 + s) * 14}
                  cy={58 - p * 115}
                  r={12 + p * 18}
                  fill="#FFFFFF"
                  opacity={(1 - p) * 0.55}
                />
              );
            })}
            {/* Cart wheels */}
            <circle cx="80" cy="296" r="28" fill="#0F172A" stroke="#CBD5E1" strokeWidth="5" />
            <circle cx="280" cy="296" r="28" fill="#0F172A" stroke="#CBD5E1" strokeWidth="5" />
          </g>
        </g>
      );
    }

    return (
      <g opacity="0.65" transform={`translate(0, ${leafSway * 0.5})`}>
        <ellipse cx="90" cy="40" rx="180" ry="90" fill="#14532D" />
        <ellipse cx="1820" cy="30" rx="190" ry="85" fill="#14532D" />
      </g>
    );
  }

  // ---------------- SCENE 3: EMPTY HIGHWAY (TOL DALAM KOTA) ----------------
  if (type === 'empty_highway') {
    const hazardOn = frame % 24 < 12;
    if (layer === 'far') {
      const cloudDrift = (frame * 0.35) % 2200;
      return (
        <g>
          <defs>
            <linearGradient id="skyMorning" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="55%" stopColor="#BAE6FD" />
              <stop offset="100%" stopColor="#FEF3C7" />
            </linearGradient>
            <radialGradient id="sunHalo" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFFBEB" stopOpacity="1" />
              <stop offset="45%" stopColor="#FDE68A" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#FDE68A" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#skyMorning)" />
          <circle cx="1580" cy="210" r="240" fill="url(#sunHalo)" />
          <circle cx="1580" cy="210" r="64" fill="#FFFBEB" />
          <g transform={`translate(${cloudDrift - 300}, 140)`} opacity="0.72">
            <ellipse cx="0" cy="0" rx="130" ry="38" fill="#FFFFFF" />
            <ellipse cx="75" cy="-18" rx="90" ry="34" fill="#FFFFFF" />
          </g>
          <g transform={`translate(${((cloudDrift + 900) % 2200) - 300}, 230)`} opacity="0.55">
            <ellipse cx="0" cy="0" rx="160" ry="40" fill="#FFFFFF" />
          </g>
          {/* Sudirman/Kuningan Skyline */}
          <g fill="#64748B" opacity="0.82">
            <rect x="60" y="340" width="150" height="360" rx="4" />
            <rect x="240" y="210" width="180" height="490" rx="4" />
            <rect x="450" y="300" width="140" height="400" rx="4" />
            <rect x="640" y="390" width="120" height="310" rx="4" />
            <rect x="1180" y="250" width="190" height="450" rx="4" />
            <rect x="1410" y="330" width="160" height="370" rx="4" />
            <rect x="1620" y="220" width="200" height="480" rx="4" />
          </g>
          <g fill="#CBD5E1" opacity="0.28">
            <rect x="260" y="235" width="140" height="18" />
            <rect x="260" y="280" width="140" height="18" />
            <rect x="1205" y="280" width="140" height="20" />
            <rect x="1650" y="260" width="140" height="22" />
          </g>
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g>
          <defs>
            <linearGradient id="asphalt" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#475569" />
              <stop offset="100%" stopColor="#1E293B" />
            </linearGradient>
          </defs>
          <rect x="0" y="620" width="1920" height="65" fill="#94A3B8" />
          <rect x="0" y="675" width="1920" height="14" fill="#475569" />
          <rect x="0" y="685" width="1920" height="410" fill="url(#asphalt)" />
          <line x1="0" y1="885" x2="1920" y2="885" stroke="#FACC15" strokeWidth="10" strokeDasharray="85 55" />

          {/* Toll Gantry Sign */}
          <rect x="690" y="420" width="14" height="260" fill="#64748B" />
          <rect x="1220" y="420" width="14" height="260" fill="#64748B" />
          <rect x="660" y="385" width="600" height="92" rx="10" fill="#15803D" stroke="#F8FAFC" strokeWidth="5" />
          <text x="960" y="444" fill="#FFFFFF" fontSize="34" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
            TOL DALAM KOTA
          </text>

          {/* Car 1 (Left Red Sedan, Open Door + Blinking Amber Hazard!) */}
          <g transform="translate(150, 682)">
            <ellipse cx="145" cy="112" rx="140" ry="18" fill="rgba(0,0,0,0.4)" />
            <rect x="10" y="36" width="270" height="66" rx="18" fill="#DC2626" />
            <path d="M 46 36 L 86 0 L 198 0 L 236 36 Z" fill="#EF4444" />
            <path d="M 94 10 L 188 10 L 214 34 L 74 34 Z" fill="#93C5FD" opacity="0.85" />
            {/* Swung-open car door */}
            <polygon points="150,36 184,12 192,88 150,94" fill="#B91C1C" stroke="#7F1D1D" strokeWidth="3" />
            <circle cx="66" cy="102" r="24" fill="#0F172A" stroke="#94A3B8" strokeWidth="6" />
            <circle cx="222" cy="102" r="24" fill="#0F172A" stroke="#94A3B8" strokeWidth="6" />
            {hazardOn && (
              <>
                <circle cx="278" cy="58" r="14" fill="#FACC15" opacity="0.9" />
                <circle cx="278" cy="58" r="32" fill="#FACC15" opacity="0.28" />
                <circle cx="14" cy="58" r="14" fill="#FACC15" opacity="0.9" />
              </>
            )}
          </g>

          {/* Car 2 (Center-Back Blue Hatchback angled across lane) */}
          <g transform="translate(1150, 646) scale(0.75)">
            <rect x="10" y="34" width="240" height="62" rx="16" fill="#2563EB" />
            <path d="M 44 34 L 76 2 L 178 2 L 210 34 Z" fill="#3B82F6" />
            <circle cx="60" cy="96" r="22" fill="#0F172A" stroke="#CBD5E1" strokeWidth="5" />
            <circle cx="190" cy="96" r="22" fill="#0F172A" stroke="#CBD5E1" strokeWidth="5" />
            {hazardOn && <circle cx="16" cy="56" r="12" fill="#FACC15" opacity="0.85" />}
          </g>

          {/* Car 3 (Right Silver SUV with Hazard Lights) */}
          <g transform="translate(1410, 694)">
            <ellipse cx="150" cy="112" rx="146" ry="18" fill="rgba(0,0,0,0.4)" />
            <rect x="8" y="32" width="286" height="72" rx="16" fill="#CBD5E1" />
            <path d="M 38 32 L 72 -4 L 222 -4 L 254 32 Z" fill="#E2E8F0" />
            <path d="M 80 6 L 212 6 L 236 30 L 62 30 Z" fill="#475569" opacity="0.85" />
            <circle cx="68" cy="104" r="26" fill="#0F172A" stroke="#CBD5E1" strokeWidth="6" />
            <circle cx="232" cy="104" r="26" fill="#0F172A" stroke="#CBD5E1" strokeWidth="6" />
            {hazardOn && (
              <>
                <circle cx="12" cy="56" r="14" fill="#FACC15" opacity="0.9" />
                <circle cx="12" cy="56" r="30" fill="#FACC15" opacity="0.28" />
                <circle cx="290" cy="56" r="14" fill="#FACC15" opacity="0.9" />
              </>
            )}
          </g>
        </g>
      );
    }

    return (
      <g opacity="0.85">
        <rect x="-30" y="960" width="420" height="160" fill="#0F172A" transform="skewX(-15)" />
        <rect x="1740" y="940" width="280" height="180" fill="#0F172A" transform="skewX(12)" />
      </g>
    );
  }

  // ---------------- SCENE 4: LUXURY MALL (SURGA GRATIS) ----------------
  if (type === 'luxury_mall') {
    if (layer === 'far') {
      return (
        <g>
          <defs>
            <linearGradient id="mallWall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFBEB" />
              <stop offset="100%" stopColor="#FDE68A" />
            </linearGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#mallWall)" />
          <polygon points="360,0 1560,0 1320,240 600,240" fill="#E0F2FE" opacity="0.72" />
          <line x1="960" y1="0" x2="960" y2="240" stroke="#F59E0B" strokeWidth="8" />
          {/* Stopped Escalator Silhouette */}
          <polygon points="620,680 940,360 1000,360 680,680" fill="#94A3B8" opacity="0.45" />
          <g transform="translate(960, 140)">
            <ellipse cx="0" cy="0" rx="140" ry="26" fill="#FDE047" opacity="0.4" />
            <ellipse cx="0" cy="0" rx="90" ry="16" fill="#FEF08A" stroke="#D97706" strokeWidth="4" />
          </g>
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g>
          <rect x="0" y="745" width="1920" height="350" fill="#FEF3C7" />
          <polygon points="0,745 1920,745 1920,1080 0,1080" fill="rgba(217,119,6,0.08)" />
          <line x1="0" y1="745" x2="1920" y2="745" stroke="#D97706" strokeWidth="5" />

          {/* Left Storefront: iSTORE PRO */}
          <g transform="translate(90, 230)">
            <rect x="0" y="0" width="520" height="515" rx="14" fill="#0F172A" stroke="#F59E0B" strokeWidth="8" />
            <text x="260" y="84" fill="#FDE047" fontSize="42" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
              iSTORE PRO
            </text>
            <rect x="44" y="120" width="432" height="395" rx="8" fill="#1E293B" />
            <rect x="85" y="340" width="140" height="22" rx="4" fill="#CBD5E1" />
            <rect x="120" y="290" width="32" height="46" rx="4" fill="#38BDF8" />
            <rect x="168" y="298" width="32" height="38" rx="4" fill="#38BDF8" />
            <rect x="290" y="340" width="145" height="22" rx="4" fill="#CBD5E1" />
            <polygon points="325,340 395,340 408,295 338,295" fill="#93C5FD" />
          </g>

          {/* Center Atrium Red Sports Car on Exhibition Podium */}
          <g transform="translate(730, 560)">
            <ellipse cx="230" cy="186" rx="220" ry="30" fill="#FDE047" stroke="#D97706" strokeWidth="6" />
            <path d="M 55 152 L 95 104 L 185 78 L 305 78 L 385 114 L 405 152 Z" fill="#DC2626" stroke="#7F1D1D" strokeWidth="4" />
            <path d="M 135 108 L 190 84 L 290 84 L 325 108 Z" fill="#BAE6FD" opacity="0.9" />
            <circle cx="122" cy="156" r="28" fill="#0F172A" stroke="#E2E8F0" strokeWidth="6" />
            <circle cx="338" cy="156" r="28" fill="#0F172A" stroke="#E2E8F0" strokeWidth="6" />
          </g>

          {/* Right Boutique: LUXURY WATCH & SNEAKERS */}
          <g transform="translate(1310, 230)">
            <rect x="0" y="0" width="520" height="515" rx="14" fill="#1E1B4B" stroke="#F59E0B" strokeWidth="8" />
            <text x="260" y="84" fill="#FDE047" fontSize="34" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
              BOUTIQUE VIP
            </text>
            <text x="260" y="126" fill="#FBBF24" fontSize="26" textAnchor="middle">★★★★★</text>
            <path d="M 110 515 L 110 240 Q 260 150 410 240 L 410 515 Z" fill="#F59E0B" opacity="0.22" stroke="#FBBF24" strokeWidth="4" />
          </g>
        </g>
      );
    }

    return (
      <g opacity="0.55">
        <rect x="10" y="920" width="140" height="180" rx="20" fill="#B45309" />
        <ellipse cx="80" cy="910" rx="85" ry="45" fill="#15803D" />
        <rect x="1770" y="920" width="140" height="180" rx="20" fill="#B45309" />
        <ellipse cx="1840" cy="910" rx="85" ry="45" fill="#15803D" />
      </g>
    );
  }

  // ---------------- SCENE 5: HOTEL PRESIDENTIAL SUITE ----------------
  if (type === 'hotel_suite') {
    const duskShift = beatIdx === 1 ? Math.min(1, beatProgress * 1.4) : 0;
    const lampOn = !(beatIdx === 1 && beatProgress > 0.36 && beatProgress < 0.44);

    if (layer === 'far') {
      return (
        <g>
          <defs>
            <linearGradient id="suiteDusk" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={duskShift > 0.5 ? '#1E1B4B' : '#4C1D95'} />
              <stop offset="55%" stopColor={duskShift > 0.5 ? '#7C2D12' : '#DB2777'} />
              <stop offset="100%" stopColor="#F97316" />
            </linearGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#suiteDusk)" />
          {/* Floor-to-ceiling panoramic window grid */}
          <rect x="220" y="50" width="1480" height="680" fill="transparent" stroke="#1E293B" strokeWidth="14" />
          {[580, 960, 1340].map((wx) => (
            <line key={wx} x1={wx} y1="50" x2={wx} y2="730" stroke="#1E293B" strokeWidth="10" />
          ))}
          {/* Distant Jakarta Skyscrapers */}
          <g fill="#0F172A" opacity="0.88">
            <rect x="260" y="340" width="160" height="390" />
            <rect x="460" y="250" width="190" height="480" />
            <rect x="700" y="380" width="140" height="350" />
            <rect x="1040" y="270" width="200" height="460" />
            <rect x="1290" y="330" width="170" height="400" />
            <rect x="1490" y="220" width="180" height="510" />
          </g>
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g>
          {/* Suite Carpet & Ceiling */}
          <rect x="0" y="0" width="1920" height="66" fill="#1E1B4B" />
          <rect x="0" y="730" width="1920" height="360" fill="#312E81" />
          <rect x="0" y="730" width="1920" height="18" fill="#F59E0B" opacity="0.65" />

          {/* Standing Floor Lamp (Flickers in Beat 2!) */}
          <g transform="translate(360, 290)">
            <rect x="-8" y="80" width="16" height="360" fill="#F59E0B" />
            <polygon points="-58,85 58,85 36,0 -36,0" fill={lampOn ? '#FEF08A' : '#475569'} />
            {lampOn && <circle cx="0" cy="45" r="140" fill="#FDE047" opacity="0.16" />}
          </g>

          {/* Luxury Presidential Suite King Bed (aligned behind MC leaning back at x: 860!) */}
          <g transform="translate(520, 480)">
            {/* Tall Tufted Velvet Headboard */}
            <rect x="0" y="0" width="660" height="260" rx="26" fill="#3B0764" stroke="#F59E0B" strokeWidth="6" />
            <rect x="24" y="24" width="612" height="170" rx="16" fill="#581C87" opacity="0.65" />
            {/* Plush Pillows */}
            <ellipse cx="220" cy="175" rx="95" ry="38" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="4" />
            <ellipse cx="340" cy="172" rx="100" ry="40" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="4" />
            <ellipse cx="465" cy="175" rx="95" ry="38" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="4" />
            {/* Mattress & Crisp White + Gold Duvet */}
            <rect x="-20" y="198" width="700" height="130" rx="18" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="5" />
            <rect x="-20" y="248" width="700" height="80" rx="14" fill="#F59E0B" opacity="0.82" />
            <rect x="-28" y="318" width="716" height="32" rx="8" fill="#451A03" />
          </g>

          {/* Glass Table with Gourmet Food */}
          <g transform="translate(1060, 720)">
            <rect x="0" y="0" width="280" height="22" rx="6" fill="#BAE6FD" opacity="0.72" />
            <rect x="30" y="22" width="14" height="90" fill="#94A3B8" />
            <rect x="236" y="22" width="14" height="90" fill="#94A3B8" />
            <ellipse cx="95" cy="-6" rx="34" ry="9" fill="#FFFFFF" />
            <rect x="165" y="-28" width="24" height="28" rx="4" fill="#EF4444" />
          </g>

          {/* Wide-Screen TV showing static */}
          <g transform="translate(1390, 340)">
            <rect x="0" y="0" width="320" height="200" rx="10" fill="#0F172A" stroke="#334155" strokeWidth="8" />
            <rect x="14" y="14" width="292" height="172" fill="#1E293B" />
            <rect x="14" y={24 + ((frame * 9) % 140)} width="292" height="18" fill="#94A3B8" opacity="0.22" />
          </g>
        </g>
      );
    }

    return (
      <g opacity="0.78">
        <rect x="-10" y="0" width="150" height="1080" fill="#3B0764" />
        <rect x="1780" y="0" width="150" height="1080" fill="#3B0764" />
      </g>
    );
  }

  return null;
};
