import React from 'react';
import { GHIBLI_CEL_SHADOW, GHIBLI_INK } from './GhibliPrimitives';

export type WargaPose =
  | 'stand'
  | 'wave'
  | 'squat'
  | 'jump'
  | 'encok'
  | 'hop_one_foot';

export type WargaHeadwear = 'none' | 'peci' | 'cap' | 'hijab' | 'helmet';

export interface WargaPersonSpec {
  x: number;
  y: number;
  scale?: number;
  shirt: string;
  pants?: string;
  skin?: string;
  hair?: string;
  headwear?: WargaHeadwear;
  pose?: WargaPose;
  facing?: 1 | -1;
  showPainSpark?: boolean;
  jumpOffsetY?: number;
}

/**
 * Reusable stylized Studio Ghibli Indonesian citizen figure for crowd scenes.
 * Keeps crisp cel-shaded outlines and varied clothing/headwear with minimal SVG overhead.
 */
export const GhibliWargaPerson: React.FC<WargaPersonSpec> = ({
  x,
  y,
  scale = 1,
  shirt,
  pants = '#1E293B',
  skin = '#F4C7A1',
  hair = '#1E293B',
  headwear = 'none',
  pose = 'stand',
  facing = 1,
  showPainSpark = false,
  jumpOffsetY = 0,
}) => {
  const isSquat = pose === 'squat';
  const isJump = pose === 'jump';
  const isEncok = pose === 'encok';
  const isHop = pose === 'hop_one_foot';
  const isWave = pose === 'wave';

  const bodyLean = isEncok ? 24 : isHop ? -8 : 0;
  const crouchDrop = isSquat ? 18 : 0;
  const shadowRx = isJump ? 18 : 30;

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <ellipse
        cx="0"
        cy={68}
        rx={shadowRx}
        ry="8"
        fill={GHIBLI_CEL_SHADOW}
      />
      <g transform={`translate(0, ${jumpOffsetY + crouchDrop}) scale(${facing}, 1)`}>
        {/* Legs */}
        {isHop ? (
          <>
            <line x1="-8" y1="22" x2="-10" y2="62" stroke={pants} strokeWidth="11" strokeLinecap="round" />
            <path d="M 10 22 L 24 44 L 6 52" stroke={pants} strokeWidth="10" strokeLinecap="round" fill="none" />
          </>
        ) : isSquat ? (
          <>
            <path d="M -10 22 L -20 42 L -10 62" stroke={pants} strokeWidth="11" strokeLinecap="round" fill="none" />
            <path d="M 10 22 L 22 42 L 10 62" stroke={pants} strokeWidth="11" strokeLinecap="round" fill="none" />
          </>
        ) : (
          <>
            <line x1="-9" y1="22" x2={isJump ? -16 : -10} y2={isJump ? 52 : 64} stroke={pants} strokeWidth="11" strokeLinecap="round" />
            <line x1="9" y1="22" x2={isJump ? 16 : 10} y2={isJump ? 52 : 64} stroke={pants} strokeWidth="11" strokeLinecap="round" />
          </>
        )}

        {/* Upper Torso + Head */}
        <g transform={`rotate(${bodyLean} 0 18)`}>
          <rect
            x="-17"
            y="-22"
            width="34"
            height="48"
            rx="12"
            fill={shirt}
            stroke={GHIBLI_INK}
            strokeWidth="3"
          />

          {/* Arms */}
          {isJump ? (
            <>
              <path d="M -16 -12 L -36 -50" stroke={shirt} strokeWidth="10" strokeLinecap="round" />
              <path d="M 16 -12 L 36 -50" stroke={shirt} strokeWidth="10" strokeLinecap="round" />
            </>
          ) : isWave ? (
            <>
              <path d="M -16 -12 L -26 14" stroke={shirt} strokeWidth="10" strokeLinecap="round" />
              <path d="M 16 -12 L 34 -42" stroke={shirt} strokeWidth="10" strokeLinecap="round" />
            </>
          ) : isEncok ? (
            <path d="M 10 -6 L 22 14 L -6 22" stroke={shirt} strokeWidth="10" strokeLinecap="round" fill="none" />
          ) : (
            <>
              <path d="M -16 -12 L -24 16" stroke={shirt} strokeWidth="10" strokeLinecap="round" />
              <path d="M 16 -12 L 24 16" stroke={shirt} strokeWidth="10" strokeLinecap="round" />
            </>
          )}

          {/* Head */}
          <g transform="translate(0, -40)">
            {headwear === 'hijab' && (
              <path
                d="M -21 4 Q -22 -24 0 -24 Q 22 -24 21 4 L 22 24 Q 0 30 -22 24 Z"
                fill={shirt}
                stroke={GHIBLI_INK}
                strokeWidth="3"
              />
            )}
            <circle
              cx="0"
              cy="0"
              r="16.5"
              fill={skin}
              stroke={GHIBLI_INK}
              strokeWidth="3"
            />
            {headwear !== 'hijab' && (
              <path
                d="M -16 -4 Q -12 -20 2 -18 Q 16 -18 16 -4 Q 6 -10 -16 -4 Z"
                fill={hair}
              />
            )}
            {headwear === 'peci' && (
              <path
                d="M -14 -9 L 14 -9 L 12 -21 L -12 -21 Z"
                fill="#0F172A"
                stroke={GHIBLI_INK}
                strokeWidth="2.5"
              />
            )}
            {headwear === 'cap' && (
              <g>
                <path
                  d="M -16 -8 Q 0 -24 16 -8 Z"
                  fill="#DC2626"
                  stroke={GHIBLI_INK}
                  strokeWidth="2.5"
                />
                <path d="M 4 -8 L 24 -6 L 4 -4 Z" fill="#B91C1C" stroke={GHIBLI_INK} strokeWidth="2" />
              </g>
            )}
            {headwear === 'helmet' && (
              <path
                d="M -18 -2 Q -18 -23 0 -23 Q 18 -23 18 -2 Z"
                fill="#16A34A"
                stroke={GHIBLI_INK}
                strokeWidth="3"
              />
            )}
            {/* Simple eyes */}
            <circle cx="-4" cy="-1" r="2.2" fill="#0F172A" />
            <circle cx="6" cy="-1" r="2.2" fill="#0F172A" />
          </g>
        </g>

        {/* Comedy backache lightning spark */}
        {showPainSpark && (
          <polygon
            points="-28,-12 -14,-28 -18,-14 -4,-22 -18,-2"
            fill="#EF4444"
            stroke="#FEF08A"
            strokeWidth="1.5"
          />
        )}
      </g>
    </g>
  );
};
