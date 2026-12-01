import React from 'react';
import { interpolate } from 'remotion';
import { SceneBgProps } from './Act1CityScenes';

export const renderPart3PrimeScene = (
  type: string,
  props: SceneBgProps
): React.ReactNode | null => {
  const { layer, frame, beatIdx, beatProgress } = props;

  // ---------------- SCENE 1: SLEP MEDICAL INFOGRAPHIC & YEAR 10 HOOK ----------------
  if (type === 'p3_medical_infographic') {
    const gridShift = (frame * 0.45) % 64;
    const isRevealBeat = beatIdx >= 1;

    if (layer === 'far') {
      return (
        <g>
          <defs>
            <radialGradient id="p3MedStudio" cx="50%" cy="42%" r="76%">
              <stop offset="0%" stopColor={isRevealBeat ? '#164E63' : '#1E293B'} />
              <stop offset="100%" stopColor="#020617" />
            </radialGradient>
            <pattern id="p3MedGrid" width="64" height="64" patternUnits="userSpaceOnUse">
              <path d="M 64 0 L 0 0 0 64" fill="none" stroke="rgba(56,189,248,0.12)" strokeWidth="2" />
            </pattern>
          </defs>
          <rect width="1920" height="1080" fill="url(#p3MedStudio)" />
          <g transform={`translate(${gridShift}, ${gridShift * 0.5})`}>
            <rect x="-64" y="-64" width="2048" height="1208" fill="url(#p3MedGrid)" />
          </g>
          {/* Faint Medical Cross & SLEP Lab Waveform */}
          <g stroke="rgba(74, 222, 128, 0.16)" strokeWidth="4" fill="none">
            <polyline points="120,210 260,210 295,155 325,255 360,185 390,210 540,210" />
            <circle cx="1640" cy="220" r="56" />
            <line x1="1640" y1="186" x2="1640" y2="254" />
            <line x1="1606" y1="220" x2="1674" y2="220" />
          </g>
        </g>
      );
    }

    if (layer === 'mid') {
      if (!isRevealBeat) {
        return (
          <g opacity="0.32">
            <line x1="120" y1="905" x2="1800" y2="905" stroke="#38BDF8" strokeWidth="3" strokeDasharray="16 12" />
          </g>
        );
      }
      return (
        <g>
          <rect x="0" y="760" width="1920" height="340" fill="#0F172A" />
          <rect x="0" y="760" width="1920" height="16" fill="#334155" />
          {/* Left Medical Storage Case (Cool & Dark Preserved Tablets) */}
          <g transform="translate(220, 470)">
            <rect x="0" y="0" width="380" height="290" rx="14" fill="#1E293B" stroke="#4ADE80" strokeWidth="5" />
            <rect x="0" y="0" width="380" height="54" rx="10" fill="#14532D" />
            <text x="190" y="36" fill="#BBF7D0" fontSize="22" fontWeight="900" textAnchor="middle">
              SLEP VERIFIED · 70–80%
            </text>
            {[0, 1, 2].map((i) => (
              <g key={i} transform={`translate(${54 + i * 106}, 105)`}>
                <rect x="0" y="0" width="76" height="118" rx="10" fill="#E2E8F0" stroke="#64748B" strokeWidth="3" />
                <rect x="14" y="20" width="20" height="32" rx="10" fill="#22C55E" />
                <rect x="42" y="20" width="20" height="32" rx="10" fill="#22C55E" />
                <rect x="14" y="64" width="20" height="32" rx="10" fill="#22C55E" />
                <rect x="42" y="64" width="20" height="32" rx="10" fill="#22C55E" />
              </g>
            ))}
          </g>
          {/* Right Bright Year-10 Sunrise Window */}
          <g transform="translate(1320, 200)">
            <rect x="0" y="0" width="420" height="360" rx="16" fill="#38BDF8" stroke="#E2E8F0" strokeWidth="10" />
            <circle cx="310" cy="110" r="64" fill="#FEF08A" />
            <path d="M 0 260 Q 140 200 280 250 T 420 230 L 420 360 L 0 360 Z" fill="#15803D" />
          </g>
        </g>
      );
    }

    return (
      <g opacity="0.4" stroke="#4ADE80" strokeWidth="6" fill="none">
        <polyline points="40,120 40,40 120,40" />
        <polyline points="1800,40 1880,40 1880,120" />
      </g>
    );
  }

  // ---------------- SCENE 2: YEAR 10 MORNING GYM YARD & ADULT KOPI ----------------
  if (type === 'p3_morning_gym_yard') {
    const mistDrift = Math.sin(frame * 0.04) * 45;

    if (layer === 'far') {
      return (
        <g>
          <defs>
            <linearGradient id="p3MorningSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0284C7" />
              <stop offset="55%" stopColor="#7DD3FC" />
              <stop offset="100%" stopColor="#FEF3C7" />
            </linearGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#p3MorningSky)" />
          <circle cx="1520" cy="230" r="115" fill="#FEF08A" opacity="0.88" />
          <circle cx="1520" cy="230" r="190" fill="#FDE68A" opacity="0.24" />
          {/* Rolling Misty Hills */}
          <path d="M 0 650 Q 480 500 960 610 Q 1440 490 1920 620 L 1920 1080 L 0 1080 Z" fill="#15803D" />
          {/* Morning Mist Ribbons */}
          <ellipse cx={640 + mistDrift} cy="625" rx="440" ry="34" fill="#FFFFFF" opacity="0.32" />
          <ellipse cx={1360 - mistDrift} cy="655" rx="380" ry="28" fill="#FFFFFF" opacity="0.28" />
          {/* Basecamp House with Solar Roof in Distance */}
          <g transform="translate(160, 390) scale(0.76)">
            <rect x="40" y="80" width="460" height="240" rx="8" fill="#F8FAFC" stroke="#334155" strokeWidth="6" />
            <polygon points="0,88 270,-82 540,88" fill="#991B1B" />
            <polygon points="105,-14 415,-14 465,54 55,54" fill="#1D4ED8" stroke="#E2E8F0" strokeWidth="4" />
          </g>
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g>
          {/* Vibrant Green Yard & Garden Beds */}
          <rect x="0" y="715" width="1920" height="385" fill="#16A34A" />
          <rect x="0" y="700" width="1920" height="30" fill="#15803D" />
          {/* Lush Thriving Vegetable Beds (Left) */}
          <g transform="translate(90, 745)">
            <rect x="0" y="0" width="440" height="190" rx="16" fill="#5C2D0C" stroke="#78350F" strokeWidth="6" />
            {[55, 145, 235, 325, 395].map((vx, i) => (
              <g key={i} transform={`translate(${vx}, 40)`}>
                <circle cx="0" cy="0" r="28" fill="#22C55E" />
                <circle cx="-14" cy="14" r="22" fill="#15803D" />
                <circle cx="14" cy="14" r="22" fill="#16A34A" />
                <circle cx="0" cy="82" r="28" fill="#16A34A" />
              </g>
            ))}
          </g>

          {/* DIY Iron Pipe & Concrete Outdoor Gym Station (Right) */}
          <g transform="translate(1240, 355)">
            {/* Welded Pull-Up & Squat Rack Frame */}
            <rect x="20" y="0" width="22" height="410" rx="6" fill="#334155" stroke="#0F172A" strokeWidth="4" />
            <rect x="340" y="0" width="22" height="410" rx="6" fill="#334155" stroke="#0F172A" strokeWidth="4" />
            <rect x="0" y="16" width="382" height="18" rx="6" fill="#64748B" stroke="#1E293B" strokeWidth="4" />
            {/* Concrete-Block Barbell Resting on Rack */}
            <rect x="-42" y="170" width="466" height="14" rx="5" fill="#94A3B8" />
            <rect x="-56" y="128" width="44" height="98" rx="8" fill="#475569" stroke="#1E293B" strokeWidth="4" />
            <rect x="394" y="128" width="44" height="98" rx="8" fill="#475569" stroke="#1E293B" strokeWidth="4" />
            {/* Wooden Exercise Bench */}
            <rect x="76" y="318" width="230" height="26" rx="8" fill="#78350F" stroke="#451A03" strokeWidth="4" />
            <rect x="100" y="344" width="20" height="66" fill="#1E293B" />
            <rect x="262" y="344" width="20" height="66" fill="#1E293B" />
          </g>
        </g>
      );
    }

    return (
      <g opacity="0.7">
        <ellipse cx="90" cy="990" rx="180" ry="95" fill="#14532D" />
        <ellipse cx="1835" cy="990" rx="180" ry="95" fill="#14532D" />
      </g>
    );
  }

  // ---------------- SCENE 3: CRYSTAL RIVER & WILDLIFE RECOVERY ----------------
  if (type === 'p3_crystal_river_wild') {
    const birdX = (frame * 4.5) % 2100;
    const deerWalk = Math.sin(frame * 0.14) * 4;
    const ripple = (frame * 2.4) % 180;

    if (layer === 'far') {
      return (
        <g>
          <defs>
            <linearGradient id="p3RiverSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0284C7" />
              <stop offset="60%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#E0F2FE" />
            </linearGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#p3RiverSky)" />
          <circle cx="1560" cy="175" r="82" fill="#FEF08A" />

          {/* Soaring Wild Birds */}
          {[0, 1, 2, 3].map((b) => {
            const bx = ((birdX + b * 140) % 2100) - 120;
            const by = 140 + (b % 2) * 45 + Math.sin(frame * 0.08 + b) * 14;
            const flap = Math.sin(frame * 0.28 + b) * 9;
            return (
              <path
                key={b}
                d={`M ${bx - 18} ${by + flap} Q ${bx - 8} ${by - 12} ${bx} ${by} Q ${bx + 8} ${by - 12} ${bx + 18} ${by + flap}`}
                stroke="#0F172A"
                strokeWidth="3.8"
                fill="none"
                strokeLinecap="round"
              />
            );
          })}

          {/* Distant Lush Emerald Forest Opposite Bank */}
          <path d="M 0 510 Q 460 390 960 470 Q 1440 370 1920 490 L 1920 740 L 0 740 Z" fill="#15803D" />
          {[140, 360, 620, 940, 1260, 1540, 1780].map((tx, i) => (
            <g key={i} transform={`translate(${tx}, ${430 + (i % 2) * 35})`}>
              <circle cx="0" cy="0" r="78" fill="#166534" />
              <circle cx="50" cy="20" r="56" fill="#16A34A" />
            </g>
          ))}

          {/* Grazing Herd of Wild Deer Across the River */}
          {[
            { x: 1120, y: 545, s: 1.0 },
            { x: 1255, y: 555, s: 0.85 },
            { x: 1365, y: 538, s: 0.72 },
          ].map((d, idx) => (
            <g key={idx} transform={`translate(${d.x + frame * 0.6}, ${d.y + deerWalk * 0.3}) scale(${d.s})`}>
              <ellipse cx="0" cy="0" rx="28" ry="14" fill="#B45309" />
              <rect x="-18" y="8" width="6" height="28" fill="#92400E" />
              <rect x="14" y="8" width="6" height="28" fill="#92400E" />
              <path d="M 18 -6 L 28 -30 L 38 -28" stroke="#B45309" strokeWidth="9" fill="none" strokeLinecap="round" />
              {/* Antlers on lead stag */}
              {idx === 0 && (
                <path d="M 28 -32 L 22 -48 M 28 -32 L 36 -46" stroke="#78350F" strokeWidth="3" fill="none" />
              )}
            </g>
          ))}
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g>
          {/* Far Grassy Clearing */}
          <rect x="0" y="575" width="1920" height="145" fill="#22C55E" />

          {/* Crystal-Clear Turquoise River */}
          <defs>
            <linearGradient id="p3CrystalWater" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0EA5E9" />
              <stop offset="55%" stopColor="#06B6D4" />
              <stop offset="100%" stopColor="#0284C7" />
            </linearGradient>
          </defs>
          <path d="M 0 650 Q 680 615 1920 660 L 1920 1080 L 0 1080 Z" fill="url(#p3CrystalWater)" />

          {/* Sparkling Water Current Streaks */}
          <g stroke="#E0F2FE" strokeWidth="4" strokeLinecap="round" opacity="0.65">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <line
                key={i}
                x1={((i * 340 + ripple) % 1920) - 80}
                y1={720 + (i % 3) * 75}
                x2={((i * 340 + ripple) % 1920) + 45}
                y2={720 + (i % 3) * 75}
              />
            ))}
          </g>

          {/* Visible Schools of Swimming River Fish Beneath Crystal Water */}
          {[
            { x: 920, y: 805, speed: 3.2, color: '#FACC15' },
            { x: 1120, y: 855, speed: 2.6, color: '#FB923C' },
            { x: 1380, y: 785, speed: 3.6, color: '#E2E8F0' },
            { x: 1580, y: 900, speed: 2.8, color: '#FDE047' },
          ].map((f, idx) => {
            const fx = 720 + ((f.x + frame * f.speed) % 1120);
            const fy = f.y + Math.sin(frame * 0.14 + idx) * 10;
            return (
              <g key={idx} transform={`translate(${fx}, ${fy})`} opacity="0.88">
                <ellipse cx="0" cy="0" rx="18" ry="8" fill={f.color} />
                <polygon points="-16,0 -28,-8 -28,8" fill={f.color} />
              </g>
            );
          })}

          {/* Mossy Overgrown Rusted Luxury Car Wreck on Right Bank */}
          <g transform="translate(1485, 535) rotate(-6)">
            <rect x="0" y="42" width="260" height="72" rx="16" fill="#7C2D12" stroke="#431407" strokeWidth="4" />
            <path d="M 38 42 L 76 6 L 180 6 L 214 42 Z" fill="#9A3412" />
            {/* Bright Moss & Wildflowers Growing Over Wreck */}
            <path d="M 10 42 Q 65 18 130 40 Q 195 16 250 42 Z" fill="#16A34A" />
            <circle cx="60" cy="30" r="6" fill="#FACC15" />
            <circle cx="155" cy="28" r="6" fill="#F472B6" />
          </g>

          {/* Left Mossy Riverbank Platform Where Adit & Kopi Sit */}
          <path d="M 0 650 Q 460 640 760 855 L 760 1080 L 0 1080 Z" fill="#15803D" />
          <ellipse cx="525" cy="790" rx="110" ry="42" fill="#475569" stroke="#334155" strokeWidth="4" />
        </g>
      );
    }

    return (
      <g opacity="0.72">
        {[120, 210, 1740, 1840].map((rx, idx) => (
          <path
            key={idx}
            d={`M ${rx} 1080 Q ${rx + Math.sin(frame * 0.08 + idx) * 18} 920 ${rx + 14} 840`}
            stroke="#14532D"
            strokeWidth="18"
            fill="none"
            strokeLinecap="round"
          />
        ))}
      </g>
    );
  }

  // ---------------- SCENE 4: 40-YEAR TIME-LAPSE MONTAGE (YEAR 10 -> YEAR 50) ----------------
  if (type === 'p3_timelapse_aging') {
    const rawProg = beatIdx >= 1 ? 1 : interpolate(beatProgress, [0.12, 0.94], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    // Rapid day-night cycle visual pulses during Beat 0 time-lapse, settling into calm golden-blue Year 50 in Beat 1
    const cycleWave = beatIdx === 0 ? Math.sin(beatProgress * Math.PI * 6) : -0.4;
    const isNightFlash = beatIdx === 0 && cycleWave > 0.45;
    const treeScale = 0.65 + rawProg * 0.72;
    const vineGrowth = rawProg;

    if (layer === 'far') {
      return (
        <g>
          <defs>
            <linearGradient id="p3TimelapseSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={isNightFlash ? '#0F172A' : '#0284C7'} />
              <stop offset="65%" stopColor={isNightFlash ? '#312E81' : '#7DD3FC'} />
              <stop offset="100%" stopColor={isNightFlash ? '#1E293B' : '#FDE68A'} />
            </linearGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#p3TimelapseSky)" />

          {/* Sweeping Time-Lapse Sun / Moon Arc */}
          {beatIdx === 0 ? (
            <circle
              cx={260 + ((beatProgress * 3 * 1400) % 1400)}
              cy={320 - Math.sin(((beatProgress * 3) % 1) * Math.PI) * 210}
              r={isNightFlash ? 44 : 68}
              fill={isNightFlash ? '#E0F2FE' : '#FEF08A'}
              opacity="0.9"
            />
          ) : (
            <circle cx="1520" cy="210" r="88" fill="#FEF08A" opacity="0.82" />
          )}

          <path d="M 0 650 Q 480 510 960 630 Q 1440 500 1920 630 L 1920 1080 L 0 1080 Z" fill="#14532D" />

          {/* Giant Tree Behind House Growing Over 40 Years */}
          <g transform={`translate(1430, 680) scale(${treeScale})`}>
            <rect x="-26" y="-220" width="52" height="240" rx="12" fill="#451A03" />
            <circle cx="0" cy="-265" r="145" fill="#15803D" />
            <circle cx="-110" cy="-215" r="105" fill="#166534" />
            <circle cx="110" cy="-210" r="110" fill="#16A34A" />
          </g>
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g>
          <rect x="0" y="720" width="1920" height="380" fill="#16A34A" />
          {/* Same Basecamp House Weathering + Overgrown With Vines Over 40 Years */}
          <g transform="translate(210, 345)">
            <rect
              x="40"
              y="80"
              width="520"
              height="310"
              rx="8"
              fill={rawProg > 0.5 ? '#CBD5E1' : '#F8FAFC'}
              stroke="#334155"
              strokeWidth="6"
            />
            <polygon points="0,88 300,-100 600,88" fill={rawProg > 0.5 ? '#7F1D1D' : '#B91C1C'} />
            <rect x="115" y="160" width="135" height="100" rx="8" fill="#BAE6FD" stroke="#334155" strokeWidth="5" />
            <rect x="355" y="190" width="110" height="200" rx="6" fill="#78350F" />
            {/* Climbing Green Vines & Moss Spreading Across Walls */}
            <g opacity={vineGrowth}>
              <path d="M 48 390 Q 95 250 75 110 Q 130 90 195 115" stroke="#15803D" strokeWidth="12" fill="none" strokeLinecap="round" />
              <path d="M 520 390 Q 470 270 505 140 Q 430 95 360 110" stroke="#16A34A" strokeWidth="10" fill="none" strokeLinecap="round" />
              <circle cx="95" cy="240" r="24" fill="#22C55E" />
              <circle cx="145" cy="120" r="28" fill="#16A34A" />
              <circle cx="480" cy="220" r="26" fill="#15803D" />
            </g>
          </g>
        </g>
      );
    }

    return (
      <g opacity="0.65">
        <ellipse cx="90" cy="990" rx={140 + rawProg * 65} ry={80 + rawProg * 35} fill="#14532D" />
        <ellipse cx="1840" cy="990" rx={140 + rawProg * 65} ry={80 + rawProg * 35} fill="#14532D" />
      </g>
    );
  }

  // ---------------- SCENE 5: ELDER-SAFE SINGLE-STORY HOME (NO STAIRS + HANDRAILS) ----------------
  if (type === 'p3_elder_safe_house') {
    if (layer === 'far') {
      return (
        <g>
          <defs>
            <linearGradient id="p3SafeWall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FEF3C7" />
              <stop offset="100%" stopColor="#FDE68A" />
            </linearGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#p3SafeWall)" />
          {/* Warm Wood Wainscoting */}
          <rect x="0" y="540" width="1920" height="230" fill="#D97706" opacity="0.22" />
          {/* Wide Level Patio Sliding Window (Zero Steps!) */}
          <g transform="translate(160, 145)">
            <rect x="0" y="0" width="460" height="390" rx="10" fill="#BAE6FD" stroke="#78350F" strokeWidth="12" />
            <path d="M 0 280 Q 180 230 460 285 L 460 390 L 0 390 Z" fill="#22C55E" />
            <line x1="230" y1="0" x2="230" y2="390" stroke="#78350F" strokeWidth="8" />
          </g>
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g>
          {/* Flat Non-Slip Textured Floor (Zero Stairs, Zero Tripping Hazards!) */}
          <rect x="0" y="755" width="1920" height="345" fill="#92400E" />
          <rect x="0" y="755" width="1920" height="16" fill="#78350F" />
          {/* Anti-slip rubber floor grip strips */}
          {[220, 560, 900, 1240, 1580].map((gx) => (
            <rect key={gx} x={gx} y="885" width="190" height="14" rx="6" fill="#451A03" opacity="0.4" />
          ))}

          {/* Waist-Height Lowered Pantry & Storage Shelves (No Reaching High!) */}
          <g transform="translate(1280, 495)">
            <rect x="0" y="0" width="490" height="260" rx="10" fill="#78350F" stroke="#451A03" strokeWidth="6" />
            <rect x="16" y="88" width="458" height="14" fill="#451A03" />
            <rect x="16" y="176" width="458" height="14" fill="#451A03" />
            {/* Neat Waist-Level Jars, Water & First Aid */}
            {[42, 118, 194, 270, 355].map((jx, i) => (
              <rect key={i} x={jx} y="34" width="46" height="54" rx="6" fill={i % 2 === 0 ? '#F59E0B' : '#38BDF8'} stroke="#1E293B" strokeWidth="2.5" />
            ))}
            <rect x="330" y="114" width="110" height="62" rx="8" fill="#F8FAFC" stroke="#DC2626" strokeWidth="4" />
            <rect x="378" y="126" width="14" height="38" fill="#DC2626" />
            <rect x="366" y="138" width="38" height="14" fill="#DC2626" />
          </g>

          {/* Continuous Wooden & Brushed-Steel Wall Handrail Across Entire Room */}
          <g transform="translate(0, 585)">
            {[120, 420, 720, 1020, 1320, 1620].map((bx) => (
              <rect key={bx} x={bx} y="10" width="18" height="38" rx="4" fill="#475569" stroke="#1E293B" strokeWidth="3" />
            ))}
            <rect x="0" y="0" width="1920" height="24" rx="10" fill="#B45309" stroke="#451A03" strokeWidth="5" />
            <line x1="20" y1="6" x2="1900" y2="6" stroke="#FEF08A" strokeWidth="3" opacity="0.38" />
          </g>
        </g>
      );
    }

    return (
      <g opacity="0.65">
        <rect x="-10" y="0" width="75" height="1080" fill="#451A03" />
        <rect x="1855" y="0" width="75" height="1080" fill="#451A03" />
      </g>
    );
  }

  return null;
};
