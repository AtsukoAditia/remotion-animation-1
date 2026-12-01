import React from 'react';
import { SceneBgProps } from './Act1CityScenes';

export const renderAct3Scene = (type: string, props: SceneBgProps): React.ReactNode | null => {
  const { layer, frame, beatIdx, beatProgress } = props;

  // ---------------- SCENE 11: SUBURBAN FORTRESS (EVAKUASI PINGGIRAN) ----------------
  if (type === 'suburban_fortress') {
    const cloudDrift = (frame * 0.4) % 2200;
    const ripple = Math.sin(frame * 0.14) * 14;

    if (layer === 'far') {
      return (
        <g>
          <defs>
            <linearGradient id="suburbDay" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0EA5E9" />
              <stop offset="65%" stopColor="#BAE6FD" />
              <stop offset="100%" stopColor="#ECFCCB" />
            </linearGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#suburbDay)" />
          <g transform={`translate(${cloudDrift - 250}, 130)`} opacity="0.85">
            <ellipse cx="0" cy="0" rx="140" ry="38" fill="#FFFFFF" />
            <ellipse cx="75" cy="-16" rx="95" ry="32" fill="#FFFFFF" />
          </g>
          <g transform={`translate(${((cloudDrift + 1000) % 2200) - 250}, 200)`} opacity="0.7">
            <ellipse cx="0" cy="0" rx="165" ry="42" fill="#FFFFFF" />
          </g>
          <path d="M 0 680 Q 480 540 960 660 Q 1440 760 1920 620 L 1920 1080 L 0 1080 Z" fill="#15803D" />
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g>
          <rect x="0" y="720" width="1920" height="380" fill="#22C55E" />

          {/* Clean Flowing River on Right */}
          <path d="M 1420 720 Q 1560 880 1390 1080 L 1790 1080 Q 1890 880 1720 720 Z" fill="#0EA5E9" />
          <line x1={1520 + ripple} y1="820" x2={1620 + ripple} y2="820" stroke="#E0F2FE" strokeWidth="6" strokeLinecap="round" opacity="0.7" />
          <line x1={1490 - ripple} y1="930" x2={1610 - ripple} y2="930" stroke="#E0F2FE" strokeWidth="6" strokeLinecap="round" opacity="0.6" />

          {/* Tall Protective Iron Perimeter Fence Behind Yard */}
          <g transform="translate(40, 470)">
            <rect x="0" y="30" width="1360" height="14" fill="#1E293B" />
            <rect x="0" y="210" width="1360" height="14" fill="#1E293B" />
            {Array.from({ length: 28 }).map((_, idx) => (
              <g key={idx} transform={`translate(${idx * 48 + 20}, 0)`}>
                <rect x="-4" y="10" width="8" height="240" fill="#334155" />
                <polygon points="-7,14 0,-4 7,14" fill="#475569" />
              </g>
            ))}
          </g>

          {/* Suburban House (Solid Walls & Red Roof) */}
          <g transform="translate(140, 360)">
            <rect x="40" y="80" width="540" height="320" rx="8" fill="#F8FAFC" stroke="#334155" strokeWidth="6" />
            <polygon points="0,88 310,-110 620,88" fill="#B91C1C" stroke="#7F1D1D" strokeWidth="6" />
            <rect x="115" y="160" width="145" height="110" rx="8" fill="#BAE6FD" stroke="#334155" strokeWidth="6" />
            <rect x="380" y="190" width="120" height="210" rx="6" fill="#78350F" />
            {/* Stacked Logistics Boxes & Clean Water Gallons on Porch */}
            <rect x="520" y="310" width="76" height="66" rx="5" fill="#D97706" stroke="#78350F" strokeWidth="4" />
            <rect x="530" y="246" width="64" height="64" rx="5" fill="#F59E0B" stroke="#78350F" strokeWidth="4" />
            <rect x="612" y="298" width="48" height="78" rx="12" fill="#38BDF8" stroke="#0284C7" strokeWidth="4" />
          </g>

          {/* Classic Indonesian Green Hand-Pump Bore Well (Pompa Dragon) */}
          <g transform="translate(1160, 560)">
            <ellipse cx="20" cy="192" rx="68" ry="16" fill="#64748B" />
            <rect x="6" y="75" width="28" height="115" fill="#15803D" stroke="#052E16" strokeWidth="4" />
            <rect x="-6" y="45" width="52" height="42" rx="10" fill="#16A34A" stroke="#052E16" strokeWidth="4" />
            {/* Spout */}
            <path d="M -6 72 L -36 86" stroke="#16A34A" strokeWidth="14" strokeLinecap="round" />
            {/* Pump Lever */}
            <line x1="20" y1="45" x2="88" y2="10" stroke="#1E293B" strokeWidth="10" strokeLinecap="round" />
            {/* Clean Water Bucket Below Spout */}
            <polygon points="-58,145 -18,145 -24,190 -52,190" fill="#0284C7" stroke="#0F172A" strokeWidth="3" />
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

  // ---------------- SCENE 12: SOLAR PANEL INSTALLATION (GOLDEN HOUR) ----------------
  if (type === 'solar_installation') {
    const powerLive = beatIdx === 1 && beatProgress >= 0.25;

    if (layer === 'far') {
      return (
        <g>
          <defs>
            <linearGradient id="goldenHour" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0284C7" />
              <stop offset="52%" stopColor="#FDE68A" />
              <stop offset="100%" stopColor="#F97316" />
            </linearGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#goldenHour)" />
          <circle cx="1580" cy="360" r="145" fill="#FEF08A" opacity="0.76" />
          <path d="M 0 680 Q 480 540 960 660 Q 1440 760 1920 620 L 1920 1080 L 0 1080 Z" fill="#15803D" />
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g>
          <rect x="0" y="720" width="1920" height="380" fill="#16A34A" />

          {/* Basecamp Side Wall + Solar Roof Array + Battery Rack */}
          <g transform="translate(180, 350)">
            <rect x="40" y="80" width="600" height="330" rx="8" fill="#F8FAFC" stroke="#334155" strokeWidth="6" />
            <polygon points="0,88 340,-120 680,88" fill="#991B1B" stroke="#7F1D1D" strokeWidth="6" />

            {/* Roof Solar Array */}
            <polygon points="150,-24 510,-24 590,62 70,62" fill="#1E3A8A" stroke="#E2E8F0" strokeWidth="5" />
            <line x1="250" y1="-24" x2="220" y2="62" stroke="#93C5FD" strokeWidth="3" />
            <line x1="350" y1="-24" x2="360" y2="62" stroke="#93C5FD" strokeWidth="3" />
            <line x1="450" y1="-24" x2="490" y2="62" stroke="#93C5FD" strokeWidth="3" />
            <line x1="115" y1="18" x2="550" y2="18" stroke="#93C5FD" strokeWidth="3" />

            {/* House Windows (Light Blazes ON when switch is flipped!) */}
            <rect
              x="110"
              y="165"
              width="160"
              height="120"
              rx="8"
              fill={powerLive ? '#FEF08A' : '#1E293B'}
              stroke="#334155"
              strokeWidth="6"
            />
            {powerLive && <circle cx="190" cy="225" r="110" fill="#FDE047" opacity="0.24" />}

            {/* Terrace Door & Porch Lamp */}
            <rect x="380" y="190" width="120" height="220" rx="6" fill="#78350F" />
            <circle cx="525" cy="180" r="18" fill={powerLive ? '#FEF08A' : '#64748B'} />
            {powerLive && <circle cx="525" cy="180" r="95" fill="#FDE047" opacity="0.32" />}

            {/* Neat Conduit Cables Running to LiFePO4 Battery Rack + Inverter */}
            <path d="M 590 62 L 660 62 L 660 220" stroke="#0F172A" strokeWidth="7" fill="none" />
            <g transform="translate(650, 210)">
              <rect x="0" y="0" width="140" height="200" rx="10" fill="#1E293B" stroke={powerLive ? '#4ADE80' : '#EF4444'} strokeWidth="5" />
              {/* Inverter Display */}
              <rect x="20" y="22" width="100" height="44" rx="5" fill="#0F172A" />
              <text
                x="70"
                y="50"
                fill={powerLive ? '#4ADE80' : '#F87171'}
                fontSize="18"
                fontWeight="900"
                textAnchor="middle"
                fontFamily="sans-serif"
              >
                {powerLive ? '220V ON' : 'STANDBY'}
              </text>
              {/* Status LED (Red -> Bright Green!) */}
              <circle cx="70" cy="96" r="14" fill={powerLive ? '#4ADE80' : '#EF4444'} />
              {powerLive && <circle cx="70" cy="96" r="32" fill="#4ADE80" opacity="0.35" />}
              {/* Stacked LiFePO4 cells */}
              <rect x="18" y="124" width="104" height="24" rx="4" fill="#334155" />
              <rect x="18" y="156" width="104" height="24" rx="4" fill="#334155" />
            </g>
          </g>
        </g>
      );
    }

    return (
      <g opacity="0.7">
        <rect x="40" y="880" width="44" height="220" rx="8" fill="#78350F" />
        <rect x="1820" y="880" width="44" height="220" rx="8" fill="#78350F" />
      </g>
    );
  }

  // ---------------- SCENE 13: COZY LIVING ROOM NIGHT (JOURNAL + SHOCK WINDOW) ----------------
  if (type === 'cozy_living_room_night') {
    const orangeWindow = beatIdx === 1 && beatProgress >= 0.65;
    const windowShake = orangeWindow ? Math.sin(frame * 2.5) * 5 : 0;
    const fridgeHum = Math.sin(frame * 1.4) * 1.2;

    if (layer === 'far') {
      return (
        <g>
          <defs>
            <linearGradient id="cozyWall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1E293B" />
              <stop offset="100%" stopColor="#334155" />
            </linearGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#cozyWall)" />

          {/* Night Window (Calm Stars -> Sudden Orange Explosion Glow & Vibrate!) */}
          <g transform={`translate(1150, 140) translate(${windowShake}, 0)`}>
            <rect
              x="0"
              y="0"
              width="480"
              height="350"
              rx="10"
              fill={orangeWindow ? '#EA580C' : '#020617'}
              stroke="#78350F"
              strokeWidth="14"
            />
            {!orangeWindow ? (
              <g fill="#F8FAFC" opacity="0.85">
                <circle cx="90" cy="80" r="3" />
                <circle cx="210" cy="55" r="4" />
                <circle cx="340" cy="110" r="3" />
                <circle cx="410" cy="70" r="3.5" />
                <circle cx="145" cy="180" r="2.5" />
              </g>
            ) : (
              <g>
                <circle cx="320" cy="240" r="140" fill="#FEF08A" opacity="0.85" />
                <polygon points="-240,350 720,350 860,940 -420,940" fill="#FB923C" opacity="0.28" />
              </g>
            )}
            <line x1="240" y1="0" x2="240" y2="350" stroke="#78350F" strokeWidth="10" />
            <line x1="0" y1="175" x2="480" y2="175" stroke="#78350F" strokeWidth="10" />
          </g>
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g>
          {/* Warm Wooden Living Room Floor */}
          <rect x="0" y="760" width="1920" height="340" fill="#78350F" />
          <rect x="0" y="760" width="1920" height="18" fill="#451A03" />

          {/* 365-Day Wall Calendar with Red Crosses */}
          <g transform="translate(240, 175)">
            <rect x="0" y="0" width="190" height="215" rx="8" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="5" />
            <rect x="0" y="0" width="190" height="46" rx="8" fill="#B91C1C" />
            <text x="95" y="31" fill="#FFFFFF" fontSize="20" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
              HARI KE-365
            </text>
            <text x="95" y="136" fill="#0F172A" fontSize="64" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
              365
            </text>
            <path d="M 35 170 L 155 170" stroke="#DC2626" strokeWidth="6" strokeLinecap="round" />
            <text x="95" y="198" fill="#16A34A" fontSize="16" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
              1 TAHUN SURVIVE ✓
            </text>
          </g>

          {/* Canned Food Storage Rack */}
          <g transform="translate(150, 440)">
            <rect x="0" y="0" width="320" height="320" rx="8" fill="#451A03" stroke="#1E293B" strokeWidth="5" />
            {[75, 165, 255].map((ry, rIdx) => (
              <React.Fragment key={rIdx}>
                <rect x="14" y={ry} width="292" height="14" fill="#92400E" />
                {[30, 82, 134, 186, 238].map((cx, cIdx) => (
                  <rect
                    key={cIdx}
                    x={cx}
                    y={ry - 46}
                    width="38"
                    height="46"
                    rx="4"
                    fill={cIdx % 2 === 0 ? '#DC2626' : '#EAB308'}
                    stroke="#1E293B"
                    strokeWidth="2"
                  />
                ))}
              </React.Fragment>
            ))}
          </g>

          {/* Humming Mini-Fridge (Corner Right) */}
          <g transform={`translate(1480, 510) translate(${fridgeHum}, 0)`}>
            <rect x="0" y="0" width="210" height="255" rx="14" fill="#E2E8F0" stroke="#64748B" strokeWidth="6" />
            <line x1="14" y1="88" x2="196" y2="88" stroke="#94A3B8" strokeWidth="4" />
            <rect x="165" y="34" width="12" height="36" rx="4" fill="#475569" />
            <rect x="165" y="112" width="12" height="60" rx="4" fill="#475569" />
            <circle cx="34" cy="24" r="6" fill="#4ADE80" />
          </g>

          {/* Wooden Living Room Desk & Warm Table Lamp (In front of MC at x: 760) */}
          <g transform="translate(530, 795)">
            <rect x="0" y="0" width="520" height="28" rx="8" fill="#B45309" stroke="#451A03" strokeWidth="5" />
            <rect x="34" y="28" width="24" height="190" fill="#78350F" />
            <rect x="462" y="28" width="24" height="190" fill="#78350F" />
            {/* Warm Table Lamp */}
            <g transform="translate(425, -138)">
              <rect x="-6" y="55" width="12" height="85" fill="#78350F" />
              <polygon points="-46,55 46,55 28,0 -28,0" fill="#FEF08A" stroke="#F59E0B" strokeWidth="4" />
              <circle cx="0" cy="30" r="150" fill="#FDE047" opacity="0.18" />
            </g>
          </g>
        </g>
      );
    }

    return (
      <g opacity="0.72">
        <rect x="-10" y="0" width="90" height="1080" fill="#0F172A" />
        <rect x="1840" y="0" width="90" height="1080" fill="#0F172A" />
      </g>
    );
  }

  // ---------------- SCENE 14: NIGHT REFINERY EXPLOSION & MORNING STALLED CAR ----------------
  if (type === 'night_explosion') {
    const isMorningBeat = beatIdx === 1;
    const pulse = 1 + Math.sin(frame * 0.24) * 0.08;
    const carRattle = isMorningBeat && beatProgress < 0.72 ? Math.sin(frame * 2.2) * 4.5 : 0;

    if (layer === 'far') {
      return (
        <g>
          <defs>
            <radialGradient id="fireSky" cx="76%" cy="56%" r="65%">
              <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.95" />
              <stop offset="28%" stopColor="#F97316" stopOpacity="0.75" />
              <stop offset="60%" stopColor="#7C2D12" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#090D16" stopOpacity="1" />
            </radialGradient>
            <linearGradient id="morningSmokeSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#334155" />
              <stop offset="60%" stopColor="#64748B" />
              <stop offset="100%" stopColor="#FDBA74" />
            </linearGradient>
          </defs>
          <rect width="1920" height="1080" fill={isMorningBeat ? 'url(#morningSmokeSky)' : '#090D16'} />
          {!isMorningBeat && <rect width="1920" height="1080" fill="url(#fireSky)" />}

          {/* Volumetric Explosion Plume (Blazing Night in Beat 1 / Lingering Dark Smoke in Beat 2) */}
          <g transform={`translate(1450, 560) scale(${pulse})`}>
            <circle cx="0" cy="-180" r="260" fill={isMorningBeat ? '#1E293B' : '#431407'} opacity="0.68" />
            <circle cx="-110" cy="-130" r="175" fill={isMorningBeat ? '#334155' : '#7C2D12'} opacity="0.62" />
            <circle cx="120" cy="-110" r="185" fill={isMorningBeat ? '#1E293B' : '#9A3412'} opacity="0.62" />
            {!isMorningBeat && (
              <>
                <circle cx="0" cy="0" r="230" fill="#EA580C" opacity="0.76" />
                <circle cx="0" cy="20" r="145" fill="#F97316" opacity="0.9" />
                <circle cx="0" cy="35" r="78" fill="#FEF08A" opacity="0.96" />
              </>
            )}
          </g>

          {/* Refinery Towers Silhouette */}
          <g fill="#0F172A">
            <rect x="1180" y="480" width="34" height="260" />
            <rect x="1250" y="540" width="80" height="200" rx="14" />
            <rect x="1580" y="450" width="40" height="290" />
            <rect x="1660" y="520" width="110" height="220" rx="18" />
          </g>
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g>
          <rect x="0" y="720" width="1920" height="380" fill={isMorningBeat ? '#1E293B' : '#111827'} />
          <line x1="0" y1="880" x2="1920" y2="880" stroke={isMorningBeat ? '#64748B' : '#78350F'} strokeWidth="8" strokeDasharray="80 55" />

          {/* Broken Smoking Evacuation Car (Left — Shakes on Crank in Beat 2!) */}
          <g transform={`translate(150, ${695 + carRattle})`}>
            <ellipse cx="150" cy="116" rx="150" ry="20" fill="rgba(0,0,0,0.55)" />
            <rect x="10" y="34" width="280" height="72" rx="16" fill="#334155" stroke={isMorningBeat ? '#94A3B8' : '#FB923C'} strokeWidth="3" strokeOpacity="0.45" />
            <path d="M 48 34 L 90 -4 L 200 -4 L 236 34 Z" fill="#475569" />
            {/* Open Car Hood */}
            <line x1="226" y1="36" x2="296" y2="-18" stroke="#64748B" strokeWidth="10" strokeLinecap="round" />
            <circle cx="68" cy="108" r="26" fill="#020617" stroke="#64748B" strokeWidth="5" />
            <circle cx="228" cy="108" r="26" fill="#020617" stroke="#64748B" strokeWidth="5" />
            {/* Thick Radiator Steam */}
            {[0, 1, 2, 3].map((s) => {
              const p = ((frame + s * 12) % 48) / 48;
              return (
                <circle
                  key={s}
                  cx={265 + Math.sin(p * 6 + s) * 18}
                  cy={10 - p * 155}
                  r={18 + p * 36}
                  fill="#E2E8F0"
                  opacity={(1 - p) * 0.48}
                />
              );
            })}
          </g>
        </g>
      );
    }

    return (
      <g opacity={isMorningBeat ? 0.25 : 0.72}>
        <circle cx="1760" cy="240" r="26" fill="#FB923C" />
        <circle cx="160" cy="960" r="20" fill="#F97316" />
      </g>
    );
  }

  return null;
};
