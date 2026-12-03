import React from 'react';
import { useCurrentFrame } from 'remotion';
import { ParticlePreset } from '../types';
import { seededRandom } from '../utils/prng';

export const ParticleSystem: React.FC<{
  preset?: ParticlePreset;
  beatIdx?: number;
  frozen?: boolean;
  freezeFrame?: number;
}> = ({
  preset = 'none',
  beatIdx = 0,
  frozen = false,
  freezeFrame = 0,
}) => {
  const rawFrame = useCurrentFrame();
  const frame = frozen ? freezeFrame : rawFrame;
  if (!preset || preset === 'none') return null;

  const count =
    preset === 'rain'
      ? 64
      : preset === 'water_rush'
      ? 52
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

  return (
    <svg
      width="1920"
      height="1080"
      viewBox="0 0 1920 1080"
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
    >
      {Array.from({ length: count }).map((_, i) => {
        const r1 = seededRandom(i * 11 + 1);
        const r2 = seededRandom(i * 11 + 2);
        const r3 = seededRandom(i * 11 + 3);

        if (preset === 'embers') {
          const life = ((frame * (1.2 + r3 * 1.4) + r2 * 400) % 420) / 420;
          const x = r1 * 1920 + Math.sin(frame * 0.06 + i) * 45;
          const y = 1120 - life * 1240;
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
          const x = 1050 + r1 * 480 + vx * t;
          const y = 420 + vy;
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
          const x = (r1 * 1920 + frame * (0.6 + r3)) % 1920;
          const y = 260 + r2 * 700 + Math.sin(frame * 0.09 + i) * 32;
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
          const y = ((r2 * 1200 + frame * speed) % 1220) - 80;
          const x = (r1 * 2040 - (y * 0.14) + 2040) % 1980;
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
          const fall = ((frame * (10 + r3 * 12) + r2 * 900) % 1220) - 80;
          const x = r1 * 1920 + Math.sin(frame * 0.08 + i) * 18;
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
          const startX = 280 + r2 * 1680;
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
          const x = 440 + r2 * 1080 + (r2 - 0.5) * cyc * 900;
          const y = 340 + cyc * 720;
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
          const x = ((r1 * 2120 + frame * speedX) % 2120) - 100;
          const y = ((r2 * 1240 + frame * driftY + Math.sin(frame * 0.055 + i * 1.4) * 55) % 1200) - 60;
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
          const x = r1 * 1920 + Math.sin(frame * 0.03 + i) * 28;
          const y = r2 * 960 + Math.cos(frame * 0.04 + i) * 24;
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

        // Default: atmospheric floating dust motes
        const x = (r1 * 1920 + frame * (0.4 + r3 * 0.5)) % 1920;
        const y = r2 * 1020 + Math.sin(frame * 0.04 + i) * 20;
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
  );
};
