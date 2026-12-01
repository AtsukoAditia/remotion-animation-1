import React from 'react';
import { interpolate } from 'remotion';
import { SceneBgProps } from './Act1CityScenes';

export const renderPart4FinaleScene = (
  type: string,
  props: SceneBgProps
): React.ReactNode | null => {
  const { layer, frame, beatIdx, beatProgress } = props;

  // ---------------- SCENE 1: OVERGROWN TERRACE MORNING (YEAR 70, AGE 92) ----------------
  if (type === 'p4_overgrown_terrace_morning') {
    const vineSway = Math.sin(frame * 0.04) * 8;
    if (layer === 'far') {
      return (
        <g>
          <defs>
            <linearGradient id="p4MorningSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0284C7" />
              <stop offset="55%" stopColor="#BAE6FD" />
              <stop offset="100%" stopColor="#FEF08A" />
            </linearGradient>
            <linearGradient id="p4MorningBeam" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFBEB" stopOpacity="0.46" />
              <stop offset="100%" stopColor="#FEF08A" stopOpacity="0" />
            </linearGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#p4MorningSky)" />
          <circle cx="1520" cy="240" r="118" fill="#FEF08A" opacity="0.88" />
          <circle cx="1520" cy="240" r="205" fill="#FDE047" opacity="0.22" />
          <path d="M 0 640 Q 480 510 960 610 Q 1440 500 1920 630 L 1920 1080 L 0 1080 Z" fill="#15803D" />
          <path d="M 0 710 Q 560 600 1120 700 Q 1540 610 1920 710 L 1920 1080 L 0 1080 Z" fill="#166534" />
          <polygon points="1180,80 1760,80 1920,1040 780,1040" fill="url(#p4MorningBeam)" />
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g>
          {/* Lush Green Lawn & Wildflowers */}
          <rect x="0" y="720" width="1920" height="360" fill="#16A34A" />
          {/* Aged Basecamp Cottage Completely Draped in Organic Climbing Vines & Flowers */}
          <g transform="translate(110, 175)">
            <rect x="0" y="80" width="540" height="520" rx="10" fill="#E7E5E4" stroke="#57534E" strokeWidth="6" />
            <polygon points="-45,95 270,-110 585,95" fill="#7C2D12" stroke="#451A03" strokeWidth="6" />
            {/* Open Doorway Adit Steps Out From */}
            <rect x="200" y="255" width="175" height="345" rx="8" fill="#1C1917" stroke="#78350F" strokeWidth="10" />
            <polygon points="200,255 245,275 245,580 200,600" fill="#92400E" />

            {/* Winding Climbing Vine Stems */}
            <path d="M 30 585 Q 95 450 55 315 Q 20 190 135 90" stroke="#14532D" strokeWidth="9" fill="none" strokeLinecap="round" />
            <path d="M 505 585 Q 435 455 475 330 Q 515 215 410 95" stroke="#14532D" strokeWidth="9" fill="none" strokeLinecap="round" />
            <path d="M 110 105 Q 270 155 430 110" stroke="#15803D" strokeWidth="7" fill="none" strokeLinecap="round" />

            {/* Organic Overlapping Ivy Foliage Clusters & Wildflowers */}
            {[
              [42, 130, 38],
              [98, 108, 34],
              [148, 135, 30],
              [62, 230, 40],
              [115, 255, 32],
              [46, 355, 44],
              [95, 465, 42],
              [48, 530, 36],
              [435, 118, 38],
              [485, 165, 42],
              [445, 250, 36],
              [492, 345, 44],
              [448, 445, 40],
              [485, 525, 34],
              [265, 132, 32],
              [335, 120, 28],
            ].map(([cx, cy, r], i) => (
              <g key={i} transform={`translate(${cx}, ${cy})`}>
                <circle cx="0" cy="0" r={r} fill={i % 3 === 0 ? '#15803D' : i % 3 === 1 ? '#166534' : '#22C55E'} opacity="0.94" />
                <circle cx={-r * 0.45} cy={r * 0.25} r={r * 0.58} fill="#14532D" opacity="0.72" />
                <circle cx={r * 0.42} cy={-r * 0.28} r={r * 0.52} fill="#16A34A" opacity="0.88" />
                {i % 2 === 0 && <circle cx="-8" cy="-6" r="5.5" fill="#F472B6" />}
                {i % 3 === 0 && <circle cx="11" cy="8" r="5" fill="#FACC15" />}
                {i % 4 === 0 && <circle cx="2" cy="-12" r="4.5" fill="#FFFFFF" />}
              </g>
            ))}
          </g>

          {/* Warm Wooden Terrace Porch Floor & Garden Railing (Raised slightly for clean subtitle clearance!) */}
          <rect x="0" y="765" width="1920" height="315" fill="#78350F" stroke="#451A03" strokeWidth="6" />
          <rect x="0" y="765" width="1920" height="22" fill="#92400E" />
          {[1220, 1490, 1760].map((px) => (
            <rect key={px} x={px} y="630" width="22" height="140" fill="#451A03" />
          ))}
          <rect x="1160" y="630" width="760" height="18" fill="#78350F" />
          {/* Terracotta Flower Pots */}
          {[1290, 1640].map((fx, idx) => (
            <g key={idx} transform={`translate(${fx}, 710)`}>
              <polygon points="-24,0 24,0 18,55 -18,55" fill="#B45309" stroke="#78350F" strokeWidth="3" />
              <circle cx="0" cy="-14" r="24" fill="#16A34A" />
              <circle cx="-10" cy="-22" r="6" fill="#FACC15" />
              <circle cx="10" cy="-16" r="6" fill="#F472B6" />
            </g>
          ))}
        </g>
      );
    }

    return (
      <g opacity="0.72">
        <g transform={`translate(${vineSway}, 0)`}>
          <ellipse cx="75" cy="60" rx="145" ry="75" fill="#14532D" />
          <circle cx="115" cy="85" r="9" fill="#FACC15" />
          <ellipse cx="1850" cy="70" rx="155" ry="80" fill="#14532D" />
          <circle cx="1790" cy="95" r="9" fill="#F472B6" />
        </g>
      </g>
    );
  }

  // ---------------- SCENE 2: SEALING 70-YEAR JOURNALS IN AIRTIGHT STEEL BOX ----------------
  if (type === 'p4_terrace_steel_box') {
    if (layer === 'far') {
      return (
        <g>
          <defs>
            <linearGradient id="p4AfternoonSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0369A1" />
              <stop offset="55%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#FDE68A" />
            </linearGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#p4AfternoonSky)" />
          <circle cx="1550" cy="360" r="130" fill="#FEF08A" opacity="0.82" />
          <path d="M 0 650 Q 480 540 960 640 Q 1440 530 1920 650 L 1920 1080 L 0 1080 Z" fill="#14532D" />
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g>
          {/* Cozy Covered Wooden Terrace & Shelves Holding 70 Years of Journals */}
          <rect x="0" y="750" width="1920" height="330" fill="#451A03" />
          <rect x="0" y="750" width="1920" height="20" fill="#78350F" />
          {/* Wooden Terrace Columns */}
          <rect x="95" y="0" width="70" height="770" fill="#78350F" stroke="#451A03" strokeWidth="6" />
          <rect x="1755" y="0" width="70" height="770" fill="#78350F" stroke="#451A03" strokeWidth="6" />

          {/* Left Towering Stacks of 70-Year Journals Ready to Archive */}
          <g transform="translate(230, 515)">
            {[
              { y: 195, label: 'THN 1–15', color: '#B91C1C' },
              { y: 145, label: 'THN 16–30', color: '#1D4ED8' },
              { y: 95, label: 'THN 31–45', color: '#15803D' },
              { y: 45, label: 'THN 46–60', color: '#D97706' },
              { y: -5, label: 'THN 61–69', color: '#7C3AED' },
            ].map((bk, idx) => (
              <g key={idx} transform={`translate(${(idx % 2) * 8}, ${bk.y})`}>
                <rect x="0" y="0" width="230" height="48" rx="6" fill={bk.color} stroke="#0F172A" strokeWidth="4" />
                <rect x="18" y="8" width="150" height="32" rx="4" fill="#FEF3C7" />
                <text x="93" y="30" fill="#1E293B" fontSize="17" fontWeight="900" textAnchor="middle">
                  {bk.label}
                </text>
              </g>
            ))}
          </g>

          {/* Right Brass Lantern & Silica Moisture Packs */}
          <g transform="translate(1480, 610)">
            <rect x="0" y="60" width="195" height="90" rx="8" fill="#334155" stroke="#0F172A" strokeWidth="4" />
            <text x="98" y="112" fill="#E2E8F0" fontSize="16" fontWeight="900" textAnchor="middle">
              SILIKA KEDAP
            </text>
            <g transform="translate(95, -55)">
              <rect x="-32" y="0" width="64" height="82" rx="8" fill="#FEF08A" stroke="#78350F" strokeWidth="5" />
              <circle cx="0" cy="40" r="85" fill="#FDE047" opacity="0.22" />
            </g>
          </g>
        </g>
      );
    }

    return (
      <g opacity="0.65">
        <ellipse cx="90" cy="90" rx="140" ry="70" fill="#14532D" />
        <ellipse cx="1830" cy="90" rx="140" ry="70" fill="#14532D" />
      </g>
    );
  }

  // ---------------- SCENE 3: PEACEFUL SUNSET FAREWELL ON TERRACE CHAIR ----------------
  if (type === 'p4_terrace_sunset_farewell') {
    const sunSetY =
      beatIdx >= 1
        ? interpolate(beatProgress, [0, 1], [415, 535], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          })
        : 415;
    const chimeSwing = Math.sin(frame * 0.07) * 5;

    if (layer === 'far') {
      return (
        <g>
          <defs>
            <linearGradient id="p4FarewellSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={beatIdx >= 1 ? '#3B0764' : '#4C1D95'} />
              <stop offset="42%" stopColor="#BE185D" />
              <stop offset="76%" stopColor="#F97316" />
              <stop offset="100%" stopColor="#FDE047" />
            </linearGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#p4FarewellSky)" />
          {/* Slowly Setting Giant Warm Sunset Sun */}
          <circle cx="1420" cy={sunSetY} r="165" fill="#FEF08A" opacity="0.92" />
          <circle cx="1420" cy={sunSetY} r="275" fill="#FB923C" opacity="0.28" />
          {/* Layered Peaceful Green-Violet Valley Hills */}
          <path d="M 0 650 Q 480 510 960 630 Q 1440 520 1920 655 L 1920 1080 L 0 1080 Z" fill="#312E81" opacity="0.72" />
          <path d="M 0 715 Q 520 605 1040 700 Q 1520 595 1920 710 L 1920 1080 L 0 1080 Z" fill="#1E1B4B" opacity="0.88" />
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g>
          {/* Wooden Terrace Veranda & Valley Railings */}
          <rect x="0" y="795" width="1920" height="285" fill="#451A03" stroke="#292524" strokeWidth="6" />
          <rect x="0" y="795" width="1920" height="20" fill="#78350F" />
          {[220, 620, 1020, 1420, 1780].map((rx) => (
            <rect key={rx} x={rx} y="670" width="22" height="130" fill="#451A03" />
          ))}
          <rect x="0" y="670" width="1920" height="18" fill="#78350F" />

          {/* Hanging Peaceful Terrace Wind Chime */}
          <g transform={`translate(1540, 90) rotate(${chimeSwing})`}>
            <line x1="0" y1="-90" x2="0" y2="0" stroke="#CBD5E1" strokeWidth="4" />
            <ellipse cx="0" cy="0" rx="44" ry="12" fill="#78350F" />
            {[-26, -10, 6, 22].map((cx, i) => (
              <rect
                key={i}
                x={cx}
                y="12"
                width="8"
                height={78 + (i % 2) * 22}
                rx="4"
                fill="#E2E8F0"
                stroke="#94A3B8"
                strokeWidth="1.5"
              />
            ))}
          </g>

          {/* Soft Drifting Warm Autumn/Evening Leaves in Breeze */}
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const p = ((frame * 1.4 + i * 240) % 1920) / 1920;
            const lx = 1960 - p * 2040;
            const ly = 210 + i * 95 + Math.sin(frame * 0.07 + i) * 28;
            return (
              <ellipse
                key={i}
                cx={lx}
                cy={ly}
                rx="13"
                ry="6"
                fill={i % 2 === 0 ? '#FB923C' : '#FACC15'}
                opacity="0.72"
                transform={`rotate(${(frame * 3 + i * 45) % 360} ${lx} ${ly})`}
              />
            );
          })}
        </g>
      );
    }

    return (
      <g opacity="0.74">
        <rect x="-10" y="0" width="90" height="1080" fill="#1C1917" />
        <rect x="1840" y="0" width="90" height="1080" fill="#1C1917" />
      </g>
    );
  }

  // ---------------- SCENE 4: TIMELAPSE YEAR 70 -> 80 (EMPTY HOUSE RECLAIMED) ----------------
  if (type === 'p4_basecamp_overgrown_ruin') {
    const dayAngle = (frame * 0.14) % (Math.PI * 2);
    const dayBrightness = 0.5 + 0.5 * Math.sin(dayAngle);
    const collapseT = Math.min(1, frame / 110);
    const treeGrowth = interpolate(collapseT, [0, 1], [0.52, 1.0]);

    if (layer === 'far') {
      return (
        <g>
          <rect
            width="1920"
            height="1080"
            fill={dayBrightness > 0.55 ? '#38BDF8' : dayBrightness > 0.25 ? '#F97316' : '#0F172A'}
          />
          {/* Fast Orbiting Sun & Moon Time-Lapse Arc */}
          <circle
            cx={960 + Math.cos(dayAngle) * 760}
            cy={520 - Math.sin(dayAngle) * 420}
            r="84"
            fill="#FEF08A"
            opacity={Math.max(0.1, dayBrightness)}
          />
          <circle
            cx={960 - Math.cos(dayAngle) * 760}
            cy={520 + Math.sin(dayAngle) * 420}
            r="64"
            fill="#E2E8F0"
            opacity={Math.max(0.1, 1 - dayBrightness)}
          />
          <path d="M 0 650 Q 480 540 960 640 Q 1440 530 1920 650 L 1920 1080 L 0 1080 Z" fill="#14532D" />
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g>
          <rect x="0" y="750" width="1920" height="330" fill="#166534" />
          {/* Same Basecamp Cottage Slowly Collapsing as Giant Tree Bursts Through Roof */}
          <g transform="translate(460, 260)">
            {/* Weathered Walls */}
            <rect x="120" y="210" width="760" height="330" rx="8" fill="#94A3B8" stroke="#475569" strokeWidth="6" />
            {/* Sagging / Collapsing Roof Halves */}
            <polygon
              points="70,220 500,30 500,220"
              fill="#7F1D1D"
              transform={`translate(0, ${collapseT * 52}) rotate(${-collapseT * 14} 120 220)`}
            />
            <polygon
              points="930,220 500,30 500,220"
              fill="#991B1B"
              transform={`translate(0, ${collapseT * 60}) rotate(${collapseT * 16} 880 220)`}
            />

            {/* Giant Emergent Banyan/Rainforest Tree Bursting Straight Out of Living Room! */}
            <g transform={`translate(500, 520) scale(${treeGrowth})`}>
              <path d="M -52 20 Q -36 -180 -14 -340 L 18 -340 Q 38 -180 56 20 Z" fill="#78350F" stroke="#451A03" strokeWidth="5" />
              <circle cx="-120" cy="-350" r="135" fill="#15803D" />
              <circle cx="120" cy="-340" r="145" fill="#16A34A" />
              <circle cx="0" cy="-420" r="175" fill="#22C55E" />
              <circle cx="0" cy="-310" r="130" fill="#166534" opacity="0.85" />
            </g>

            {/* Dense Moss Overgrowth */}
            <ellipse cx="220" cy="520" rx="190" ry="65" fill="#15803D" />
            <ellipse cx="760" cy="515" rx="200" ry="70" fill="#166534" />
          </g>

          {/* Untouched Gleaming Stainless-Steel Journal Box Resting on Moss Mound */}
          <g transform="translate(960, 815)">
            <ellipse cx="0" cy="48" rx="190" ry="34" fill="#14532D" />
            <rect x="-118" y="-32" width="236" height="72" rx="10" fill="#CBD5E1" stroke="#334155" strokeWidth="4.5" />
            <rect x="-122" y="-38" width="244" height="22" rx="8" fill="#E2E8F0" stroke="#334155" strokeWidth="4" />
            <rect x="-86" y="-10" width="172" height="32" rx="5" fill="#1E293B" stroke="#FACC15" strokeWidth="2" />
            <text x="0" y="11" fill="#FACC15" fontSize="12" fontWeight="900" textAnchor="middle">
              CATATAN MANUSIA TERAKHIR
            </text>
          </g>
        </g>
      );
    }

    return (
      <g opacity="0.72">
        <ellipse cx="105" cy="995" rx="220" ry="125" fill="#052E16" />
        <ellipse cx="1815" cy="995" rx="220" ry="125" fill="#052E16" />
      </g>
    );
  }

  // ---------------- SCENE 5: FALLING SATELLITES & MILKY WAY NIGHT SKY ----------------
  if (type === 'p4_satellite_meteor_shower') {
    if (layer === 'far') {
      return (
        <g>
          <defs>
            <linearGradient id="p4CosmosNight" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#020617" />
              <stop offset="55%" stopColor="#0F172A" />
              <stop offset="100%" stopColor="#1E1B4B" />
            </linearGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#p4CosmosNight)" />
          {/* Luminous Milky Way Band (Zero Light Pollution!) */}
          <path d="M -120 140 Q 860 320 1980 760 L 1980 1020 Q 860 560 -120 400 Z" fill="#38BDF8" opacity="0.11" />
          <path d="M -120 220 Q 860 380 1980 810 L 1980 940 Q 860 510 -120 330 Z" fill="#A855F7" opacity="0.09" />

          {/* 90 Crystal-Clear Twinkling Stars */}
          {Array.from({ length: 90 }).map((_, i) => {
            const sx = (i * 193 + 37) % 1900;
            const sy = (i * 109 + 23) % 740;
            const twinkle = 0.4 + 0.6 * Math.sin(frame * 0.12 + i * 1.9);
            return (
              <circle
                key={i}
                cx={sx}
                cy={sy}
                r={(i % 3) + 1.3}
                fill={i % 6 === 0 ? '#FEF08A' : i % 5 === 0 ? '#BAE6FD' : '#FFFFFF'}
                opacity={twinkle}
              />
            );
          })}

          {/* Hero Burning Deorbiting Satellite Silhouettes */}
          {[0, 1, 2].map((idx) => {
            const cyc = ((frame * (1.1 + idx * 0.35) + idx * 42) % 110) / 110;
            const sx = 1650 - idx * 320 - cyc * 720;
            const sy = 90 + idx * 75 + cyc * 460;
            const op = Math.sin(cyc * Math.PI);
            return (
              <g key={idx} transform={`translate(${sx}, ${sy})`} opacity={op}>
                <line x1="0" y1="0" x2="210" y2="-134" stroke="#38BDF8" strokeWidth="9" opacity="0.35" strokeLinecap="round" />
                <line x1="0" y1="0" x2="155" y2="-99" stroke="#FACC15" strokeWidth="5" opacity="0.85" strokeLinecap="round" />
                <g transform="rotate(-32)">
                  <rect x="-12" y="-8" width="24" height="16" rx="3" fill="#E2E8F0" />
                  <rect x="-42" y="-5" width="24" height="10" fill="#38BDF8" />
                  <rect x="18" y="-5" width="24" height="10" fill="#38BDF8" />
                </g>
                <circle cx="0" cy="0" r="14" fill="#FEF08A" opacity="0.7" />
              </g>
            );
          })}
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g>
          {/* Silhouetted Overgrown Former City Skyline Under Cosmic Night */}
          <path d="M 0 820 Q 480 760 960 805 Q 1440 755 1920 825 L 1920 1080 L 0 1080 Z" fill="#064E3B" opacity="0.45" />
          {[
            [140, 625, 130, 255],
            [320, 560, 145, 320],
            [610, 660, 120, 220],
            [860, 530, 165, 350],
            [1120, 610, 135, 270],
            [1490, 570, 160, 310],
            [1710, 635, 130, 245],
          ].map(([bx, by, bw, bh], i) => (
            <g key={i}>
              <rect x={bx} y={by} width={bw} height={bh} rx="6" fill="#090D16" stroke="#1E293B" strokeWidth="2" />
              {/* Broken Dark Windows */}
              {Array.from({ length: 3 }).map((_, r) =>
                Array.from({ length: 2 }).map((__, c) => (
                  <rect
                    key={`${r}_${c}`}
                    x={bx + 20 + c * (bw * 0.42)}
                    y={by + 28 + r * 48}
                    width={bw * 0.24}
                    height="24"
                    rx="3"
                    fill="#0F172A"
                  />
                ))
              )}
              {/* Organic Jungle Foliage Crown & Hanging Vines */}
              <path
                d={`M ${bx - 12} ${by + 18} Q ${bx + bw * 0.3} ${by - 32} ${bx + bw * 0.7} ${by - 18} Q ${bx + bw + 14} ${by + 14} ${bx + bw * 0.85} ${by + 84} Q ${bx + bw * 0.4} ${by + 58} ${bx - 8} ${by + 74} Z`}
                fill="#052E16"
              />
              <ellipse cx={bx + bw * 0.3} cy={by + 145} rx="38" ry="26" fill="#064E3B" opacity="0.85" />
            </g>
          ))}
          <path d="M 0 830 Q 480 790 960 835 Q 1440 785 1920 830 L 1920 1080 L 0 1080 Z" fill="#020617" />
        </g>
      );
    }

    return (
      <g opacity="0.82">
        <ellipse cx="110" cy="1005" rx="220" ry="120" fill="#020617" />
        <ellipse cx="1810" cy="1005" rx="220" ry="120" fill="#020617" />
      </g>
    );
  }

  // ---------------- SCENE 6: SKYSCRAPER REBAR CORROSION & COLLAPSE (YEAR 90) ----------------
  if (type === 'p4_skyscraper_collapse') {
    const isCollapseBeat = beatIdx >= 1;
    const collapseT = isCollapseBeat
      ? interpolate(beatProgress, [0.06, 0.74], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;
    const crackGrow = isCollapseBeat ? 1 : beatProgress;
    const rustSwelling = isCollapseBeat ? 1 : Math.min(1, beatProgress * 1.4);

    if (layer === 'far') {
      return (
        <g>
          <defs>
            <linearGradient id="p4CollapseSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#334155" />
              <stop offset="55%" stopColor="#64748B" />
              <stop offset="100%" stopColor="#FDBA74" />
            </linearGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#p4CollapseSky)" />
          {/* Background Vine-Wrapped Jakarta Skyline */}
          {[
            [140, 320, 170, 580],
            [360, 410, 190, 490],
            [1340, 340, 185, 560],
            [1580, 270, 200, 630],
          ].map(([bx, by, bw, bh], idx) => (
            <g key={idx}>
              <rect x={bx} y={by} width={bw} height={bh} rx="6" fill="#475569" stroke="#1E293B" strokeWidth="4" />
              <ellipse cx={bx + bw * 0.4} cy={by + 70} rx="78" ry="42" fill="#15803D" opacity="0.88" />
              <ellipse cx={bx + bw * 0.7} cy={by + 210} rx="85" ry="52" fill="#166534" opacity="0.88" />
            </g>
          ))}
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g>
          {/* Green Overgrown Ground Plane */}
          <rect x="0" y="820" width="1920" height="260" fill="#15803D" />

          {/* Hero Tall Skyscraper Cracking & Collapsing (Positioned cleanly below TimelapseCounter!) */}
          <g transform="translate(1140, 865)">
            {/* Lower Fractured Base */}
            <rect x="-145" y="-250" width="290" height="250" fill="#64748B" stroke="#1E293B" strokeWidth="5" />
            {/* Upper Tower Section Tilting & Dropping During Collapse */}
            <g transform={`translate(${collapseT * 185}, ${-250 + collapseT * 270}) rotate(${collapseT * 38})`}>
              <rect x="-140" y="-405" width="280" height="405" rx="6" fill="#94A3B8" stroke="#1E293B" strokeWidth="5" />
              {/* Broken Dark Window Grid + Vertical Vines */}
              {Array.from({ length: 5 }).map((_, r) =>
                Array.from({ length: 4 }).map((__, c) => (
                  <rect
                    key={`${r}_${c}`}
                    x={-110 + c * 58}
                    y={-370 + r * 64}
                    width="40"
                    height="40"
                    rx="4"
                    fill={(r + c) % 3 === 0 ? '#0F172A' : '#334155'}
                  />
                ))
              )}
              <ellipse cx="-90" cy="-265" rx="58" ry="82" fill="#15803D" opacity="0.86" />
              <ellipse cx="90" cy="-120" rx="62" ry="88" fill="#166534" opacity="0.86" />

              {/* Spreading Vertical Structural Crack */}
              <polyline
                points={`0,0 -20,${-105 * crackGrow} 16,${-220 * crackGrow} -10,${-350 * crackGrow}`}
                stroke="#0F172A"
                strokeWidth="10"
                fill="none"
                strokeLinecap="round"
              />
            </g>
          </g>

          {/* Giant Billowing Dust & Concrete Debris Cloud on Collapse */}
          {isCollapseBeat && (
            <g transform="translate(1190, 840)" opacity={Math.min(0.92, collapseT * 1.3)}>
              <ellipse cx="0" cy="0" rx={140 + collapseT * 440} ry={65 + collapseT * 125} fill="#CBD5E1" />
              <circle cx={-160 - collapseT * 185} cy={-55 - collapseT * 125} r={85 + collapseT * 130} fill="#94A3B8" opacity="0.85" />
              <circle cx={170 + collapseT * 200} cy={-70 - collapseT * 140} r={95 + collapseT * 140} fill="#E2E8F0" opacity="0.8" />
              <circle cx="0" cy={-105 - collapseT * 165} r={110 + collapseT * 155} fill="#CBD5E1" opacity="0.78" />
            </g>
          )}

          {/* BEAT 1 ANIMATED INSET MINI DIAGRAM: Concrete Rebar Rust Expansion */}
          {!isCollapseBeat && (
            <g transform="translate(64, 200)">
              <rect
                x="0"
                y="0"
                width="690"
                height="535"
                rx="24"
                fill="rgba(15, 23, 42, 0.94)"
                stroke="#F59E0B"
                strokeWidth="4"
              />
              <rect x="24" y="20" width="642" height="44" rx="10" fill="#B91C1C" />
              <text x="345" y="49" fill="#FFFFFF" fontSize="20" fontWeight="900" textAnchor="middle" letterSpacing="1">
                DIAGRAM STRUKTUR · PENYEBAB BETON HANCUR
              </text>

              {/* 3 Sequential Visual Stages */}
              {[
                {
                  y: 92,
                  title: '1. AIR HUJAN MERESAP',
                  desc: 'Air masuk lewat pori beton selama 90 tahun',
                  color: '#38BDF8',
                },
                {
                  y: 235,
                  title: '2. RANGKA BAJA BERKARAT',
                  desc: 'Karat mengembang hingga 6x lipat volume asal',
                  color: '#FB923C',
                },
                {
                  y: 378,
                  title: '3. BETON PECAH DARI DALAM',
                  desc: 'Tekanan internal mematahkan pilar tower',
                  color: '#F87171',
                },
              ].map((step, idx) => (
                <g key={idx} transform={`translate(28, ${step.y})`}>
                  <rect
                    x="0"
                    y="0"
                    width="634"
                    height="122"
                    rx="16"
                    fill="#1E293B"
                    stroke={step.color}
                    strokeWidth="2.5"
                  />
                  {/* Mini Concrete & Rebar Illustration */}
                  <g transform="translate(20, 18)">
                    <rect x="0" y="0" width="110" height="86" rx="8" fill="#64748B" stroke="#CBD5E1" strokeWidth="2.5" />
                    {/* Steel Rebar inside concrete */}
                    <rect
                      x={46 - (idx >= 1 ? rustSwelling * 8 : 0)}
                      y="10"
                      width={18 + (idx >= 1 ? rustSwelling * 16 : 0)}
                      height="66"
                      rx="4"
                      fill={idx === 0 ? '#94A3B8' : '#B45309'}
                    />
                    {idx === 0 && (
                      <g fill="#38BDF8">
                        <circle cx="28" cy={18 + (frame % 20) * 1.4} r="4.5" />
                        <circle cx="82" cy={14 + ((frame + 8) % 20) * 1.4} r="4.5" />
                      </g>
                    )}
                    {idx >= 1 && (
                      <polyline
                        points="55,6 32,42 74,56 44,82"
                        stroke="#0F172A"
                        strokeWidth={idx === 2 ? '6' : '3'}
                        fill="none"
                      />
                    )}
                  </g>
                  <text x="150" y="48" fill={step.color} fontSize="20" fontWeight="900">
                    {step.title}
                  </text>
                  <text x="150" y="84" fill="#E2E8F0" fontSize="18" fontWeight="700">
                    {step.desc}
                  </text>
                </g>
              ))}
            </g>
          )}
        </g>
      );
    }

    return (
      <g opacity="0.65">
        <ellipse cx="90" cy="1000" rx="200" ry="100" fill="#0F172A" />
        <ellipse cx="1830" cy="1000" rx="200" ry="100" fill="#0F172A" />
      </g>
    );
  }

  // ---------------- SCENE 7: DAM BREACH -> NEW NATURAL LAKE (YEAR 95) ----------------
  if (type === 'p4_dam_breach_new_lake') {
    const isLakeCalm = beatIdx >= 1;
    const floodAdvance = isLakeCalm ? 1 : Math.min(1, beatProgress * 1.15);

    if (layer === 'far') {
      return (
        <g>
          <defs>
            <linearGradient id="p4DamSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0284C7" />
              <stop offset="62%" stopColor="#7DD3FC" />
              <stop offset="100%" stopColor="#E0F2FE" />
            </linearGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#p4DamSky)" />
          {/* Lush Valley Hills Flanking Reservoir */}
          <path d="M 0 470 Q 380 340 720 490 L 720 780 L 0 780 Z" fill="#15803D" />
          <path d="M 1200 490 Q 1540 330 1920 460 L 1920 780 L 1200 780 Z" fill="#166534" />
          {/* High Reservoir Water Behind Dam */}
          <rect x="440" y="340" width="1040" height="170" fill="#0369A1" />
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g>
          {/* Former City Highway Valley Being Submerged -> Peaceful Emerald-Blue Lake */}
          <rect x="0" y="640" width="1920" height="440" fill="#16A34A" />
          {/* Concrete Dam Wall With Buttress Piers & Massive Central Breach */}
          <g transform="translate(0, 350)">
            <polygon points="340,0 790,0 760,290 280,290" fill="#64748B" stroke="#334155" strokeWidth="6" />
            <polygon points="1130,0 1580,0 1640,290 1160,290" fill="#64748B" stroke="#334155" strokeWidth="6" />
            {/* Concrete Buttress Ribs & Moss Streaks */}
            {[420, 560, 690, 1230, 1360, 1495].map((rx, idx) => (
              <rect key={idx} x={rx} y="16" width="24" height="270" rx="4" fill="#475569" opacity="0.68" />
            ))}
            <ellipse cx="470" cy="245" rx="75" ry="26" fill="#15803D" opacity="0.82" />
            <ellipse cx="1440" cy="248" rx="82" ry="28" fill="#166534" opacity="0.82" />
            {/* Jagged Concrete Crack Edges */}
            <polyline points="790,0 775,90 810,165 760,290" stroke="#1E293B" strokeWidth="8" fill="none" />
            <polyline points="1130,0 1145,85 1110,175 1160,290" stroke="#1E293B" strokeWidth="8" fill="none" />
          </g>

          {/* Bursting Torrent (Beat 0) -> Tranquil Expanding New Lake (Beat 1) */}
          {!isLakeCalm ? (
            <g>
              <path
                d={`M 780 355 Q 960 365 1140 355 L ${1380 + floodAdvance * 460} 1080 L ${540 - floodAdvance * 460} 1080 Z`}
                fill="#0284C7"
                opacity="0.92"
              />
              {/* Rushing Internal Water Currents */}
              <path
                d={`M 845 358 Q 960 520 1090 358 L ${1260 + floodAdvance * 220} 1080 L ${660 - floodAdvance * 220} 1080 Z`}
                fill="#38BDF8"
                opacity="0.65"
              />
              {/* Tumbling Broken Concrete Chunks */}
              {[
                [875, 580 + ((frame * 6) % 240), -18],
                [1040, 520 + ((frame * 7) % 260), 24],
                [950, 640 + ((frame * 5) % 220), 12],
              ].map(([cx, cy, rot], idx) => (
                <polygon
                  key={idx}
                  points="-22,-14 18,-18 24,14 -16,18"
                  fill="#475569"
                  stroke="#1E293B"
                  strokeWidth="3"
                  transform={`translate(${cx}, ${cy}) rotate(${rot + frame * 3})`}
                />
              ))}
              {/* Organic Layered Whitecap Foam Plumes & Misty Spray Clouds */}
              <path
                d={`M ${640 - floodAdvance * 210} ${680 + floodAdvance * 110} Q 790 ${610 + floodAdvance * 95} 960 ${655 + floodAdvance * 110} Q 1130 ${605 + floodAdvance * 95} ${1280 + floodAdvance * 210} ${680 + floodAdvance * 110} Q 1120 ${750 + floodAdvance * 120} 960 ${730 + floodAdvance * 115} Q 800 ${750 + floodAdvance * 120} ${640 - floodAdvance * 210} ${680 + floodAdvance * 110} Z`}
                fill="#E0F2FE"
                opacity="0.72"
              />
              <circle cx="810" cy={640 + Math.sin(frame * 0.4) * 14} r="58" fill="#FFFFFF" opacity="0.45" />
              <circle cx="1110" cy={655 + Math.cos(frame * 0.45) * 14} r="62" fill="#FFFFFF" opacity="0.45" />
              <circle cx="960" cy={615 + Math.sin(frame * 0.5) * 12} r="74" fill="#E0F2FE" opacity="0.52" />
            </g>
          ) : (
            <g>
              {/* Peaceful Sparkling New Lake Submerging Old City Valley */}
              <path d="M 780 355 Q 960 365 1140 355 L 1880 790 L 1920 1080 L 0 1080 L 40 790 Z" fill="#0284C7" opacity="0.88" />
              <ellipse cx="960" cy="850" rx="760" ry="150" fill="#38BDF8" opacity="0.45" />
              {/* Sunken Highway Streetlamp & Mossy Rooftop Peeking Above Calm Water */}
              <g transform="translate(390, 770)" opacity="0.72">
                <rect x="-5" y="0" width="10" height="82" fill="#475569" />
                <line x1="0" y1="6" x2="36" y2="2" stroke="#475569" strokeWidth="6" />
              </g>
              {/* Shimmering Lake Ripples & Jumping Fish Arcs */}
              {[580, 920, 1280].map((rx, idx) => (
                <ellipse
                  key={idx}
                  cx={rx}
                  cy={780 + idx * 42}
                  rx={65 + Math.sin(frame * 0.1 + idx) * 14}
                  ry="9"
                  fill="none"
                  stroke="#E0F2FE"
                  strokeWidth="3"
                  opacity="0.68"
                />
              ))}
              {/* Soaring Birds Over the New Lake */}
              {[0, 1, 2].map((b) => {
                const bx = 420 + b * 190 + frame * 1.8;
                const by = 220 + b * 36 + Math.sin(frame * 0.16 + b) * 12;
                return (
                  <path
                    key={b}
                    d={`M ${bx - 18} ${by} Q ${bx - 6} ${by - 12} ${bx} ${by} Q ${bx + 6} ${by - 12} ${bx + 18} ${by}`}
                    stroke="#FFFFFF"
                    strokeWidth="4"
                    fill="none"
                    strokeLinecap="round"
                  />
                );
              })}
            </g>
          )}
        </g>
      );
    }

    return (
      <g opacity="0.72">
        <ellipse cx="105" cy="1005" rx="220" ry="110" fill="#14532D" />
        <ellipse cx="1815" cy="1005" rx="220" ry="110" fill="#14532D" />
      </g>
    );
  }

  // ---------------- SCENE 8: YEAR 100 EMERALD JUNGLE SWALLOWS JAKARTA ----------------
  if (type === 'p4_jakarta_emerald_jungle') {
    if (layer === 'far') {
      return (
        <g>
          <defs>
            <linearGradient id="p4CenturySky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0284C7" />
              <stop offset="56%" stopColor="#7DD3FC" />
              <stop offset="100%" stopColor="#FEF08A" />
            </linearGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#p4CenturySky)" />
          <circle cx="1440" cy="230" r="115" fill="#FEF08A" opacity="0.9" />
          <circle cx="1440" cy="230" r="220" fill="#FDE047" opacity="0.22" />
          {/* Flock of Free Birds Flying Across Healed Earth */}
          {Array.from({ length: 7 }).map((_, i) => {
            const bx = ((280 + i * 115 + frame * 2.1) % 2100) - 90;
            const by = 190 + (i % 3) * 48 + Math.sin(frame * 0.14 + i) * 14;
            return (
              <path
                key={i}
                d={`M ${bx - 16} ${by} Q ${bx - 5} ${by - 11} ${bx} ${by} Q ${bx + 5} ${by - 11} ${bx + 16} ${by}`}
                stroke="#FFFFFF"
                strokeWidth="3.5"
                fill="none"
                strokeLinecap="round"
              />
            );
          })}
          {/* Distant Lush Emerald Canopy Horizon */}
          <path d="M 0 510 Q 480 415 960 490 Q 1440 405 1920 500 L 1920 1080 L 0 1080 Z" fill="#15803D" />
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g>
          {/* Solitary Stone & Bronze Monument Tip Peeking Faintly Above the Emerald Jungle Canopy */}
          <g transform="translate(960, 445)">
            <polygon points="-24,185 0,0 24,185" fill="#CBD5E1" stroke="#64748B" strokeWidth="3" />
            <circle cx="0" cy="-12" r="14" fill="#D97706" />
          </g>

          {/* Rolling Dense Rainforest Canopy Layers */}
          <path d="M 0 595 Q 320 490 640 580 Q 960 480 1280 575 Q 1600 490 1920 585 L 1920 1080 L 0 1080 Z" fill="#166534" />
          <path d="M 0 695 Q 420 585 840 685 Q 1260 585 1920 680 L 1920 1080 L 0 1080 Z" fill="#15803D" />

          {/* Winding Crystal River Through the Emerald Jungle */}
          <path
            d="M 1180 625 Q 840 710 1080 820 Q 1340 940 760 1080 L 420 1080 Q 1020 935 760 820 Q 520 710 1020 625 Z"
            fill="#0EA5E9"
            opacity="0.88"
          />

          {/* Sunlit Canopy Crowns */}
          {[
            [180, 740, 125],
            [450, 790, 145],
            [1420, 760, 150],
            [1730, 725, 130],
          ].map(([cx, cy, r], i) => (
            <circle key={i} cx={cx} cy={cy} r={r} fill={i % 2 === 0 ? '#22C55E' : '#16A34A'} opacity="0.85" />
          ))}
        </g>
      );
    }

    return (
      <g opacity="0.74">
        <ellipse cx="95" cy="1005" rx="230" ry="125" fill="#052E16" />
        <ellipse cx="1825" cy="1005" rx="230" ry="125" fill="#052E16" />
      </g>
    );
  }

  // ---------------- SCENE 9: AIRTIGHT STEEL BOX RELIC IN FOREST SPOTLIGHT ----------------
  if (type === 'p4_forest_steel_box_relic') {
    const wingBeat = Math.sin(frame * 0.36) * 0.55 + 0.45;
    const bflyY = -74 + Math.sin(frame * 0.08) * 3;

    if (layer === 'far') {
      return (
        <g>
          <defs>
            <linearGradient id="p4DeepWoods" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#052E16" />
              <stop offset="55%" stopColor="#14532D" />
              <stop offset="100%" stopColor="#166534" />
            </linearGradient>
            <linearGradient id="p4SpotlightRay" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.48" />
              <stop offset="100%" stopColor="#FEF08A" stopOpacity="0.06" />
            </linearGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#p4DeepWoods)" />
          {/* Soft Distant Forest Tree Trunks */}
          {[220, 480, 1420, 1690].map((tx, i) => (
            <rect key={i} x={tx} y="0" width={68 + (i % 2) * 28} height="860" fill="#052E16" opacity="0.65" />
          ))}
          {/* Dramatic Spotlight God Ray Beam Onto Center Steel Box */}
          <polygon points="780,0 1140,0 1320,960 600,960" fill="url(#p4SpotlightRay)" />
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g>
          {/* Mossy Jungle Clearing Floor */}
          <rect x="0" y="690" width="1920" height="390" fill="#15803D" />
          <ellipse cx="960" cy="805" rx="520" ry="95" fill="#22C55E" opacity="0.45" />
          {/* Warm Sunbeam Pool on Ground */}
          <ellipse cx="960" cy="805" rx="280" ry="62" fill="#FEF08A" opacity="0.28" />

          {/* Adit's Stainless-Steel Airtight Box Lightly Mossy Yet Intact */}
          <g transform="translate(960, 745)">
            <ellipse cx="0" cy="68" rx="195" ry="30" fill="rgba(0,0,0,0.42)" />
            {/* Main Brushed Steel Body */}
            <rect x="-165" y="-42" width="330" height="104" rx="12" fill="#94A3B8" stroke="#334155" strokeWidth="5" />
            <rect x="-172" y="-56" width="344" height="30" rx="10" fill="#CBD5E1" stroke="#334155" strokeWidth="5" />
            <line x1="-152" y1="-48" x2="152" y2="-48" stroke="#FFFFFF" strokeWidth="3.5" opacity="0.72" />
            {/* Rubber Gasket Line & Twin Latches */}
            <rect x="-165" y="-28" width="330" height="8" fill="#0F172A" />
            <rect x="-142" y="-26" width="18" height="32" rx="4" fill="#FACC15" stroke="#0F172A" strokeWidth="2.5" />
            <rect x="124" y="-26" width="18" height="32" rx="4" fill="#FACC15" stroke="#0F172A" strokeWidth="2.5" />

            {/* Soft Forest Moss Patches Creeping Along Edges */}
            <ellipse cx="-142" cy="52" rx="46" ry="20" fill="#15803D" />
            <ellipse cx="145" cy="48" rx="52" ry="22" fill="#16A34A" />
            <circle cx="-118" cy="-54" r="14" fill="#22C55E" opacity="0.88" />
            <circle cx="-98" cy="-58" r="10" fill="#15803D" opacity="0.88" />

            {/* Clear Engraved Nameplate: CATATAN MANUSIA TERAKHIR */}
            <rect x="-112" y="-8" width="224" height="48" rx="8" fill="#0F172A" stroke="#E2E8F0" strokeWidth="3" />
            <text x="0" y="13" fill="#F8FAFC" fontSize="14.5" fontWeight="900" textAnchor="middle" letterSpacing="1">
              CATATAN MANUSIA
            </text>
            <text x="0" y="31" fill="#FACC15" fontSize="15.5" fontWeight="900" textAnchor="middle" letterSpacing="1.6">
              TERAKHIR
            </text>

            {/* Gentle Yellow Butterfly Resting & Fluttering on Steel Box Lid */}
            <g transform={`translate(76, ${bflyY})`}>
              <ellipse cx="-8" cy="-8" rx={14 * wingBeat + 4} ry="11" fill="#FACC15" stroke="#B45309" strokeWidth="2" transform="rotate(-24 -8 -8)" />
              <ellipse cx="8" cy="-8" rx={14 * wingBeat + 4} ry="11" fill="#FDE047" stroke="#B45309" strokeWidth="2" transform="rotate(24 8 -8)" />
              <rect x="-2" y="-12" width="4" height="18" rx="2" fill="#1E293B" />
            </g>
          </g>
        </g>
      );
    }

    return (
      <g opacity="0.74">
        <ellipse cx="85" cy="995" rx="220" ry="125" fill="#052E16" />
        <ellipse cx="1835" cy="995" rx="220" ry="125" fill="#052E16" />
      </g>
    );
  }

  // ---------------- SCENE 10: SERENE BLUE-GOLD EPILOGUE SKY ----------------
  if (type === 'p4_finale_sky_epilogue') {
    const cloudDrift = frame * 0.45;
    if (layer === 'far') {
      return (
        <g>
          <defs>
            <linearGradient id="p4EpilogueSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0369A1" />
              <stop offset="52%" stopColor="#38BDF8" />
              <stop offset="86%" stopColor="#FDE68A" />
              <stop offset="100%" stopColor="#FEF3C7" />
            </linearGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#p4EpilogueSky)" />
          <circle cx="960" cy="760" r="240" fill="#FEF08A" opacity="0.52" />
          <circle cx="960" cy="760" r="420" fill="#FDE047" opacity="0.16" />
          {/* Soft Drifting Luminous Clouds */}
          {[
            [240 + cloudDrift * 0.4, 210, 1.0],
            [1180 - cloudDrift * 0.35, 290, 1.15],
            [1560 + cloudDrift * 0.3, 170, 0.85],
          ].map(([cx, cy, sc], idx) => (
            <g key={idx} transform={`translate(${cx}, ${cy}) scale(${sc})`} fill="#FFFFFF" opacity="0.32">
              <ellipse cx="0" cy="0" rx="140" ry="42" />
              <ellipse cx="-65" cy="10" rx="95" ry="34" />
              <ellipse cx="75" cy="12" rx="100" ry="32" />
            </g>
          ))}
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g>
          {/* Peaceful Golden-Green Horizon Silhouette at Very Bottom */}
          <path d="M 0 925 Q 480 865 960 915 Q 1440 860 1920 925 L 1920 1080 L 0 1080 Z" fill="#15803D" opacity="0.55" />
          <path d="M 0 975 Q 520 920 1040 970 Q 1520 915 1920 975 L 1920 1080 L 0 1080 Z" fill="#14532D" opacity="0.72" />
        </g>
      );
    }

    return <g />;
  }

  return null;
};
