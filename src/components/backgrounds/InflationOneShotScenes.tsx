import React from 'react';
import { SceneBgProps } from './Act1CityScenes';

export const renderInflationOneShotScene = (
  type: string,
  props: SceneBgProps
): React.ReactNode | null => {
  const { layer, frame, beatIdx, beatProgress } = props;

  // ---------------- 1. INDO BEDROOM M-BANKING (+10M HOLOGRAM -> CRACKED RED) ----------------
  if (type === 'indo_bedroom_mbanking') {
    const curtainSway = Math.sin(frame * 0.08) * 10;
    const isCracked = beatIdx >= 1;
    const pulse = 0.8 + 0.2 * Math.sin(frame * 0.22);
    const floatY = Math.sin(frame * 0.09) * 8;

    if (layer === 'far') {
      return (
        <g>
          <defs>
            <linearGradient id="infBedWall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={isCracked ? '#1E1B4B' : '#0F766E'} />
              <stop offset="56%" stopColor={isCracked ? '#31102F' : '#115E59'} />
              <stop offset="56.5%" stopColor="#F8FAFC" />
              <stop offset="100%" stopColor="#CBD5E1" />
            </linearGradient>
            <linearGradient id="infMorningRay" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FEF9C3" stopOpacity={isCracked ? '0.18' : '0.45'} />
              <stop offset="100%" stopColor="#FEF08A" stopOpacity="0" />
            </linearGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#infBedWall)" />
          <rect x="0" y="605" width="1920" height="18" fill="#78350F" />

          {/* Bedroom Window on Left letting morning sunbeams in */}
          <g transform="translate(110, 120)">
            <rect x="0" y="0" width="420" height="370" rx="14" fill="#38BDF8" stroke="#1E293B" strokeWidth="14" />
            <circle cx="110" cy="88" r="36" fill="#FEF08A" opacity="0.92" />
            <polygon points="10,362 125,245 245,362" fill="#9A3412" opacity="0.82" />
            <polygon points="195,362 315,225 412,362" fill="#78350F" opacity="0.82" />
            <line x1="210" y1="0" x2="210" y2="370" stroke="#1E293B" strokeWidth="10" />
            <line x1="0" y1="185" x2="420" y2="185" stroke="#1E293B" strokeWidth="10" />
            <path
              d={`M -16 -14 L 105 -14 Q ${92 + curtainSway} 185 ${118 + curtainSway * 1.2} 384 L -16 384 Z`}
              fill="#FFFFFF"
              opacity="0.72"
            />
            <path
              d={`M 315 -14 L 436 -14 L 436 384 L ${302 + curtainSway * 1.2} 384 Q ${326 + curtainSway} 185 315 -14 Z`}
              fill="#FFFFFF"
              opacity="0.72"
            />
          </g>
          <polygon points="110,120 530,120 1220,980 420,980" fill="url(#infMorningRay)" />
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g>
          {/* Warm Oak Laminate Floor + Rug */}
          <rect x="0" y="760" width="1920" height="340" fill="#B45309" />
          <rect x="0" y="760" width="1920" height="22" fill="#78350F" />
          {[220, 560, 900, 1240, 1580].map((lx, idx) => (
            <line key={idx} x1={lx} y1="782" x2={lx - 90} y2="1080" stroke="#92400E" strokeWidth="3" opacity="0.42" />
          ))}
          <ellipse cx="640" cy="865" rx="340" ry="48" fill="#FEF3C7" stroke="#D97706" strokeWidth="6" />

          {/* Platform Bed (Left) */}
          <g transform="translate(150, 625)">
            <rect x="0" y="-55" width="38" height="235" rx="10" fill="#1E293B" stroke="#0F172A" strokeWidth="4" />
            <rect x="30" y="65" width="440" height="78" rx="14" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="4" />
            <path d="M 145 68 Q 290 50 462 74 L 462 140 L 145 140 Z" fill="#0F766E" />
            <ellipse cx="96" cy="52" rx="60" ry="24" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="4" />
            <rect x="24" y="130" width="450" height="40" rx="8" fill="#451A03" />
          </g>

          {/* Giant M-Banking Hologram UI Projection (Right beside Adit!) */}
          <g transform={`translate(1110, ${235 + floatY})`}>
            {/* Holographic Projection Beam & Aura */}
            <polygon
              points="-180,320 40,0 590,0 590,340 -180,350"
              fill={isCracked ? 'rgba(239,68,68,0.10)' : 'rgba(250,204,21,0.12)'}
            />
            <rect
              x="-14"
              y="-14"
              width="628"
              height="348"
              rx="30"
              fill="none"
              stroke={isCracked ? '#EF4444' : '#FACC15'}
              strokeWidth="5"
              opacity={0.45 * pulse}
            />
            <rect
              x="0"
              y="0"
              width="600"
              height="320"
              rx="22"
              fill={isCracked ? 'rgba(69, 10, 10, 0.92)' : 'rgba(15, 23, 42, 0.90)'}
              stroke={isCracked ? '#F87171' : '#FACC15'}
              strokeWidth="6"
            />
            {/* Top Notification Bar */}
            <rect
              x="24"
              y="22"
              width="552"
              height="52"
              rx="12"
              fill={isCracked ? '#991B1B' : '#065F46'}
            />
            <circle cx="50" cy="48" r="13" fill={isCracked ? '#FCA5A5' : '#FACC15'} />
            <text x="76" y="54" fill="#FFFFFF" fontSize="18.5" fontWeight="900" fontFamily="sans-serif">
              {isCracked ? 'PERINGATAN M-BANKING · HIPERINFLASI!' : 'NOTIFIKASI M-BANKING · TRANSFER MASUK'}
            </text>

            {/* Giant +Rp10.000.000.000 Readout */}
            <text
              x="300"
              y="164"
              fill={isCracked ? '#FCA5A5' : '#FEF08A'}
              fontSize="50"
              fontWeight="900"
              textAnchor="middle"
              fontFamily="monospace"
            >
              +Rp10.000.000.000
            </text>
            <rect
              x="110"
              y="206"
              width="380"
              height="68"
              rx="14"
              fill={isCracked ? 'rgba(220,38,38,0.35)' : 'rgba(250,204,21,0.18)'}
              stroke={isCracked ? '#EF4444' : '#4ADE80'}
              strokeWidth="3"
            />
            <text
              x="300"
              y="250"
              fill={isCracked ? '#FFFFFF' : '#4ADE80'}
              fontSize="26"
              fontWeight="900"
              textAnchor="middle"
              fontFamily="sans-serif"
            >
              {isCracked ? 'NILAI RIIL: ANJLOK 99,9%!' : 'SALDO TERVERIFIKASI ✓'}
            </text>

            {/* Dramatic Red Fracture Cracks in Beat 2! */}
            {isCracked && (
              <g stroke="#EF4444" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20,18 145,108 110,165 255,235 220,315" strokeWidth="6" fill="none" />
                <polyline points="145,108 235,88 320,145" strokeWidth="4" fill="none" />
                <polyline points="560,40 420,128 470,192 345,275 385,316" strokeWidth="6" fill="none" />
                <polyline points="420,128 330,115" strokeWidth="3.5" fill="none" />
                <polyline points="255,235 345,275" strokeWidth="3.5" fill="none" />
              </g>
            )}
          </g>
        </g>
      );
    }

    return (
      <g opacity="0.62">
        <rect x="0" y="0" width="48" height="1080" fill="#0F172A" />
        <rect x="1872" y="0" width="48" height="1080" fill="#0F172A" />
      </g>
    );
  }

  // ---------------- 2. ASIA CITY RESIGN RUSH (CLOSED OFFICE + SHOWROOM + GOLD QUEUE) ----------------
  if (type === 'asia_city_resign_rush') {
    const cloudDrift = (frame * 0.55) % 2100;

    if (layer === 'far') {
      return (
        <g>
          <defs>
            <linearGradient id="infCitySky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0284C7" />
              <stop offset="65%" stopColor="#7DD3FC" />
              <stop offset="100%" stopColor="#FEF3C7" />
            </linearGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#infCitySky)" />
          <circle cx="1640" cy="175" r="76" fill="#FEF08A" />
          <g transform={`translate(${cloudDrift - 200}, 145)`} opacity="0.82">
            <ellipse cx="0" cy="0" rx="145" ry="38" fill="#FFFFFF" />
            <ellipse cx="75" cy="-16" rx="90" ry="30" fill="#FFFFFF" />
          </g>

          {/* Jakarta / Asian Urban Office Skyline */}
          <rect x="60" y="180" width="220" height="510" fill="#1E293B" />
          <rect x="300" y="130" width="250" height="560" fill="#334155" />
          <rect x="570" y="210" width="240" height="480" fill="#475569" />
          <rect x="1390" y="160" width="240" height="530" fill="#1E293B" />
          <rect x="1650" y="220" width="210" height="470" fill="#334155" />

          {/* Luxury Car Showroom (Left) */}
          <g transform="translate(80, 355)">
            <rect x="0" y="0" width="440" height="335" fill="#0F172A" stroke="#FACC15" strokeWidth="6" />
            <rect x="24" y="80" width="392" height="220" fill="#BAE6FD" opacity="0.65" />
            {/* Sleek Red Sports Car Silhouette inside Showroom */}
            <path d="M 65 270 L 95 215 L 185 188 L 295 190 L 365 232 L 385 270 Z" fill="#DC2626" />
            <circle cx="130" cy="272" r="24" fill="#0F172A" />
            <circle cx="318" cy="272" r="24" fill="#0F172A" />
            <rect x="45" y="16" width="350" height="46" rx="8" fill="#1E293B" stroke="#FACC15" strokeWidth="3" />
            <text x="220" y="47" fill="#FACC15" fontSize="22" fontWeight="900" textAnchor="middle">
              LUXURY MOTORS · BORONG!
            </text>
          </g>

          {/* Gold Store + Silhouette Crowd Queue (Right) */}
          <g transform="translate(1320, 340)">
            <rect x="0" y="0" width="520" height="350" fill="#451A03" stroke="#FACC15" strokeWidth="7" />
            <rect x="42" y="20" width="436" height="52" rx="10" fill="#F59E0B" />
            <text x="260" y="53" fill="#111827" fontSize="20.5" fontWeight="900" textAnchor="middle">
              TOKO EMAS · ANTREAN MEMBLUDAK
            </text>
            <rect x="40" y="100" width="440" height="215" fill="#FEF3C7" opacity="0.82" />
            {/* Silhouettes of People Queuing Outside Gold Shop */}
            {[80, 150, 220, 290, 360, 430].map((qx, i) => (
              <g key={i} transform={`translate(${qx}, ${235 + (i % 2) * 8})`} opacity="0.86">
                <circle cx="0" cy="-34" r="18" fill="#0F172A" />
                <path d="M -22 -10 Q 0 -20 22 -10 L 26 95 L -26 95 Z" fill="#1E293B" />
              </g>
            ))}
          </g>
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g>
          {/* Sidewalk & City Road */}
          <rect x="0" y="680" width="1920" height="145" fill="#CBD5E1" />
          <rect x="0" y="680" width="1920" height="14" fill="#94A3B8" />
          <rect x="0" y="820" width="1920" height="260" fill="#334155" />
          <rect x="0" y="810" width="1920" height="16" fill="#64748B" />
          {[140, 440, 740, 1040, 1340, 1640].map((rx) => (
            <rect key={rx} x={rx} y="930" width="160" height="18" rx="4" fill="#FACC15" opacity="0.85" />
          ))}

          {/* Central Office Building Entrance with CLOSED — SEMUA KARYAWAN RESIGN Banner */}
          <g transform="translate(650, 215)">
            <rect x="0" y="0" width="620" height="465" fill="#1E293B" stroke="#0F172A" strokeWidth="8" />
            <rect x="42" y="75" width="536" height="390" fill="#475569" stroke="#94A3B8" strokeWidth="6" />
            <line x1="310" y1="75" x2="310" y2="465" stroke="#0F172A" strokeWidth="8" />
            {/* Office Building Nameplate */}
            <rect x="130" y="16" width="360" height="42" rx="8" fill="#0F172A" />
            <text x="310" y="45" fill="#38BDF8" fontSize="22" fontWeight="900" textAnchor="middle">
              GEDUNG PERKANTORAN
            </text>
            {/* Hanging Red CLOSED Signboard */}
            <g transform={`translate(310, 235) rotate(${Math.sin(frame * 0.09) * 3})`}>
              <line x1="-120" y1="-65" x2="0" y2="-95" stroke="#CBD5E1" strokeWidth="4" />
              <line x1="120" y1="-65" x2="0" y2="-95" stroke="#CBD5E1" strokeWidth="4" />
              <rect x="-250" y="-65" width="500" height="118" rx="16" fill="#DC2626" stroke="#FEF08A" strokeWidth="6" />
              <text x="0" y="-12" fill="#FFFFFF" fontSize="34" fontWeight="900" textAnchor="middle">
                CLOSED
              </text>
              <text x="0" y="30" fill="#FEF08A" fontSize="26" fontWeight="900" textAnchor="middle">
                SEMUA KARYAWAN RESIGN!
              </text>
            </g>
          </g>

          {/* Resignation Letters & Office Lanyards Fluttering in the Air */}
          {[
            { bx: 320, by: 260, rot: 18, type: 'paper' },
            { bx: 520, by: 190, rot: -25, type: 'lanyard' },
            { bx: 1180, by: 230, rot: 32, type: 'paper' },
            { bx: 1460, by: 180, rot: -18, type: 'lanyard' },
            { bx: 840, by: 170, rot: 14, type: 'paper' },
          ].map((item, idx) => {
            const fx = (item.bx + frame * (2.6 + idx * 0.4)) % 1920;
            const fy = item.by + Math.sin(frame * 0.08 + idx) * 28;
            return (
              <g key={idx} transform={`translate(${fx}, ${fy}) rotate(${item.rot + Math.sin(frame * 0.1 + idx) * 18})`}>
                {item.type === 'paper' ? (
                  <g>
                    <rect x="-22" y="-28" width="44" height="56" rx="4" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2.5" />
                    <line x1="-14" y1="-12" x2="14" y2="-12" stroke="#EF4444" strokeWidth="3" />
                    <line x1="-14" y1="0" x2="10" y2="0" stroke="#64748B" strokeWidth="2.5" />
                    <line x1="-14" y1="10" x2="12" y2="10" stroke="#64748B" strokeWidth="2.5" />
                  </g>
                ) : (
                  <g>
                    <path d="M -8 0 Q 0 -30 8 0" stroke="#0284C7" strokeWidth="4" fill="none" />
                    <rect x="-13" y="0" width="26" height="36" rx="4" fill="#F8FAFC" stroke="#0F172A" strokeWidth="2" />
                    <rect x="-13" y="0" width="26" height="9" fill="#EF4444" />
                  </g>
                )}
              </g>
            );
          })}
        </g>
      );
    }

    return (
      <g opacity="0.65">
        <rect x="0" y="990" width="1920" height="90" fill="#0F172A" />
        <rect x="42" y="280" width="30" height="800" fill="#1E293B" />
        <rect x="1848" y="280" width="30" height="800" fill="#1E293B" />
      </g>
    );
  }

  // ---------------- 3. MARTJAYA EMPTY NOODLE (LOOTED SHELVES + 1 NOODLE + JUMPING LED BOARD) ----------------
  if (type === 'martjaya_empty_noodle') {
    const priceStage = beatProgress < 0.28 ? 0 : beatProgress < 0.60 ? 1 : 2;
    const ledPrices = ['Rp3.500', 'Rp500.000', 'Rp5.000.000!'];
    const ledColors = ['#4ADE80', '#FACC15', '#EF4444'];
    const ledShakeX = priceStage === 2 ? Math.sin(frame * 2.2) * 4 : 0;
    const ledShakeY = priceStage === 2 ? Math.cos(frame * 2.6) * 3 : 0;

    if (layer === 'far') {
      return (
        <g>
          <defs>
            <linearGradient id="infMartWall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#E2E8F0" />
              <stop offset="100%" stopColor="#94A3B8" />
            </linearGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#infMartWall)" />
          {/* MartJaya Store Branding Band (positioned cleanly below HUD) */}
          <rect x="0" y="108" width="1920" height="32" fill="#0284C7" />
          <rect x="0" y="140" width="1920" height="20" fill="#EF4444" />
          <rect x="0" y="160" width="1920" height="18" fill="#FACC15" />
          <rect x="760" y="96" width="400" height="84" rx="14" fill="#0F172A" stroke="#FACC15" strokeWidth="4" />
          <text x="960" y="150" fill="#FACC15" fontSize="38" fontWeight="900" textAnchor="middle">
            MartJaya
          </text>
          {/* Ceiling LED Panels */}
          {[220, 780, 1340].map((lx) => (
            <rect key={lx} x={lx} y="24" width="320" height="28" rx="8" fill="#FFFFFF" stroke="#BAE6FD" strokeWidth="4" />
          ))}
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g>
          {/* Perspective Tiled Minimarket Floor */}
          <rect x="0" y="750" width="1920" height="330" fill="#CBD5E1" />
          <rect x="0" y="750" width="1920" height="16" fill="#64748B" />
          {[240, 560, 880, 1200, 1520].map((tx) => (
            <line key={tx} x1={tx} y1="766" x2={tx - 110} y2="1080" stroke="#94A3B8" strokeWidth="3" opacity="0.55" />
          ))}

          {/* Left Looted Empty Shelves + Messy Fallen Boxes */}
          <g transform="translate(110, 240)">
            <rect x="0" y="0" width="580" height="510" rx="8" fill="#1E293B" stroke="#475569" strokeWidth="8" />
            {[125, 250, 375, 495].map((sy) => (
              <g key={sy}>
                <rect x="14" y={sy} width="552" height="14" fill="#94A3B8" />
                <rect x="65" y={sy + 14} width="60" height="16" rx="2" fill="#DC2626" transform={`rotate(${(sy % 3) * 8 - 8} 95 ${sy + 22})`} />
                <rect x="280" y={sy + 14} width="64" height="16" rx="2" fill="#FACC15" />
              </g>
            ))}
            {/* Tilted Empty Cardboard Box on Shelf */}
            <rect x="110" y="205" width="90" height="45" fill="#D97706" stroke="#78350F" strokeWidth="3" transform="rotate(-14 155 227)" />
            <rect x="370" y="330" width="96" height="45" fill="#B45309" stroke="#78350F" strokeWidth="3" transform="rotate(11 418 352)" />
            {/* Empty Floor Boxes */}
            <rect x="420" y="480" width="110" height="62" rx="4" fill="#D97706" stroke="#78350F" strokeWidth="3" transform="rotate(-8 475 510)" />
          </g>

          {/* Right-Center Spotlight Shelf Holding THE LAST 1 PACKET OF INSTANT NOODLES */}
          <g transform="translate(1030, 235)">
            <rect x="0" y="0" width="690" height="515" rx="10" fill="#0F172A" stroke="#334155" strokeWidth="10" />
            {[155, 315, 475].map((sy) => (
              <rect key={sy} x="16" y={sy} width="658" height="16" fill="#94A3B8" />
            ))}
            {/* Dramatic Overhead Spotlight on the Last Noodle */}
            <polygon points="220,16 470,16 540,315 150,315" fill="rgba(250, 204, 21, 0.16)" />

            {/* 1 Lonely Instant Noodle Packet! */}
            <g transform="translate(345, 255)">
              <ellipse cx="0" cy="60" rx="58" ry="10" fill="rgba(0,0,0,0.45)" />
              <rect x="-54" y="-58" width="108" height="114" rx="10" fill="#DC2626" stroke="#FEF08A" strokeWidth="4" />
              <rect x="-46" y="-42" width="92" height="46" rx="6" fill="#FACC15" />
              <path d="M -28 -20 Q -12 -32 0 -20 Q 12 -8 28 -20" stroke="#B45309" strokeWidth="5" fill="none" strokeLinecap="round" />
              <text x="0" y="23" fill="#FFFFFF" fontSize="15" fontWeight="900" textAnchor="middle">
                MIE INSTAN
              </text>
              <text x="0" y="43" fill="#FEF08A" fontSize="10.5" fontWeight="900" textAnchor="middle">
                STOK TERAKHIR!
              </text>
            </g>

            {/* Giant LED Price Board Jumping Synchronously */}
            <g transform={`translate(${345 + ledShakeX}, ${80 + ledShakeY})`}>
              <rect
                x="-265"
                y="-56"
                width="530"
                height="112"
                rx="16"
                fill="#020617"
                stroke={ledColors[priceStage]}
                strokeWidth="6"
              />
              <text x="0" y="-20" fill="#94A3B8" fontSize="18" fontWeight="900" textAnchor="middle" fontFamily="monospace">
                HARGA LED · 1 BUNGKUS MIE
              </text>
              <text
                x="0"
                y="34"
                fill={ledColors[priceStage]}
                fontSize="48"
                fontWeight="900"
                textAnchor="middle"
                fontFamily="monospace"
              >
                {ledPrices[priceStage]}
              </text>
            </g>
          </g>
        </g>
      );
    }

    return (
      <g opacity="0.72">
        <rect x="0" y="880" width="180" height="200" rx="12" fill="#DC2626" />
        <rect x="1740" y="860" width="180" height="220" rx="12" fill="#0284C7" />
      </g>
    );
  }

  // ---------------- 4. INFLATION BLUEPRINT DARK (ROCKETING CHART + TILTED SCALE) ----------------
  if (type === 'inflation_blueprint_dark') {
    const arrowPulse = 0.78 + 0.22 * Math.sin(frame * 0.2);

    if (layer === 'far') {
      return (
        <g>
          <defs>
            <linearGradient id="infBlueBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#020617" />
              <stop offset="55%" stopColor="#0F172A" />
              <stop offset="100%" stopColor="#31102F" />
            </linearGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#infBlueBg)" />
          {Array.from({ length: 16 }).map((_, i) => (
            <line key={`v${i}`} x1={i * 128} y1="0" x2={i * 128} y2="1080" stroke="#38BDF8" strokeWidth="1.5" opacity="0.14" />
          ))}
          {Array.from({ length: 10 }).map((_, i) => (
            <line key={`h${i}`} x1="0" y1={i * 120} x2="1920" y2={i * 120} stroke="#38BDF8" strokeWidth="1.5" opacity="0.14" />
          ))}
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g>
          {/* Skyrocketing Vertical Red Arrow Graph in Studio Backdrop */}
          <g opacity={0.42 * arrowPulse}>
            <polyline
              points="180,920 520,890 880,820 1180,680 1440,380 1580,140"
              stroke="#EF4444"
              strokeWidth="18"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <polygon points="1580,95 1520,185 1625,205" fill="#EF4444" />
          </g>

          {/* Unbalanced Balance Scale (Timbangan Jomplang: Giant Money Stack vs 1 Tiny Noodle!) */}
          <g transform="translate(1140, 815)">
            {/* Scale Fulcrum Stand */}
            <polygon points="-50,175 50,175 18,35 -18,35" fill="#475569" stroke="#94A3B8" strokeWidth="4" />
            <circle cx="0" cy="35" r="14" fill="#FACC15" />
            {/* Heavily Tilted Beam: Left (Giant Money) Floats Up Worthless, Right (1 Noodle) Plunges Heavy! */}
            <g transform="rotate(17 0 35)">
              <rect x="-255" y="25" width="510" height="14" rx="7" fill="#CBD5E1" stroke="#64748B" strokeWidth="3" />
              {/* Left Pan: Huge Stack of Cash */}
              <g transform="translate(-220, 34) rotate(-17)">
                <line x1="0" y1="0" x2="-40" y2="70" stroke="#94A3B8" strokeWidth="3" />
                <line x1="0" y1="0" x2="40" y2="70" stroke="#94A3B8" strokeWidth="3" />
                <rect x="-60" y="70" width="120" height="14" rx="5" fill="#64748B" />
                {/* Giant Worthless Cash Bundle */}
                <rect x="-46" y="18" width="92" height="52" rx="5" fill="#EF4444" stroke="#7F1D1D" strokeWidth="3" />
                <rect x="-42" y="4" width="84" height="32" rx="4" fill="#FCA5A5" stroke="#991B1B" strokeWidth="2.5" />
                <text x="0" y="48" fill="#FEF08A" fontSize="16" fontWeight="900" textAnchor="middle">
                  Rp10 M
                </text>
              </g>
              {/* Right Pan: 1 Small Instant Noodle Outweighs Cash */}
              <g transform="translate(220, 34) rotate(-17)">
                <line x1="0" y1="0" x2="-36" y2="70" stroke="#94A3B8" strokeWidth="3" />
                <line x1="0" y1="0" x2="36" y2="70" stroke="#94A3B8" strokeWidth="3" />
                <rect x="-54" y="70" width="108" height="14" rx="5" fill="#FACC15" />
                <rect x="-26" y="24" width="52" height="46" rx="6" fill="#DC2626" stroke="#FEF08A" strokeWidth="3" />
                <rect x="-20" y="32" width="40" height="18" rx="3" fill="#FACC15" />
                <text x="0" y="62" fill="#FFFFFF" fontSize="11" fontWeight="900" textAnchor="middle">
                  1 MIE
                </text>
              </g>
            </g>
          </g>
        </g>
      );
    }

    return (
      <g opacity="0.35">
        <circle cx="170" cy="210" r="40" fill="#EF4444" />
        <circle cx="1770" cy="870" r="54" fill="#FACC15" />
      </g>
    );
  }

  // ---------------- 5. HISTORY SPLIT 1923 & 2008 (WEIMAR GERMANY FURNACE + ZIMBABWE 100T) ----------------
  if (type === 'history_split_1923_2008') {
    const flameFlicker = Math.sin(frame * 0.45) * 12;

    if (layer === 'far') {
      return (
        <g>
          <defs>
            <linearGradient id="histGerBg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#451A03" />
              <stop offset="100%" stopColor="#1C1917" />
            </linearGradient>
            <linearGradient id="histZimBg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#422006" />
              <stop offset="100%" stopColor="#1E293B" />
            </linearGradient>
          </defs>
          {/* Left Panel: Germany 1923 Sepia-Amber */}
          <rect x="0" y="0" width="960" height="1080" fill="url(#histGerBg)" />
          {/* Right Panel: Zimbabwe 2008 Dusty Ochre */}
          <rect x="960" y="0" width="960" height="1080" fill="url(#histZimBg)" />
          {/* Archival Split Divider */}
          <rect x="952" y="0" width="16" height="1080" fill="#FACC15" opacity="0.72" />
          {/* Archival Year Banners (Safely clear of HUD & camera pan!) */}
          <rect x="130" y="180" width="310" height="54" rx="12" fill="#78350F" stroke="#FDBA74" strokeWidth="4" />
          <text x="285" y="216" fill="#FEF3C7" fontSize="26" fontWeight="900" textAnchor="middle">
            JERMAN 1923
          </text>
          <rect x="1420" y="180" width="310" height="54" rx="12" fill="#14532D" stroke="#FACC15" strokeWidth="4" />
          <text x="1575" y="216" fill="#FEF08A" fontSize="26" fontWeight="900" textAnchor="middle">
            ZIMBABWE 2008
          </text>
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g>
          {/* Floor */}
          <rect x="0" y="760" width="1920" height="320" fill="#292524" />
          <rect x="0" y="760" width="1920" height="16" fill="#57534E" />

          {/* LEFT (JERMAN 1923): Brick Furnace Burning Cash Stacks + Wheelbarrow Full of Cash */}
          <g transform="translate(130, 325)">
            {/* Brick Hearth & Chimney */}
            <rect x="85" y="-85" width="170" height="145" fill="#7C2D12" stroke="#451A03" strokeWidth="6" />
            <rect x="20" y="50" width="300" height="385" rx="12" fill="#9A3412" stroke="#451A03" strokeWidth="8" />
            <path d="M 65 435 L 65 215 Q 170 135 275 215 L 275 435 Z" fill="#0F172A" />
            {/* Burning Banknote Stacks inside Furnace */}
            <rect x="95" y="340" width="85" height="44" rx="4" fill="#CBD5E1" stroke="#475569" strokeWidth="2.5" transform="rotate(-10 135 362)" />
            <rect x="160" y="330" width="90" height="48" rx="4" fill="#FEF3C7" stroke="#78350F" strokeWidth="2.5" transform="rotate(14 205 354)" />
            {/* Animated Roaring Orange-Yellow Flames */}
            <path
              d={`M 95 390 Q 115 ${240 + flameFlicker} 170 ${205 - flameFlicker} Q 225 ${245 - flameFlicker} 245 390 Z`}
              fill="#EA580C"
            />
            <path
              d={`M 120 390 Q 145 ${275 - flameFlicker * 0.7} 170 ${245 + flameFlicker * 0.6} Q 195 ${280 + flameFlicker * 0.5} 220 390 Z`}
              fill="#FACC15"
            />
          </g>

          {/* Wheelbarrow Silhouette Full of Banknotes */}
          <g transform="translate(500, 565)" opacity="0.9">
            {/* Mound of Cash in Barrow */}
            <ellipse cx="140" cy="40" rx="120" ry="52" fill="#D6D3D1" stroke="#57534E" strokeWidth="4" />
            <rect x="75" y="-12" width="120" height="46" rx="4" fill="#FEF3C7" stroke="#78350F" strokeWidth="2.5" transform="rotate(-8 135 11)" />
            {/* Wheelbarrow Tray & Handles */}
            <polygon points="35,45 265,45 230,135 65,135" fill="#1E293B" stroke="#0F172A" strokeWidth="5" />
            <line x1="255" y1="65" x2="340" y2="30" stroke="#0F172A" strokeWidth="14" strokeLinecap="round" />
            <line x1="90" y1="135" x2="90" y2="195" stroke="#0F172A" strokeWidth="12" strokeLinecap="round" />
            <circle cx="240" cy="165" r="36" fill="#0F172A" stroke="#64748B" strokeWidth="7" />
          </g>

          {/* RIGHT (ZIMBABWE 2008): Giant 100 Trillion Dollar Note vs 3 Eggs */}
          <g transform="translate(1075, 325)">
            {/* Giant Zimbabwe 100 Trillion Dollar Banknote */}
            <g transform="rotate(-5)">
              <rect x="0" y="0" width="390" height="196" rx="12" fill="#DCFCE7" stroke="#15803D" strokeWidth="8" />
              <rect x="14" y="14" width="362" height="168" rx="8" fill="none" stroke="#166534" strokeWidth="3" strokeDasharray="8 6" />
              <text x="195" y="48" fill="#14532D" fontSize="17" fontWeight="900" textAnchor="middle">
                RESERVE BANK OF ZIMBABWE
              </text>
              <text x="195" y="114" fill="#15803D" fontSize="42" fontWeight="900" textAnchor="middle" fontFamily="monospace">
                100 TRILLION
              </text>
              <text x="195" y="158" fill="#166534" fontSize="23" fontWeight="900" textAnchor="middle">
                DOLLARS
              </text>
            </g>

            {/* Equals Badge & 3 Eggs */}
            <circle cx="436" cy="108" r="28" fill="#FACC15" stroke="#78350F" strokeWidth="4" />
            <text x="436" y="119" fill="#111827" fontSize="30" fontWeight="900" textAnchor="middle">
              =
            </text>

            {/* Woven Tray with 3 Eggs */}
            <g transform="translate(555, 138)">
              <ellipse cx="0" cy="48" rx="88" ry="22" fill="#92400E" stroke="#451A03" strokeWidth="5" />
              <ellipse cx="-34" cy="18" rx="25" ry="35" fill="#FEF3C7" stroke="#D97706" strokeWidth="3.5" />
              <ellipse cx="34" cy="18" rx="25" ry="35" fill="#FDE68A" stroke="#D97706" strokeWidth="3.5" />
              <ellipse cx="0" cy="6" rx="26" ry="37" fill="#FFFBEB" stroke="#D97706" strokeWidth="3.5" />
              <rect x="-78" y="68" width="156" height="34" rx="10" fill="#0F172A" stroke="#FACC15" strokeWidth="3" />
              <text x="0" y="92" fill="#FACC15" fontSize="19" fontWeight="900" textAnchor="middle">
                3 BUTIR TELUR
              </text>
            </g>
          </g>
        </g>
      );
    }

    return (
      <g opacity="0.55">
        <rect x="0" y="0" width="44" height="1080" fill="#1C1917" />
        <rect x="1876" y="0" width="44" height="1080" fill="#1C1917" />
      </g>
    );
  }

  // ---------------- 6. BANK VAULT SAVER CRY (ATM + -99.9% CRASH SCREEN + GOLD/LAND/RICE RIGHT) ----------------
  if (type === 'bank_vault_saver_cry') {
    const goldGlow = 0.72 + 0.28 * Math.sin(frame * 0.14);

    if (layer === 'far') {
      return (
        <g>
          <defs>
            <linearGradient id="infVaultBg" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#0F172A" />
              <stop offset="55%" stopColor="#1E293B" />
              <stop offset="100%" stopColor="#292524" />
            </linearGradient>
            <radialGradient id="infGoldPedestalGlow" cx="78%" cy="55%" r="36%">
              <stop offset="0%" stopColor="#FACC15" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#FACC15" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#infVaultBg)" />
          <rect width="1920" height="1080" fill="url(#infGoldPedestalGlow)" />
          {/* Steel Vault Door Silhouette Left-Center */}
          <circle cx="340" cy="410" r="240" fill="#020617" stroke="#334155" strokeWidth="18" opacity="0.65" />
          <circle cx="340" cy="410" r="175" fill="none" stroke="#475569" strokeWidth="8" strokeDasharray="24 18" opacity="0.5" />
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g>
          {/* Marble Bank Floor */}
          <rect x="0" y="760" width="1920" height="320" fill="#334155" />
          <rect x="0" y="760" width="1920" height="18" fill="#64748B" />

          {/* Bank ATM Terminal (Left) */}
          <g transform="translate(130, 310)">
            <rect x="0" y="0" width="270" height="450" rx="16" fill="#1E293B" stroke="#475569" strokeWidth="8" />
            <rect x="26" y="24" width="218" height="46" rx="8" fill="#DC2626" />
            <text x="135" y="55" fill="#FFFFFF" fontSize="22" fontWeight="900" textAnchor="middle">
              ATM BANK
            </text>
            <rect x="30" y="92" width="210" height="145" rx="8" fill="#450A0A" stroke="#EF4444" strokeWidth="4" />
            <text x="135" y="148" fill="#FCA5A5" fontSize="20" fontWeight="900" textAnchor="middle">
              DAYA BELI:
            </text>
            <text x="135" y="196" fill="#EF4444" fontSize="34" fontWeight="900" textAnchor="middle" fontFamily="monospace">
              0.1%!!
            </text>
            {/* ATM Keypad */}
            <rect x="44" y="264" width="182" height="110" rx="8" fill="#0F172A" />
          </g>

          {/* Giant Savings Book Screen Plunging -99.9% */}
          <g transform="translate(460, 175)">
            <rect x="0" y="0" width="540" height="295" rx="18" fill="#0F172A" stroke="#EF4444" strokeWidth="6" />
            <text x="28" y="44" fill="#94A3B8" fontSize="20" fontWeight="900">
              NILAI RIIL BUKU TABUNGAN
            </text>
            {/* Crash Chart */}
            <polyline points="42,95 160,98 250,115 320,248 450,255" stroke="#EF4444" strokeWidth="10" fill="none" strokeLinecap="round" />
            <rect x="300" y="74" width="210" height="68" rx="12" fill="#991B1B" />
            <text x="405" y="121" fill="#FFFFFF" fontSize="40" fontWeight="900" textAnchor="middle" fontFamily="monospace">
              -99.9%
            </text>
          </g>

          {/* RIGHT SIDE: Glowing Golden Real Assets Pedestal (Gold Bars + Land Deed + Rice Sack!) */}
          <g transform="translate(1240, 290)" opacity={goldGlow}>
            <rect x="0" y="340" width="560" height="130" rx="16" fill="#451A03" stroke="#FACC15" strokeWidth="5" />
            <rect x="20" y="360" width="520" height="90" rx="10" fill="#78350F" />

            {/* 1. Stacked Gold Bars (Emas Batangan) */}
            <g transform="translate(95, 255)">
              <ellipse cx="0" cy="40" rx="95" ry="60" fill="rgba(250,204,21,0.22)" />
              <polygon points="-70,70 -45,35 45,35 70,70" fill="#F59E0B" stroke="#FEF08A" strokeWidth="3" />
              <polygon points="-50,35 -25,0 65,0 90,35" fill="#FACC15" stroke="#FEF08A" strokeWidth="3" />
              <polygon points="-35,0 -10,-35 45,-35 65,0" fill="#FDE047" stroke="#FFFFFF" strokeWidth="3" />
              <text x="15" y="105" fill="#FEF08A" fontSize="20" fontWeight="900" textAnchor="middle">
                EMAS
              </text>
            </g>

            {/* 2. Land Certificate (Sertifikat Tanah) */}
            <g transform="translate(285, 225)">
              <ellipse cx="0" cy="40" rx="85" ry="65" fill="rgba(250,204,21,0.2)" />
              <rect x="-56" y="-50" width="112" height="138" rx="8" fill="#FEF3C7" stroke="#FACC15" strokeWidth="4" />
              <rect x="-40" y="-32" width="80" height="18" rx="4" fill="#15803D" />
              <line x1="-38" y1="6" x2="38" y2="6" stroke="#78350F" strokeWidth="4" />
              <line x1="-38" y1="24" x2="38" y2="24" stroke="#78350F" strokeWidth="4" />
              <circle cx="22" cy="58" r="18" fill="#DC2626" stroke="#FACC15" strokeWidth="3" />
              <text x="0" y="135" fill="#FEF08A" fontSize="20" fontWeight="900" textAnchor="middle">
                TANAH
              </text>
            </g>

            {/* 3. Rice Sack (Karung Beras) */}
            <g transform="translate(465, 235)">
              <ellipse cx="0" cy="40" rx="80" ry="60" fill="rgba(250,204,21,0.2)" />
              <rect x="-52" y="-36" width="104" height="122" rx="18" fill="#FEF3C7" stroke="#D97706" strokeWidth="5" />
              <path d="M -26 -36 Q 0 -58 26 -36" fill="#FDE68A" stroke="#D97706" strokeWidth="4" />
              <rect x="-36" y="6" width="72" height="40" rx="6" fill="#16A34A" />
              <text x="0" y="33" fill="#FFFFFF" fontSize="18" fontWeight="900" textAnchor="middle">
                BERAS
              </text>
              <text x="0" y="125" fill="#FEF08A" fontSize="20" fontWeight="900" textAnchor="middle">
                PANGAN
              </text>
            </g>
          </g>
        </g>
      );
    }

    return (
      <g opacity="0.65">
        <rect x="0" y="940" width="1920" height="140" fill="#0F172A" />
      </g>
    );
  }

  // ---------------- 7. ASIA STREET BARTER (TRASH CASH MOUNDS + BARTER ONLY STALL) ----------------
  if (type === 'asia_street_barter') {
    if (layer === 'far') {
      return (
        <g>
          <defs>
            <linearGradient id="infBarterSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1E293B" />
              <stop offset="60%" stopColor="#475569" />
              <stop offset="100%" stopColor="#94A3B8" />
            </linearGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#infBarterSky)" />
          {/* Shuttered Asian Market Shophouses & Closed Bank */}
          <rect x="70" y="210" width="380" height="490" fill="#334155" stroke="#1E293B" strokeWidth="6" />
          <rect x="115" y="250" width="290" height="58" rx="8" fill="#0F172A" stroke="#64748B" strokeWidth="4" />
          <text x="260" y="288" fill="#94A3B8" fontSize="24" fontWeight="900" textAnchor="middle">
            BANK SENTRAL
          </text>
          <line x1="150" y1="279" x2="370" y2="279" stroke="#EF4444" strokeWidth="4" strokeLinecap="round" />
          <rect x="490" y="250" width="340" height="450" fill="#475569" stroke="#1E293B" strokeWidth="6" />
          <rect x="860" y="275" width="320" height="425" fill="#334155" stroke="#1E293B" strokeWidth="6" />
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g>
          {/* Sidewalk & Cracked Market Road */}
          <rect x="0" y="690" width="1920" height="120" fill="#94A3B8" />
          <rect x="0" y="805" width="1920" height="275" fill="#334155" />

          {/* Mounds of Discarded Worthless Banknotes Littered Across Asphalt Like Dry Leaves */}
          {[
            { x: 140, y: 830, r: -14, c: '#FCA5A5' },
            { x: 220, y: 870, r: 24, c: '#93C5FD' },
            { x: 310, y: 840, r: 10, c: '#FCA5A5' },
            { x: 420, y: 905, r: -28, c: '#93C5FD' },
            { x: 560, y: 855, r: 35, c: '#FCA5A5' },
            { x: 740, y: 920, r: -12, c: '#93C5FD' },
            { x: 920, y: 880, r: 18, c: '#FCA5A5' },
            { x: 1040, y: 935, r: -22, c: '#93C5FD' },
            { x: 1180, y: 865, r: 28, c: '#FCA5A5' },
            { x: 1360, y: 915, r: -16, c: '#93C5FD' },
            { x: 1580, y: 885, r: 14, c: '#FCA5A5' },
            { x: 1720, y: 940, r: -30, c: '#93C5FD' },
          ].map((b, idx) => (
            <g key={idx} transform={`translate(${b.x}, ${b.y}) rotate(${b.r})`} opacity="0.88">
              <rect x="-32" y="-15" width="64" height="30" rx="3" fill={b.c} stroke="#475569" strokeWidth="2" />
              <rect x="-18" y="-22" width="60" height="28" rx="3" fill={idx % 2 === 0 ? '#93C5FD' : '#FCA5A5'} stroke="#475569" strokeWidth="2" transform="rotate(14)" />
            </g>
          ))}

          {/* Wooden Market Barter Kiosk (Right-Center) */}
          <g transform="translate(1190, 320)">
            {/* Wooden Posts & Canopy */}
            <rect x="20" y="40" width="24" height="380" fill="#78350F" />
            <rect x="496" y="40" width="24" height="380" fill="#78350F" />
            <polygon points="-20,55 560,55 595,125 -55,125" fill="#B45309" stroke="#451A03" strokeWidth="5" />
            {/* Counter Base */}
            <rect x="0" y="290" width="540" height="145" rx="8" fill="#92400E" stroke="#451A03" strokeWidth="6" />
            {/* Barter Goods on Counter (Rice Sack, Eggs, Fuel Jug) */}
            <rect x="55" y="210" width="95" height="80" rx="12" fill="#FEF3C7" stroke="#D97706" strokeWidth="4" />
            <text x="102" y="258" fill="#78350F" fontSize="18" fontWeight="900" textAnchor="middle">
              BERAS
            </text>
            <ellipse cx="265" cy="268" rx="64" ry="22" fill="#78350F" />
            <ellipse cx="248" cy="252" rx="18" ry="24" fill="#FFFBEB" stroke="#D97706" strokeWidth="2.5" />
            <ellipse cx="282" cy="252" rx="18" ry="24" fill="#FEF3C7" stroke="#D97706" strokeWidth="2.5" />
            <rect x="390" y="205" width="76" height="85" rx="10" fill="#FACC15" stroke="#B45309" strokeWidth="4" />
            <text x="428" y="255" fill="#111827" fontSize="16" fontWeight="900" textAnchor="middle">
              MINYAK
            </text>

            {/* Wooden Signboard: TIDAK TERIMA UANG · BARTER ONLY */}
            <rect x="18" y="-32" width="504" height="86" rx="12" fill="#451A03" stroke="#FACC15" strokeWidth="5" />
            <text x="270" y="6" fill="#FCA5A5" fontSize="24" fontWeight="900" textAnchor="middle">
              TIDAK TERIMA UANG
            </text>
            <text x="270" y="38" fill="#FACC15" fontSize="26" fontWeight="900" textAnchor="middle">
              · BARTER ONLY ·
            </text>
          </g>
        </g>
      );
    }

    return (
      <g opacity="0.62">
        <rect x="0" y="995" width="1920" height="85" fill="#0F172A" />
      </g>
    );
  }

  // ---------------- 8. OUTRO SULTAN STAGE (DARK STUDIO + GLOWING FLOATING NECESSITIES) ----------------
  if (type === 'outro_sultan_stage') {
    const ringSpin = (frame * 0.48) % 360;
    const bob1 = Math.sin(frame * 0.08) * 14;
    const bob2 = Math.sin(frame * 0.08 + 1.5) * 14;
    const bob3 = Math.sin(frame * 0.08 + 3.0) * 14;
    const bob4 = Math.sin(frame * 0.08 + 4.5) * 14;

    if (layer === 'far') {
      return (
        <g>
          <defs>
            <radialGradient id="infOutroBg" cx="50%" cy="42%" r="65%">
              <stop offset="0%" stopColor="#1E3A8A" />
              <stop offset="55%" stopColor="#0F172A" />
              <stop offset="100%" stopColor="#020617" />
            </radialGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#infOutroBg)" />
          <polygon points="360,0 720,0 1120,1080 680,1080" fill="#FACC15" opacity="0.07" />
          <polygon points="1220,0 1560,0 1240,1080 820,1080" fill="#38BDF8" opacity="0.07" />
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g>
          {/* Glowing Rotating Studio Ring Behind Adit */}
          <g transform="translate(960, 460)">
            <circle cx="0" cy="0" r="300" fill="rgba(250, 204, 21, 0.05)" stroke="rgba(250, 204, 21, 0.4)" strokeWidth="6" />
            <circle
              cx="0"
              cy="0"
              r="260"
              fill="none"
              stroke="rgba(56, 189, 248, 0.35)"
              strokeWidth="4"
              strokeDasharray="18 14"
              transform={`rotate(${ringSpin})`}
            />
          </g>

          {/* 4 Floating Glowing Necessity Orbs (Gold, Rice, Fuel, Land) */}
          {/* 1. Gold Bar (Top Left) */}
          <g transform={`translate(390, ${310 + bob1})`}>
            <circle cx="0" cy="0" r="76" fill="rgba(250, 204, 21, 0.14)" stroke="#FACC15" strokeWidth="3.5" />
            <polygon points="-42,22 -24,-10 30,-10 48,22" fill="#FACC15" stroke="#FEF08A" strokeWidth="2.5" />
            <polygon points="-28,-8 -14,-32 22,-32 34,-8" fill="#FDE047" stroke="#FFFFFF" strokeWidth="2" />
            <text x="0" y="54" fill="#FEF08A" fontSize="16" fontWeight="900" textAnchor="middle">
              EMAS
            </text>
          </g>

          {/* 2. Rice Sack (Bottom Left) */}
          <g transform={`translate(340, ${595 + bob2})`}>
            <circle cx="0" cy="0" r="76" fill="rgba(74, 222, 128, 0.12)" stroke="#4ADE80" strokeWidth="3.5" />
            <rect x="-32" y="-34" width="64" height="72" rx="12" fill="#FEF3C7" stroke="#D97706" strokeWidth="3" />
            <rect x="-22" y="-8" width="44" height="24" rx="4" fill="#16A34A" />
            <text x="0" y="9" fill="#FFFFFF" fontSize="11" fontWeight="900" textAnchor="middle">
              BERAS
            </text>
          </g>

          {/* 3. Fuel Jerrycan (Top Right) */}
          <g transform={`translate(1530, ${310 + bob3})`}>
            <circle cx="0" cy="0" r="76" fill="rgba(248, 113, 113, 0.14)" stroke="#F87171" strokeWidth="3.5" />
            <rect x="-28" y="-32" width="56" height="68" rx="9" fill="#DC2626" stroke="#FCA5A5" strokeWidth="3" />
            <rect x="-12" y="-42" width="20" height="12" rx="3" fill="#FACC15" />
            <text x="0" y="10" fill="#FEF08A" fontSize="12" fontWeight="900" textAnchor="middle">
              BBM
            </text>
          </g>

          {/* 4. Land Deed (Bottom Right) */}
          <g transform={`translate(1580, ${595 + bob4})`}>
            <circle cx="0" cy="0" r="76" fill="rgba(56, 189, 248, 0.14)" stroke="#38BDF8" strokeWidth="3.5" />
            <rect x="-30" y="-36" width="60" height="72" rx="6" fill="#FEF3C7" stroke="#FACC15" strokeWidth="3" />
            <line x1="-18" y1="-16" x2="18" y2="-16" stroke="#78350F" strokeWidth="3" />
            <line x1="-18" y1="-2" x2="18" y2="-2" stroke="#78350F" strokeWidth="3" />
            <circle cx="10" cy="18" r="10" fill="#DC2626" />
            <text x="0" y="54" fill="#BAE6FD" fontSize="15" fontWeight="900" textAnchor="middle">
              TANAH
            </text>
          </g>

          {/* Studio Stage Floor + Brand Text */}
          <rect x="0" y="810" width="1920" height="270" fill="#020617" opacity="0.88" />
          <line x1="0" y1="810" x2="1920" y2="810" stroke="#FACC15" strokeWidth="4" opacity="0.48" />
          <text
            x="960"
            y="895"
            fill="rgba(250, 204, 21, 0.25)"
            fontSize="44"
            fontWeight="900"
            textAnchor="middle"
            letterSpacing="8"
            fontFamily="sans-serif"
          >
            @ANDAIKANMISALNYA
          </text>
        </g>
      );
    }

    return (
      <g opacity="0.45">
        <circle cx="150" cy="180" r="56" fill="#FACC15" opacity="0.18" />
        <circle cx="1770" cy="240" r="72" fill="#38BDF8" opacity="0.18" />
      </g>
    );
  }

  return null;
};
