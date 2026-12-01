import React from 'react';
import { useCurrentFrame } from 'remotion';
import { LightingSpec } from '../types';

interface LightingProps {
  lighting?: LightingSpec;
  enabled?: boolean;
  beatIdx?: number;
  beatProgress?: number;
}

export const LightingOverlay: React.FC<LightingProps> = ({
  lighting,
  enabled = true,
  beatIdx = 0,
  beatProgress = 0,
}) => {
  const frame = useCurrentFrame();
  if (!enabled || !lighting) return null;

  const blackoutFlash =
    lighting.flickerBlackout && beatIdx === 0 && beatProgress >= 0.30 && beatProgress <= 0.55 && frame % 4 < 2
      ? 0.28
      : 0;

  const singleFlickerDip =
    lighting.singleFlickerAtBeat !== undefined &&
    beatIdx === lighting.singleFlickerAtBeat &&
    beatProgress >= 0.36 &&
    beatProgress <= 0.44
      ? 0.42
      : 0;

  const orangeSweep =
    lighting.orangeWindowAtBeat !== undefined &&
    beatIdx === lighting.orangeWindowAtBeat &&
    beatProgress >= 0.65
      ? Math.min(0.45, (beatProgress - 0.65) * 2.2) + Math.sin(frame * 0.4) * 0.05
      : 0;

  const explosionPulse =
    lighting.explosionFlash && beatIdx === 0
      ? Math.max(0, 0.34 - frame * 0.01) + Math.sin(frame * 0.28) * 0.04
      : 0;

  const injuryPulse =
    lighting.injuryFlash && beatIdx === 0 && beatProgress >= 0.42 && beatProgress <= 0.64
      ? Math.max(0, 0.56 * (1 - (beatProgress - 0.42) / 0.22))
      : 0;

  const hallucinationVignetteBoost = lighting.hallucinationPulse
    ? 0.08 * Math.sin(frame * 0.14)
    : 0;

  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      {/* Ambient Color Grade Tint */}
      {lighting.ambientTint && (
        <div style={{ position: 'absolute', inset: 0, backgroundColor: lighting.ambientTint }} />
      )}

      {/* Volumetric Sunbeams / God Rays */}
      {lighting.godRays && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(125deg, rgba(255,250,220,0.22) 0%, rgba(255,250,220,0.0) 48%)',
          }}
        />
      )}

      {/* Single Pre-Blackout Warning Flicker (Scene 5) */}
      {singleFlickerDip > 0 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: `rgba(2, 6, 23, ${singleFlickerDip})`,
          }}
        />
      )}

      {/* Blackout Surge Flash (Scene 6) */}
      {blackoutFlash > 0 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: `rgba(186, 230, 253, ${blackoutFlash})`,
          }}
        />
      )}

      {/* Sudden Orange Window Bounce (Scene 13 Beat 2) */}
      {orangeSweep > 0 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `radial-gradient(circle at 76% 32%, rgba(251,146,60,${orangeSweep}), transparent 68%)`,
          }}
        />
      )}

      {/* Explosion Orange Screen Bounce (Scene 14) */}
      {explosionPulse > 0 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `radial-gradient(circle at 75% 55%, rgba(251,146,60,${explosionPulse}), transparent 72%)`,
          }}
        />
      )}

      {/* Injury Crimson Trauma Flash (Part 2 Scene 11) */}
      {injuryPulse > 0 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `radial-gradient(circle at 50% 55%, rgba(220,38,38,${injuryPulse * 0.72}), rgba(153,27,27,${injuryPulse}))`,
          }}
        />
      )}

      {/* Golden Sunset Warm Backlight (Part 3 Scene 9 & Part 4 Scene 3) */}
      {lighting.sunsetGlow && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              beatIdx >= 1
                ? 'radial-gradient(circle at 65% 44%, rgba(251, 146, 60, 0.36), rgba(180, 83, 9, 0.18) 52%, rgba(15, 23, 42, 0.35) 100%)'
                : 'radial-gradient(circle at 70% 42%, rgba(253, 224, 71, 0.16), transparent 65%)',
          }}
        />
      )}

      {/* Peaceful Dusk Twilight Fade (Part 4 Scene 3 Beat 2 Farewell) */}
      {lighting.twilightFade && beatIdx >= 1 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: `rgba(15, 23, 42, ${Math.min(0.62, Math.max(0, (beatProgress - 0.28) * 0.88))})`,
          }}
        />
      )}

      {/* Cinematic Vignette */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(circle, transparent 52%, rgba(0,0,0,${Math.min(
            0.92,
            (lighting.vignette ?? 0.45) + hallucinationVignetteBoost
          )}) 100%)`,
        }}
      />
    </div>
  );
};
