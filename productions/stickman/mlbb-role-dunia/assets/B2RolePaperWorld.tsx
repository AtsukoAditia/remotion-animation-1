import React from 'react';
import { MlbbRoleKind, ROLE_B2_PALETTE } from './rolePalette';

export interface RoleSubtitleCue {
  id: string;
  sceneId: string;
  startSec: number;
  endSec: number;
  text: string;
  highlight: string[];
}

export const RoleB2SvgDefs: React.FC = () => (
  <defs>
    <filter id="b2RoleInk" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency="0.025" numOctaves="2" seed="11" result="noise" />
      <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.35" xChannelSelector="R" yChannelSelector="G" />
    </filter>
    <filter id="b2RolePaperGrain" x="0%" y="0%" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" seed="21" result="pNoise" />
      <feColorMatrix
        type="matrix"
        values="0 0 0 0 0.88   0 0 0 0 0.83   0 0 0 0 0.72  0 0 0 0.08 0"
        in="pNoise"
        result="tinted"
      />
      <feComposite in="tinted" in2="SourceGraphic" operator="over" />
    </filter>
  </defs>
);

export const RolePaperBackdrop: React.FC<{ tint?: string }> = ({ tint }) => (
  <g>
    <rect width="1080" height="1920" fill={tint ?? ROLE_B2_PALETTE.paperBg} />
    <rect width="1080" height="1920" fill="transparent" filter="url(#b2RolePaperGrain)" opacity="0.95" />
  </g>
);

export const RoleWoodFloor: React.FC<{ y?: number }> = ({ y = 1320 }) => (
  <g>
    <rect x="0" y={y} width="1080" height={1920 - y} fill={ROLE_B2_PALETTE.woodWarm} />
    <line x1="0" y1={y} x2="1080" y2={y} stroke={ROLE_B2_PALETTE.inkLine} strokeWidth="3.5" filter="url(#b2RoleInk)" />
    {[y + 58, y + 128, y + 206, y + 292, y + 385].map((py) => (
      <line key={py} x1="0" y1={py} x2="1080" y2={py} stroke={ROLE_B2_PALETTE.woodMid} strokeWidth="2.2" opacity="0.6" />
    ))}
  </g>
);

export const RoleEmblemBadge: React.FC<{
  x: number;
  y: number;
  role: Exclude<MlbbRoleKind, 'narrator'>;
  scale?: number;
  label?: string;
}> = ({ x, y, role, scale = 1, label }) => {
  const map: Record<Exclude<MlbbRoleKind, 'narrator'>, { fill: string; stroke: string; short: string }> = {
    roamer: { fill: ROLE_B2_PALETTE.pastelEmerald, stroke: ROLE_B2_PALETTE.accentEmerald, short: 'ROAM' },
    jungler: { fill: ROLE_B2_PALETTE.pastelGold, stroke: ROLE_B2_PALETTE.accentGold, short: 'JGL' },
    marksman: { fill: ROLE_B2_PALETTE.pastelCoral, stroke: ROLE_B2_PALETTE.accentCoral, short: 'MM' },
    exp: { fill: '#F9E4D4', stroke: ROLE_B2_PALETTE.accentCoral, short: 'EXP' },
    mid: { fill: ROLE_B2_PALETTE.pastelPurple, stroke: ROLE_B2_PALETTE.accentPurple, short: 'MID' },
  };
  const cfg = map[role];

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`} filter="url(#b2RoleInk)">
      <circle cx="0" cy="0" r="34" fill={cfg.fill} stroke={ROLE_B2_PALETTE.inkLine} strokeWidth="3" />
      <circle cx="0" cy="0" r="27" fill="none" stroke={cfg.stroke} strokeWidth="2.5" />
      <text
        x="0"
        y="7"
        textAnchor="middle"
        fontFamily="RoleNoto, sans-serif"
        fontSize="19"
        fontWeight="800"
        fill={ROLE_B2_PALETTE.inkLine}
      >
        {cfg.short}
      </text>
      {label && (
        <text
          x="0"
          y="58"
          textAnchor="middle"
          fontFamily="RoleCaveat, cursive"
          fontSize="28"
          fontWeight="700"
          fill={ROLE_B2_PALETTE.inkLine}
        >
          {label}
        </text>
      )}
    </g>
  );
};

export const RoleHandHeading: React.FC<{
  x: number;
  y: number;
  line1: string;
  line2?: string;
  accent?: string;
  size?: number;
}> = ({ x, y, line1, line2, accent = ROLE_B2_PALETTE.accentCoral, size = 56 }) => (
  <g transform={`translate(${x}, ${y})`}>
    <text x="0" y="0" textAnchor="middle" fontFamily="RoleCaveat, cursive" fontSize={size} fontWeight="700" fill={ROLE_B2_PALETTE.inkLine}>
      {line1}
    </text>
    {line2 && (
      <text x="0" y={size * 0.96} textAnchor="middle" fontFamily="RoleCaveat, cursive" fontSize={size * 1.04} fontWeight="700" fill={accent}>
        {line2}
      </text>
    )}
  </g>
);

export const RoleHudSafeOverlay: React.FC<{
  topLeft: string;
  topRight: string;
  statusLevel?: 'gold' | 'emerald' | 'normal';
  floatingLabel?: string;
  floatingTone?: 'gold' | 'danger';
  showFloating?: boolean;
}> = ({ topLeft, topRight, statusLevel = 'gold', floatingLabel, floatingTone = 'gold', showFloating = false }) => {
  const pillFill =
    statusLevel === 'emerald'
      ? ROLE_B2_PALETTE.pastelEmerald
      : statusLevel === 'gold'
      ? ROLE_B2_PALETTE.pastelGold
      : ROLE_B2_PALETTE.paperLight;

  return (
    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, pointerEvents: 'none', zIndex: 42 }}>
      {/* Mobile Safe-Zone Top HUD (y = 148px, safely below status bar & above main art) */}
      <div
        style={{
          marginTop: 144,
          marginLeft: 56,
          marginRight: 96,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 12,
        }}
      >
        <div
          style={{
            backgroundColor: ROLE_B2_PALETTE.paperLight,
            border: `2.5px solid ${ROLE_B2_PALETTE.inkLine}`,
            borderRadius: 14,
            padding: '8px 18px',
            fontFamily: 'RoleNoto, sans-serif',
            fontSize: 22,
            fontWeight: 700,
            color: ROLE_B2_PALETTE.inkLine,
            boxShadow: '0 4px 10px rgba(28,37,65,0.08)',
          }}
        >
          {topLeft}
        </div>
        <div
          style={{
            backgroundColor: pillFill,
            border: `2.5px solid ${ROLE_B2_PALETTE.inkLine}`,
            borderRadius: 14,
            padding: '8px 18px',
            fontFamily: 'RoleNoto, sans-serif',
            fontSize: 22,
            fontWeight: 700,
            color: ROLE_B2_PALETTE.inkLine,
            boxShadow: '0 4px 10px rgba(28,37,65,0.08)',
          }}
        >
          {topRight}
        </div>
      </div>

      {/* Floating Story Card below top HUD */}
      {showFloating && floatingLabel && (
        <div
          style={{
            marginTop: 16,
            marginLeft: 56,
            marginRight: 96,
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              backgroundColor: floatingTone === 'danger' ? ROLE_B2_PALETTE.pastelCoral : ROLE_B2_PALETTE.pastelGold,
              border: `2.5px solid ${floatingTone === 'danger' ? ROLE_B2_PALETTE.accentCoral : ROLE_B2_PALETTE.inkLine}`,
              borderRadius: 14,
              padding: '9px 24px',
              fontFamily: 'RoleCaveat, cursive',
              fontSize: 34,
              fontWeight: 700,
              color: floatingTone === 'danger' ? ROLE_B2_PALETTE.accentCoral : ROLE_B2_PALETTE.inkLine,
              boxShadow: '0 6px 14px rgba(28,37,65,0.1)',
            }}
          >
            {floatingLabel}
          </div>
        </div>
      )}
    </div>
  );
};

export interface RoleWordStamp {
  w: string;
  s: number;
  e: number;
}

interface RoleIvoryCaptionsProps {
  cues: RoleSubtitleCue[];
  currentSec: number;
  words?: RoleWordStamp[];
  enabled?: boolean;
}

function renderLiveWordCaption(
  text: string,
  highlights: string[],
  cueWords: RoleWordStamp[],
  currentSec: number
): React.ReactNode {
  const tokens = text.split(/(\s+)/);
  let wordIdx = 0;

  return tokens.map((token, idx) => {
    if (/^\s+$/.test(token)) {
      return <React.Fragment key={idx}>{token}</React.Fragment>;
    }
    const stamp = cueWords[wordIdx];
    wordIdx += 1;

    const cleanToken = token.toLowerCase().replace(/[.,!?;:"]/g, '');
    const isKeyword = highlights.some((h) =>
      h.toLowerCase().split(/\s+/).some((hw) => hw.replace(/[.,!?;:"]/g, '') === cleanToken)
    );
    const isSpeaking = stamp ? currentSec >= stamp.s && currentSec <= stamp.e : false;
    const isSpoken = stamp ? currentSec > stamp.e : true;

    const color = isSpeaking
      ? ROLE_B2_PALETTE.accentCoral
      : isKeyword && isSpoken
        ? ROLE_B2_PALETTE.accentCoral
        : isSpoken
          ? ROLE_B2_PALETTE.inkLine
          : 'rgba(28, 37, 65, 0.48)';

    return (
      <span
        key={idx}
        style={{
          color,
          fontWeight: isSpeaking || isKeyword ? 800 : 700,
          textDecoration: isSpeaking || (isKeyword && isSpoken) ? 'underline' : 'none',
          textDecorationColor: ROLE_B2_PALETTE.accentGold,
          textDecorationThickness: isSpeaking ? '5px' : '4px',
          textUnderlineOffset: '5px',
        }}
      >
        {token}
      </span>
    );
  });
}

/**
 * B2 Portrait Compact Ivory Paper-Label Captions with live word-by-word sync
 * and keyword highlight, strictly single-line inside mobile safe zone (bottom: 385).
 */
export const RoleIvoryCaptions: React.FC<RoleIvoryCaptionsProps> = ({
  cues,
  currentSec,
  words = [],
  enabled = true,
}) => {
  if (!enabled) return null;
  const activeCue = cues.find((c) => currentSec >= c.startSec && currentSec <= c.endSec);
  if (!activeCue) return null;

  const cueWords = words.filter(
    (w) => w.e >= activeCue.startSec - 0.04 && w.s <= activeCue.endSec + 0.04
  );

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 385,
        left: 56,
        right: 112,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        pointerEvents: 'none',
        zIndex: 55,
      }}
    >
      <div
        style={{
          backgroundColor: ROLE_B2_PALETTE.paperLight,
          border: `2.5px solid ${ROLE_B2_PALETTE.inkLine}`,
          borderRadius: 18,
          padding: '14px 30px',
          boxShadow: '0 8px 20px rgba(28, 37, 65, 0.12)',
          maxWidth: '100%',
        }}
      >
        <span
          style={{
            display: 'block',
            whiteSpace: 'nowrap',
            fontFamily: 'RoleNoto, sans-serif',
            fontSize: 44,
            fontWeight: 600,
            lineHeight: 1.2,
            color: ROLE_B2_PALETTE.inkLine,
            textAlign: 'center',
          }}
        >
          {renderLiveWordCaption(activeCue.text, activeCue.highlight, cueWords, currentSec)}
        </span>
      </div>
    </div>
  );
};
