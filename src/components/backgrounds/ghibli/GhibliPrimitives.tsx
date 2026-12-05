import React from 'react';
import { SceneBgProps } from '../Act1CityScenes';

export type GhibliTimeOfDay = 'day' | 'sunset' | 'overcast' | 'night';

export const GHIBLI_CEL_SHADOW = 'rgba(30, 58, 138, 0.22)';
export const GHIBLI_INK = '#2B2118';

/**
 * Reusable SVG defs for A8 Studio Ghibli backgrounds:
 * - Subtle gouache/paper grain texture filter
 * - Deep day sky (#1D6FA5 -> #38BDF8 -> #E0F2FE)
 * - Golden sunset sky (#F59E0B -> #FB923C -> #FEF3C7)
 * - Overcast & indigo night gradients
 */
export const GhibliPaperDefs: React.FC<{ uid: string }> = ({ uid }) => (
  <defs>
    <filter id={`${uid}_paper`} x="0%" y="0%" width="100%" height="100%">
      <feTurbulence
        type="fractalNoise"
        baseFrequency="0.65"
        numOctaves="2"
        seed="7"
        result="noise"
      />
      <feColorMatrix
        type="matrix"
        values="0 0 0 0 0.98  0 0 0 0 0.95  0 0 0 0 0.88  0 0 0 0.055 0"
        in="noise"
        result="grain"
      />
      <feComposite in="grain" in2="SourceGraphic" operator="over" />
    </filter>

    <linearGradient id={`${uid}_sky_day`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#1D6FA5" />
      <stop offset="56%" stopColor="#38BDF8" />
      <stop offset="100%" stopColor="#E0F2FE" />
    </linearGradient>

    <linearGradient id={`${uid}_sky_sunset`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#F59E0B" />
      <stop offset="52%" stopColor="#FB923C" />
      <stop offset="100%" stopColor="#FEF3C7" />
    </linearGradient>

    <linearGradient id={`${uid}_sky_overcast`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#3B4D70" />
      <stop offset="55%" stopColor="#64748B" />
      <stop offset="100%" stopColor="#CBD5E1" />
    </linearGradient>

    <linearGradient id={`${uid}_sky_night`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#0F172A" />
      <stop offset="55%" stopColor="#1E3A8A" />
      <stop offset="100%" stopColor="#334155" />
    </linearGradient>

    <linearGradient id={`${uid}_godray`} x1="0.8" y1="0" x2="0.2" y2="1">
      <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.42" />
      <stop offset="58%" stopColor="#FEF9C3" stopOpacity="0.14" />
      <stop offset="100%" stopColor="#FEF9C3" stopOpacity="0" />
    </linearGradient>
  </defs>
);

export const GhibliCumulus: React.FC<{
  x: number;
  y: number;
  scale?: number;
  tone?: GhibliTimeOfDay;
}> = ({ x, y, scale = 1, tone = 'day' }) => {
  const shadowFill =
    tone === 'sunset'
      ? '#FDBA74'
      : tone === 'overcast'
      ? '#94A3B8'
      : tone === 'night'
      ? '#334155'
      : '#BFDBFE';
  const mainFill =
    tone === 'sunset'
      ? '#FFFBEB'
      : tone === 'overcast'
      ? '#E2E8F0'
      : tone === 'night'
      ? '#475569'
      : '#FFFFFF';

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <g fill={shadowFill} opacity="0.65" transform="translate(8, 16)">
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
};

export const GhibliSkyBackdrop: React.FC<{
  uid: string;
  frame: number;
  tone?: GhibliTimeOfDay;
  godRays?: boolean;
}> = ({ uid, frame, tone = 'day', godRays = true }) => {
  const driftA = (frame * 0.45) % 2400;
  const driftB = (frame * 0.28 + 900) % 2400;
  const rayPulse = 0.72 + 0.28 * Math.sin(frame / 28);

  return (
    <g>
      <rect width="1920" height="1080" fill={`url(#${uid}_sky_${tone})`} />
      {tone === 'night' && (
        <g fill="#FEF9C3">
          {[
            [180, 120, 2.5],
            [420, 85, 2],
            [680, 150, 3],
            [940, 90, 2],
            [1260, 130, 2.5],
            [1580, 95, 3],
            [1790, 170, 2],
          ].map(([sx, sy, sr], idx) => (
            <circle
              key={idx}
              cx={sx}
              cy={sy}
              r={sr}
              opacity={0.45 + 0.45 * Math.sin(frame / 18 + idx)}
            />
          ))}
          <circle cx="1580" cy="190" r="52" fill="#FEF08A" opacity="0.92" />
        </g>
      )}
      {tone === 'sunset' && (
        <circle cx="1460" cy="360" r="118" fill="#FEF08A" opacity="0.82" />
      )}
      {tone === 'day' && (
        <circle cx="1560" cy="180" r="88" fill="#FEF9C3" opacity="0.88" />
      )}
      <GhibliCumulus x={-220 + driftA} y={190} scale={1.15} tone={tone} />
      <GhibliCumulus x={-260 + driftB} y={310} scale={0.85} tone={tone} />
      <GhibliCumulus x={180 + driftA * 0.65} y={145} scale={0.78} tone={tone} />
      {godRays && tone !== 'night' && (
        <g opacity={rayPulse}>
          <polygon points="1240,0 1620,0 1120,1080 620,1080" fill={`url(#${uid}_godray)`} />
          <polygon points="1540,0 1840,0 1480,1080 1180,1080" fill={`url(#${uid}_godray)`} />
        </g>
      )}
    </g>
  );
};

export const GhibliForegroundFraming: React.FC<{
  frame: number;
  variant?: 'foliage' | 'curtain' | 'railing' | 'rain_glass';
}> = ({ frame, variant = 'foliage' }) => {
  const swayA = Math.sin(frame / 22) * 8;
  const swayB = Math.cos(frame / 26) * 6;

  if (variant === 'curtain') {
    return (
      <g opacity="0.72">
        <path
          d={`M 0 0 L 145 0 Q ${128 + swayA} 540 165 1080 L 0 1080 Z`}
          fill="#FFFBEB"
        />
        <path
          d={`M 1920 0 L 1775 0 Q ${1792 - swayB} 540 1755 1080 L 1920 1080 Z`}
          fill="#FEF3C7"
        />
      </g>
    );
  }

  if (variant === 'railing') {
    return (
      <g opacity="0.45">
        <rect x="0" y="990" width="1920" height="24" fill="#1E293B" />
        {[120, 520, 960, 1400, 1800].map((rx) => (
          <rect key={rx} x={rx} y="1000" width="22" height="80" fill="#0F172A" />
        ))}
      </g>
    );
  }

  if (variant === 'rain_glass') {
    return (
      <g opacity="0.32" stroke="#E0F2FE" strokeWidth="3" strokeLinecap="round">
        {[0, 1, 2, 3, 4, 5, 6].map((idx) => {
          const rx = 180 + idx * 260;
          const ry = ((frame * 14 + idx * 170) % 1160) - 80;
          return <line key={idx} x1={rx} y1={ry} x2={rx - 18} y2={ry + 62} />;
        })}
      </g>
    );
  }

  return (
    <g>
      {/* Left swaying leaves */}
      <g transform={`translate(-18, -12) rotate(${swayA * 0.35})`}>
        <ellipse cx="95" cy="90" rx="115" ry="42" fill="#15803D" opacity="0.72" />
        <ellipse cx="145" cy="145" rx="95" ry="34" fill="#22C55E" opacity="0.62" />
      </g>
      {/* Right swaying leaves */}
      <g transform={`translate(1938, -10) rotate(${-swayB * 0.35})`}>
        <ellipse cx="-95" cy="95" rx="115" ry="42" fill="#15803D" opacity="0.72" />
        <ellipse cx="-145" cy="150" rx="95" ry="34" fill="#22C55E" opacity="0.62" />
      </g>
    </g>
  );
};

export const GhibliWomanSilhouette: React.FC<{
  x: number;
  y: number;
  scale?: number;
  topColor?: string;
  skirtColor?: string;
  hairColor?: string;
  facing?: 1 | -1;
}> = ({
  x,
  y,
  scale = 1,
  topColor = '#38BDF8',
  skirtColor = '#1E293B',
  hairColor = '#2B2118',
  facing = 1,
}) => (
  <g transform={`translate(${x}, ${y}) scale(${scale * facing}, ${scale})`}>
    <ellipse cx="0" cy="176" rx="34" ry="8" fill={GHIBLI_CEL_SHADOW} />
    {/* Modest legs & skirt/trousers */}
    <rect x="-15" y="106" width="12" height="66" rx="5" fill="#E5B496" />
    <rect x="4" y="106" width="12" height="66" rx="5" fill="#E5B496" />
    <path d="M -24 54 L 24 54 L 30 132 L -30 132 Z" fill={skirtColor} stroke={GHIBLI_INK} strokeWidth="2.5" />
    {/* Modest top / cardigan */}
    <path d="M -26 -6 Q 0 -14 26 -6 L 24 58 L -24 58 Z" fill={topColor} stroke={GHIBLI_INK} strokeWidth="2.5" />
    {/* Head & hair */}
    <circle cx="0" cy="-34" r="21" fill="#F2C5A8" stroke={GHIBLI_INK} strokeWidth="2.5" />
    <path
      d="M -24 -36 C -26 -62 26 -62 24 -36 L 26 2 Q 0 -10 -26 2 Z"
      fill={hairColor}
    />
  </g>
);

export const renderGouachePaperWash = (uid: string) => (
  <rect
    width="1920"
    height="1080"
    fill="transparent"
    filter={`url(#${uid}_paper)`}
    opacity="0.95"
  />
);

export type GhibliBuilderProps = SceneBgProps & { uid: string };
