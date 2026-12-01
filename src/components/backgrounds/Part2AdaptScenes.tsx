import React from 'react';
import { SceneBgProps } from './Act1CityScenes';

export const renderPart2AdaptScene = (
  type: string,
  props: SceneBgProps
): React.ReactNode | null => {
  const { layer, frame, beatIdx } = props;

  // ---------------- SCENE 1: GARAGE FUEL SLUDGE (BENSIN BASI) ----------------
  if (type === 'p2_garage_fuel') {
    if (layer === 'far') {
      return (
        <g>
          <defs>
            <linearGradient id="p2GarageSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="65%" stopColor="#BAE6FD" />
              <stop offset="100%" stopColor="#FEF3C7" />
            </linearGradient>
            <linearGradient id="p2GarageWall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#334155" />
              <stop offset="100%" stopColor="#1E293B" />
            </linearGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#p2GarageWall)" />
          {/* Open Garage Doorway Looking Out to Morning Yard + Distant Refinery Smoke */}
          <rect x="340" y="130" width="1240" height="630" rx="8" fill="url(#p2GarageSky)" stroke="#0F172A" strokeWidth="14" />
          {/* Distant Lingering Refinery Smoke Column (Callback to Part 1 Cliffhanger!) */}
          <path
            d="M 1390 480 Q 1340 310 1420 140 L 1500 140 Q 1450 310 1460 480 Z"
            fill="#475569"
            opacity="0.38"
          />
          {/* Suburban Fence & Trees Outside */}
          <path d="M 340 540 Q 640 430 980 510 Q 1280 420 1580 540 L 1580 760 L 340 760 Z" fill="#15803D" />
          <rect x="340" y="640" width="1240" height="120" fill="#22C55E" opacity="0.65" />
          {/* Morning Sunlight Beam Entering Garage */}
          <polygon points="340,130 1120,130 1420,880 180,880" fill="#FEF08A" opacity="0.12" />
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g>
          {/* Concrete Garage Floor & Oil Spill */}
          <rect x="0" y="745" width="1920" height="355" fill="#475569" />
          <rect x="0" y="745" width="1920" height="20" fill="#334155" />
          <ellipse cx="420" cy="880" rx="165" ry="26" fill="#1E293B" opacity="0.55" />

          {/* Stalled Rusty Sedan (Left) with Open Hood & Rising Steam */}
          <g transform="translate(80, 560)">
            <ellipse cx="220" cy="240" rx="220" ry="24" fill="rgba(0,0,0,0.45)" />
            <rect x="20" y="90" width="400" height="118" rx="20" fill="#7F1D1D" stroke="#450A0A" strokeWidth="5" />
            <path d="M 66 90 L 118 24 L 270 24 L 320 90 Z" fill="#991B1B" />
            <path d="M 128 36 L 260 36 L 292 84 L 98 84 Z" fill="#94A3B8" opacity="0.6" />
            {/* Open Car Hood Propped Up */}
            <line x1="306" y1="90" x2="418" y2="8" stroke="#991B1B" strokeWidth="14" strokeLinecap="round" />
            <circle cx="105" cy="210" r="38" fill="#0F172A" stroke="#94A3B8" strokeWidth="7" />
            <circle cx="335" cy="210" r="38" fill="#0F172A" stroke="#94A3B8" strokeWidth="7" />
            {/* Engine Smoke Puffs */}
            {[0, 1, 2, 3].map((s) => {
              const p = ((frame + s * 13) % 52) / 52;
              return (
                <circle
                  key={s}
                  cx={370 + Math.sin(p * 6 + s) * 16}
                  cy={58 - p * 165}
                  r={18 + p * 34}
                  fill="#E2E8F0"
                  opacity={(1 - p) * 0.45}
                />
              );
            })}
          </g>

          {/* Workbench (Right) with Transparent Jerrycan Full of Brown Oxidized Fuel Gel */}
          <g transform="translate(1260, 585)">
            <rect x="0" y="130" width="480" height="32" rx="6" fill="#92400E" stroke="#451A03" strokeWidth="5" />
            <rect x="34" y="162" width="28" height="175" fill="#78350F" />
            <rect x="418" y="162" width="28" height="175" fill="#78350F" />
            {/* Large Transparent Fuel Jerrycan Showing Brown Sludge Inside */}
            <g transform="translate(120, -24)">
              <rect x="0" y="0" width="136" height="154" rx="14" fill="rgba(226,232,240,0.68)" stroke="#64748B" strokeWidth="5" />
              <rect x="46" y="-22" width="44" height="24" rx="5" fill="#DC2626" />
              {/* Thick Muddy Brown Gel Sludge */}
              <path d="M 6 62 Q 44 50 86 64 T 130 60 L 130 144 Q 68 150 6 144 Z" fill="#78350F" />
              <path d="M 6 92 Q 52 84 130 94 L 130 144 L 6 144 Z" fill="#451A03" opacity="0.7" />
              <rect x="20" y="20" width="96" height="28" rx="5" fill="#FEF08A" stroke="#DC2626" strokeWidth="2.5" />
              <text x="68" y="39" fill="#991B1B" fontSize="14" fontWeight="900" textAnchor="middle">
                BENSIN BASI
              </text>
            </g>
            {/* Funnel & Wrench */}
            <polygon points="300,66 362,66 338,108 338,130 324,130 324,108" fill="#EF4444" stroke="#7F1D1D" strokeWidth="3" />
            <rect x="380" y="114" width="76" height="14" rx="5" fill="#94A3B8" />
          </g>
        </g>
      );
    }

    return (
      <g opacity="0.76">
        <rect x="0" y="0" width="1920" height="72" fill="#0F172A" />
        <rect x="0" y="72" width="1920" height="18" fill="#334155" />
      </g>
    );
  }

  // ---------------- SCENE 2: EV CAR + SOLAR CHARGER & MOUNTAIN BIKE ----------------
  if (type === 'p2_ev_solar_road') {
    const isBikeShot = beatIdx === 1;
    const roadScroll = (frame * 26) % 240;
    const treeScroll = (frame * 12) % 2400;
    const bushScroll = (frame * 34) % 2400;
    const chargePulse = Math.floor((frame % 45) / 11) + 1;

    if (layer === 'far') {
      return (
        <g>
          <defs>
            <linearGradient id="p2EvSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0284C7" />
              <stop offset="62%" stopColor="#7DD3FC" />
              <stop offset="100%" stopColor="#E0F2FE" />
            </linearGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#p2EvSky)" />
          <circle cx="1580" cy="185" r="76" fill="#FEF08A" />
          {/* Drifting Clouds */}
          <g transform={`translate(${((isBikeShot ? 1920 - treeScroll * 0.4 : frame * 0.5) % 2200) - 200}, 160)`} opacity="0.82">
            <ellipse cx="0" cy="0" rx="150" ry="38" fill="#FFFFFF" />
            <ellipse cx="80" cy="-16" rx="95" ry="32" fill="#FFFFFF" />
          </g>
          <g transform={`translate(${((isBikeShot ? 2800 - treeScroll * 0.4 : frame * 0.5 + 900) % 2200) - 200}, 240)`} opacity="0.65">
            <ellipse cx="0" cy="0" rx="170" ry="42" fill="#FFFFFF" />
          </g>
          {/* Distant Hills */}
          <path d="M 0 650 Q 480 510 960 630 Q 1440 500 1920 640 L 1920 1080 L 0 1080 Z" fill="#15803D" />
          {isBikeShot && (
            <g transform={`translate(${-treeScroll}, 0)`}>
              {[220, 740, 1280, 1820, 2620, 3140, 3680].map((tx, idx) => (
                <g key={idx} transform={`translate(${tx}, 520)`}>
                  <rect x="-12" y="20" width="24" height="140" fill="#78350F" />
                  <circle cx="0" cy="0" r="68" fill="#166534" />
                  <circle cx="42" cy="18" r="52" fill="#15803D" />
                </g>
              ))}
            </g>
          )}
        </g>
      );
    }

    if (layer === 'mid') {
      if (!isBikeShot) {
        // BEAT 1: Modern White EV Charging via Solar Panels at Basecamp
        return (
          <g>
            <rect x="0" y="720" width="1920" height="380" fill="#475569" />
            <rect x="0" y="700" width="1920" height="28" fill="#22C55E" />

            {/* Solar Panel Shed & Wall Charger Station (Left-Center) */}
            <g transform="translate(120, 340)">
              <rect x="0" y="70" width="420" height="310" rx="8" fill="#F8FAFC" stroke="#334155" strokeWidth="6" />
              <polygon points="-24,78 210,-70 444,78" fill="#1E293B" />
              {/* Roof Solar Panels */}
              <polygon points="40,-20 380,-20 420,56 0,56" fill="#1D4ED8" stroke="#E2E8F0" strokeWidth="4" />
              <line x1="140" y1="-20" x2="120" y2="56" stroke="#93C5FD" strokeWidth="3" />
              <line x1="270" y1="-20" x2="290" y2="56" stroke="#93C5FD" strokeWidth="3" />
              {/* Wall Charger Box with Animated Green Charging Bars */}
              <g transform="translate(360, 175)">
                <rect x="0" y="0" width="110" height="165" rx="12" fill="#0F172A" stroke="#4ADE80" strokeWidth="4" />
                <rect x="16" y="18" width="78" height="54" rx="6" fill="#052E16" />
                {[0, 1, 2, 3].map((b) => (
                  <rect
                    key={b}
                    x={22 + b * 17}
                    y="28"
                    width="13"
                    height="32"
                    rx="2"
                    fill={b < chargePulse ? '#4ADE80' : '#14532D'}
                  />
                ))}
                <text x="55" y="102" fill="#4ADE80" fontSize="14" fontWeight="900" textAnchor="middle">
                  SOLAR EV
                </text>
                <text x="55" y="124" fill="#E0F2FE" fontSize="13" fontWeight="800" textAnchor="middle">
                  100% GRATIS
                </text>
              </g>
            </g>

            {/* Charging Cable Sweeping to White Modern EV SUV */}
            <path d="M 590 590 Q 740 770 1050 675" stroke="#0F172A" strokeWidth="12" fill="none" strokeLinecap="round" />

            {/* Sleek Modern White EV Car (Right) */}
            <g transform="translate(960, 520)">
              <ellipse cx="320" cy="245" rx="320" ry="28" fill="rgba(0,0,0,0.42)" />
              <path
                d="M 32 135 Q 24 96 90 88 L 195 24 Q 330 8 475 24 L 580 86 Q 635 95 636 140 L 636 200 Q 636 218 608 218 L 48 218 Q 22 218 24 196 Z"
                fill="#F8FAFC"
                stroke="#CBD5E1"
                strokeWidth="5"
              />
              {/* Tinted Panoramic Windows */}
              <path d="M 190 36 L 455 36 L 542 88 L 122 88 Z" fill="#1E293B" />
              {/* Glowing Cyan EV Light Bar */}
              <rect x="26" y="116" width="54" height="12" rx="6" fill="#38BDF8" />
              <circle cx="52" cy="122" r="24" fill="#38BDF8" opacity="0.28" />
              {/* Green Charging Port Glow */}
              <circle cx="110" cy="150" r="11" fill="#4ADE80" />
              <circle cx="110" cy="150" r="26" fill="#4ADE80" opacity="0.28" />
              {/* Alloy Wheels */}
              <circle cx="152" cy="218" r="46" fill="#0F172A" stroke="#94A3B8" strokeWidth="7" />
              <circle cx="152" cy="218" r="22" fill="#CBD5E1" />
              <circle cx="504" cy="218" r="46" fill="#0F172A" stroke="#94A3B8" strokeWidth="7" />
              <circle cx="504" cy="218" r="22" fill="#CBD5E1" />
            </g>
          </g>
        );
      }

      // BEAT 2: Tracking Side Shot Overgrown Country Asphalt Road
      return (
        <g>
          <rect x="0" y="690" width="1920" height="75" fill="#365314" />
          <rect x="0" y="755" width="1920" height="345" fill="#334155" />
          {/* Scrolling Dashed Road Markings */}
          <g transform={`translate(${-roadScroll}, 0)`}>
            {Array.from({ length: 12 }).map((_, i) => (
              <rect key={i} x={i * 240} y="925" width="135" height="14" rx="6" fill="#FACC15" opacity="0.85" />
            ))}
          </g>
          {/* Tall Swaying Overgrown Roadside Ilalang Reeds */}
          <g transform={`translate(${-treeScroll}, 0)`}>
            {Array.from({ length: 28 }).map((_, idx) => {
              const gx = idx * 145;
              const sway = Math.sin(frame * 0.14 + idx) * 14;
              return (
                <g key={idx} transform={`translate(${gx}, 755)`}>
                  <path d={`M 0 0 Q ${-10 + sway} -95 ${-4 + sway * 1.4} -155`} stroke="#65A30D" strokeWidth="9" fill="none" strokeLinecap="round" />
                  <path d={`M 18 0 Q ${24 + sway} -110 ${34 + sway * 1.3} -175`} stroke="#84CC16" strokeWidth="8" fill="none" strokeLinecap="round" />
                  <ellipse cx={34 + sway * 1.3} cy="-175" rx="7" ry="22" fill="#FEF3C7" opacity="0.85" />
                </g>
              );
            })}
          </g>
        </g>
      );
    }

    // Foreground sweeping reeds in Beat 2
    if (isBikeShot) {
      return (
        <g opacity="0.72" transform={`translate(${-bushScroll}, 0)`}>
          {Array.from({ length: 16 }).map((_, idx) => (
            <path
              key={idx}
              d={`M ${idx * 260} 1080 Q ${idx * 260 + 25} 920 ${idx * 260 + 48} 865`}
              stroke="#365314"
              strokeWidth="22"
              fill="none"
              strokeLinecap="round"
            />
          ))}
        </g>
      );
    }

    return (
      <g opacity="0.65">
        <ellipse cx="90" cy="990" rx="160" ry="85" fill="#14532D" />
        <ellipse cx="1840" cy="990" rx="160" ry="85" fill="#14532D" />
      </g>
    );
  }

  // ---------------- SCENE 3: RUSTED CANNED FOOD & EXPIRED LIQUID MEDS ----------------
  if (type === 'p2_rusted_pantry') {
    if (layer === 'far') {
      return (
        <g>
          <rect width="1920" height="1080" fill="#1C1917" />
          {/* Damp Stained Pantry Wall */}
          <ellipse cx="420" cy="360" rx="220" ry="180" fill="#0F172A" opacity="0.55" />
          <ellipse cx="1450" cy="480" rx="240" ry="190" fill="#292524" opacity="0.65" />
          {/* Dusty Barred Louver Window */}
          <rect x="760" y="95" width="380" height="130" rx="8" fill="#475569" stroke="#292524" strokeWidth="8" />
          <polygon points="760,225 1140,225 1420,760 500,760" fill="#FDE68A" opacity="0.08" />
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g>
          <rect x="0" y="755" width="1920" height="345" fill="#292524" />
          {/* Left Steel Storage Rack with Rusted & Bulging Cans */}
          <g transform="translate(110, 220)">
            <rect x="0" y="0" width="560" height="535" rx="8" fill="#334155" stroke="#0F172A" strokeWidth="7" />
            {[120, 260, 400].map((sy, rIdx) => (
              <React.Fragment key={rIdx}>
                <rect x="16" y={sy} width="528" height="16" fill="#475569" />
                {[42, 145, 248, 355, 455].map((cx, cIdx) => (
                  <g key={cIdx} transform={`translate(${cx}, ${sy - 68})`}>
                    <rect x="0" y="0" width="58" height="68" rx={cIdx % 2 === 0 ? 10 : 5} fill="#94A3B8" stroke="#475569" strokeWidth="3" />
                    {/* Bulging Top Lid & Rust Patches */}
                    <ellipse cx="29" cy="-2" rx="29" ry={cIdx % 2 === 0 ? 9 : 4} fill="#78350F" />
                    <circle cx="16" cy="24" r="14" fill="#9A3412" opacity="0.82" />
                    <circle cx="42" cy="48" r="12" fill="#7C2D12" opacity="0.85" />
                    <rect x="8" y="20" width="42" height="22" fill="#DC2626" opacity="0.55" />
                  </g>
                ))}
              </React.Fragment>
            ))}
          </g>

          {/* Right Pharmacy Cabinet with Cloudy Expired Syrup Bottles */}
          <g transform="translate(1260, 240)">
            <rect x="0" y="0" width="540" height="515" rx="10" fill="#F1F5F9" stroke="#475569" strokeWidth="8" opacity="0.82" />
            <rect x="0" y="0" width="540" height="58" rx="6" fill="#DC2626" />
            <text x="270" y="40" fill="#FFFFFF" fontSize="28" fontWeight="900" textAnchor="middle">
              APOTEK · OBAT CAIR
            </text>
            {[175, 340].map((sy, rIdx) => (
              <React.Fragment key={rIdx}>
                <rect x="20" y={sy} width="500" height="14" fill="#64748B" />
                {[55, 165, 275, 385].map((bx, bIdx) => (
                  <g key={bIdx} transform={`translate(${bx}, ${sy - 82})`}>
                    <rect x="14" y="0" width="24" height="18" rx="3" fill="#CBD5E1" />
                    <rect x="0" y="16" width="52" height="66" rx="8" fill={bIdx % 2 === 0 ? '#92400E' : '#4D7C0F'} opacity="0.85" stroke="#1E293B" strokeWidth="3" />
                    {/* Cloudy sediment at bottom of bottle */}
                    <rect x="4" y="56" width="44" height="22" rx="4" fill="#451A03" opacity="0.7" />
                    <rect x="6" y="30" width="40" height="18" fill="#FEE2E2" />
                    <text x="26" y="43" fill="#DC2626" fontSize="11" fontWeight="900" textAnchor="middle">
                      EXP
                    </text>
                  </g>
                ))}
              </React.Fragment>
            ))}
          </g>
        </g>
      );
    }

    return (
      <g opacity="0.65">
        <path d="M 0 0 L 210 0 Q 95 140 0 210 Z" fill="none" stroke="#94A3B8" strokeWidth="3" opacity="0.35" />
        <path d="M 1920 0 L 1710 0 Q 1825 140 1920 210 Z" fill="none" stroke="#94A3B8" strokeWidth="3" opacity="0.35" />
      </g>
    );
  }

  // ---------------- SCENE 4: HOMESTEAD FARM & LIVESTOCK ----------------
  if (type === 'p2_homestead_farm') {
    const peck = Math.abs(Math.sin(frame * 0.25)) * 16;
    const ripple = (frame % 36) / 36;

    if (layer === 'far') {
      return (
        <g>
          <defs>
            <linearGradient id="p2FarmSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0284C7" />
              <stop offset="52%" stopColor="#FDE68A" />
              <stop offset="100%" stopColor="#FB923C" />
            </linearGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#p2FarmSky)" />
          <circle cx="1520" cy="240" r="145" fill="#FEF08A" opacity="0.78" />
          <path d="M 0 650 Q 480 510 960 630 Q 1440 500 1920 620 L 1920 1080 L 0 1080 Z" fill="#15803D" />
          {/* Basecamp Solar House in Background */}
          <g transform="translate(150, 390) scale(0.75)">
            <rect x="40" y="80" width="420" height="240" rx="8" fill="#F8FAFC" stroke="#334155" strokeWidth="5" />
            <polygon points="0,88 250,-80 500,88" fill="#991B1B" />
            <polygon points="100,-12 380,-12 430,52 50,52" fill="#1E3A8A" stroke="#E2E8F0" strokeWidth="4" />
          </g>
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g>
          <rect x="0" y="700" width="1920" height="400" fill="#22C55E" />
          {/* Neat Wooden Garden Perimeter Fence */}
          <rect x="0" y="595" width="1920" height="14" fill="#92400E" />
          <rect x="0" y="655" width="1920" height="14" fill="#92400E" />
          {Array.from({ length: 24 }).map((_, i) => (
            <rect key={i} x={i * 84 + 12} y="570" width="18" height="140" rx="4" fill="#78350F" />
          ))}

          {/* Chicken Coop & Animated Pecking Kampung Chickens (Left) */}
          <g transform="translate(90, 560)">
            <rect x="0" y="20" width="230" height="165" rx="8" fill="#B45309" stroke="#78350F" strokeWidth="5" />
            <polygon points="-16,28 115,-42 246,28" fill="#78350F" />
            <rect x="36" y="72" width="158" height="113" fill="#451A03" />
            {/* 2 Animated Kampung Chickens */}
            {[
              { cx: 265, cy: 176, phase: 0 },
              { cx: 340, cy: 196, phase: 1.5 },
            ].map((chk, idx) => (
              <g key={idx} transform={`translate(${chk.cx}, ${chk.cy})`}>
                <ellipse cx="0" cy="0" rx="22" ry="16" fill={idx === 0 ? '#F8FAFC' : '#D97706'} stroke="#78350F" strokeWidth="2.5" />
                <g transform={`translate(18, ${-10 + (idx === 0 ? peck : 16 - peck)})`}>
                  <circle cx="0" cy="0" r="10" fill={idx === 0 ? '#FFFFFF' : '#F59E0B'} />
                  <polygon points="8,-2 18,2 8,6" fill="#FACC15" />
                  <circle cx="-1" cy="-9" r="4" fill="#DC2626" />
                </g>
              </g>
            ))}
          </g>

          {/* Lush Tilled Soil Garden Beds: Cassava (Singkong), Spinach (Bayam), Tomatoes, Chili */}
          <g transform="translate(490, 740)">
            <rect x="0" y="0" width="760" height="230" rx="14" fill="#5C2D0C" stroke="#78350F" strokeWidth="6" />
            {/* Row 1: Singkong & Spinach Leaves */}
            {[60, 175, 290, 410, 535, 660].map((px, idx) => (
              <g key={idx} transform={`translate(${px}, 45)`}>
                <circle cx="0" cy="-14" r="28" fill="#15803D" />
                <circle cx="-18" cy="-4" r="22" fill="#16A34A" />
                <circle cx="18" cy="-4" r="22" fill="#22C55E" />
                {idx % 2 === 0 && (
                  <>
                    <circle cx="-8" cy="-10" r="7" fill="#EF4444" />
                    <circle cx="12" cy="-2" r="7" fill="#EF4444" />
                  </>
                )}
              </g>
            ))}
            {/* Row 2: Red Chilies & Tomatoes */}
            {[95, 230, 365, 505, 640].map((px, idx) => (
              <g key={idx} transform={`translate(${px}, 155)`}>
                <line x1="0" y1="20" x2="0" y2="-48" stroke="#78350F" strokeWidth="5" />
                <circle cx="-14" cy="-20" r="24" fill="#16A34A" />
                <circle cx="14" cy="-26" r="22" fill="#15803D" />
                <circle cx="-10" cy="-14" r="8" fill="#DC2626" />
                <circle cx="12" cy="-22" r="8" fill="#EF4444" />
              </g>
            ))}
          </g>

          {/* Blue Tarpaulin Catfish Pond (Kolam Terpal Lele - Right) */}
          <g transform="translate(1330, 725)">
            <rect x="0" y="0" width="490" height="215" rx="18" fill="#1D4ED8" stroke="#0F172A" strokeWidth="7" />
            <rect x="18" y="18" width="454" height="179" rx="12" fill="#0284C7" />
            <ellipse
              cx="240"
              cy="108"
              rx={28 + ripple * 68}
              ry={10 + ripple * 24}
              fill="none"
              stroke="#E0F2FE"
              strokeWidth="4"
              opacity={1 - ripple}
            />
            <text x="245" y="206" fill="#E0F2FE" fontSize="16" fontWeight="900" textAnchor="middle">
              KOLAM TERPAL LELE
            </text>
          </g>
        </g>
      );
    }

    return (
      <g opacity="0.65">
        <ellipse cx="90" cy="990" rx="170" ry="95" fill="#14532D" />
        <ellipse cx="1840" cy="990" rx="170" ry="95" fill="#14532D" />
      </g>
    );
  }

  // ---------------- SCENE 5: SILENT LIBRARY (RESCUING KNOWLEDGE) ----------------
  if (type === 'p2_silent_library') {
    const dropFall = (frame % 30) / 30;
    if (layer === 'far') {
      return (
        <g>
          <defs>
            <linearGradient id="p2LibWall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1E293B" />
              <stop offset="100%" stopColor="#0F172A" />
            </linearGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#p2LibWall)" />
          {/* Tall Arched Library Windows + Diagonal Sunbeams */}
          {[320, 1280].map((wx, i) => (
            <g key={i} transform={`translate(${wx}, 90)`}>
              <path d="M 0 120 Q 0 0 140 0 Q 280 0 280 120 L 280 490 L 0 490 Z" fill="#BAE6FD" opacity="0.68" stroke="#451A03" strokeWidth="10" />
              <line x1="140" y1="0" x2="140" y2="490" stroke="#451A03" strokeWidth="8" />
              <line x1="0" y1="260" x2="280" y2="260" stroke="#451A03" strokeWidth="8" />
              <polygon points="0,490 280,490 620,890 -180,890" fill="#FEF08A" opacity="0.11" />
            </g>
          ))}
          {/* Leaking Ceiling Plaster Crack */}
          <path d="M 880 0 L 920 65 L 895 110" stroke="#020617" strokeWidth="8" fill="none" />
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g>
          <rect x="0" y="750" width="1920" height="350" fill="#451A03" />
          <rect x="0" y="750" width="1920" height="18" fill="#78350F" />

          {/* Towering Library Bookshelves (Left & Right) */}
          {[
            { x: 90, label: 'MEDIS · ANATOMI' },
            { x: 1320, label: 'BOTANI · TEKNIK' },
          ].map((shelf, sIdx) => (
            <g key={sIdx} transform={`translate(${shelf.x}, 180)`}>
              <rect x="0" y="0" width="490" height="575" rx="8" fill="#78350F" stroke="#451A03" strokeWidth="8" />
              <rect x="115" y="-36" width="260" height="38" rx="6" fill="#FACC15" stroke="#78350F" strokeWidth="4" />
              <text x="245" y="-10" fill="#0F172A" fontSize="20" fontWeight="900" textAnchor="middle">
                {shelf.label}
              </text>
              {[110, 225, 340, 455].map((sy, rIdx) => (
                <React.Fragment key={rIdx}>
                  <rect x="16" y={sy} width="458" height="14" fill="#451A03" />
                  {Array.from({ length: 11 }).map((_, bIdx) => {
                    const colors = ['#DC2626', '#2563EB', '#15803D', '#D97706', '#7C3AED'];
                    return (
                      <rect
                        key={bIdx}
                        x={24 + bIdx * 40}
                        y={sy - (56 + ((bIdx * 13 + rIdx * 7) % 24))}
                        width="34"
                        height={56 + ((bIdx * 13 + rIdx * 7) % 24)}
                        rx="3"
                        fill={colors[(bIdx + rIdx) % colors.length]}
                        stroke="#0F172A"
                        strokeWidth="2"
                      />
                    );
                  })}
                </React.Fragment>
              ))}
            </g>
          ))}

          {/* Ceiling Water Leak Dropping into Puddle on Library Floor */}
          <circle cx="900" cy={140 + dropFall * 655} r="7" fill="#38BDF8" opacity="0.88" />
          <ellipse cx="900" cy="805" rx="86" ry="18" fill="#0284C7" opacity="0.55" />
          <ellipse
            cx="900"
            cy="805"
            rx={18 + dropFall * 54}
            ry={5 + dropFall * 13}
            fill="none"
            stroke="#BAE6FD"
            strokeWidth="3"
            opacity={1 - dropFall}
          />
        </g>
      );
    }

    return (
      <g opacity="0.72">
        <rect x="-10" y="0" width="90" height="1080" fill="#020617" />
        <rect x="1840" y="0" width="90" height="1080" fill="#020617" />
      </g>
    );
  }

  // ---------------- SCENE 6: CRACKING SKYSCRAPERS & OVERGROWN CITY ----------------
  if (type === 'p2_cracking_skyscrapers') {
    const crackGrow = Math.min(1, frame / 50);

    if (layer === 'far') {
      return (
        <g>
          <defs>
            <linearGradient id="p2CitySky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0EA5E9" />
              <stop offset="68%" stopColor="#BAE6FD" />
              <stop offset="100%" stopColor="#F1F5F9" />
            </linearGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#p2CitySky)" />

          {/* Background Glass Skyscrapers with Overgrown Vines */}
          <rect x="120" y="210" width="230" height="580" fill="#334155" />
          <rect x="410" y="130" width="250" height="660" fill="#475569" />
          <rect x="1310" y="180" width="250" height="610" fill="#334155" />
          <rect x="1600" y="250" width="240" height="540" fill="#1E293B" />

          {/* Central Glass Tower Cracking & Dropping Glass Panels */}
          <g transform="translate(760, 45)">
            <rect x="0" y="0" width="420" height="760" rx="6" fill="#0284C7" stroke="#1E293B" strokeWidth="8" />
            {/* Reflective Glass Grid */}
            {[105, 210, 315].map((gx) => (
              <line key={gx} x1={gx} y1="0" x2={gx} y2="760" stroke="#7DD3FC" strokeWidth="3" opacity="0.45" />
            ))}
            {[120, 240, 360, 480, 600].map((gy) => (
              <line key={gy} x1="0" y1={gy} x2="420" y2={gy} stroke="#7DD3FC" strokeWidth="3" opacity="0.45" />
            ))}
            {/* Jagged Spreading Crack Lines */}
            <path
              d={`M 160 180 L 210 ${180 + 75 * crackGrow} L 175 ${180 + 160 * crackGrow} L 245 ${180 + 250 * crackGrow} L 205 ${180 + 340 * crackGrow}`}
              stroke="#E0F2FE"
              strokeWidth="7"
              fill="none"
              strokeLinecap="round"
            />
            <path
              d={`M 210 255 L ${210 + 110 * crackGrow} 300`}
              stroke="#FFFFFF"
              strokeWidth="5"
              fill="none"
            />
          </g>
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g>
          {/* Cracked Asphalt Split by Massive Banyan (Beringin) Tree Roots */}
          <rect x="0" y="720" width="1920" height="380" fill="#334155" />
          <path d="M 0 885 L 720 870 L 980 925 L 1460 880 L 1920 905" stroke="#0F172A" strokeWidth="14" fill="none" />
          {/* Spreading Wild Grass & Banyan Roots Splitting Asphalt */}
          <path d="M 1280 730 Q 1120 820 940 935 Q 1140 875 1360 845 Q 1490 920 1650 960 L 1780 730 Z" fill="#78350F" />
          {[180, 560, 1020, 1340, 1680].map((wx, i) => (
            <polygon key={i} points={`${wx},760 ${wx + 18},700 ${wx + 36},760 ${wx + 52},706 ${wx + 70},760`} fill="#15803D" />
          ))}

          {/* Overgrown Banyan Canopy on Right */}
          <g transform="translate(1540, 320)">
            <rect x="-45" y="120" width="90" height="340" fill="#5C2D0C" />
            <circle cx="0" cy="40" r="195" fill="#14532D" />
            <circle cx="-120" cy="80" r="145" fill="#15803D" />
            <circle cx="110" cy="70" r="140" fill="#166534" />
            {/* Hanging Aerial Banyan Roots */}
            {[-95, -45, 30, 85].map((rx, idx) => (
              <path
                key={idx}
                d={`M ${rx} 145 Q ${rx + Math.sin(frame * 0.08 + idx) * 8} 290 ${rx + 4} 420`}
                stroke="#78350F"
                strokeWidth="7"
                fill="none"
              />
            ))}
          </g>

          {/* Weathered Bus Stop Shelter (Halte) on Left Where MC Takes Cover in Beat 2 */}
          <g transform="translate(160, 380)">
            <rect x="0" y="0" width="460" height="32" rx="8" fill="#1E293B" stroke="#64748B" strokeWidth="5" />
            <rect x="24" y="32" width="20" height="340" fill="#475569" />
            <rect x="412" y="32" width="20" height="340" fill="#475569" />
            <rect x="110" y="290" width="260" height="22" rx="4" fill="#B45309" />
            <text x="230" y="24" fill="#FACC15" fontSize="18" fontWeight="900" textAnchor="middle">
              HALTE SUDIRMAN
            </text>
          </g>
        </g>
      );
    }

    return (
      <g opacity="0.72">
        <ellipse cx="1820" cy="120" rx="220" ry="120" fill="#052E16" />
        <ellipse cx="90" cy="980" rx="180" ry="95" fill="#14532D" />
      </g>
    );
  }

  return null;
};
