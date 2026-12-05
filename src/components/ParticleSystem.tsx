import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { ParticlePreset } from '../types';
import { seededRandom } from '../utils/prng';

export const FrostVignette: React.FC<{
  intensity?: number;
  width?: number;
  height?: number;
}> = ({ intensity = 0, width = 1920, height = 1080 }) => {
  const frame = useCurrentFrame();
  if (!intensity || intensity <= 0.01) return null;
  const clamped = Math.max(0, Math.min(1, intensity));
  const shimmer = 0.88 + 0.12 * Math.sin(frame * 0.08);
  const spread = Math.round(90 + clamped * 150);

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        opacity: clamped * shimmer,
        boxShadow: `inset 0 0 ${spread}px rgba(186, 230, 253, ${0.42 + clamped * 0.34}), inset 0 0 ${Math.round(
          spread * 0.45
        )}px rgba(240, 249, 255, ${0.35 + clamped * 0.32})`,
      }}
    >
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        style={{ position: 'absolute', inset: 0 }}
      >
        <defs>
          <radialGradient id="frost_corner_grad" cx="50%" cy="50%" r="65%">
            <stop offset="55%" stopColor="#E0F2FE" stopOpacity="0" />
            <stop offset="86%" stopColor="#BAE6FD" stopOpacity={0.18 * clamped} />
            <stop offset="100%" stopColor="#F0F9FF" stopOpacity={0.44 * clamped} />
          </radialGradient>
        </defs>
        <rect width={width} height={height} fill="url(#frost_corner_grad)" />
        {/* Delicate ice crystal filaments at frame corners */}
        {[
          [0, 0, 1, 1],
          [width, 0, -1, 1],
          [0, height, 1, -1],
          [width, height, -1, -1],
        ].map(([cx, cy, sx, sy], idx) => (
          <g
            key={idx}
            transform={`translate(${cx}, ${cy}) scale(${sx}, ${sy})`}
            stroke="#E0F2FE"
            strokeLinecap="round"
            opacity={0.45 * clamped}
          >
            <line x1="0" y1="0" x2={135 * clamped} y2={95 * clamped} strokeWidth="3" />
            <line x1={48 * clamped} y1={34 * clamped} x2={92 * clamped} y2={16 * clamped} strokeWidth="2" />
            <line x1={62 * clamped} y1={44 * clamped} x2={44 * clamped} y2={92 * clamped} strokeWidth="2" />
            <line x1="0" y1={72 * clamped} x2={58 * clamped} y2={112 * clamped} strokeWidth="2" />
            <line x1={84 * clamped} y1="0" x2={122 * clamped} y2={52 * clamped} strokeWidth="2" />
          </g>
        ))}
      </svg>
    </div>
  );
};

export const ParticleSystem: React.FC<{
  preset?: ParticlePreset;
  beatIdx?: number;
  frozen?: boolean;
  freezeFrame?: number;
  width?: number;
  height?: number;
  mouthX?: number;
  mouthY?: number;
  frostIntensity?: number;
}> = ({
  preset = 'none',
  beatIdx = 0,
  frozen = false,
  freezeFrame = 0,
  width = 1920,
  height = 1080,
  mouthX,
  mouthY,
  frostIntensity = 0,
}) => {
  const rawFrame = useCurrentFrame();
  const frame = frozen ? freezeFrame : rawFrame;
  const hasParticles = Boolean(preset && preset !== 'none');

  const count =
    preset === 'rain'
      ? 64
      : preset === 'snow_heavy'
      ? 72
      : preset === 'snow_light'
      ? 42
      : preset === 'water_rush'
      ? 52
      : preset === 'meltwater_splash'
      ? 44
      : preset === 'plaster_dust'
      ? 34
      : preset === 'cold_breath'
      ? 14
      : preset === 'indoor_smoke_haze'
      ? 18
      : preset === 'glass'
      ? 34
      : preset === 'meteors'
      ? 18
      : preset === 'embers'
      ? beatIdx === 0
        ? 48
        : 22
      : preset === 'sparks'
      ? 30
      : preset === 'money_bills'
      ? 32
      : 28;

  const breathOriginX = mouthX ?? width * 0.5;
  const breathOriginY = mouthY ?? height * 0.52;

  return (
    <>
      {hasParticles && (
        <svg
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
        >
          <defs>
            <filter id="particle_soft_blur" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="3.2" />
            </filter>
            <linearGradient id="smoke_haze_band" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor="#94A3B8" stopOpacity="0" />
              <stop offset="55%" stopColor="#CBD5E1" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#475569" stopOpacity="0.46" />
            </linearGradient>
          </defs>

          {preset === 'indoor_smoke_haze' && (
            <rect
              x="0"
              y="0"
              width={width}
              height={height * 0.62}
              fill="url(#smoke_haze_band)"
              opacity={interpolate(Math.min(frame, 180), [0, 180], [0.22, 0.82])}
            />
          )}

          {Array.from({ length: count }).map((_, i) => {
            const r1 = seededRandom(i * 11 + 1);
            const r2 = seededRandom(i * 11 + 2);
            const r3 = seededRandom(i * 11 + 3);

            if (preset === 'snow_light') {
              const isFore = i % 4 === 0;
              const speedY = isFore ? 5.8 + r2 * 3.4 : 2.6 + r2 * 2.2;
              const y = ((r2 * (height + 160) + frame * speedY) % (height + 120)) - 60;
              const zig = Math.sin(frame * (0.045 + r3 * 0.025) + i * 1.7) * (isFore ? 34 : 20);
              const x = ((r1 * width + zig) % (width + 60) + (width + 60)) % (width + 60) - 30;
              const r = isFore ? 7 + r3 * 6 : 2.5 + r3 * 3.5;
              return (
                <circle
                  key={i}
                  cx={x}
                  cy={y}
                  r={r}
                  fill="#FFFFFF"
                  opacity={isFore ? 0.52 + r3 * 0.25 : 0.68 + r3 * 0.28}
                  filter={isFore ? 'url(#particle_soft_blur)' : undefined}
                />
              );
            }

            if (preset === 'snow_heavy') {
              const isFore = i % 5 === 0;
              const speedY = isFore ? 13 + r2 * 6 : 7.5 + r2 * 5;
              const windX = -(isFore ? 9.5 + r3 * 5 : 5.5 + r3 * 3.5);
              const y = ((r2 * (height + 200) + frame * speedY) % (height + 140)) - 70;
              const rawX = r1 * (width + 400) + frame * windX + Math.sin(frame * 0.09 + i) * 14;
              const x = ((rawX % (width + 180)) + (width + 180)) % (width + 180) - 90;
              const r = isFore ? 8 + r3 * 6.5 : 3 + r3 * 4;
              return (
                <g key={i} opacity={isFore ? 0.58 : 0.78}>
                  <ellipse
                    cx={x}
                    cy={y}
                    rx={r * 1.35}
                    ry={r * 0.82}
                    transform={`rotate(-22 ${x} ${y})`}
                    fill={r2 > 0.35 ? '#FFFFFF' : '#E0F2FE'}
                    filter={isFore ? 'url(#particle_soft_blur)' : undefined}
                  />
                </g>
              );
            }

            if (preset === 'cold_breath') {
              const period = 72;
              const local = (frame + Math.floor(r1 * period)) % period;
              const life = local / period;
              const driftX = (r2 - 0.3) * 58 * life + Math.sin(frame * 0.08 + i) * 12;
              const driftY = -58 * life - r3 * 22 * life;
              const x = breathOriginX + driftX;
              const y = breathOriginY + driftY;
              const r = 10 + life * (22 + r3 * 16);
              const op = Math.sin(life * Math.PI) * 0.36;
              return (
                <ellipse
                  key={i}
                  cx={x}
                  cy={y}
                  rx={r * 1.25}
                  ry={r * 0.85}
                  fill="#F0F9FF"
                  opacity={op}
                  filter="url(#particle_soft_blur)"
                />
              );
            }

            if (preset === 'plaster_dust') {
              const speed = 5.5 + r2 * 6.5;
              const y = ((r2 * (height * 0.72) + frame * speed) % (height * 0.78));
              const x = width * 0.14 + r1 * (width * 0.72) + Math.sin(frame * 0.07 + i) * 18;
              const isChip = i % 3 === 0;
              const rot = (frame * (4 + r3 * 6) + i * 28) % 360;
              const fade = Math.max(0, 1 - y / (height * 0.78));
              return isChip ? (
                <polygon
                  key={i}
                  points="-5,-3 6,-4 4,5 -4,4"
                  fill="#F8FAFC"
                  stroke="#CBD5E1"
                  strokeWidth="1"
                  opacity={0.78 * fade}
                  transform={`translate(${x}, ${y}) rotate(${rot}) scale(${0.8 + r3 * 0.7})`}
                />
              ) : (
                <circle
                  key={i}
                  cx={x}
                  cy={y}
                  r={2.2 + r3 * 3.6}
                  fill="#E2E8F0"
                  opacity={0.62 * fade}
                />
              );
            }

            if (preset === 'indoor_smoke_haze') {
              const life = ((frame * (0.9 + r3 * 0.7) + r2 * 240) % 240) / 240;
              const x = width * (0.24 + r1 * 0.52) + Math.sin(frame * 0.03 + i) * 65;
              const y = height * 0.78 - life * (height * 0.72);
              const rx = 56 + r3 * 68 + life * 48;
              const ry = 28 + r2 * 24 + life * 22;
              return (
                <ellipse
                  key={i}
                  cx={x}
                  cy={y}
                  rx={rx}
                  ry={ry}
                  fill={i % 2 === 0 ? '#CBD5E1' : '#94A3B8'}
                  opacity={Math.sin(life * Math.PI) * 0.26}
                  filter="url(#particle_soft_blur)"
                />
              );
            }

            if (preset === 'meltwater_splash') {
              const cyc = ((frame * (14 + r2 * 12) + r1 * (width + 300)) % (width + 320));
              const x = cyc - 160;
              const baseY = height * (0.64 + r2 * 0.34) + Math.sin(frame * 0.16 + i) * 18;
              const isIceChunk = i % 5 === 0;
              const rot = (frame * 3.5 + i * 40) % 360;
              return isIceChunk ? (
                <polygon
                  key={i}
                  points="-16,-8 12,-12 18,8 -10,12"
                  fill="#E0F2FE"
                  stroke="#FFFFFF"
                  strokeWidth="2"
                  opacity={0.86}
                  transform={`translate(${x}, ${baseY}) rotate(${rot}) scale(${0.8 + r3 * 0.7})`}
                />
              ) : (
                <g key={i} opacity={0.48 + r3 * 0.36}>
                  <line
                    x1={x}
                    y1={baseY}
                    x2={x - (34 + r3 * 44)}
                    y2={baseY + 8}
                    stroke={r2 > 0.4 ? '#BAE6FD' : '#FEF3C7'}
                    strokeWidth={3.5 + r3 * 3}
                    strokeLinecap="round"
                  />
                  <circle cx={x + 6} cy={baseY - 4} r={3.5 + r1 * 5} fill="#FFFFFF" opacity="0.78" />
                </g>
              );
            }

            if (preset === 'embers') {
              const life = ((frame * (1.2 + r3 * 1.4) + r2 * 400) % 420) / 420;
              const x = r1 * width + Math.sin(frame * 0.06 + i) * 45;
              const y = height + 40 - life * (height + 160);
              const radius = 3 + r3 * 6;
              return (
                <circle
                  key={i}
                  cx={x}
                  cy={y}
                  r={radius * (1 - life * 0.5)}
                  fill={r2 > 0.4 ? '#FB923C' : '#FEF08A'}
                  opacity={Math.sin(life * Math.PI) * (beatIdx === 0 ? 0.88 : 0.45)}
                />
              );
            }

            if (preset === 'sparks') {
              const burst = (frame + Math.floor(r1 * 50)) % 55;
              const t = burst / 55;
              const vx = (r2 - 0.5) * 440;
              const vy = -190 * r3 + 480 * t * t;
              const x = width * 0.55 + r1 * (width * 0.25) + vx * t;
              const y = height * 0.38 + vy;
              return (
                <line
                  key={i}
                  x1={x}
                  y1={y}
                  x2={x - vx * 0.04}
                  y2={y - 12}
                  stroke={r3 > 0.5 ? '#FEF08A' : '#38BDF8'}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  opacity={Math.max(0, 1 - t * 1.4)}
                />
              );
            }

            if (preset === 'spores') {
              const x = (r1 * width + frame * (0.6 + r3)) % width;
              const y = height * 0.24 + r2 * (height * 0.65) + Math.sin(frame * 0.09 + i) * 32;
              return (
                <circle
                  key={i}
                  cx={x}
                  cy={y}
                  r={4 + r3 * 8}
                  fill={r3 > 0.35 ? '#A3E635' : '#0F172A'}
                  opacity={0.34 + Math.sin(frame * 0.1 + i) * 0.18}
                />
              );
            }

            if (preset === 'rain') {
              const dropLen = 28 + r3 * 26;
              const speed = 26 + r2 * 16;
              const y = ((r2 * (height + 120) + frame * speed) % (height + 140)) - 80;
              const x = (r1 * (width + 120) - y * 0.14 + (width + 120)) % (width + 60);
              return (
                <line
                  key={i}
                  x1={x}
                  y1={y}
                  x2={x - dropLen * 0.14}
                  y2={y + dropLen}
                  stroke="#BAE6FD"
                  strokeWidth={1.6 + r3 * 1.4}
                  strokeLinecap="round"
                  opacity={0.35 + r3 * 0.35}
                />
              );
            }

            if (preset === 'glass') {
              const fall = ((frame * (10 + r3 * 12) + r2 * 900) % (height + 140)) - 80;
              const x = r1 * width + Math.sin(frame * 0.08 + i) * 18;
              const rot = (frame * (6 + r2 * 10) + i * 35) % 360;
              const sz = 10 + r3 * 16;
              return (
                <polygon
                  key={i}
                  points={`0,${-sz} ${sz * 0.7},${sz * 0.6} ${-sz * 0.8},${sz * 0.3}`}
                  fill={r2 > 0.45 ? '#E0F2FE' : '#BAE6FD'}
                  stroke="#FFFFFF"
                  strokeWidth="1.5"
                  opacity={0.55 + r3 * 0.35}
                  transform={`translate(${x}, ${fall}) rotate(${rot})`}
                />
              );
            }

            if (preset === 'meteors') {
              const period = 44 + Math.floor(r3 * 36);
              const local = (frame + Math.floor(r1 * 80)) % period;
              const p = local / period;
              const startX = 280 + r2 * (width - 240);
              const startY = -40 + r1 * 240;
              const dx = -(480 + r3 * 460);
              const dy = 340 + r3 * 260;
              const headX = startX + dx * p;
              const headY = startY + dy * p;
              const tailLen = 0.26 + r2 * 0.18;
              const tailX = headX - dx * tailLen;
              const tailY = headY - dy * tailLen;
              const alpha = Math.sin(Math.min(1, p) * Math.PI) * 0.94;
              const isBlueGold = i % 2 === 0;
              return (
                <g key={i} opacity={alpha}>
                  <line
                    x1={tailX}
                    y1={tailY}
                    x2={headX}
                    y2={headY}
                    stroke={isBlueGold ? '#38BDF8' : '#FB923C'}
                    strokeWidth={7 + r3 * 4}
                    strokeLinecap="round"
                    opacity="0.38"
                  />
                  <line
                    x1={(tailX + headX) * 0.5}
                    y1={(tailY + headY) * 0.5}
                    x2={headX}
                    y2={headY}
                    stroke={isBlueGold ? '#E0F2FE' : '#FEF08A'}
                    strokeWidth={3.5 + r3 * 2}
                    strokeLinecap="round"
                  />
                  <circle cx={headX} cy={headY} r={4.5 + r3 * 3.5} fill="#FFFFFF" />
                  <circle
                    cx={headX}
                    cy={headY}
                    r={11 + r3 * 6}
                    fill={isBlueGold ? '#38BDF8' : '#FACC15'}
                    opacity="0.45"
                  />
                </g>
              );
            }

            if (preset === 'water_rush') {
              const rushScale = beatIdx === 0 ? 1 : 0.42;
              const speed = (18 + r2 * 22) * (beatIdx === 0 ? 1 : 0.55);
              const cyc = ((frame * speed + r1 * 1400) % 1500) / 1500;
              const x = width * 0.23 + r2 * (width * 0.56) + (r2 - 0.5) * cyc * 900;
              const y = height * 0.31 + cyc * (height * 0.67);
              const len = 36 + r3 * 68 * rushScale;
              const isFoam = r3 > 0.45;
              return (
                <g key={i} opacity={(0.32 + r3 * 0.5) * (beatIdx === 0 ? 1 : 0.65)}>
                  <line
                    x1={x}
                    y1={y}
                    x2={x + (r2 - 0.5) * len * 1.1}
                    y2={y + len * 0.85}
                    stroke={isFoam ? '#E0F2FE' : '#38BDF8'}
                    strokeWidth={isFoam ? 5.5 : 3.5}
                    strokeLinecap="round"
                  />
                  {isFoam && (
                    <circle
                      cx={x + (r2 - 0.5) * 14}
                      cy={y + 8}
                      r={4 + r1 * 7 * rushScale}
                      fill="#FFFFFF"
                      opacity="0.72"
                    />
                  )}
                </g>
              );
            }

            if (preset === 'money_bills') {
              const speedX = 5.2 + r2 * 4.5;
              const driftY = 1.6 + r3 * 2.2;
              const x = ((r1 * (width + 200) + frame * speedX) % (width + 200)) - 100;
              const y =
                ((r2 * (height + 160) + frame * driftY + Math.sin(frame * 0.055 + i * 1.4) * 55) %
                  (height + 120)) -
                60;
              const rot = (frame * (2.2 + r3 * 2.8) + i * 37) % 360;
              const tumbleY = 0.45 + 0.55 * Math.abs(Math.cos(frame * 0.08 + i * 1.3));
              const billScale = 0.72 + r3 * 0.48;
              const isRedBill = i % 2 === 0;
              const billBg = isRedBill ? '#FCA5A5' : '#93C5FD';
              const billBorder = isRedBill ? '#991B1B' : '#1E40AF';
              const billAccent = isRedBill ? '#DC2626' : '#2563EB';
              return (
                <g
                  key={i}
                  transform={`translate(${x}, ${y}) rotate(${rot}) scale(${billScale}, ${billScale * tumbleY})`}
                  opacity={0.78}
                >
                  <rect
                    x="-28"
                    y="-13"
                    width="56"
                    height="26"
                    rx="3"
                    fill={billBg}
                    stroke={billBorder}
                    strokeWidth="2"
                  />
                  <rect
                    x="-22"
                    y="-8"
                    width="44"
                    height="16"
                    rx="2"
                    fill="none"
                    stroke={billAccent}
                    strokeWidth="1.2"
                    opacity="0.7"
                  />
                  <ellipse cx="-8" cy="0" rx="6" ry="6.5" fill={billAccent} opacity="0.55" />
                  <line x1="4" y1="-4" x2="18" y2="-4" stroke={billBorder} strokeWidth="2" opacity="0.65" />
                  <line x1="4" y1="3" x2="15" y2="3" stroke={billBorder} strokeWidth="2" opacity="0.5" />
                </g>
              );
            }

            if (preset === 'sparkles' || preset === 'fireflies') {
              const x = r1 * width + Math.sin(frame * 0.03 + i) * 28;
              const y = r2 * (height * 0.89) + Math.cos(frame * 0.04 + i) * 24;
              const twinkle = 0.25 + 0.75 * Math.abs(Math.sin(frame * 0.08 + i * 2));
              return (
                <circle
                  key={i}
                  cx={x}
                  cy={y}
                  r={3 + r3 * 6}
                  fill={preset === 'sparkles' ? '#FEF08A' : '#FDE047'}
                  opacity={twinkle * 0.7}
                />
              );
            }

            const x = (r1 * width + frame * (0.4 + r3 * 0.5)) % width;
            const y = r2 * (height * 0.94) + Math.sin(frame * 0.04 + i) * 20;
            return (
              <circle
                key={i}
                cx={x}
                cy={y}
                r={2.5 + r3 * 4.5}
                fill="#FFFFFF"
                opacity={0.22 + r2 * 0.25}
              />
            );
          })}
        </svg>
      )}
      {frostIntensity > 0.01 && (
        <FrostVignette intensity={frostIntensity} width={width} height={height} />
      )}
    </>
  );
};
