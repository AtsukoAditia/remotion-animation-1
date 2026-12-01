import React from 'react';
import { SceneBgProps } from './Act1CityScenes';

export const renderAct2Scene = (type: string, props: SceneBgProps): React.ReactNode | null => {
  const { layer, frame, beatIdx, beatProgress } = props;

  // ---------------- SCENE 6: BLACKOUT CITY (HOTEL BALCONY) ----------------
  if (type === 'blackout_city') {
    const leftSectorOn = beatIdx === 0 ? (beatProgress < 0.22 ? 1 : beatProgress < 0.30 ? (frame % 4 < 2 ? 0.6 : 0) : 0) : 0;
    const midSectorOn = beatIdx === 0 ? (beatProgress < 0.38 ? 1 : beatProgress < 0.48 ? (frame % 4 < 2 ? 0.65 : 0) : 0) : 0;
    const rightSectorOn = beatIdx === 0 ? (beatProgress < 0.56 ? 1 : beatProgress < 0.66 ? (frame % 4 < 2 ? 0.7 : 0) : 0) : 0;
    const substationFlash = beatIdx === 0 && beatProgress > 0.32 && beatProgress < 0.46 && frame % 3 < 2;

    if (layer === 'far') {
      return (
        <g>
          <defs>
            <linearGradient id="nightSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#020617" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#nightSky)" />

          {/* Crescent Moon + Cool Halo */}
          <circle cx="320" cy="175" r="145" fill="#38BDF8" opacity="0.12" />
          <circle cx="320" cy="175" r="50" fill="#E0F2FE" />
          <circle cx="342" cy="164" r="42" fill="#040B1B" />

          {/* Skyscraper Sectors */}
          <rect x="80" y="260" width="220" height="540" fill="#0F172A" />
          <rect x="340" y="160" width="240" height="640" fill="#1E293B" />
          <rect x="640" y="290" width="190" height="510" fill="#0F172A" />
          <rect x="890" y="200" width="210" height="600" fill="#1E293B" />
          <rect x="1160" y="220" width="240" height="580" fill="#0F172A" />
          <rect x="1450" y="280" width="230" height="520" fill="#1E293B" />
          <rect x="1710" y="340" width="170" height="460" fill="#0F172A" />

          {/* Wave Blackout: Left -> Center -> Right */}
          <g opacity={leftSectorOn}>
            {[220, 290, 360, 440].map((wy, i) => (
              <React.Fragment key={i}>
                <rect x="120" y={wy + 80} width="42" height="28" fill="#FDE047" />
                <rect x="380" y={wy} width="46" height="30" fill="#FDE047" />
                <rect x="460" y={wy + 20} width="46" height="30" fill="#FDE047" />
              </React.Fragment>
            ))}
          </g>
          <g opacity={midSectorOn}>
            {[240, 320, 400, 480].map((wy, i) => (
              <React.Fragment key={i}>
                <rect x="680" y={wy + 40} width="40" height="28" fill="#FDE047" />
                <rect x="930" y={wy} width="44" height="30" fill="#FDE047" />
                <rect x="1010" y={wy + 20} width="44" height="30" fill="#FDE047" />
              </React.Fragment>
            ))}
          </g>
          <g opacity={rightSectorOn}>
            {[260, 340, 420, 500].map((wy, i) => (
              <React.Fragment key={i}>
                <rect x="1210" y={wy} width="44" height="30" fill="#FDE047" />
                <rect x="1310" y={wy + 18} width="44" height="30" fill="#FDE047" />
                <rect x="1500" y={wy + 45} width="44" height="28" fill="#FDE047" />
              </React.Fragment>
            ))}
          </g>

          {/* Blue Electrical Substation Arc Flash in Distance */}
          {substationFlash && (
            <g>
              <circle cx="1050" cy="640" r="145" fill="#38BDF8" opacity="0.45" />
              <circle cx="1050" cy="640" r="46" fill="#E0F2FE" opacity="0.95" />
            </g>
          )}
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g>
          {/* Hotel Balcony Floor + Cold Blue Moonlight */}
          <rect x="0" y="760" width="1920" height="340" fill="#0B1120" />
          <polygon points="180,760 980,760 1120,1080 60,1080" fill="#38BDF8" opacity="0.09" />

          {/* Balcony Iron Railing Behind MC */}
          <rect x="0" y="610" width="1920" height="16" fill="#334155" />
          <rect x="0" y="742" width="1920" height="20" fill="#1E293B" />
          {Array.from({ length: 24 }).map((_, idx) => (
            <rect key={idx} x={idx * 84 + 20} y="626" width="12" height="122" fill="#1E293B" />
          ))}

          {/* Terrace Lamp Post (Dies after Beat 1) */}
          <g transform="translate(260, 340)">
            <rect x="-10" y="40" width="20" height="400" fill="#1E293B" />
            <circle cx="0" cy="24" r="32" fill={leftSectorOn > 0.2 ? '#FEF08A' : '#334155'} />
            <polygon points="0,44 -140,420 140,420" fill="#FEF08A" opacity={leftSectorOn * 0.22} />
          </g>
        </g>
      );
    }

    return (
      <g opacity="0.78">
        <rect x="0" y="965" width="1920" height="24" fill="#020617" />
        <rect x="60" y="989" width="24" height="110" fill="#020617" />
        <rect x="1836" y="989" width="24" height="110" fill="#020617" />
      </g>
    );
  }

  // ---------------- SCENE 7: BATHROOM DRY FAUCET ----------------
  if (type === 'bathroom_dry') {
    // Only 2 drops fall during Beat 1 before going totally dry!
    const drop1Y = beatIdx === 0 && frame >= 18 && frame <= 30 ? 642 + ((frame - 18) / 12) * 85 : null;
    const drop2Y = beatIdx === 0 && frame >= 34 && frame <= 46 ? 642 + ((frame - 34) / 12) * 85 : null;

    if (layer === 'far') {
      return (
        <g>
          <defs>
            <linearGradient id="darkMarble" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0F172A" />
              <stop offset="100%" stopColor="#1E293B" />
            </linearGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#darkMarble)" />
          {/* Marble Tile Lines */}
          {[320, 640, 960, 1280, 1600].map((tx) => (
            <line key={tx} x1={tx} y1="0" x2={tx} y2="1080" stroke="#334155" strokeWidth="3" opacity="0.45" />
          ))}
          {[260, 520, 780].map((ty) => (
            <line key={ty} x1="0" y1={ty} x2="1920" y2={ty} stroke="#334155" strokeWidth="3" opacity="0.45" />
          ))}
          {/* High Frosted Ventilation Louver + Dim Morning Shaft */}
          <rect x="260" y="90" width="320" height="110" rx="8" fill="#475569" stroke="#334155" strokeWidth="8" />
          <polygon points="270,200 570,200 1050,820 340,820" fill="#94A3B8" opacity="0.11" />
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g>
          <rect x="0" y="760" width="1920" height="340" fill="#090D16" />

          {/* Large Dark Bathroom Mirror */}
          <g transform="translate(880, 160)">
            <rect x="0" y="0" width="680" height="420" rx="14" fill="#1E293B" stroke="#475569" strokeWidth="10" />
            <polygon points="40,20 180,20 90,400 20,400" fill="#94A3B8" opacity="0.08" />
          </g>

          {/* Luxury Marble Vanity Counter + Chrome Faucet (aligned at x: 965 for MC hand!) */}
          <g transform="translate(860, 665)">
            <rect x="0" y="45" width="760" height="75" rx="8" fill="#334155" stroke="#475569" strokeWidth="5" />
            <rect x="40" y="120" width="680" height="240" fill="#1E293B" />
            {/* Basin */}
            <ellipse cx="145" cy="45" rx="115" ry="18" fill="#0F172A" stroke="#64748B" strokeWidth="4" />
            {/* Chrome Faucet */}
            <path d="M 180 45 L 180 -36 Q 180 -64 140 -64 Q 105 -64 105 -32" stroke="#CBD5E1" strokeWidth="18" fill="none" strokeLinecap="round" />
            {/* Turning Lever */}
            <rect
              x="166"
              y="-48"
              width="48"
              height="10"
              rx="4"
              fill="#E2E8F0"
              transform={`rotate(${beatIdx === 0 ? Math.sin(frame * 0.45) * 18 : 25} 180 -43)`}
            />
            {/* Empty Mineral Water Bottle */}
            <g transform="translate(390, 26) rotate(86)">
              <rect x="-18" y="-44" width="36" height="82" rx="10" fill="rgba(186,230,253,0.32)" stroke="#94A3B8" strokeWidth="3" />
              <rect x="-8" y="-56" width="16" height="14" rx="3" fill="#38BDF8" />
            </g>
          </g>

          {/* Two Final Water Drops Only */}
          {drop1Y !== null && (
            <path
              d={`M 965 ${drop1Y - 14} Q 974 ${drop1Y} 965 ${drop1Y + 8} Q 956 ${drop1Y} 965 ${drop1Y - 14} Z`}
              fill="#38BDF8"
            />
          )}
          {drop2Y !== null && (
            <path
              d={`M 965 ${drop2Y - 12} Q 973 ${drop2Y} 965 ${drop2Y + 7} Q 957 ${drop2Y} 965 ${drop2Y - 12} Z`}
              fill="#38BDF8"
            />
          )}
        </g>
      );
    }

    return (
      <g opacity="0.82">
        <rect x="-10" y="0" width="110" height="1080" fill="#020617" />
      </g>
    );
  }

  // ---------------- SCENE 8: ROTTING SUPERMARKET ----------------
  if (type === 'supermarket_rotting') {
    const tubeFlicker = frame % 29 < 3 ? 0.15 : 0.72;
    if (layer === 'far') {
      return (
        <g>
          <rect width="1920" height="1080" fill="#18201B" />
          {/* Cracked Front Glass Door Letting Pale Daylight In */}
          <rect x="820" y="210" width="280" height="480" fill="#334155" opacity="0.45" />
          <polygon points="820,210 1100,210 1320,760 600,760" fill="#A3E635" opacity="0.06" />
          {/* Flickering ceiling tube */}
          <rect x="640" y="70" width="640" height="22" rx="8" fill="#D9F99D" opacity={tubeFlicker} />
          <polygon points="640,92 1280,92 1620,760 300,760" fill="#A3E635" opacity={tubeFlicker * 0.08} />
        </g>
      );
    }

    if (layer === 'mid') {
      const miasma = Math.sin(frame * 0.12) * 18;
      const ratX = ((frame * 14) % 1400) + 320;
      return (
        <g>
          <rect x="0" y="765" width="1920" height="335" fill="#27312B" />

          {/* Tilted Messy Grocery Shelves */}
          <g transform="rotate(-2 350 760)">
            <rect x="110" y="260" width="460" height="510" rx="10" fill="#374151" stroke="#1F2937" strokeWidth="6" />
            {[340, 460, 580, 690].map((sy, idx) => (
              <React.Fragment key={idx}>
                <rect x="134" y={sy} width="412" height="16" fill="#6B7280" />
                <rect x="160" y={sy - 46} width="48" height="46" rx="4" fill="#DC2626" opacity="0.7" />
                <rect x="235" y={sy - 56} width="56" height="56" rx="4" fill="#F59E0B" opacity="0.7" />
                <rect x="330" y={sy - 42} width="64" height="42" rx="4" fill="#2563EB" opacity="0.7" />
              </React.Fragment>
            ))}
          </g>

          {/* Scurrying Rat Silhouette Across Back Floor */}
          <g transform={`translate(${ratX}, 756)`}>
            <ellipse cx="0" cy="0" rx="26" ry="12" fill="#0F172A" />
            <circle cx="24" cy="-4" r="8" fill="#0F172A" />
            <path d="M -24 2 Q -52 -8 -66 6" stroke="#0F172A" strokeWidth="4" fill="none" />
          </g>

          {/* Open Meat & Dairy Chiller + Murky Puddle + Flies + Green Stink */}
          <g transform="translate(1100, 410)">
            {/* Murky floor puddle */}
            <ellipse cx="320" cy="395" rx="280" ry="34" fill="#65A30D" opacity="0.45" />
            <rect x="0" y="0" width="640" height="360" rx="16" fill="#4B5563" stroke="#111827" strokeWidth="8" />
            <rect x="28" y="34" width="584" height="180" rx="8" fill="#1F2937" />
            <text x="320" y="135" fill="#84CC16" fontSize="32" fontWeight="900" textAnchor="middle" fontFamily="sans-serif" opacity="0.85">
              DAGING & SUSU · BUSUK
            </text>
            <g transform={`translate(0, ${miasma})`} opacity="0.52">
              <circle cx="150" cy="-20" r="70" fill="#84CC16" />
              <circle cx="310" cy="-65" r="95" fill="#65A30D" />
              <circle cx="480" cy="-25" r="76" fill="#84CC16" />
            </g>
            {/* Buzzing Flies */}
            {[0, 1, 2, 3, 4].map((fIdx) => (
              <circle
                key={fIdx}
                cx={140 + fIdx * 95 + Math.sin(frame * 0.45 + fIdx * 2) * 26}
                cy={-30 + Math.cos(frame * 0.55 + fIdx) * 24}
                r="5"
                fill="#090D16"
              />
            ))}
          </g>
        </g>
      );
    }

    return (
      <g opacity="0.7" transform="translate(1660, 860) rotate(24)">
        <rect x="0" y="0" width="240" height="160" rx="14" fill="none" stroke="#111827" strokeWidth="18" />
        <line x1="20" y1="60" x2="220" y2="60" stroke="#111827" strokeWidth="12" />
      </g>
    );
  }

  // ---------------- SCENE 9: WILD ANIMALS STREET ----------------
  if (type === 'wild_animals_street') {
    const fogDrift = Math.sin(frame * 0.04) * 35;
    const growlBob = Math.sin(frame * 0.24) * 4;

    if (layer === 'far') {
      return (
        <g>
          <defs>
            <linearGradient id="greyDusk" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#334155" />
              <stop offset="65%" stopColor="#64748B" />
              <stop offset="100%" stopColor="#94A3B8" />
            </linearGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#greyDusk)" />
          {/* Faded City Buildings */}
          <rect x="80" y="210" width="230" height="530" fill="#1E293B" opacity="0.82" />
          <rect x="370" y="150" width="260" height="590" fill="#334155" opacity="0.78" />
          <rect x="1280" y="240" width="240" height="500" fill="#1E293B" opacity="0.82" />
          <rect x="1560" y="190" width="270" height="550" fill="#334155" opacity="0.78" />
          {/* Drifting Fog Layer */}
          <ellipse cx={640 + fogDrift} cy="640" rx="680" ry="90" fill="#CBD5E1" opacity="0.22" />
          <ellipse cx={1360 - fogDrift} cy="670" rx="620" ry="85" fill="#CBD5E1" opacity="0.24" />
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g>
          {/* Cracked Asphalt + Overgrown Sidewalk Weeds */}
          <rect x="0" y="720" width="1920" height="380" fill="#1E293B" />
          <rect x="0" y="700" width="1920" height="28" fill="#475569" />
          {[140, 420, 760, 1080, 1460].map((wx, idx) => (
            <polygon
              key={idx}
              points={`${wx},724 ${wx + 12},686 ${wx + 24},724 ${wx + 34},692 ${wx + 44},724`}
              fill="#4D7C0F"
            />
          ))}

          {/* Broken Open Zoo / Park Iron Gate in Distance */}
          <g transform="translate(860, 420)">
            <rect x="0" y="0" width="26" height="285" fill="#0F172A" />
            <rect x="290" y="0" width="26" height="285" fill="#0F172A" />
            <polygon points="26,30 140,70 140,260 26,280" fill="none" stroke="#334155" strokeWidth="8" />
            <polygon points="290,30 190,10 190,245 290,280" fill="none" stroke="#334155" strokeWidth="8" />
          </g>

          {/* Dusty Abandoned Car (Left) */}
          <g transform="translate(110, 650)">
            <rect x="10" y="34" width="280" height="70" rx="16" fill="#475569" />
            <path d="M 48 34 L 90 -4 L 200 -4 L 236 34 Z" fill="#64748B" />
            <circle cx="68" cy="104" r="26" fill="#020617" stroke="#64748B" strokeWidth="5" />
            <circle cx="228" cy="104" r="26" fill="#020617" stroke="#64748B" strokeWidth="5" />
          </g>

          {/* 3 Feral Dog Pack Silhouettes with Glowing Yellow Eyes (Right!) */}
          {[
            { x: 1260, y: 740, s: 1.05, delay: 0 },
            { x: 1460, y: 715, s: 0.92, delay: 1.4 },
            { x: 1620, y: 760, s: 1.12, delay: 0.7 },
          ].map((dog, idx) => (
            <g
              key={idx}
              transform={`translate(${dog.x}, ${dog.y + Math.sin(frame * 0.2 + dog.delay) * 4}) scale(${dog.s})`}
            >
              <ellipse cx="45" cy="94" rx="85" ry="14" fill="rgba(0,0,0,0.45)" />
              {/* Wolf/dog body */}
              <path
                d="M 0 38 L 95 24 L 125 68 L 106 90 L 90 54 L 30 56 L 14 90 L -6 90 Z"
                fill="#090D16"
              />
              {/* Tail */}
              <path d="M 105 32 Q 145 18 158 34" stroke="#090D16" strokeWidth="11" fill="none" strokeLinecap="round" />
              {/* Lowered aggressive head facing left toward MC */}
              <g transform={`translate(-18, ${34 + growlBob * 0.5})`}>
                <polygon points="-38,14 -8,-8 22,6 16,28 -26,28" fill="#090D16" />
                <polygon points="-2,-6 6,-24 16,-4" fill="#090D16" />
                <polygon points="10,-4 20,-22 26,-2" fill="#090D16" />
                {/* Glowing Yellow Eyes */}
                <circle cx="-14" cy="8" r="4.2" fill="#FACC15" />
                <circle cx="-2" cy="8" r="4.2" fill="#FACC15" />
              </g>
            </g>
          ))}
        </g>
      );
    }

    return (
      <g opacity="0.72">
        <path d="M 0 1080 Q 140 900 260 1080 Z" fill="#052E16" />
        <path d="M 1640 1080 Q 1780 860 1920 1080 Z" fill="#052E16" />
      </g>
    );
  }

  // ---------------- SCENE 10: INFOGRAPHIC BLUEPRINT STUDIO ----------------
  if (type === 'infographic_board') {
    const gridShift = (frame * 0.45) % 64;
    if (layer === 'far') {
      return (
        <g>
          <defs>
            <radialGradient id="studioBg" cx="50%" cy="40%" r="75%">
              <stop offset="0%" stopColor="#1E293B" />
              <stop offset="100%" stopColor="#020617" />
            </radialGradient>
            <pattern id="blueprintGrid" width="64" height="64" patternUnits="userSpaceOnUse">
              <path d="M 64 0 L 0 0 0 64" fill="none" stroke="rgba(56,189,248,0.12)" strokeWidth="2" />
            </pattern>
          </defs>
          <rect width="1920" height="1080" fill="url(#studioBg)" />
          <g transform={`translate(${gridShift}, ${gridShift * 0.5})`}>
            <rect x="-64" y="-64" width="2048" height="1208" fill="url(#blueprintGrid)" />
          </g>
          {/* Faint Wireframe Survival Icons */}
          <g stroke="rgba(56,189,248,0.14)" strokeWidth="3" fill="none">
            <circle cx="260" cy="220" r="68" />
            <polygon points="260,164 278,220 260,276 242,220" />
            <rect x="1580" y="180" width="130" height="90" rx="8" />
            <line x1="1622" y1="180" x2="1622" y2="270" />
            <line x1="1668" y1="180" x2="1668" y2="270" />
          </g>
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g opacity="0.35">
          <line x1="120" y1="900" x2="1800" y2="900" stroke="#38BDF8" strokeWidth="3" strokeDasharray="16 12" />
        </g>
      );
    }

    return (
      <g opacity="0.35" stroke="#38BDF8" strokeWidth="6" fill="none">
        <polyline points="40,120 40,40 120,40" />
        <polyline points="1800,40 1880,40 1880,120" />
      </g>
    );
  }

  return null;
};
