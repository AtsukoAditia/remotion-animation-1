import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { HudState } from '../types';

interface Props {
  timeBadge: string;
  hud: HudState;
  hudMode?: 'survival' | 'timestop';
  isTimeFrozen?: boolean;
  enabled?: boolean;
  beatProgress?: number;
}

export const HudStatus: React.FC<Props> = ({
  timeBadge,
  hud,
  hudMode = 'survival',
  isTimeFrozen = false,
  enabled = true,
  beatProgress = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (!enabled) return null;

  const pop = spring({ frame, fps, config: { damping: 13, stiffness: 190 } });
  const isTimeStopMode = hudMode === 'timestop' || hud.mode === 'timestop';
  const resolvedTimeStatus =
    hud.statusText ?? (isTimeFrozen ? 'FROZEN' : 'NORMAL');
  const isFrozenStatus = resolvedTimeStatus === 'FROZEN';
  const resolvedQuota = hud.quotaText ?? (isFrozenStatus ? '0/1' : '1/1');
  const isQuotaReady = resolvedQuota.startsWith('1/');
  const frozenPulse = isFrozenStatus
    ? 0.62 + 0.38 * Math.abs(Math.sin(frame * 0.16))
    : 1;

  const isZeroMode = hud.mode === 'population_zero';
  const isFadeToZero = hud.mode === 'fade_to_zero';
  const suppressAlert = Boolean(isTimeStopMode || hud.calmMode || isZeroMode || isFadeToZero);

  const isMentalCritical = !suppressAlert && hud.mental <= 50;
  const isPhysCritical = !suppressAlert && hud.phys <= 65;
  const mentalBlinkOpacity = isMentalCritical
    ? 0.35 + 0.65 * Math.abs(Math.sin(frame * 0.36))
    : 1;
  const pillBorder =
    isTimeStopMode && isFrozenStatus
      ? `2px solid rgba(56, 189, 248, ${0.55 + 0.35 * Math.abs(Math.sin(frame * 0.14))})`
      : isMentalCritical || isPhysCritical
      ? `2px solid rgba(248, 113, 113, ${0.45 + 0.45 * Math.abs(Math.sin(frame * 0.3))})`
      : isZeroMode || isFadeToZero
      ? '2px solid rgba(251, 191, 36, 0.38)'
      : '2px solid rgba(255,255,255,0.18)';

  const survivalOpacity = isFadeToZero
    ? interpolate(beatProgress, [0.06, 0.44], [1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : isZeroMode
    ? 0
    : 1;

  const zeroPopOpacity = isFadeToZero
    ? interpolate(beatProgress, [0.46, 0.84], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : isZeroMode
    ? 1
    : 0;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif',
      }}
    >
      {/* Top-Left Time Badge */}
      <div
        style={{
          position: 'absolute',
          top: 34,
          left: 42,
          background: 'linear-gradient(135deg, #EF4444 0%, #B91C1C 100%)',
          border: '2px solid rgba(255,255,255,0.28)',
          color: '#FFFFFF',
          padding: '12px 26px',
          borderRadius: 14,
          fontSize: 28,
          fontWeight: 900,
          letterSpacing: 1.2,
          boxShadow: '0 10px 28px rgba(0,0,0,0.45)',
          transform: `scale(${pop})`,
        }}
      >
        {timeBadge}
      </div>

      {/* Top-Right Glassmorphic Survival HUD */}
      <div
        style={{
          position: 'absolute',
          top: 34,
          right: 42,
          display: 'grid',
          alignItems: 'center',
          backgroundColor: 'rgba(15, 23, 42, 0.82)',
          border: pillBorder,
          padding: '12px 22px',
          borderRadius: 16,
          color: '#F8FAFC',
          fontSize: 21,
          fontWeight: 800,
          boxShadow:
            isTimeStopMode && isFrozenStatus
              ? '0 10px 30px rgba(56,189,248,0.35)'
              : isMentalCritical || isPhysCritical
              ? '0 10px 28px rgba(220,38,38,0.42)'
              : '0 10px 28px rgba(0,0,0,0.45)',
        }}
      >
        {isTimeStopMode ? (
          <div
            style={{
              gridArea: '1 / 1',
              display: 'flex',
              alignItems: 'center',
              gap: 14,
            }}
          >
            <span>
              STATUS:{' '}
              <b
                style={{
                  color: isFrozenStatus ? '#38BDF8' : '#E2E8F0',
                  opacity: frozenPulse,
                }}
              >
                {resolvedTimeStatus}
              </b>
            </span>
            <span style={{ opacity: 0.3 }}>|</span>
            <span>
              JATAH:{' '}
              <b style={{ color: isQuotaReady ? '#4ADE80' : '#EF4444' }}>
                {resolvedQuota}
              </b>
            </span>
            <span style={{ opacity: 0.3 }}>|</span>
            <span>
              UMUR BIOLOGIS:{' '}
              <b style={{ color: hud.age >= 28 ? '#FACC15' : '#38BDF8' }}>
                {hud.ageText ?? `${hud.age} TH`}
              </b>
            </span>
          </div>
        ) : (
          <>
            {survivalOpacity > 0.01 && (
              <div
                style={{
                  gridArea: '1 / 1',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 16,
                  opacity: survivalOpacity,
                }}
              >
                <span>
                  UMUR <b style={{ color: '#38BDF8' }}>{hud.ageText ?? `${hud.age}TH`}</b>
                </span>
                <span style={{ opacity: 0.3 }}>|</span>
                <span>
                  FISIK{' '}
                  <b
                    style={{
                      color: hud.phys > 75 ? '#4ADE80' : hud.calmMode ? '#FACC15' : '#EF4444',
                    }}
                  >
                    {hud.phys}%
                  </b>
                </span>
                <span style={{ opacity: 0.3 }}>|</span>
                <span style={{ opacity: mentalBlinkOpacity }}>
                  MENTAL{' '}
                  <b style={{ color: hud.mental > 75 ? '#FACC15' : '#EF4444' }}>{hud.mental}%</b>
                </span>
                <span style={{ opacity: 0.3 }}>|</span>
                <span>
                  LISTRIK{' '}
                  <b style={{ color: hud.power ? '#4ADE80' : '#EF4444' }}>
                    {hud.power ? 'ON' : 'OFF'}
                  </b>
                </span>
              </div>
            )}

            {zeroPopOpacity > 0.01 && (
              <div
                style={{
                  gridArea: '1 / 1',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 12,
                  opacity: zeroPopOpacity,
                  letterSpacing: 1.2,
                }}
              >
                <span
                  style={{
                    width: 11,
                    height: 11,
                    borderRadius: 999,
                    backgroundColor: '#F59E0B',
                    boxShadow: '0 0 12px rgba(245, 158, 11, 0.8)',
                  }}
                />
                <span>
                  POPULASI: <b style={{ color: '#FACC15' }}>0 ORANG</b>
                </span>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
