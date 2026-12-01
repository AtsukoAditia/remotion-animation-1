import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { OpticalFocusSpec } from '../types';

interface OpticalFocusEffectProps {
  spec?: OpticalFocusSpec;
  beatIdx?: number;
  beatProgress?: number;
}

const DIOPTER_STEPS = ['+1.0', '+2.0', '+2.5', '+3.0'] as const;

/**
 * OpticalFocusEffect
 * POV & lens-testing overlay for the Dusty Optician Scene (Part 3 Scene 6):
 * - Starts severely out of focus (`blur(9px)`) at `+1.0`
 * - Improves partially (`blur(3.8px)`) at `+2.0`
 * - Snaps crystal sharp (`blur(0px)`) when matching the reading prescription (`+2.5` or `+3.0`)
 */
export const OpticalFocusEffect: React.FC<OpticalFocusEffectProps> = ({
  spec,
  beatIdx = 0,
  beatProgress = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (spec?.enabled === false) return null;

  const targetDiopter = spec?.targetDiopter ?? '+3.0';
  const journalTitle = spec?.journalTitle ?? 'CATATAN SURVIVAL · TAHUN KE-50';
  const journalLines = spec?.journalLines ?? [
    'Hari ke-18.250: Mata mulai rabun dekat.',
    'Huruf jurnal harian nyaris tak terbaca.',
    'Panel cadangan tersegel di gudang timur.',
    'Generasi ke-5 Kopi masih setia menjaga.',
  ];

  // Determine active diopter stage & blur level across Beat 0 -> Beat 1
  let activeDiopter: '+1.0' | '+2.0' | '+2.5' | '+3.0' = '+1.0';
  let blurPx = 9;
  let statusText = 'SANGAT BURAM';
  let isSharp = false;

  if (beatIdx === 0) {
    if (beatProgress < 0.62) {
      activeDiopter = '+1.0';
      blurPx = 9;
      statusText = 'BURAM PARAH · LENSA +1.0';
    } else {
      activeDiopter = '+2.0';
      blurPx = 3.8;
      statusText = 'SEDIKIT JELAS · LENSA +2.0';
    }
  } else {
    if (beatProgress < 0.34) {
      activeDiopter = '+2.0';
      blurPx = 3.6;
      statusText = 'HAMPIR FOKUS · LENSA +2.0';
    } else {
      activeDiopter = targetDiopter;
      blurPx = 0;
      statusText = `TAJAM SEMPURNA! · ${targetDiopter}`;
      isSharp = true;
    }
  }

  const cardEnter = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: { damping: 14, stiffness: 175 },
  });

  const snapPulse = isSharp
    ? spring({
        frame: Math.max(0, Math.round((beatProgress - 0.34) * 90)),
        fps,
        config: { damping: 11, stiffness: 240 },
      })
    : 0;

  const lensGlintX = isSharp
    ? interpolate(snapPulse, [0, 1], [-180, 740], { extrapolateRight: 'clamp' })
    : -250;

  const activeScale = isSharp ? 1 + Math.sin(Math.min(1, snapPulse) * Math.PI) * 0.045 : 1;

  return (
    <div
      style={{
        position: 'absolute',
        top: 148,
        right: 68,
        width: 720,
        transform: `scale(${cardEnter * activeScale})`,
        transformOrigin: 'top right',
        fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif',
        pointerEvents: 'none',
      }}
    >
      {/* Top Prescription Tester Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'rgba(15, 23, 42, 0.92)',
          border: isSharp ? '3px solid #4ADE80' : '3px solid #F59E0B',
          borderRadius: 18,
          padding: '12px 20px',
          marginBottom: 14,
          boxShadow: isSharp
            ? '0 14px 40px rgba(74, 222, 128, 0.35)'
            : '0 14px 36px rgba(0, 0, 0, 0.55)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span
            style={{
              fontSize: 16,
              fontWeight: 900,
              letterSpacing: 1,
              color: isSharp ? '#4ADE80' : '#FACC15',
            }}
          >
            POV UJI LENSA:
          </span>
          <span
            style={{
              fontSize: 16,
              fontWeight: 800,
              color: '#F8FAFC',
            }}
          >
            {statusText}
          </span>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          {DIOPTER_STEPS.map((d) => {
            const selected = d === activeDiopter;
            return (
              <div
                key={d}
                style={{
                  padding: '5px 12px',
                  borderRadius: 999,
                  fontSize: 15,
                  fontWeight: 900,
                  backgroundColor: selected
                    ? isSharp
                      ? '#22C55E'
                      : '#F59E0B'
                    : 'rgba(51, 65, 85, 0.75)',
                  color: selected ? '#090D16' : '#94A3B8',
                  border: selected ? '2px solid #FFFFFF' : '2px solid transparent',
                }}
              >
                {d}
              </div>
            );
          })}
        </div>
      </div>

      {/* Reading Glasses POV Frame Looking at Dusty Journal Page */}
      <div
        style={{
          position: 'relative',
          borderRadius: 34,
          padding: 16,
          background: 'linear-gradient(145deg, #334155, #0F172A)',
          border: isSharp ? '5px solid #FACC15' : '5px solid #64748B',
          boxShadow: '0 26px 65px rgba(0,0,0,0.68)',
          overflow: 'hidden',
        }}
      >
        {/* Inner Spectacle Lens Rim */}
        <div
          style={{
            position: 'relative',
            borderRadius: 24,
            background: 'linear-gradient(160deg, #FEFCE8 0%, #FEF3C7 65%, #FDE68A 100%)',
            border: '4px solid rgba(148, 163, 184, 0.45)',
            padding: '28px 34px',
            overflow: 'hidden',
          }}
        >
          {/* Blurred / Crisp Journal Text Content */}
          <div
            style={{
              filter: `blur(${blurPx}px)`,
              transform: `scale(${blurPx > 0 ? 1.02 : 1})`,
              transformOrigin: 'center center',
            }}
          >
            <div
              style={{
                fontSize: 22,
                fontWeight: 900,
                color: '#78350F',
                letterSpacing: 1.2,
                borderBottom: '3px solid #D97706',
                paddingBottom: 10,
                marginBottom: 16,
              }}
            >
              {journalTitle}
            </div>
            {journalLines.map((line, idx) => (
              <div
                key={idx}
                style={{
                  fontSize: 24,
                  fontWeight: 800,
                  color: '#1E293B',
                  lineHeight: 1.48,
                  marginBottom: 8,
                  fontFamily: 'Georgia, serif',
                }}
              >
                {line}
              </div>
            ))}
          </div>

          {/* Crisp Glass Reflection Sweep when Focus Snaps Sharp */}
          {isSharp && (
            <div
              style={{
                position: 'absolute',
                top: -40,
                left: lensGlintX,
                width: 90,
                height: 440,
                background:
                  'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.62) 50%, rgba(255,255,255,0) 100%)',
                transform: 'rotate(20deg)',
              }}
            />
          )}

          {/* Subtle Dust Tint Overlay Inside Old Lens */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: isSharp
                ? 'radial-gradient(circle at 30% 25%, rgba(255,255,255,0.14), transparent 65%)'
                : 'radial-gradient(circle at 50% 50%, rgba(148,163,184,0.14), rgba(15,23,42,0.18))',
            }}
          />
        </div>

        {/* Center Nose Bridge Accent */}
        <div
          style={{
            position: 'absolute',
            top: 8,
            left: '50%',
            transform: 'translateX(-50%)',
            width: 56,
            height: 10,
            borderRadius: 999,
            backgroundColor: isSharp ? '#FACC15' : '#94A3B8',
          }}
        />
      </div>
    </div>
  );
};
