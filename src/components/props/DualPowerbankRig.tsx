import React from 'react';
import { interpolate } from 'remotion';
import { PowerbankTelemetrySpec } from '../../types';
import { GHIBLI_CEL_SHADOW, GHIBLI_INK } from '../backgrounds/ghibli/GhibliPrimitives';

export interface DualPowerbankRigProps {
  frame: number;
  durationInFrames?: number;
  telemetry?: PowerbankTelemetrySpec;
  x?: number;
  y?: number;
  scale?: number;
  showThermometer?: boolean;
  heatHaze?: boolean;
  crossedLoopActive?: boolean;
  cablePulseSpeed?: number;
  blinkZeroDead?: boolean;
  isBlackoutDead?: boolean;
  hideUsbPorts?: boolean;
}

/** Evaluates current integer percentage for one powerbank from TelemetrySpec. */
function evalPct(
  fromVal: number,
  toVal: number,
  progress: number,
  flickerSeq?: number[],
  offsetPhase = 0
): number {
  if (flickerSeq && flickerSeq.length > 0) {
    const idx = Math.min(
      flickerSeq.length - 1,
      Math.floor((progress * flickerSeq.length + offsetPhase) % flickerSeq.length)
    );
    // Gradually drift down toward end if beyond mid-sequence
    const seqIdx = Math.min(
      flickerSeq.length - 1,
      Math.floor(progress * flickerSeq.length)
    );
    return progress > 0.78 ? flickerSeq[seqIdx] : flickerSeq[idx];
  }
  return Math.round(
    interpolate(progress, [0, 0.92], [fromVal, toVal], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );
}

/**
 * Reusable Studio Ghibli A8 Dual Powerbank Tabletop Rig.
 * Features Powerbank A (Slate-Blue), Powerbank B (Orange-White), two looping crossed USB-C
 * cables with flowing energy beads, real-time LCD percentages, thermometer gauge, and heat haze.
 */
export const DualPowerbankRig: React.FC<DualPowerbankRigProps> = ({
  frame,
  durationInFrames = 240,
  telemetry,
  x = 540,
  y = 1140,
  scale = 1,
  showThermometer = false,
  heatHaze = false,
  crossedLoopActive = true,
  cablePulseSpeed = 1,
  blinkZeroDead = false,
  isBlackoutDead = false,
}) => {
  const safeDur = Math.max(1, durationInFrames);
  const progress = Math.min(1, Math.max(0, frame / safeDur));

  const pbAFrom = telemetry?.pb_a_from ?? 50;
  const pbATo = telemetry?.pb_a_to ?? pbAFrom;
  const pbBFrom = telemetry?.pb_b_from ?? 50;
  const pbBTo = telemetry?.pb_b_to ?? pbBFrom;
  const tempFrom = telemetry?.temp_c_from ?? 28;
  const tempTo = telemetry?.temp_c_to ?? tempFrom;

  const pctA = evalPct(pbAFrom, pbATo, progress, telemetry?.flicker_sequence, 0);
  const pctB = evalPct(pbBFrom, pbBTo, progress, telemetry?.flicker_sequence, 1);
  const tempC = Math.round(
    interpolate(progress, [0, 0.9], [tempFrom, tempTo], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );

  // Scene 6: fast drop -> reach 0% -> blink empty battery twice -> blackout screen!
  const reachZero = isBlackoutDead || (blinkZeroDead && pctA <= 0);
  const zeroLocal = blinkZeroDead ? Math.max(0, progress - 0.56) / 0.44 : 1;
  const blinkPhase = blinkZeroDead
    ? zeroLocal < 0.25
      ? true
      : zeroLocal < 0.42
      ? false
      : zeroLocal < 0.62
      ? true
      : zeroLocal < 0.78
      ? false
      : false
    : !isBlackoutDead;
  const screenOff = isBlackoutDead || (blinkZeroDead && zeroLocal >= 0.78);

  const flowActive = crossedLoopActive && !reachZero && !screenOff;
  const dashOffset = -(frame * 4.5 * cablePulseSpeed);
  const dashOffsetRev = frame * 4.5 * cablePulseSpeed;

  const mercuryRatio = Math.max(0.15, Math.min(0.96, (tempC - 20) / 50));
  const thermoColor =
    tempC >= 48 ? '#EF4444' : tempC >= 36 ? '#F59E0B' : '#22C55E';
  const overheatGlow = tempC >= 46 ? 0.25 + 0.15 * Math.sin(frame * 0.28) : 0;

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {/* Tabletop Contact Shadows */}
      <ellipse cx="-210" cy="148" rx="145" ry="26" fill={GHIBLI_CEL_SHADOW} />
      <ellipse cx="210" cy="148" rx="145" ry="26" fill={GHIBLI_CEL_SHADOW} />

      {/* Overheat Body Red Radiance */}
      {(heatHaze || overheatGlow > 0.05) && (
        <g opacity={Math.max(overheatGlow, 0.32)}>
          <ellipse cx="-210" cy="0" rx="145" ry="185" fill="#EF4444" />
          <ellipse cx="210" cy="0" rx="145" ry="185" fill="#F97316" />
        </g>
      )}

      {/* ==================== CROSSING DUAL USB-C CABLES ==================== */}
      <g>
        {/* Cable 1: A OUT (-165, -138) -> Loop Over Top Center -> B IN (+165, -138) */}
        <path
          id="pb_cable_a_to_b"
          d="M -165 -140 C -175 -275, 45 -320, 165 -140"
          fill="none"
          stroke={GHIBLI_INK}
          strokeWidth="20"
          strokeLinecap="round"
        />
        <path
          d="M -165 -140 C -175 -275, 45 -320, 165 -140"
          fill="none"
          stroke={flowActive ? '#0EA5E9' : '#475569'}
          strokeWidth="12"
          strokeLinecap="round"
        />
        {flowActive && (
          <path
            d="M -165 -140 C -175 -275, 45 -320, 165 -140"
            fill="none"
            stroke="#BAE6FD"
            strokeWidth="7"
            strokeDasharray="18 28"
            strokeDashoffset={dashOffset}
            strokeLinecap="round"
          />
        )}

        {/* Cable 2: B OUT (+255, -138) -> Cross Under/Front Loop -> A IN (-255, -138) */}
        <path
          d="M 255 -140 C 265 -265, -45 -245, -255 -140"
          fill="none"
          stroke={GHIBLI_INK}
          strokeWidth="20"
          strokeLinecap="round"
        />
        <path
          d="M 255 -140 C 265 -265, -45 -245, -255 -140"
          fill="none"
          stroke={flowActive ? '#F59E0B' : '#334155'}
          strokeWidth="12"
          strokeLinecap="round"
        />
        {flowActive && (
          <path
            d="M 255 -140 C 265 -265, -45 -245, -255 -140"
            fill="none"
            stroke="#FEF08A"
            strokeWidth="7"
            strokeDasharray="18 28"
            strokeDashoffset={dashOffsetRev}
            strokeLinecap="round"
          />
        )}

        {/* Animated Traveling Glowing Energy Beads */}
        {flowActive &&
          [0, 1, 2].map((bIdx) => {
            const t1 = ((frame * 0.022 * cablePulseSpeed + bIdx * 0.33) % 1);
            const t2 = 1 - ((frame * 0.022 * cablePulseSpeed + bIdx * 0.33 + 0.16) % 1);
            // Bezier approximations along top & lower cables
            const bx1 = -165 + t1 * 330;
            const by1 = -140 - Math.sin(t1 * Math.PI) * 145;
            const bx2 = -255 + t2 * 510;
            const by2 = -140 - Math.sin(t2 * Math.PI) * 112;
            return (
              <g key={bIdx}>
                <circle cx={bx1} cy={by1} r="10" fill="#38BDF8" opacity="0.55" />
                <circle cx={bx1} cy={by1} r="5.5" fill="#FFFFFF" />
                <circle cx={bx2} cy={by2} r="10" fill="#FACC15" opacity="0.55" />
                <circle cx={bx2} cy={by2} r="5.5" fill="#FEF9C3" />
              </g>
            );
          })}
      </g>

      {/* ==================== POWERBANK A (SLATE-BLUE) ==================== */}
      <g transform="translate(-210, 0)">
        {/* USB-C Plugs Top */}
        <rect x="-58" y="-154" width="26" height="24" rx="5" fill="#334155" stroke={GHIBLI_INK} strokeWidth="4" />
        <rect x="32" y="-154" width="26" height="24" rx="5" fill="#0EA5E9" stroke={GHIBLI_INK} strokeWidth="4" />
        {/* Main Slate-Blue Body */}
        <rect
          x="-115"
          y="-132"
          width="230"
          height="268"
          rx="26"
          fill="#1E3A8A"
          stroke={GHIBLI_INK}
          strokeWidth="6"
        />
        <rect
          x="-103"
          y="-120"
          width="206"
          height="244"
          rx="18"
          fill="#2563EB"
        />
        {/* Gouache Soft Rim Highlight */}
        <rect x="-92" y="-108" width="22" height="220" rx="10" fill="#60A5FA" opacity="0.45" />
        {/* Label Badge */}
        <rect x="-78" y="88" width="156" height="28" rx="8" fill="#0F172A" opacity="0.78" />
        <text x="0" y="107" fill="#E0F2FE" fontSize="15" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
          POWERBANK A
        </text>
        {/* Status LED Dots */}
        {[-36, -12, 12, 36].map((lx, idx) => (
          <circle
            key={lx}
            cx={lx}
            cy="64"
            r="5.5"
            fill={
              screenOff
                ? '#334155'
                : tempC >= 50
                ? '#EF4444'
                : idx <= Math.floor((frame * 0.15) % 4)
                ? '#4ADE80'
                : '#1E293B'
            }
          />
        ))}
        {/* Digital LCD Panel */}
        <rect x="-82" y="-82" width="164" height="122" rx="14" fill="#090D16" stroke="#93C5FD" strokeWidth="4" />
        {!screenOff && (
          <g>
            {reachZero ? (
              blinkPhase && (
                <g>
                  <rect x="-36" y="-54" width="72" height="36" rx="6" fill="none" stroke="#EF4444" strokeWidth="4" />
                  <rect x="36" y="-44" width="7" height="16" rx="2" fill="#EF4444" />
                  <text x="0" y="18" fill="#EF4444" fontSize="42" fontWeight="900" textAnchor="middle" fontFamily="monospace">
                    0%
                  </text>
                </g>
              )
            ) : (
              <g>
                <text
                  x="0"
                  y="-6"
                  fill={tempC >= 48 ? '#FCA5A5' : '#38BDF8'}
                  fontSize="50"
                  fontWeight="900"
                  textAnchor="middle"
                  fontFamily="monospace"
                >
                  {pctA}%
                </text>
                <text x="0" y="24" fill="#4ADE80" fontSize="14" fontWeight="800" textAnchor="middle" fontFamily="sans-serif">
                  {pctA > pbAFrom ? '▲ CHARGING' : pctA < pbAFrom ? '▼ DRAINING' : '⚡ LOOPING'}
                </text>
              </g>
            )}
          </g>
        )}
      </g>

      {/* ==================== POWERBANK B (WARM ORANGE-WHITE) ==================== */}
      <g transform="translate(210, 0)">
        {/* USB-C Plugs Top */}
        <rect x="-58" y="-154" width="26" height="24" rx="5" fill="#F59E0B" stroke={GHIBLI_INK} strokeWidth="4" />
        <rect x="32" y="-154" width="26" height="24" rx="5" fill="#475569" stroke={GHIBLI_INK} strokeWidth="4" />
        {/* Main Orange-White Gouache Body */}
        <rect
          x="-115"
          y="-132"
          width="230"
          height="268"
          rx="26"
          fill="#EA580C"
          stroke={GHIBLI_INK}
          strokeWidth="6"
        />
        <rect x="-103" y="-120" width="206" height="244" rx="18" fill="#FFF7ED" />
        <rect x="-103" y="-120" width="206" height="62" rx="18" fill="#F97316" />
        <rect x="-92" y="-108" width="22" height="220" rx="10" fill="#FFFFFF" opacity="0.6" />
        <rect x="-78" y="88" width="156" height="28" rx="8" fill="#7C2D12" />
        <text x="0" y="107" fill="#FFFBEB" fontSize="15" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
          POWERBANK B
        </text>
        {/* Status LED Dots */}
        {[-36, -12, 12, 36].map((lx, idx) => (
          <circle
            key={lx}
            cx={lx}
            cy="64"
            r="5.5"
            fill={
              screenOff
                ? '#CBD5E1'
                : tempC >= 50
                ? '#EF4444'
                : idx <= Math.floor(((frame * 0.15) + 2) % 4)
                ? '#22C55E'
                : '#94A3B8'
            }
          />
        ))}
        {/* Digital LCD Panel */}
        <rect x="-82" y="-82" width="164" height="122" rx="14" fill="#090D16" stroke="#FDBA74" strokeWidth="4" />
        {!screenOff && (
          <g>
            {reachZero ? (
              blinkPhase && (
                <g>
                  <rect x="-36" y="-54" width="72" height="36" rx="6" fill="none" stroke="#EF4444" strokeWidth="4" />
                  <rect x="36" y="-44" width="7" height="16" rx="2" fill="#EF4444" />
                  <text x="0" y="18" fill="#EF4444" fontSize="42" fontWeight="900" textAnchor="middle" fontFamily="monospace">
                    0%
                  </text>
                </g>
              )
            ) : (
              <g>
                <text
                  x="0"
                  y="-6"
                  fill={tempC >= 48 ? '#FCA5A5' : '#FACC15'}
                  fontSize="50"
                  fontWeight="900"
                  textAnchor="middle"
                  fontFamily="monospace"
                >
                  {pctB}%
                </text>
                <text x="0" y="24" fill="#FDE047" fontSize="14" fontWeight="800" textAnchor="middle" fontFamily="sans-serif">
                  {pctB > pbBFrom ? '▲ CHARGING' : pctB < pbBFrom ? '▼ DRAINING' : '⚡ LOOPING'}
                </text>
              </g>
            )}
          </g>
        )}
      </g>

      {/* ==================== RISING THERMOMETER GAUGE ==================== */}
      {showThermometer && (
        <g transform="translate(0, -145)">
          <rect x="-36" y="-128" width="72" height="196" rx="36" fill="#FFFBEB" stroke={GHIBLI_INK} strokeWidth="5" />
          {/* Thermometer Track */}
          <rect x="-10" y="-102" width="20" height="124" rx="10" fill="#E2E8F0" stroke={GHIBLI_INK} strokeWidth="3" />
          {/* Dynamic Rising Mercury Fill */}
          <rect
            x="-7"
            y={22 - mercuryRatio * 120}
            width="14"
            height={mercuryRatio * 120}
            rx="7"
            fill={thermoColor}
          />
          <circle cx="0" cy="34" r="22" fill={thermoColor} stroke={GHIBLI_INK} strokeWidth="4" />
          {/* Temperature Callout Pill */}
          <rect x="-54" y="-182" width="108" height="42" rx="12" fill="#0F172A" stroke={thermoColor} strokeWidth="3.5" />
          <text x="0" y="-154" fill={thermoColor} fontSize="22" fontWeight="900" textAnchor="middle" fontFamily="monospace">
            {tempC}°C
          </text>
        </g>
      )}

      {/* ==================== ANIMATED RED-ORANGE HEAT HAZE WAVES ==================== */}
      {heatHaze && (
        <g opacity="0.72" fill="none" strokeLinecap="round">
          {[-260, -180, 180, 260].map((hx, idx) => {
            const lift = ((frame * 2.2 + idx * 24) % 90);
            const waveX = Math.sin(frame * 0.25 + idx) * 14;
            return (
              <path
                key={idx}
                d={`M ${hx} ${-145 - lift} Q ${hx + waveX} ${-195 - lift} ${hx - waveX * 0.6} ${-245 - lift}`}
                stroke={idx % 2 === 0 ? '#EF4444' : '#F97316'}
                strokeWidth="7"
                opacity={1 - lift / 90}
              />
            );
          })}
        </g>
      )}
    </g>
  );
};
