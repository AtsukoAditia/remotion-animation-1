import React from 'react';
import { SceneBgProps } from './Act1CityScenes';

export const renderPart2CrisisScene = (
  type: string,
  props: SceneBgProps
): React.ReactNode | null => {
  const { layer, frame, beatIdx } = props;

  // ---------------- SCENE 7: LONELINESS NIGHT & HALLUCINATION ----------------
  if (type === 'p2_loneliness_night') {
    const lampFlicker = frame % 23 < 2 ? 0.35 : 0.78;
    const shadowPulse = 0.45 + 0.45 * Math.sin(frame * 0.22);
    const doorRipple = (frame % 48) / 48;

    if (layer === 'far') {
      return (
        <g>
          <defs>
            <linearGradient id="p2NightWall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#020617" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#p2NightWall)" />
          {/* Moonlit Window Casting Eerie Branch Shadows */}
          <g transform="translate(220, 120)">
            <rect x="0" y="0" width="380" height="360" rx="8" fill="#0B1120" stroke="#1E293B" strokeWidth="12" />
            <circle cx="280" cy="95" r="44" fill="#E0F2FE" opacity="0.82" />
            <path d="M 0 260 Q 120 180 260 220" stroke="#020617" strokeWidth="14" fill="none" />
            <line x1="190" y1="0" x2="190" y2="360" stroke="#1E293B" strokeWidth="10" />
            <line x1="0" y1="180" x2="380" y2="180" stroke="#1E293B" strokeWidth="10" />
            <polygon points="0,360 380,360 680,820 -180,820" fill="#38BDF8" opacity="0.06" />
          </g>
          {/* Wall Clock Reading 02:15 */}
          <g transform="translate(960, 220)">
            <circle cx="0" cy="0" r="64" fill="#1E293B" stroke="#475569" strokeWidth="8" />
            <line x1="0" y1="0" x2="24" y2="-28" stroke="#94A3B8" strokeWidth="6" strokeLinecap="round" />
            <line x1="0" y1="0" x2="38" y2="0" stroke="#EF4444" strokeWidth="4" strokeLinecap="round" />
            <text x="0" y="92" fill="#94A3B8" fontSize="18" fontWeight="900" textAnchor="middle">
              02:15
            </text>
          </g>
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g>
          <rect x="0" y="750" width="1920" height="350" fill="#090D16" />

          {/* Dim Flickering Side Table Lamp (Left) */}
          <g transform="translate(360, 560)">
            <rect x="0" y="110" width="140" height="90" rx="6" fill="#1E293B" />
            <rect x="64" y="55" width="12" height="55" fill="#475569" />
            <polygon points="36,55 104,55 90,10 50,10" fill="#FDE68A" opacity={lampFlicker} />
            <circle cx="70" cy="35" r="145" fill="#FDE047" opacity={lampFlicker * 0.14} />
          </g>

          {/* Visual Hallucination in Corner: Flickering Human Shadow -> Coat Rack! */}
          <g transform="translate(1320, 310)">
            {/* Base Wooden Coat Rack */}
            <rect x="44" y="75" width="16" height="370" rx="6" fill="#1E293B" />
            <polygon points="10,445 94,445 52,415" fill="#1E293B" />
            {/* Hanging Hat & Jacket */}
            <ellipse cx="52" cy="52" rx="44" ry="12" fill="#0F172A" />
            <rect x="24" y="20" width="56" height="34" rx="8" fill="#0F172A" />
            <path d="M 2 95 Q 52 72 102 95 L 116 260 L -12 260 Z" fill="#1E293B" />
            {/* Creepy Flickering Human Silhouette Illusion Overlay */}
            <g opacity={shadowPulse * (beatIdx === 0 ? 0.92 : 0.45)}>
              <circle cx="52" cy="42" r="46" fill="#020617" />
              <path d="M -20 96 Q 52 68 124 96 L 138 350 L -34 350 Z" fill="#020617" />
              {/* Faint Ghostly Eyes Illusion */}
              <circle cx="38" cy="40" r="3.5" fill="#E2E8F0" opacity="0.55" />
              <circle cx="64" cy="40" r="3.5" fill="#E2E8F0" opacity="0.55" />
            </g>
          </g>

          {/* Locked Front Door (Right) with Eerie Acoustic Whisper Ripples */}
          <g transform="translate(1610, 260)">
            <rect x="0" y="0" width="210" height="495" fill="#1E293B" stroke="#0F172A" strokeWidth="10" />
            <circle cx="34" cy="250" r="10" fill="#64748B" />
            <circle
              cx="105"
              cy="220"
              r={30 + doorRipple * 95}
              fill="none"
              stroke="#94A3B8"
              strokeWidth="3"
              opacity={(1 - doorRipple) * 0.35}
            />
          </g>
        </g>
      );
    }

    return (
      <g opacity="0.82">
        <rect x="-10" y="0" width="120" height="1080" fill="#020617" />
        <rect x="1810" y="0" width="120" height="1080" fill="#020617" />
      </g>
    );
  }

  // ---------------- SCENE 8: HEALTH INFOGRAPHIC & WORKOUT/BRUSHING CUT ----------------
  if (type === 'p2_health_infographic') {
    const gridShift = (frame * 0.45) % 64;
    const isRoutineCut = beatIdx >= 1;

    if (layer === 'far') {
      if (!isRoutineCut) {
        return (
          <g>
            <defs>
              <radialGradient id="p2StudioBg" cx="50%" cy="40%" r="75%">
                <stop offset="0%" stopColor="#1E293B" />
                <stop offset="100%" stopColor="#020617" />
              </radialGradient>
              <pattern id="p2BlueprintGrid" width="64" height="64" patternUnits="userSpaceOnUse">
                <path d="M 64 0 L 0 0 0 64" fill="none" stroke="rgba(56,189,248,0.12)" strokeWidth="2" />
              </pattern>
            </defs>
            <rect width="1920" height="1080" fill="url(#p2StudioBg)" />
            <g transform={`translate(${gridShift}, ${gridShift * 0.5})`}>
              <rect x="-64" y="-64" width="2048" height="1208" fill="url(#p2BlueprintGrid)" />
            </g>
            {/* Faint Wireframe Medical / Dental / Dumbbell Icons */}
            <g stroke="rgba(56,189,248,0.16)" strokeWidth="3.5" fill="none">
              <polyline points="160,180 230,180 250,145 275,215 300,165 320,180 390,180" />
              <rect x="1560" y="160" width="24" height="60" rx="5" />
              <rect x="1660" y="160" width="24" height="60" rx="5" />
              <line x1="1584" y1="190" x2="1660" y2="190" />
            </g>
          </g>
        );
      }

      // Beat 2: Clean Morning Basecamp Mirror & Home Gym Station
      return (
        <g>
          <defs>
            <linearGradient id="p2GymWall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1E293B" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#p2GymWall)" />
          {/* Sunlight Window on Left */}
          <rect x="140" y="130" width="320" height="320" rx="10" fill="#7DD3FC" stroke="#334155" strokeWidth="10" />
          <polygon points="140,450 460,450 780,860 40,860" fill="#FEF08A" opacity="0.14" />
        </g>
      );
    }

    if (layer === 'mid') {
      if (!isRoutineCut) {
        return (
          <g opacity="0.35">
            <line x1="120" y1="900" x2="1800" y2="900" stroke="#38BDF8" strokeWidth="3" strokeDasharray="16 12" />
          </g>
        );
      }
      return (
        <g>
          <rect x="0" y="750" width="1920" height="350" fill="#334155" />
          {/* Bathroom Mirror & Shelf (Left) */}
          <g transform="translate(240, 210)">
            <rect x="0" y="0" width="380" height="320" rx="14" fill="#BAE6FD" opacity="0.35" stroke="#94A3B8" strokeWidth="10" />
            <rect x="-16" y="340" width="412" height="24" rx="6" fill="#475569" />
            <rect x="40" y="295" width="34" height="45" rx="6" fill="#38BDF8" />
          </g>
          {/* Dumbbell Rack & Military Schedule Poster (Right) */}
          <g transform="translate(1320, 220)">
            <rect x="40" y="0" width="260" height="190" rx="8" fill="#FEF3C7" stroke="#92400E" strokeWidth="6" />
            <rect x="40" y="0" width="260" height="44" rx="6" fill="#15803D" />
            <text x="170" y="30" fill="#FFFFFF" fontSize="18" fontWeight="900" textAnchor="middle">
              JADWAL MILITER
            </text>
            <text x="170" y="96" fill="#0F172A" fontSize="22" fontWeight="900" textAnchor="middle">
              05:30 · SIKAT GIGI
            </text>
            <text x="170" y="138" fill="#DC2626" fontSize="22" fontWeight="900" textAnchor="middle">
              06:00 · ANGKAT BEBAN
            </text>
            {/* Iron Rack */}
            <rect x="0" y="360" width="360" height="175" rx="8" fill="#1E293B" stroke="#0F172A" strokeWidth="6" />
            <rect x="35" y="395" width="290" height="16" fill="#475569" />
            <rect x="35" y="465" width="290" height="16" fill="#475569" />
          </g>
        </g>
      );
    }

    return (
      <g opacity="0.38" stroke="#38BDF8" strokeWidth="6" fill="none">
        <polyline points="40,120 40,40 120,40" />
        <polyline points="1800,40 1880,40 1880,120" />
      </g>
    );
  }

  // ---------------- SCENE 9: RAINY EVENING PORCH (MEETING KOPI) ----------------
  if (type === 'p2_rainy_porch_kopi') {
    const puddle1 = (frame % 26) / 26;
    const puddle2 = ((frame + 13) % 26) / 26;

    if (layer === 'far') {
      return (
        <g>
          <defs>
            <linearGradient id="p2RainSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1E293B" />
              <stop offset="65%" stopColor="#334155" />
              <stop offset="100%" stopColor="#475569" />
            </linearGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#p2RainSky)" />
          {/* Wet Rainy Tree Silhouettes in Evening Mist */}
          <path d="M 0 650 Q 480 540 960 630 Q 1440 520 1920 650 L 1920 1080 L 0 1080 Z" fill="#0F172A" opacity="0.82" />
          {/* Iron Perimeter Fence & Open Yard Gate Behind Kopi */}
          <g transform="translate(880, 440)">
            <rect x="0" y="25" width="1040" height="12" fill="#0F172A" />
            <rect x="0" y="255" width="1040" height="14" fill="#0F172A" />
            {Array.from({ length: 18 }).map((_, i) => (
              <g key={i} transform={`translate(${i * 56 + 20}, 0)`}>
                <rect x="-4" y="10" width="8" height="275" fill="#1E293B" />
                <polygon points="-7,12 0,-4 7,12" fill="#334155" />
              </g>
            ))}
          </g>
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g>
          {/* Wet Stone Yard Outside Porch */}
          <rect x="0" y="740" width="1920" height="360" fill="#1E293B" />
          {/* Rain Puddles & Animated Splash Rings Near Kopi */}
          <ellipse cx="1220" cy="960" rx="185" ry="26" fill="#0EA5E9" opacity="0.34" />
          <ellipse cx="1220" cy="960" rx={22 + puddle1 * 72} ry={6 + puddle1 * 16} fill="none" stroke="#BAE6FD" strokeWidth="3" opacity={1 - puddle1} />
          <ellipse cx="1440" cy="910" rx={18 + puddle2 * 58} ry={5 + puddle2 * 13} fill="none" stroke="#BAE6FD" strokeWidth="3" opacity={1 - puddle2} />

          {/* Warm Sheltered Wooden Basecamp Porch (Left) */}
          <g transform="translate(0, 180)">
            {/* House Wall & Warm Glowing Open Doorway */}
            <rect x="0" y="0" width="860" height="580" fill="#334155" stroke="#1E293B" strokeWidth="8" />
            <rect x="140" y="160" width="210" height="410" fill="#FEF08A" opacity="0.88" stroke="#78350F" strokeWidth="10" />
            {/* Warm Golden Porch Lantern Casting Cozy Amber Pool Over Adit & Kopi */}
            <g transform="translate(640, 120)">
              <line x1="0" y1="-120" x2="0" y2="0" stroke="#0F172A" strokeWidth="8" />
              <rect x="-24" y="0" width="48" height="54" rx="8" fill="#FEF08A" stroke="#78350F" strokeWidth="5" />
              <circle cx="0" cy="28" r="240" fill="#FDE047" opacity="0.18" />
              <polygon points="-320,54 320,54 780,780 -440,780" fill="#FDE047" opacity="0.11" />
            </g>
            {/* Porch Raised Wooden Deck */}
            <rect x="0" y="560" width="960" height="220" fill="#78350F" stroke="#451A03" strokeWidth="6" />
          </g>
        </g>
      );
    }

    return (
      <g opacity="0.78">
        {/* Porch Roof Eaves Overhang */}
        <polygon points="0,0 1060,0 980,82 0,110" fill="#0F172A" />
        <rect x="0" y="0" width="68" height="1080" fill="#0F172A" />
      </g>
    );
  }

  // ---------------- SCENE 10: OVERGROWN CONCRETE JUNGLE FLYOVER (ADIT + KOPI) ----------------
  if (type === 'p2_overgrown_flyover') {
    const roadScroll = (frame * 14) % 240;
    const vineScroll = (frame * 24) % 2400;
    const birdX = (frame * 5) % 2100;

    if (layer === 'far') {
      return (
        <g>
          <defs>
            <linearGradient id="p2CleanSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0284C7" />
              <stop offset="60%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#E0F2FE" />
            </linearGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#p2CleanSky)" />
          <circle cx="1620" cy="180" r="88" fill="#FEF08A" />

          {/* Gliding Flocks of Free Birds Across Clean Sky */}
          {[
            { x: birdX - 180, y: 170, s: 1.0 },
            { x: birdX - 245, y: 210, s: 0.85 },
            { x: birdX - 120, y: 225, s: 0.9 },
            { x: ((birdX + 850) % 2100) - 180, y: 135, s: 0.78 },
          ].map((b, idx) => {
            const flap = Math.sin(frame * 0.25 + idx) * 10;
            return (
              <path
                key={idx}
                d={`M ${b.x - 18 * b.s} ${b.y + flap} Q ${b.x - 8 * b.s} ${b.y - 12 * b.s} ${b.x} ${b.y} Q ${b.x + 8 * b.s} ${b.y - 12 * b.s} ${b.x + 18 * b.s} ${b.y + flap}`}
                stroke="#0F172A"
                strokeWidth="4"
                fill="none"
                strokeLinecap="round"
              />
            );
          })}

          {/* Distant Overgrown Green Skyscrapers Draped in Vines */}
          {[
            { x: 110, y: 220, w: 220, h: 520 },
            { x: 420, y: 140, w: 240, h: 600 },
            { x: 840, y: 250, w: 210, h: 490 },
            { x: 1240, y: 165, w: 250, h: 575 },
            { x: 1580, y: 240, w: 230, h: 500 },
          ].map((b, idx) => (
            <g key={idx}>
              <rect x={b.x} y={b.y} width={b.w} height={b.h} rx="6" fill="#475569" />
              <path
                d={`M ${b.x} ${b.y} Q ${b.x + b.w * 0.5} ${b.y + 70} ${b.x + b.w} ${b.y + 20} L ${b.x + b.w} ${b.y + 210} Q ${b.x + b.w * 0.35} ${b.y + 150} ${b.x} ${b.y + 260} Z`}
                fill="#15803D"
                opacity="0.88"
              />
              <circle cx={b.x + b.w * 0.45} cy={b.y - 12} r="44" fill="#16A34A" />
            </g>
          ))}
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g>
          {/* Elevated Flyover Concrete Structure */}
          <rect x="0" y="720" width="1920" height="45" fill="#64748B" />
          <rect x="0" y="765" width="1920" height="335" fill="#334155" />
          {/* Scrolling Road Markings + Sprouting Wildflowers */}
          <g transform={`translate(${-roadScroll}, 0)`}>
            {Array.from({ length: 12 }).map((_, i) => (
              <rect key={i} x={i * 240} y="925" width="130" height="14" rx="5" fill="#FACC15" opacity="0.75" />
            ))}
          </g>
          {/* Hanging Green Creepers & Vines Along Flyover Barrier */}
          <g transform={`translate(${-vineScroll * 0.5}, 0)`}>
            {Array.from({ length: 18 }).map((_, idx) => (
              <g key={idx} transform={`translate(${idx * 220}, 725)`}>
                <path d="M 0 0 Q 25 -45 62 -14 Q 95 -52 135 0 Z" fill="#16A34A" />
                <path d="M 40 25 Q 48 95 36 165" stroke="#15803D" strokeWidth="9" fill="none" strokeLinecap="round" />
              </g>
            ))}
          </g>
        </g>
      );
    }

    return (
      <g opacity="0.72" transform={`translate(${-vineScroll}, 0)`}>
        {Array.from({ length: 12 }).map((_, idx) => (
          <path
            key={idx}
            d={`M ${idx * 340 + 40} 0 Q ${idx * 340 + 70} 115 ${idx * 340 + 30} 210`}
            stroke="#14532D"
            strokeWidth="16"
            fill="none"
            strokeLinecap="round"
          />
        ))}
      </g>
    );
  }

  // ---------------- SCENE 11: FENCE ACCIDENT (RUSTED IRON BAR) ----------------
  if (type === 'p2_fence_accident') {
    const isHurtBeat = beatIdx === 1;

    if (layer === 'far') {
      return (
        <g>
          <defs>
            <linearGradient id="p2YardSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0EA5E9" />
              <stop offset="65%" stopColor="#BAE6FD" />
              <stop offset="100%" stopColor="#FEF3C7" />
            </linearGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#p2YardSky)" />
          <path d="M 0 650 Q 480 540 960 640 Q 1440 530 1920 650 L 1920 1080 L 0 1080 Z" fill="#15803D" />
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g>
          <rect x="0" y="720" width="1920" height="380" fill="#4D7C0F" />
          {/* Soil Repair Patch */}
          <ellipse cx="940" cy="935" rx="340" ry="65" fill="#78350F" opacity="0.55" />

          {/* Partially Broken Iron Perimeter Fence Behind Work Area */}
          <g transform="translate(80, 440)">
            <rect x="0" y="40" width="1760" height="14" fill="#1E293B" />
            <rect x="0" y="230" width="1760" height="14" fill="#1E293B" />
            {Array.from({ length: 24 }).map((_, i) => {
              const brokenTilt = i >= 10 && i <= 12 ? 22 : 0;
              return (
                <g key={i} transform={`translate(${i * 74 + 20}, 0) rotate(${brokenTilt})`}>
                  <rect x="-5" y="12" width="10" height="270" fill="#334155" />
                  <polygon points="-8,14 0,-6 8,14" fill="#78350F" />
                </g>
              );
            })}
          </g>

          {/* Red Metal Toolbox & Scattered Repair Tools (Left) */}
          <g transform="translate(460, 865)">
            <rect x="0" y="0" width="135" height="68" rx="8" fill="#DC2626" stroke="#7F1D1D" strokeWidth="4" />
            <rect x="0" y="0" width="135" height="18" rx="4" fill="#B91C1C" />
            <rect x="46" y="-14" width="44" height="14" rx="4" fill="none" stroke="#CBD5E1" strokeWidth="5" />
            <rect x="165" y="45" width="76" height="12" rx="4" fill="#94A3B8" transform="rotate(-14 165 45)" />
          </g>

          {/* Jagged Rusted Iron Rod Sticking Out of Ground Beside MC! */}
          <g transform="translate(970, 845) rotate(22)">
            <rect x="-10" y="0" width="20" height="135" rx="4" fill="#7C2D12" stroke="#431407" strokeWidth="3.5" />
            <polygon points="-10,0 0,-28 10,0" fill="#9A3412" />
            {isHurtBeat && <circle cx="0" cy="-16" r="9" fill="#DC2626" opacity="0.88" />}
          </g>
        </g>
      );
    }

    return (
      <g opacity="0.72">
        <rect x="40" y="880" width="24" height="210" fill="#0F172A" />
        <rect x="1845" y="880" width="24" height="210" fill="#0F172A" />
      </g>
    );
  }

  // ---------------- SCENE 12: ANTIBIOTIC DESK CLIFFHANGER (NIGHT) ----------------
  if (type === 'p2_antibiotic_desk_night') {
    if (layer === 'far') {
      return (
        <g>
          <defs>
            <radialGradient id="p2DeskSpot" cx="55%" cy="46%" r="58%">
              <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.22" />
              <stop offset="45%" stopColor="#92400E" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#020617" stopOpacity="1" />
            </radialGradient>
          </defs>
          <rect width="1920" height="1080" fill="#020617" />
          <rect width="1920" height="1080" fill="url(#p2DeskSpot)" />
          {/* Faint Concerned Silhouette of Kopi Sitting in Dim Background Watching Adit */}
          <g transform="translate(360, 725) scale(1.15)" opacity="0.34">
            <ellipse cx="0" cy="30" rx="42" ry="52" fill="#0F172A" />
            <circle cx="14" cy="-26" r="28" fill="#0F172A" />
            <polygon points="0,-46 -12,-76 12,-50" fill="#0F172A" />
            <polygon points="18,-48 16,-78 30,-48" fill="#0F172A" />
          </g>
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g>
          {/* Heavy Wooden Living Room Table */}
          <rect x="0" y="795" width="1920" height="305" fill="#451A03" />
          <rect x="0" y="795" width="1920" height="22" fill="#78350F" />

          {/* Angled Dramatic Desk Lamp (Right) Casting Spotlight Cone */}
          <g transform="translate(1510, 410)">
            <rect x="120" y="340" width="90" height="44" rx="10" fill="#1E293B" />
            <path d="M 160 340 L 185 160 L 85 45" stroke="#475569" strokeWidth="14" fill="none" strokeLinecap="round" />
            <polygon points="40,65 118,12 104,96 20,88" fill="#334155" stroke="#0F172A" strokeWidth="4" />
            <polygon points="20,88 104,96 -140,410 -440,410" fill="#FEF08A" opacity="0.16" />
          </g>

          {/* Open First-Aid P3K Kit Box (Left-Mid) */}
          <g transform="translate(350, 745)">
            <rect x="0" y="20" width="230" height="120" rx="12" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="5" />
            <rect x="96" y="46" width="38" height="68" rx="4" fill="#DC2626" />
            <rect x="81" y="61" width="68" height="38" rx="4" fill="#DC2626" />
            {/* Gauze & Antiseptic Bottle */}
            <circle cx="280" cy="110" r="28" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="4" />
            <rect x="335" y="55" width="46" height="84" rx="8" fill="#B45309" stroke="#78350F" strokeWidth="3" />
          </g>

          {/* Highlighted Antibiotic Capsule Blister Pack on Desk (Center-Right) */}
          <g transform="translate(1070, 815) rotate(-8)">
            <rect x="0" y="0" width="240" height="118" rx="12" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="5" />
            <rect x="12" y="10" width="216" height="28" rx="5" fill="#DC2626" />
            <text x="120" y="29" fill="#FFFFFF" fontSize="14" fontWeight="900" textAnchor="middle">
              ANTIBIOTIK · EXP 2 THN LALU
            </text>
            {[36, 86, 136, 186].map((cx, i) => (
              <g key={i} transform={`translate(${cx}, 72)`}>
                <rect x="-12" y="-22" width="24" height="44" rx="12" fill="#FFFFFF" stroke="#64748B" strokeWidth="2" />
                <path d="M -12 0 L 12 0 L 12 10 Q 12 22 0 22 Q -12 22 -12 10 Z" fill="#DC2626" />
              </g>
            ))}
          </g>
        </g>
      );
    }

    return (
      <g opacity="0.85">
        <rect x="-10" y="0" width="110" height="1080" fill="#020617" />
        <rect x="1820" y="0" width="110" height="1080" fill="#020617" />
      </g>
    );
  }

  return null;
};
