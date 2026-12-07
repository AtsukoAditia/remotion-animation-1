import React from 'react';
import { interpolate } from 'remotion';
import { GHIBLI_CEL_SHADOW, GHIBLI_INK, GhibliCumulus } from './GhibliPrimitives';
import { GhibliWargaPerson, WargaPersonSpec } from './WargaCrowd';
import { LompatLayerProps } from './LompatJawaPart1';

/**
 * S06: Tamparan Massa Bumi (11.5s — NO_CHARACTER)
 * Cosmic deep-space scale: massive Earth (5,97 × 10²⁴ kg) weighing scale ALL the way down left,
 * microscopic dot "280 JUTA ORANG" up right with magnifying lens revealing "< 1 ATOM" shift.
 */
const renderS06TamparanMassaBumi = ({ layer, frame, fps, durationInFrames, uid }: LompatLayerProps) => {
  const pulse = 0.75 + 0.25 * Math.sin(frame * 0.14);
  const magZoom = interpolate(Math.min(1, frame / Math.max(1, durationInFrames)), [0.45, 0.78], [0.92, 1.06], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  if (layer === 'far') {
    return (
      <g>
        <linearGradient id={`${uid}_space`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#090D16" />
          <stop offset="52%" stopColor="#1E1B4B" />
          <stop offset="100%" stopColor="#312E81" />
        </linearGradient>
        <rect width="1080" height="1920" fill={`url(#${uid}_space)`} />
        {/* Twinkling painted stars */}
        {[
          [140, 290, 3], [320, 410, 2.5], [760, 260, 3.5], [920, 480, 2],
          [190, 740, 2.5], [880, 820, 3], [210, 1280, 2.5], [860, 1340, 3],
          [440, 1520, 2], [690, 1610, 2.5],
        ].map(([sx, sy, sr], idx) => (
          <circle
            key={idx}
            cx={sx}
            cy={sy}
            r={sr}
            fill="#FEF9C3"
            opacity={0.4 + 0.6 * Math.abs(Math.sin(frame * 0.08 + idx))}
          />
        ))}
        {/* Cosmic nebula glow behind Earth */}
        <circle cx="320" cy="940" r="290" fill="#38BDF8" opacity="0.14" />
      </g>
    );
  }

  if (layer === 'mid') {
    return (
      <g>
        {/* Cosmic Golden Balance Scale Pivot & Heavy Tilted Beam */}
        <g transform="translate(540, 860)">
          {/* Central Fulcrum Pillar */}
          <polygon points="-38,340 38,340 16,-45 -16,-45" fill="#B45309" stroke="#FACC15" strokeWidth="4" />
          <ellipse cx="0" cy="340" rx="135" ry="22" fill="#78350F" stroke="#FACC15" strokeWidth="4" />
          <circle cx="0" cy="-45" r="22" fill="#FACC15" stroke={GHIBLI_INK} strokeWidth="4" />

          {/* Tilted Balance Beam (heavy Earth drops left down!) */}
          <g transform="translate(0, -45) rotate(-18)">
            <rect x="-355" y="-12" width="710" height="24" rx="10" fill="#FACC15" stroke={GHIBLI_INK} strokeWidth="4" />
          </g>

          {/* Left Scale Pan (low): PLANET EARTH (5,97 x 10^24 KG) */}
          <g transform="translate(-265, 195)">
            <line x1="-70" y1="-120" x2="0" y2="-285" stroke="#FEF08A" strokeWidth="3.5" />
            <line x1="70" y1="-120" x2="0" y2="-285" stroke="#FEF08A" strokeWidth="3.5" />
            {/* Scale Dish */}
            <path d="M -145 45 L 145 45 Q 0 95 -145 45 Z" fill="#D97706" stroke="#FEF08A" strokeWidth="4" />
            {/* Painted Ghibli Planet Earth */}
            <circle cx="0" cy="-48" r="118" fill="#0284C7" stroke="#E0F2FE" strokeWidth="4.5" />
            <path d="M -68 -95 Q -12 -118 32 -68 Q 52 -24 6 8 Q -42 22 -78 -35 Z" fill="#22C55E" opacity="0.88" />
            <path d="M 38 -82 Q 86 -55 72 10 Q 42 28 32 -20 Z" fill="#4ADE80" opacity="0.82" />
            <rect x="-128" y="82" width="256" height="46" rx="10" fill="rgba(15, 23, 42, 0.9)" stroke="#38BDF8" strokeWidth="3" />
            <text x="0" y="112" fill="#FFFFFF" fontSize="22" fontWeight="900" textAnchor="middle" fontFamily="monospace">
              5,97 × 10²⁴ KG
            </text>
          </g>

          {/* Right Scale Pan (high): Microscopic Dot "280 JUTA ORANG" + Magnifying Glass */}
          <g transform="translate(275, -75)">
            <line x1="56" y1="-82" x2="-12" y2="-195" stroke="#FEF08A" strokeWidth="3" />
            <line x1="-68" y1="-82" x2="-12" y2="-195" stroke="#FEF08A" strokeWidth="3" />
            <path d="M -95 0 L 95 0 Q 0 36 -95 0 Z" fill="#D97706" stroke="#FEF08A" strokeWidth="3.5" />
            <circle cx="0" cy="-14" r="5" fill="#FACC15" opacity={pulse} />
            <text x="0" y="64" fill="#E2E8F0" fontSize="18" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
              280 JUTA ORANG
            </text>
          </g>
        </g>

        {/* Bottom Magnifying Lens Callout: "< 1 ATOM" Displacement */}
        <g transform={`translate(765, 1235) scale(${magZoom})`}>
          <line x1="78" y1="78" x2="155" y2="155" stroke="#92400E" strokeWidth="22" strokeLinecap="round" />
          <circle cx="0" cy="0" r="115" fill="rgba(224, 242, 254, 0.18)" stroke="#FEF08A" strokeWidth="8" />
          <circle cx="-6" cy="0" r="14" fill="none" stroke="#94A3B8" strokeWidth="2.5" strokeDasharray="4 4" />
          <circle cx="4" cy="0" r="10" fill="#FACC15" opacity={pulse} />
          <text x="0" y="-42" fill="#FEF08A" fontSize="21" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
            PERGESERAN:
          </text>
          <text x="0" y="66" fill="#FFFFFF" fontSize="26" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
            &lt; 1 ATOM
          </text>
        </g>
      </g>
    );
  }

  return (
    <g opacity="0.22" stroke="#93C5FD" strokeWidth="2">
      <circle cx="540" cy="960" r="460" fill="none" strokeDasharray="10 14" />
      <circle cx="540" cy="960" r="640" fill="none" strokeDasharray="14 20" />
    </g>
  );
};

/**
 * S07: Lempeng Sunda & Gelas Kopi Warteg (11.0s — NO_CHARACTER)
 * Upper geological cutaway showing Pulau Jawa locked on solid Lempeng Sunda bedrock (0 mm shift),
 * transitioning seamlessly to cozy warteg wooden table where a glass of black coffee ripples subtly!
 */
const renderS07LempengSundaWarteg = ({ layer, frame, uid }: LompatLayerProps) => {
  const rippleR = ((frame * 1.4) % 42) + 10;
  const rippleAlpha = Math.max(0, 1 - (rippleR - 10) / 42);

  if (layer === 'far') {
    return (
      <g>
        <linearGradient id={`${uid}_sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1D6FA5" />
          <stop offset="42%" stopColor="#7DD3FC" />
          <stop offset="56%" stopColor="#FEF3C7" />
          <stop offset="100%" stopColor="#78350F" />
        </linearGradient>
        <rect width="1080" height="1920" fill={`url(#${uid}_sky)`} />
        <GhibliCumulus x={((frame * 0.35 + 140) % 1280) - 140} y={245} scale={0.85} tone="day" />
      </g>
    );
  }

  if (layer === 'mid') {
    return (
      <g>
        {/* TOP HALF: GEOLOGICAL CROSS-SECTION (PULAU JAWA + LEMPENG SUNDA 0 MM) */}
        <g transform="translate(540, 620)">
          <ellipse cx="0" cy="24" rx="465" ry="128" fill="#0EA5E9" opacity="0.65" />
          {/* Deep solid Sunda Tectonic Bedrock Slab */}
          <path
            d="M -420 20 L 420 20 L 390 195 Q 0 225 -390 195 Z"
            fill="#57534E"
            stroke={GHIBLI_INK}
            strokeWidth="5"
          />
          <path d="M -395 85 L 395 85 M -385 138 L 385 138" stroke="#44403C" strokeWidth="3.5" opacity="0.55" />
          {/* Island Top Cap: Pulau Jawa anchored solidly */}
          <path
            d="M -360 20 Q -210 -65 -40 -28 Q 140 -72 345 20 Z"
            fill="#16A34A"
            stroke={GHIBLI_INK}
            strokeWidth="4.5"
          />
          <rect x="-195" y="68" width="390" height="62" rx="12" fill="rgba(15, 23, 42, 0.88)" stroke="#FEF08A" strokeWidth="3.5" />
          <text x="0" y="96" fill="#FEF08A" fontSize="22" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
            LEMPENG SUNDA
          </text>
          <text x="0" y="120" fill="#FFFFFF" fontSize="18" fontWeight="900" textAnchor="middle" fontFamily="monospace">
            PERGESERAN JAWA: 0 MM
          </text>
        </g>

        {/* BOTTOM HALF: WARM WOODEN WARTEG TABLE & FLUTED COFFEE GLASS RIPPLES */}
        <rect x="0" y="960" width="1080" height="960" fill="#92400E" stroke={GHIBLI_INK} strokeWidth="5" />
        <rect x="0" y="960" width="1080" height="30" fill="#B45309" stroke={GHIBLI_INK} strokeWidth="3" />
        {[1140, 1340, 1560].map((wy) => (
          <line key={wy} x1="0" y1={wy} x2="1080" y2={wy} stroke="#78350F" strokeWidth="4" opacity="0.45" />
        ))}

        {/* Iconic Glass of Warteg Black Coffee with Tiny Concentric Ripple */}
        <g transform="translate(540, 1210)">
          <ellipse cx="0" cy="115" rx="115" ry="24" fill={GHIBLI_CEL_SHADOW} />
          {/* Clear Fluted Glass Cup */}
          <path
            d="M -76 -95 L 76 -95 L 60 112 Q 0 128 -60 112 Z"
            fill="rgba(224, 242, 254, 0.42)"
            stroke="#FFFFFF"
            strokeWidth="5"
          />
          {/* Dark Black Coffee Body */}
          <path d="M -70 -52 L 70 -52 L 56 105 Q 0 118 -56 105 Z" fill="#29170B" />
          {/* Coffee Surface & Delicate Acoustic Ripple Ring */}
          <ellipse cx="0" cy="-52" rx="70" ry="20" fill="#451A03" stroke="#78350F" strokeWidth="2.5" />
          <ellipse
            cx="0"
            cy="-52"
            rx={rippleR}
            ry={rippleR * 0.28}
            fill="none"
            stroke="#FEF08A"
            strokeWidth="2.5"
            opacity={rippleAlpha * 0.72}
          />
          {/* Stainless Spoon Tip */}
          <line x1="28" y1="-55" x2="62" y2="-118" stroke="#CBD5E1" strokeWidth="7" strokeLinecap="round" />
        </g>

        {/* Authentic Warteg Table Props: Plate of Gorengan & Sambal/Kecap Bottles */}
        <g transform="translate(225, 1270)">
          <ellipse cx="0" cy="24" rx="110" ry="34" fill="#F8FAFC" stroke={GHIBLI_INK} strokeWidth="4" />
          <ellipse cx="-28" cy="4" rx="38" ry="20" fill="#D97706" stroke={GHIBLI_INK} strokeWidth="3" />
          <ellipse cx="26" cy="10" rx="38" ry="20" fill="#F59E0B" stroke={GHIBLI_INK} strokeWidth="3" />
          <ellipse cx="-2" cy="-8" rx="36" ry="18" fill="#B45309" stroke={GHIBLI_INK} strokeWidth="3" />
        </g>
        <g transform="translate(815, 1180)">
          <rect x="-24" y="-68" width="44" height="118" rx="10" fill="#DC2626" stroke={GHIBLI_INK} strokeWidth="3.5" />
          <rect x="-12" y="-88" width="20" height="22" rx="4" fill="#FACC15" stroke={GHIBLI_INK} strokeWidth="2.5" />
          <rect x="34" y="-54" width="40" height="104" rx="10" fill="#1C1917" stroke={GHIBLI_INK} strokeWidth="3.5" />
          <rect x="44" y="-72" width="20" height="20" rx="4" fill="#FFFFFF" stroke={GHIBLI_INK} strokeWidth="2.5" />
        </g>
      </g>
    );
  }

  return (
    <g>
      {/* Blurred foreground Indonesian plastic cracker jar (Toples Kerupuk) corner edge */}
      <g transform="translate(965, 1315)" opacity="0.82">
        <rect x="-95" y="-125" width="190" height="240" rx="22" fill="rgba(224, 242, 254, 0.35)" stroke="#FFFFFF" strokeWidth="4" />
        <rect x="-82" y="-152" width="164" height="32" rx="8" fill="#0284C7" />
        <circle cx="-18" cy="-22" r="34" fill="#FFFBEB" opacity="0.72" />
        <circle cx="24" cy="28" r="32" fill="#FEF3C7" opacity="0.65" />
      </g>
    </g>
  );
};

/**
 * S08: Encok Berjamaah (11.5s — WITH_CHARACTER: mc_adit hold_lower_back_wince)
 * Town square crowd all bent over holding lower backs, comedy pain sparks & landing dust puffs.
 */
const renderS08EncokBerjamaah = ({ layer, frame, uid }: LompatLayerProps) => {
  const winceBob = Math.sin(frame * 0.25) * 3;
  const puffFade = 0.45 + 0.25 * Math.sin(frame * 0.1);

  if (layer === 'far') {
    return (
      <g>
        <linearGradient id={`${uid}_sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1D6FA5" />
          <stop offset="56%" stopColor="#38BDF8" />
          <stop offset="92%" stopColor="#FED7AA" />
          <stop offset="100%" stopColor="#FEF3C7" />
        </linearGradient>
        <rect width="1080" height="1920" fill={`url(#${uid}_sky)`} />
        <GhibliCumulus x={((frame * 0.3 + 120) % 1280) - 140} y={260} scale={0.95} tone="day" />
        <path d="M -20 975 Q 240 870 540 945 Q 830 865 1100 965 L 1100 1160 L -20 1160 Z" fill="#15803D" opacity="0.48" />
      </g>
    );
  }

  if (layer === 'mid') {
    return (
      <g>
        <rect x="0" y="1030" width="1080" height="890" fill="#D6D3D1" />
        <rect x="0" y="1030" width="1080" height="22" fill="#A8A29E" />

        {/* Packed 2-Row Crowd Hunched Over Holding Their Lower Backs Together! */}
        <g>
          {(
            [
              { x: 85, y: 1020, scale: 0.85, shirt: '#0EA5E9', headwear: 'cap', facing: 1 },
              { x: 185, y: 1016, scale: 0.85, shirt: '#EC4899', headwear: 'hijab', facing: -1 },
              { x: 285, y: 1022, scale: 0.86, shirt: '#FACC15', headwear: 'none', facing: 1 },
              { x: 385, y: 1018, scale: 0.84, shirt: '#16A34A', headwear: 'helmet', facing: 1 },
              { x: 695, y: 1018, scale: 0.84, shirt: '#EF4444', headwear: 'none', facing: -1 },
              { x: 795, y: 1022, scale: 0.86, shirt: '#8B5CF6', headwear: 'hijab', facing: -1 },
              { x: 895, y: 1016, scale: 0.85, shirt: '#F97316', headwear: 'peci', facing: 1 },
              { x: 995, y: 1020, scale: 0.85, shirt: '#14B8A6', headwear: 'cap', facing: -1 },
              { x: 115, y: 1105, scale: 1.0, shirt: '#DC2626', headwear: 'none', facing: 1 },
              { x: 235, y: 1110, scale: 1.02, shirt: '#2563EB', headwear: 'peci', facing: 1 },
              { x: 345, y: 1102, scale: 0.98, shirt: '#DB2777', headwear: 'hijab', facing: 1 },
              { x: 735, y: 1102, scale: 0.98, shirt: '#15803D', headwear: 'helmet', facing: -1 },
              { x: 845, y: 1110, scale: 1.02, shirt: '#D97706', headwear: 'cap', facing: -1 },
              { x: 965, y: 1105, scale: 1.0, shirt: '#0284C7', headwear: 'none', facing: -1 },
            ] as WargaPersonSpec[]
          ).map((w, idx) => (
            <GhibliWargaPerson
              key={idx}
              {...w}
              pose="encok"
              showPainSpark
              jumpOffsetY={winceBob * (idx % 2 === 0 ? 1 : -1)}
            />
          ))}
        </g>

        {/* Settling Asphalt Dust Puffs around Sneakers */}
        <g fill="#E7E5E4" opacity={puffFade}>
          <ellipse cx="360" cy="1475" rx="95" ry="26" />
          <ellipse cx="720" cy="1475" rx="95" ry="26" />
        </g>
      </g>
    );
  }

  return (
    <g>
      <ellipse cx="140" cy="1740" rx="185" ry="52" fill="#E7E5E4" opacity="0.28" />
      <ellipse cx="940" cy="1760" rx="195" ry="54" fill="#E7E5E4" opacity="0.28" />
    </g>
  );
};

/**
 * S09: Sandal Jepit & Koyo Cabe Sold Out (12.0s — NO_CHARACTER)
 * Sea of mismatched flip-flops across ground, empty Koyo Cabe shelf with bold "HABIS TOTAL!" stamp,
 * and Tukang Pijat queue board reading "#999".
 */
const renderS09SandalJepitKoyo = ({ layer, frame, fps, uid }: LompatLayerProps) => {
  const stampScale = frame > fps * 7.3 ? Math.min(1, (frame - fps * 7.3) / 8) : 0;

  if (layer === 'far') {
    return (
      <g>
        <linearGradient id={`${uid}_sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#EA580C" />
          <stop offset="52%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#FEF3C7" />
        </linearGradient>
        <rect width="1080" height="1920" fill={`url(#${uid}_sky)`} />
        <GhibliCumulus x={((frame * 0.35 + 160) % 1280) - 160} y={275} scale={0.9} tone="sunset" />
        <path d="M -20 900 L 180 780 L 420 885 L 680 790 L 940 880 L 1100 810 L 1100 1080 L -20 1080 Z" fill="#9A3412" opacity="0.45" />
      </g>
    );
  }

  if (layer === 'mid') {
    return (
      <g>
        <rect x="0" y="960" width="1080" height="960" fill="#D6D3D1" />
        <rect x="0" y="960" width="1080" height="22" fill="#A8A29E" />

        {/* Left: Empty Warung Pharmacy Shelf "KOYO CABE & MINYAK URUT" + HABIS TOTAL! Stamp */}
        <g transform="translate(310, 815)">
          <rect x="-215" y="-235" width="430" height="445" rx="14" fill="#78350F" stroke={GHIBLI_INK} strokeWidth="5" />
          <rect x="-195" y="-215" width="390" height="58" rx="8" fill="#DC2626" />
          <text x="0" y="-176" fill="#FEF08A" fontSize="26" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
            KOYO CABE &amp; MINYAK URUT
          </text>
          {/* Empty wooden shelves with faint dust circles */}
          {[-75, 45, 155].map((sy) => (
            <rect key={sy} x="-195" y={sy} width="390" height="20" fill="#92400E" />
          ))}
          {/* Heavy Tilted Stamp Overlay: HABIS TOTAL! */}
          <g transform={`translate(0, -10) rotate(-12) scale(${0.8 + 0.2 * stampScale})`}>
            <rect x="-165" y="-44" width="330" height="88" rx="12" fill="rgba(185, 28, 28, 0.94)" stroke="#FEF08A" strokeWidth="5" />
            <text x="0" y="13" fill="#FFFFFF" fontSize="36" fontWeight="900" textAnchor="middle" fontFamily="sans-serif" letterSpacing="2">
              HABIS TOTAL!
            </text>
          </g>
        </g>

        {/* Right: Tukang Pijat Queue Board "#999" */}
        <g transform="translate(810, 835)">
          <rect x="-14" y="140" width="28" height="125" fill="#451A03" />
          <rect x="-165" y="-145" width="330" height="295" rx="14" fill="#1E293B" stroke="#92400E" strokeWidth="10" />
          <text x="0" y="-82" fill="#FEF08A" fontSize="28" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
            TUKANG PIJAT
          </text>
          <line x1="-125" y1="-58" x2="125" y2="-58" stroke="#475569" strokeWidth="3" />
          <text x="0" y="-4" fill="#CBD5E1" fontSize="22" fontWeight="800" textAnchor="middle" fontFamily="sans-serif">
            NOMOR ANTREAN:
          </text>
          <text x="0" y="88" fill="#EF4444" fontSize="74" fontWeight="900" textAnchor="middle" fontFamily="monospace">
            #999
          </text>
        </g>

        {/* Long Queue of Hunched Warga Waiting for Tukang Pijat & Hopping Flip-Flop Searchers */}
        <g>
          <GhibliWargaPerson x={630} y={1025} scale={0.92} shirt="#16A34A" headwear="helmet" pose="encok" facing={1} showPainSpark />
          <GhibliWargaPerson x={720} y={1035} scale={0.95} shirt="#EC4899" headwear="hijab" pose="encok" facing={1} showPainSpark />
          <GhibliWargaPerson x={950} y={1035} scale={0.95} shirt="#2563EB" headwear="peci" pose="encok" facing={-1} showPainSpark />
          <GhibliWargaPerson x={205} y={1145} scale={1.08} shirt="#F59E0B" headwear="cap" pose="hop_one_foot" facing={1} />
          <GhibliWargaPerson x={495} y={1150} scale={1.06} shirt="#0EA5E9" headwear="none" pose="hop_one_foot" facing={-1} />
          <GhibliWargaPerson x={865} y={1160} scale={1.08} shirt="#DC2626" headwear="none" pose="hop_one_foot" facing={-1} />
        </g>

        {/* Bottom Sea of Mismatched Rubber Flip-Flops Across Ground */}
        {[
          [165, 1280, -28, '#0EA5E9'],
          [305, 1345, 42, '#EF4444'],
          [465, 1265, -14, '#22C55E'],
          [615, 1350, 68, '#FACC15'],
          [785, 1295, -52, '#EF4444'],
          [920, 1365, 22, '#0EA5E9'],
          [245, 1430, 84, '#FACC15'],
          [545, 1425, -40, '#0EA5E9'],
        ].map(([fx, fy, rot, col], idx) => (
          <g key={idx} transform={`translate(${fx}, ${fy}) rotate(${rot})`}>
            <ellipse cx="0" cy="0" rx="22" ry="48" fill={String(col)} stroke={GHIBLI_INK} strokeWidth="3.5" />
            <path d="M -14 6 Q 0 -22 14 6" fill="none" stroke="#FFFFFF" strokeWidth="5.5" strokeLinecap="round" />
          </g>
        ))}
      </g>
    );
  }

  return <g />;
};

/**
 * S10: Konklusi & Izin Sakit (10.0s — NO_CHARACTER)
 * Calm golden sunset archipelago map with locked 1.500 KM distance ruler (0 mm change),
 * plus popping chat notifications for mass sick leave ("IZIN SAKIT: ENCOK").
 */
const renderS10KonklusiIzinSakit = ({ layer, frame, fps, uid }: LompatLayerProps) => {
  const tSec = frame / fps;
  const popA = tSec >= 5.2 ? Math.min(1, (tSec - 5.2) / 0.25) : 0;
  const popB = tSec >= 6.1 ? Math.min(1, (tSec - 6.1) / 0.25) : 0;
  const popC = tSec >= 7.0 ? Math.min(1, (tSec - 7.0) / 0.25) : 0;

  if (layer === 'far') {
    return (
      <g>
        <linearGradient id={`${uid}_sunset`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1D4ED8" />
          <stop offset="46%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#FEF3C7" />
        </linearGradient>
        <rect width="1080" height="1920" fill={`url(#${uid}_sunset)`} />
        <GhibliCumulus x={((frame * 0.28 + 180) % 1280) - 160} y={245} scale={0.95} tone="sunset" />
        <rect x="0" y="940" width="1080" height="980" fill="#0369A1" opacity="0.72" />
      </g>
    );
  }

  if (layer === 'mid') {
    return (
      <g>
        {/* Top-Center Indonesia -> Australia Map + Locked Distance Ruler 1.500 KM */}
        <g transform="translate(540, 560)">
          <path d="M -320 -95 Q -160 -135 -20 -95 Q 15 -45 -180 -35 Q -315 -45 -320 -95 Z" fill="#22C55E" stroke={GHIBLI_INK} strokeWidth="4" />
          <path d="M 110 85 L 285 52 L 355 125 L 315 215 L 155 215 L 95 145 Z" fill="#F59E0B" stroke={GHIBLI_INK} strokeWidth="4" />
          {/* Locked Brass/Wood Caliper Distance Line: 1.500 KM · GESER 0 MM */}
          <line x1="-85" y1="-55" x2="145" y2="115" stroke="#FEF08A" strokeWidth="7" strokeDasharray="12 8" />
          <circle cx="-85" cy="-55" r="12" fill="#EF4444" stroke="#FFFFFF" strokeWidth="3" />
          <circle cx="145" cy="115" r="12" fill="#EF4444" stroke="#FFFFFF" strokeWidth="3" />
          <g transform="translate(30, 26)">
            <rect x="-180" y="-34" width="360" height="68" rx="14" fill="rgba(15, 23, 42, 0.9)" stroke="#FACC15" strokeWidth="3.5" />
            <text x="0" y="-4" fill="#FACC15" fontSize="22" fontWeight="900" textAnchor="middle" fontFamily="monospace">
              JARAK TETAP: 1.500 KM
            </text>
            <text x="0" y="22" fill="#FFFFFF" fontSize="18" fontWeight="800" textAnchor="middle" fontFamily="sans-serif">
              PERGESERAN: 0 MM
            </text>
          </g>
        </g>

        {/* Bottom Center Stacking Smartphone Chat Notifications ("IZIN SAKIT ENCOK") */}
        <g transform="translate(540, 1085)">
          {[
            { y: 0, pop: popA, sender: 'GRUP KANTOR', msg: 'Izin sakit encok masal pak...', col: '#DCFCE7', badge: '42+' },
            { y: 125, pop: popB, sender: 'DIVISI IT', msg: 'Gak bisa bangun dr kasur :(', col: '#FFFFFF', badge: '99+' },
            { y: 250, pop: popC, sender: 'BOS BESAR', msg: 'Sama... wfh rebahan semua', col: '#FEF9C3', badge: '128' },
          ].map((b, idx) => (
            <g
              key={idx}
              transform={`translate(0, ${b.y}) scale(${0.86 + 0.14 * b.pop})`}
              opacity={0.35 + 0.65 * b.pop}
            >
              <rect x="-345" y="-48" width="690" height="96" rx="20" fill={b.col} stroke={GHIBLI_INK} strokeWidth="4" />
              <circle cx="-292" cy="0" r="24" fill="#0EA5E9" />
              <text x="-246" y="-8" fill="#0F172A" fontSize="18" fontWeight="900" fontFamily="sans-serif">
                {b.sender}
              </text>
              <text x="-246" y="22" fill="#334155" fontSize="22" fontWeight="700" fontFamily="sans-serif">
                {b.msg}
              </text>
              <rect x="245" y="-18" width="76" height="36" rx="18" fill="#EF4444" />
              <text x="283" y="7" fill="#FFFFFF" fontSize="18" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
                {b.badge}
              </text>
            </g>
          ))}
        </g>
      </g>
    );
  }

  return (
    <g opacity="0.55">
      <GhibliCumulus x={95} y={1680} scale={0.75} tone="sunset" />
      <GhibliCumulus x={985} y={1660} scale={0.82} tone="sunset" />
    </g>
  );
};

/**
 * S11: Outro CTA Tetangga (9.5s — WITH_CHARACTER: mc_adit point_camera_hold_back_comedy)
 * Classic warm golden-hour Ghibli sunset hill, wooden fence,
 * and 3 buoyant destination medallions: Australia (kangaroo), Jepang (Mt Fuji), Eropa (Eiffel)!
 */
const renderS11OutroTetangga = ({ layer, frame, uid }: LompatLayerProps) => {
  const floatA = Math.sin(frame * 0.1) * 9;
  const floatB = Math.sin(frame * 0.1 + 1.5) * 9;
  const floatC = Math.sin(frame * 0.1 + 3.0) * 9;
  const sway = Math.sin(frame * 0.08) * 6;

  if (layer === 'far') {
    return (
      <g>
        <linearGradient id={`${uid}_sunset`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F59E0B" />
          <stop offset="52%" stopColor="#FB923C" />
          <stop offset="100%" stopColor="#FEF3C7" />
        </linearGradient>
        <rect width="1080" height="1920" fill={`url(#${uid}_sunset)`} />
        <circle cx="540" cy="610" r="145" fill="#FEF08A" opacity="0.82" />
        <GhibliCumulus x={((frame * 0.3 + 120) % 1280) - 140} y={280} scale={0.95} tone="sunset" />

        {/* 3 Floating Destination Icons in Upper-Mid Sky (Australia · Jepang · Eropa) */}
        {/* 1. AUSTRALIA (Golden Kangaroo silhouette medallion) */}
        <g transform={`translate(215, ${520 + floatA})`}>
          <circle cx="0" cy="0" r="95" fill="#FFFBEB" stroke={GHIBLI_INK} strokeWidth="5" />
          <circle cx="0" cy="-12" r="22" fill="#D97706" />
          <ellipse cx="4" cy="18" rx="28" ry="18" fill="#D97706" />
          <polygon points="-8,-44 4,-24 -14,-24" fill="#D97706" />
          <text x="0" y="64" fill="#B45309" fontSize="19" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
            AUSTRALIA
          </text>
        </g>

        {/* 2. JEPANG (Mount Fuji snow-cap medallion) */}
        <g transform={`translate(540, ${445 + floatB})`}>
          <circle cx="0" cy="0" r="102" fill="#E0F2FE" stroke={GHIBLI_INK} strokeWidth="5" />
          <polygon points="-72,32 -14,-44 14,-44 72,32" fill="#1E3A8A" />
          <polygon points="-28,-24 -14,-44 14,-44 28,-24 8,-14 -8,-22" fill="#FFFFFF" />
          <text x="0" y="68" fill="#0369A1" fontSize="20" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
            JEPANG
          </text>
        </g>

        {/* 3. EROPA (Eiffel Tower silhouette medallion) */}
        <g transform={`translate(865, ${520 + floatC})`}>
          <circle cx="0" cy="0" r="95" fill="#FEF2F2" stroke={GHIBLI_INK} strokeWidth="5" />
          <polygon points="-4,-56 4,-56 16,28 -16,28" fill="#991B1B" />
          <polygon points="-24,28 24,28 34,38 -34,38" fill="#991B1B" />
          <text x="0" y="64" fill="#991B1B" fontSize="19" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
            EROPA
          </text>
        </g>
      </g>
    );
  }

  if (layer === 'mid') {
    return (
      <g>
        {/* Warm Ghibli Sunset Meadow Hill */}
        <path d="M 0 1050 Q 540 945 1080 1050 L 1080 1920 L 0 1920 Z" fill="#16A34A" />
        <path d="M 0 1205 Q 540 1135 1080 1205 L 1080 1920 L 0 1920 Z" fill="#15803D" />

        {/* Classic Wooden Hillside Fence & Friendly Sunset Neighbors behind Adit */}
        <g transform="translate(0, 995)">
          {[95, 310, 770, 985].map((fx) => (
            <rect key={fx} x={fx} y="0" width="22" height="125" rx="4" fill="#78350F" stroke={GHIBLI_INK} strokeWidth="3.5" />
          ))}
          <rect x="0" y="28" width="1080" height="14" fill="#92400E" stroke={GHIBLI_INK} strokeWidth="3" />
          <rect x="0" y="72" width="1080" height="14" fill="#92400E" stroke={GHIBLI_INK} strokeWidth="3" />
        </g>
        <g>
          <GhibliWargaPerson x={165} y={1062} scale={0.95} shirt="#0EA5E9" headwear="cap" pose="wave" facing={1} />
          <GhibliWargaPerson x={270} y={1055} scale={0.92} shirt="#EC4899" headwear="hijab" pose="stand" facing={1} />
          <GhibliWargaPerson x={810} y={1055} scale={0.92} shirt="#F59E0B" headwear="peci" pose="wave" facing={-1} />
          <GhibliWargaPerson x={915} y={1062} scale={0.95} shirt="#16A34A" headwear="helmet" pose="stand" facing={-1} />
        </g>
      </g>
    );
  }

  return (
    <g>
      {/* Swaying Ghibli emerald meadow grass & sunset leaves */}
      {[95, 220, 860, 985].map((gx, idx) => (
        <path
          key={idx}
          d={`M ${gx} 1920 Q ${gx + sway} 1710 ${gx + sway * 1.4} 1560`}
          stroke="#15803D"
          strokeWidth="12"
          fill="none"
          strokeLinecap="round"
          opacity="0.72"
        />
      ))}
    </g>
  );
};

export const renderLompatJawaPart2 = (
  sceneId: string,
  props: LompatLayerProps
): React.ReactNode | null => {
  switch (sceneId) {
    case 's06_tamparan_massa_bumi':
      return renderS06TamparanMassaBumi(props);
    case 's07_lempeng_sunda_warteg':
      return renderS07LempengSundaWarteg(props);
    case 's08_encok_berjamaah':
      return renderS08EncokBerjamaah(props);
    case 's09_sandal_jepit_koyo':
      return renderS09SandalJepitKoyo(props);
    case 's10_konklusi_izin_sakit':
      return renderS10KonklusiIzinSakit(props);
    case 's11_outro_cta_tetangga':
      return renderS11OutroTetangga(props);
    default:
      return null;
  }
};
