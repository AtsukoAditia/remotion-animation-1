import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { TimelapseCounterSpec } from '../types';

interface Props {
  spec?: TimelapseCounterSpec;
  durationInFrames: number;
  enabled?: boolean;
}

const MILESTONES = [70, 80, 90, 100] as const;

export const TimelapseCounter: React.FC<Props> = ({
  spec,
  durationInFrames,
  enabled = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (!enabled || !spec) return null;

  const pop = spring({
    frame: Math.max(0, frame - 4),
    fps,
    config: { damping: 14, stiffness: 170 },
  });

  const startF = Math.round(durationInFrames * 0.08);
  const endF = Math.max(startF + 1, Math.round(durationInFrames * 0.90));
  const exactYear =
    spec.fromYear === spec.toYear
      ? spec.toYear
      : interpolate(frame, [startF, endF], [spec.fromYear, spec.toYear], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.inOut(Easing.ease),
        });

  const displayYear = Math.round(exactYear);
  const trackPct = Math.max(0, Math.min(100, ((exactYear - 70) / 30) * 100));
  const isCentury = displayYear >= 100;

  return (
    <div
      style={{
        position: 'absolute',
        top: 26,
        left: '50%',
        transform: `translateX(-50%) scale(${0.92 + 0.08 * pop})`,
        opacity: pop,
        pointerEvents: 'none',
        fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}
    >
      <div
        style={{
          minWidth: 460,
          background: 'linear-gradient(160deg, rgba(2, 6, 23, 0.90), rgba(15, 23, 42, 0.86))',
          border: isCentury
            ? '2.5px solid rgba(74, 222, 128, 0.72)'
            : '2.5px solid rgba(250, 204, 21, 0.60)',
          borderRadius: 20,
          padding: '10px 34px 14px',
          boxShadow: isCentury
            ? '0 14px 40px rgba(22, 163, 74, 0.32)'
            : '0 14px 40px rgba(0, 0, 0, 0.65)',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            fontSize: 13,
            fontWeight: 900,
            letterSpacing: 2.2,
            color: isCentury ? '#86EFAC' : '#94A3B8',
            marginBottom: 2,
          }}
        >
          {spec.subtitle ?? 'TIME-LAPSE BUMI TANPA MANUSIA'}
        </div>

        <div
          style={{
            fontSize: 44,
            fontWeight: 900,
            letterSpacing: 2,
            lineHeight: 1.08,
            fontVariantNumeric: 'tabular-nums',
            color: isCentury ? '#4ADE80' : '#FACC15',
            textShadow: isCentury
              ? '0 4px 20px rgba(74, 222, 128, 0.48)'
              : '0 4px 20px rgba(250, 204, 21, 0.42)',
          }}
        >
          TAHUN KE-{displayYear}
        </div>

        {spec.showMilestones !== false && (
          <div style={{ marginTop: 10 }}>
            <div
              style={{
                position: 'relative',
                height: 6,
                borderRadius: 999,
                backgroundColor: 'rgba(148, 163, 184, 0.25)',
                overflow: 'hidden',
                marginBottom: 8,
              }}
            >
              <div
                style={{
                  width: `${trackPct}%`,
                  height: '100%',
                  borderRadius: 999,
                  background: 'linear-gradient(90deg, #FACC15 0%, #4ADE80 100%)',
                }}
              />
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontSize: 13,
                fontWeight: 900,
                letterSpacing: 1,
              }}
            >
              {MILESTONES.map((yr) => {
                const reached = exactYear >= yr - 0.4;
                return (
                  <span
                    key={yr}
                    style={{
                      color:
                        yr === 100 && reached
                          ? '#4ADE80'
                          : reached
                          ? '#FACC15'
                          : '#64748B',
                    }}
                  >
                    THN {yr}
                  </span>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
