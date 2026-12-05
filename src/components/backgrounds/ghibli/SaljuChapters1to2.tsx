import React from 'react';
import { interpolate } from 'remotion';
import { GHIBLI_CEL_SHADOW, GHIBLI_INK } from './GhibliPrimitives';

export interface SaljuLayerProps {
  layer: 'far' | 'mid' | 'fore';
  frame: number;
  fps: number;
  durationInFrames: number;
  uid: string;
}

const Cumulus9x16: React.FC<{
  x: number;
  y: number;
  scale?: number;
  mainFill?: string;
  shadowFill?: string;
}> = ({ x, y, scale = 1, mainFill = '#F8FAFC', shadowFill = '#CBD5E1' }) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    <g fill={shadowFill} opacity="0.72" transform="translate(8, 16)">
      <circle cx="-78" cy="14" r="46" />
      <circle cx="-18" cy="4" r="64" />
      <circle cx="48" cy="10" r="54" />
      <circle cx="104" cy="22" r="38" />
    </g>
    <g fill={mainFill}>
      <circle cx="-78" cy="12" r="46" />
      <circle cx="-18" cy="0" r="64" />
      <circle cx="48" cy="8" r="54" />
      <circle cx="104" cy="20" r="38" />
      <ellipse cx="14" cy="36" rx="120" ry="24" />
    </g>
  </g>
);

const FrostedIcicleRow: React.FC<{
  y: number;
  xStart: number;
  xEnd: number;
  step?: number;
}> = ({ y, xStart, xEnd, step = 42 }) => {
  const count = Math.max(1, Math.floor((xEnd - xStart) / step));
  return (
    <g fill="#E0F2FE" stroke="#BAE6FD" strokeWidth="1.5" opacity="0.9">
      {Array.from({ length: count }).map((_, idx) => {
        const ix = xStart + idx * step;
        const len = 18 + ((idx * 19) % 34);
        return (
          <polygon
            key={idx}
            points={`${ix},${y} ${ix + step * 0.45},${y} ${ix + step * 0.22},${y + len}`}
          />
        );
      })}
    </g>
  );
};

/**
 * S01: Hook Atap Ambruk (WITH_CHARACTER — 5.5s)
 * Tropical cream living room with open wooden window blowing snow & cracking gypsum ceiling.
 */
const renderS01HookAtapAmbruk = ({ layer, frame, fps, uid }: SaljuLayerProps) => {
  const tSec = frame / fps;
  const crackProg = interpolate(tSec, [1.4, 3.8], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const sagPx = interpolate(tSec, [2.6, 4.4], [0, 26], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const curtainWave = Math.sin(frame * 0.16) * 24;

  if (layer === 'far') {
    return (
      <g>
        {/* Pale overcast Jakarta snow sky visible outside open window */}
        <linearGradient id={`${uid}_sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#94A3B8" />
          <stop offset="55%" stopColor="#CBD5E1" />
          <stop offset="100%" stopColor="#E2E8F0" />
        </linearGradient>
        <rect width="1080" height="1920" fill={`url(#${uid}_sky)`} />
        <Cumulus9x16 x={((frame * 0.5) % 1400) - 180} y={560} scale={1.15} mainFill="#F1F5F9" shadowFill="#94A3B8" />
        {/* Neighboring clay-tiled roofs covered in snow outside */}
        <path d="M 80 860 L 340 730 L 620 855 L 880 740 L 1060 850 L 1060 1120 L 80 1120 Z" fill="#F8FAFC" opacity="0.88" />
        <path d="M 100 860 L 340 742 L 605 855" stroke="#64748B" strokeWidth="4" fill="none" />
      </g>
    );
  }

  if (layer === 'mid') {
    return (
      <g>
        {/* Indonesian tropical living room walls (warm cream vs blue snow glare window cutout) */}
        <path
          d="M 0 0 L 1080 0 L 1080 1920 L 0 1920 Z M 220 430 L 860 430 L 860 940 L 220 940 Z"
          fillRule="evenodd"
          fill="#FEF3C7"
        />
        {/* Warm ceiling plane */}
        <polygon points="0,0 1080,0 960,295 120,295" fill="#FDE68A" stroke={GHIBLI_INK} strokeWidth="4" />
        {/* Warm hanging lamp glow */}
        <ellipse cx="540" cy="340" rx="440" ry="260" fill="#FDE047" opacity="0.16" />
        {/* Cold blue snow glare spilling onto living room walls/floor */}
        <polygon points="220,430 860,430 980,1520 100,1520" fill="#38BDF8" opacity="0.16" />

        {/* Wooden window frame + outward flaps */}
        <rect x="210" y="420" width="660" height="530" fill="none" stroke="#78350F" strokeWidth="20" rx="6" />
        <line x1="540" y1="420" x2="540" y2="950" stroke="#78350F" strokeWidth="12" />
        <line x1="210" y1="685" x2="870" y2="685" stroke="#78350F" strokeWidth="10" />

        {/* Indoor sheer curtains blowing sharply inward from freezing draft */}
        <path
          d={`M 218 425 L 340 425 Q ${395 + curtainWave} 685 ${330 + curtainWave * 0.6} 965 L 218 965 Z`}
          fill="#FFFBEB"
          opacity="0.88"
          stroke="#D97706"
          strokeWidth="2.5"
        />
        <path
          d={`M 862 425 L 740 425 Q ${685 - curtainWave} 685 ${750 - curtainWave * 0.6} 965 L 862 965 Z`}
          fill="#FFFBEB"
          opacity="0.88"
          stroke="#D97706"
          strokeWidth="2.5"
        />

        {/* Cracked & Sagging Gypsum Ceiling Overhead */}
        <g transform={`translate(0, ${sagPx})`}>
          <path
            d={`M 160 220 Q 540 ${220 + sagPx * 1.4} 920 220 L 920 315 Q 540 ${315 + sagPx * 1.8} 160 315 Z`}
            fill="#F8FAFC"
            stroke="#94A3B8"
            strokeWidth="4"
          />
          {/* Animated branching fracture lines */}
          <path
            d="M 540 210 L 520 250 L 558 278 L 535 316"
            stroke="#1E293B"
            strokeWidth="7"
            strokeLinecap="round"
            fill="none"
            strokeDasharray="180"
            strokeDashoffset={Math.max(0, 180 * (1 - crackProg))}
          />
          <path
            d="M 520 250 L 445 270 L 395 305 M 558 278 L 640 288 L 705 312"
            stroke="#334155"
            strokeWidth="5"
            strokeLinecap="round"
            fill="none"
            strokeDasharray="200"
            strokeDashoffset={Math.max(0, 200 * (1 - crackProg))}
          />
        </g>

        {/* Living Room Floor & Wooden Sofa/Side Table */}
        <rect x="0" y="1380" width="1080" height="540" fill="#D97706" opacity="0.28" />
        <rect x="0" y="1380" width="1080" height="22" fill="#B45309" opacity="0.35" />
        <g transform="translate(860, 1290)">
          <rect x="-130" y="0" width="240" height="24" rx="6" fill="#92400E" stroke={GHIBLI_INK} strokeWidth="3.5" />
          <rect x="-95" y="24" width="24" height="110" fill="#78350F" stroke={GHIBLI_INK} strokeWidth="3" />
          <rect x="55" y="24" width="24" height="110" fill="#78350F" stroke={GHIBLI_INK} strokeWidth="3" />
          {/* Warm desk lamp */}
          <rect x="-25" y="-44" width="14" height="44" fill="#475569" />
          <polygon points="-55,-44 19,-44 6,-84 -42,-84" fill="#F59E0B" stroke={GHIBLI_INK} strokeWidth="3" />
        </g>
      </g>
    );
  }

  return (
    <g>
      {/* Frosted window edges framing top-left & top-right */}
      <FrostedIcicleRow y={430} xStart={225} xEnd={855} step={46} />
      <rect x="0" y="0" width="46" height="1920" fill="#BAE6FD" opacity="0.18" />
      <rect x="1034" y="0" width="46" height="1920" fill="#BAE6FD" opacity="0.18" />
    </g>
  );
};

/**
 * S02: Jakarta Putih (NO_CHARACTER — 9.5s)
 * Jakarta skyline & Monas in heavy Ghibli snow, frosted bakso cart, scooters, LED thermometer -2C.
 */
const renderS02JakartaPutih = ({ layer, frame, uid }: SaljuLayerProps) => {
  const drift = ((frame * 0.4) % 1400) - 200;
  const ledBlink = Math.sin(frame * 0.35) > -0.25 ? 1 : 0.55;

  if (layer === 'far') {
    return (
      <g>
        <linearGradient id={`${uid}_sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#64748B" />
          <stop offset="55%" stopColor="#CBD5E1" />
          <stop offset="100%" stopColor="#F1F5F9" />
        </linearGradient>
        <rect width="1080" height="1920" fill={`url(#${uid}_sky)`} />
        <Cumulus9x16 x={drift} y={280} scale={1.1} mainFill="#F8FAFC" shadowFill="#94A3B8" />
        {/* Faint Monas & Jakarta skyline silhouettes behind blizzard mist */}
        <g transform="translate(540, 820)" opacity="0.58">
          <rect x="-460" y="-120" width="120" height="290" fill="#475569" />
          <rect x="-290" y="-180" width="110" height="350" fill="#64748B" />
          <rect x="190" y="-150" width="130" height="320" fill="#475569" />
          <rect x="360" y="-90" width="115" height="260" fill="#64748B" />
          {/* Monas Tower */}
          <rect x="-65" y="110" width="130" height="45" fill="#475569" />
          <polygon points="-18,110 -8,-195 8,-195 18,110" fill="#64748B" />
          <path d="M 0 -230 Q 14 -212 8 -195 L -8 -195 Q -14 -212 0 -230 Z" fill="#FACC15" opacity="0.7" />
        </g>
        <rect x="0" y="760" width="1080" height="300" fill="#E2E8F0" opacity="0.45" />
      </g>
    );
  }

  if (layer === 'mid') {
    return (
      <g>
        {/* Indonesian neighborhood snow-covered clay-tile shophouse roofs */}
        <rect x="0" y="960" width="1080" height="960" fill="#E2E8F0" />
        {/* Snow-blanketed asphalt street */}
        <path d="M 0 1160 L 1080 1160 L 1080 1920 L 0 1920 Z" fill="#94A3B8" />
        <path d="M 0 1160 L 1080 1160 L 1080 1230 L 0 1245 Z" fill="#F8FAFC" />

        {/* Left shophouse + snow-covered red-clay roof */}
        <g transform="translate(220, 910)">
          <rect x="-185" y="0" width="370" height="260" fill="#FFFBEB" stroke={GHIBLI_INK} strokeWidth="4" />
          <polygon points="-210,5 0,-105 210,5" fill="#B45309" stroke={GHIBLI_INK} strokeWidth="4" />
          <path d="M -212 4 Q 0 -114 212 4 Q 110 -42 0 -55 Q -110 -42 -212 4 Z" fill="#FFFFFF" stroke="#BAE6FD" strokeWidth="3" />
          <rect x="-125" y="55" width="95" height="95" rx="6" fill="#38BDF8" opacity="0.55" stroke={GHIBLI_INK} strokeWidth="3" />
          <rect x="30" y="55" width="95" height="195" rx="6" fill="#92400E" stroke={GHIBLI_INK} strokeWidth="3" />
        </g>

        {/* Street LED Thermometer Pole (-2°C) Right */}
        <g transform="translate(865, 810)">
          <rect x="-12" y="80" width="24" height="300" fill="#334155" stroke={GHIBLI_INK} strokeWidth="3.5" />
          <rect x="-145" y="-50" width="290" height="145" rx="18" fill="#0F172A" stroke="#38BDF8" strokeWidth="5" />
          <text x="0" y="-12" fill="#94A3B8" fontSize="20" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
            SUHU JAKARTA
          </text>
          <text
            x="0"
            y="60"
            fill="#38BDF8"
            fontSize="66"
            fontWeight="900"
            textAnchor="middle"
            fontFamily="sans-serif"
            opacity={ledBlink}
          >
            -2°C
          </text>
        </g>

        {/* Frosted Gerobak Bakso (Street Cart covered in snow & icicles!) */}
        <g transform="translate(300, 1295)">
          <ellipse cx="0" cy="140" rx="185" ry="26" fill={GHIBLI_CEL_SHADOW} />
          {/* Cart body */}
          <rect x="-150" y="-95" width="295" height="190" rx="10" fill="#1D4ED8" stroke={GHIBLI_INK} strokeWidth="4.5" />
          <rect x="-135" y="-75" width="265" height="92" rx="6" fill="#BAE6FD" opacity="0.85" stroke={GHIBLI_INK} strokeWidth="3" />
          {/* Painted Bakso Header */}
          <rect x="-150" y="-155" width="295" height="58" rx="8" fill="#EF4444" stroke={GHIBLI_INK} strokeWidth="4" />
          <text x="0" y="-116" fill="#FEF08A" fontSize="34" fontWeight="900" textAnchor="middle" fontFamily="sans-serif" letterSpacing="2">
            BAKSO
          </text>
          {/* Thick snow cap on gerobak roof + icicles */}
          <path d="M -165 -154 Q 0 -195 165 -154 Z" fill="#FFFFFF" stroke="#BAE6FD" strokeWidth="3" />
          <FrostedIcicleRow y={-95} xStart={-140} xEnd={135} step={34} />
          {/* Cart wheels */}
          <circle cx="-90" cy="110" r="36" fill="#1E293B" stroke="#CBD5E1" strokeWidth="4" />
          <circle cx="85" cy="110" r="36" fill="#1E293B" stroke="#CBD5E1" strokeWidth="4" />
        </g>

        {/* Row of Snow-Covered Parked Scooters (Motor Matic) Right */}
        {[690, 840].map((sx, idx) => (
          <g key={idx} transform={`translate(${sx}, 1335) scale(${1 - idx * 0.08})`}>
            <ellipse cx="0" cy="82" rx="86" ry="16" fill={GHIBLI_CEL_SHADOW} />
            <circle cx="-46" cy="54" r="28" fill="#0F172A" stroke="#94A3B8" strokeWidth="4" />
            <circle cx="48" cy="54" r="28" fill="#0F172A" stroke="#94A3B8" strokeWidth="4" />
            <path d="M -62 35 L -18 -20 L 38 -10 L 66 44 Z" fill={idx === 0 ? '#DC2626' : '#0284C7'} stroke={GHIBLI_INK} strokeWidth="3.5" />
            {/* Snow mound covering seat & handlebars */}
            <path d="M -52 -6 Q -10 -44 48 -18 Q 20 8 -52 -6 Z" fill="#FFFFFF" stroke="#BAE6FD" strokeWidth="2.5" />
          </g>
        ))}
      </g>
    );
  }

  return (
    <g>
      {/* Overhead Indonesian Utility Power Lines frosted in foreground */}
      <path d="M -20 185 Q 540 295 1100 175" stroke="#1E293B" strokeWidth="8" fill="none" />
      <path d="M -20 181 Q 540 291 1100 171" stroke="#F8FAFC" strokeWidth="4" fill="none" opacity="0.85" />
      <path d="M -20 245 Q 540 365 1100 240" stroke="#0F172A" strokeWidth="6" fill="none" />
    </g>
  );
};

/**
 * S03: Konten Hipotermia (WITH_CHARACTER — 10.0s)
 * Pastel alley porch, neighbors filming snow, frozen hanging laundry, wilted pots, mango branch.
 */
const renderS03KontenHipotermia = ({ layer, frame, uid }: SaljuLayerProps) => {
  const neighborArmSway = Math.sin(frame * 0.08) * 5;
  const laundryStiff = Math.sin(frame * 0.1) * 1.5;

  if (layer === 'far') {
    return (
      <g>
        <linearGradient id={`${uid}_sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#93C5FD" />
          <stop offset="52%" stopColor="#E0F2FE" />
          <stop offset="100%" stopColor="#F8FAFC" />
        </linearGradient>
        <rect width="1080" height="1920" fill={`url(#${uid}_sky)`} />
        <Cumulus9x16 x={220 + (frame * 0.25) % 800} y={320} scale={0.95} mainFill="#FFFFFF" shadowFill="#BFDBFE" />
        {/* Pastel Indonesian alley houses */}
        <g transform="translate(0, 620)">
          <rect x="40" y="60" width="320" height="440" fill="#FDE68A" stroke={GHIBLI_INK} strokeWidth="3.5" />
          <polygon points="20,65 200,-25 380,65" fill="#EA580C" />
          <path d="M 20 65 Q 200 -34 380 65 Z" fill="#FFFFFF" opacity="0.92" />

          <rect x="700" y="40" width="340" height="460" fill="#A7F3D0" stroke={GHIBLI_INK} strokeWidth="3.5" />
          <polygon points="680,45 870,-45 1060,45" fill="#B45309" />
          <path d="M 680 45 Q 870 -54 1060 45 Z" fill="#FFFFFF" opacity="0.92" />
        </g>
        {/* Silhouetted neighbors standing outside holding up phones filming snow */}
        {[240, 845].map((nx, idx) => (
          <g key={idx} transform={`translate(${nx}, 1030)`}>
            <circle cx="0" cy="-68" r="22" fill="#334155" />
            <rect x="-24" y="-44" width="48" height="104" rx="14" fill="#475569" />
            <g transform={`translate(18, -30) rotate(${-130 + neighborArmSway * (idx === 0 ? 1 : -1)})`}>
              <rect x="-8" y="0" width="16" height="58" rx="8" fill="#475569" />
              <rect x="-6" y="54" width="14" height="22" rx="3" fill="#38BDF8" />
            </g>
          </g>
        ))}
      </g>
    );
  }

  if (layer === 'mid') {
    return (
      <g>
        {/* Frosty pastel porch floor */}
        <rect x="0" y="1220" width="1080" height="700" fill="#E2E8F0" />
        <rect x="0" y="1220" width="1080" height="24" fill="#CBD5E1" />
        {/* Porch pillar + warm lantern lamp */}
        <rect x="35" y="340" width="84" height="940" fill="#FEF3C7" stroke={GHIBLI_INK} strokeWidth="4" />
        <rect x="119" y="560" width="48" height="64" rx="10" fill="#FDE047" stroke={GHIBLI_INK} strokeWidth="3.5" />

        {/* Rigid Frozen Hanging Laundry Line across upper-right */}
        <g transform={`translate(0, 0) rotate(${laundryStiff * 0.4} 540 460)`}>
          <line x1="120" y1="530" x2="1040" y2="510" stroke="#475569" strokeWidth="5" />
          {/* Stiff frozen shirt & pants */}
          <g transform="translate(260, 524) rotate(4)">
            <path d="M -52 0 L -22 -8 L 22 -8 L 52 0 L 66 44 L 38 52 L 32 24 L 32 115 L -32 115 L -32 24 L -38 52 L -66 44 Z" fill="#60A5FA" stroke={GHIBLI_INK} strokeWidth="3.5" />
            <FrostedIcicleRow y={114} xStart={-28} xEnd={28} step={18} />
          </g>
          <g transform="translate(820, 514) rotate(-3)">
            <path d="M -38 0 L 38 0 L 44 125 L 8 125 L 0 42 L -8 125 L -44 125 Z" fill="#334155" stroke={GHIBLI_INK} strokeWidth="3.5" />
            <FrostedIcicleRow y={124} xStart={-38} xEnd={38} step={24} />
          </g>
        </g>

        {/* Wilted Tropical Potted Plants covered in frost */}
        <g transform="translate(215, 1295)">
          <polygon points="-44,-50 44,-50 32,20 -32,20" fill="#B45309" stroke={GHIBLI_INK} strokeWidth="3.5" />
          <path d="M 0 -50 Q -36 -110 -58 -85 M 0 -50 Q 34 -120 62 -92 M 0 -50 Q -12 -130 14 -115" stroke="#4D7C0F" strokeWidth="9" strokeLinecap="round" fill="none" />
          <ellipse cx="-25" cy="-54" rx="48" ry="14" fill="#F8FAFC" />
        </g>
      </g>
    );
  }

  return (
    <g>
      {/* Frosted mango tree branch arching in from top-right */}
      <g transform="translate(880, 120)">
        <path d="M 240 -40 Q 80 35 -95 95" stroke="#78350F" strokeWidth="22" strokeLinecap="round" fill="none" />
        {[-70, -15, 45, 95].map((bx, idx) => (
          <ellipse
            key={idx}
            cx={bx}
            cy={78 - idx * 14}
            rx="44"
            ry="18"
            transform={`rotate(${-18 + idx * 10} ${bx} ${78 - idx * 14})`}
            fill={idx % 2 === 0 ? '#15803D' : '#65A30D'}
            stroke="#E0F2FE"
            strokeWidth="3"
          />
        ))}
      </g>
    </g>
  );
};

/**
 * S04: Atap Baja Ringan (NO_CHARACTER — 10.0s)
 * Suburban Indonesian house with sagging light-steel roof truss holding 40cm wet snow + falling clay tiles.
 */
const renderS04AtapBajaRingan = ({ layer, frame, fps, uid }: SaljuLayerProps) => {
  const tSec = frame / fps;
  const sag = interpolate(tSec, [1.5, 7.8], [4, 52], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const tileDrop = interpolate(tSec, [7.3, 8.8], [0, 480], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const stressGlow = 0.35 + 0.65 * Math.abs(Math.sin(frame * 0.25));

  if (layer === 'far') {
    return (
      <g>
        <linearGradient id={`${uid}_sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#334155" />
          <stop offset="55%" stopColor="#64748B" />
          <stop offset="100%" stopColor="#CBD5E1" />
        </linearGradient>
        <rect width="1080" height="1920" fill={`url(#${uid}_sky)`} />
        <Cumulus9x16 x={280} y={320} scale={1.2} mainFill="#94A3B8" shadowFill="#475569" />
      </g>
    );
  }

  if (layer === 'mid') {
    return (
      <g>
        {/* Snowy complex street */}
        <rect x="0" y="1320" width="1080" height="600" fill="#E2E8F0" />
        {/* Suburban Indonesian Komplek House */}
        <g transform="translate(540, 960)">
          <rect x="-410" y="-20" width="820" height="440" fill="#FFFBEB" stroke={GHIBLI_INK} strokeWidth="5" />
          {/* Cream facade pillars & dark wood door */}
          <rect x="-320" y="60" width="210" height="180" rx="8" fill="#BAE6FD" opacity="0.65" stroke={GHIBLI_INK} strokeWidth="4" />
          <rect x="85" y="75" width="175" height="345" rx="6" fill="#78350F" stroke={GHIBLI_INK} strokeWidth="4" />

          {/* Exposed Light-Steel Truss (Baja Ringan) Cutaway under Roof */}
          <path
            d={`M -440 -20 Q 0 ${-265 + sag * 0.7} 440 -20 Z`}
            fill="#1E293B"
            stroke={GHIBLI_INK}
            strokeWidth="5"
          />
          {/* Steel truss web struts bending inward */}
          <g stroke="#CBD5E1" strokeWidth="7" strokeLinecap="round">
            <line x1="-380" y1="-25" x2="-210" y2={-130 + sag * 0.5} />
            <line x1="-210" y1={-130 + sag * 0.5} x2="-90" y2="-25" />
            <line x1="-90" y1="-25" x2="0" y2={-225 + sag * 0.8} />
            <line x1="0" y1={-225 + sag * 0.8} x2="90" y2="-25" />
            <line x1="90" y1="-25" x2="210" y2={-130 + sag * 0.5} />
            <line x1="210" y1={-130 + sag * 0.5} x2="380" y2="-25" />
          </g>
          {/* Red Structural Stress Glow pulsing at apex */}
          <circle cx="0" cy={-165 + sag * 0.7} r="95" fill="#EF4444" opacity={stressGlow * 0.42} />

          {/* Sagging Clay Tiles & Massive 40cm Wet Snow Pack */}
          <path
            d={`M -470 -10 Q 0 ${-310 + sag * 1.1} 470 -10`}
            stroke="#B45309"
            strokeWidth="26"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d={`M -475 -26 Q 0 ${-395 + sag} 475 -26 Q 240 ${-275 + sag * 1.15} 0 ${-290 + sag * 1.2} Q -240 ${-275 + sag * 1.15} -475 -26 Z`}
            fill="#FFFFFF"
            stroke="#BAE6FD"
            strokeWidth="4"
          />

          {/* Falling Clay Roof Tiles + Clumps after 7.3s */}
          {tileDrop > 0 && (
            <g transform={`translate(-310, ${20 + tileDrop}) rotate(${tileDrop * 0.4})`}>
              <rect x="-24" y="-12" width="48" height="24" rx="4" fill="#B45309" stroke={GHIBLI_INK} strokeWidth="3" />
              <rect x="38" y="-42" width="42" height="22" rx="4" fill="#DC2626" stroke={GHIBLI_INK} strokeWidth="3" />
            </g>
          )}
        </g>
      </g>
    );
  }

  return (
    <g>
      {/* Heavy foreground roof gutter with sharp hanging icicles */}
      <rect x="0" y="150" width="1080" height="28" fill="#475569" />
      <FrostedIcicleRow y={178} xStart={20} xEnd={1050} step={52} />
    </g>
  );
};

/**
 * S05: Tol Lumpuh Black Ice (NO_CHARACTER — 10.0s)
 * Elevated Jakarta toll road with glossy black-ice reflection, tilted MPV & bikes, blinking hazard lights.
 */
const renderS05TolLumpuh = ({ layer, frame, fps, uid }: SaljuLayerProps) => {
  const tSec = frame / fps;
  const skidSlide = interpolate(tSec, [5.8, 7.8], [0, 75], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const hazardOn = Math.floor(frame / 9) % 2 === 0;

  if (layer === 'far') {
    return (
      <g>
        <linearGradient id={`${uid}_sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#334155" />
          <stop offset="60%" stopColor="#94A3B8" />
          <stop offset="100%" stopColor="#E2E8F0" />
        </linearGradient>
        <rect width="1080" height="1920" fill={`url(#${uid}_sky)`} />
        {/* Foggy Sudirman / Toll city towers */}
        <g opacity="0.48" fill="#475569">
          <rect x="90" y="450" width="135" height="460" />
          <rect x="275" y="360" width="160" height="550" />
          <rect x="650" y="410" width="150" height="500" />
          <rect x="850" y="490" width="135" height="420" />
        </g>
      </g>
    );
  }

  if (layer === 'mid') {
    return (
      <g>
        {/* Elevated toll highway concrete parapet */}
        <path d="M 0 820 L 1080 860 L 1080 1920 L 0 1920 Z" fill="#1E293B" />
        <rect x="0" y="810" width="1080" height="58" fill="#CBD5E1" stroke={GHIBLI_INK} strokeWidth="4" />
        {/* Glossy Black Ice Sheet Sheen */}
        <polygon points="0,875 1080,875 1080,1920 0,1920" fill="#0F172A" opacity="0.55" />
        <polygon points="180,890 460,890 220,1620 -80,1620" fill="#BAE6FD" opacity="0.22" />
        <polygon points="620,890 920,890 790,1620 480,1620" fill="#7DD3FC" opacity="0.18" />

        {/* Stranded Family MPV Sliding Sideways + Blinking Amber Hazards */}
        <g transform={`translate(${410 + skidSlide}, 1110) rotate(${11 + skidSlide * 0.08})`}>
          <ellipse cx="0" cy="115" rx="235" ry="26" fill="rgba(14, 165, 233, 0.25)" />
          <path d="M -205 18 L -145 -82 L 95 -82 L 175 -16 L 210 22 L 210 92 L -205 92 Z" fill="#E2E8F0" stroke={GHIBLI_INK} strokeWidth="5" />
          <rect x="-132" y="-66" width="198" height="68" rx="8" fill="#38BDF8" opacity="0.72" stroke="#0F172A" strokeWidth="3" />
          <circle cx="-125" cy="96" r="38" fill="#0F172A" stroke="#94A3B8" strokeWidth="5" />
          <circle cx="125" cy="96" r="38" fill="#0F172A" stroke="#94A3B8" strokeWidth="5" />
          {/* Red Brake & Amber Hazard Lights */}
          <rect x="-204" y="22" width="22" height="32" rx="4" fill="#EF4444" />
          {hazardOn && (
            <>
              <circle cx="-192" cy="58" r="24" fill="#F59E0B" opacity="0.88" />
              <circle cx="198" cy="52" r="24" fill="#F59E0B" opacity="0.88" />
            </>
          )}
        </g>

        {/* Fallen / Skidding Motorbike on Black Ice */}
        <g transform={`translate(${760 - skidSlide * 0.4}, 1265) rotate(-24)`}>
          <ellipse cx="0" cy="48" rx="95" ry="18" fill={GHIBLI_CEL_SHADOW} />
          <circle cx="-46" cy="24" r="26" fill="#0F172A" stroke="#64748B" strokeWidth="4" />
          <circle cx="48" cy="24" r="26" fill="#0F172A" stroke="#64748B" strokeWidth="4" />
          <path d="M -60 8 L 0 -32 L 58 10 Z" fill="#EF4444" stroke={GHIBLI_INK} strokeWidth="3.5" />
        </g>
      </g>
    );
  }

  return (
    <g>
      {/* Frosted green highway sign upper-left */}
      <g transform="translate(185, 305)">
        <rect x="-155" y="-42" width="310" height="92" rx="12" fill="#065F46" stroke="#E2E8F0" strokeWidth="4" />
        <text x="0" y="14" fill="#FFFFFF" fontSize="24" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
          TOL DALAM KOTA
        </text>
        <path d="M -160 -42 Q 0 -64 160 -42 Z" fill="#FFFFFF" opacity="0.85" />
      </g>
    </g>
  );
};

/**
 * S06: Blackout PLN (WITH_CHARACTER — 10.0s)
 * Night snowy house: PLN pole sparks bright blue at 2.4s then sudden room blackout leaving only warm flickering candle + thermos.
 */
const renderS06BlackoutPln = ({ layer, frame, fps, uid }: SaljuLayerProps) => {
  const tSec = frame / fps;
  const isSparking = tSec >= 2.2 && tSec <= 3.1;
  const isBlackout = tSec >= 2.75 && !(tSec >= 2.85 && tSec <= 2.95);
  const candleFlicker = 0.85 + 0.15 * Math.sin(frame * 0.45);

  if (layer === 'far') {
    return (
      <g>
        <rect width="1080" height="1920" fill="#020617" />
        {/* Dark snowy houses outside + PLN utility pole with transformer box */}
        <g transform="translate(700, 740)">
          <rect x="-16" y="-260" width="32" height="520" fill="#334155" />
          <rect x="-78" y="-190" width="156" height="16" fill="#475569" />
          <rect x="-38" y="-140" width="76" height="90" rx="6" fill="#475569" stroke="#1E293B" strokeWidth="3" />
          {/* Electrical Blue Arc Sparks at 2.4s */}
          {isSparking && (
            <g transform="translate(0, -160)">
              <circle cx="0" cy="0" r={45 + Math.sin(frame * 1.9) * 18} fill="#38BDF8" opacity="0.65" />
              <polygon points="-12,-35 8,-8 -6,6 24,38 -18,10 -4,-6" fill="#FEF08A" />
            </g>
          )}
        </g>
      </g>
    );
  }

  if (layer === 'mid') {
    return (
      <g>
        {/* Indoor Wall (lit bright cream before 2.75s, dark indigo blackout after!) */}
        <path
          d="M 0 0 L 1080 0 L 1080 1920 L 0 1920 Z M 240 360 L 840 360 L 840 860 L 240 860 Z"
          fillRule="evenodd"
          fill={isBlackout ? '#0F172A' : '#FDE68A'}
        />
        <rect x="230" y="350" width="620" height="520" fill="none" stroke="#1E293B" strokeWidth="18" rx="6" />
        <line x1="540" y1="350" x2="540" y2="870" stroke="#1E293B" strokeWidth="10" />

        {/* Wooden Side Table with Thermos & Flickering Warm Candle */}
        <g transform="translate(830, 1265)">
          <ellipse cx="0" cy="-60" rx="185" ry="155" fill="#F59E0B" opacity={isBlackout ? 0.24 * candleFlicker : 0.08} />
          <rect x="-150" y="0" width="280" height="24" rx="6" fill="#78350F" stroke={GHIBLI_INK} strokeWidth="3.5" />
          {/* Hot Water Thermos */}
          <rect x="-95" y="-96" width="54" height="96" rx="10" fill="#DC2626" stroke={GHIBLI_INK} strokeWidth="3" />
          <rect x="-86" y="-114" width="36" height="20" rx="5" fill="#CBD5E1" />
          {/* Wax Candle + Flame */}
          <rect x="35" y="-58" width="24" height="58" rx="4" fill="#FFFBEB" stroke="#94A3B8" strokeWidth="2" />
          <path
            d={`M 47 -86 Q ${57 + Math.sin(frame * 0.4) * 4} -68 47 -58 Q ${37 + Math.sin(frame * 0.4) * 4} -68 47 -86 Z`}
            fill="#FACC15"
            opacity={candleFlicker}
          />
        </g>

        {/* Ambient Candlelight Warmth vs Blackout Darkness */}
        {isBlackout && (
          <radialGradient id={`${uid}_candle_v`} cx="75%" cy="66%" r="58%">
            <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.22" />
            <stop offset="55%" stopColor="#020617" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#020617" stopOpacity="0.62" />
          </radialGradient>
        )}
        {isBlackout && <rect width="1080" height="1920" fill={`url(#${uid}_candle_v)`} pointerEvents="none" />}
      </g>
    );
  }

  return (
    <g>
      {isSparking && <rect x="240" y="360" width="600" height="500" fill="#38BDF8" opacity="0.22" />}
      <FrostedIcicleRow y={362} xStart={245} xEnd={835} step={42} />
    </g>
  );
};

export const renderSaljuChapter1to2 = (
  sceneId: string,
  props: SaljuLayerProps
): React.ReactNode | null => {
  switch (sceneId) {
    case 's01_hook_atap_ambruk':
      return renderS01HookAtapAmbruk(props);
    case 's02_jakarta_putih':
      return renderS02JakartaPutih(props);
    case 's03_konten_hipotermia':
      return renderS03KontenHipotermia(props);
    case 's04_atap_baja_ringan':
      return renderS04AtapBajaRingan(props);
    case 's05_tol_lumpuh_black_ice':
      return renderS05TolLumpuh(props);
    case 's06_blackout_pln':
      return renderS06BlackoutPln(props);
    default:
      return null;
  }
};
