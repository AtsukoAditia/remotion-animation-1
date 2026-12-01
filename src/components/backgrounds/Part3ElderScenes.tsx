import React from 'react';
import { interpolate } from 'remotion';
import { SceneBgProps } from './Act1CityScenes';

export const renderPart3ElderScene = (
  type: string,
  props: SceneBgProps
): React.ReactNode | null => {
  const { layer, frame, beatIdx, beatProgress } = props;

  // ---------------- SCENE 6: DUSTY 50-YEAR OLD OPTICIAN SHOP ----------------
  if (type === 'p3_dusty_optik_shop') {
    if (layer === 'far') {
      return (
        <g>
          <defs>
            <linearGradient id="p3OptikWall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1E293B" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#p3OptikWall)" />
          {/* Faded Retro Optician Shop Wall Sign */}
          <g transform="translate(520, 125)">
            <rect x="0" y="0" width="540" height="110" rx="12" fill="#334155" stroke="#64748B" strokeWidth="6" />
            <text x="270" y="66" fill="#CBD5E1" fontSize="42" fontWeight="900" textAnchor="middle" letterSpacing="4">
              OPTIK KOTA · LAMA
            </text>
          </g>
          {/* Dusty Sunbeam Window on Left */}
          <rect x="120" y="140" width="310" height="390" rx="8" fill="#7DD3FC" opacity="0.45" stroke="#475569" strokeWidth="10" />
          <polygon points="120,530 430,530 820,960 -40,960" fill="#FEF08A" opacity="0.11" />
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g>
          <rect x="0" y="750" width="1920" height="350" fill="#292524" />
          <rect x="0" y="750" width="1920" height="18" fill="#44403C" />

          {/* Dusty Cracked Glass Display Cabinets Holding Labeled Reading Glasses */}
          <g transform="translate(140, 290)">
            <rect x="0" y="0" width="660" height="460" rx="10" fill="#475569" opacity="0.55" stroke="#94A3B8" strokeWidth="8" />
            {[
              { y: 120, label: '+1.0' },
              { y: 235, label: '+2.0' },
              { y: 350, label: '+2.5' },
              { y: 425, label: '+3.0' },
            ].map((shelf, sIdx) => (
              <React.Fragment key={sIdx}>
                <rect x="14" y={shelf.y} width="632" height="12" fill="#334155" />
                <rect x="530" y={shelf.y - 40} width="96" height="34" rx="6" fill="#FACC15" stroke="#78350F" strokeWidth="3" />
                <text x="578" y={shelf.y - 16} fill="#0F172A" fontSize="20" fontWeight="900" textAnchor="middle">
                  {shelf.label}
                </text>
                {[65, 195, 325, 445].map((gx, gIdx) => (
                  <g key={gIdx} transform={`translate(${gx}, ${shelf.y - 26})`} stroke="#1E293B" strokeWidth="3.5" fill="rgba(224,242,254,0.35)">
                    <rect x="-24" y="-12" width="22" height="16" rx="5" />
                    <rect x="4" y="-12" width="22" height="16" rx="5" />
                    <line x1="-2" y1="-5" x2="4" y2="-5" />
                  </g>
                ))}
              </React.Fragment>
            ))}
            {/* Cracked Display Glass Overlay */}
            <polyline points="85,15 170,145 125,245 215,365" stroke="#E2E8F0" strokeWidth="3" fill="none" opacity="0.6" />
          </g>

          {/* Dusty Optician Counter (Right) */}
          <g transform="translate(1060, 620)">
            <rect x="0" y="0" width="680" height="145" rx="10" fill="#78350F" stroke="#451A03" strokeWidth="6" />
            <rect x="0" y="0" width="680" height="18" fill="#94A3B8" opacity="0.45" />
          </g>
        </g>
      );
    }

    return (
      <g opacity="0.72">
        {/* Cobwebs in Corners */}
        <path d="M 0 0 L 240 0 Q 120 140 0 240 Z" fill="none" stroke="#CBD5E1" strokeWidth="2.5" opacity="0.45" />
        <path d="M 0 70 Q 95 75 110 0 M 0 150 Q 150 150 185 0" stroke="#CBD5E1" strokeWidth="2" fill="none" opacity="0.38" />
        <path d="M 1920 0 L 1680 0 Q 1800 140 1920 240 Z" fill="none" stroke="#CBD5E1" strokeWidth="2.5" opacity="0.45" />
      </g>
    );
  }

  // ---------------- SCENE 7: REPLACING 30-YEAR OLD SOLAR PANELS ----------------
  if (type === 'p3_solar_replace_yard') {
    const powerLive = beatIdx >= 1;

    if (layer === 'far') {
      return (
        <g>
          <defs>
            <linearGradient id="p3SolarSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0284C7" />
              <stop offset="56%" stopColor="#FDE68A" />
              <stop offset="100%" stopColor="#FB923C" />
            </linearGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#p3SolarSky)" />
          <circle cx="1580" cy="310" r="128" fill="#FEF08A" opacity="0.78" />
          <path d="M 0 680 Q 480 540 960 660 Q 1440 740 1920 620 L 1920 1080 L 0 1080 Z" fill="#15803D" />
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g>
          <rect x="0" y="720" width="1920" height="380" fill="#16A34A" />
          {/* Basecamp House + Old Cracked Solar Panel -> New Replacement Active */}
          <g transform="translate(130, 355)">
            <rect x="40" y="80" width="580" height="325" rx="8" fill="#E2E8F0" stroke="#334155" strokeWidth="6" />
            <polygon points="0,88 330,-115 660,88" fill="#991B1B" stroke="#7F1D1D" strokeWidth="6" />

            {/* Weathered 30-Year Cracked Solar Panel on Roof */}
            <g opacity={powerLive ? 0.55 : 1}>
              <polygon points="140,-20 490,-20 560,60 70,60" fill="#475569" stroke="#94A3B8" strokeWidth="5" />
              <polyline points="200,-12 275,32 345,5 430,52" stroke="#1E293B" strokeWidth="4" fill="none" />
              <polyline points="380,-15 315,52" stroke="#0F172A" strokeWidth="3.5" fill="none" />
            </g>

            {/* House Window & Porch Lamp Blazing Warm Yellow when Power Restored! */}
            <rect
              x="110"
              y="165"
              width="160"
              height="120"
              rx="8"
              fill={powerLive ? '#FEF08A' : '#0F172A'}
              stroke="#334155"
              strokeWidth="6"
            />
            {powerLive && <circle cx="190" cy="225" r="120" fill="#FDE047" opacity="0.28" />}
            <rect x="380" y="190" width="115" height="215" rx="6" fill="#78350F" />
            <circle cx="525" cy="180" r="18" fill={powerLive ? '#FEF08A' : '#475569'} />
            {powerLive && <circle cx="525" cy="180" r="105" fill="#FDE047" opacity="0.34" />}

            {/* Inverter & Battery Bank */}
            <g transform="translate(640, 200)">
              <rect x="0" y="0" width="145" height="205" rx="10" fill="#1E293B" stroke={powerLive ? '#4ADE80' : '#EF4444'} strokeWidth="5" />
              <rect x="18" y="22" width="108" height="44" rx="6" fill="#0F172A" />
              <text x="72" y="50" fill={powerLive ? '#4ADE80' : '#F87171'} fontSize="18" fontWeight="900" textAnchor="middle">
                {powerLive ? '220V ON' : 'MATI 0V'}
              </text>
              <circle cx="72" cy="96" r="14" fill={powerLive ? '#4ADE80' : '#EF4444'} />
              {powerLive && <circle cx="72" cy="96" r="34" fill="#4ADE80" opacity="0.35" />}
            </g>
          </g>

          {/* Opened Factory-Sealed Wooden Storage Crate on Right With New Spare Solar & Battery */}
          <g transform="translate(1285, 650)">
            <rect x="0" y="45" width="380" height="170" rx="8" fill="#B45309" stroke="#78350F" strokeWidth="6" />
            <line x1="0" y1="100" x2="380" y2="100" stroke="#78350F" strokeWidth="4" />
            <line x1="0" y1="160" x2="380" y2="160" stroke="#78350F" strokeWidth="4" />
            <rect x="78" y="114" width="224" height="36" rx="6" fill="#FEF08A" stroke="#92400E" strokeWidth="3" />
            <text x="190" y="138" fill="#78350F" fontSize="18" fontWeight="900" textAnchor="middle">
              STOK CADANGAN BARU
            </text>
            {/* Gleaming Spare Solar Panel Leaning Out of Crate */}
            <g transform="translate(45, -80) rotate(-8)">
              <rect x="0" y="0" width="180" height="125" rx="6" fill="#1D4ED8" stroke="#E2E8F0" strokeWidth="5" />
              <line x1="60" y1="0" x2="60" y2="125" stroke="#93C5FD" strokeWidth="2.5" />
              <line x1="120" y1="0" x2="120" y2="125" stroke="#93C5FD" strokeWidth="2.5" />
              <polygon points="14,6 68,6 28,118 8,118" fill="#FFFFFF" opacity="0.35" />
            </g>
          </g>
        </g>
      );
    }

    return (
      <g opacity="0.7">
        <ellipse cx="90" cy="990" rx="160" ry="85" fill="#14532D" />
        <ellipse cx="1835" cy="990" rx="160" ry="85" fill="#14532D" />
      </g>
    );
  }

  // ---------------- SCENE 8: GIANT RUSTED SUSPENSION BRIDGE COLLAPSE ----------------
  if (type === 'p3_bridge_collapse') {
    const collapseT =
      beatIdx >= 1
        ? 1
        : interpolate(beatProgress, [0.42, 0.88], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
    const bridgeStrain = beatIdx === 0 && beatProgress < 0.42 ? Math.sin(frame * 2.1) * 3.5 : 0;
    const splashGrow = beatIdx === 0 && beatProgress >= 0.65 ? (beatProgress - 0.65) / 0.35 : beatIdx >= 1 ? 1 : 0;

    if (layer === 'far') {
      return (
        <g>
          <defs>
            <linearGradient id="p3DisasterSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1E293B" />
              <stop offset="55%" stopColor="#64748B" />
              <stop offset="100%" stopColor="#FDBA74" />
            </linearGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#p3DisasterSky)" />

          {/* Wide Valley Hills & Collapsed Wooden Ruins in Far Distance */}
          <path d="M 0 530 Q 420 440 780 580 L 780 820 L 0 820 Z" fill="#1E293B" />
          <path d="M 1140 580 Q 1520 430 1920 520 L 1920 820 L 1140 820 Z" fill="#1E293B" />
          {/* Wide Valley River Below Bridge */}
          <rect x="0" y="690" width="1920" height="390" fill="#0369A1" />

          {/* Giant Red-Rusted Steel Suspension Bridge */}
          <g transform={`translate(${bridgeStrain}, 0)`}>
            {/* Left & Right Steel Towers */}
            {[460, 1460].map((tx, idx) => (
              <g key={idx} transform={`translate(${tx}, 185)`}>
                <rect x="-24" y="0" width="22" height="515" fill="#7C2D12" stroke="#431407" strokeWidth="4" />
                <rect x="24" y="0" width="22" height="515" fill="#9A3412" stroke="#431407" strokeWidth="4" />
                <rect x="-24" y="75" width="70" height="18" fill="#7C2D12" />
                <rect x="-24" y="210" width="70" height="18" fill="#7C2D12" />
              </g>
            ))}

            {/* Side Roadway Decks */}
            <rect x="40" y="455" width="445" height="28" fill="#7C2D12" stroke="#431407" strokeWidth="4" />
            <rect x="1455" y="455" width="435" height="28" fill="#7C2D12" stroke="#431407" strokeWidth="4" />

            {/* Snapping Cables */}
            <path
              d={`M 480 200 Q 720 ${335 + collapseT * 260} ${960 - collapseT * 180} ${385 + collapseT * 310}`}
              stroke="#9A3412"
              strokeWidth="8"
              fill="none"
            />
            <path
              d={`M 1480 200 Q 1240 ${335 + collapseT * 240} ${980 + collapseT * 180} ${385 + collapseT * 310}`}
              stroke="#9A3412"
              strokeWidth="8"
              fill="none"
            />

            {/* Fracturing Center Bridge Span Dropping Into River! */}
            <g transform={`translate(720, ${455 + collapseT * 270}) rotate(${collapseT * 32})`}>
              <rect x="-240" y="0" width="480" height="28" fill="#9A3412" stroke="#431407" strokeWidth="4" />
              <line x1="-220" y1="0" x2="-160" y2="-45" stroke="#7C2D12" strokeWidth="7" />
              <line x1="-160" y1="-45" x2="-80" y2="0" stroke="#7C2D12" strokeWidth="7" />
              <line x1="0" y1="0" x2="80" y2="-45" stroke="#7C2D12" strokeWidth="7" />
              <line x1="80" y1="-45" x2="180" y2="0" stroke="#7C2D12" strokeWidth="7" />
            </g>
            <g transform={`translate(1200, ${455 + collapseT * 260}) rotate(${-collapseT * 28})`}>
              <rect x="-240" y="0" width="480" height="28" fill="#7C2D12" stroke="#431407" strokeWidth="4" />
            </g>
          </g>

          {/* Giant River Splash & Dust Plumes on Collapse */}
          {splashGrow > 0 && (
            <g transform="translate(960, 695)" opacity={Math.max(0.25, 1 - splashGrow * 0.45)}>
              <ellipse cx="0" cy="0" rx={120 + splashGrow * 260} ry={40 + splashGrow * 70} fill="#E0F2FE" />
              <circle cx="-110" cy={-40 - splashGrow * 95} r={55 + splashGrow * 85} fill="#CBD5E1" opacity="0.65" />
              <circle cx="110" cy={-55 - splashGrow * 110} r={65 + splashGrow * 95} fill="#94A3B8" opacity="0.65" />
            </g>
          )}
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g>
          {/* Safe Grassy Overlook Cliff Where Elder Adit Stands Watching */}
          <path d="M 0 795 Q 480 740 960 775 Q 1440 735 1920 800 L 1920 1080 L 0 1080 Z" fill="#15803D" />
          <path d="M 0 845 Q 480 795 960 830 Q 1440 790 1920 855 L 1920 1080 L 0 1080 Z" fill="#14532D" />
        </g>
      );
    }

    return (
      <g opacity="0.75">
        <ellipse cx="100" cy="1005" rx="220" ry="110" fill="#0F172A" />
        <ellipse cx="1820" cy="1005" rx="220" ry="110" fill="#0F172A" />
      </g>
    );
  }

  // ---------------- SCENE 9: 5TH-GEN KOPI & GOLDEN SUNSET TRIBUTE ----------------
  if (type === 'p3_kopi_gen5_sunset') {
    const isSilhouetteBeat = beatIdx >= 1;

    if (layer === 'far') {
      return (
        <g>
          <defs>
            <linearGradient id="p3SunsetSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={isSilhouetteBeat ? '#7C2D12' : '#0284C7'} />
              <stop offset="48%" stopColor="#F97316" />
              <stop offset="100%" stopColor="#FACC15" />
            </linearGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#p3SunsetSky)" />
          {/* Glowing Golden Sunset Sun */}
          <circle cx="1380" cy={isSilhouetteBeat ? 465 : 395} r="155" fill="#FEF08A" opacity="0.92" />
          <circle cx="1380" cy={isSilhouetteBeat ? 465 : 395} r="250" fill="#FDE047" opacity="0.28" />
          <path d="M 0 680 Q 480 560 960 660 Q 1440 550 1920 670 L 1920 1080 L 0 1080 Z" fill={isSilhouetteBeat ? '#431407' : '#15803D'} />
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g>
          {/* Side Yard Grass & 4 Peaceful Stone Markers With Wildflowers (Generations 1-4) */}
          <rect x="0" y="720" width="1920" height="380" fill={isSilhouetteBeat ? '#292524' : '#16A34A'} />
          <g transform="translate(150, 665)">
            {[0, 125, 250, 375].map((mx, idx) => (
              <g key={idx} transform={`translate(${mx}, ${(idx % 2) * 14})`}>
                <ellipse cx="28" cy="65" rx="44" ry="18" fill={isSilhouetteBeat ? '#44403C' : '#57534E'} />
                <path d="M 6 58 Q 28 24 50 58 Z" fill="#78716C" stroke="#44403C" strokeWidth="3" />
                {/* Delicate Wildflowers */}
                <circle cx="14" cy="48" r="5" fill="#FACC15" />
                <circle cx="38" cy="44" r="5" fill="#F8FAFC" />
                <circle cx="24" cy="36" r="4" fill="#F472B6" />
              </g>
            ))}
          </g>

          {/* Warm Wooden Basecamp Porch Terrace */}
          <g transform="translate(520, 775)">
            <rect x="0" y="0" width="1400" height="305" fill={isSilhouetteBeat ? '#1C1917' : '#78350F'} stroke="#451A03" strokeWidth="6" />
            <rect x="0" y="0" width="1400" height="22" fill={isSilhouetteBeat ? '#292524' : '#92400E'} />
            {/* Porch Railing Posts */}
            {[160, 560, 960, 1340].map((px) => (
              <rect key={px} x={px} y="-140" width="24" height="145" fill="#451A03" />
            ))}
            <rect x="0" y="-140" width="1400" height="18" fill="#78350F" />
          </g>
        </g>
      );
    }

    return (
      <g opacity="0.72">
        <rect x="-10" y="0" width="76" height="1080" fill="#1C1917" />
        <rect x="1854" y="0" width="76" height="1080" fill="#1C1917" />
      </g>
    );
  }

  // ---------------- SCENE 10: 50 YEARS OF HANDWRITTEN JOURNALS ----------------
  if (type === 'p3_journals_stack_night') {
    if (layer === 'far') {
      return (
        <g>
          <defs>
            <linearGradient id="p3StudyWall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1C1917" />
              <stop offset="100%" stopColor="#292524" />
            </linearGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#p3StudyWall)" />
          {/* Starlit Night Study Window */}
          <g transform="translate(1280, 130)">
            <rect x="0" y="0" width="440" height="350" rx="10" fill="#020617" stroke="#78350F" strokeWidth="14" />
            <circle cx="95" cy="95" r="3.5" fill="#F8FAFC" />
            <circle cx="220" cy="65" r="3" fill="#F8FAFC" />
            <circle cx="340" cy="145" r="4" fill="#FEF08A" />
            <line x1="220" y1="0" x2="220" y2="350" stroke="#78350F" strokeWidth="10" />
            <line x1="0" y1="175" x2="440" y2="175" stroke="#78350F" strokeWidth="10" />
          </g>
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g>
          <rect x="0" y="760" width="1920" height="340" fill="#451A03" />
          {/* Heavy Wooden Study Desk (In front of MC) */}
          <g transform="translate(360, 760)">
            <rect x="0" y="0" width="1200" height="32" rx="8" fill="#78350F" stroke="#451A03" strokeWidth="5" />
            {/* Left towering stack of 50-Year Journals */}
            <g transform="translate(65, -245)">
              {[
                { y: 195, label: 'THN 1–10', color: '#B91C1C' },
                { y: 145, label: 'THN 11–20', color: '#1D4ED8' },
                { y: 95, label: 'THN 21–30', color: '#15803D' },
                { y: 45, label: 'THN 31–40', color: '#D97706' },
                { y: -5, label: 'THN 41–50', color: '#7C3AED' },
              ].map((bk, idx) => (
                <g key={idx} transform={`translate(${(idx % 2) * 8}, ${bk.y})`}>
                  <rect x="0" y="0" width="225" height="48" rx="6" fill={bk.color} stroke="#0F172A" strokeWidth="4" />
                  <rect x="18" y="8" width="145" height="32" rx="4" fill="#FEF3C7" />
                  <text x="90" y="30" fill="#1E293B" fontSize="18" fontWeight="900" textAnchor="middle">
                    {bk.label}
                  </text>
                </g>
              ))}
            </g>

            {/* Right Stack + Warm Dim Yellow Desk Lamp */}
            <g transform="translate(880, -175)">
              <rect x="0" y="125" width="210" height="48" rx="6" fill="#92400E" stroke="#451A03" strokeWidth="4" />
              <rect x="12" y="77" width="196" height="48" rx="6" fill="#1E3A8A" stroke="#0F172A" strokeWidth="4" />
              <text x="110" y="108" fill="#FEF3C7" fontSize="18" fontWeight="900" textAnchor="middle">
                THN 50
              </text>
              {/* Warm Dim Table Lamp */}
              <g transform="translate(230, -25)">
                <rect x="-8" y="75" width="16" height="125" fill="#78350F" />
                <polygon points="-55,75 55,75 34,0 -34,0" fill="#FEF08A" stroke="#F59E0B" strokeWidth="4" />
                <circle cx="0" cy="40" r="195" fill="#FDE047" opacity="0.16" />
              </g>
            </g>
          </g>
        </g>
      );
    }

    return (
      <g opacity="0.82">
        <rect x="-10" y="0" width="110" height="1080" fill="#020617" />
        <rect x="1820" y="0" width="110" height="1080" fill="#020617" />
      </g>
    );
  }

  // ---------------- SCENE 11: STARRY NIGHT SKY & FALLING ORBITAL SATELLITE ----------------
  if (type === 'p3_starry_sky_orbit') {
    const satProg = Math.min(1, frame / 135);
    const satX = 1480 - satProg * 540;
    const satY = 120 + satProg * 360;
    const blink = 0.4 + 0.6 * Math.abs(Math.sin(frame * 0.42));

    if (layer === 'far') {
      return (
        <g>
          <defs>
            <linearGradient id="p3CosmosSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#020617" />
              <stop offset="60%" stopColor="#0F172A" />
              <stop offset="100%" stopColor="#1E1B4B" />
            </linearGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#p3CosmosSky)" />

          {/* Diagonal Milky Way Dust Band */}
          <path
            d="M -100 180 Q 860 320 1980 680 L 1980 960 Q 860 540 -100 420 Z"
            fill="#38BDF8"
            opacity="0.09"
          />

          {/* Crystal Clear Starry Sky (Zero Light Pollution) */}
          {Array.from({ length: 65 }).map((_, i) => {
            const sx = (i * 197 + 43) % 1900;
            const sy = (i * 113 + 29) % 690;
            const twinkle = 0.45 + 0.55 * Math.sin(frame * 0.1 + i * 1.7);
            return (
              <circle
                key={i}
                cx={sx}
                cy={sy}
                r={(i % 3) + 1.5}
                fill={i % 7 === 0 ? '#FEF08A' : '#FFFFFF'}
                opacity={twinkle}
              />
            );
          })}

          {/* Blinking Deorbiting Satellite Pinpoint Falling Gently Across Orbit */}
          <g transform={`translate(${satX}, ${satY})`}>
            <line x1="0" y1="0" x2="72" y2="-48" stroke="#FDBA74" strokeWidth="3.5" opacity="0.55" strokeLinecap="round" />
            <circle cx="0" cy="0" r="6" fill="#FFFFFF" opacity={blink} />
            <circle cx="0" cy="0" r="16" fill="#FB923C" opacity={blink * 0.45} />
          </g>
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g>
          {/* Quiet Silhouette of Basecamp Rooftop & 50-Year Yard Tree Under the Cosmos */}
          <path d="M 0 760 Q 480 715 960 755 Q 1440 705 1920 770 L 1920 1080 L 0 1080 Z" fill="#090D16" />
          <g transform="translate(220, 620)" fill="#0F172A">
            <rect x="40" y="65" width="320" height="175" rx="6" />
            <polygon points="0,72 200,-42 400,72" />
            <rect x="95" y="110" width="68" height="54" fill="#FDE047" opacity="0.65" />
          </g>
          <g transform="translate(1520, 560)" fill="#090D16">
            <circle cx="0" cy="0" r="145" />
            <circle cx="-110" cy="45" r="100" />
            <circle cx="110" cy="50" r="105" />
          </g>
        </g>
      );
    }

    return (
      <g opacity="0.78">
        <ellipse cx="95" cy="1000" rx="180" ry="95" fill="#020617" />
        <ellipse cx="1825" cy="1000" rx="180" ry="95" fill="#020617" />
      </g>
    );
  }

  return null;
};
