import React from 'react';
import { GHIBLI_CEL_SHADOW, GHIBLI_INK } from '../ghibli/GhibliPrimitives';
import { CozyLayerProps } from './KucingHilangPart1';

/**
 * S07: Wabah Kota Hujan (11.0s — BACKGROUND_EXTRAS: npc_bima walking past warning sign)
 * Precision rainy twilight Indonesian gang: terraced brick alley buildings with mist-lit windows,
 * gooseneck streetlamp glow, sidewalk curb, anchored plinth pole WASPADA LEPTOSPIROSIS, organic puddle reflection.
 */
const renderS07WabahHujan = ({ layer, frame, uid, figuransNode }: CozyLayerProps) => {
  const ripplePulse = 1 + Math.sin(frame * 0.16) * 0.05;

  if (layer === 'far') {
    return (
      <g>
        <linearGradient id={`${uid}_sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0F172A" />
          <stop offset="56%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#334155" />
        </linearGradient>
        <rect width="1080" height="1920" fill={`url(#${uid}_sky)`} />
        {/* Dense alley shophouse silhouettes & terraced eaves */}
        <path
          d="M -10 735 L 220 620 L 420 715 L 680 635 L 910 720 L 1090 650 L 1090 1120 L -10 1120 Z"
          fill="#1E293B"
          stroke="#0F172A"
          strokeWidth="3"
        />
        {/* Dimly lit shuttered alley windows glowing in misty rain */}
        {[
          [110, 740, 56, 72],
          [305, 765, 52, 64],
          [690, 730, 58, 72],
          [945, 750, 54, 68],
        ].map(([wx, wy, ww, wh], idx) => (
          <rect key={idx} x={wx} y={wy} width={ww} height={wh} rx="4" fill="#FDE047" opacity={idx % 2 === 0 ? 0.28 : 0.16} />
        ))}
        {/* Gooseneck PJU Streetlamp & Sodium Haze */}
        <g transform="translate(835, 455)">
          <rect x="28" y="-40" width="16" height="585" fill="#334155" />
          <path d="M 36 -40 Q 5 -68 -24 -12" stroke="#475569" strokeWidth="10" fill="none" strokeLinecap="round" />
          <circle cx="-24" cy="-6" r="155" fill="#FDE047" opacity="0.14" />
          <circle cx="-24" cy="-6" r="20" fill="#FEF08A" />
          <polygon points="-42,4 -6,4 165,580 -195,580" fill="#FEF08A" opacity="0.06" />
        </g>
        {/* Overhead neighborhood electrical wires sagging across rain */}
        <path d="M -10 475 Q 540 535 1090 455" stroke="#0F172A" strokeWidth="3" fill="none" opacity="0.55" />
        <path d="M -10 498 Q 540 562 1090 480" stroke="#0F172A" strokeWidth="2.5" fill="none" opacity="0.45" />
      </g>
    );
  }

  if (layer === 'mid') {
    return (
      <g>
        {/* Flanking damp brick/plaster alley walls & sidewalk curb */}
        <rect x="0" y="760" width="125" height="260" fill="#334155" stroke={GHIBLI_INK} strokeWidth="3.5" />
        <rect x="955" y="780" width="125" height="240" fill="#334155" stroke={GHIBLI_INK} strokeWidth="3.5" />
        <rect x="0" y="1018" width="1080" height="902" fill="#1E293B" />
        <rect x="0" y="1018" width="1080" height="28" fill="#475569" stroke="#0F172A" strokeWidth="2.5" />

        {/* Cautious passerby figuran walking along sidewalk curb in rain */}
        {figuransNode}

        {/* Galvanized Alley Trash Bin, Drainage Grate & Snap Traps Left */}
        <g transform="translate(150, 1085)">
          <ellipse cx="0" cy="76" rx="76" ry="14" fill="rgba(0,0,0,0.34)" />
          <rect x="-58" y="-92" width="116" height="162" rx="10" fill="#475569" stroke={GHIBLI_INK} strokeWidth="4" />
          <rect x="-66" y="-104" width="132" height="22" rx="6" fill="#64748B" stroke={GHIBLI_INK} strokeWidth="3.5" />
          {[-42, 0, 42].map((vx) => (
            <line key={vx} x1={vx} y1="-58" x2={vx} y2="38" stroke="#334155" strokeWidth="5" strokeLinecap="round" />
          ))}
          <rect x="92" y="42" width="66" height="24" rx="4" fill="#B45309" stroke={GHIBLI_INK} strokeWidth="3" />
          <rect x="172" y="22" width="24" height="46" rx="4" fill="#22C55E" opacity="0.82" stroke={GHIBLI_INK} strokeWidth="2.5" />
        </g>

        {/* Concrete Plinth-Mounted Utility Pole + Reflective Yellow Leptospirosis Warning Sign */}
        <g transform="translate(540, 740)">
          {/* Anchored concrete base block right onto street edge */}
          <polygon points="-58,340 58,340 72,395 -72,395" fill="#64748B" stroke={GHIBLI_INK} strokeWidth="4" />
          <rect x="-24" y="-320" width="48" height="670" fill="#64748B" stroke={GHIBLI_INK} strokeWidth="4" />
          <rect x="-260" y="-120" width="520" height="178" rx="18" fill="#FACC15" stroke={GHIBLI_INK} strokeWidth="5" />
          {/* Mounting bolts */}
          {[-236, 236].map((bx) => (
            <circle key={bx} cx={bx} cy="-30" r="6" fill="#475569" />
          ))}
          <text x="0" y="-48" fill="#0F172A" fontSize="34" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
            WASPADA LEPTOSPIROSIS
          </text>
          <g transform="translate(-146, 0)">
            <polygon points="0,-18 17,14 -17,14" fill="#B91C1C" stroke={GHIBLI_INK} strokeWidth="2.5" strokeLinejoin="round" />
            <rect x="-2" y="-7" width="4" height="10" rx="1.5" fill="#FACC15" />
            <circle cx="0" cy="8" r="2.2" fill="#FACC15" />
          </g>
          <text x="16" y="12" fill="#B91C1C" fontSize="32" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
            WABAH TIKUS
          </text>
        </g>

        {/* Organic Rippling Sidewalk Rain Puddle Reflecting Yellow Sign */}
        <g transform="translate(540, 1345) scale(1, 0.42)">
          <path
            d="M -320 -10 Q -260 -155 -20 -165 Q 245 -170 335 -35 Q 375 85 170 155 Q -120 185 -290 95 Q -350 45 -320 -10 Z"
            fill="#0F172A"
            stroke="#38BDF8"
            strokeWidth="4"
            opacity="0.9"
          />
          <g transform={`scale(1, ${-1 * ripplePulse})`} opacity="0.46">
            <rect x="-185" y="-65" width="370" height="115" rx="16" fill="#FACC15" />
            <text x="0" y="5" fill="#B91C1C" fontSize="28" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
              WABAH TIKUS
            </text>
          </g>
        </g>
      </g>
    );
  }

  return (
    <g>
      <ellipse cx="48" cy="1535" rx="82" ry="38" fill="#0F172A" opacity="0.65" />
    </g>
  );
};

/**
 * S08: Plot Twist Burung Selamat (11.0s — pure wildlife wonder)
 * Precision Indonesian city park: layered banyan tree (pohon beringin) trunk, gnarled limbs & hanging aerial roots,
 * anatomical wild Indonesian songbirds, flower-edged garden path, and basking striped garden skink on boulder!
 */
const renderS08BurungSelamat = ({ layer, frame, uid }: CozyLayerProps) => {
  const birdBob = Math.sin(frame * 0.14) * 5;
  const wingFlap = Math.sin(frame * 0.36) * 7;

  if (layer === 'far') {
    return (
      <g>
        <linearGradient id={`${uid}_sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0284C7" />
          <stop offset="56%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#E0F2FE" />
        </linearGradient>
        <rect width="1080" height="1920" fill={`url(#${uid}_sky)`} />
        <circle cx="835" cy="315" r="95" fill="#FEF08A" />
        <circle cx="835" cy="315" r="145" fill="#FEF9C3" opacity="0.22" />
        {/* Soft hazy park trees & distant Jakarta/city skyline behind canopy */}
        <g opacity="0.28" fill="#0F766E">
          <rect x="610" y="760" width="75" height="290" />
          <rect x="705" y="695" width="90" height="355" />
          <rect x="815" y="745" width="72" height="305" />
          <rect x="910" y="790" width="84" height="260" />
        </g>
        <path d="M -20 1050 Q 260 920 560 990 Q 840 910 1100 1040 L 1100 1200 L -20 1200 Z" fill="#15803D" opacity="0.45" />
        <polygon points="620,0 1060,0 640,1650 80,1650" fill="#FEF08A" opacity="0.22" />
      </g>
    );
  }

  if (layer === 'mid') {
    return (
      <g>
        {/* Lush Layered Park Lawn & Curved Flagstone Walkway */}
        <path d="M 0 1100 Q 480 1030 1080 1100 L 1080 1920 L 0 1920 Z" fill="#22C55E" />
        <path d="M 0 1220 Q 540 1165 1080 1220 L 1080 1920 L 0 1920 Z" fill="#16A34A" />
        {/* Stepping stones & blooming hibiscus border bushes left */}
        <path d="M -20 1440 Q 260 1320 460 1365 Q 340 1460 110 1565 Z" fill="#E7E5E4" stroke={GHIBLI_INK} strokeWidth="3" opacity="0.88" />
        <g transform="translate(155, 1175)">
          <ellipse cx="0" cy="0" rx="145" ry="52" fill="#15803D" stroke={GHIBLI_INK} strokeWidth="3" />
          {[[-75, -18], [-22, -28], [45, -14], [12, 8]].map(([fx, fy], idx) => (
            <circle key={idx} cx={fx} cy={fy} r="10" fill={idx % 2 === 0 ? '#FB7185' : '#FEF08A'} />
          ))}
        </g>

        {/* Basking Striped Garden Skink (Kadal Kebun) on Mossy River Stone */}
        <g transform="translate(765, 1320)">
          <ellipse cx="0" cy="34" rx="158" ry="44" fill={GHIBLI_CEL_SHADOW} />
          <path
            d="M -145 14 Q -135 -36 0 -38 Q 135 -36 150 18 Q 115 48 0 46 Q -120 48 -145 14 Z"
            fill="#94A3B8"
            stroke={GHIBLI_INK}
            strokeWidth="4"
          />
          {/* Light dorsal stone highlight & moss corner */}
          <ellipse cx="-25" cy="-12" rx="95" ry="18" fill="#CBD5E1" opacity="0.65" />
          <ellipse cx="-102" cy="18" rx="34" ry="14" fill="#15803D" opacity="0.58" />
          {/* Detailed Lizard Anatomy: legs, slender striped body, tapering tail & snout */}
          <g transform="translate(-8, -18)">
            <line x1="-22" y1="6" x2="-34" y2="20" stroke="#15803D" strokeWidth="6" strokeLinecap="round" />
            <line x1="22" y1="8" x2="32" y2="22" stroke="#15803D" strokeWidth="6" strokeLinecap="round" />
            <path d="M -52 2 Q -12 -14 26 2 Q 62 12 96 -6" stroke="#15803D" strokeWidth="13" strokeLinecap="round" fill="none" />
            <path d="M -46 0 Q -12 -12 24 0" stroke="#84CC16" strokeWidth="4.5" strokeLinecap="round" fill="none" />
            <ellipse cx="-54" cy="-1" rx="14" ry="9" fill="#22C55E" stroke={GHIBLI_INK} strokeWidth="2.5" />
            <circle cx="-58" cy="-3" r="2.5" fill="#0F172A" />
          </g>
        </g>

        {/* Gnarled Indonesian Banyan Tree (Pohon Beringin) with Hanging Aerial Roots & Scalloped Canopy */}
        <g transform="translate(0, 235)">
          {/* Vertical Hanging Aerial Roots (Akar Gantung) */}
          {[
            [175, 485, 690],
            [205, 470, 640],
            [620, 445, 620],
          ].map(([rx, ry1, ry2], idx) => (
            <path
              key={idx}
              d={`M ${rx} ${ry1} Q ${rx + (idx % 2 === 0 ? 10 : -8)} ${(ry1 + ry2) / 2} ${rx} ${ry2}`}
              stroke="#78350F"
              strokeWidth="7"
              fill="none"
              strokeLinecap="round"
              opacity="0.72"
            />
          ))}
          {/* Main Branch & Sub-boughs with Bark Striations */}
          <path d="M -35 555 Q 315 470 675 505 Q 860 475 1045 415" stroke="#78350F" strokeWidth="38" strokeLinecap="round" fill="none" />
          <path d="M 380 492 Q 520 345 755 275" stroke="#78350F" strokeWidth="24" strokeLinecap="round" fill="none" />
          <path d="M -10 555 Q 315 480 650 508" stroke="#92400E" strokeWidth="10" strokeLinecap="round" fill="none" opacity="0.6" />

          {/* Multi-layered Scalloped Canopy Leaf Clusters (deep shade -> sunlit lime!) */}
          <g fill="#15803D">
            <ellipse cx="145" cy="415" rx="135" ry="95" />
            <ellipse cx="305" cy="445" rx="125" ry="88" />
            <ellipse cx="515" cy="365" rx="145" ry="98" />
            <ellipse cx="810" cy="330" rx="138" ry="92" />
          </g>
          <g fill="#22C55E">
            <ellipse cx="185" cy="375" rx="115" ry="82" />
            <ellipse cx="475" cy="325" rx="130" ry="88" />
            <ellipse cx="755" cy="295" rx="122" ry="82" />
          </g>
          <g fill="#4ADE80" opacity="0.78">
            <ellipse cx="220" cy="340" rx="76" ry="48" />
            <ellipse cx="505" cy="285" rx="92" ry="54" />
            <ellipse cx="790" cy="255" rx="88" ry="52" />
          </g>

          {/* Perched Colorful Indonesian Wild Songbirds (Kutilang/Pipit/Jalak) */}
          {[
            { x: 310, y: 455, color: '#FACC15', chest: '#EF4444' },
            { x: 565, y: 412, color: '#38BDF8', chest: '#F8FAFC' },
            { x: 750, y: 242, color: '#F97316', chest: '#FEF08A' },
          ].map((b, idx) => (
            <g key={idx} transform={`translate(${b.x}, ${b.y + birdBob * (idx % 2 === 0 ? 1 : -1)})`}>
              {/* Bird perched claws */}
              <line x1="-4" y1="14" x2="-6" y2="26" stroke={GHIBLI_INK} strokeWidth="3" />
              <line x1="6" y1="14" x2="8" y2="26" stroke={GHIBLI_INK} strokeWidth="3" />
              {/* Fanned tail feathers */}
              <polygon points="-22,2 -46,-8 -42,10" fill={b.color} stroke={GHIBLI_INK} strokeWidth="2.5" />
              <ellipse cx="0" cy="0" rx="25" ry="17" fill={b.color} stroke={GHIBLI_INK} strokeWidth="3" />
              <ellipse cx="6" cy="4" rx="14" ry="10" fill={b.chest} />
              <circle cx="21" cy="-12" r="14" fill={b.color} stroke={GHIBLI_INK} strokeWidth="3" />
              <polygon points="34,-14 48,-10 34,-6" fill="#F59E0B" stroke={GHIBLI_INK} strokeWidth="1.5" />
              <circle cx="25" cy="-14" r="3.5" fill="#0F172A" />
              <circle cx="26" cy="-15" r="1.2" fill="#FFFFFF" />
              <path d={`M -12 0 Q -26 ${-16 + wingFlap} -38 -4`} stroke={b.color} strokeWidth="8" strokeLinecap="round" fill="none" />
            </g>
          ))}
        </g>
      </g>
    );
  }

  return (
    <g>
      <ellipse cx="980" cy="240" rx="95" ry="38" transform="rotate(-24 980 240)" fill="#4ADE80" opacity="0.72" />
    </g>
  );
};

/**
 * S09: Paradoks Racun Kimia (11.0s — BACKGROUND_EXTRAS: npc_dodi spraying by city canal)
 * Vertical contrast without harsh split: sunny park canopy & flying birds upper third
 * stepping down across bridge railing & sidewalk to pesticide sprayer, bait boxes & murky culvert water.
 */
const renderS09RacunKimia = ({ layer, frame, uid, figuransNode }: CozyLayerProps) => {
  const waveShift = Math.sin(frame * 0.14) * 10;

  if (layer === 'far') {
    return (
      <g>
        <linearGradient id={`${uid}_vert`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="38%" stopColor="#BAE6FD" />
          <stop offset="56%" stopColor="#94A3B8" />
          <stop offset="100%" stopColor="#1E293B" />
        </linearGradient>
        <rect width="1080" height="1920" fill={`url(#${uid}_vert)`} />
        {/* Upper sunlit city park treetops & birds */}
        <path d="M -20 680 Q 180 510 390 615 Q 610 495 830 620 Q 980 545 1100 665 L 1100 940 L -20 940 Z" fill="#15803D" opacity="0.58" />
        {[
          [220, 310],
          [480, 250],
          [790, 330],
        ].map(([bx, by], idx) => (
          <path
            key={idx}
            d={`M ${bx - 16} ${by} Q ${bx - 6} ${by - 12} ${bx} ${by - 3} Q ${bx + 6} ${by - 12} ${bx + 16} ${by}`}
            stroke="#0F172A"
            strokeWidth="3.5"
            fill="none"
          />
        ))}
      </g>
    );
  }

  if (layer === 'mid') {
    return (
      <g>
        {/* Concrete Sidewalk Ledge & Bridge Guardrail Dividing Park Above and Canal Below */}
        <rect x="0" y="750" width="1080" height="320" fill="#94A3B8" stroke={GHIBLI_INK} strokeWidth="3.5" />
        <rect x="0" y="715" width="1080" height="18" fill="#CBD5E1" stroke={GHIBLI_INK} strokeWidth="3" />
        {[120, 340, 560, 780, 960].map((px) => (
          <rect key={px} x={px} y="733" width="22" height="58" fill="#64748B" stroke={GHIBLI_INK} strokeWidth="2.5" />
        ))}

        {/* Concrete Sidewalk Slab Edge */}
        <rect x="0" y="1055" width="1080" height="42" fill="#CBD5E1" stroke={GHIBLI_INK} strokeWidth="3.5" />
        {/* Concrete Storm Drain Culvert Walls Below */}
        <rect x="0" y="1097" width="1080" height="823" fill="#475569" stroke={GHIBLI_INK} strokeWidth="4" />

        {/* Pest-Control Worker Figuran (npc_dodi) standing beside sprayer on sidewalk */}
        {figuransNode}

        {/* Murky Toxic Teal-Olive Runoff Stream */}
        <path
          d={`M 0 1255 Q 280 ${1230 + waveShift} 540 1260 T 1080 ${1240 - waveShift} L 1080 1920 L 0 1920 Z`}
          fill="#0F766E"
          stroke="#5EEAD4"
          strokeWidth="5"
          opacity="0.92"
        />
        {/* Floating Chemical Foam Streaks */}
        <ellipse cx={290 + waveShift * 2} cy="1385" rx="88" ry="12" fill="#99F6E4" opacity="0.28" />
        <ellipse cx={740 - waveShift * 2} cy="1440" rx="110" ry="14" fill="#99F6E4" opacity="0.22" />

        {/* Yellow Molded HDPE Pesticide Sprayer Tank + Coiled Hose + Wand */}
        <g transform="translate(325, 1025)">
          <ellipse cx="0" cy="84" rx="108" ry="18" fill={GHIBLI_CEL_SHADOW} />
          <rect x="-74" y="-128" width="148" height="202" rx="22" fill="#FACC15" stroke={GHIBLI_INK} strokeWidth="4.5" />
          <rect x="-32" y="-158" width="64" height="34" rx="6" fill="#334155" stroke={GHIBLI_INK} strokeWidth="3.5" />
          <line x1="-18" y1="-168" x2="18" y2="-168" stroke="#0F172A" strokeWidth="10" strokeLinecap="round" />
          {/* Hazard Band */}
          <rect x="-74" y="-52" width="148" height="66" fill="#1C1917" />
          <text x="0" y="-10" fill="#FACC15" fontSize="22" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
            PESTISIDA
          </text>
          {/* Coiled Pressure Hose + Metallic Spray Wand Aiming Into Drain */}
          <path d="M 74 -48 Q 135 -60 165 -8 Q 192 42 238 68" stroke="#0F172A" strokeWidth="8" fill="none" strokeLinecap="round" />
          <line x1="238" y1="68" x2="275" y2="95" stroke="#94A3B8" strokeWidth="6" strokeLinecap="round" />
          <polygon points="275,95 330,132 305,152" fill="#99F6E4" opacity="0.32" />
        </g>

        {/* Tamper-Proof Red Bait Station Box Right with Crisp Vector Skull */}
        <g transform="translate(765, 1075)">
          <rect x="-145" y="-55" width="290" height="128" rx="12" fill="#DC2626" stroke="#FEF08A" strokeWidth="5" />
          {/* Clean Vector Skull Badge */}
          <g transform="translate(-78, 8)">
            <circle cx="0" cy="-4" r="24" fill="#FFFBEB" />
            <rect x="-11" y="10" width="22" height="14" rx="4" fill="#FFFBEB" />
            <circle cx="-8" cy="-5" r="4.5" fill="#0F172A" />
            <circle cx="8" cy="-5" r="4.5" fill="#0F172A" />
            <polygon points="-3,4 3,4 0,9" fill="#0F172A" />
          </g>
          <text x="40" y="18" fill="#FFFFFF" fontSize="26" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
            AWAS RACUN
          </text>
        </g>
      </g>
    );
  }

  return <g />;
};

/**
 * S10: Konklusi Penjaga Peradaban (9.0s — pure golden-hour reflection)
 * Precision mitered oak window casing looking over terracotta rooftops & antennas;
 * dusty pawprints catching warm sunset glow toward single gleaming cat bell collar.
 */
const renderS10KonklusiWindowsill = ({ layer, frame, uid }: CozyLayerProps) => {
  const curtainWave = Math.sin(frame * 0.065) * 16;
  const bellGlint = 0.65 + 0.35 * Math.sin(frame * 0.14);

  if (layer === 'far') {
    return (
      <g>
        <linearGradient id={`${uid}_sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7C2D12" />
          <stop offset="48%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#FEF3C7" />
        </linearGradient>
        <rect width="1080" height="1920" fill={`url(#${uid}_sky)`} />
        <circle cx="620" cy="510" r="112" fill="#FEF08A" opacity="0.88" />
        <circle cx="620" cy="510" r="175" fill="#FDE68A" opacity="0.22" />
        <ellipse cx="290" cy="390" rx="185" ry="42" fill="#FECACA" opacity="0.72" />
        <ellipse cx="785" cy="325" rx="205" ry="48" fill="#FDE68A" opacity="0.78" />

        {/* Layered Indonesian Terracotta Genteng Rooftops + Bamboo TV Antennas */}
        <g opacity="0.74">
          <line x1="335" y1="745" x2="335" y2="625" stroke="#451A03" strokeWidth="4" />
          <line x1="312" y1="645" x2="358" y2="645" stroke="#451A03" strokeWidth="3" />
          <line x1="785" y1="765" x2="785" y2="655" stroke="#451A03" strokeWidth="4" />
          <line x1="762" y1="675" x2="808" y2="675" stroke="#451A03" strokeWidth="3" />
          <path d="M -10 865 L 185 755 L 385 845 L 590 745 L 820 845 L 1090 760 L 1090 1240 L -10 1240 Z" fill="#9A3412" />
          <path d="M -10 925 L 250 825 L 510 915 L 770 815 L 1090 920 L 1090 1240 L -10 1240 Z" fill="#7C2D12" />
        </g>
      </g>
    );
  }

  if (layer === 'mid') {
    return (
      <g>
        {/* Jati Wooden Window Casing Left / Right / Top Header */}
        <rect x="0" y="0" width="92" height="1920" fill="#78350F" stroke={GHIBLI_INK} strokeWidth="3.5" />
        <rect x="988" y="0" width="92" height="1920" fill="#78350F" stroke={GHIBLI_INK} strokeWidth="3.5" />
        <rect x="0" y="0" width="1080" height="215" fill="#78350F" stroke={GHIBLI_INK} strokeWidth="3.5" />
        {/* Brass Window Casement Latch on Left Frame */}
        <rect x="64" y="695" width="22" height="58" rx="4" fill="#FACC15" stroke={GHIBLI_INK} strokeWidth="2.5" />

        {/* Warm Sunlit Oak Windowsill Plank + Wall Below */}
        <rect x="0" y="1090" width="1080" height="68" fill="#B45309" stroke={GHIBLI_INK} strokeWidth="5" />
        <line x1="120" y1="1122" x2="960" y2="1122" stroke="#92400E" strokeWidth="3" opacity="0.55" />
        <rect x="0" y="1158" width="1080" height="762" fill="#451A03" />
        <ellipse cx="540" cy="1122" rx="380" ry="24" fill="#FEF08A" opacity="0.28" />

        {/* Faint Dusty Feline Pawprints Leading to Bell Collar */}
        {[240, 328, 420].map((px, idx) => (
          <g key={idx} transform={`translate(${px}, ${1122 + (idx % 2) * 8})`} fill="#FEF3C7" opacity="0.46">
            <ellipse cx="0" cy="0" rx="11" ry="8" />
            <circle cx="-10" cy="-12" r="4" />
            <circle cx="0" cy="-15" r="4" />
            <circle cx="10" cy="-12" r="4" />
          </g>
        ))}

        {/* Gleaming Red Leather Cat Bell Collar on Wood */}
        <g transform="translate(595, 1078)">
          <ellipse cx="0" cy="18" rx="76" ry="14" fill={GHIBLI_CEL_SHADOW} />
          <path d="M -56 0 Q 0 -24 56 0 Q 34 22 -34 18 Z" fill="none" stroke="#DC2626" strokeWidth="14" strokeLinecap="round" />
          <circle cx="0" cy="-2" r="6" fill="#CBD5E1" stroke="#475569" strokeWidth="2" />
          <circle cx="0" cy="15" r="20" fill="#FACC15" stroke="#B45309" strokeWidth="4" />
          <circle cx="-6" cy="9" r="6" fill="#FFFFFF" opacity={bellGlint} />
          <circle cx="0" cy="15" r="42" fill="#FEF08A" opacity={bellGlint * 0.24} />
        </g>
      </g>
    );
  }

  return (
    <g>
      <path
        d={`M 0 0 L 210 0 Q ${245 + curtainWave} 640 ${185 + curtainWave * 0.7} 1260 L 0 1260 Z`}
        fill="#FFFBEB"
        opacity="0.52"
      />
    </g>
  );
};

/**
 * S11: Outro Debat CTA (8.5s — pure reflective choice tableau)
 * Precision cozy Indonesian sunset terrace: twilight neighbor rooftops behind veranda rail,
 * pleated glowing garden lanterns on braided cord, oak table plank texture, sculpted ceramic MEONG bowl & detailed golden bird feather.
 */
const renderS11OutroCta = ({ layer, frame, uid }: CozyLayerProps) => {
  const glowPulse = 0.72 + 0.28 * Math.sin(frame * 0.14);
  const vineSway = Math.sin(frame * 0.07) * 7.5;

  if (layer === 'far') {
    return (
      <g>
        <linearGradient id={`${uid}_sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1E3A8A" />
          <stop offset="52%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#FEF3C7" />
        </linearGradient>
        <rect width="1080" height="1920" fill={`url(#${uid}_sky)`} />
        {/* Twilight Neighborhood Rooftop Skyline & Veranda Cord */}
        <path
          d="M -20 920 L 140 835 L 360 915 L 610 830 L 860 910 L 1100 845 L 1100 1120 L -20 1120 Z"
          fill="#1E293B"
          opacity="0.45"
        />
        <path d="M 40 535 Q 540 620 1040 535" stroke="#451A03" strokeWidth="4" fill="none" />
        {/* Pleated Bamboo/Paper Warm Garden Lanterns */}
        {[220, 860].map((lx, idx) => (
          <g key={idx} transform={`translate(${lx}, 660)`}>
            <line x1="0" y1="-88" x2="0" y2="-45" stroke="#451A03" strokeWidth="4" />
            <circle cx="0" cy="0" r="95" fill="#F59E0B" opacity={0.28 * glowPulse} />
            <rect x="-24" y="-48" width="48" height="12" rx="3" fill="#451A03" />
            <rect x="-28" y="-36" width="56" height="76" rx="14" fill="#FEF08A" stroke={GHIBLI_INK} strokeWidth="3.5" />
            <line x1="-26" y1="-10" x2="26" y2="-10" stroke="#D97706" strokeWidth="2.5" opacity="0.6" />
            <line x1="-26" y1="14" x2="26" y2="14" stroke="#D97706" strokeWidth="2.5" opacity="0.6" />
            <rect x="-22" y="40" width="44" height="10" rx="3" fill="#451A03" />
          </g>
        ))}
      </g>
    );
  }

  if (layer === 'mid') {
    return (
      <g>
        {/* Veranda Wooden Railing behind tabletop */}
        <rect x="0" y="975" width="1080" height="20" fill="#78350F" stroke={GHIBLI_INK} strokeWidth="3" />
        {[110, 310, 540, 770, 970].map((rx) => (
          <rect key={rx} x={rx} y="995" width="18" height="75" fill="#451A03" />
        ))}

        {/* Crafted Oak Terrace Table with Horizontal Planks & Woodgrain */}
        <rect x="0" y="1062" width="1080" height="858" fill="#92400E" stroke={GHIBLI_INK} strokeWidth="5" />
        <rect x="0" y="1062" width="1080" height="32" fill="#B45309" stroke={GHIBLI_INK} strokeWidth="3" />
        {[1225, 1410].map((py) => (
          <line key={py} x1="0" y1={py} x2="1080" y2={py} stroke="#78350F" strokeWidth="4" opacity="0.5" />
        ))}
        {/* Potted Herb/Fern Edge Left Table Corner */}
        <g transform="translate(86, 1045)">
          <polygon points="-38,0 38,0 28,54 -28,54" fill="#C2410C" stroke={GHIBLI_INK} strokeWidth="3.5" />
          <ellipse cx="-18" cy="-24" rx="28" ry="18" fill="#15803D" />
          <ellipse cx="14" cy="-32" rx="26" ry="18" fill="#22C55E" />
        </g>

        {/* Left: Glazed Cream Ceramic Cat Bowl ("MEONG" + Gloss Rim) */}
        <g transform="translate(340, 1085)">
          <ellipse cx="0" cy="38" rx="118" ry="24" fill={GHIBLI_CEL_SHADOW} />
          <path d="M -94 -18 L 94 -18 L 80 35 Q 0 54 -80 35 Z" fill="#FFFBEB" stroke={GHIBLI_INK} strokeWidth="4.5" />
          <ellipse cx="0" cy="-18" rx="94" ry="26" fill="#FDE68A" stroke={GHIBLI_INK} strokeWidth="4.5" />
          <ellipse cx="0" cy="-15" rx="76" ry="16" fill="#F59E0B" opacity="0.28" />
          <text x="0" y="18" fill="#B45309" fontSize="22" fontWeight="900" textAnchor="middle" fontFamily="sans-serif" letterSpacing="1">
            MEONG
          </text>
        </g>

        {/* Right: Detailed Golden-Lit Wild Bird Feather with Rachis Quill & Notched Barb Vanes */}
        <g transform="translate(745, 1082) rotate(-12)">
          <ellipse cx="0" cy="24" rx="130" ry="20" fill={GHIBLI_CEL_SHADOW} />
          <ellipse cx="0" cy="0" rx="138" ry="50" fill="#FEF08A" opacity={0.28 * glowPulse} />
          <path
            d="M -112 8 Q -42 -26 8 -20 L 22 -32 L 30 -18 Q 75 -16 116 -4 Q 65 14 14 16 L 4 28 L -6 16 Q -62 18 -112 8 Z"
            fill="#FACC15"
            stroke="#B45309"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          {/* Curved Quill Shaft (Rachis) */}
          <path d="M -128 14 Q -10 -4 108 -4" stroke="#FFFBEB" strokeWidth="5" fill="none" strokeLinecap="round" />
        </g>
      </g>
    );
  }

  return (
    <g>
      <g transform={`translate(-10, 0) rotate(${vineSway * 0.4})`}>
        <ellipse cx="85" cy="160" rx="75" ry="30" fill="#15803D" opacity="0.82" />
        <ellipse cx="145" cy="215" rx="65" ry="26" fill="#22C55E" opacity="0.72" />
      </g>
      <g transform={`translate(1090, 0) rotate(${-vineSway * 0.4})`}>
        <ellipse cx="-85" cy="170" rx="75" ry="30" fill="#15803D" opacity="0.82" />
        <ellipse cx="-145" cy="225" rx="65" ry="26" fill="#22C55E" opacity="0.72" />
      </g>
    </g>
  );
};

export const renderKucingPart2 = (
  sceneId: string,
  props: CozyLayerProps
): React.ReactNode | null => {
  switch (sceneId) {
    case 's07_wabah_kota_hujan':
      return renderS07WabahHujan(props);
    case 's08_plot_twist_burung_selamat':
      return renderS08BurungSelamat(props);
    case 's09_paradoks_racun_kimia':
      return renderS09RacunKimia(props);
    case 's10_konklusi_penjaga_peradaban':
      return renderS10KonklusiWindowsill(props);
    case 's11_outro_debat_cta':
      return renderS11OutroCta(props);
    default:
      return null;
  }
};
