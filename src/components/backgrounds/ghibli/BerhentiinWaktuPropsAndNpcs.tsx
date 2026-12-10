import React from 'react';
import { GHIBLI_CEL_SHADOW, GHIBLI_INK } from './GhibliPrimitives';
import { GhibliWargaPerson } from './WargaCrowd';

/** 2.5D Oblique Indonesian Warung with awning, glass kerupuk jars, hanging sachets & cast shadow */
export const WarungRT25D: React.FC<{ x: number; y: number; scale?: number }> = ({
  x,
  y,
  scale = 1,
}) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    {/* Cast shadow on ground */}
    <polygon points="10,360 350,360 400,395 45,395" fill={GHIBLI_CEL_SHADOW} />
    {/* 2.5D side wall (depth face) */}
    <polygon
      points="290,80 355,105 355,360 290,360"
      fill="#6B2F0B"
      stroke={GHIBLI_INK}
      strokeWidth="4"
    />
    {/* Front wooden facade */}
    <rect
      x="0"
      y="80"
      width="290"
      height="280"
      fill="#92400E"
      stroke={GHIBLI_INK}
      strokeWidth="4"
    />
    {/* Horizontal timber planks */}
    {[130, 180, 230, 280, 325].map((py) => (
      <line
        key={py}
        x1="4"
        y1={py}
        x2="286"
        y2={py}
        stroke="#451A03"
        strokeWidth="2.5"
        opacity="0.45"
      />
    ))}
    {/* Window opening (warm interior + warm hanging bulb) */}
    <rect
      x="28"
      y="112"
      width="234"
      height="136"
      rx="6"
      fill="#451A03"
      stroke={GHIBLI_INK}
      strokeWidth="4"
    />
    <ellipse cx="145" cy="148" rx="70" ry="38" fill="#FEF08A" opacity="0.22" />
    <circle cx="145" cy="128" r="10" fill="#FDE047" />
    {/* Hanging beverage sachets */}
    {['#EF4444', '#F59E0B', '#22C55E', '#3B82F6', '#EC4899'].map((col, idx) => (
      <rect
        key={col}
        x={44 + idx * 42}
        y="120"
        width="20"
        height="26"
        rx="3"
        fill={col}
        stroke={GHIBLI_INK}
        strokeWidth="2"
      />
    ))}
    {/* Wooden counter & kerupuk jars */}
    <rect
      x="16"
      y="236"
      width="258"
      height="20"
      rx="4"
      fill="#D97706"
      stroke={GHIBLI_INK}
      strokeWidth="3.5"
    />
    <rect
      x="40"
      y="196"
      width="36"
      height="40"
      rx="5"
      fill="#E0F2FE"
      opacity="0.85"
      stroke={GHIBLI_INK}
      strokeWidth="2.5"
    />
    <rect x="44" y="192" width="28" height="8" rx="2" fill="#EF4444" />
    <rect
      x="92"
      y="200"
      width="32"
      height="36"
      rx="5"
      fill="#FEF3C7"
      opacity="0.9"
      stroke={GHIBLI_INK}
      strokeWidth="2.5"
    />
    <rect x="95" y="196" width="26" height="8" rx="2" fill="#2563EB" />
    {/* Banner Sign */}
    <rect
      x="42"
      y="272"
      width="206"
      height="56"
      rx="6"
      fill="#FFFBEB"
      stroke={GHIBLI_INK}
      strokeWidth="3"
    />
    <text
      x="145"
      y="309"
      textAnchor="middle"
      fill="#991B1B"
      fontSize="24"
      fontWeight="900"
    >
      WARUNG RT 07
    </text>
    {/* Slanted 2.5D corrugated red clay awning */}
    <polygon
      points="-18,86 306,86 372,110 278,32 16,32"
      fill="#B91C1C"
      stroke={GHIBLI_INK}
      strokeWidth="4"
    />
    <polygon
      points="-18,86 306,86 278,32 16,32"
      fill="#DC2626"
      stroke={GHIBLI_INK}
      strokeWidth="4"
    />
    {/* Corrugated ribs */}
    {[48, 96, 144, 192, 240].map((rx) => (
      <line
        key={rx}
        x1={rx}
        y1="34"
        x2={rx - 10}
        y2="84"
        stroke="#7F1D1D"
        strokeWidth="3"
        opacity="0.65"
      />
    ))}
  </g>
);

/** Custom detailed Indonesian NPC variants building on GhibliWargaPerson + traditional attire */
export const CustomNpcRole: React.FC<{
  role: 'pak_rt' | 'ustadz' | 'dukun' | 'ibu_sapu' | 'bapak_ember' | 'bu_ijah' | 'tukang_bakso';
  x: number;
  y: number;
  scale?: number;
  facing?: 1 | -1;
  pose?: 'stand' | 'wave' | 'squat' | 'jump' | 'encok' | 'hop_one_foot';
}> = ({ role, x, y, scale = 1, facing = 1, pose = 'stand' }) => {
  const cfg = {
    pak_rt: { shirt: '#B45309', pants: '#1E293B', headwear: 'peci' as const },
    ustadz: { shirt: '#F8FAFC', pants: '#047857', headwear: 'peci' as const },
    dukun: { shirt: '#312E81', pants: '#1C1917', headwear: 'cap' as const },
    ibu_sapu: { shirt: '#EA580C', pants: '#374151', headwear: 'hijab' as const },
    bapak_ember: { shirt: '#16A34A', pants: '#334155', headwear: 'cap' as const },
    bu_ijah: { shirt: '#0D9488', pants: '#115E59', headwear: 'hijab' as const },
    tukang_bakso: { shirt: '#2563EB', pants: '#1E293B', headwear: 'cap' as const },
  }[role];

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <GhibliWargaPerson
        x={0}
        y={0}
        scale={1.45}
        shirt={cfg.shirt}
        pants={cfg.pants}
        headwear={cfg.headwear}
        pose={pose}
        facing={facing}
      />
      {/* Role-specific handheld prop */}
      {role === 'ibu_sapu' && (
        <g transform="translate(36, -10) rotate(16)">
          <line x1="0" y1="-65" x2="0" y2="55" stroke="#92400E" strokeWidth="7" strokeLinecap="round" />
          <polygon points="-18,52 18,52 24,86 -24,86" fill="#CA8A04" stroke={GHIBLI_INK} strokeWidth="3" />
        </g>
      )}
      {role === 'bapak_ember' && (
        <g transform="translate(-32, 16)">
          <polygon points="-24,0 24,0 18,40 -18,40" fill="#0284C7" stroke={GHIBLI_INK} strokeWidth="3" />
          <ellipse cx="0" cy="0" rx="24" ry="7" fill="#38BDF8" stroke={GHIBLI_INK} strokeWidth="2.5" />
          <circle cx="-8" cy="-3" r="4" fill="#EC4899" />
          <circle cx="8" cy="-2" r="4" fill="#FEF08A" />
        </g>
      )}
      {role === 'dukun' && (
        <g transform="translate(-34, 4)">
          <line x1="0" y1="0" x2="-6" y2="-28" stroke="#78350F" strokeWidth="4" />
          <circle cx="-6" cy="-28" r="4" fill="#EF4444" />
          <path d="M -6 -32 Q -14 -48 -2 -62 Q 6 -74 -6 -86" stroke="#CBD5E1" strokeWidth="4" fill="none" opacity="0.65" />
        </g>
      )}
    </g>
  );
};

/** 2.5D Indonesian Bakso Stainless Cart */
export const GerobakBakso25D: React.FC<{ x: number; y: number; scale?: number }> = ({
  x,
  y,
  scale = 1,
}) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    <ellipse cx="140" cy="240" rx="150" ry="18" fill={GHIBLI_CEL_SHADOW} />
    {/* Wood & glass display cart */}
    <rect x="20" y="100" width="240" height="120" rx="10" fill="#1D4ED8" stroke={GHIBLI_INK} strokeWidth="4" />
    <rect x="30" y="25" width="220" height="75" rx="6" fill="#E0F2FE" opacity="0.82" stroke={GHIBLI_INK} strokeWidth="4" />
    {/* Chrome soup pot */}
    <rect x="175" y="65" width="60" height="42" rx="6" fill="#CBD5E1" stroke={GHIBLI_INK} strokeWidth="3.5" />
    {/* Slanted roof */}
    <polygon points="8,25 272,25 256,-6 24,-6" fill="#FACC15" stroke={GHIBLI_INK} strokeWidth="4" />
    <text x="140" y="170" textAnchor="middle" fill="#FFFBEB" fontSize="34" fontWeight="900">
      BAKSO
    </text>
    {/* Wheels */}
    <circle cx="70" cy="222" r="24" fill="#1E293B" stroke={GHIBLI_INK} strokeWidth="4" />
    <circle cx="215" cy="222" r="24" fill="#1E293B" stroke={GHIBLI_INK} strokeWidth="4" />
    <circle cx="70" cy="222" r="9" fill="#94A3B8" />
    <circle cx="215" cy="222" r="9" fill="#94A3B8" />
  </g>
);
