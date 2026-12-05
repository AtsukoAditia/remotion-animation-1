import React from 'react';
import { Easing, interpolate } from 'remotion';
import { GHIBLI_CEL_SHADOW, GHIBLI_INK } from './GhibliPrimitives';
import { SaljuLayerProps } from './SaljuChapters1to2';

/**
 * S07: Gagal Panen & Pangan (NO_CHARACTER — 11.0s)
 * Java/Bali frozen rice terraces + white volcano mist, smooth mist-wipe into empty minimarket rice bins & soaring price board.
 */
const renderS07GagalPanen = ({ layer, frame, fps, uid }: SaljuLayerProps) => {
  const tSec = frame / fps;
  // Smooth mist-wipe across 4.0s .. 5.6s (zero plain split-screen!)
  const marketMix = interpolate(tSec, [4.1, 5.5], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.inOut(Easing.ease),
  });
  const mistVeil = Math.sin(marketMix * Math.PI) * 0.92;
  const priceJitter = Math.sin(frame * 0.25) * 3;

  if (layer === 'far') {
    return (
      <g>
        <linearGradient id={`${uid}_sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#94A3B8" />
          <stop offset="55%" stopColor="#E0F2FE" />
          <stop offset="100%" stopColor="#F8FAFC" />
        </linearGradient>
        <rect width="1080" height="1920" fill={`url(#${uid}_sky)`} />
        {/* White frost-capped Javanese/Balinese volcano silhouette */}
        <g opacity={1 - marketMix * 0.85}>
          <polygon points="120,860 540,420 960,860" fill="#94A3B8" />
          <polygon points="390,570 540,420 690,570 610,595 540,555 470,595" fill="#FFFFFF" />
        </g>
        {/* Cool indoor minimarket wall fading in with mist */}
        <rect width="1080" height="1920" fill="#E2E8F0" opacity={marketMix * 0.9} />
      </g>
    );
  }

  if (layer === 'mid') {
    return (
      <g>
        {/* Phase A: Frozen Rice Terraces & Frosted Paddy Stalks */}
        <g opacity={1 - marketMix}>
          <path d="M 0 880 Q 320 820 680 870 T 1080 860 L 1080 1920 L 0 1920 Z" fill="#CBD5E1" />
          <path d="M 0 1010 Q 420 965 780 1015 T 1080 1005 L 1080 1920 L 0 1920 Z" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="4" />
          <path d="M 0 1160 Q 380 1115 740 1165 T 1080 1150 L 1080 1920 L 0 1920 Z" fill="#F1F5F9" stroke="#94A3B8" strokeWidth="4" />
          <path d="M 0 1320 Q 480 1280 1080 1320 L 1080 1920 L 0 1920 Z" fill="#FFFFFF" />
          {/* Rigid collapsed frozen paddy clusters */}
          {[180, 360, 560, 740, 910].map((px, idx) => (
            <g key={idx} transform={`translate(${px}, ${1060 + (idx % 2) * 140}) rotate(${32 + (idx % 3) * 8})`}>
              <path d="M 0 0 L -8 -75 M 10 0 L 14 -68 M -10 0 L -22 -60" stroke="#64748B" strokeWidth="5" strokeLinecap="round" />
              <ellipse cx="-6" cy="-75" rx="16" ry="8" fill="#E0F2FE" />
            </g>
          ))}
        </g>

        {/* Phase B: Empty Minimarket Shelves & Soaring Rice Price Board */}
        <g opacity={marketMix}>
          {/* Empty wooden market shelves */}
          <rect x="70" y="540" width="940" height="820" rx="18" fill="#FFFBEB" stroke={GHIBLI_INK} strokeWidth="5" />
          {[730, 940, 1150].map((sy, rIdx) => (
            <g key={rIdx}>
              <rect x="105" y={sy} width="870" height="26" rx="4" fill="#92400E" stroke={GHIBLI_INK} strokeWidth="3.5" />
              {rIdx === 2 && (
                <>
                  {/* Empty crumpled rice sacks */}
                  <ellipse cx="310" cy={sy - 14} rx="92" ry="22" fill="#D6D3D1" stroke="#78716C" strokeWidth="3" />
                  <ellipse cx="740" cy={sy - 14} rx="88" ry="20" fill="#E7E5E4" stroke="#78716C" strokeWidth="3" />
                </>
              )}
            </g>
          ))}
          {/* Giant Red "HABIS!" & Soaring Price Tag */}
          <g transform={`translate(540, ${410 + priceJitter})`}>
            <rect x="-310" y="-88" width="620" height="176" rx="22" fill="#991B1B" stroke="#FEF08A" strokeWidth="5" />
            <text x="0" y="-22" fill="#FEF08A" fontSize="30" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
              STOK BERAS &amp; PANGAN
            </text>
            <text x="0" y="42" fill="#FFFFFF" fontSize="54" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
              KOSONG! HARGA 10x
            </text>
          </g>
        </g>

        {/* Swirling Ghibli Snow-Mist Wipe Band across transition */}
        {mistVeil > 0.04 && (
          <g opacity={mistVeil}>
            <ellipse cx={interpolate(marketMix, [0, 1], [-180, 1280])} cy="940" rx="680" ry="740" fill="#F0F9FF" />
            <ellipse cx={interpolate(marketMix, [0, 1], [100, 1100])} cy="640" rx="540" ry="420" fill="#FFFFFF" opacity="0.88" />
          </g>
        )}
      </g>
    );
  }

  return (
    <g>
      {/* Frosted red chili plant branch in bottom-left foreground */}
      <g transform="translate(150, 1460)">
        <path d="M -80 280 Q 10 120 75 -40" stroke="#166534" strokeWidth="14" fill="none" strokeLinecap="round" />
        <ellipse cx="35" cy="60" rx="46" ry="18" transform="rotate(-24 35 60)" fill="#22C55E" stroke="#E0F2FE" strokeWidth="3" />
        <path d="M 65 -10 Q 95 45 74 92 Q 52 55 65 -10 Z" fill="#DC2626" stroke="#E0F2FE" strokeWidth="3" />
        <path d="M -10 110 Q 18 165 -2 205 Q -24 170 -10 110 Z" fill="#EF4444" stroke="#E0F2FE" strokeWidth="3" />
      </g>
    </g>
  );
};

/**
 * S08: Pipa Air Pecah (WITH_CHARACTER — 11.0s)
 * Frosted Indonesian ceramic kitchen + sink faucet dripping last drop turning to icicle + cutaway wall bursting PVC pipe!
 */
const renderS08PipaAirPecah = ({ layer, frame, fps, uid }: SaljuLayerProps) => {
  const tSec = frame / fps;
  const dropProgress = interpolate(tSec, [0.8, 3.2], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const icicleGrow = interpolate(tSec, [2.6, 5.2], [0.1, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const burstProgress = interpolate(tSec, [6.2, 6.7], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  if (layer === 'far') {
    return (
      <g>
        <rect width="1080" height="1920" fill="#E0F2FE" />
        {/* Frosty Indonesian ceramic kitchen tile grid */}
        <g stroke="#BAE6FD" strokeWidth="3" opacity="0.65">
          {[0, 1, 2, 3, 4, 5, 6].map((gx) => (
            <line key={`vx_${gx}`} x1={gx * 180} y1="0" x2={gx * 180} y2="1280" />
          ))}
          {[0, 1, 2, 3, 4, 5, 6, 7].map((gy) => (
            <line key={`hz_${gy}`} x1="0" y1={gy * 180} x2="1080" y2={gy * 180} />
          ))}
        </g>
        <rect width="1080" height="1920" fill="#0F172A" opacity="0.22" />
      </g>
    );
  }

  if (layer === 'mid') {
    return (
      <g>
        {/* Kitchen tiled counter & sink */}
        <rect x="0" y="960" width="1080" height="960" fill="#CBD5E1" stroke={GHIBLI_INK} strokeWidth="4" />
        <rect x="520" y="910" width="490" height="68" rx="10" fill="#F8FAFC" stroke={GHIBLI_INK} strokeWidth="4" />

        {/* Kitchen Faucet on right counter (Adit stands left x=460 facing right) */}
        <g transform="translate(860, 810)">
          <path d="M 35 100 L 35 10 Q 35 -42 -20 -42 Q -60 -42 -60 0" stroke="#94A3B8" strokeWidth="22" strokeLinecap="round" fill="none" />
          <path d="M 35 100 L 35 10 Q 35 -42 -20 -42 Q -60 -42 -60 0" stroke="#E2E8F0" strokeWidth="8" strokeLinecap="round" fill="none" />
          {/* Red shutoff wheel */}
          <rect x="6" y="42" width="54" height="14" rx="5" fill="#DC2626" stroke={GHIBLI_INK} strokeWidth="2.5" />
          {/* Single water drop then freezing sharp icicle */}
          {dropProgress < 0.9 && (
            <circle cx="-60" cy={18 + dropProgress * 44} r="9" fill="#38BDF8" opacity={1 - dropProgress * 0.4} />
          )}
          <polygon
            points={`-70,2 -50,2 -60,${12 + 54 * icicleGrow}`}
            fill="#E0F2FE"
            stroke="#38BDF8"
            strokeWidth="2"
          />
        </g>

        {/* Ghibli Cutaway Cross-Section Under Wall Showing Bursted Shallow PVC Pipe! */}
        <g transform="translate(765, 1185)">
          <rect x="-250" y="-120" width="500" height="230" rx="22" fill="#1E293B" stroke="#38BDF8" strokeWidth="5" />
          <text x="0" y="-82" fill="#7DD3FC" fontSize="19" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
            POTONGAN DINDING · PIPA DANGKAL
          </text>
          {/* Shallow PVC Pipe with expanding ice block & crack */}
          <rect x="-210" y="-26" width="420" height="58" rx="8" fill="#0284C7" stroke="#E0F2FE" strokeWidth="3.5" />
          <rect x="-150" y="-14" width="300" height="34" rx="6" fill="#BAE6FD" />
          {/* Rupture burst spikes after 6.2s */}
          {burstProgress > 0 && (
            <g transform={`scale(${0.6 + 0.4 * burstProgress})`}>
              <polygon
                points="-35,-45 0,-12 32,-48 18,-4 52,18 12,18 28,55 -8,18 -46,42 -22,6"
                fill="#EF4444"
                stroke="#FEF08A"
                strokeWidth="3"
              />
              <text x="0" y="84" fill="#FCA5A5" fontSize="24" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
                ES MEMUAI → PIPA PECAH!
              </text>
            </g>
          )}
        </g>
      </g>
    );
  }

  return (
    <g>
      {/* Empty plastic bucket & warm flashlight cone */}
      <g transform="translate(185, 1465)">
        <polygon points="-85,-75 85,-75 65,75 -65,75" fill="#EA580C" stroke={GHIBLI_INK} strokeWidth="4" />
        <ellipse cx="0" cy="-75" rx="85" ry="18" fill="#9A3412" stroke={GHIBLI_INK} strokeWidth="3.5" />
      </g>
      <polygon points="0,350 780,720 780,1040 0,680" fill="#FEF08A" opacity="0.14" />
    </g>
  );
};

/**
 * S09: Puncak Ekstrem -12°C Asap (NO_CHARACTER — 10.0s)
 * Dim sealed Indonesian room, glowing orange clay stove melting pot of snow, stuffed towel vent, rising CO smoke.
 */
const renderS09Minus12Asap = ({ layer, frame, uid }: SaljuLayerProps) => {
  const emberGlow = 0.72 + 0.28 * Math.sin(frame * 0.34);

  if (layer === 'far') {
    return (
      <g>
        <rect width="1080" height="1920" fill="#0F172A" />
        {/* Freezing dense blue night outside sealed crack */}
        <rect x="650" y="290" width="320" height="440" fill="#1E3A8A" opacity="0.72" />
        <path d="M 650 560 L 760 490 L 890 555 L 970 500 L 970 730 L 650 730 Z" fill="#020617" />
      </g>
    );
  }

  if (layer === 'mid') {
    return (
      <g>
        {/* Dim enclosed plaster walls */}
        <path
          d="M 0 0 L 1080 0 L 1080 1920 L 0 1920 Z M 650 290 L 970 290 L 970 730 L 650 730 Z"
          fillRule="evenodd"
          fill="#1E293B"
        />
        <rect x="0" y="1280" width="1080" height="640" fill="#334155" />

        {/* Stuffed Towels & Newspaper sealing window vent */}
        <g transform="translate(810, 510)">
          <rect x="-165" y="-225" width="330" height="450" fill="none" stroke="#475569" strokeWidth="14" />
          <path d="M -160 170 Q -80 140 0 175 Q 80 145 160 175 L 160 220 L -160 220 Z" fill="#94A3B8" stroke={GHIBLI_INK} strokeWidth="3.5" />
          <path d="M -160 -190 Q -40 -160 80 -185 L 160 -170 L 160 -220 L -160 -220 Z" fill="#E2E8F0" stroke={GHIBLI_INK} strokeWidth="3" />
        </g>

        {/* Pile of folded blankets on floor left */}
        <g transform="translate(220, 1280)">
          <ellipse cx="0" cy="40" rx="175" ry="45" fill="#0F172A" opacity="0.45" />
          <rect x="-140" y="-42" width="280" height="68" rx="22" fill="#475569" stroke={GHIBLI_INK} strokeWidth="3.5" />
          <rect x="-125" y="-88" width="250" height="58" rx="20" fill="#991B1B" stroke={GHIBLI_INK} strokeWidth="3.5" />
        </g>

        {/* Makeshift Clay Charcoal Stove (Anglo) + Snow-Melting Pot */}
        <g transform="translate(560, 1200)">
          <ellipse cx="0" cy="10" rx="340" ry="260" fill="#F97316" opacity={0.28 * emberGlow} />
          <ellipse cx="0" cy="135" rx="165" ry="28" fill={GHIBLI_CEL_SHADOW} />
          {/* Terracotta Anglo body */}
          <polygon points="-105,-25 105,-25 82,120 -82,120" fill="#7C2D12" stroke={GHIBLI_INK} strokeWidth="5" />
          {/* Glowing charcoal vent opening */}
          <rect x="-42" y="34" width="84" height="46" rx="12" fill="#EA580C" />
          <ellipse cx="0" cy="56" rx="32" ry="14" fill="#FEF08A" opacity={emberGlow} />
          {/* Glowing coals under pot */}
          <ellipse cx="0" cy="-26" rx="88" ry="18" fill="#F97316" opacity={emberGlow} />
          {/* Metal pot melting snow */}
          <rect x="-82" y="-122" width="164" height="92" rx="12" fill="#94A3B8" stroke={GHIBLI_INK} strokeWidth="4.5" />
          <path d="M -78 -122 Q 0 -158 78 -122 Z" fill="#E0F2FE" />
          <rect x="82" y="-92" width="38" height="16" rx="6" fill="#334155" />
        </g>
      </g>
    );
  }

  return (
    <g>
      {/* Frosted indoor vent frame corners */}
      <rect x="0" y="0" width="1080" height="1920" fill="none" stroke="#020617" strokeWidth="36" opacity="0.45" />
    </g>
  );
};

/**
 * S10: Plot Twist Banjir Bandang (NO_CHARACTER — 9.0s)
 * Equatorial golden sun splits storm clouds -> rapid snowmelt turns into raging brown flash flood overflowing city bridge!
 */
const renderS10BanjirBandang = ({ layer, frame, fps, uid }: SaljuLayerProps) => {
  const tSec = frame / fps;
  const floodSurge = interpolate(tSec, [2.2, 6.5], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const rayPulse = 0.72 + 0.28 * Math.sin(frame * 0.12);
  const waterWave = Math.sin(frame * 0.28) * 18;

  if (layer === 'far') {
    return (
      <g>
        <linearGradient id={`${uid}_sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0284C7" />
          <stop offset="48%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#FEF3C7" />
        </linearGradient>
        <rect width="1080" height="1920" fill={`url(#${uid}_sky)`} />
        {/* Blazing Equatorial Sun & God Rays */}
        <circle cx="540" cy="360" r={115 + floodSurge * 35} fill="#FEF08A" />
        <g opacity={rayPulse}>
          <polygon points="360,0 720,0 1040,1500 40,1500" fill="#FEF08A" opacity="0.28" />
          <polygon points="480,0 600,0 820,1500 260,1500" fill="#FFFFFF" opacity="0.24" />
        </g>
      </g>
    );
  }

  if (layer === 'mid') {
    const waterY = 1220 - floodSurge * 210;
    return (
      <g>
        {/* Distant hills & city roofs dripping massive torrents of snowmelt */}
        <path d="M 0 820 L 290 660 L 610 790 L 890 680 L 1080 810 L 1080 1200 L 0 1200 Z" fill="#92400E" opacity="0.55" />
        <rect x="65" y="830" width="240" height="180" fill="#FDE68A" stroke={GHIBLI_INK} strokeWidth="3.5" />
        <polygon points="40,835 185,745 330,835" fill="#B45309" />
        {/* Remaining melting snow streak */}
        <path d="M 65 820 Q 185 745 305 820" stroke="#FFFFFF" strokeWidth="14" strokeDasharray="36 22" fill="none" opacity={1 - floodSurge * 0.6} />

        {/* City River Bridge Being Overrun */}
        <g transform="translate(0, 960)">
          <rect x="0" y="0" width="1080" height="46" fill="#64748B" stroke={GHIBLI_INK} strokeWidth="4" />
          {[80, 260, 440, 620, 800, 980].map((px) => (
            <rect key={px} x={px} y="-55" width="22" height="55" fill="#475569" stroke={GHIBLI_INK} strokeWidth="2.5" />
          ))}
          <rect x="0" y="-65" width="1080" height="16" fill="#94A3B8" stroke={GHIBLI_INK} strokeWidth="3" />
        </g>

        {/* Raging Muddy Brown Flash Flood Surge */}
        <path
          d={`M -40 ${waterY + waterWave} Q 270 ${waterY - 38} 540 ${waterY + 18 + waterWave} T 1120 ${waterY - 12} L 1120 1920 L -40 1920 Z`}
          fill="#92400E"
          stroke="#FDE68A"
          strokeWidth="6"
          opacity="0.94"
        />
        {/* Churning foam & drifting ice chunks */}
        {[0, 1, 2, 3, 4].map((idx) => {
          const cx = ((frame * (16 + idx * 3) + idx * 240) % 1280) - 100;
          const cy = waterY + 95 + idx * 85 + Math.sin(frame * 0.14 + idx) * 18;
          return (
            <g key={idx} transform={`translate(${cx}, ${cy})`}>
              <ellipse cx="0" cy="0" rx="68" ry="16" fill="#FEF3C7" opacity="0.45" />
              <polygon points="-24,-10 22,-14 30,8 -16,12" fill="#E0F2FE" stroke="#FFFFFF" strokeWidth="2.5" />
            </g>
          );
        })}
      </g>
    );
  }

  return <g />;
};

/**
 * S11: Outro CTA Survival (WITH_CHARACTER — 10.0s)
 * Warm golden hour Ghibli balcony with towering cumulus clouds, survival backpack/jacket/gallon/canned food, wet leaves.
 */
const renderS11OutroCta = ({ layer, frame, uid }: SaljuLayerProps) => {
  const leafSway = Math.sin(frame * 0.08) * 9;

  if (layer === 'far') {
    return (
      <g>
        <linearGradient id={`${uid}_sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1D6FA5" />
          <stop offset="48%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#FEF3C7" />
        </linearGradient>
        <rect width="1080" height="1920" fill={`url(#${uid}_sky)`} />
        <circle cx="820" cy="480" r="120" fill="#FEF08A" opacity="0.86" />
        {/* Towering Ghibli golden cumulus clouds */}
        <g transform={`translate(${((frame * 0.25) % 1200) - 120}, 390)`}>
          <circle cx="0" cy="60" r="125" fill="#FFFBEB" />
          <circle cx="110" cy="-15" r="145" fill="#FFFBEB" />
          <circle cx="240" cy="55" r="115" fill="#FDE68A" />
        </g>
        {/* Warm post-storm sunset skyline silhouette */}
        <path d="M 0 1120 L 220 1040 L 520 1095 L 860 1020 L 1080 1085 L 1080 1500 L 0 1500 Z" fill="#9A3412" opacity="0.38" />
      </g>
    );
  }

  if (layer === 'mid') {
    return (
      <g>
        {/* Second-floor warm wooden balcony & iron railing */}
        <rect x="0" y="1320" width="1080" height="600" fill="#B45309" stroke={GHIBLI_INK} strokeWidth="5" />
        <rect x="0" y="1145" width="1080" height="22" fill="#1E293B" />
        {[90, 270, 450, 630, 810, 990].map((px) => (
          <rect key={px} x={px} y="1167" width="18" height="155" fill="#334155" />
        ))}

        {/* Wooden Preparedness Side Table on Right (with Gallon, Jacket, Backpack, Canned Food) */}
        <g transform="translate(860, 1265)">
          <rect x="-175" y="0" width="350" height="26" rx="8" fill="#78350F" stroke={GHIBLI_INK} strokeWidth="4" />
          {/* Blue Drinking Water Gallon */}
          <rect x="-145" y="-128" width="88" height="128" rx="16" fill="#38BDF8" stroke="#0369A1" strokeWidth="4" />
          <rect x="-114" y="-148" width="26" height="22" rx="4" fill="#0284C7" />
          <ellipse cx="-101" cy="-64" rx="34" ry="44" fill="#BAE6FD" opacity="0.45" />
          {/* Folded Thick Winter Jacket + Canned Food */}
          <rect x="-35" y="-56" width="128" height="56" rx="14" fill="#DC2626" stroke={GHIBLI_INK} strokeWidth="3.5" />
          <rect x="-25" y="-98" width="44" height="42" rx="4" fill="#E2E8F0" stroke="#475569" strokeWidth="3" />
          <rect x="-25" y="-84" width="44" height="16" fill="#F59E0B" />
          <rect x="35" y="-98" width="44" height="42" rx="4" fill="#CBD5E1" stroke="#475569" strokeWidth="3" />
        </g>
      </g>
    );
  }

  return (
    <g>
      {/* Wet green leaves swaying gently in golden evening breeze */}
      <g transform={`translate(-15, 110) rotate(${leafSway * 0.45})`}>
        <ellipse cx="85" cy="65" rx="105" ry="38" fill="#15803D" opacity="0.82" />
        <ellipse cx="135" cy="115" rx="85" ry="30" fill="#4ADE80" opacity="0.68" />
        <circle cx="95" cy="58" r="5" fill="#E0F2FE" />
      </g>
      <g transform={`translate(1095, 130) rotate(${-leafSway * 0.4})`}>
        <ellipse cx="-85" cy="70" rx="105" ry="38" fill="#15803D" opacity="0.82" />
        <ellipse cx="-135" cy="120" rx="85" ry="30" fill="#4ADE80" opacity="0.68" />
      </g>
    </g>
  );
};

export const renderSaljuChapter3to4 = (
  sceneId: string,
  props: SaljuLayerProps
): React.ReactNode | null => {
  switch (sceneId) {
    case 's07_gagal_panen_pangan':
      return renderS07GagalPanen(props);
    case 's08_pipa_air_pecah':
      return renderS08PipaAirPecah(props);
    case 's09_minus_12_asap':
      return renderS09Minus12Asap(props);
    case 's10_plot_twist_banjir_bandang':
      return renderS10BanjirBandang(props);
    case 's11_outro_cta_survival':
      return renderS11OutroCta(props);
    default:
      return null;
  }
};
