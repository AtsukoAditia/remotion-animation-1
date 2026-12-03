import React from 'react';
import { SceneBgProps } from './Act1CityScenes';

export const renderTimeStopOneShotScene = (
  type: string,
  props: SceneBgProps
): React.ReactNode | null => {
  const { layer, frame, frozen = false, liveFrame = frame } = props;

  // ---------------- 1. BEDROOM MORNING INDO (MODERN LOFT KOSAN · 07:55 / FROZEN 08:01) ----------------
  if (type === 'bedroom_morning_indo') {
    const curtainSway = Math.sin(frame * 0.08) * 10;
    const secDeg = frozen ? 6 : (frame * 6) % 360;
    const clockShake = !frozen && frame < 42 ? Math.sin(frame * 2.4) * 2.4 : 0;

    if (layer === 'far') {
      return (
        <g>
          <defs>
            <linearGradient id="tsBedWall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0F766E" />
              <stop offset="56%" stopColor="#115E59" />
              <stop offset="56.5%" stopColor="#F8FAFC" />
              <stop offset="100%" stopColor="#E2E8F0" />
            </linearGradient>
            <linearGradient id="tsBedRay" x1="1" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FEF9C3" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#FEF08A" stopOpacity="0" />
            </linearGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#tsBedWall)" />
          {/* Warm Wood Wainscoting Trim */}
          <rect x="0" y="605" width="1920" height="18" fill="#78350F" />

          {/* Large Modern Corner Window (Right-Center) */}
          <g transform="translate(1320, 115)">
            <rect x="0" y="0" width="460" height="390" rx="14" fill="#38BDF8" stroke="#1E293B" strokeWidth="14" />
            <circle cx="110" cy="90" r="38" fill="#FEF08A" opacity="0.92" />
            {/* City Apartment Silhouettes Outside */}
            <rect x="20" y="230" width="90" height="152" fill="#0F172A" opacity="0.45" />
            <rect x="135" y="190" width="110" height="192" fill="#1E293B" opacity="0.55" />
            <rect x="270" y="245" width="150" height="137" fill="#334155" opacity="0.48" />
            <line x1="230" y1="0" x2="230" y2="390" stroke="#1E293B" strokeWidth="10" />
            <line x1="0" y1="195" x2="460" y2="195" stroke="#1E293B" strokeWidth="10" />
            {/* Flowing Sheer Curtains */}
            <path
              d={`M -16 -14 L 110 -14 Q ${95 + curtainSway} 195 ${122 + curtainSway * 1.2} 405 L -16 405 Z`}
              fill="#FFFFFF"
              opacity="0.72"
            />
            <path
              d={`M 350 -14 L 476 -14 L 476 405 L ${338 + curtainSway * 1.2} 405 Q ${362 + curtainSway} 195 350 -14 Z`}
              fill="#FFFFFF"
              opacity="0.72"
            />
          </g>
          <polygon points="1320,115 1780,115 1040,980 420,980" fill="url(#tsBedRay)" />
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g>
          {/* Warm Oak Laminate Floor + Woven Rug */}
          <rect x="0" y="760" width="1920" height="340" fill="#B45309" />
          <rect x="0" y="760" width="1920" height="22" fill="#78350F" />
          {[240, 560, 880, 1200, 1520].map((lx, idx) => (
            <line key={idx} x1={lx} y1="782" x2={lx - 90} y2="1080" stroke="#92400E" strokeWidth="3" opacity="0.42" />
          ))}
          <ellipse cx="620" cy="865" rx="340" ry="48" fill="#FEF3C7" stroke="#D97706" strokeWidth="6" />
          <ellipse cx="620" cy="865" rx="285" ry="34" fill="none" stroke="#0F766E" strokeWidth="4" strokeDasharray="16 12" />

          {/* Floating Wall Shelf + Potted Plant + Framed Posters (Left-Center) */}
          <g transform="translate(210, 210)">
            {/* Framed Minimalist Poster */}
            <rect x="0" y="0" width="135" height="175" rx="8" fill="#FEF3C7" stroke="#1E293B" strokeWidth="8" />
            <circle cx="67" cy="68" r="32" fill="#EA580C" />
            <path d="M 18 148 L 58 98 L 96 148 Z" fill="#0F766E" />
            <path d="M 55 148 L 92 108 L 122 148 Z" fill="#1E293B" />

            {/* Floating Shelf with Books & Monstera Pot */}
            <rect x="175" y="135" width="230" height="16" rx="5" fill="#92400E" stroke="#451A03" strokeWidth="3" />
            <rect x="195" y="74" width="20" height="61" rx="3" fill="#EF4444" />
            <rect x="218" y="82" width="18" height="53" rx="3" fill="#FACC15" />
            <rect x="239" y="68" width="22" height="67" rx="3" fill="#3B82F6" />
            {/* Potted Plant */}
            <polygon points="325,95 365,95 358,135 332,135" fill="#EA580C" stroke="#9A3412" strokeWidth="3" />
            <ellipse cx="336" cy="78" rx="14" ry="22" transform="rotate(-24 336 78)" fill="#16A34A" />
            <ellipse cx="356" cy="76" rx="14" ry="22" transform="rotate(24 356 76)" fill="#22C55E" />
          </g>

          {/* Modern Analog-Digital Wall Clock pointing 07:55 (or 08:01 when frozen) */}
          <g transform={`translate(930, 275) scale(0.88) rotate(${clockShake})`}>
            <circle cx="0" cy="0" r="88" fill="#0F172A" stroke="#F8FAFC" strokeWidth="10" />
            <circle cx="0" cy="0" r="74" fill="#1E293B" stroke="#38BDF8" strokeWidth="3" />
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
              <line
                key={deg}
                x1={Math.sin((deg * Math.PI) / 180) * 60}
                y1={-Math.cos((deg * Math.PI) / 180) * 60}
                x2={Math.sin((deg * Math.PI) / 180) * 70}
                y2={-Math.cos((deg * Math.PI) / 180) * 70}
                stroke="#94A3B8"
                strokeWidth="4"
              />
            ))}
            <line x1="0" y1="0" x2="-36" y2="20" stroke="#F8FAFC" strokeWidth="8" strokeLinecap="round" />
            <line
              x1="0"
              y1="0"
              x2={frozen ? 6 : -26}
              y2={frozen ? -54 : -48}
              stroke="#38BDF8"
              strokeWidth="5.5"
              strokeLinecap="round"
            />
            <line
              x1="0"
              y1="0"
              x2={Math.sin((secDeg * Math.PI) / 180) * 60}
              y2={-Math.cos((secDeg * Math.PI) / 180) * 60}
              stroke="#FACC15"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <circle cx="0" cy="0" r="7" fill="#FACC15" />
            <rect x="-46" y="96" width="92" height="30" rx="8" fill={frozen ? '#0284C7' : '#EA580C'} />
            <text x="0" y="117" fill="#FFFFFF" fontSize="18" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
              {frozen ? '08:01' : '07:55'}
            </text>
          </g>

          {/* Cozy Modern Platform Bed with Terracotta Duvet & Bedside Lamp */}
          <g transform="translate(270, 610)">
            {/* Bedside Nightstand + Warm Dome Lamp */}
            <rect x="-110" y="92" width="92" height="96" rx="8" fill="#451A03" stroke="#292524" strokeWidth="4" />
            <rect x="-72" y="60" width="14" height="34" fill="#CBD5E1" />
            <path d="M -94 62 Q -65 18 -36 62 Z" fill="#FACC15" stroke="#D97706" strokeWidth="3" />
            {/* Upholstered Headboard */}
            <rect x="0" y="-65" width="44" height="255" rx="12" fill="#1E293B" stroke="#0F172A" strokeWidth="5" />
            {/* Mattress & Terracotta/Teal Geometric Duvet */}
            <rect x="34" y="65" width="530" height="84" rx="14" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="4" />
            <path d="M 165 68 Q 330 50 558 74 L 558 146 L 165 146 Z" fill="#EA580C" />
            <path d="M 285 66 Q 410 56 558 74 L 558 112 L 285 112 Z" fill="#0F766E" opacity="0.88" />
            <rect x="28" y="136" width="540" height="44" rx="8" fill="#451A03" />
            <ellipse cx="110" cy="50" rx="70" ry="28" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="4" />
          </g>

          {/* Modern Desk Setup with Monitor, Headphones & Mug */}
          <g transform="translate(1160, 580)">
            <rect x="0" y="80" width="420" height="24" rx="6" fill="#1E293B" stroke="#0F172A" strokeWidth="4" />
            <rect x="30" y="104" width="22" height="145" fill="#334155" />
            <rect x="368" y="104" width="22" height="145" fill="#334155" />
            {/* Wide Monitor */}
            <rect x="110" y="-16" width="180" height="86" rx="8" fill="#0F172A" stroke="#475569" strokeWidth="5" />
            <rect x="120" y="-6" width="160" height="66" rx="4" fill="#38BDF8" opacity="0.72" />
            <rect x="188" y="70" width="24" height="12" fill="#475569" />
            {/* Coffee Mug */}
            <rect x="325" y="46" width="32" height="34" rx="5" fill="#FACC15" stroke="#D97706" strokeWidth="3" />
          </g>
        </g>
      );
    }

    return (
      <g opacity="0.65">
        <rect x="0" y="0" width="52" height="1080" fill="#0F172A" />
        <rect x="1868" y="0" width="52" height="1080" fill="#0F172A" />
      </g>
    );
  }

  // ---------------- 2. STREET CAFE MORNING (CAR + DODI COFFEE DROPS) ----------------
  if (type === 'street_cafe_morning') {
    const cloudDrift = (frame * 0.55) % 2100;
    const carX = 280 + ((frame * 7.5) % 1350);
    // Coffee droplets stay frozen in mid-air during frozen, or splash down when unfrozen after frame 12
    const dropFall = !frozen && frame > 12 ? Math.min(220, (frame - 12) * 14) : 0;

    if (layer === 'far') {
      return (
        <g>
          <defs>
            <linearGradient id="tsStreetSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0284C7" />
              <stop offset="65%" stopColor="#7DD3FC" />
              <stop offset="100%" stopColor="#E0F2FE" />
            </linearGradient>
            <linearGradient id="tsCafeAwning" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#DC2626" />
              <stop offset="100%" stopColor="#991B1B" />
            </linearGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#tsStreetSky)" />
          <circle cx="1640" cy="175" r="78" fill="#FEF08A" />
          <g transform={`translate(${cloudDrift - 220}, 150)`} opacity="0.82">
            <ellipse cx="0" cy="0" rx="145" ry="38" fill="#FFFFFF" />
            <ellipse cx="75" cy="-16" rx="90" ry="30" fill="#FFFFFF" />
          </g>
          <g transform={`translate(${((cloudDrift + 980) % 2100) - 220}, 235)`} opacity="0.65">
            <ellipse cx="0" cy="0" rx="165" ry="42" fill="#FFFFFF" />
          </g>

          {/* Urban Buildings */}
          <rect x="80" y="210" width="320" height="480" fill="#334155" />
          <rect x="440" y="170" width="360" height="520" fill="#475569" />
          <rect x="1360" y="190" width="480" height="500" fill="#1E293B" />

          {/* Coffee Shop Facade ("KOPI PAGI") */}
          <g transform="translate(820, 220)">
            <rect x="0" y="0" width="520" height="470" fill="#FEF3C7" stroke="#78350F" strokeWidth="8" />
            <rect x="34" y="165" width="452" height="235" rx="8" fill="#BAE6FD" stroke="#78350F" strokeWidth="8" />
            <rect x="52" y="185" width="416" height="195" fill="#FDE68A" opacity="0.45" />
            {/* Striped Cafe Awning */}
            <polygon points="-24,100 544,100 572,168 -52,168" fill="url(#tsCafeAwning)" stroke="#7F1D1D" strokeWidth="5" />
            {[0, 1, 2, 3, 4].map((idx) => (
              <polygon
                key={idx}
                points={`${idx * 108 + 18},100 ${idx * 108 + 72},100 ${idx * 108 + 78},168 ${idx * 108 + 12},168`}
                fill="#FFFFFF"
                opacity="0.92"
              />
            ))}
            <rect x="130" y="30" width="260" height="54" rx="10" fill="#1E293B" stroke="#FACC15" strokeWidth="4" />
            <text x="260" y="66" fill="#FACC15" fontSize="28" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
              KOPI PAGI
            </text>
          </g>
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g>
          {/* Sidewalk & Asphalt Road */}
          <rect x="0" y="675" width="1920" height="145" fill="#CBD5E1" />
          <rect x="0" y="675" width="1920" height="14" fill="#94A3B8" />
          <rect x="0" y="810" width="1920" height="270" fill="#334155" />
          <rect x="0" y="800" width="1920" height="16" fill="#64748B" />
          {/* Road Lane Markings */}
          {[140, 440, 740, 1040, 1340, 1640].map((rx) => (
            <rect key={rx} x={rx} y="925" width="160" height="18" rx="4" fill="#FACC15" opacity="0.88" />
          ))}

          {/* Passing City Sedan on the Road (freezes in mid-lane!) */}
          <g transform={`translate(${carX}, 785)`}>
            <ellipse cx="145" cy="116" rx="145" ry="16" fill="rgba(0,0,0,0.45)" />
            <rect x="10" y="42" width="270" height="62" rx="16" fill="#DC2626" stroke="#7F1D1D" strokeWidth="4" />
            <path d="M 52 42 L 96 6 L 204 6 L 240 42 Z" fill="#EF4444" stroke="#7F1D1D" strokeWidth="4" />
            <path d="M 98 14 L 198 14 L 222 38 L 72 38 Z" fill="#BAE6FD" opacity="0.8" />
            <circle cx="70" cy="104" r="24" fill="#0F172A" stroke="#CBD5E1" strokeWidth="5" />
            <circle cx="220" cy="104" r="24" fill="#0F172A" stroke="#CBD5E1" strokeWidth="5" />
            <rect x="262" y="56" width="18" height="14" rx="3" fill="#FEF08A" />
          </g>

          {/* Outdoor Cafe Bistro Table */}
          <g transform="translate(1390, 590)">
            <ellipse cx="0" cy="0" rx="76" ry="14" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="4" />
            <rect x="-8" y="12" width="16" height="120" fill="#475569" />
            <ellipse cx="0" cy="134" rx="46" ry="10" fill="#334155" />
          </g>

          {/* SPILLED DODI COFFEE CUP + 4 FLOATING COFFEE DROPLETS IN MID-AIR! */}
          <g transform={`translate(1135, ${475 + dropFall})`}>
            {/* Tilted Takeaway Coffee Cup */}
            <g transform="rotate(118)">
              <polygon points="-20,-34 20,-34 15,28 -15,28" fill="#F8FAFC" stroke="#64748B" strokeWidth="3.5" />
              <rect x="-18" y="-12" width="36" height="22" fill="#92400E" />
              <rect x="-24" y="-42" width="48" height="10" rx="4" fill="#1E293B" />
            </g>
            {/* 4 Suspended Glossy Coffee Droplets */}
            {[
              { x: 46, y: 24, r: 10 },
              { x: 66, y: 54, r: 13 },
              { x: 48, y: 88, r: 9 },
              { x: 74, y: 120, r: 11 },
            ].map((d, i) => (
              <g key={i} transform={`translate(${d.x}, ${d.y})`}>
                <path
                  d={`M 0 ${-d.r * 1.4} Q ${d.r} 0 0 ${d.r} Q ${-d.r} 0 0 ${-d.r * 1.4} Z`}
                  fill="#78350F"
                  stroke="#451A03"
                  strokeWidth="2"
                />
                <circle cx={-d.r * 0.25} cy={0} r={d.r * 0.25} fill="#D97706" opacity="0.85" />
              </g>
            ))}
          </g>
        </g>
      );
    }

    return (
      <g opacity="0.65">
        <rect x="0" y="990" width="1920" height="90" fill="#0F172A" />
        <g transform="translate(80, 620)">
          <rect x="0" y="180" width="130" height="280" rx="14" fill="#78350F" />
          <circle cx="65" cy="140" r="85" fill="#15803D" />
        </g>
      </g>
    );
  }

  // ---------------- 3. MINIMARKET INDO (CASHIER + SNACKS + REGISTER) ----------------
  if (type === 'minimarket_indo') {
    if (layer === 'far') {
      return (
        <g>
          <defs>
            <linearGradient id="tsMiniWall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F8FAFC" />
              <stop offset="100%" stopColor="#E2E8F0" />
            </linearGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#tsMiniWall)" />
          {/* Iconic Indonesian Minimarket Horizontal Stripes */}
          <rect x="0" y="95" width="1920" height="36" fill="#0284C7" />
          <rect x="0" y="131" width="1920" height="22" fill="#EF4444" />
          <rect x="0" y="153" width="1920" height="22" fill="#FACC15" />
          {/* Bright Ceiling LED Panels */}
          {[260, 780, 1300].map((lx) => (
            <rect key={lx} x={lx} y="24" width="320" height="32" rx="8" fill="#FFFFFF" stroke="#BAE6FD" strokeWidth="4" />
          ))}
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g>
          {/* Perspective Tiled Floor */}
          <rect x="0" y="740" width="1920" height="340" fill="#CBD5E1" />
          <rect x="0" y="740" width="1920" height="16" fill="#94A3B8" />
          {[240, 560, 880, 1200, 1520].map((tx) => (
            <line key={tx} x1={tx} y1="756" x2={tx - 110} y2="1080" stroke="#94A3B8" strokeWidth="3" opacity="0.55" />
          ))}

          {/* Colorful Snack Shelves (Left & Center) */}
          <g transform="translate(120, 260)">
            <rect x="0" y="0" width="660" height="480" rx="8" fill="#1E293B" stroke="#475569" strokeWidth="8" />
            {[110, 225, 340, 455].map((sy, rIdx) => (
              <g key={sy}>
                <rect x="14" y={sy} width="632" height="14" fill="#CBD5E1" />
                {[0, 1, 2, 3, 4, 5, 6].map((cIdx) => {
                  const colors = ['#EF4444', '#F59E0B', '#3B82F6', '#22C55E', '#A855F7', '#EC4899', '#06B6D4'];
                  return (
                    <rect
                      key={cIdx}
                      x={30 + cIdx * 86}
                      y={sy - 72}
                      width="64"
                      height="70"
                      rx="8"
                      fill={colors[(rIdx + cIdx) % colors.length]}
                      stroke="#FFFFFF"
                      strokeWidth="2.5"
                    />
                  );
                })}
              </g>
            ))}
          </g>

          {/* Checkout Counter + Cash Register + EDC Machine (npc_kasir Character3D stands behind!) */}
          <g transform="translate(1180, 520)">
            <rect x="0" y="65" width="540" height="165" rx="8" fill="#0284C7" stroke="#0369A1" strokeWidth="6" />
            <rect x="-12" y="45" width="564" height="24" rx="6" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="4" />
            {/* POS Screen + Open Cash Drawer with Green/Red Notes */}
            <rect x="190" y="-42" width="110" height="72" rx="8" fill="#1E293B" stroke="#64748B" strokeWidth="4" />
            <rect x="200" y="-32" width="90" height="50" rx="4" fill="#38BDF8" />
            <rect x="175" y="28" width="140" height="24" rx="4" fill="#475569" />
            <rect x="188" y="34" width="38" height="14" rx="2" fill="#EF4444" />
            <rect x="234" y="34" width="38" height="14" rx="2" fill="#22C55E" />
            {/* EDC Card Reader */}
            <rect x="70" y="8" width="44" height="38" rx="6" fill="#0F172A" stroke="#94A3B8" strokeWidth="3" />
            <rect x="78" y="14" width="28" height="14" rx="2" fill="#4ADE80" />
          </g>
        </g>
      );
    }

    return (
      <g opacity="0.72">
        <rect x="40" y="880" width="220" height="200" rx="12" fill="#DC2626" />
        <rect x="1720" y="860" width="200" height="220" rx="12" fill="#0284C7" />
      </g>
    );
  }

  // ---------------- 4. CCTV EVIDENCE SPLIT (0.0 DETIK VANISH) ----------------
  if (type === 'cctv_evidence_split') {
    const recBlink = frozen ? true : Math.floor(frame / 15) % 2 === 0;

    if (layer === 'far') {
      return (
        <g>
          <defs>
            <linearGradient id="tsCctvBg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#020617" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#tsCctvBg)" />
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g>
          {/* Main Surveillance Monitor Frame */}
          <g transform="translate(260, 145)">
            <rect x="0" y="0" width="1400" height="680" rx="22" fill="#0F172A" stroke="#334155" strokeWidth="14" />
            {/* Split Divider */}
            <line x1="700" y1="70" x2="700" y2="660" stroke="#38BDF8" strokeWidth="5" strokeDasharray="14 10" />

            {/* LEFT PANEL: BEFORE (SHELF FULL) */}
            <g transform="translate(36, 95)">
              <rect x="0" y="0" width="630" height="530" rx="12" fill="#1E293B" stroke="#475569" strokeWidth="4" />
              <rect x="20" y="20" width="250" height="40" rx="8" fill="#16A34A" />
              <text x="145" y="47" fill="#FFFFFF" fontSize="20" fontWeight="900" textAnchor="middle" fontFamily="monospace">
                08:14:02.00 · PENUH
              </text>
              {/* Full Snack Shelf */}
              {[150, 290, 430].map((sy) => (
                <g key={sy}>
                  <rect x="65" y={sy} width="500" height="14" fill="#94A3B8" />
                  {[0, 1, 2, 3, 4].map((i) => (
                    <rect
                      key={i}
                      x={90 + i * 94}
                      y={sy - 68}
                      width="66"
                      height="66"
                      rx="8"
                      fill={['#EF4444', '#FACC15', '#3B82F6', '#22C55E', '#F97316'][i]}
                    />
                  ))}
                </g>
              ))}
            </g>

            {/* RIGHT PANEL: AFTER (0.0 DETIK EMPTY!) */}
            <g transform="translate(734, 95)">
              <rect x="0" y="0" width="630" height="530" rx="12" fill="#1E293B" stroke="#EF4444" strokeWidth="5" />
              <rect x="20" y="20" width="280" height="40" rx="8" fill="#DC2626" />
              <text x="160" y="47" fill="#FFFFFF" fontSize="20" fontWeight="900" textAnchor="middle" fontFamily="monospace">
                08:14:02.00 · RAIB 0.0s!
              </text>
              {/* Empty Shelves + Dashed Missing Outlines */}
              {[150, 290, 430].map((sy) => (
                <g key={sy}>
                  <rect x="65" y={sy} width="500" height="14" fill="#94A3B8" />
                  {[0, 1, 2, 3, 4].map((i) => (
                    <rect
                      key={i}
                      x={90 + i * 94}
                      y={sy - 68}
                      width="66"
                      height="66"
                      rx="8"
                      fill="none"
                      stroke="#F87171"
                      strokeWidth="3"
                      strokeDasharray="6 6"
                    />
                  ))}
                </g>
              ))}
            </g>

            {/* Top CCTV Header Bar */}
            <g transform="translate(36, 22)">
              {recBlink && <circle cx="24" cy="24" r="11" fill="#EF4444" />}
              <text x="48" y="32" fill="#F8FAFC" fontSize="24" fontWeight="900" fontFamily="monospace">
                REC 08:14:02 · CAM-02 LORONG MINIMARKET
              </text>
            </g>
          </g>
        </g>
      );
    }

    return (
      <g opacity="0.4">
        <rect x="0" y="0" width="1920" height="1080" fill="none" stroke="#38BDF8" strokeWidth="24" />
      </g>
    );
  }

  // ---------------- 5. PHYSICS INFOGRAPHIC DARK (FROZEN PHOTONS & AIR) ----------------
  if (type === 'physics_infographic_dark') {
    if (layer === 'far') {
      return (
        <g>
          <defs>
            <linearGradient id="tsPhysBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#020617" />
              <stop offset="50%" stopColor="#0F172A" />
              <stop offset="100%" stopColor="#1E1B4B" />
            </linearGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#tsPhysBg)" />
          {/* Science Grid */}
          {Array.from({ length: 16 }).map((_, i) => (
            <line key={`v${i}`} x1={i * 128} y1="0" x2={i * 128} y2="1080" stroke="#38BDF8" strokeWidth="1.5" opacity="0.14" />
          ))}
          {Array.from({ length: 10 }).map((_, i) => (
            <line key={`h${i}`} x1="0" y1={i * 120} x2="1920" y2={i * 120} stroke="#38BDF8" strokeWidth="1.5" opacity="0.14" />
          ))}
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g>
          {/* Frozen Photon Light Wave Rays */}
          {[220, 480, 760].map((py, idx) => (
            <g key={py} opacity="0.45">
              <path
                d={`M 140 ${py} Q 260 ${py - 40} 380 ${py} T 620 ${py} T 860 ${py}`}
                stroke="#FACC15"
                strokeWidth="4"
                fill="none"
                strokeDasharray="10 8"
              />
              <circle cx={860 + idx * 90} cy={py} r="10" fill="#FEF08A" />
            </g>
          ))}
          {/* Frozen Air Molecules (O2 / N2) */}
          {[
            { x: 1560, y: 240, label: 'O₂' },
            { x: 1710, y: 420, label: 'N₂' },
            { x: 1480, y: 690, label: 'O₂' },
            { x: 320, y: 720, label: 'N₂' },
          ].map((m, idx) => (
            <g key={idx} transform={`translate(${m.x}, ${m.y})`} opacity="0.72">
              <circle cx="-18" cy="0" r="22" fill="#0284C7" stroke="#7DD3FC" strokeWidth="3" />
              <circle cx="18" cy="0" r="22" fill="#0369A1" stroke="#7DD3FC" strokeWidth="3" />
              <text x="0" y="6" fill="#FFFFFF" fontSize="16" fontWeight="900" textAnchor="middle">
                {m.label}
              </text>
            </g>
          ))}
        </g>
      );
    }

    return (
      <g opacity="0.35">
        <circle cx="180" cy="200" r="42" fill="#38BDF8" />
        <circle cx="1760" cy="860" r="56" fill="#38BDF8" />
      </g>
    );
  }

  // ---------------- 6. BATHROOM MIRROR AGING (MIRROR + HOURGLASS STILL POURING!) ----------------
  if (type === 'bathroom_mirror_aging') {
    const sandCycle = (liveFrame * 0.025) % 1;

    if (layer === 'far') {
      return (
        <g>
          <defs>
            <linearGradient id="tsBathWall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#E2E8F0" />
              <stop offset="100%" stopColor="#94A3B8" />
            </linearGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#tsBathWall)" />
          {/* Bathroom Tile Grid */}
          {Array.from({ length: 12 }).map((_, i) => (
            <line key={`tv${i}`} x1={i * 170} y1="0" x2={i * 170} y2="780" stroke="#CBD5E1" strokeWidth="3" />
          ))}
          {Array.from({ length: 7 }).map((_, i) => (
            <line key={`th${i}`} x1="0" y1={i * 125} x2="1920" y2={i * 125} stroke="#CBD5E1" strokeWidth="3" />
          ))}

          {/* Frozen Wall Clock at 08:01 in Background */}
          <g transform="translate(1520, 260)">
            <circle cx="0" cy="0" r="76" fill="#FFFFFF" stroke="#1E293B" strokeWidth="10" />
            <line x1="0" y1="0" x2="-32" y2="18" stroke="#0F172A" strokeWidth="7" strokeLinecap="round" />
            <line x1="0" y1="0" x2="6" y2="-48" stroke="#1E293B" strokeWidth="5" strokeLinecap="round" />
            <line x1="0" y1="0" x2="4" y2="-56" stroke="#DC2626" strokeWidth="2.5" strokeLinecap="round" />
            <rect x="-42" y="84" width="84" height="26" rx="6" fill="#0284C7" />
            <text x="0" y="103" fill="#FFFFFF" fontSize="15" fontWeight="900" textAnchor="middle">
              08:01 BEKU
            </text>
          </g>
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g>
          {/* Large Illuminated Bathroom Mirror */}
          <g transform="translate(650, 140)">
            <rect x="0" y="0" width="620" height="500" rx="22" fill="#BAE6FD" stroke="#334155" strokeWidth="16" />
            <rect x="18" y="18" width="584" height="464" rx="14" fill="#E0F2FE" />
            {/* Mirror Diagonal Glare */}
            <polygon points="45,18 165,18 65,482 18,482" fill="#FFFFFF" opacity="0.45" />

            {/* Reflected Aging Adit Silhouette inside Mirror */}
            <g transform="translate(260, 285)" opacity="0.88">
              {/* Shoulders */}
              <path d="M -95 195 Q -105 95 -45 85 L 45 85 Q 105 95 95 195 Z" fill="#64748B" />
              {/* Face */}
              <ellipse cx="0" cy="18" rx="62" ry="74" fill="#CE9B7D" stroke="#A37054" strokeWidth="3" />
              {/* Hair with prominent silver/white aging streaks */}
              <path d="M -68 -12 C -72 -68 72 -68 68 -12 Q 20 -42 -68 -12 Z" fill="#334155" />
              <path d="M -38 -52 Q -20 -34 -12 -22" stroke="#F8FAFC" strokeWidth="7" strokeLinecap="round" />
              <path d="M 16 -56 Q 26 -36 36 -26" stroke="#E2E8F0" strokeWidth="6" strokeLinecap="round" />
              {/* Under-eye fatigue lines */}
              <path d="M -32 10 Q -20 18 -8 10" stroke="#64748B" strokeWidth="3" fill="none" />
              <path d="M 8 10 Q 20 18 32 10" stroke="#64748B" strokeWidth="3" fill="none" />
              <path d="M -18 50 Q 0 42 18 50" stroke="#7A4535" strokeWidth="4" fill="none" strokeLinecap="round" />
            </g>

            {/* Biological Hourglass inside Mirror (STILL RUNNING even when world frozen!) */}
            <g transform="translate(505, 195)">
              <rect x="-42" y="-76" width="84" height="12" rx="4" fill="#78350F" />
              <rect x="-42" y="64" width="84" height="12" rx="4" fill="#78350F" />
              <polygon points="-34,-64 34,-64 4,0 -4,0" fill="rgba(255,255,255,0.65)" stroke="#94A3B8" strokeWidth="3" />
              <polygon points="-4,0 4,0 34,64 -34,64" fill="rgba(255,255,255,0.65)" stroke="#94A3B8" strokeWidth="3" />
              {/* Falling Golden Sand Stream */}
              <polygon points="-20,-34 20,-34 3,-2 -3,-2" fill="#F59E0B" />
              <line x1="0" y1="0" x2="0" y2="56" stroke="#FACC15" strokeWidth="4" />
              <circle cx="0" cy={12 + sandCycle * 40} r="3.5" fill="#FEF08A" />
              <polygon points="-24,62 24,62 8,36 -8,36" fill="#F59E0B" />
            </g>
          </g>

          {/* Ceramic Bathroom Sink & Counter */}
          <rect x="0" y="750" width="1920" height="330" fill="#E2E8F0" />
          <rect x="0" y="750" width="1920" height="22" fill="#94A3B8" />
          <g transform="translate(800, 690)">
            <ellipse cx="160" cy="60" rx="185" ry="34" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="6" />
            <path d="M 160 40 L 160 4 Q 160 -20 185 -14" stroke="#64748B" strokeWidth="12" fill="none" strokeLinecap="round" />
          </g>
        </g>
      );
    }

    return (
      <g opacity="0.65">
        <rect x="60" y="420" width="18" height="260" rx="9" fill="#94A3B8" />
        <rect x="44" y="470" width="52" height="160" rx="8" fill="#0284C7" />
      </g>
    );
  }

  // ---------------- 7. LIBRARY GENIUS MODE (BOOKS + CHALKBOARD FORMULAS) ----------------
  if (type === 'library_genius_mode') {
    if (layer === 'far') {
      return (
        <g>
          <defs>
            <linearGradient id="tsLibWall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1E293B" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#tsLibWall)" />
          {/* Tall Wooden Bookshelves */}
          {[80, 1460].map((bx) => (
            <g key={bx} transform={`translate(${bx}, 110)`}>
              <rect x="0" y="0" width="380" height="660" rx="8" fill="#451A03" stroke="#292524" strokeWidth="8" />
              {[130, 260, 390, 520].map((sy, rIdx) => (
                <g key={sy}>
                  <rect x="12" y={sy} width="356" height="14" fill="#78350F" />
                  {Array.from({ length: 12 }).map((_, cIdx) => (
                    <rect
                      key={cIdx}
                      x={20 + cIdx * 28}
                      y={sy - 88}
                      width="22"
                      height="86"
                      rx="3"
                      fill={['#B91C1C', '#1D4ED8', '#15803D', '#D97706', '#7C3AED'][(rIdx + cIdx) % 5]}
                    />
                  ))}
                </g>
              ))}
            </g>
          ))}
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g>
          {/* Large Dark Chalkboard Packed with Formulas & Languages */}
          <g transform="translate(500, 165)">
            <rect x="0" y="0" width="920" height="410" rx="12" fill="#064E3B" stroke="#78350F" strokeWidth="14" />
            <text x="54" y="88" fill="#F8FAFC" fontSize="34" fontWeight="900" fontFamily="monospace" opacity="0.9">
              E = mc²   |   Δt → 0   |   ∫ f(x)dx
            </text>
            <text x="54" y="160" fill="#FEF08A" fontSize="28" fontWeight="800" fontFamily="sans-serif" opacity="0.88">
              日本語 · 한국어 · DEUTSCH · CODING
            </text>
            <path d="M 60 225 Q 190 190 320 235 T 580 225" stroke="#BAE6FD" strokeWidth="4" fill="none" opacity="0.7" />
            <text x="54" y="305" fill="#CBD5E1" fontSize="24" fontWeight="700" fontFamily="monospace" opacity="0.78">
              SKILL MASTERY: 100% (30 HARI NON-STOP)
            </text>
          </g>

          {/* Study Desk + Stacked Books */}
          <rect x="0" y="750" width="1920" height="330" fill="#78350F" />
          <rect x="0" y="750" width="1920" height="22" fill="#451A03" />
          <g transform="translate(460, 620)">
            <rect x="0" y="80" width="980" height="28" rx="6" fill="#92400E" stroke="#451A03" strokeWidth="4" />
            {/* Left Book Stack */}
            <rect x="40" y="42" width="130" height="36" rx="4" fill="#B91C1C" stroke="#7F1D1D" strokeWidth="3" />
            <rect x="48" y="8" width="122" height="34" rx="4" fill="#1D4ED8" stroke="#1E3A8A" strokeWidth="3" />
            <rect x="56" y="-24" width="110" height="32" rx="4" fill="#15803D" stroke="#052E16" strokeWidth="3" />
            {/* Right Book Stack */}
            <rect x="780" y="44" width="134" height="34" rx="4" fill="#D97706" stroke="#78350F" strokeWidth="3" />
            <rect x="788" y="10" width="118" height="34" rx="4" fill="#7C3AED" stroke="#4C1D95" strokeWidth="3" />
          </g>
        </g>
      );
    }

    return (
      <g opacity="0.68">
        <rect x="0" y="0" width="76" height="1080" fill="#451A03" />
        <rect x="1844" y="0" width="76" height="1080" fill="#451A03" />
      </g>
    );
  }

  // ---------------- 8. OUTRO BRAND STAGE (GIANT TRANSLUCENT CLOCK + @ANDAIKANMISALNYA) ----------------
  if (type === 'outro_brand_stage') {
    const ringSpin = (frame * 0.45) % 360;

    if (layer === 'far') {
      return (
        <g>
          <defs>
            <radialGradient id="tsOutroBg" cx="50%" cy="42%" r="65%">
              <stop offset="0%" stopColor="#1E3A8A" />
              <stop offset="55%" stopColor="#0F172A" />
              <stop offset="100%" stopColor="#020617" />
            </radialGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#tsOutroBg)" />
          <polygon points="360,0 720,0 1120,1080 680,1080" fill="#38BDF8" opacity="0.08" />
          <polygon points="1220,0 1560,0 1240,1080 820,1080" fill="#FACC15" opacity="0.06" />
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g>
          {/* Giant Translucent Luminous Clock Behind Adit */}
          <g transform="translate(960, 460)">
            <circle cx="0" cy="0" r="320" fill="rgba(56, 189, 248, 0.06)" stroke="rgba(56, 189, 248, 0.42)" strokeWidth="6" />
            <circle
              cx="0"
              cy="0"
              r="280"
              fill="none"
              stroke="rgba(250, 204, 21, 0.35)"
              strokeWidth="4"
              strokeDasharray="18 14"
              transform={`rotate(${ringSpin})`}
            />
            {Array.from({ length: 12 }).map((_, i) => {
              const deg = i * 30;
              return (
                <line
                  key={deg}
                  x1={Math.sin((deg * Math.PI) / 180) * 245}
                  y1={-Math.cos((deg * Math.PI) / 180) * 245}
                  x2={Math.sin((deg * Math.PI) / 180) * 290}
                  y2={-Math.cos((deg * Math.PI) / 180) * 290}
                  stroke="#38BDF8"
                  strokeWidth="6"
                  opacity="0.55"
                  strokeLinecap="round"
                />
              );
            })}
            <line x1="0" y1="0" x2="0" y2="-165" stroke="#F8FAFC" strokeWidth="8" opacity="0.45" strokeLinecap="round" />
            <line x1="0" y1="0" x2="120" y2="75" stroke="#FACC15" strokeWidth="6" opacity="0.55" strokeLinecap="round" />
            <circle cx="0" cy="0" r="14" fill="#38BDF8" opacity="0.65" />
          </g>

          {/* Studio Stage Floor + Brand Text */}
          <rect x="0" y="810" width="1920" height="270" fill="#020617" opacity="0.88" />
          <line x1="0" y1="810" x2="1920" y2="810" stroke="#38BDF8" strokeWidth="4" opacity="0.45" />
          <text
            x="960"
            y="895"
            fill="#38BDF8"
            fontSize="30"
            fontWeight="900"
            letterSpacing="6"
            textAnchor="middle"
            opacity="0.45"
            fontFamily="sans-serif"
          >
            @ANDAIKANMISALNYA
          </text>
        </g>
      );
    }

    return (
      <g opacity="0.32">
        <circle cx="190" cy="180" r="64" fill="#38BDF8" />
        <circle cx="1740" cy="880" r="78" fill="#FACC15" />
      </g>
    );
  }

  return null;
};
