import React from 'react';
import { interpolate } from 'remotion';
import { GHIBLI_CEL_SHADOW, GHIBLI_INK } from '../ghibli/GhibliPrimitives';

export interface CozyLayerProps {
  layer: 'far' | 'mid' | 'fore';
  frame: number;
  fps: number;
  durationInFrames: number;
  uid: string;
  figuransNode?: React.ReactNode;
}

const SoftCloud: React.FC<{
  x: number;
  y: number;
  scale?: number;
  fill?: string;
  shade?: string;
}> = ({ x, y, scale = 1, fill = '#FFFBEB', shade = '#FED7AA' }) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    <g fill={shade} opacity="0.52" transform="translate(8, 14)">
      <circle cx="-72" cy="14" r="44" />
      <circle cx="-16" cy="4" r="60" />
      <circle cx="48" cy="10" r="50" />
      <circle cx="98" cy="20" r="36" />
    </g>
    <g fill={fill}>
      <circle cx="-72" cy="12" r="44" />
      <circle cx="-16" cy="0" r="60" />
      <circle cx="48" cy="8" r="50" />
      <circle cx="98" cy="18" r="36" />
      <ellipse cx="14" cy="34" rx="114" ry="22" />
    </g>
  </g>
);

const TiledRoofBand: React.FC<{
  points: string;
  ridgeStart: [number, number];
  ridgeEnd: [number, number];
  fill: string;
  shade: string;
}> = ({ points, ridgeStart, ridgeEnd, fill, shade }) => (
  <g>
    <polygon points={points} fill={fill} stroke={GHIBLI_INK} strokeWidth="3.5" strokeLinejoin="round" />
    <line
      x1={ridgeStart[0]}
      y1={ridgeStart[1]}
      x2={ridgeEnd[0]}
      y2={ridgeEnd[1]}
      stroke={shade}
      strokeWidth="7"
      strokeLinecap="round"
    />
  </g>
);

/**
 * S01: Hook 600 Juta Kucing Lenyap (5.5s — pure atmosphere + props)
 * Precision Indonesian residential gang: tiered clay-tiled houses, wooden louvered windows,
 * textured asphalt/curb, detailed Honda Beat/Scoopy style scooter with warm seat dent,
 * red leather brass-bell collar, and moss-rimmed curb storm drain with blinking eyes.
 */
const renderS01HookKucing = ({ layer, frame, fps, uid }: CozyLayerProps) => {
  const tSec = frame / fps;
  const bellRock = Math.sin(frame * 0.45) * Math.max(0, 1 - tSec / 1.5) * 11;
  const eyesReveal = interpolate(tSec, [3.8, 4.9], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const eyeBlink = frame % 48 > 44 ? 0.14 : 1;
  const foliageSway = Math.sin(frame * 0.055) * 3.2;

  if (layer === 'far') {
    return (
      <g>
        <linearGradient id={`${uid}_sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="48%" stopColor="#BAE6FD" />
          <stop offset="82%" stopColor="#FDE68A" />
          <stop offset="100%" stopColor="#FEF3C7" />
        </linearGradient>
        <rect width="1080" height="1920" fill={`url(#${uid}_sky)`} />
        <circle cx="845" cy="300" r="88" fill="#FEF08A" opacity="0.9" />
        <circle cx="845" cy="300" r="140" fill="#FEF9C3" opacity="0.22" />
        <SoftCloud x={((frame * 0.35 + 180) % 1320) - 160} y={245} scale={0.92} fill="#FFFFFF" shade="#FDE68A" />
        <SoftCloud x={((frame * 0.22 + 720) % 1320) - 180} y={370} scale={0.68} fill="#FFFBEB" shade="#FED7AA" />

        {/* Distant layered neighborhood rooftops & palm silhouettes */}
        <path
          d="M -20 790 L 140 690 L 310 770 L 520 675 L 720 775 L 915 685 L 1100 780 L 1100 1160 L -20 1160 Z"
          fill="#E2C7A8"
          opacity="0.72"
        />
        <ellipse cx="525" cy="705" rx="95" ry="62" fill="#84CC16" opacity="0.38" />
        {/* Warm utility wire crossing alley sky */}
        <path d="M -10 510 Q 540 575 1090 485" stroke="#475569" strokeWidth="2.5" fill="none" opacity="0.45" />
        <path d="M -10 532 Q 540 605 1090 508" stroke="#475569" strokeWidth="2" fill="none" opacity="0.38" />

        {/* Diagonal soft morning god-rays */}
        <polygon points="640,0 1050,0 710,1650 185,1650" fill="#FEF08A" opacity="0.18" />
      </g>
    );
  }

  if (layer === 'mid') {
    return (
      <g>
        {/* Left Indonesian House Facade (cream plaster + stone base plinth + genteng roof + louvered window) */}
        <g>
          <rect x="-10" y="690" width="420" height="460" fill="#FFFBEB" stroke={GHIBLI_INK} strokeWidth="3.5" />
          <rect x="-10" y="1075" width="420" height="75" fill="#D6D3D1" stroke={GHIBLI_INK} strokeWidth="3" />
          {/* Wooden porch pillar & potted plant left */}
          <rect x="355" y="705" width="24" height="445" fill="#78350F" stroke={GHIBLI_INK} strokeWidth="3" />
          {/* Louvered tropical wooden window */}
          <rect x="95" y="805" width="165" height="175" rx="6" fill="#78350F" stroke={GHIBLI_INK} strokeWidth="3.5" />
          <rect x="110" y="820" width="135" height="145" fill="#1E293B" />
          {[840, 862, 884, 906, 928, 950].map((ly) => (
            <line key={ly} x1="114" y1={ly} x2="241" y2={ly} stroke="#B45309" strokeWidth="5" />
          ))}
          {/* Meter box & concrete awning eave */}
          <rect x="295" y="835" width="38" height="52" rx="4" fill="#CBD5E1" stroke={GHIBLI_INK} strokeWidth="2.5" />
          <TiledRoofBand
            points="-30,700 185,565 445,700"
            ridgeStart={[-20, 700]}
            ridgeEnd={[435, 700]}
            fill="#DC4E1B"
            shade="#9A3412"
          />
          {/* Roof tile ribbing hints */}
          {[40, 120, 200, 280, 360].map((rx) => (
            <line key={rx} x1={185 + (rx - 200) * 0.35} y1="585" x2={rx} y2="695" stroke="#9A3412" strokeWidth="2" opacity="0.45" />
          ))}
        </g>

        {/* Right Indonesian Neighbor House (sage-mint wall + bamboo canopy + terracotta roof) */}
        <g>
          <rect x="645" y="715" width="450" height="435" fill="#D1FAE5" stroke={GHIBLI_INK} strokeWidth="3.5" />
          <rect x="645" y="1075" width="450" height="75" fill="#A8A29E" stroke={GHIBLI_INK} strokeWidth="3" />
          {/* Corrugated zinc terrace awning */}
          <polygon points="620,860 1095,860 1095,820 655,820" fill="#0284C7" stroke={GHIBLI_INK} strokeWidth="3.5" />
          {/* Frosted wooden door & vent */}
          <rect x="745" y="875" width="125" height="275" rx="4" fill="#92400E" stroke={GHIBLI_INK} strokeWidth="3.5" />
          <rect x="765" y="895" width="85" height="95" fill="#BAE6FD" stroke={GHIBLI_INK} strokeWidth="2.5" />
          <rect x="915" y="895" width="110" height="115" rx="4" fill="#FFFBEB" stroke={GHIBLI_INK} strokeWidth="3" />
          <line x1="970" y1="895" x2="970" y2="1010" stroke="#78350F" strokeWidth="4" />
          <TiledRoofBand
            points="615,725 865,595 1110,725"
            ridgeStart={[625, 725]}
            ridgeEnd={[1095, 725]}
            fill="#B45309"
            shade="#78350F"
          />
          {/* Terracotta potted ornamental plant by gate */}
          <g transform="translate(675, 1105)">
            <polygon points="-24,0 24,0 18,46 -18,46" fill="#C2410C" stroke={GHIBLI_INK} strokeWidth="2.5" />
            <ellipse cx="0" cy="-22" rx="34" ry="28" fill="#16A34A" stroke={GHIBLI_INK} strokeWidth="2.5" />
            <ellipse cx="-14" cy="-34" rx="18" ry="18" fill="#22C55E" />
          </g>
        </g>

        {/* Vanishing Mid-Alley Brick Fence & Warm Gate */}
        <rect x="410" y="965" width="235" height="185" fill="#E7E5E4" stroke={GHIBLI_INK} strokeWidth="3" />
        <rect x="465" y="995" width="125" height="155" fill="#92400E" stroke={GHIBLI_INK} strokeWidth="3" />
        {[485, 508, 531, 554, 576].map((gx) => (
          <line key={gx} x1={gx} y1="995" x2={gx} y2="1150" stroke="#451A03" strokeWidth="3" />
        ))}

        {/* Paved Alley Surface + Sidewalk Curb + Concrete Drain Grate */}
        <rect x="0" y="1148" width="1080" height="772" fill="#D6D3D1" />
        <rect x="0" y="1148" width="1080" height="22" fill="#A8A29E" stroke={GHIBLI_INK} strokeWidth="2" />
        {/* Crisp paving block joints */}
        <g stroke="#A8A29E" strokeWidth="2" opacity="0.55">
          <line x1="0" y1="1240" x2="1080" y2="1240" />
          <line x1="0" y1="1355" x2="1080" y2="1355" />
          <line x1="160" y1="1170" x2="60" y2="1920" />
          <line x1="420" y1="1170" x2="380" y2="1920" />
          <line x1="680" y1="1170" x2="720" y2="1920" />
          <line x1="930" y1="1170" x2="1030" y2="1920" />
        </g>

        {/* Warm Morning Light Patch on Ground */}
        <ellipse cx="620" cy="1290" rx="330" ry="62" fill="#FEF08A" opacity="0.22" />

        {/* Anchored Open Concrete Curb Storm Drain (Upper-Left Street Side, safe above subtitles!) */}
        <g transform="translate(170, 1270)">
          <polygon points="-135,-36 125,-36 155,62 -145,62" fill="#78716C" stroke={GHIBLI_INK} strokeWidth="3.5" />
          <polygon points="-112,-18 106,-18 128,44 -118,44" fill="#090D16" stroke="#292524" strokeWidth="3" />
          {/* Steel culvert rebar stubs + moss edge */}
          <line x1="-65" y1="-18" x2="-68" y2="44" stroke="#475569" strokeWidth="6" />
          <line x1="48" y1="-18" x2="52" y2="44" stroke="#475569" strokeWidth="6" />
          <ellipse cx="-102" cy="-24" rx="22" ry="7" fill="#4D7C0F" opacity="0.65" />
          {eyesReveal > 0.02 && (
            <g opacity={eyesReveal * eyeBlink}>
              <circle cx="-32" cy="12" r="4.5" fill="#FACC15" />
              <circle cx="-16" cy="12" r="4.5" fill="#FACC15" />
              <circle cx="14" cy="19" r="4" fill="#FB7185" />
              <circle cx="29" cy="19" r="4" fill="#FB7185" />
            </g>
          )}
        </g>

        {/* Precision-Curved Indonesian Motor Matic (Scooter) with Warm Cushion Dent */}
        <g transform="translate(650, 1072)">
          <ellipse cx="-8" cy="182" rx="225" ry="26" fill={GHIBLI_CEL_SHADOW} />
          {/* Kickstand & center shadow */}
          <line x1="-24" y1="112" x2="-52" y2="174" stroke="#334155" strokeWidth="7" strokeLinecap="round" />
          {/* Rear & Front Tires + Alloy Rims + Brake Disc */}
          {[-134, 134].map((wx, wIdx) => (
            <g key={wIdx} transform={`translate(${wx}, 128)`}>
              <circle cx="0" cy="0" r="54" fill="#1E293B" stroke="#0F172A" strokeWidth="6" />
              <circle cx="0" cy="0" r="34" fill="#E2E8F0" stroke="#475569" strokeWidth="3" />
              <circle cx="0" cy="0" r="14" fill="#64748B" />
              {[0, 72, 144, 216, 288].map((ang) => (
                <line
                  key={ang}
                  x1="0"
                  y1="0"
                  x2={Math.cos((ang * Math.PI) / 180) * 32}
                  y2={Math.sin((ang * Math.PI) / 180) * 32}
                  stroke="#64748B"
                  strokeWidth="4"
                />
              ))}
            </g>
          ))}
          {/* Exhaust Pipe & Rear Coil Spring */}
          <path d="M -185 112 L -35 128 L -28 112 L -180 96 Z" fill="#334155" stroke={GHIBLI_INK} strokeWidth="3" />
          <line x1="-96" y1="45" x2="-115" y2="118" stroke="#EF4444" strokeWidth="8" strokeLinecap="round" />
          {/* Curved Scooter Side Fairing, Floorboard, Leg Shield & Mudguard */}
          <path
            d="M 80 76 Q 138 56 178 96 L 146 105 Q 112 80 80 92 Z"
            fill="#0284C7"
            stroke={GHIBLI_INK}
            strokeWidth="3.5"
          />
          <path
            d="M -186 48 Q -180 -12 -65 -14 L -32 10 L 58 84 L 74 -72 Q 110 -88 158 -72 L 154 88 L 48 110 L -158 98 Z"
            fill="#0EA5E9"
            stroke={GHIBLI_INK}
            strokeWidth="4.5"
            strokeLinejoin="round"
          />
          <path d="M -165 55 Q -85 45 -32 82 L 48 92 L 38 106 L -150 96 Z" fill="#0369A1" opacity="0.55" />
          {/* Front Headlight Shield & License Plate */}
          <rect x="136" y="-22" width="18" height="38" rx="6" fill="#FEF08A" stroke={GHIBLI_INK} strokeWidth="3" />
          <rect x="122" y="28" width="38" height="16" rx="2" fill="#0F172A" />
          {/* Handlebar Stem, Grip & Dual Wing Mirrors */}
          <rect x="86" y="-102" width="46" height="28" rx="10" fill="#1E293B" stroke={GHIBLI_INK} strokeWidth="3.5" />
          <line x1="102" y1="-102" x2="86" y2="-142" stroke="#475569" strokeWidth="5.5" strokeLinecap="round" />
          <ellipse cx="78" cy="-148" rx="22" ry="12" fill="#E0F2FE" stroke={GHIBLI_INK} strokeWidth="3.5" />
          {/* Quilted Black Seat with Warm Cat-Curl Indentation Halo */}
          <path
            d="M -162 -16 Q -95 -28 -60 -8 Q -28 12 4 -10 Q 26 -24 58 -12 L 42 18 L -162 12 Z"
            fill="#1C1917"
            stroke={GHIBLI_INK}
            strokeWidth="3.5"
          />
          <ellipse cx="-26" cy="-12" rx="44" ry="15" fill="#F59E0B" opacity={0.36 + 0.1 * Math.sin(frame * 0.1)} />
        </g>

        {/* Fallen Leather Red Cat Collar with Engraved Brass Bell & D-Ring (Clear at y=1340!) */}
        <g transform={`translate(565, 1345) rotate(${bellRock})`}>
          <ellipse cx="0" cy="14" rx="52" ry="12" fill={GHIBLI_CEL_SHADOW} />
          <path d="M -42 -2 Q 0 -22 42 -2 Q 26 20 -26 16 Z" fill="none" stroke="#DC2626" strokeWidth="11" strokeLinecap="round" />
          <path d="M -38 -2 Q 0 -20 38 -2" fill="none" stroke="#FCA5A5" strokeWidth="2.5" strokeDasharray="5 5" opacity="0.7" />
          <circle cx="0" cy="-2" r="5" fill="#CBD5E1" stroke="#475569" strokeWidth="2" />
          <circle cx="0" cy="14" r="15" fill="#FACC15" stroke="#B45309" strokeWidth="3.5" />
          <circle cx="-5" cy="9" r="4.5" fill="#FFFBEB" />
          <circle cx="0" cy="21" r="3" fill="#78350F" />
          <line x1="0" y1="15" x2="0" y2="23" stroke="#78350F" strokeWidth="2.5" />
        </g>
      </g>
    );
  }

  return (
    <g>
      {/* Foreground hanging veranda fern framing upper corners cleanly */}
      <g transform={`translate(-14, 195) rotate(${foliageSway})`}>
        <ellipse cx="78" cy="42" rx="92" ry="30" fill="#15803D" opacity="0.78" />
        <ellipse cx="122" cy="86" rx="74" ry="24" fill="#22C55E" opacity="0.68" />
      </g>
      <g transform={`translate(1095, 215) rotate(${-foliageSway * 0.8})`}>
        <ellipse cx="-65" cy="42" rx="80" ry="26" fill="#15803D" opacity="0.68" />
      </g>
    </g>
  );
};

/**
 * S02: Minimarket & Warteg Sepi (9.0s — BACKGROUND_EXTRAS: npc_kasir + npc_woman_village)
 * Precision Indonesian strip storefront: Minimarket fascia + glass doors + promotional signage,
 * Warteg Bahari wood signboard + glass display etalase + tiled terrace + blue kibble bowl + figurans.
 */
const renderS02MinimarketWarteg = ({ layer, frame, uid, figuransNode }: CozyLayerProps) => {
  const curtainSway = Math.sin(frame * 0.08) * 16;

  if (layer === 'far') {
    return (
      <g>
        <linearGradient id={`${uid}_sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="56%" stopColor="#BAE6FD" />
          <stop offset="100%" stopColor="#FEF3C7" />
        </linearGradient>
        <rect width="1080" height="1920" fill={`url(#${uid}_sky)`} />
        <SoftCloud x={((frame * 0.25 + 140) % 1280) - 160} y={230} scale={0.95} fill="#FFFFFF" shade="#BFDBFE" />
        {/* Fluffy roadside angsana/ketapang shade tree crowns */}
        <g opacity="0.88">
          <circle cx="135" cy="540" r="145" fill="#15803D" />
          <circle cx="215" cy="590" r="115" fill="#22C55E" />
          <circle cx="950" cy="520" r="160" fill="#15803D" />
          <circle cx="875" cy="585" r="120" fill="#4ADE80" opacity="0.72" />
        </g>
        <polygon points="710,0 1080,0 760,1650 260,1650" fill="#FEF08A" opacity="0.16" />
      </g>
    );
  }

  if (layer === 'mid') {
    return (
      <g>
        {/* LEFT BUILDING: INDONESIAN MINIMARKET */}
        <g>
          <rect x="25" y="340" width="535" height="830" fill="#F8FAFC" stroke={GHIBLI_INK} strokeWidth="4" />
          {/* Tri-color convenience store fascia */}
          <rect x="25" y="340" width="535" height="106" fill="#1D4ED8" stroke={GHIBLI_INK} strokeWidth="3.5" />
          <rect x="25" y="446" width="535" height="20" fill="#EF4444" />
          <rect x="25" y="466" width="535" height="14" fill="#FACC15" />
          <text x="292" y="408" fill="#FFFFFF" fontSize="34" fontWeight="900" textAnchor="middle" fontFamily="sans-serif" letterSpacing="2">
            MINIMARKET 24J
          </text>
          {/* Corrugated Shop Awning with Cast Shadow */}
          <polygon points="15,480 568,480 548,542 35,542" fill="#2563EB" stroke={GHIBLI_INK} strokeWidth="3.5" />
          <rect x="35" y="542" width="513" height="14" fill={GHIBLI_CEL_SHADOW} />
          {/* Double Aluminum Glass Sliding Doors & Indoor Shelf Hints */}
          <rect x="115" y="575" width="355" height="595" rx="6" fill="#0F172A" stroke="#475569" strokeWidth="8" />
          <rect x="125" y="585" width="335" height="580" fill="#BAE6FD" opacity="0.82" />
          {/* Visible dimly lit snack shelves through glass */}
          <rect x="150" y="720" width="285" height="16" fill="#38BDF8" opacity="0.45" />
          <rect x="150" y="845" width="285" height="16" fill="#38BDF8" opacity="0.45" />
          <line x1="292" y1="585" x2="292" y2="1170" stroke="#334155" strokeWidth="8" />
          {/* Door open sign & sticker */}
          <rect x="200" y="685" width="76" height="40" rx="6" fill="#16A34A" stroke="#FFFFFF" strokeWidth="2.5" />
          <text x="238" y="712" fill="#FFFFFF" fontSize="18" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
            BUKA
          </text>
          <rect x="488" y="635" width="54" height="115" rx="4" fill="#FEF08A" stroke={GHIBLI_INK} strokeWidth="2.5" />
        </g>

        {/* RIGHT BUILDING: WARTEG BAHARI */}
        <g>
          <rect x="560" y="405" width="495" height="765" fill="#FEF3C7" stroke={GHIBLI_INK} strokeWidth="4" />
          <rect x="560" y="405" width="495" height="92" fill="#15803D" stroke={GHIBLI_INK} strokeWidth="3.5" />
          <text x="808" y="466" fill="#FEF08A" fontSize="38" fontWeight="900" textAnchor="middle" fontFamily="sans-serif" letterSpacing="1.5">
            WARTEG BAHARI
          </text>
          {/* Wooden Shutter Doorway + Glass Food Display Case (Etalase) */}
          <rect x="598" y="615" width="380" height="285" rx="8" fill="#E0F2FE" stroke={GHIBLI_INK} strokeWidth="4" />
          <line x1="598" y1="760" x2="978" y2="760" stroke="#334155" strokeWidth="6" />
          {/* Stainless food trays visible inside etalase */}
          {[630, 725, 820].map((tx, tIdx) => (
            <g key={tIdx}>
              <rect x={tx} y="715" width="75" height="38" rx="4" fill="#CBD5E1" stroke="#475569" strokeWidth="2" />
              <rect x={tx} y="852" width="75" height="38" rx="4" fill="#CBD5E1" stroke="#475569" strokeWidth="2" />
            </g>
          ))}
          <rect x="618" y="905" width="340" height="265" fill="#16A34A" stroke={GHIBLI_INK} strokeWidth="3.5" />
        </g>

        {/* Ceramic-Tiled Covered Veranda Terrace */}
        <rect x="0" y="1168" width="1080" height="752" fill="#E7E5E4" />
        <rect x="0" y="1168" width="1080" height="26" fill="#CBD5E1" stroke={GHIBLI_INK} strokeWidth="2" />
        <g stroke="#CBD5E1" strokeWidth="2" opacity="0.65">
          {[1230, 1300, 1380].map((ty) => (
            <line key={ty} x1="0" y1={ty} x2="1080" y2={ty} />
          ))}
          {[160, 340, 540, 740, 920].map((tx) => (
            <line key={tx} x1={tx} y1="1194" x2={tx + (tx - 540) * 0.16} y2="1920" />
          ))}
        </g>

        {/* Empty Minimarket Red Coir Doormat */}
        <g transform="translate(292, 1285)">
          <ellipse cx="0" cy="22" rx="160" ry="18" fill={GHIBLI_CEL_SHADOW} />
          <polygon points="-148,-36 148,-36 164,34 -164,34" fill="#B91C1C" stroke={GHIBLI_INK} strokeWidth="3.5" />
          <text x="0" y="8" fill="#FEF3C7" fontSize="19" fontWeight="900" textAnchor="middle" fontFamily="sans-serif" letterSpacing="1">
            SELAMAT DATANG
          </text>
        </g>

        {/* Background Extras (npc_kasir & npc_woman_village) on porch */}
        {figuransNode}

        {/* Slatted Wooden Warteg Bench (clear of right threshold figuran!) */}
        <g transform="translate(755, 1142)">
          <ellipse cx="0" cy="110" rx="125" ry="15" fill={GHIBLI_CEL_SHADOW} />
          <rect x="-112" y="0" width="224" height="20" rx="5" fill="#92400E" stroke={GHIBLI_INK} strokeWidth="3.5" />
          <rect x="-92" y="20" width="20" height="86" fill="#78350F" stroke={GHIBLI_INK} strokeWidth="3" />
          <rect x="72" y="20" width="20" height="86" fill="#78350F" stroke={GHIBLI_INK} strokeWidth="3" />
        </g>

        {/* Untouched Blue Plastic Cat Food Bowl with Heaped Dry Kibble */}
        <g transform="translate(650, 1335)">
          <ellipse cx="0" cy="24" rx="70" ry="16" fill={GHIBLI_CEL_SHADOW} />
          <path d="M -56 -10 L 56 -10 L 48 22 Q 0 32 -48 22 Z" fill="#0284C7" stroke={GHIBLI_INK} strokeWidth="3.5" />
          <ellipse cx="0" cy="-10" rx="56" ry="16" fill="#0EA5E9" stroke={GHIBLI_INK} strokeWidth="3.5" />
          <ellipse cx="0" cy="-12" rx="44" ry="11" fill="#78350F" />
          {[[-18, -14], [0, -19], [18, -13], [-8, -10], [10, -10], [-3, -15]].map(([kx, ky], idx) => (
            <circle key={idx} cx={kx} cy={ky} r="5.5" fill="#B45309" />
          ))}
        </g>
      </g>
    );
  }

  return (
    <g>
      {/* Clear swaying warteg PVC strip curtains gently drifting in breeze */}
      {[715, 825, 935].map((cx, idx) => (
        <path
          key={idx}
          d={`M ${cx} 0 L ${cx + 90} 0 Q ${cx + 90 + curtainSway} 420 ${cx + 80 + curtainSway * 1.4} 780 L ${cx + curtainSway * 1.4} 780 Z`}
          fill="rgba(224, 242, 254, 0.28)"
          stroke="rgba(255, 255, 255, 0.44)"
          strokeWidth="2"
        />
      ))}
    </g>
  );
};

/**
 * S03: Petshop Kolaps Digital (9.0s — BACKGROUND_EXTRAS: npc_dodi behind counter)
 * Precision cozy petshop interior: recessed track lights, illustrated PAKAN KUCING sacks & tins,
 * sluggish owner npc_dodi behind wood counter, swinging TUTUP PERMANEN sign, and crisp smartphone crash UI.
 */
const renderS03PetshopKolaps = ({ layer, frame, uid, figuransNode }: CozyLayerProps) => {
  const signSway = Math.sin(frame * 0.08) * 3.2;

  if (layer === 'far') {
    return (
      <g>
        <rect width="1080" height="1920" fill="#7C4A26" />
        {/* Warm recessed ceiling spotlight cones */}
        <polygon points="240,0 320,0 510,1200 60,1200" fill="#FEF08A" opacity="0.11" />
        <polygon points="740,0 820,0 1020,1200 540,1200" fill="#FEF08A" opacity="0.11" />

        {/* Dusty Wooden Retail Shelving with Illustrated Cat-Food Bags & Tins */}
        <rect x="45" y="190" width="990" height="920" rx="14" fill="#451A03" stroke={GHIBLI_INK} strokeWidth="5" />
        {[405, 655, 900].map((sy, rIdx) => (
          <g key={rIdx}>
            <rect x="65" y={sy} width="950" height="24" fill="#92400E" stroke={GHIBLI_INK} strokeWidth="2.5" />
            {[110, 295, 480, 675, 860].map((bx, idx) => {
              const bagColor = ['#EA580C', '#0284C7', '#DC2626', '#65A30D', '#D97706'][(idx + rIdx) % 5];
              return (
                <g key={idx}>
                  <path
                    d={`M ${bx} ${sy - 130} L ${bx + 106} ${sy - 130} Q ${bx + 114} ${sy - 65} ${bx + 108} ${sy} L ${bx - 2} ${sy} Q ${bx - 8} ${sy - 65} ${bx} ${sy - 130} Z`}
                    fill={bagColor}
                    opacity="0.84"
                    stroke={GHIBLI_INK}
                    strokeWidth="3"
                  />
                  {/* White bag label + minimalist paw dot */}
                  <rect x={bx + 14} y={sy - 102} width="78" height="44" rx="6" fill="#FFFBEB" opacity="0.88" />
                  <circle cx={bx + 53} cy={sy - 78} r="8" fill={bagColor} opacity="0.85" />
                </g>
              );
            })}
          </g>
        ))}
        {/* Petshop Wall Clock above shelves top right */}
        <g transform="translate(945, 145)">
          <circle cx="0" cy="0" r="38" fill="#FFFBEB" stroke={GHIBLI_INK} strokeWidth="4" />
          <line x1="0" y1="0" x2="0" y2="-22" stroke="#1E293B" strokeWidth="4" strokeLinecap="round" />
          <line x1="0" y1="0" x2="16" y2="8" stroke="#DC2626" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="0" cy="0" r="4.5" fill="#1E293B" />
        </g>

        {/* Subtle dim indoor dusk veil */}
        <rect width="1080" height="1920" fill="#1C1917" opacity="0.32" />
      </g>
    );
  }

  if (layer === 'mid') {
    return (
      <g>
        {/* Background Extra (npc_dodi Petshop Owner slouching behind wooden counter!) */}
        {figuransNode}

        {/* Checkout Wooden Counter (occludes owner lower half cleanly!) */}
        <rect x="0" y="1070" width="1080" height="850" fill="#92400E" stroke={GHIBLI_INK} strokeWidth="5" />
        <rect x="0" y="1070" width="1080" height="34" fill="#D97706" stroke={GHIBLI_INK} strokeWidth="3" />
        {/* Counter vertical wood plank lines */}
        {[180, 380, 580, 780, 960].map((wx) => (
          <line key={wx} x1={wx} y1="1104" x2={wx} y2="1920" stroke="#78350F" strokeWidth="3" opacity="0.55" />
        ))}

        {/* Swinging Enameled Shop Sign: TUTUP PERMANEN (top-center clear of owner!) */}
        <g transform={`translate(510, 565) rotate(${signSway})`}>
          <line x1="-115" y1="0" x2="0" y2="-92" stroke="#D97706" strokeWidth="5" strokeLinecap="round" />
          <line x1="115" y1="0" x2="0" y2="-92" stroke="#D97706" strokeWidth="5" strokeLinecap="round" />
          <circle cx="0" cy="-92" r="9" fill="#FACC15" stroke={GHIBLI_INK} strokeWidth="2.5" />
          <rect x="-175" y="-12" width="350" height="148" rx="18" fill="#991B1B" stroke="#FEF08A" strokeWidth="5" />
          <text x="0" y="52" fill="#FEF08A" fontSize="34" fontWeight="900" textAnchor="middle" fontFamily="sans-serif" letterSpacing="1.5">
            TUTUP
          </text>
          <text x="0" y="102" fill="#FFFFFF" fontSize="34" fontWeight="900" textAnchor="middle" fontFamily="sans-serif" letterSpacing="1.5">
            PERMANEN
          </text>
        </g>

        {/* Detailed Illuminated Smartphone on Counter: BREAKING: SEMUA KUCING HILANG (-98%) */}
        <g transform="translate(745, 985)">
          <ellipse cx="0" cy="238" rx="185" ry="24" fill={GHIBLI_CEL_SHADOW} />
          {/* Titanium phone chassis & screen bezel */}
          <rect x="-172" y="-212" width="344" height="468" rx="36" fill="#0F172A" stroke="#64748B" strokeWidth="5" />
          <rect x="-152" y="-192" width="304" height="428" rx="22" fill="#FFFBEB" />
          <rect x="-48" y="-182" width="96" height="16" rx="8" fill="#0F172A" />
          {/* Red Breaking Banner */}
          <rect x="-136" y="-154" width="272" height="52" rx="10" fill="#DC2626" />
          <text x="0" y="-120" fill="#FFFFFF" fontSize="21" fontWeight="900" textAnchor="middle" fontFamily="sans-serif" letterSpacing="1">
            BREAKING NEWS
          </text>
          <text x="0" y="-70" fill="#0F172A" fontSize="21" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
            SEMUA KUCING HILANG
          </text>
          {/* Grid-lined Market Crash Chart */}
          <rect x="-130" y="-40" width="260" height="190" rx="12" fill="#FEF2F2" stroke="#FCA5A5" strokeWidth="3" />
          {[5, 52, 100].map((gy) => (
            <line key={gy} x1="-116" y1={gy} x2="116" y2={gy} stroke="#FECACA" strokeWidth="2" strokeDasharray="4 4" />
          ))}
          <polyline
            points="-110,-10 -52,-20 5,32 54,18 110,126"
            fill="none"
            stroke="#DC2626"
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="110" cy="126" r="10" fill="#DC2626" />
          <text x="0" y="182" fill="#B91C1C" fontSize="21" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
            PASAR PETSHOP -98%
          </text>
        </g>
      </g>
    );
  }

  return (
    <g>
      {/* Frosted glass window sticker silhouette upper right */}
      <g transform="translate(885, 315)" opacity="0.28">
        <circle cx="0" cy="0" r="42" fill="#FEF3C7" />
        <polygon points="-38,-14 -26,-58 -4,-30" fill="#FEF3C7" />
        <polygon points="38,-14 26,-58 4,-30" fill="#FEF3C7" />
      </g>
    </g>
  );
};

/**
 * S04: Sejarah 10 Ribu Tahun (9.0s — pure storybook archive)
 * Panoramic Ancient Egypt golden sandstone granary relief -> modern Indonesian rice warehouse.
 */
const renderS04Sejarah10RibuTahun = ({ layer, frame, uid }: CozyLayerProps) => {
  const rayPulse = 0.72 + 0.28 * Math.sin(frame * 0.09);

  if (layer === 'far') {
    return (
      <g>
        <linearGradient id={`${uid}_blend`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#D97706" />
          <stop offset="48%" stopColor="#92400E" />
          <stop offset="100%" stopColor="#334155" />
        </linearGradient>
        <rect width="1080" height="1920" fill={`url(#${uid}_blend)`} />

        {/* Left: Sandstone Temple Pillars, Carved Granary Arches & Golden Relief Cat */}
        <g opacity="0.58" fill="#78350F">
          <path d="M 35 980 L 35 500 A 135 160 0 0 1 305 500 L 305 980 Z" />
          <rect x="20" y="455" width="300" height="36" rx="4" fill="#B45309" />
          <polygon points="285,610 420,415 555,610" fill="#B45309" opacity="0.55" />
        </g>
        {/* Subtle Gold Cat Guardian Mural Carving Left */}
        <g transform="translate(170, 745)" opacity="0.52" fill="#FDE68A">
          <ellipse cx="0" cy="36" rx="26" ry="42" />
          <circle cx="0" cy="-22" r="20" />
          <polygon points="-18,-32 -12,-54 -2,-38" />
          <polygon points="18,-32 12,-54 2,-38" />
          <path d="M 22 65 Q 58 45 48 5" stroke="#FDE68A" strokeWidth="8" fill="none" strokeLinecap="round" />
        </g>

        {/* Right: Indonesian Warehouse Steel Rafters & High Vent */}
        <g opacity="0.52" stroke="#94A3B8" strokeWidth="8">
          <line x1="600" y1="220" x2="1080" y2="380" />
          <line x1="600" y1="220" x2="1080" y2="220" strokeWidth="6" />
          <line x1="740" y1="220" x2="740" y2="960" />
          <line x1="940" y1="220" x2="940" y2="960" />
        </g>
        <polygon points="620,0 890,0 640,1520 260,1520" fill="#FEF08A" opacity={0.22 * rayPulse} />
      </g>
    );
  }

  if (layer === 'mid') {
    return (
      <g>
        <rect x="0" y="1215" width="1080" height="705" fill="#78350F" />
        <rect x="0" y="1215" width="1080" height="20" fill="#92400E" />
        {/* Slatted Wooden Pallet + Stitched Grain & Rice Sacks */}
        <g transform="translate(540, 1135)">
          <ellipse cx="0" cy="148" rx="410" ry="36" fill={GHIBLI_CEL_SHADOW} />
          <rect x="-365" y="92" width="730" height="38" rx="6" fill="#92400E" stroke={GHIBLI_INK} strokeWidth="4" />
          {[-280, -100, 100, 280].map((px) => (
            <rect key={px} x={px - 22} y="96" width="44" height="30" fill="#451A03" />
          ))}
          {[
            { x: -325, y: -18, w: 310, h: 110, fill: '#D97706' },
            { x: -5, y: -18, w: 330, h: 110, fill: '#E7E5E4' },
            { x: -245, y: -122, w: 280, h: 105, fill: '#F59E0B' },
            { x: 40, y: -122, w: 255, h: 105, fill: '#F8FAFC' },
            { x: -125, y: -222, w: 265, h: 102, fill: '#FDE68A' },
          ].map((b, i) => (
            <g key={i}>
              <rect x={b.x} y={b.y} width={b.w} height={b.h} rx="32" fill={b.fill} stroke={GHIBLI_INK} strokeWidth="4.5" />
              {/* Sack stitching line */}
              <line
                x1={b.x + 28}
                y1={b.y + 20}
                x2={b.x + b.w - 28}
                y2={b.y + 20}
                stroke={GHIBLI_INK}
                strokeWidth="2.5"
                strokeDasharray="8 6"
                opacity="0.38"
              />
            </g>
          ))}
          {/* Historic Archive Stamp: 10.000 TAHUN */}
          <g transform="translate(8, -172) rotate(-6)">
            <rect x="-175" y="-44" width="350" height="88" rx="12" fill="rgba(185, 28, 28, 0.92)" stroke="#FEF08A" strokeWidth="4" />
            <text x="0" y="13" fill="#FFFBEB" fontSize="34" fontWeight="900" textAnchor="middle" fontFamily="sans-serif" letterSpacing="2">
              10.000 TAHUN
            </text>
          </g>
        </g>
      </g>
    );
  }

  return (
    <g>
      {[120, 960].map((sx, idx) => (
        <path
          key={idx}
          d={`M ${sx} 1920 Q ${sx + (idx === 0 ? 42 : -42)} 1650 ${sx + (idx === 0 ? 78 : -78)} 1500`}
          stroke="#F59E0B"
          strokeWidth="10"
          fill="none"
          strokeLinecap="round"
        />
      ))}
    </g>
  );
};

/**
 * S05: Ledakan Tikus Pasar (9.5s — BACKGROUND_EXTRAS: npc_woman_village + npc_bima in aisle)
 * Traditional Indonesian evening market aisle: sloped tarps, swaying warm tungsten bulb,
 * frightened stall vendors behind market table, gnawed onion/garlic mesh sacks & flour pawprints.
 */
const renderS05LedakanTikus = ({ layer, frame, uid, figuransNode }: CozyLayerProps) => {
  const bulbSwing = Math.sin(frame * 0.1) * 7.5;

  if (layer === 'far') {
    return (
      <g>
        <linearGradient id={`${uid}_sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1E1B4B" />
          <stop offset="56%" stopColor="#4338CA" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
        <rect width="1080" height="1920" fill={`url(#${uid}_sky)`} />
        {/* Market Blue & Orange Tarpaulin Awnings & Bamboo Support Poles */}
        <line x1="120" y1="340" x2="120" y2="1080" stroke="#78350F" strokeWidth="14" />
        <line x1="955" y1="360" x2="955" y2="1080" stroke="#78350F" strokeWidth="14" />
        <polygon points="0,120 560,340 0,460" fill="#1D4ED8" stroke={GHIBLI_INK} strokeWidth="4" />
        <polygon points="1080,140 480,360 1080,490" fill="#EA580C" stroke={GHIBLI_INK} strokeWidth="4" />
        {/* Swinging Hanging Naked Tungsten Bulb with Wire Cage */}
        <g transform={`translate(540, 260) rotate(${bulbSwing})`}>
          <line x1="0" y1="0" x2="0" y2="115" stroke="#0F172A" strokeWidth="5" />
          <path d="M -20 112 L 20 112 L 14 96 L -14 96 Z" fill="#334155" />
          <circle cx="0" cy="130" r="24" fill="#FEF08A" />
          <circle cx="0" cy="130" r="150" fill="#F59E0B" opacity="0.22" />
        </g>
      </g>
    );
  }

  if (layer === 'mid') {
    return (
      <g>
        {/* Damp Market Aisle Floor & Rear Wood Stall Backdrop */}
        <rect x="0" y="1005" width="1080" height="915" fill="#44403C" />
        <rect x="0" y="1005" width="1080" height="18" fill="#57534E" />
        {/* Side wooden market stalls framing rear aisle */}
        <rect x="20" y="790" width="180" height="215" fill="#78350F" opacity="0.48" stroke={GHIBLI_INK} strokeWidth="3" />
        <rect x="880" y="790" width="180" height="215" fill="#78350F" opacity="0.48" stroke={GHIBLI_INK} strokeWidth="3" />

        {/* Vendors Reacting in Shock on Clear Open Left/Right Aisle Floor */}
        {figuransNode}

        {/* Foreground Compact Wooden Market Stall Table (x: 245..835, lower at y=1150) */}
        <g transform="translate(540, 1150)">
          <ellipse cx="0" cy="295" rx="310" ry="26" fill="rgba(0,0,0,0.30)" />
          <rect x="-295" y="0" width="590" height="34" rx="8" fill="#78350F" stroke={GHIBLI_INK} strokeWidth="4.5" />
          <rect x="-250" y="34" width="32" height="255" fill="#451A03" stroke={GHIBLI_INK} strokeWidth="3" />
          <rect x="218" y="34" width="32" height="255" fill="#451A03" stroke={GHIBLI_INK} strokeWidth="3" />
          {/* Detailed Tied & Torn Onion/Shallot Woven Mesh Sacks */}
          <g transform="translate(-145, 0)">
            <path d="M -98 -125 L 72 -125 Q 84 -62 82 -2 L -102 -2 Q -108 -65 -98 -125 Z" fill="#991B1B" stroke={GHIBLI_INK} strokeWidth="4" />
            <rect x="-42" y="-140" width="56" height="16" rx="5" fill="#7F1D1D" stroke={GHIBLI_INK} strokeWidth="3" />
            <path d="M -82 -90 L 62 -35 M -82 -35 L 62 -90" stroke="#FECACA" strokeWidth="2.5" opacity="0.28" />
          </g>
          <g transform="translate(135, 0)">
            <path d="M -78 -110 L 88 -110 Q 98 -55 92 -2 L -84 -2 Q -92 -55 -78 -110 Z" fill="#EA580C" stroke={GHIBLI_INK} strokeWidth="4" />
            <rect x="-25" y="-125" width="52" height="16" rx="5" fill="#C2410C" stroke={GHIBLI_INK} strokeWidth="3" />
            <path d="M -64 -82 L 74 -30 M -64 -30 L 74 -82" stroke="#FEF08A" strokeWidth="2.5" opacity="0.28" />
          </g>
          {/* Spilled Shallots & Garlic Bulbs */}
          {[-35, -10, 18, 232, 260].map((ox, idx) => (
            <circle key={idx} cx={ox} cy={-12} r="14" fill={idx < 3 ? '#FECACA' : '#FDE68A'} stroke={GHIBLI_INK} strokeWidth="2.5" />
          ))}
        </g>

        {/* Tiny Flour Pawprints Leading Across Cement Tiles Under Table */}
        <g fill="#E7E5E4" opacity="0.5">
          {[0, 1, 2, 3, 4, 5].map((p) => (
            <ellipse key={p} cx={255 + p * 78} cy={1490 - p * 14} rx="8" ry="5" />
          ))}
        </g>
      </g>
    );
  }

  return (
    <g>
      <rect x="0" y="0" width="64" height="1920" fill="#451A03" opacity="0.88" />
    </g>
  );
};

/**
 * S06: Gudang Beras & Korsleting (9.5s — pure dramatic hazard focus)
 * Lower leaking rice sacks on slatted timber pallet -> upper hardwood rafters with bare sparking wires.
 */
const renderS06GudangKorsleting = ({ layer, frame, fps, uid }: CozyLayerProps) => {
  const tSec = frame / fps;
  const isSparking = tSec >= 7.7 && tSec <= 10.6;
  const sparkFlash = isSparking && Math.sin(frame * 1.9) > -0.1;

  if (layer === 'far') {
    return (
      <g>
        <linearGradient id={`${uid}_wall`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#78350F" />
          <stop offset="55%" stopColor="#451A03" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>
        <rect width="1080" height="1920" fill={`url(#${uid}_wall)`} />
        {/* Corrugated Metal Warehouse Roof Ridges */}
        {[80, 220, 360, 500, 640, 780, 920].map((rx) => (
          <line key={rx} x1={rx} y1="0" x2={rx} y2="680" stroke="#1E293B" strokeWidth="10" opacity="0.38" />
        ))}
        {sparkFlash && <rect width="1080" height="1920" fill="#38BDF8" opacity="0.18" />}
      </g>
    );
  }

  if (layer === 'mid') {
    return (
      <g>
        {/* Lower Stacked Spilled White Rice Sacks on Wood Pallet */}
        <g transform="translate(540, 1265)">
          <rect x="-410" y="62" width="820" height="32" rx="6" fill="#92400E" stroke={GHIBLI_INK} strokeWidth="4" />
          <rect x="-360" y="-85" width="330" height="145" rx="34" fill="#F8FAFC" stroke={GHIBLI_INK} strokeWidth="4.5" />
          <rect x="30" y="-75" width="320" height="135" rx="34" fill="#E2E8F0" stroke={GHIBLI_INK} strokeWidth="4.5" />
          <text x="-195" y="-6" fill="#B91C1C" fontSize="26" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
            BERAS SUPER
          </text>
          <path d="M -180 65 Q 0 12 180 65 L 220 142 L -220 142 Z" fill="#FFFFFF" />
        </g>

        {/* Upper Hardwood Ceiling Truss Rafters + Junction Box + Chewed Sparking Cables */}
        <g transform="translate(540, 560)">
          <rect x="-540" y="-120" width="1080" height="44" fill="#78350F" stroke={GHIBLI_INK} strokeWidth="4" />
          <rect x="-540" y="68" width="1080" height="36" fill="#92400E" stroke={GHIBLI_INK} strokeWidth="4" />
          <rect x="-320" y="-92" width="54" height="58" rx="6" fill="#475569" stroke={GHIBLI_INK} strokeWidth="3.5" />
          <path d="M -520 15 Q -120 48 520 12" stroke="#0F172A" strokeWidth="14" fill="none" />
          <path d="M -520 35 Q -80 68 520 32" stroke="#38BDF8" strokeWidth="8" fill="none" />
          <circle cx="0" cy="36" r="18" fill="#B45309" stroke="#FACC15" strokeWidth="3" />
          {sparkFlash && (
            <g>
              <circle cx="0" cy="36" r="95" fill="#38BDF8" opacity="0.52" />
              <polygon points="-24,-55 12,-10 -8,14 34,58 -28,16 -8,-8" fill="#FEF08A" />
              <polygon points="16,-45 -18,-6 12,18 -26,48 22,12 4,-12" fill="#38BDF8" opacity="0.85" />
            </g>
          )}
        </g>
      </g>
    );
  }

  return (
    <g>
      <rect x="0" y="140" width="1080" height="45" fill="#1C1917" opacity="0.65" />
    </g>
  );
};

export const renderKucingPart1 = (
  sceneId: string,
  props: CozyLayerProps
): React.ReactNode | null => {
  switch (sceneId) {
    case 's01_hook_600juta_kucing':
      return renderS01HookKucing(props);
    case 's02_minimarket_warteg_sepi':
      return renderS02MinimarketWarteg(props);
    case 's03_petshop_kolaps_digital':
      return renderS03PetshopKolaps(props);
    case 's04_sejarah_10ribu_tahun':
      return renderS04Sejarah10RibuTahun(props);
    case 's05_ledakan_tikus_pasar':
      return renderS05LedakanTikus(props);
    case 's06_gudang_beras_korsleting':
      return renderS06GudangKorsleting(props);
    default:
      return null;
  }
};
