import React from 'react';
import { GHIBLI_PALETTE } from './ghibliPalette';

/**
 * Hand-painted gouache & dry-brush paper texture overlay for A8 Studio Ghibli look.
 */
export const GhibliGouacheTexture: React.FC<{ idPrefix: string; opacity?: number }> = ({
  idPrefix,
  opacity = 0.055,
}) => {
  const filterId = `${idPrefix}_gouache`;
  return (
    <g pointerEvents="none">
      <defs>
        <filter id={filterId} x="0%" y="0%" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.72" numOctaves="3" seed="17" result="grain" />
          <feColorMatrix type="saturate" values="0.18" in="grain" result="softGrain" />
        </filter>
      </defs>
      <rect
        width="1080"
        height="1920"
        filter={`url(#${filterId})`}
        opacity={opacity}
        style={{ mixBlendMode: 'multiply' }}
      />
    </g>
  );
};

/**
 * Towering billowing Ghibli cumulus clouds drifting gently in coastal breeze.
 */
export const GhibliCumulusClouds: React.FC<{
  frame: number;
  baseY?: number;
  speed?: number;
  tint?: 'day' | 'sunset';
}> = ({ frame, baseY = 520, speed = 0.65, tint = 'day' }) => {
  const driftA = ((frame * speed) % 1400) - 220;
  const driftB = ((frame * speed * 0.62 + 650) % 1480) - 240;
  const fillTop = tint === 'sunset' ? '#FFF7ED' : GHIBLI_PALETTE.cloudWhite;
  const fillMid = tint === 'sunset' ? '#FDBA74' : GHIBLI_PALETTE.cloudCream;
  const fillShade = tint === 'sunset' ? '#F472B6' : GHIBLI_PALETTE.cloudShadow;

  const renderTowerCloud = (cx: number, cy: number, sc: number, key: string) => (
    <g key={key} transform={`translate(${cx}, ${cy}) scale(${sc})`}>
      {/* Cool lavender-blue / rose cloud base shadow */}
      <ellipse cx="0" cy="46" rx="220" ry="52" fill={fillShade} opacity="0.9" />
      <circle cx="-125" cy="14" r="78" fill={fillShade} />
      <circle cx="130" cy="20" r="72" fill={fillShade} />
      {/* Sunlit cream-white billowing cumulus puffs */}
      <circle cx="-118" cy="0" r="82" fill={fillMid} />
      <circle cx="118" cy="4" r="76" fill={fillMid} />
      <circle cx="-38" cy="-48" r="102" fill={fillTop} />
      <circle cx="52" cy="-76" r="96" fill={fillTop} />
      <circle cx="18" cy="-145" r="70" fill={fillTop} />
      <circle cx="-165" cy="24" r="56" fill={fillTop} />
      <circle cx="168" cy="26" r="52" fill={fillTop} />
    </g>
  );

  return (
    <g pointerEvents="none">
      {renderTowerCloud(driftB, baseY - 60, 0.92, 'cloud_far_1')}
      {renderTowerCloud(driftA + 280, baseY + 25, 1.15, 'cloud_mid_1')}
      {renderTowerCloud(driftA - 520, baseY + 55, 0.85, 'cloud_mid_2')}
    </g>
  );
};

/**
 * Sparkling turquoise-to-cobalt Ghibli ocean with sunlit ripples and foaming surf.
 */
export const GhibliOceanLayer: React.FC<{
  frame: number;
  horizonY: number;
  height?: number;
  sunset?: boolean;
}> = ({ frame, horizonY, height = 380, sunset = false }) => {
  const waveT = frame * 0.075;
  const sparkleShift = Math.sin(waveT) * 14;

  return (
    <g>
      <defs>
        <linearGradient id={`seaGrad_${sunset ? 'sun' : 'day'}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={sunset ? '#0284C7' : GHIBLI_PALETTE.seaDeep} />
          <stop offset="45%" stopColor={sunset ? '#0EA5E9' : GHIBLI_PALETTE.seaMid} />
          <stop offset="100%" stopColor={sunset ? '#38BDF8' : GHIBLI_PALETTE.seaTurquoise} />
        </linearGradient>
      </defs>

      <rect
        x="-80"
        y={horizonY}
        width="1240"
        height={height}
        fill={`url(#seaGrad_${sunset ? 'sun' : 'day'})`}
      />

      {/* Sunlit ocean shimmer path */}
      {[0, 1, 2, 3, 4, 5, 6].map((idx) => (
        <ellipse
          key={idx}
          cx={620 + sparkleShift * (idx % 2 === 0 ? 1 : -0.7) + (idx - 3) * 28}
          cy={horizonY + 24 + idx * 32}
          rx={140 - idx * 14}
          ry={4.5}
          fill={sunset ? '#FEF08A' : '#FFFFFF'}
          opacity={0.58 - idx * 0.06}
        />
      ))}

      {/* Gentle hand-painted foaming wave crests */}
      {[0, 1, 2].map((wIdx) => {
        const yOff = horizonY + 65 + wIdx * 68;
        const dx = Math.sin(waveT + wIdx * 1.4) * 24;
        return (
          <path
            key={wIdx}
            d={`M ${-60 + dx} ${yOff} Q ${180 + dx} ${yOff - 12} 420 ${yOff} T 920 ${yOff} T 1180 ${yOff}`}
            fill="none"
            stroke={sunset ? '#FED7AA' : GHIBLI_PALETTE.seaFoam}
            strokeWidth={4 - wIdx * 0.6}
            strokeLinecap="round"
            opacity={0.55 - wIdx * 0.1}
          />
        );
      })}
    </g>
  );
};

/**
 * Swaying Ghibli tropical coconut palm tree responding continuously to coastal wind.
 */
export const GhibliPalmTree: React.FC<{
  x: number;
  y: number;
  scale?: number;
  frame: number;
  flip?: boolean;
}> = ({ x, y, scale = 1, frame, flip = false }) => {
  const sway = Math.sin(frame * 0.075 + x * 0.01) * 4.5;
  return (
    <g transform={`translate(${x}, ${y}) scale(${(flip ? -1 : 1) * scale}, ${scale})`}>
      {/* Curved warm timber trunk */}
      <path
        d={`M 0 0 Q ${18 + sway * 0.4} -110 ${42 + sway} -215`}
        stroke="#784212"
        strokeWidth="18"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d={`M -2 0 Q ${16 + sway * 0.4} -110 ${40 + sway} -215`}
        stroke="#A05A2C"
        strokeWidth="7"
        fill="none"
        strokeLinecap="round"
      />
      {/* Lush green swaying palm fronds */}
      <g transform={`translate(${42 + sway}, -215) rotate(${sway * 0.9})`}>
        {[
          { rot: -145, len: 105, c: GHIBLI_PALETTE.leafDeep },
          { rot: -95, len: 98, c: GHIBLI_PALETTE.leafMid },
          { rot: -35, len: 110, c: GHIBLI_PALETTE.leafBright },
          { rot: 18, len: 108, c: GHIBLI_PALETTE.leafMid },
          { rot: 68, len: 92, c: GHIBLI_PALETTE.leafDeep },
        ].map((frond, idx) => (
          <g key={idx} transform={`rotate(${frond.rot + Math.sin(frame * 0.1 + idx) * 3})`}>
            <path
              d={`M 0 0 Q ${frond.len * 0.52} -28 ${frond.len} 8 Q ${frond.len * 0.52} 6 0 0 Z`}
              fill={frond.c}
              stroke="#14532D"
              strokeWidth="2"
            />
          </g>
        ))}
        {/* Coconuts */}
        <circle cx="-6" cy="8" r="8" fill="#713F12" />
        <circle cx="8" cy="10" r="8" fill="#854D0E" />
      </g>
    </g>
  );
};

/**
 * Drifting sunlit green leaves / blossom petals carried across frame by sea wind.
 */
export const GhibliWindLeaves: React.FC<{
  frame: number;
  count?: number;
  color?: string;
}> = ({ frame, count = 14, color = GHIBLI_PALETTE.leafBright }) => (
  <g pointerEvents="none">
    {Array.from({ length: count }).map((_, i) => {
      const seedX = ((i * 211 + 37) % 100) / 100;
      const seedY = ((i * 157 + 61) % 100) / 100;
      const x = ((seedX * 1200 + frame * (3.2 + (i % 3) * 1.1)) % 1260) - 90;
      const y =
        ((seedY * 1400 + frame * (0.85 + (i % 2) * 0.5) + Math.sin(frame * 0.08 + i) * 38) % 1560) +
        180;
      const rot = (frame * (2.6 + (i % 4)) + i * 42) % 360;
      return (
        <ellipse
          key={i}
          cx={x}
          cy={y}
          rx={9 + (i % 3) * 2}
          ry={4.5}
          fill={i % 2 === 0 ? color : '#FEF08A'}
          opacity={0.76}
          transform={`rotate(${rot} ${x} ${y})`}
        />
      );
    })}
  </g>
);
