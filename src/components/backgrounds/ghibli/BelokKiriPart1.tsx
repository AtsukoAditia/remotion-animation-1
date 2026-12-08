import React from 'react';
import { interpolate } from 'remotion';
import { GHIBLI_CEL_SHADOW, GHIBLI_INK, GhibliCumulus } from './GhibliPrimitives';
import { GhibliWargaPerson, WargaPersonSpec } from './WargaCrowd';

export interface BelokLayerProps {
  layer: 'far' | 'mid' | 'fore';
  frame: number;
  fps: number;
  durationInFrames: number;
  uid: string;
}

/**
 * S01: Hook Belok Kiri Mitos (7.0s — WITH_CHARACTER: mc_adit turn_head_glowing_left_foot + aura_foot)
 * Sunlit Indonesian city crossroads filled with blue "KANAN ONLY" signs,
 * central cracked sign erupting in purple-gold aura lightning, shocked bystanders.
 */
const renderS01HookBelokKiri = ({ layer, frame, uid }: BelokLayerProps) => {
  const drift = (frame * 0.4) % 1320;
  const crackPulse = 0.65 + 0.35 * Math.sin(frame * 0.35);

  if (layer === 'far') {
    return (
      <g>
        <linearGradient id={`${uid}_sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1E3A8A" />
          <stop offset="48%" stopColor="#38BDF8" />
          <stop offset="88%" stopColor="#FDE68A" />
          <stop offset="100%" stopColor="#FEF3C7" />
        </linearGradient>
        <rect width="1080" height="1920" fill={`url(#${uid}_sky)`} />
        <circle cx="845" cy="310" r="88" fill="#FEF08A" opacity="0.88" />
        <GhibliCumulus x={drift - 160} y={245} scale={0.95} tone="day" />
        <GhibliCumulus x={((drift + 600) % 1320) - 160} y={375} scale={0.75} tone="day" />
        {/* Urban Indonesian Shophouse & Office Skyline */}
        <g fill="#1E293B" opacity="0.28">
          <rect x="45" y="740" width="120" height="290" rx="4" />
          <rect x="190" y="670" width="140" height="360" rx="4" />
          <rect x="750" y="690" width="135" height="340" rx="4" />
          <rect x="910" y="750" width="125" height="280" rx="4" />
        </g>
        {/* Subtle purple-gold aura atmospheric shaft */}
        <polygon points="440,0 740,0 640,1520 340,1520" fill="#A855F7" opacity="0.11" />
      </g>
    );
  }

  if (layer === 'mid') {
    return (
      <g>
        {/* Wide Crossroads Asphalt + Zebra Crossings */}
        <rect x="0" y="1020" width="1080" height="900" fill="#475569" />
        <rect x="0" y="1020" width="1080" height="26" fill="#CBD5E1" stroke={GHIBLI_INK} strokeWidth="3" />
        {[120, 260, 400, 680, 820, 960].map((zx) => (
          <rect key={zx} x={zx - 32} y="1280" width="64" height="220" rx="6" fill="#F8FAFC" opacity="0.68" />
        ))}

        {/* Blue "KANAN ONLY" Road Signs Flanking Left & Right */}
        {[165, 915].map((sx, idx) => (
          <g key={idx} transform={`translate(${sx}, 790)`}>
            <ellipse cx="0" cy="270" rx="45" ry="12" fill={GHIBLI_CEL_SHADOW} />
            <rect x="-8" y="0" width="16" height="270" fill="#64748B" stroke={GHIBLI_INK} strokeWidth="3" />
            <circle cx="0" cy="-10" r="68" fill="#0284C7" stroke="#FFFFFF" strokeWidth="6" />
            <path d="M -28 -10 L 18 -10 L 6 -28 M 18 -10 L 6 8" stroke="#FFFFFF" strokeWidth="10" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="-78" y="68" width="156" height="34" rx="8" fill="#0F172A" stroke="#38BDF8" strokeWidth="2.5" />
            <text x="0" y="91" fill="#FFFFFF" fontSize="17" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
              KANAN ONLY
            </text>
          </g>
        ))}

        {/* Central Cracked "NO LEFT TURN" Pole Splitting with Purple-Gold Aura! */}
        <g transform="translate(540, 725)">
          <rect x="-8" y="45" width="16" height="250" fill="#475569" stroke={GHIBLI_INK} strokeWidth="3" />
          <circle cx="0" cy="0" r="76" fill="#1E1B4B" stroke="#A855F7" strokeWidth="6" opacity={crackPulse} />
          <circle cx="0" cy="0" r="64" fill="#DC2626" stroke="#FFFFFF" strokeWidth="5" />
          {/* Glowing purple-gold lightning crack bisecting the forbidden left sign */}
          <path d="M -38 -44 L 8 -8 L -14 14 L 36 48" stroke="#FACC15" strokeWidth="8" fill="none" strokeLinecap="round" />
          <path d="M -38 -44 L 8 -8 L -14 14 L 36 48" stroke="#E879F9" strokeWidth="4" fill="none" strokeLinecap="round" />
          <text x="0" y="102" fill="#FACC15" fontSize="18" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
            DILARANG BELOK KIRI!
          </text>
        </g>

        {/* Shocked City Bystanders */}
        {(
          [
            { x: 285, y: 1035, scale: 0.9, shirt: '#EF4444', headwear: 'cap', pose: 'wave', facing: 1 },
            { x: 375, y: 1028, scale: 0.88, shirt: '#EC4899', headwear: 'hijab', pose: 'stand', facing: 1 },
            { x: 705, y: 1028, scale: 0.88, shirt: '#0EA5E9', headwear: 'none', pose: 'wave', facing: -1 },
            { x: 795, y: 1035, scale: 0.9, shirt: '#F59E0B', headwear: 'peci', pose: 'stand', facing: -1 },
          ] as WargaPersonSpec[]
        ).map((w, idx) => (
          <GhibliWargaPerson key={idx} {...w} />
        ))}
      </g>
    );
  }

  return (
    <g>
      <circle cx="115" cy="1760" r="18" fill="#A855F7" opacity="0.55" />
      <circle cx="965" cy="1710" r="14" fill="#FACC15" opacity="0.65" />
    </g>
  );
};

/**
 * S02: Dunia Right-Only Lore (9.0s — NO_CHARACTER)
 * Top-down Indonesian traffic spiraling 270 degrees (3 right turns),
 * transitioning seamlessly into an ancient illuminated Ghibli mural of "DEWA BELOK KIRI".
 */
const renderS02DuniaRightOnlyLore = ({ layer, frame, durationInFrames, uid }: BelokLayerProps) => {
  const prog = Math.min(1, frame / Math.max(1, durationInFrames));
  const muralFade = interpolate(prog, [0.54, 0.72], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const orbitDeg = (frame * 4.5) % 360;

  if (layer === 'far') {
    return (
      <g>
        <linearGradient id={`${uid}_sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={muralFade > 0.5 ? '#78350F' : '#0369A1'} />
          <stop offset="55%" stopColor={muralFade > 0.5 ? '#D97706' : '#38BDF8'} />
          <stop offset="100%" stopColor="#FEF3C7" />
        </linearGradient>
        <rect width="1080" height="1920" fill={`url(#${uid}_sky)`} />
      </g>
    );
  }

  if (layer === 'mid') {
    return (
      <g>
        {/* Phase 1 (0..65%): Top-Down Spiraling 270-Degree Right-Only Flyover Traffic */}
        <g opacity={1 - muralFade * 0.92}>
          <rect x="0" y="280" width="1080" height="1360" fill="#15803D" opacity="0.45" />
          {/* Crossroads & Loop Flyover Ring */}
          <rect x="420" y="0" width="240" height="1920" fill="#475569" stroke={GHIBLI_INK} strokeWidth="4" />
          <rect x="0" y="840" width="1080" height="240" fill="#475569" stroke={GHIBLI_INK} strokeWidth="4" />
          <circle cx="540" cy="960" r="290" fill="none" stroke="#64748B" strokeWidth="92" />
          <circle cx="540" cy="960" r="290" fill="none" stroke="#FACC15" strokeWidth="7" strokeDasharray="24 18" />

          {/* Clockwise Orbiting Cars & Motorbikes Forced to Loop 270 Degrees Right */}
          {[0, 90, 180, 270].map((offsetDeg, idx) => (
            <g key={idx} transform={`translate(540, 960) rotate(${orbitDeg + offsetDeg}) translate(0, -290)`}>
              <rect
                x="-36"
                y="-18"
                width="72"
                height="36"
                rx="10"
                fill={['#EF4444', '#F8FAFC', '#0EA5E9', '#FACC15'][idx]}
                stroke={GHIBLI_INK}
                strokeWidth="3.5"
              />
              <rect x="-12" y="-12" width="28" height="24" rx="4" fill="#BAE6FD" />
            </g>
          ))}

          {/* Big Center 270° Clockwise Loop Label */}
          <g transform="translate(540, 960)">
            <circle cx="0" cy="0" r="145" fill="rgba(15, 23, 42, 0.9)" stroke="#FACC15" strokeWidth="5" />
            <text x="0" y="-14" fill="#FACC15" fontSize="50" fontWeight="900" textAnchor="middle" fontFamily="monospace">
              270° ↻
            </text>
            <text x="0" y="28" fill="#FFFFFF" fontSize="22" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
              BELOK KANAN 3X
            </text>
            <text x="0" y="58" fill="#F87171" fontSize="18" fontWeight="800" textAnchor="middle" fontFamily="sans-serif">
              (SAMPAI PUSING!)
            </text>
          </g>
        </g>

        {/* Phase 2 (54..100%): Ancient Illuminated Ghibli Mural of the Left-Turn God */}
        {muralFade > 0.02 && (
          <g opacity={muralFade} transform={`translate(540, 920) scale(${0.92 + 0.08 * muralFade})`}>
            <rect x="-410" y="-440" width="820" height="860" rx="28" fill="#FEF3C7" stroke="#92400E" strokeWidth="14" />
            <rect x="-380" y="-410" width="760" height="800" rx="18" fill="none" stroke="#D97706" strokeWidth="4" strokeDasharray="16 8" />
            <circle cx="0" cy="-70" r="185" fill="#FDE68A" stroke="#B45309" strokeWidth="6" />
            {/* Mythic Golden Deity Silhouette Stepping Left */}
            <circle cx="0" cy="-145" r="46" fill="#78350F" />
            <path d="M -52 -90 L 52 -90 L 68 75 L -68 75 Z" fill="#92400E" />
            {/* Illuminated Left Turn Halo Arrow */}
            <path d="M 110 25 L -145 25 L -95 -28 M -145 25 L -95 78" stroke="#A855F7" strokeWidth="18" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="-280" y="205" width="560" height="105" rx="16" fill="#451A03" stroke="#FACC15" strokeWidth="4" />
            <text x="0" y="252" fill="#FACC15" fontSize="30" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
              DEWA BELOK KIRI
            </text>
            <text x="0" y="288" fill="#FEF3C7" fontSize="22" fontWeight="800" textAnchor="middle" fontFamily="sans-serif">
              TERAKHIR: 100 TAHUN LALU
            </text>
          </g>
        )}
      </g>
    );
  }

  return (
    <g opacity="0.28">
      <text x="145" y="1660" fill="#FACC15" fontSize="72" fontWeight="900" fontFamily="sans-serif">↻</text>
      <text x="890" y="420" fill="#FACC15" fontSize="72" fontWeight="900" fontFamily="sans-serif">↻</text>
    </g>
  );
};

/**
 * S03: Kontrakan Bocor Aura Minus (9.0s — WITH_CHARACTER: mc_adit open_empty_wallet_receipt_falls)
 * Cramped damp Indonesian kost room with dripping ceiling bucket, wooden table,
 * leftover instant noodle bowl, 0 MB phone screen, and comic gloom aura.
 */
const renderS03KontrakanBocor = ({ layer, frame, uid }: BelokLayerProps) => {
  const dropY = ((frame * 14) % 920) + 120;
  const rippleR = ((frame * 2.2) % 46) + 8;

  if (layer === 'far') {
    return (
      <g>
        <linearGradient id={`${uid}_wall`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1E293B" />
          <stop offset="55%" stopColor="#334155" />
          <stop offset="100%" stopColor="#475569" />
        </linearGradient>
        <rect width="1080" height="1920" fill={`url(#${uid}_wall)`} />
        {/* Warm single hanging bare light bulb */}
        <line x1="540" y1="0" x2="540" y2="290" stroke="#0F172A" strokeWidth="6" />
        <circle cx="540" cy="310" r="24" fill="#FEF08A" />
        <circle cx="540" cy="310" r="145" fill="#FACC15" opacity="0.14" />
        {/* Damp plaster water-stain patches on back wall */}
        <path d="M 110 420 Q 210 380 265 490 Q 180 540 110 420 Z" fill="#0F172A" opacity="0.24" />
        <path d="M 760 360 Q 890 320 940 460 Q 820 510 760 360 Z" fill="#0F172A" opacity="0.24" />
      </g>
    );
  }

  if (layer === 'mid') {
    return (
      <g>
        {/* Floor */}
        <rect x="0" y="1090" width="1080" height="830" fill="#78350F" opacity="0.88" />
        <rect x="0" y="1090" width="1080" height="22" fill="#451A03" />

        {/* Left: Red Plastic Bucket Catching Leaking Roof Water */}
        <g transform="translate(185, 1140)">
          <ellipse cx="0" cy="75" rx="85" ry="18" fill={GHIBLI_CEL_SHADOW} />
          <polygon points="-68,-75 68,-75 52,72 -52,72" fill="#DC2626" stroke={GHIBLI_INK} strokeWidth="4" />
          <ellipse cx="0" cy="-75" rx="68" ry="16" fill="#0EA5E9" stroke={GHIBLI_INK} strokeWidth="3.5" />
          <ellipse cx="0" cy="-75" rx={rippleR} ry={rippleR * 0.25} fill="none" stroke="#FFFFFF" strokeWidth="2.5" opacity="0.78" />
        </g>

        {/* Right: Wooden Kost Table with Leftover Noodle Bowl & 0 MB Phone */}
        <g transform="translate(835, 1085)">
          <rect x="-155" y="0" width="310" height="26" rx="6" fill="#92400E" stroke={GHIBLI_INK} strokeWidth="4" />
          <rect x="-130" y="26" width="22" height="145" fill="#78350F" stroke={GHIBLI_INK} strokeWidth="3" />
          <rect x="108" y="26" width="22" height="145" fill="#78350F" stroke={GHIBLI_INK} strokeWidth="3" />
          {/* Leftover Noodle Bowl (MI KUAH SISA) */}
          <path d="M -115 -42 L -5 -42 Q -12 2 -60 2 Q -108 2 -115 -42 Z" fill="#F8FAFC" stroke={GHIBLI_INK} strokeWidth="3.5" />
          <ellipse cx="-60" cy="-42" rx="54" ry="12" fill="#F59E0B" />
          <text x="-60" y="-64" fill="#FEF08A" fontSize="16" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
            MI KUAH SISA
          </text>
          {/* Phone flashing 0 MB KUOTA HABIS */}
          <g transform="translate(65, -24) rotate(-8)">
            <rect x="-42" y="-65" width="84" height="65" rx="8" fill="#0F172A" stroke="#64748B" strokeWidth="3" />
            <text x="0" y="-36" fill="#EF4444" fontSize="16" fontWeight="900" textAnchor="middle" fontFamily="monospace">
              0 MB
            </text>
            <text x="0" y="-16" fill="#CBD5E1" fontSize="12" fontWeight="800" textAnchor="middle" fontFamily="sans-serif">
              NO QUOTA
            </text>
          </g>
        </g>
      </g>
    );
  }

  return (
    <g>
      {/* Falling water droplet left from leaky ceiling */}
      <path
        d={`M 185 ${dropY} Q 197 ${dropY + 26} 185 ${dropY + 34} Q 173 ${dropY + 26} 185 ${dropY} Z`}
        fill="#BAE6FD"
        opacity="0.82"
      />
    </g>
  );
};

/**
 * S04: Gang Buntu & Motor Ngebut (9.0s — WITH_CHARACTER: mc_adit cornered_glance_right_left)
 * Narrow sunset Jakarta gang: concrete wall right labeled "MENTOK · NO RIGHT",
 * glowing purple forbidden lane left, and speeding Ojol motorbike headlight surging straight!
 */
const renderS04GangBuntuMotor = ({ layer, frame, durationInFrames, uid }: BelokLayerProps) => {
  const prog = Math.min(1, frame / Math.max(1, durationInFrames));
  const bikeScale = interpolate(prog, [0, 1], [0.42, 1.35]);
  const glarePulse = 0.72 + 0.28 * Math.sin(frame * 0.65);

  if (layer === 'far') {
    return (
      <g>
        <linearGradient id={`${uid}_sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#9A3412" />
          <stop offset="52%" stopColor="#F97316" />
          <stop offset="100%" stopColor="#FEF3C7" />
        </linearGradient>
        <rect width="1080" height="1920" fill={`url(#${uid}_sky)`} />
        <path d="M -20 310 Q 540 385 1100 295" stroke="#1E293B" strokeWidth="5" fill="none" />
        <path d="M -20 355 Q 540 420 1100 340" stroke="#1E293B" strokeWidth="3.5" fill="none" />
      </g>
    );
  }

  if (layer === 'mid') {
    return (
      <g>
        {/* Narrow Concrete Alleyway Perspective */}
        <polygon points="340,860 740,860 1080,1920 0,1920" fill="#475569" />

        {/* Left Glow: Forbidden Left-Turn Alleyway ("JALUR TERLARANG ←") */}
        <g>
          <polygon points="0,680 340,860 340,1260 0,1520" fill="#3B0764" stroke="#A855F7" strokeWidth="6" />
          <g transform="translate(215, 960)">
            <rect x="-105" y="-48" width="210" height="96" rx="14" fill="rgba(15, 23, 42, 0.9)" stroke="#E879F9" strokeWidth="4" />
            <text x="0" y="-10" fill="#E879F9" fontSize="19" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
              ← JALUR KIRI
            </text>
            <text x="0" y="22" fill="#FACC15" fontSize="18" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
              (TERLARANG!)
            </text>
          </g>
        </g>

        {/* Right Brick Concrete Wall ("MENTOK TEMBOK!") */}
        <g>
          <polygon points="740,860 1080,680 1080,1540 740,1260" fill="#991B1B" stroke={GHIBLI_INK} strokeWidth="6" />
          <g transform="translate(865, 960)">
            <rect x="-105" y="-48" width="210" height="96" rx="14" fill="#450A0A" stroke="#FCA5A5" strokeWidth="4" />
            <text x="0" y="-10" fill="#FFFFFF" fontSize="20" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
              KANAN:
            </text>
            <text x="0" y="22" fill="#FCA5A5" fontSize="18" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
              MENTOK TEMBOK!
            </text>
          </g>
        </g>

        {/* Oncoming Speeding Ojol Motorbike Surging Down the Center Behind Adit */}
        <g transform={`translate(540, 880) scale(${bikeScale})`}>
          {/* Blinding twin-beam headlight glare */}
          <ellipse cx="0" cy="-15" rx="150" ry="75" fill="#FEF08A" opacity={0.38 * glarePulse} />
          <rect x="-42" y="-95" width="84" height="125" rx="22" fill="#1E293B" stroke="#0F172A" strokeWidth="4" />
          {/* Ojol green helmet rider silhouette */}
          <circle cx="0" cy="-118" r="32" fill="#16A34A" stroke={GHIBLI_INK} strokeWidth="4" />
          <rect x="-22" y="-122" width="44" height="16" rx="4" fill="#0F172A" />
          {/* Handlebar + Bright Glowing Headlight */}
          <line x1="-68" y1="-65" x2="68" y2="-65" stroke="#CBD5E1" strokeWidth="10" strokeLinecap="round" />
          <circle cx="0" cy="-42" r="26" fill="#FFFFFF" stroke="#FACC15" strokeWidth="6" />
          <ellipse cx="0" cy="48" rx="18" ry="38" fill="#0F172A" />
        </g>
      </g>
    );
  }

  return (
    <g opacity={0.42 * glarePulse}>
      <circle cx="540" cy="880" r="310" fill="none" stroke="#FEF08A" strokeWidth="8" strokeDasharray="36 28" />
    </g>
  );
};

/**
 * S05: Klimaks Kaki Gacor & Aura Explosion (10.0s — WITH_CHARACTER: mc_adit lean_left_90deg_kick_aura_sunglasses_drop)
 * Frozen anime climax gang background, glowing neon 90° left-turn arc on asphalt,
 * frozen Ojol rider and frozen shocked bystanders during "BUG SISTEM SEMESTA".
 */
const renderS05KlimaksKakiGacor = ({ layer, frame, uid }: BelokLayerProps) => {
  const ringPulse = 1 + 0.08 * Math.sin(frame * 0.45);

  if (layer === 'far') {
    return (
      <g>
        <radialGradient id={`${uid}_aura_bg`} cx="50%" cy="56%" r="72%">
          <stop offset="0%" stopColor="#FACC15" />
          <stop offset="28%" stopColor="#A855F7" />
          <stop offset="68%" stopColor="#3B0764" />
          <stop offset="100%" stopColor="#090D16" />
        </radialGradient>
        <rect width="1080" height="1920" fill={`url(#${uid}_aura_bg)`} />
      </g>
    );
  }

  if (layer === 'mid') {
    return (
      <g>
        {/* Frozen Asphalt Plane */}
        <rect x="0" y="1020" width="1080" height="900" fill="#1E1B4B" opacity="0.88" />
        <rect x="0" y="1020" width="1080" height="18" fill="#C084FC" />

        {/* Neon Protractor 90-Degree Left-Turn Arc Across Street */}
        <g transform="translate(540, 1345) scale(1, 0.45)">
          <circle cx="0" cy="0" r={330 * ringPulse} fill="none" stroke="#FACC15" strokeWidth="14" />
          <circle cx="0" cy="0" r="240" fill="none" stroke="#A855F7" strokeWidth="10" strokeDasharray="24 14" />
          {/* 90-Degree Right-to-Left Protractor Angle & Neon Arrow */}
          <path d="M 220 0 L 0 0 L -290 -240" stroke="#FACC15" strokeWidth="18" fill="none" strokeLinecap="round" />
          <polygon points="-320,-265 -245,-250 -295,-190" fill="#FEF08A" />
        </g>
        <g transform="translate(335, 1280)">
          <rect x="-135" y="-32" width="270" height="58" rx="14" fill="rgba(15, 23, 42, 0.92)" stroke="#FACC15" strokeWidth="4" />
          <text x="0" y="6" fill="#FACC15" fontSize="22" fontWeight="900" textAnchor="middle" fontFamily="monospace">
            90° KIRI · LOCKED!
          </text>
        </g>

        {/* Time-Frozen Skidding Ojol Rider & 4 Shocked Frozen Bystanders */}
        <g transform="translate(840, 1020) rotate(-14)" opacity="0.82">
          <rect x="-26" y="-64" width="52" height="78" rx="14" fill="#16A34A" stroke="#FFFFFF" strokeWidth="3" />
          <circle cx="0" cy="-84" r="22" fill="#22C55E" stroke="#FFFFFF" strokeWidth="3" />
          <circle cx="0" cy="24" r="18" fill="#0F172A" />
        </g>
        {(
          [
            { x: 135, y: 1020, scale: 0.9, shirt: '#EF4444', headwear: 'cap', pose: 'wave', facing: 1 },
            { x: 255, y: 1015, scale: 0.88, shirt: '#EC4899', headwear: 'hijab', pose: 'wave', facing: 1 },
            { x: 690, y: 1015, scale: 0.88, shirt: '#0EA5E9', headwear: 'none', pose: 'wave', facing: -1 },
          ] as WargaPersonSpec[]
        ).map((w, idx) => (
          <GhibliWargaPerson key={idx} {...w} />
        ))}
      </g>
    );
  }

  return (
    <g opacity="0.72">
      {/* Shattering Purple-Gold Aura Crystal Shards */}
      {[
        [140, 460, -24, '#FACC15'],
        [930, 520, 32, '#C084FC'],
        [180, 1620, 18, '#E879F9'],
        [910, 1590, -35, '#FEF08A'],
      ].map(([sx, sy, rot, col], idx) => (
        <polygon
          key={idx}
          points="-18,-36 22,-8 6,34 -24,10"
          fill={String(col)}
          transform={`translate(${sx}, ${sy}) rotate(${rot})`}
        />
      ))}
    </g>
  );
};

export const renderBelokKiriPart1 = (
  sceneId: string,
  props: BelokLayerProps
): React.ReactNode | null => {
  switch (sceneId) {
    case 's01_hook_belok_kiri_mitos':
      return renderS01HookBelokKiri(props);
    case 's02_dunia_right_only_lore':
      return renderS02DuniaRightOnlyLore(props);
    case 's03_kontrakan_bocor_aura_minus':
      return renderS03KontrakanBocor(props);
    case 's04_gang_buntu_motor_ngebut':
      return renderS04GangBuntuMotor(props);
    case 's05_klimaks_kaki_gacor_aura':
      return renderS05KlimaksKakiGacor(props);
    default:
      return null;
  }
};
