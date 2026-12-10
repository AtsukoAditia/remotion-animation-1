import React from 'react';
import { interpolate } from 'remotion';
import {
  GHIBLI_CEL_SHADOW,
  GHIBLI_INK,
  GhibliCumulus,
  GhibliPaperDefs,
  GhibliTimeOfDay,
} from './GhibliPrimitives';
import {
  CustomNpcRole,
  GerobakBakso25D,
  WarungRT25D,
} from './BerhentiinWaktuPropsAndNpcs';
import { GhibliWargaPerson } from './WargaCrowd';

export interface BerhentiinBgProps {
  sceneId: string;
  layer: 'far' | 'mid' | 'fore';
  frame: number;
  fps: number;
  durationInFrames: number;
}

const SKY_PALETTES: Record<
  string,
  { top: string; mid: string; low: string; sun: string; tone: GhibliTimeOfDay; night?: boolean }
> = {
  S1: { top: '#4C1D95', mid: '#EA580C', low: '#FDE68A', sun: '#FEF08A', tone: 'sunset' },
  S2: { top: '#0EA5E9', mid: '#7DD3FC', low: '#FEF9C3', sun: '#FEF08A', tone: 'day' },
  S3: { top: '#1D6FA5', mid: '#38BDF8', low: '#E0F2FE', sun: '#FFFBEB', tone: 'day' },
  S4: { top: '#0284C7', mid: '#FBBF24', low: '#FEF3C7', sun: '#FDE047', tone: 'day' },
  S5: { top: '#1E1B4B', mid: '#5B21B6', low: '#F472B6', sun: '#FACC15', tone: 'night', night: true },
  S6: { top: '#0284C7', mid: '#38BDF8', low: '#FEF3C7', sun: '#FEF08A', tone: 'day' },
  S7: { top: '#7C2D12', mid: '#F97316', low: '#FDE68A', sun: '#FBBF24', tone: 'sunset' },
  S8: { top: '#581C87', mid: '#EA580C', low: '#FED7AA', sun: '#F59E0B', tone: 'sunset' },
  S9: { top: '#0F172A', mid: '#1E3A8A', low: '#334155', sun: '#93C5FD', tone: 'night', night: true },
  S10: { top: '#090D16', mid: '#1E293B', low: '#334155', sun: '#FACC15', tone: 'night', night: true },
  S11: { top: '#050811', mid: '#0F172A', low: '#1E3A8A', sun: '#FEF9C3', tone: 'night', night: true },
  S12: { top: '#0F172A', mid: '#1D4ED8', low: '#60A5FA', sun: '#DBEAFE', tone: 'night', night: true },
  S13: { top: '#090D16', mid: '#1E293B', low: '#334155', sun: '#FEF9C3', tone: 'night', night: true },
  S14: { top: '#6D28D9', mid: '#F472B6', low: '#FDE68A', sun: '#FEF08A', tone: 'sunset' },
};

/** Perspective 2.5D Indonesian village houses silhouette band */
const KampungHousesBand25D: React.FC<{ night?: boolean }> = ({ night = false }) => {
  const wall = night ? '#1E293B' : '#FEF3C7';
  const sideWall = night ? '#0F172A' : '#E2D4B0';
  const roof = night ? '#334155' : '#991B1B';
  const windowLit = night ? '#FACC15' : '#7DD3FC';

  return (
    <g>
      {/* Left House 2.5D */}
      <g transform="translate(20, 910)">
        <rect x="0" y="60" width="160" height="190" fill={wall} stroke={GHIBLI_INK} strokeWidth="3.5" />
        <polygon points="160,60 215,82 215,250 160,250" fill={sideWall} stroke={GHIBLI_INK} strokeWidth="3.5" />
        <polygon points="-14,64 176,64 148,14 14,14" fill={roof} stroke={GHIBLI_INK} strokeWidth="3.5" />
        <polygon points="176,64 226,84 196,34 148,14" fill="#7F1D1D" stroke={GHIBLI_INK} strokeWidth="3.5" />
        <rect x="35" y="100" width="52" height="58" rx="4" fill={windowLit} stroke={GHIBLI_INK} strokeWidth="3" />
      </g>
      {/* Right House 2.5D */}
      <g transform="translate(760, 880)">
        <polygon points="0,80 55,58 55,260 0,260" fill={sideWall} stroke={GHIBLI_INK} strokeWidth="3.5" />
        <rect x="55" y="58" width="190" height="202" fill={wall} stroke={GHIBLI_INK} strokeWidth="3.5" />
        <polygon points="40,62 260,62 225,8 75,8" fill={roof} stroke={GHIBLI_INK} strokeWidth="3.5" />
        <rect x="92" y="102" width="55" height="62" rx="4" fill={windowLit} stroke={GHIBLI_INK} strokeWidth="3" />
        <rect x="165" y="102" width="50" height="120" rx="4" fill="#78350F" stroke={GHIBLI_INK} strokeWidth="3" />
      </g>
    </g>
  );
};

export const BerhentiinWaktuGhibliLayer: React.FC<BerhentiinBgProps> = ({
  sceneId,
  layer,
  frame,
  fps,
  durationInFrames,
}) => {
  const pal = SKY_PALETTES[sceneId] ?? SKY_PALETTES.S1;
  const prog = Math.min(1, frame / Math.max(1, durationInFrames));
  const isFreeze = sceneId === 'S3' || sceneId === 'S11';
  const cloudShift = isFreeze ? 0 : (frame / fps) * 18;
  const uid = `bw_${sceneId}`;

  if (layer === 'far') {
    return (
      <g filter={`url(#${uid}_paper)`}>
        <GhibliPaperDefs uid={uid} />
        <defs>
          <linearGradient id={`sky_${sceneId}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={pal.top} />
            <stop offset="55%" stopColor={pal.mid} />
            <stop offset="100%" stopColor={pal.low} />
          </linearGradient>
        </defs>
        <rect x="-120" y="-120" width="1320" height="2160" fill={`url(#sky_${sceneId})`} />

        {/* Celestial Sun / Moon */}
        <circle
          cx={pal.night ? 840 : 780}
          cy={380}
          r={pal.night ? 68 : 112}
          fill={pal.sun}
          opacity={pal.night ? 0.88 : 0.94}
        />
        <circle
          cx={pal.night ? 840 : 780}
          cy={380}
          r={pal.night ? 128 : 210}
          fill={pal.sun}
          opacity={0.18}
        />

        {/* Sun Godrays */}
        {!pal.night && sceneId !== 'S2' && sceneId !== 'S9' && (
          <g opacity={0.28 + 0.08 * Math.sin(frame / 20)}>
            <polygon points="620,0 940,0 440,1450 20,1450" fill="#FEF08A" />
            <polygon points="860,0 1080,0 820,1450 560,1450" fill="#FEF9C3" />
          </g>
        )}

        {/* Stars on Night Scenes */}
        {pal.night &&
          [
            [140, 220], [320, 170], [510, 290], [670, 190], [920, 260],
            [210, 410], [440, 460], [740, 520], [960, 430], [120, 580],
            [610, 140], [820, 280],
          ].map(([sx, sy], i) => (
            <circle
              key={i}
              cx={sx}
              cy={sy}
              r={i % 2 === 0 ? 4.5 : 3}
              fill="#FEF9C3"
              opacity={0.55 + 0.45 * Math.sin(frame * 0.08 + i)}
            />
          ))}

        {/* Rich Ghibli Billowing Cumulus Clouds */}
        {sceneId !== 'S2' && sceneId !== 'S9' && (
          <g opacity={pal.night ? 0.35 : 0.95}>
            <GhibliCumulus x={180 + (cloudShift % 320)} y={410} scale={1.45} tone={pal.tone} />
            <GhibliCumulus x={780 + (cloudShift * 0.7) % 280} y={540} scale={1.1} tone={pal.tone} />
          </g>
        )}

        {/* Distant Layered Hills + Kampung Trees + Mosque Dome */}
        {sceneId !== 'S2' && sceneId !== 'S9' && (
          <g>
            <path
              d="M -120 1050 Q 220 880 560 1020 T 1220 980 L 1220 1500 L -120 1500 Z"
              fill={pal.night ? '#1E293B' : '#3F6212'}
            />
            <path
              d="M -120 1130 Q 380 1000 760 1120 T 1220 1080 L 1220 1550 L -120 1550 Z"
              fill={pal.night ? '#0F172A' : '#4D7C0F'}
            />
            {/* Distant Trees */}
            {[90, 190, 620, 710, 990].map((tx, ti) => (
              <g key={tx} transform={`translate(${tx}, ${1060 + (ti % 2) * 28})`}>
                <rect x="-8" y="0" width="16" height="54" fill="#451A03" />
                <circle cx="0" cy="-16" r="44" fill={pal.night ? '#14532D' : '#15803D'} />
                <circle cx="-20" cy="-6" r="30" fill={pal.night ? '#166534' : '#16A34A'} />
              </g>
            ))}
            {/* Small Mosque Silhouette */}
            <rect x="850" y="920" width="90" height="120" rx="6" fill={pal.night ? '#334155' : '#92400E'} />
            <path d="M 845 920 Q 895 840 945 920 Z" fill={pal.night ? '#475569' : '#F59E0B'} />
            <rect x="930" y="840" width="24" height="180" fill={pal.night ? '#334155' : '#B45309'} />
          </g>
        )}
      </g>
    );
  }

  if (layer === 'fore') {
    const sway = isFreeze ? 0 : Math.sin(frame * 0.06) * 14;
    return (
      <g>
        {/* S1: Foreground Fluttering Clothesline + Banana Leaves */}
        {sceneId === 'S1' && (
          <g>
            <path d={`M -40 280 Q 540 ${340 + sway} 1120 290`} stroke="#1C1917" strokeWidth="4" fill="none" />
            <rect x="140" y={288 + sway * 0.3} width="70" height="92" rx="6" fill="#38BDF8" opacity="0.72" />
            <rect x="840" y={294 + sway * 0.4} width="64" height="84" rx="6" fill="#F472B6" opacity="0.72" />
          </g>
        )}
        {/* Tropical palm/banana leaves framing bottom corners */}
        <g opacity={0.55}>
          <path d={`M -60 1780 Q ${80 + sway * 0.5} 1520 210 1890 Z`} fill="#14532D" />
          <path d={`M 1140 1760 Q ${980 - sway * 0.5} 1500 880 1890 Z`} fill="#14532D" />
        </g>
        {/* S3 Frozen Water Droplets & Leaf near Camera Lens */}
        {sceneId === 'S3' && (
          <g opacity={0.85}>
            <circle cx="170" cy="680" r="18" fill="#7DD3FC" stroke="#FFFFFF" strokeWidth="3" />
            <circle cx="885" cy="890" r="14" fill="#7DD3FC" stroke="#FFFFFF" strokeWidth="3" />
            <ellipse cx="220" cy="980" rx="28" ry="12" transform="rotate(-24 220 980)" fill="#4D7C0F" />
          </g>
        )}
      </g>
    );
  }

  // ===================== MIDGROUND 2.5D ARCHITECTURE, PROPS & NPCS =====================
  return (
    <g>
      {/* 2.5D Perspective Ground / Street Surface */}
      {sceneId !== 'S2' && sceneId !== 'S9' && (
        <g>
          {/* Base ground */}
          <rect
            x="-120"
            y="1120"
            width="1320"
            height="940"
            fill={pal.night ? '#1E293B' : '#65A30D'}
          />
          {/* Perspective converging alley/road trapezoid */}
          <polygon
            points="360,1120 720,1120 1160,1940 -80,1940"
            fill={
              sceneId === 'S3' || sceneId === 'S4'
                ? '#475569'
                : pal.night
                ? '#334155'
                : '#A8A29E'
            }
            stroke={GHIBLI_INK}
            strokeWidth="4"
          />
          {/* Curb shadows */}
          <polygon points="360,1120 390,1120 40,1940 -80,1940" fill={GHIBLI_CEL_SHADOW} />
          <polygon points="720,1120 690,1120 1040,1940 1160,1940" fill={GHIBLI_CEL_SHADOW} />
        </g>
      )}

      {/* ---------------- SCENE S1: GANG KAMPUNG RT 07 (WARUNG + BAMBOO FENCE + 6 WARGA ACCUSING) ---------------- */}
      {sceneId === 'S1' && (
        <g>
          <KampungHousesBand25D />
          {/* 2.5D Wooden Bamboo Fence on Right */}
          {[760, 810, 860, 910, 960, 1010].map((fx) => (
            <rect
              key={fx}
              x={fx}
              y="1080"
              width="20"
              height="120"
              rx="4"
              fill="#D97706"
              stroke={GHIBLI_INK}
              strokeWidth="3"
            />
          ))}
          <rect x="740" y="1115" width="320" height="14" fill="#B45309" stroke={GHIBLI_INK} strokeWidth="2.5" />
          <rect x="740" y="1165" width="320" height="14" fill="#B45309" stroke={GHIBLI_INK} strokeWidth="2.5" />

          {/* Detailed 2.5D Warung RT 07 */}
          <WarungRT25D x={40} y={840} scale={0.92} />

          {/* 6 Expressive Villagers Pointing & Gasping toward Center */}
          <CustomNpcRole role="pak_rt" x={180} y={1185} scale={0.96} facing={1} pose="wave" />
          <CustomNpcRole role="ibu_sapu" x={300} y={1205} scale={0.92} facing={1} pose="wave" />
          <CustomNpcRole role="ustadz" x={795} y={1180} scale={0.95} facing={-1} pose="wave" />
          <CustomNpcRole role="bapak_ember" x={910} y={1205} scale={0.92} facing={-1} pose="stand" />
          <GhibliWargaPerson x={115} y={1295} scale={1.38} shirt="#EC4899" headwear="hijab" pose="wave" facing={1} />
          <GhibliWargaPerson x={965} y={1295} scale={1.38} shirt="#3B82F6" headwear="cap" pose="wave" facing={-1} />
        </g>
      )}

      {/* ---------------- SCENE S2: 2.5D CORNER KAMAR KOS (WOOD FLOOR, SUNBEAMS, BED, DESK, POSTER, 10:00 CLOCK) ---------------- */}
      {sceneId === 'S2' && (
        <g>
          {/* Left Side Wall (2.5D perspective plane) */}
          <polygon points="-40,-40 240,120 240,1180 -40,1360" fill="#FDE68A" stroke={GHIBLI_INK} strokeWidth="4" />
          {/* Main Back Wall */}
          <rect x="240" y="-40" width="900" height="1220" fill="#FEF3C7" stroke={GHIBLI_INK} strokeWidth="4" />
          {/* Wooden wainscoting trim */}
          <rect x="240" y="1090" width="900" height="24" fill="#78350F" />
          <polygon points="-40,1250 240,1090 240,1114 -40,1280" fill="#5C280B" />

          {/* Perspective Wood Floorboards + Woven Rug */}
          <rect x="-60" y="1114" width="1200" height="840" fill="#B45309" />
          {[-40, 140, 320, 500, 680, 860, 1040].map((fx, fi) => (
            <line
              key={fi}
              x1={fx}
              y1="1114"
              x2={fx + (fx - 540) * 0.45}
              y2="1960"
              stroke="#78350F"
              strokeWidth="4"
              opacity="0.5"
            />
          ))}
          {/* Cozy Woven Oval Floor Rug */}
          <ellipse cx="540" cy="1295" rx="340" ry="74" fill="#FEF3C7" stroke="#D97706" strokeWidth="7" />
          <ellipse cx="540" cy="1295" rx="285" ry="52" fill="none" stroke="#0F766E" strokeWidth="5" strokeDasharray="18 14" />

          {/* Tall 2.5D Window with Rolling Curtains & Sunlight Beam */}
          <g transform="translate(80, 340)">
            <rect x="0" y="0" width="320" height="440" rx="10" fill="#7DD3FC" stroke="#78350F" strokeWidth="14" />
            <circle cx="90" cy="110" r="36" fill="#FEF08A" />
            <line x1="160" y1="0" x2="160" y2="440" stroke="#78350F" strokeWidth="10" />
            <line x1="0" y1="220" x2="320" y2="220" stroke="#78350F" strokeWidth="10" />
            {/* Flowing cream curtains */}
            <path d={`M -10 -10 L 82 -10 Q ${70 + Math.sin(frame * 0.08) * 14} 220 96 450 L -10 450 Z`} fill="#FFFFFF" opacity="0.82" />
            <path d={`M 240 -10 L 330 -10 L 330 450 L 222 450 Q ${244 + Math.sin(frame * 0.08) * 14} 220 240 -10 Z`} fill="#FFFFFF" opacity="0.82" />
          </g>
          {/* Sunlight stream polygon */}
          <polygon points="80,340 400,340 940,1340 240,1340" fill="#FEF08A" opacity="0.16" />

          {/* Hanging Shelf + Monstera Plant + Framed Poster */}
          <g transform="translate(470, 560)">
            <rect x="0" y="0" width="135" height="170" rx="8" fill="#FFFBEB" stroke="#1E293B" strokeWidth="7" />
            <circle cx="67" cy="64" r="28" fill="#EA580C" />
            <path d="M 18 145 L 62 94 L 114 145 Z" fill="#15803D" />
            <rect x="-15" y="195" width="230" height="16" rx="4" fill="#78350F" stroke={GHIBLI_INK} strokeWidth="3" />
            <rect x="8" y="138" width="20" height="57" fill="#EF4444" />
            <rect x="32" y="148" width="18" height="47" fill="#FACC15" />
            <polygon points="150,152 192,152 184,195 158,195" fill="#EA580C" stroke={GHIBLI_INK} strokeWidth="3" />
            <ellipse cx="164" cy="134" rx="14" ry="22" transform="rotate(-20 164 134)" fill="#16A34A" />
            <ellipse cx="182" cy="134" rx="14" ry="22" transform="rotate(20 182 134)" fill="#22C55E" />
          </g>

          {/* Wooden Single Bed Corner (Right) */}
          <g transform="translate(760, 880)">
            <polygon points="0,120 300,120 340,260 -40,260" fill="#3B82F6" stroke={GHIBLI_INK} strokeWidth="5" />
            <rect x="10" y="55" width="280" height="75" rx="10" fill="#FFFFFF" stroke={GHIBLI_INK} strokeWidth="4" />
            <ellipse cx="90" cy="115" rx="52" ry="20" fill="#FEF3C7" stroke={GHIBLI_INK} strokeWidth="3.5" />
          </g>

          {/* Glowing 10:00 Digital Wall Clock + Mystical Palm Aura */}
          <g transform="translate(690, 350)">
            <rect x="0" y="0" width="310" height="135" rx="18" fill="#0F172A" stroke="#38BDF8" strokeWidth="6" />
            <text x="155" y="92" textAnchor="middle" fill="#38BDF8" fontSize="72" fontWeight="900" fontFamily="monospace">
              10:00
            </text>
          </g>
        </g>
      )}

      {/* ---------------- SCENE S3: FROZEN 2.5D ROAD + SUSPENDED CHICKEN + SCOOTER + COFFEE + 5 WARGA BEKU ---------------- */}
      {sceneId === 'S3' && (
        <g>
          <KampungHousesBand25D />
          <WarungRT25D x={20} y={845} scale={0.78} />

          {/* Perspective Road Zebra Crossing */}
          <polygon points="320,1260 760,1260 980,1520 100,1520" fill="none" stroke="#94A3B8" strokeWidth="4" opacity="0.4" />
          {[330, 440, 550, 660].map((zx) => (
            <polygon
              key={zx}
              points={`${zx},1290 ${zx + 65},1290 ${zx + 95},1440 ${zx - 20},1440`}
              fill="#F8FAFC"
              stroke={GHIBLI_INK}
              strokeWidth="3"
            />
          ))}

          {/* Frozen Villagers Mid-Stride */}
          <GhibliWargaPerson x={260} y={1200} scale={1.4} shirt="#3B82F6" headwear="cap" pose="wave" facing={1} />
          <GhibliWargaPerson x={860} y={1220} scale={1.4} shirt="#10B981" headwear="hijab" pose="hop_one_foot" facing={-1} />
          <CustomNpcRole role="tukang_bakso" x={765} y={1155} scale={0.86} facing={-1} pose="stand" />

          {/* Detailed 2.5D Frozen Mid-Air Crossing Chicken (Centerpiece) */}
          <g transform="translate(470, 915) rotate(-12)">
            <ellipse cx="0" cy="240" rx="85" ry="20" fill={GHIBLI_CEL_SHADOW} />
            {/* Aura ring */}
            <circle cx="0" cy="0" r="115" fill="none" stroke="#38BDF8" strokeWidth="4" strokeDasharray="12 10" opacity="0.7" />
            {/* Wings + Tail */}
            <path d="M -85 -15 L -135 -48 L -105 18 Z" fill="#FDE68A" stroke={GHIBLI_INK} strokeWidth="4" />
            <ellipse cx="0" cy="0" rx="88" ry="62" fill="#FFFBEB" stroke={GHIBLI_INK} strokeWidth="5" />
            <path d="M -32 -12 Q 5 -42 35 -5 Q 5 25 -32 -12 Z" fill="#FEF3C7" stroke={GHIBLI_INK} strokeWidth="4" />
            {/* Head + Comb + Beak */}
            <circle cx="72" cy="-42" r="36" fill="#FFFBEB" stroke={GHIBLI_INK} strokeWidth="5" />
            <path d="M 55 -76 L 68 -102 L 80 -82 L 94 -98 L 96 -70 Z" fill="#EF4444" stroke={GHIBLI_INK} strokeWidth="3" />
            <polygon points="104,-48 138,-38 104,-28" fill="#F59E0B" stroke={GHIBLI_INK} strokeWidth="3" />
            <circle cx="84" cy="-48" r="5" fill="#1C1917" />
            {/* Dangling Feet */}
            <path d="M -18 58 L -32 94 M 18 58 L 28 96" stroke="#F59E0B" strokeWidth="7" strokeLinecap="round" />
          </g>

          {/* Frozen Spilled Coffee Cup + Suspended Liquid Stream */}
          <g transform="translate(195, 830) rotate(32)">
            <rect x="-34" y="-42" width="68" height="84" rx="8" fill="#FFFFFF" stroke={GHIBLI_INK} strokeWidth="5" />
            <rect x="-28" y="-12" width="56" height="22" fill="#D97706" />
            <path d="M 10 -46 Q 48 -90 88 -45 T 135 20" stroke="#78350F" strokeWidth="14" strokeLinecap="round" fill="none" />
            <circle cx="152" cy="45" r="10" fill="#78350F" />
          </g>

          {/* FrozenDetailed Motorcycle */}
          <g transform="translate(765, 1110)">
            <circle cx="-74" cy="70" r="46" fill="#18181B" stroke={GHIBLI_INK} strokeWidth="5" />
            <circle cx="-74" cy="70" r="22" fill="#94A3B8" />
            <circle cx="94" cy="70" r="46" fill="#18181B" stroke={GHIBLI_INK} strokeWidth="5" />
            <circle cx="94" cy="70" r="22" fill="#94A3B8" />
            <path d="M -90 40 L -45 -25 L 95 -20 L 115 35 Z" fill="#2563EB" stroke={GHIBLI_INK} strokeWidth="5" />
            <rect x="-15" y="-58" width="38" height="32" rx="6" fill="#F97316" stroke={GHIBLI_INK} strokeWidth="4" />
          </g>
        </g>
      )}

      {/* ---------------- SCENE S4: MACET TOTAL + MOBIL 2.5D + OJOL ---------------- */}
      {sceneId === 'S4' && (
        <g>
          <KampungHousesBand25D />
          {[
            { x: 50, y: 980, col: '#DC2626' },
            { x: 700, y: 980, col: '#0284C7' },
            { x: 180, y: 1120, col: '#F59E0B' },
            { x: 640, y: 1140, col: '#10B981' },
          ].map((c, idx) => (
            <g key={idx} transform={`translate(${c.x}, ${c.y})`}>
              <ellipse cx="145" cy="148" rx="150" ry="18" fill={GHIBLI_CEL_SHADOW} />
              <rect x="0" y="45" width="290" height="95" rx="18" fill={c.col} stroke={GHIBLI_INK} strokeWidth="5" />
              <polygon points="40,45 250,45 215,0 75,0" fill="#E0F2FE" stroke={GHIBLI_INK} strokeWidth="5" />
              <circle cx="62" cy="136" r="24" fill="#18181B" stroke={GHIBLI_INK} strokeWidth="4" />
              <circle cx="228" cy="136" r="24" fill="#18181B" stroke={GHIBLI_INK} strokeWidth="4" />
            </g>
          ))}
        </g>
      )}

      {/* ---------------- SCENE S5: LOKET KONSER + ANTREAN BEKU + VIP X2 ---------------- */}
      {sceneId === 'S5' && (
        <g>
          <rect x="210" y="540" width="660" height="720" rx="20" fill="#312E81" stroke="#F472B6" strokeWidth="7" />
          <rect x="290" y="640" width="500" height="260" rx="12" fill="#93C5FD" opacity="0.65" stroke={GHIBLI_INK} strokeWidth="5" />
          <text x="540" y="608" textAnchor="middle" fill="#FACC15" fontSize="38" fontWeight="900">
            LOKET KONSER VIP
          </text>
          <GhibliWargaPerson x={180} y={1200} scale={1.45} shirt="#EC4899" headwear="cap" pose="wave" facing={1} />
          <GhibliWargaPerson x={900} y={1200} scale={1.45} shirt="#3B82F6" headwear="hijab" pose="stand" facing={-1} />
          <g transform={`translate(540, ${interpolate(prog, [0, 1], [860, 1120])}) rotate(-8)`}>
            <rect x="-125" y="-48" width="250" height="96" rx="12" fill="#FACC15" stroke={GHIBLI_INK} strokeWidth="5" />
            <text x="0" y="12" textAnchor="middle" fill="#1C1917" fontSize="32" fontWeight="900">
              VIP TICKET x2
            </text>
          </g>
        </g>
      )}

      {/* ---------------- SCENE S6: TRIPLE CUT FOYA-FOYA ---------------- */}
      {sceneId === 'S6' && (
        <g>
          {prog < 0.35 ? (
            <g>
              <rect x="100" y="920" width="880" height="320" rx="22" fill="#15803D" stroke={GHIBLI_INK} strokeWidth="6" />
              <text x="540" y="1060" textAnchor="middle" fill="#FEF08A" fontSize="48" fontWeight="900">
                VIP STADION
              </text>
            </g>
          ) : prog < 0.7 ? (
            <g transform="translate(150, 950)">
              <ellipse cx="390" cy="240" rx="400" ry="30" fill={GHIBLI_CEL_SHADOW} />
              <rect x="0" y="60" width="780" height="170" rx="34" fill="#DC2626" stroke={GHIBLI_INK} strokeWidth="6" />
              <polygon points="150,60 630,60 540,-30 220,-30" fill="#BAE6FD" stroke={GHIBLI_INK} strokeWidth="6" />
              <circle cx="160" cy="225" r="55" fill="#18181B" stroke={GHIBLI_INK} strokeWidth="5" />
              <circle cx="620" cy="225" r="55" fill="#18181B" stroke={GHIBLI_INK} strokeWidth="5" />
            </g>
          ) : (
            <g>
              <GerobakBakso25D x={120} y={1020} scale={1.15} />
              <CustomNpcRole role="tukang_bakso" x={820} y={1220} scale={1.1} facing={-1} pose="stand" />
            </g>
          )}
        </g>
      )}

      {/* ---------------- SCENE S7: BU IJAH TERKEJUT DI WARUNG BAKSO ---------------- */}
      {sceneId === 'S7' && (
        <g>
          <WarungRT25D x={40} y={840} scale={0.9} />
          <GerobakBakso25D x={670} y={1030} scale={0.95} />
          <CustomNpcRole role="tukang_bakso" x={760} y={1180} scale={0.95} facing={-1} pose="jump" />
          <CustomNpcRole role="bu_ijah" x={450} y={1200} scale={1.15} facing={1} pose="wave" />
          {/* Wooden dining bench + smoking bakso bowl */}
          <rect x="360" y="1140" width="280" height="24" rx="6" fill="#D97706" stroke={GHIBLI_INK} strokeWidth="4" />
          <path d="M 520 1140 Q 565 1190 610 1140 Z" fill="#FFFFFF" stroke={GHIBLI_INK} strokeWidth="4" />
          <circle cx="565" cy="1136" r="10" fill="#78350F" />
        </g>
      )}

      {/* ---------------- SCENE S8: MOTOR BARU + KULKAS 2 PINTU + TETANGGA NGINTIP ---------------- */}
      {sceneId === 'S8' && (
        <g>
          <KampungHousesBand25D />
          {/* 2-Door Silver Refrigerator */}
          <rect x="740" y="750" width="240" height="500" rx="18" fill="#CBD5E1" stroke={GHIBLI_INK} strokeWidth="6" />
          <line x1="860" y1="750" x2="860" y2="1250" stroke={GHIBLI_INK} strokeWidth="5" />
          <rect x="825" y="920" width="14" height="75" rx="4" fill="#475569" />
          <rect x="880" y="920" width="14" height="75" rx="4" fill="#475569" />
          {/* Shiny Blue Motorcycle */}
          <g transform="translate(150, 1080) scale(1.1)">
            <circle cx="-74" cy="70" r="46" fill="#18181B" stroke={GHIBLI_INK} strokeWidth="5" />
            <circle cx="94" cy="70" r="46" fill="#18181B" stroke={GHIBLI_INK} strokeWidth="5" />
            <path d="M -90 40 L -45 -25 L 95 -20 L 115 35 Z" fill="#2563EB" stroke={GHIBLI_INK} strokeWidth="5" />
          </g>
          {/* Peeking Neighbors */}
          <GhibliWargaPerson x={140} y={1030} scale={1.1} shirt="#EC4899" headwear="hijab" pose="wave" facing={1} />
          <GhibliWargaPerson x={960} y={1020} scale={1.1} shirt="#3B82F6" headwear="peci" pose="wave" facing={-1} />
        </g>
      )}

      {/* ---------------- SCENE S9: SIDANG BALAI RT 07 ---------------- */}
      {sceneId === 'S9' && (
        <g>
          <rect x="-40" y="-40" width="1160" height="1960" fill="#1E293B" />
          <rect x="140" y="490" width="800" height="440" rx="16" fill="#F8FAFC" stroke={GHIBLI_INK} strokeWidth="8" />
          <text x="540" y="640" textAnchor="middle" fill="#B91C1C" fontSize="50" fontWeight="900">
            SIDANG DARURAT RT 07
          </text>
          <text x="540" y="730" textAnchor="middle" fill="#1E293B" fontSize="36" fontWeight="800">
            ADIT: PESUGIHAN / TUYUL?
          </text>
          <CustomNpcRole role="pak_rt" x={540} y={1140} scale={1.15} facing={1} pose="wave" />
          <CustomNpcRole role="ibu_sapu" x={230} y={1210} scale={0.98} facing={1} pose="wave" />
          <CustomNpcRole role="bapak_ember" x={850} y={1210} scale={0.98} facing={-1} pose="wave" />
        </g>
      )}

      {/* ---------------- SCENES S10 & S11: POS RONDA MALAM + USTADZ + DUKUN + SAPU + EMBER ---------------- */}
      {(sceneId === 'S10' || sceneId === 'S11') && (
        <g>
          {/* 2.5D Wooden Pos Ronda Pavilion */}
          <rect x="130" y="750" width="820" height="490" rx="12" fill="#78350F" stroke={GHIBLI_INK} strokeWidth="6" />
          <rect x="175" y="805" width="730" height="320" fill="#451A03" stroke={GHIBLI_INK} strokeWidth="4" />
          <polygon points="70,750 1010,750 910,600 170,600" fill="#991B1B" stroke={GHIBLI_INK} strokeWidth="6" />
          {/* Glowing Petromaks Lantern */}
          <circle cx="540" cy="670" r="36" fill="#FACC15" />
          <circle cx="540" cy="670" r="170" fill="#FACC15" opacity={0.18} />
          {/* Clock in S11 */}
          {sceneId === 'S11' && (
            <g transform="translate(720, 420)">
              <rect x="0" y="0" width="230" height="96" rx="14" fill="#0F172A" stroke="#38BDF8" strokeWidth="5" />
              <text x="115" y="64" textAnchor="middle" fill="#38BDF8" fontSize="50" fontWeight="900" fontFamily="monospace">
                10:00
              </text>
            </g>
          )}
          {/* Flanking Ritual Crowd */}
          <CustomNpcRole role="ustadz" x={210} y={1180} scale={0.98} facing={1} pose="stand" />
          <CustomNpcRole role="dukun" x={870} y={1180} scale={0.98} facing={-1} pose="stand" />
          <CustomNpcRole role="ibu_sapu" x={115} y={1290} scale={0.95} facing={1} pose="wave" />
          <CustomNpcRole role="bapak_ember" x={965} y={1290} scale={0.95} facing={-1} pose="stand" />
        </g>
      )}

      {/* ---------------- SCENE S12: ATAP SENG -> PUNDAK PAK RT ---------------- */}
      {sceneId === 'S12' && (
        <g>
          {prog < 0.68 ? (
            <g>
              <polygon points="-40,1240 1120,1240 940,980 140,980" fill="#64748B" stroke={GHIBLI_INK} strokeWidth="6" />
              {[180, 320, 460, 600, 740, 880].map((lx) => (
                <line key={lx} x1={lx} y1="980" x2={lx + (lx - 540) * 0.25} y2="1240" stroke="#334155" strokeWidth="4" />
              ))}
            </g>
          ) : (
            <g>
              <CustomNpcRole role="pak_rt" x={540} y={1260} scale={1.12} facing={1} pose="jump" />
              <CustomNpcRole role="ustadz" x={200} y={1250} scale={0.95} facing={1} pose="wave" />
              <CustomNpcRole role="ibu_sapu" x={880} y={1250} scale={0.95} facing={-1} pose="wave" />
            </g>
          )}
        </g>
      )}

      {/* ---------------- SCENE S13: TERAS MALAM SEPI ---------------- */}
      {sceneId === 'S13' && (
        <g>
          <KampungHousesBand25D night />
          <rect x="740" y="790" width="220" height="450" rx="14" fill="#334155" stroke={GHIBLI_INK} strokeWidth="5" />
          <circle cx="840" cy="700" r="44" fill="#F59E0B" opacity={0.92} />
          <circle cx="840" cy="700" r="170" fill="#F59E0B" opacity={0.18} />
        </g>
      )}

      {/* ---------------- SCENE S14: FAJAR VOTING BANNER ---------------- */}
      {sceneId === 'S14' && (
        <g>
          <KampungHousesBand25D />
          <rect x="190" y="640" width="700" height="175" rx="24" fill="#FACC15" stroke={GHIBLI_INK} strokeWidth="7" />
          <text x="540" y="748" textAnchor="middle" fill="#1C1917" fontSize="56" fontWeight="900">
            CUAN 🆚 SENANG?
          </text>
        </g>
      )}
    </g>
  );
};
