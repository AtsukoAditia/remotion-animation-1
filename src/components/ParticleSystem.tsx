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
    preset === 'rain' || preset === 'twilight_rain'
      ? 64
      : preset === 'snow_heavy'
      ? 72
      : preset === 'snow_light'
      ? 42
      : preset === 'cozy_dust_and_fur' || preset === 'golden_motes_sepia'
      ? 36
      : preset === 'birds_and_petals'
      ? 26
      : preset === 'scurrying_shadows'
      ? 14
      : preset === 'electric_sparks_smoke'
      ? 32
      : preset === 'toxic_mist_haze'
      ? 16
      : preset === 'sound_rings_toa'
      ? 10
      : preset === 'vertical_jump_lines'
      ? 28
      : preset === 'dream_sparkles'
      ? 30
      : preset === 'comedy_pain_sparks'
      ? 18
      : preset === 'falling_flipflops'
      ? 14
      : preset === 'purple_gold_aura_flames'
      ? 26
      : preset === 'anime_speed_lines'
      ? 32
      : preset === 'camera_flashes_aura'
      ? 14
      : preset === 'wood_splinters_dust'
      ? 28
      : preset === 'metal_sparks'
      ? 24
      : preset === 'comic_sweat_fountain'
      ? 26
      : preset === 'confetti_poof'
      ? 36
      : preset === 'golden_chain_shatter'
      ? 34
      : preset === 'tremor_pebbles'
      ? 22
      : preset === 'electric_flow_sparks'
      ? 28
      : preset === 'heat_steam_red'
      ? 24
      : preset === 'fading_warm_vapor'
      ? 14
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

            if (preset === 'wood_splinters_dust') {
              const cx = width * 0.5;
              const cy = height * 0.61;
              const cyc = ((frame * (1.8 + r2 * 1.4) + i * 11) % 72) / 72;
              const ang = r1 * Math.PI * 2;
              const dist = 30 + cyc * (160 + r3 * 220);
              const px = cx + Math.cos(ang) * dist;
              const py = cy + Math.sin(ang) * dist * 0.65 - Math.sin(cyc * Math.PI) * 55;
              if (i % 3 === 0) {
                return (
                  <circle
                    key={i}
                    cx={px}
                    cy={py}
                    r={18 + cyc * 26}
                    fill="#FEF3C7"
                    opacity={(1 - cyc) * 0.52}
                    filter="url(#particle_soft_blur)"
                  />
                );
              }
              return (
                <rect
                  key={i}
                  x={px - 10}
                  y={py - 4}
                  width={18 + r3 * 16}
                  height={7 + r2 * 5}
                  rx="2"
                  fill={i % 2 === 0 ? '#92400E' : '#B45309'}
                  stroke="#2B2118"
                  strokeWidth="1.5"
                  transform={`rotate(${(frame * (5 + r1 * 8) + i * 33) % 360} ${px} ${py})`}
                  opacity={(1 - cyc * 0.85) * 0.88}
                />
              );
            }

            if (preset === 'metal_sparks') {
              const cx = width * 0.5;
              const cy = height * 0.58;
              const cyc = ((frame * (2.5 + r2 * 2.0) + i * 7) % 44) / 44;
              const ang = -Math.PI + r1 * Math.PI * 2;
              const rStart = cyc * 190;
              const rEnd = rStart + 26 + r3 * 36;
              return (
                <line
                  key={i}
                  x1={cx + Math.cos(ang) * rStart}
                  y1={cy + Math.sin(ang) * rStart}
                  x2={cx + Math.cos(ang) * rEnd}
                  y2={cy + Math.sin(ang) * rEnd + cyc * 32}
                  stroke={i % 2 === 0 ? '#FEF08A' : '#F97316'}
                  strokeWidth={3.5 - cyc * 2}
                  strokeLinecap="round"
                  opacity={(1 - cyc) * 0.92}
                />
              );
            }

            if (preset === 'comic_sweat_fountain') {
              const side = i % 2 === 0 ? -1 : 1;
              const ox = width * 0.48 + side * 26;
              const oy = height * 0.48;
              const cyc = ((frame * (1.8 + r2 * 1.2) + i * 9) % 52) / 52;
              const vx = side * (90 + r1 * 180);
              const px = ox + vx * cyc;
              const py = oy - Math.sin(cyc * Math.PI) * (135 + r3 * 65) + cyc * cyc * 145;
              return (
                <g
                  key={i}
                  transform={`translate(${px}, ${py}) rotate(${side * (25 + cyc * 55)})`}
                  opacity={(1 - cyc * 0.7) * 0.88}
                >
                  <path
                    d="M 0 -14 C 9 -2 11 10 0 15 C -11 10 -9 -2 0 -14 Z"
                    fill="#38BDF8"
                    stroke="#0F172A"
                    strokeWidth="2"
                  />
                  <ellipse cx="-2" cy="4" rx="2.5" ry="4" fill="#FFFFFF" opacity="0.85" />
                </g>
              );
            }

            if (preset === 'confetti_poof') {
              const cx = width * 0.62;
              const cy = height * 0.56;
              const cyc = ((frame * (1.4 + r2 * 1.1) + i * 8) % 90) / 90;
              const ang = -Math.PI * 0.95 + r1 * Math.PI * 0.9;
              const px = cx + Math.cos(ang) * (40 + cyc * 280);
              const py = cy + Math.sin(ang) * (50 + cyc * 240) + cyc * cyc * 260;
              const colors = ['#FACC15', '#F472B6', '#38BDF8', '#4ADE80', '#FB923C'];
              return (
                <rect
                  key={i}
                  x={px - 9}
                  y={py - 5}
                  width="18"
                  height="10"
                  rx="2"
                  fill={colors[i % colors.length]}
                  stroke="#1E293B"
                  strokeWidth="1.2"
                  transform={`rotate(${(frame * (7 + r3 * 9) + i * 27) % 360} ${px} ${py})`}
                  opacity={(1 - cyc * 0.75) * 0.94}
                />
              );
            }

            if (preset === 'golden_chain_shatter') {
              const cx = width * 0.52;
              const cy = height * 0.58;
              const cyc = ((frame * (1.3 + r2 * 1.4) + i * 6) % 85) / 85;
              if (i < 12) {
                const ang = r1 * Math.PI * 2;
                const px = cx + Math.cos(ang) * (35 + cyc * 260);
                const py = cy + Math.sin(ang) * (35 + cyc * 180) + cyc * cyc * 140;
                return (
                  <g
                    key={i}
                    transform={`translate(${px}, ${py}) rotate(${(frame * 9 + i * 41) % 360})`}
                    opacity={(1 - cyc) * 0.9}
                  >
                    <rect
                      x="-12"
                      y="-7"
                      width="24"
                      height="14"
                      rx="6"
                      fill="none"
                      stroke="#334155"
                      strokeWidth="5"
                    />
                  </g>
                );
              }
              const sx = cx + (r1 - 0.5) * 440 + Math.sin(frame * 0.08 + i) * 28;
              const sy = cy - cyc * 420 + (r2 - 0.5) * 120;
              return (
                <circle
                  key={i}
                  cx={sx}
                  cy={sy}
                  r={5 + r3 * 12}
                  fill={i % 2 === 0 ? '#FEF9C3' : '#FACC15'}
                  opacity={(1 - cyc * 0.8) * 0.85}
                  filter="url(#particle_soft_blur)"
                />
              );
            }

            if (preset === 'tremor_pebbles') {
              const px = width * (0.08 + r1 * 0.84);
              const baseY = height * (0.76 + r2 * 0.14);
              const thudWave = Math.abs(Math.sin(frame * 0.42));
              const bounceY = Math.abs(Math.sin(frame * (0.7 + r3 * 0.5) + i * 1.9)) * (6 + 16 * thudWave);
              return (
                <g key={i} transform={`translate(${px}, ${baseY - bounceY})`} opacity={0.85}>
                  <polygon
                    points="-7,3 -3,-5 6,-3 8,4 -1,6"
                    fill={i % 2 === 0 ? '#475569' : '#1E293B'}
                    stroke="#0F172A"
                    strokeWidth="1.4"
                  />
                </g>
              );
            }

            if (preset === 'electric_flow_sparks') {
              const cx = width * 0.5 + (r1 - 0.5) * 420;
              const cy = height * 0.44 + Math.sin(frame * 0.16 + i) * 75;
              const twinkle = 0.25 + 0.75 * Math.abs(Math.sin(frame * 0.24 + i * 1.4));
              return (
                <g key={i} opacity={twinkle * 0.85}>
                  <circle
                    cx={cx}
                    cy={cy}
                    r={4 + r3 * 6}
                    fill={i % 2 === 0 ? '#38BDF8' : '#FACC15'}
                  />
                  <line
                    x1={cx - 10}
                    y1={cy}
                    x2={cx + 10}
                    y2={cy}
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                </g>
              );
            }

            if (preset === 'heat_steam_red') {
              const x = width * (0.28 + r1 * 0.44) + Math.sin(frame * 0.1 + i) * 24;
              const cyc = ((frame * (1.8 + r2 * 1.2) + i * 13) % 110) / 110;
              const y = height * 0.56 - cyc * (height * 0.28);
              const rad = 14 + cyc * 24;
              return (
                <circle
                  key={i}
                  cx={x}
                  cy={y}
                  r={rad}
                  fill={i % 2 === 0 ? '#EF4444' : '#F97316'}
                  opacity={(1 - cyc) * 0.45}
                  filter="url(#particle_soft_blur)"
                />
              );
            }

            if (preset === 'fading_warm_vapor') {
              const x = width * (0.3 + r1 * 0.4) + Math.sin(frame * 0.06 + i * 2) * 28;
              const cyc = ((frame * (0.9 + r2 * 0.6) + i * 19) % 130) / 130;
              const y = height * 0.58 - cyc * (height * 0.24);
              return (
                <ellipse
                  key={i}
                  cx={x}
                  cy={y}
                  rx={16 + cyc * 22}
                  ry={10 + cyc * 14}
                  fill={i % 2 === 0 ? '#E2E8F0' : '#FDE68A'}
                  opacity={(1 - cyc) * 0.36}
                  filter="url(#particle_soft_blur)"
                />
              );
            }

            if (preset === 'purple_gold_aura_flames') {
              const x = width * (0.28 + r1 * 0.44) + Math.sin(frame * 0.14 + i) * 28;
              const cyc = ((frame * (2.6 + r2 * 2.2) + r3 * 220) % 420) / 420;
              const y = height * 0.84 - cyc * (height * 0.34);
              const sz = (14 + r3 * 20) * (1 - cyc * 0.55);
              const isPurple = i % 2 === 0;
              return (
                <path
                  key={i}
                  d={`M ${x} ${y - sz * 1.4} Q ${x + sz} ${y} ${x} ${y + sz * 0.7} Q ${x - sz} ${y} ${x} ${y - sz * 1.4} Z`}
                  fill={isPurple ? '#A855F7' : '#FACC15'}
                  opacity={(1 - cyc) * 0.78}
                  filter="url(#particle_soft_blur)"
                />
              );
            }

            if (preset === 'anime_speed_lines') {
              const ang = (i / Math.max(1, count)) * Math.PI * 2 + (r1 - 0.5) * 0.08;
              const pulse = ((frame * 2.2 + i * 7) % 24) / 24;
              const rInner = Math.min(width, height) * (0.28 + r2 * 0.12);
              const rOuter = Math.max(width, height) * 0.72;
              const cx = width * 0.5;
              const cy = height * 0.52;
              return (
                <line
                  key={i}
                  x1={cx + Math.cos(ang) * rInner}
                  y1={cy + Math.sin(ang) * rInner}
                  x2={cx + Math.cos(ang) * rOuter}
                  y2={cy + Math.sin(ang) * rOuter}
                  stroke={i % 4 === 0 ? '#FACC15' : i % 4 === 1 ? '#C084FC' : '#FFFFFF'}
                  strokeWidth={2.5 + r3 * 5}
                  strokeLinecap="round"
                  opacity={0.22 + (1 - pulse) * 0.48}
                />
              );
            }

            if (preset === 'camera_flashes_aura') {
              const isBubble = i < 4;
              if (isBubble) {
                const bx = width * (i % 2 === 0 ? 0.18 + r1 * 0.14 : 0.68 + r1 * 0.14);
                const cyc = ((frame * 1.6 + i * 28) % 120) / 120;
                const by = height * 0.62 - cyc * 240;
                const label = i % 2 === 0 ? 'AURA!!' : 'KAKI GACOR!';
                return (
                  <g
                    key={i}
                    transform={`translate(${bx}, ${by}) rotate(${(r2 - 0.5) * 14})`}
                    opacity={Math.sin(cyc * Math.PI) * 0.92}
                  >
                    <rect
                      x="-74"
                      y="-20"
                      width="148"
                      height="38"
                      rx="19"
                      fill="#1E1B4B"
                      stroke="#FACC15"
                      strokeWidth="3"
                    />
                    <text
                      x="0"
                      y="6"
                      fill="#FACC15"
                      fontSize="18"
                      fontWeight="900"
                      textAnchor="middle"
                      fontFamily="sans-serif"
                    >
                      {label}
                    </text>
                  </g>
                );
              }
              const fx = width * (0.08 + r1 * 0.84);
              const fy = height * (0.34 + r2 * 0.48);
              const flashPhase = ((frame + i * 11) % 28) / 28;
              const flashAlpha = flashPhase < 0.25 ? (0.25 - flashPhase) * 3.6 : 0;
              return (
                <circle
                  key={i}
                  cx={fx}
                  cy={fy}
                  r={18 + r3 * 26}
                  fill="#FFFFFF"
                  opacity={flashAlpha}
                  filter="url(#particle_soft_blur)"
                />
              );
            }

            if (preset === 'sound_rings_toa') {
              const isRight = i % 2 === 1;
              const ox = isRight ? width * 0.82 : width * 0.18;
              const oy = height * 0.27;
              const cyc = ((frame * 2.4 + i * 16) % 72) / 72;
              const rad = 22 + cyc * 240;
              return (
                <circle
                  key={i}
                  cx={ox}
                  cy={oy}
                  r={rad}
                  fill="none"
                  stroke={i % 3 === 0 ? '#FEF08A' : '#38BDF8'}
                  strokeWidth={5 - cyc * 3}
                  strokeDasharray="18 12"
                  opacity={(1 - cyc) * 0.65}
                />
              );
            }

            if (preset === 'vertical_jump_lines') {
              const x = r1 * width;
              const cyc = ((frame * (24 + r2 * 18) + r3 * height) % (height + 320)) - 160;
              const len = 110 + r3 * 220;
              return (
                <line
                  key={i}
                  x1={x}
                  y1={cyc}
                  x2={x}
                  y2={cyc + len}
                  stroke={i % 3 === 0 ? '#FEF08A' : '#FFFFFF'}
                  strokeWidth={2.5 + r2 * 4}
                  strokeLinecap="round"
                  opacity={0.28 + r3 * 0.44}
                />
              );
            }

            if (preset === 'dream_sparkles') {
              const x = r1 * width + Math.sin(frame * 0.04 + i) * 26;
              const y = ((r2 * height - frame * (0.8 + r3 * 1.1) + height) % (height + 80)) - 40;
              const tw = 0.3 + 0.7 * Math.abs(Math.sin(frame * 0.09 + i * 1.3));
              const sz = 7 + r3 * 11;
              const fill = i % 3 === 0 ? '#FEF08A' : i % 3 === 1 ? '#FBCFE8' : '#BAE6FD';
              return (
                <path
                  key={i}
                  d={`M ${x} ${y - sz} L ${x + sz * 0.28} ${y - sz * 0.28} L ${x + sz} ${y} L ${x + sz * 0.28} ${y + sz * 0.28} L ${x} ${y + sz} L ${x - sz * 0.28} ${y + sz * 0.28} L ${x - sz} ${y} L ${x - sz * 0.28} ${y - sz * 0.28} Z`}
                  fill={fill}
                  opacity={tw * 0.85}
                />
              );
            }

            if (preset === 'comedy_pain_sparks') {
              const ang = (i / Math.max(1, count)) * Math.PI * 2 + frame * 0.03;
              const pulse = ((frame * 1.8 + i * 9) % 40) / 40;
              const ox = width * 0.5 + Math.cos(ang) * (95 + pulse * 140);
              const oy = height * 0.58 + Math.sin(ang) * (75 + pulse * 110);
              const isBolt = i % 2 === 0;
              return isBolt ? (
                <polygon
                  key={i}
                  points="-8,-14 6,-2 -2,2 10,14 -8,3 0,-2"
                  fill={i % 4 === 0 ? '#EF4444' : '#FACC15'}
                  stroke="#1C1917"
                  strokeWidth="1.5"
                  opacity={(1 - pulse) * 0.88}
                  transform={`translate(${ox}, ${oy}) rotate(${(ang * 180) / Math.PI}) scale(${0.8 + r3 * 0.6})`}
                />
              ) : (
                <circle
                  key={i}
                  cx={ox}
                  cy={oy}
                  r={4 + r2 * 6}
                  fill="#FB923C"
                  opacity={(1 - pulse) * 0.72}
                />
              );
            }

            if (preset === 'falling_flipflops') {
              const x =
                ((r1 * width + Math.sin(frame * 0.045 + i * 1.9) * 38) % (width + 80)) - 40;
              const y = ((frame * (3.8 + r2 * 3.4) + r3 * height) % (height + 160)) - 80;
              const rot = (frame * (2.6 + r3 * 3.2) + i * 48) % 360;
              const sole = ['#0EA5E9', '#EF4444', '#22C55E', '#FACC15'][i % 4];
              const sc = 0.75 + r3 * 0.45;
              return (
                <g key={i} transform={`translate(${x}, ${y}) rotate(${rot}) scale(${sc})`} opacity={0.86}>
                  <ellipse cx="0" cy="0" rx="14" ry="30" fill={sole} stroke="#1E293B" strokeWidth="2.5" />
                  <path d="M -9 4 Q 0 -16 9 4" fill="none" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" />
                  <line x1="0" y1="-12" x2="0" y2="-18" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
                </g>
              );
            }

            if (preset === 'cozy_dust_and_fur') {
              const isFur = i % 4 === 0;
              const cyc = ((frame * (1.2 + r3 * 1.1) + r2 * height) % (height + 100)) - 50;
              const x =
                ((r1 * width + Math.sin(frame * 0.035 + i * 1.5) * 42 + frame * 0.45) %
                  (width + 60)) -
                30;
              if (isFur) {
                const rot = frame * (1.4 + r3) + i * 42;
                return (
                  <path
                    key={i}
                    d="M -12 4 Q 0 -6 14 2"
                    fill="none"
                    stroke="#FB923C"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    opacity={0.78}
                    transform={`translate(${x}, ${cyc}) rotate(${rot})`}
                  />
                );
              }
              return (
                <circle
                  key={i}
                  cx={x}
                  cy={cyc}
                  r={2.4 + r3 * 4.2}
                  fill="#FEF08A"
                  opacity={0.35 + 0.4 * Math.abs(Math.sin(frame * 0.06 + i))}
                />
              );
            }

            if (preset === 'golden_motes_sepia') {
              const x = ((r1 * width + frame * (1.1 + r2 * 1.4)) % (width + 80)) - 40;
              const y = r2 * (height * 0.85) + Math.sin(frame * 0.05 + i) * 24;
              return (
                <circle
                  key={i}
                  cx={x}
                  cy={y}
                  r={2.5 + r3 * 4.8}
                  fill={i % 2 === 0 ? '#FBBF24' : '#FDE68A'}
                  opacity={0.28 + 0.48 * Math.abs(Math.sin(frame * 0.07 + i))}
                />
              );
            }

            if (preset === 'scurrying_shadows') {
              const period = 42 + Math.floor(r3 * 34);
              const local = (frame + Math.floor(r1 * 80)) % period;
              const p = local / period;
              const dir = i % 2 === 0 ? 1 : -1;
              const x = dir > 0 ? -90 + p * (width + 180) : width + 90 - p * (width + 180);
              const y = height * (0.72 + r2 * 0.22) + Math.sin(p * Math.PI * 6) * 5;
              const sz = 0.8 + r3 * 0.6;
              return (
                <g
                  key={i}
                  transform={`translate(${x}, ${y}) scale(${dir * sz}, ${sz})`}
                  opacity={Math.sin(p * Math.PI) * 0.72}
                >
                  <ellipse cx="0" cy="0" rx="26" ry="11" fill="#1C1917" />
                  <circle cx="22" cy="-3" r="8" fill="#1C1917" />
                  <path d="M -24 2 Q -48 -8 -66 4" stroke="#1C1917" strokeWidth="3.5" fill="none" strokeLinecap="round" />
                </g>
              );
            }

            if (preset === 'electric_sparks_smoke') {
              const isSmoke = i % 3 === 0;
              if (isSmoke) {
                const life = ((frame * (1.1 + r3) + r2 * 140) % 140) / 140;
                const sx = width * 0.52 + (r1 - 0.5) * 220 + Math.sin(frame * 0.08 + i) * 24;
                const sy = height * 0.34 - life * (height * 0.28);
                return (
                  <ellipse
                    key={i}
                    cx={sx}
                    cy={sy}
                    rx={26 + life * 40}
                    ry={14 + life * 22}
                    fill="#94A3B8"
                    opacity={Math.sin(life * Math.PI) * 0.28}
                    filter="url(#particle_soft_blur)"
                  />
                );
              }
              const sparkOn = (frame % 48) >= 18 || frame > 175;
              const burst = (frame + Math.floor(r1 * 28)) % 30;
              const t = burst / 30;
              const vx = (r2 - 0.5) * 420;
              const vy = 480 * t * t - 80 * r3;
              const x = width * 0.5 + (r1 - 0.5) * 140 + vx * t;
              const y = height * 0.36 + vy;
              return sparkOn ? (
                <line
                  key={i}
                  x1={x}
                  y1={y}
                  x2={x - vx * 0.04}
                  y2={y - 16}
                  stroke={i % 2 === 0 ? '#38BDF8' : '#FB923C'}
                  strokeWidth="3.8"
                  strokeLinecap="round"
                  opacity={Math.max(0, 1 - t * 1.4)}
                />
              ) : null;
            }

            if (preset === 'twilight_rain') {
              const isRipple = i % 6 === 0;
              if (isRipple) {
                const cyc = (frame + Math.floor(r1 * 40)) % 40;
                const p = cyc / 40;
                const rx = 8 + p * 34;
                const cx = width * (0.15 + r2 * 0.7);
                const cy = height * (0.72 + r3 * 0.22);
                return (
                  <ellipse
                    key={i}
                    cx={cx}
                    cy={cy}
                    rx={rx}
                    ry={rx * 0.28}
                    fill="none"
                    stroke="#BAE6FD"
                    strokeWidth="2"
                    opacity={(1 - p) * 0.52}
                  />
                );
              }
              const dropLen = 28 + r3 * 24;
              const speed = 22 + r2 * 14;
              const y = ((r2 * (height + 120) + frame * speed) % (height + 140)) - 80;
              const x = (r1 * (width + 120) - y * 0.16 + (width + 120)) % (width + 60);
              return (
                <line
                  key={i}
                  x1={x}
                  y1={y}
                  x2={x - dropLen * 0.16}
                  y2={y + dropLen}
                  stroke="#93C5FD"
                  strokeWidth={1.6 + r3 * 1.3}
                  strokeLinecap="round"
                  opacity={0.34 + r3 * 0.32}
                />
              );
            }

            if (preset === 'birds_and_petals') {
              const isBird = i < 10;
              if (isBird) {
                const speedX = 3.2 + r2 * 2.4;
                const x = ((r1 * (width + 240) + frame * speedX) % (width + 240)) - 120;
                const y = height * (0.15 + r2 * 0.30) + Math.sin(frame * 0.08 + i) * 16;
                const flap = Math.sin(frame * 0.34 + i * 1.2) * 8;
                return (
                  <path
                    key={i}
                    d={`M -16 ${flap} Q -6 -10 0 0 Q 6 -10 16 ${flap}`}
                    fill="none"
                    stroke="#1E293B"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                    transform={`translate(${x}, ${y}) scale(${0.75 + r3 * 0.55})`}
                    opacity={0.78}
                  />
                );
              }
              const y = ((r2 * (height + 100) + frame * (2.2 + r3 * 2)) % (height + 100)) - 50;
              const x = r1 * width + Math.sin(frame * 0.06 + i) * 38;
              const rot = frame * 2.2 + i * 40;
              return (
                <ellipse
                  key={i}
                  cx={x}
                  cy={y}
                  rx="7"
                  ry="4"
                  fill={i % 2 === 0 ? '#FDE68A' : '#FCA5A5'}
                  opacity={0.72}
                  transform={`rotate(${rot} ${x} ${y})`}
                />
              );
            }

            if (preset === 'toxic_mist_haze') {
              const cyc = ((frame * (1.2 + r3 * 0.8) + r1 * width) % (width + 260)) - 130;
              const y = height * (0.64 + r2 * 0.32) + Math.sin(frame * 0.05 + i) * 18;
              return (
                <ellipse
                  key={i}
                  cx={cyc}
                  cy={y}
                  rx={85 + r3 * 75}
                  ry={28 + r2 * 26}
                  fill={i % 2 === 0 ? '#86EFAC' : '#94A3B8'}
                  opacity={0.22 + 0.14 * Math.sin(frame * 0.07 + i)}
                  filter="url(#particle_soft_blur)"
                />
              );
            }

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
