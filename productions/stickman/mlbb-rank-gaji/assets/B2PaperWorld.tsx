import React from 'react';
import { B2_PALETTE } from './b2Palette';

export interface B2SubtitleCue {
  id: string;
  startSec: number;
  endSec: number;
  line: number;
  text: string;
}

/**
 * Shared SVG definitions for B2-Colorful Hand-Drawn:
 * subtle organic ink wobble & warm textured cream paper fiber overlay.
 */
export const B2SvgDefs: React.FC = () => (
  <defs>
    <filter id="b2HandInk" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency="0.025" numOctaves="2" seed="7" result="noise" />
      <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.4" xChannelSelector="R" yChannelSelector="G" />
    </filter>
    <filter id="b2PaperGrain" x="0%" y="0%" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" seed="14" result="paperNoise" />
      <feColorMatrix
        type="matrix"
        values="0 0 0 0 0.85   0 0 0 0 0.80   0 0 0 0 0.71  0 0 0 0.08 0"
        in="paperNoise"
        result="tinted"
      />
      <feComposite in="tinted" in2="SourceGraphic" operator="over" />
    </filter>
  </defs>
);

export const B2PaperBackdrop: React.FC<{ darkWall?: boolean; tint?: string }> = ({
  darkWall = false,
  tint,
}) => (
  <g>
    <rect width="1080" height="1920" fill={darkWall ? B2_PALETTE.nightWall : tint ?? B2_PALETTE.paperBg} />
    <rect width="1080" height="1920" fill="transparent" filter="url(#b2PaperGrain)" opacity="0.9" />
  </g>
);

export const B2WoodFloor: React.FC<{ y?: number; dark?: boolean }> = ({
  y = 1320,
  dark = false,
}) => {
  const base = dark ? B2_PALETTE.woodDark : B2_PALETTE.woodLight;
  const line = dark ? '#56402F' : B2_PALETTE.woodMid;
  return (
    <g>
      <rect x="0" y={y} width="1080" height={1920 - y} fill={base} />
      <line x1="0" y1={y} x2="1080" y2={y} stroke={B2_PALETTE.inkDark} strokeWidth="3.5" filter="url(#b2HandInk)" />
      <line x1="0" y1={y - 26} x2="1080" y2={y - 26} stroke={B2_PALETTE.inkMedium} strokeWidth="2.2" filter="url(#b2HandInk)" />
      {[y + 56, y + 122, y + 194, y + 270, y + 356, y + 448].map((py) => (
        <line key={py} x1="0" y1={py} x2="1080" y2={py} stroke={line} strokeWidth="2.2" opacity="0.65" />
      ))}
    </g>
  );
};

export const B2CoffeeMug: React.FC<{ x: number; y: number; scale?: number; frame?: number; steam?: boolean }> = ({
  x,
  y,
  scale = 1,
  frame = 0,
  steam = true,
}) => {
  const drift = Math.sin(frame * 0.09) * 3;
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <ellipse cx="0" cy="4" rx="34" ry="7" fill={B2_PALETTE.shadowWarm} />
      {steam && (
        <g stroke={B2_PALETTE.inkSoft} strokeWidth="2" fill="none" opacity="0.45" strokeLinecap="round">
          <path d={`M -10 -46 Q ${-15 + drift} -60 -9 -72`} />
          <path d={`M 8 -48 Q ${13 - drift} -62 7 -76`} />
        </g>
      )}
      <path d="M 24 -28 C 44 -28 44 -4 23 -4" fill="none" stroke={B2_PALETTE.inkDark} strokeWidth="3" filter="url(#b2HandInk)" />
      <path d="M -26 -38 L -22 0 Q 0 7 22 0 L 26 -38 Z" fill={B2_PALETTE.paperLight} stroke={B2_PALETTE.inkDark} strokeWidth="3" filter="url(#b2HandInk)" />
      <ellipse cx="0" cy="-38" rx="26" ry="7" fill={B2_PALETTE.woodDark} stroke={B2_PALETTE.inkDark} strokeWidth="2.6" />
    </g>
  );
};

export type MlbbRankTier =
  | 'warrior'
  | 'elite'
  | 'master'
  | 'gm'
  | 'epic'
  | 'legend'
  | 'mythic'
  | 'honor'
  | 'glory'
  | 'immortal';

export const B2RankBadge: React.FC<{
  x: number;
  y: number;
  tier: MlbbRankTier;
  scale?: number;
  label?: string;
}> = ({ x, y, tier, scale = 1, label }) => {
  const colors: Record<MlbbRankTier, { fill: string; trim: string; gem: string }> = {
    warrior: { fill: '#CFA47E', trim: '#8F613F', gem: '#E8D5B8' },
    elite: { fill: '#B6C0CC', trim: '#6D7A8A', gem: '#E8EEF5' },
    master: { fill: '#E8CC88', trim: '#A87D36', gem: '#FAF1D6' },
    gm: { fill: '#A8CAD9', trim: '#4F778A', gem: '#E6F4FA' },
    epic: { fill: '#7EB29E', trim: '#3E6E5E', gem: '#F2DE94' },
    legend: { fill: '#E8C56E', trim: '#C46854', gem: '#7DC3DC' },
    mythic: { fill: '#DFBA74', trim: '#9B70A8', gem: '#C38AD4' },
    honor: { fill: '#DFBA74', trim: '#5B9BAE', gem: '#7AD8E6' },
    glory: { fill: '#E8C064', trim: '#C96E3D', gem: '#F28E46' },
    immortal: { fill: '#F2DC96', trim: '#9E8EC4', gem: '#7F94D6' },
  };
  const pal = colors[tier];
  const isDragonWing = tier === 'mythic' || tier === 'honor' || tier === 'glory' || tier === 'immortal';
  const hasWings = tier === 'legend' || isDragonWing;

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`} filter="url(#b2HandInk)">
      {/* Side wings / horns matching MLBB rank silhouettes */}
      {tier === 'elite' && (
        <path
          d="M -24 -16 Q -38 -30 -32 -36 Q -20 -32 -14 -24 M 24 -16 Q 38 -30 32 -36 Q 20 -32 14 -24"
          fill={pal.trim}
          stroke={B2_PALETTE.inkDark}
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
      )}
      {tier === 'gm' && (
        <path
          d="M -24 -20 L -32 -38 L -12 -28 M 24 -20 L 32 -38 L 12 -28"
          fill={pal.fill}
          stroke={B2_PALETTE.inkDark}
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
      )}
      {hasWings && (
        <path
          d={
            tier === 'immortal'
              ? 'M -24 -18 L -42 -36 L -34 -8 L -44 4 L -22 14 M 24 -18 L 42 -36 L 34 -8 L 44 4 L 22 14'
              : 'M -22 -14 L -38 -28 L -30 -2 L -20 10 M 22 -14 L 38 -28 L 30 -2 L 20 10'
          }
          fill={pal.trim}
          stroke={B2_PALETTE.inkDark}
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
      )}

      {/* Main crest body */}
      <path
        d={
          tier === 'master'
            ? 'M 0 -36 L 26 -24 L 30 4 L 0 36 L -30 4 L -26 -24 Z'
            : tier === 'epic'
            ? 'M 0 -42 L 10 -28 L 28 -22 L 24 14 L 0 38 L -24 14 L -28 -22 L -10 -28 Z'
            : 'M -28 -26 L 0 -38 L 28 -26 L 24 14 L 0 36 L -24 14 Z'
        }
        fill={pal.fill}
        stroke={B2_PALETTE.inkDark}
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      <path
        d="M -18 -18 L 0 -27 L 18 -18 L 15 9 L 0 24 L -15 9 Z"
        fill={pal.trim}
        opacity="0.28"
      />

      {/* Center prism / star gem */}
      {isDragonWing || tier === 'legend' ? (
        <polygon
          points="0,-17 11,-2 0,16 -11,-2"
          fill={pal.gem}
          stroke={B2_PALETTE.inkDark}
          strokeWidth="2.2"
        />
      ) : (
        <polygon
          points="0,-16 5,-4 17,-4 7,4 11,16 0,9 -11,16 -7,4 -17,-4 -5,-4"
          fill={pal.gem}
          stroke={B2_PALETTE.inkDark}
          strokeWidth="2"
        />
      )}

      {/* Immortal top radiant halo dot */}
      {tier === 'immortal' && (
        <circle cx="0" cy="-36" r="5" fill={B2_PALETTE.paperLight} stroke={B2_PALETTE.inkDark} strokeWidth="2.2" />
      )}

      {label && (
        <text
          x="0"
          y="58"
          textAnchor="middle"
          fontFamily="B2Caveat, Caveat, cursive"
          fontSize="26"
          fontWeight="700"
          fill={B2_PALETTE.inkDark}
        >
          {label}
        </text>
      )}
    </g>
  );
};

export const B2HandHeading: React.FC<{
  x: number;
  y: number;
  line1: string;
  line2?: string;
  accentColor?: string;
  size?: number;
  align?: 'start' | 'middle' | 'end';
  darkBg?: boolean;
}> = ({
  x,
  y,
  line1,
  line2,
  accentColor = B2_PALETTE.terracotta,
  size = 64,
  align = 'middle',
  darkBg = false,
}) => (
  <g transform={`translate(${x}, ${y})`}>
    <text
      x="0"
      y="0"
      textAnchor={align}
      fontFamily="B2Caveat, Caveat, cursive"
      fontSize={size}
      fontWeight="700"
      fill={darkBg ? B2_PALETTE.paperLight : B2_PALETTE.inkDark}
    >
      {line1}
    </text>
    {line2 && (
      <text
        x="0"
        y={size * 0.96}
        textAnchor={align}
        fontFamily="B2Caveat, Caveat, cursive"
        fontSize={size * 1.05}
        fontWeight="700"
        fill={accentColor}
      >
        {line2}
      </text>
    )}
  </g>
);

export const B2HandArrow: React.FC<{
  d: string;
  tipX: number;
  tipY: number;
  tipAngleDeg: number;
  color?: string;
  progress?: number;
}> = ({ d, tipX, tipY, tipAngleDeg, color = B2_PALETTE.inkMedium, progress = 1 }) => {
  if (progress <= 0.02) return null;
  return (
    <g opacity={Math.min(1, progress * 1.4)} filter="url(#b2HandInk)">
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeDasharray="420"
        strokeDashoffset={420 * (1 - Math.min(1, progress))}
      />
      {progress > 0.72 && (
        <g transform={`translate(${tipX}, ${tipY}) rotate(${tipAngleDeg})`}>
          <path d="M -12 -8 L 2 0 L -12 8" fill="none" stroke={color} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
    </g>
  );
};

interface B2IvoryCaptionsProps {
  cues: B2SubtitleCue[];
  currentSec: number;
  enabled?: boolean;
}

/**
 * B2 Portrait Compact Ivory Paper-Label Captions:
 * - Noto Sans Medium/SemiBold dark ink (#2F2A25)
 * - Compact ivory paper pill (#F7F3E9) with soft warm shadow
 * - Strictly single-line semantic phrases, zero karaoke / neon / caps
 * - Placed inside 9:16 portrait safe bounds (bottom: 390, left: 66, right: 128)
 */
export const B2IvoryCaptions: React.FC<B2IvoryCaptionsProps> = ({
  cues,
  currentSec,
  enabled = true,
}) => {
  if (!enabled) return null;
  const activeCue = cues.find((c) => currentSec >= c.startSec && currentSec <= c.endSec);
  if (!activeCue) return null;

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 390,
        left: 66,
        right: 126,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        pointerEvents: 'none',
        zIndex: 50,
      }}
    >
      <div
        style={{
          backgroundColor: B2_PALETTE.ivoryLabel,
          border: `2px solid ${B2_PALETTE.ivoryBorder}`,
          borderRadius: 18,
          padding: '15px 34px',
          boxShadow: '0 6px 18px rgba(47, 42, 37, 0.11)',
          maxWidth: '100%',
        }}
      >
        <span
          style={{
            display: 'block',
            whiteSpace: 'nowrap',
            fontFamily: 'B2NotoSans, "Noto Sans", sans-serif',
            fontSize: 52,
            fontWeight: 500,
            lineHeight: 1.2,
            letterSpacing: '-0.2px',
            color: B2_PALETTE.inkDark,
            textAlign: 'center',
          }}
        >
          {activeCue.text}
        </span>
      </div>
    </div>
  );
};
