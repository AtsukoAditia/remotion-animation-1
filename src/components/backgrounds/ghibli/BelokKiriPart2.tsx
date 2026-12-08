import React from 'react';
import { interpolate } from 'remotion';
import { GHIBLI_CEL_SHADOW, GHIBLI_INK, GhibliCumulus } from './GhibliPrimitives';
import { GhibliWargaPerson, WargaPersonSpec } from './WargaCrowd';
import { BelokLayerProps } from './BelokKiriPart1';

/**
 * S06: 3 Alphard Muter 270 Derajat (10.0s — NO_CHARACTER)
 * Humble cramped kontrakan porch with unrolling VIP red carpet while 3 glossy black
 * Alphard MPVs loop clockwise 3 right turns (270 deg) outside with tire smoke.
 */
const renderS06AlphardMuter = ({ layer, frame, durationInFrames, uid }: BelokLayerProps) => {
  const prog = Math.min(1, frame / Math.max(1, durationInFrames));
  const loopAngle = (frame * 3.8) % 360;
  const carpetScale = Math.min(1, prog / 0.45);

  if (layer === 'far') {
    return (
      <g>
        <linearGradient id={`${uid}_sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0284C7" />
          <stop offset="56%" stopColor="#7DD3FC" />
          <stop offset="100%" stopColor="#FEF3C7" />
        </linearGradient>
        <rect width="1080" height="1920" fill={`url(#${uid}_sky)`} />
        <GhibliCumulus x={((frame * 0.4 + 120) % 1300) - 160} y={255} scale={1.0} tone="day" />
        <path d="M -20 960 Q 540 870 1100 950 L 1100 1150 L -20 1150 Z" fill="#15803D" opacity="0.45" />
      </g>
    );
  }

  if (layer === 'mid') {
    return (
      <g>
        {/* Cramped Street & Roundabout outside Kontrakan */}
        <rect x="0" y="960" width="1080" height="960" fill="#64748B" />
        <rect x="0" y="960" width="1080" height="22" fill="#CBD5E1" stroke={GHIBLI_INK} strokeWidth="3" />

        {/* Humble Kontrakan Front Door & Corrugated Canopy Left */}
        <g transform="translate(205, 800)">
          <rect x="-155" y="-120" width="310" height="310" rx="8" fill="#FEF3C7" stroke={GHIBLI_INK} strokeWidth="5" />
          <polygon points="-175,-120 175,-120 155,-175 -155,-175" fill="#B91C1C" stroke={GHIBLI_INK} strokeWidth="4" />
          <rect x="-65" y="15" width="95" height="175" rx="4" fill="#78350F" stroke={GHIBLI_INK} strokeWidth="4" />
          <rect x="-140" y="-82" width="280" height="44" rx="8" fill="#0F172A" />
          <text x="0" y="-53" fill="#FEF08A" fontSize="20" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
            KONTRAKAN VIP
          </text>
        </g>

        {/* Unrolling Red VIP Carpet right to Kontrakan Door */}
        <g transform="translate(205, 1020)">
          <polygon
            points={`-48,0 48,0 ${135 * carpetScale},${420 * carpetScale} ${-110 * carpetScale},${420 * carpetScale}`}
            fill="#DC2626"
            stroke="#FACC15"
            strokeWidth="5"
          />
        </g>

        {/* Right: 3 Glossy Black Alphards Spiraling Clockwise 270 Degrees Around Bundaran */}
        <g transform="translate(715, 1140)">
          <ellipse cx="0" cy="0" rx="265" ry="185" fill="none" stroke="#94A3B8" strokeWidth="88" />
          <ellipse cx="0" cy="0" rx="265" ry="185" fill="none" stroke="#FACC15" strokeWidth="6" strokeDasharray="20 16" />
          <circle cx="0" cy="0" r="105" fill="#16A34A" stroke={GHIBLI_INK} strokeWidth="4" />
          <text x="0" y="-8" fill="#FFFFFF" fontSize="34" fontWeight="900" textAnchor="middle" fontFamily="monospace">
            270° ↻
          </text>
          <text x="0" y="26" fill="#FEF08A" fontSize="18" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
            MUTER KANAN 3X
          </text>

          {[0, 42, 84].map((offset, idx) => {
            const rad = ((loopAngle + offset) * Math.PI) / 180;
            const ax = Math.cos(rad) * 265;
            const ay = Math.sin(rad) * 185;
            return (
              <g key={idx} transform={`translate(${ax}, ${ay}) rotate(${loopAngle + offset + 90})`}>
                <ellipse cx="0" cy="18" rx="48" ry="14" fill={GHIBLI_CEL_SHADOW} />
                <rect x="-46" y="-22" width="92" height="44" rx="10" fill="#0F172A" stroke="#CBD5E1" strokeWidth="3.5" />
                <rect x="-18" y="-14" width="38" height="28" rx="4" fill="#38BDF8" />
                {/* VIP Flashing Hazard Corner Dots */}
                <circle cx="-44" cy="-16" r="5" fill="#EF4444" />
                <circle cx="44" cy="-16" r="5" fill="#FACC15" />
              </g>
            );
          })}
        </g>
      </g>
    );
  }

  return (
    <g opacity="0.32">
      <text x="820" y="1680" fill="#FACC15" fontSize="54" fontWeight="900" fontFamily="monospace">
        270° ↻
      </text>
    </g>
  );
};

/**
 * S07: Aura Farming & Sepatu Edisi Kiri Sold Out (11.0s — WITH_CHARACTER: mc_adit casual_left_step_aura_farming)
 * Vibrant Bundaran HI skyline, giant overhead LED billboard ("LEFT-TURN EDITION · SOLD OUT Rp10M"),
 * and dense cheering fan crowd recording with glowing smartphones!
 */
const renderS07AuraFarmingBillboard = ({ layer, frame, uid }: BelokLayerProps) => {
  const signShimmer = 0.8 + 0.2 * Math.sin(frame * 0.28);

  if (layer === 'far') {
    return (
      <g>
        <linearGradient id={`${uid}_sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1E1B4B" />
          <stop offset="48%" stopColor="#6D28D9" />
          <stop offset="100%" stopColor="#FDE68A" />
        </linearGradient>
        <rect width="1080" height="1920" fill={`url(#${uid}_sky)`} />
        <GhibliCumulus x={((frame * 0.35 + 180) % 1280) - 160} y={240} scale={0.95} tone="sunset" />
        {/* Bundaran HI Monument & Skyscraper Backdrop */}
        <g fill="#0F172A" opacity="0.45">
          <rect x="65" y="640" width="140" height="390" rx="6" />
          <rect x="865" y="610" width="150" height="420" rx="6" />
          <rect x="526" y="710" width="28" height="290" />
          <ellipse cx="540" cy="1005" rx="140" ry="26" />
        </g>
      </g>
    );
  }

  if (layer === 'mid') {
    return (
      <g>
        {/* Giant Curved Bundaran HI Digital Billboard */}
        <g transform="translate(540, 560)">
          <rect x="-360" y="-175" width="720" height="260" rx="22" fill="#0F172A" stroke="#A855F7" strokeWidth="8" />
          <rect x="-335" y="-150" width="670" height="210" rx="14" fill="#3B0764" opacity={signShimmer} />
          {/* Left-Arrow Glowing Sneaker Graphic */}
          <g transform="translate(-205, -45)">
            <path d="M -68 25 L 55 25 L 72 -8 L 12 -32 L -52 -6 Z" fill="#FACC15" stroke="#FFFFFF" strokeWidth="4" />
            <rect x="-72" y="25" width="144" height="14" rx="5" fill="#FFFFFF" />
            <path d="M 38 -52 L -28 -52 L -10 -70 M -28 -52 L -10 -34" stroke="#E879F9" strokeWidth="7" fill="none" strokeLinecap="round" />
          </g>
          <text x="95" y="-82" fill="#FFFFFF" fontSize="24" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
            LEFT-TURN EDITION
          </text>
          <text x="95" y="-32" fill="#FACC15" fontSize="34" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
            SOLD OUT!
          </text>
          <rect x="-45" y="-6" width="280" height="42" rx="10" fill="#DC2626" stroke="#FEF08A" strokeWidth="3" />
          <text x="95" y="22" fill="#FFFFFF" fontSize="22" fontWeight="900" textAnchor="middle" fontFamily="monospace">
            Rp 10.000.000
          </text>
        </g>

        {/* Stage Street Asphalt */}
        <rect x="0" y="1020" width="1080" height="900" fill="#334155" />
        <rect x="0" y="1020" width="1080" height="20" fill="#A855F7" />

        {/* Dense Ecstatic Indonesian Fan Crowd Holding Glowing Phones */}
        {(
          [
            { x: 105, y: 1020, scale: 0.9, shirt: '#EF4444', headwear: 'cap', pose: 'wave', facing: 1 },
            { x: 205, y: 1015, scale: 0.88, shirt: '#EC4899', headwear: 'hijab', pose: 'wave', facing: 1 },
            { x: 305, y: 1025, scale: 0.92, shirt: '#FACC15', headwear: 'none', pose: 'wave', facing: 1 },
            { x: 775, y: 1025, scale: 0.92, shirt: '#16A34A', headwear: 'helmet', pose: 'wave', facing: -1 },
            { x: 875, y: 1015, scale: 0.88, shirt: '#0EA5E9', headwear: 'none', pose: 'wave', facing: -1 },
            { x: 975, y: 1020, scale: 0.9, shirt: '#8B5CF6', headwear: 'hijab', pose: 'wave', facing: -1 },
          ] as WargaPersonSpec[]
        ).map((w, idx) => (
          <g key={idx}>
            <GhibliWargaPerson {...w} jumpOffsetY={Math.sin(frame * 0.24 + idx) * 6} />
            {/* Glowing Smartphone Recording above Raised Hand */}
            <rect
              x={w.x + (w.facing === 1 ? 20 : -36)}
              y={w.y - 102}
              width="16"
              height="26"
              rx="3"
              fill="#38BDF8"
              stroke="#FFFFFF"
              strokeWidth="2"
            />
          </g>
        ))}
      </g>
    );
  }

  return (
    <g opacity="0.88">
      {/* Foreground Silhouetted Crowd Phones Framing Lower Corners */}
      {[90, 990].map((px, idx) => (
        <g key={idx} transform={`translate(${px}, 1730) rotate(${idx === 0 ? 12 : -12})`}>
          <rect x="-32" y="-58" width="64" height="106" rx="12" fill="#0F172A" stroke="#FACC15" strokeWidth="3" />
          <rect x="-24" y="-48" width="48" height="82" rx="6" fill="#A855F7" opacity="0.72" />
        </g>
      ))}
    </g>
  );
};

/**
 * S08: Twist Kanan Terkunci -> Muter Satu Benua (10.0s — WITH_CHARACTER: mc_adit bounce_off_right_barrier_confused)
 * Begins outside a luxury mansion gate on the RIGHT blocked by a flashing RED BARRIER,
 * then zooms out smoothly into a stylized Ghibli world map showing a purple left-turn orbit looping whole continents!
 */
const renderS08TwistMuterBenua = ({ layer, frame, durationInFrames, uid }: BelokLayerProps) => {
  const prog = Math.min(1, frame / Math.max(1, durationInFrames));
  const mapFade = interpolate(prog, [0.36, 0.54], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const dashOffset = -(frame * 5) % 120;

  if (layer === 'far') {
    return (
      <g>
        <linearGradient id={`${uid}_sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={mapFade > 0.5 ? '#0369A1' : '#38BDF8'} />
          <stop offset="60%" stopColor={mapFade > 0.5 ? '#0EA5E9' : '#BAE6FD'} />
          <stop offset="100%" stopColor="#FEF3C7" />
        </linearGradient>
        <rect width="1080" height="1920" fill={`url(#${uid}_sky)`} />
        <GhibliCumulus x={((frame * 0.3 + 120) % 1300) - 160} y={240} scale={0.95} tone="day" />
      </g>
    );
  }

  if (layer === 'mid') {
    return (
      <g>
        {/* Phase 1: Luxury Mansion Gate on Right with Flashing Red Invisible Barrier */}
        <g opacity={1 - mapFade * 0.85}>
          <rect x="0" y="1060" width="1080" height="860" fill="#D6D3D1" />
          <g transform="translate(865, 890)">
            <rect x="-145" y="-135" width="290" height="310" rx="12" fill="#FFFBEB" stroke={GHIBLI_INK} strokeWidth="5" />
            <polygon points="-165,-135 0,-215 165,-135" fill="#1E3A8A" stroke={GHIBLI_INK} strokeWidth="4" />
            <rect x="-75" y="15" width="150" height="160" fill="#FACC15" stroke={GHIBLI_INK} strokeWidth="4" />
            <text x="0" y="-82" fill="#0F172A" fontSize="22" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
              RUMAH LU
            </text>
          </g>
          {/* Flashing Red Laser Wall Blocking Right Turn! */}
          <rect x="655" y="540" width="24" height="680" rx="8" fill="#EF4444" stroke="#FFFFFF" strokeWidth="4" opacity="0.88" />
          <g transform="translate(665, 505)">
            <rect x="-145" y="-28" width="290" height="56" rx="12" fill="#7F1D1D" stroke="#FCA5A5" strokeWidth="3.5" />
            <text x="0" y="8" fill="#FFFFFF" fontSize="20" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
              KANAN: TERKUNCI 0%!
            </text>
          </g>
        </g>

        {/* Phase 2: World Map Zoom-Out with Giant Purple Left-Only Continent Orbit */}
        {mapFade > 0.02 && (
          <g opacity={mapFade}>
            <rect x="0" y="210" width="1080" height="920" fill="#0284C7" opacity="0.92" />
            {/* Stylized Ghibli Continents (Asia/Indo bottom-right, Europe left, America far-right/left edge) */}
            <g fill="#22C55E" stroke="#14532D" strokeWidth="4" strokeLinejoin="round">
              {/* Europe & Africa */}
              <path d="M 110 380 Q 250 310 365 395 L 330 620 Q 170 670 110 530 Z" />
              {/* Main Asia & Indonesia */}
              <path d="M 445 340 Q 740 290 925 435 Q 945 645 695 695 Q 485 650 445 340 Z" />
              {/* Indonesia Archipelago Anchor Dot */}
              <ellipse cx="785" cy="765" rx="95" ry="26" />
              <ellipse cx="865" cy="915" rx="85" ry="52" fill="#F59E0B" />
            </g>

            {/* Giant Glowing Purple Left-Turn Only Orbit Circling Entire World! */}
            <ellipse
              cx="540"
              cy="615"
              rx="410"
              ry="245"
              fill="none"
              stroke="#A855F7"
              strokeWidth="12"
              strokeDasharray="28 16"
              strokeDashoffset={dashOffset}
            />
            <polygon points="118,615 148,575 162,625" fill="#FACC15" />
            <g transform="translate(540, 560)">
              <rect x="-200" y="-34" width="400" height="68" rx="16" fill="rgba(15, 23, 42, 0.92)" stroke="#E879F9" strokeWidth="4" />
              <text x="0" y="8" fill="#FACC15" fontSize="24" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
                ← MUTER SATU BENUA!
              </text>
            </g>
          </g>
        )}
      </g>
    );
  }

  return (
    <g opacity="0.35">
      <circle cx="145" cy="1710" r="48" fill="none" stroke="#FCA5A5" strokeWidth="5" strokeDasharray="12 8" />
    </g>
  );
};

/**
 * S09: Outro CTA Jalur Kiri (9.0s — WITH_CHARACTER: mc_adit lower_sunglasses_point_camera + aura_foot + sunglasses)
 * Golden hour Ghibli hillside, glowing purple-gold left-turn directional arrow signboard,
 * and relaxed neighbor silhouettes waving farewell.
 */
const renderS09OutroJalurKiri = ({ layer, frame, uid }: BelokLayerProps) => {
  const sway = Math.sin(frame * 0.08) * 6;
  const signGlow = 0.78 + 0.22 * Math.sin(frame * 0.2);

  if (layer === 'far') {
    return (
      <g>
        <linearGradient id={`${uid}_sunset`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F59E0B" />
          <stop offset="52%" stopColor="#FB923C" />
          <stop offset="100%" stopColor="#FEF3C7" />
        </linearGradient>
        <rect width="1080" height="1920" fill={`url(#${uid}_sunset)`} />
        <circle cx="540" cy="590" r="145" fill="#FEF08A" opacity="0.82" />
        <GhibliCumulus x={((frame * 0.3 + 140) % 1280) - 140} y={280} scale={0.95} tone="sunset" />
      </g>
    );
  }

  if (layer === 'mid') {
    return (
      <g>
        {/* Warm Ghibli Emerald Hillside Meadow */}
        <path d="M 0 1050 Q 540 945 1080 1050 L 1080 1920 L 0 1920 Z" fill="#16A34A" />
        <path d="M 0 1205 Q 540 1135 1080 1205 L 1080 1920 L 0 1920 Z" fill="#15803D" />

        {/* Glowing Purple-Gold Roadside Left-Turn Signboard */}
        <g transform="translate(220, 815)" opacity={signGlow}>
          <rect x="-12" y="45" width="24" height="225" fill="#78350F" stroke={GHIBLI_INK} strokeWidth="4" />
          <path d="M -135 -10 L 95 -10 L 95 65 L -135 65 L -185 27 Z" fill="#1E1B4B" stroke="#FACC15" strokeWidth="5" />
          <text x="-20" y="36" fill="#FACC15" fontSize="24" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
            ← JALUR KIRI
          </text>
        </g>

        {/* Chill Sunset Bystanders Waving on the Hilltop */}
        {(
          [
            { x: 760, y: 1055, scale: 0.9, shirt: '#0EA5E9', headwear: 'cap', pose: 'wave', facing: -1 },
            { x: 860, y: 1050, scale: 0.9, shirt: '#EC4899', headwear: 'hijab', pose: 'stand', facing: -1 },
            { x: 960, y: 1058, scale: 0.92, shirt: '#F59E0B', headwear: 'peci', pose: 'wave', facing: -1 },
          ] as WargaPersonSpec[]
        ).map((w, idx) => (
          <GhibliWargaPerson key={idx} {...w} />
        ))}
      </g>
    );
  }

  return (
    <g>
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

export const renderBelokKiriPart2 = (
  sceneId: string,
  props: BelokLayerProps
): React.ReactNode | null => {
  switch (sceneId) {
    case 's06_alphard_muter_muter':
      return renderS06AlphardMuter(props);
    case 's07_aura_farming_sepatu_soldout':
      return renderS07AuraFarmingBillboard(props);
    case 's08_twist_kanan_terkunci_muter_benua':
      return renderS08TwistMuterBenua(props);
    case 's09_outro_cta_jalur_kiri':
      return renderS09OutroJalurKiri(props);
    default:
      return null;
  }
};
