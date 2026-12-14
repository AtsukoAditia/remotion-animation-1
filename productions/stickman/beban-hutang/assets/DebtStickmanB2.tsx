import React from 'react';

export interface DebtStickmanProps {
  x: number;
  y: number;
  scale?: number;
  frame: number;
  debtKg: number; // 0 = free, 2 = pebble, 25 = medium, 100 = heavy hunched
  isTalking?: boolean;
  mood?: 'happy' | 'neutral' | 'strained' | 'shock' | 'relieved';
  facing?: 1 | -1;
}

const INK = '#1C2541';

/**
 * 100% Pure Stickman B2 with physical dog-collar & debt weight hanging from the neck.
 */
export const DebtStickmanB2: React.FC<DebtStickmanProps> = ({
  x,
  y,
  scale = 1.75,
  frame,
  debtKg,
  isTalking = false,
  mood = 'neutral',
  facing = 1,
}) => {
  const breathe = Math.sin(frame * 0.12) * 2.2;
  const mouthOpen = isTalking ? 4 + Math.abs(Math.sin(frame * 0.65)) * 7 : 0;

  // Posture hunches forward as debtKg increases
  const hunchDeg = Math.min(34, (debtKg / 100) * 32);
  const weightRadius = debtKg <= 0 ? 0 : Math.min(46, 10 + Math.sqrt(debtKg) * 3.6);
  const chainSwing = Math.sin(frame * 0.1) * (debtKg > 40 ? 2.5 : 5);

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale * facing}, ${scale})`}>
      {/* Ground shadow */}
      <ellipse cx="0" cy="0" rx={34 + Math.min(20, debtKg * 0.2)} ry="8" fill="rgba(28, 37, 65, 0.14)" />

      {/* Legs */}
      <path
        d="M 0 -92 L -24 -42 L -28 0 M -28 0 L -38 0 M 0 -92 L 22 -42 L 26 0 M 26 0 L 38 0"
        fill="none"
        stroke={INK}
        strokeWidth="5.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Torso + Neck + Head (hunches with debtKg) */}
      <g transform={`translate(0, -92) rotate(${hunchDeg})`}>
        {/* Spine */}
        <line x1="0" y1="0" x2="0" y2={-78 + breathe * 0.4} stroke={INK} strokeWidth="5.5" strokeLinecap="round" />

        {/* Arms */}
        {debtKg >= 60 ? (
          // Hands holding/struggling with heavy chain
          <path
            d="M 0 -64 L 22 -38 L 12 -14 M 0 -64 L -20 -36 L -8 -14"
            fill="none"
            stroke={INK}
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : (
          // Expressive gesture
          <path
            d={`M 0 -64 L -26 -36 L -38 -48 M 0 -64 L 28 -42 L ${42} ${-60 + Math.sin(frame * 0.18) * 6}`}
            fill="none"
            stroke={INK}
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* Dog Collar around neck */}
        <g transform="translate(0, -76)">
          <rect x="-12" y="-5" width="24" height="10" rx="4" fill="#E0533C" stroke={INK} strokeWidth="2.5" />
          <circle cx="0" cy="6" r="4" fill="#F4A261" stroke={INK} strokeWidth="2" />

          {/* Chain + Physical Debt Weight */}
          {debtKg > 0 && (
            <g transform={`translate(0, 8) rotate(${chainSwing - hunchDeg * 0.7})`}>
              <line
                x1="0"
                y1="0"
                x2="0"
                y2={34 + Math.min(34, debtKg * 0.35)}
                stroke={INK}
                strokeWidth={debtKg > 30 ? '4.5' : '2.8'}
                strokeDasharray="6 4"
              />
              <g transform={`translate(0, ${34 + Math.min(34, debtKg * 0.35) + weightRadius * 0.75})`}>
                {debtKg <= 5 ? (
                  <circle cx="0" cy="0" r={weightRadius} fill="#B8C0CC" stroke={INK} strokeWidth="2.8" />
                ) : (
                  <g>
                    <path
                      d={`M ${-weightRadius * 0.75} ${-weightRadius * 0.6} L ${weightRadius * 0.75} ${-weightRadius * 0.6} L ${weightRadius} ${weightRadius * 0.75} L ${-weightRadius} ${weightRadius * 0.75} Z`}
                      fill={debtKg >= 70 ? '#4A5568' : '#718096'}
                      stroke={INK}
                      strokeWidth="3"
                      strokeLinejoin="round"
                    />
                    <text
                      x="0"
                      y="6"
                      textAnchor="middle"
                      fontFamily="RoleNoto, sans-serif"
                      fontSize={debtKg >= 50 ? '15' : '11'}
                      fontWeight="800"
                      fill="#FAF5E8"
                    >
                      {debtKg}kg
                    </text>
                  </g>
                )}
              </g>
            </g>
          )}
        </g>

        {/* Clean White Round Head */}
        <g transform={`translate(0, ${-114 + breathe * 0.5})`}>
          <circle cx="0" cy="0" r="36" fill="#FFFFFF" stroke={INK} strokeWidth="4.8" />
          {/* Eyes */}
          {mood === 'strained' ? (
            <>
              <path d="M -16 -8 L -8 -4 L -16 0 M 16 -8 L 8 -4 L 16 0" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
              <path d="M -10 14 Q 0 8 10 14" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
            </>
          ) : mood === 'shock' ? (
            <>
              <circle cx="-12" cy="-5" r="4" fill={INK} />
              <circle cx="12" cy="-5" r="4" fill={INK} />
              <ellipse cx="0" cy="13" rx="6" ry={6 + mouthOpen * 0.4} fill={INK} />
            </>
          ) : (
            <>
              <circle cx="-12" cy="-5" r="3.6" fill={INK} />
              <circle cx="12" cy="-5" r="3.6" fill={INK} />
              {mouthOpen > 1 ? (
                <ellipse cx="0" cy="12" rx="7" ry={mouthOpen * 0.55} fill={INK} />
              ) : (
                <path
                  d={mood === 'happy' || mood === 'relieved' ? 'M -10 10 Q 0 19 10 10' : 'M -8 12 L 8 12'}
                  fill="none"
                  stroke={INK}
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              )}
            </>
          )}
        </g>
      </g>
    </g>
  );
};
