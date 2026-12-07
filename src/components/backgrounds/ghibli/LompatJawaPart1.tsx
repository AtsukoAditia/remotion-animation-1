import React from 'react';
import { interpolate } from 'remotion';
import { GHIBLI_CEL_SHADOW, GHIBLI_INK, GhibliCumulus } from './GhibliPrimitives';
import { GhibliWargaPerson, WargaPersonSpec } from './WargaCrowd';

export interface LompatLayerProps {
  layer: 'far' | 'mid' | 'fore';
  frame: number;
  fps: number;
  durationInFrames: number;
  uid: string;
}

/**
 * S01: Hook Lompat Jawa (6.5s — WITH_CHARACTER: mc_adit warmup_stretch_point)
 * Sunny Indonesian town square (alun-alun), town clock 15:59 ticking toward 16:00,
 * faint Java map sky wash, chalk line arrow pointing to Australia & scattered flip-flops.
 */
const renderS01HookLompatJawa = ({ layer, frame, fps, uid }: LompatLayerProps) => {
  const drift = (frame * 0.4) % 1320;
  const minHandDeg = -6 + Math.min(6, (frame / (fps * 6.5)) * 6);
  const sway = Math.sin(frame * 0.08) * 4;

  if (layer === 'far') {
    return (
      <g>
        <linearGradient id={`${uid}_sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1D6FA5" />
          <stop offset="52%" stopColor="#38BDF8" />
          <stop offset="86%" stopColor="#FDE68A" />
          <stop offset="100%" stopColor="#FEF3C7" />
        </linearGradient>
        <rect width="1080" height="1920" fill={`url(#${uid}_sky)`} />
        <circle cx="845" cy="310" r="88" fill="#FEF08A" opacity="0.88" />
        <GhibliCumulus x={drift - 160} y={240} scale={0.95} tone="day" />
        <GhibliCumulus x={((drift + 580) % 1320) - 160} y={380} scale={0.72} tone="day" />

        {/* Subtle translucent painted Java Island silhouette hovering across lower sky */}
        <path
          d="M 160 660 Q 340 620 560 645 Q 760 630 920 675 Q 890 735 710 725 Q 490 745 270 715 Q 170 705 160 660 Z"
          fill="#FEF9C3"
          opacity="0.22"
          stroke="#FFFBEB"
          strokeWidth="3"
        />

        {/* Distant Indonesian alun-alun hills, mosque dome & tropical shophouses */}
        <path
          d="M -20 980 Q 210 860 460 950 Q 720 845 1100 960 L 1100 1200 L -20 1200 Z"
          fill="#4ADE80"
          opacity="0.42"
        />
        <g transform="translate(860, 910)" opacity="0.58" fill="#1E3A8A">
          <rect x="-75" y="45" width="150" height="110" rx="6" />
          <path d="M -52 45 Q 0 -22 52 45 Z" fill="#0F766E" />
          <circle cx="0" cy="-14" r="6" fill="#FACC15" />
        </g>
        <polygon points="620,0 1050,0 710,1650 185,1650" fill="#FEF08A" opacity="0.16" />
      </g>
    );
  }

  if (layer === 'mid') {
    return (
      <g>
        {/* Alun-Alun Trees Left & Right framing square */}
        <g>
          <ellipse cx="120" cy="950" rx="140" ry="110" fill="#15803D" />
          <ellipse cx="160" cy="910" rx="95" ry="75" fill="#22C55E" />
          <ellipse cx="975" cy="940" rx="145" ry="115" fill="#15803D" />
          <ellipse cx="930" cy="900" rx="96" ry="78" fill="#4ADE80" opacity="0.72" />
        </g>

        {/* Indonesian Town Square Stone Plaza Ground */}
        <rect x="0" y="1080" width="1080" height="840" fill="#E7E5E4" />
        <rect x="0" y="1080" width="1080" height="24" fill="#CBD5E1" stroke={GHIBLI_INK} strokeWidth="2.5" />
        <g stroke="#CBD5E1" strokeWidth="2.5" opacity="0.7">
          <line x1="0" y1="1200" x2="1080" y2="1200" />
          <line x1="0" y1="1340" x2="1080" y2="1340" />
          <line x1="200" y1="1104" x2="80" y2="1920" />
          <line x1="540" y1="1104" x2="540" y2="1920" />
          <line x1="880" y1="1104" x2="1000" y2="1920" />
        </g>

        {/* Town Square Clock Tower Left showing 15:59 */}
        <g transform="translate(215, 760)">
          <ellipse cx="0" cy="360" rx="85" ry="18" fill={GHIBLI_CEL_SHADOW} />
          <rect x="-56" y="-85" width="112" height="440" rx="8" fill="#FFFBEB" stroke={GHIBLI_INK} strokeWidth="4" />
          <polygon points="-72,-85 0,-155 72,-85" fill="#DC2626" stroke={GHIBLI_INK} strokeWidth="4" />
          <circle cx="0" cy="18" r="46" fill="#FFFFFF" stroke={GHIBLI_INK} strokeWidth="4" />
          {/* Hour hand ~4, Minute hand sweeping toward 12 (15:59 -> 16:00) */}
          <line x1="0" y1="18" x2="18" y2="30" stroke="#0F172A" strokeWidth="5.5" strokeLinecap="round" />
          <g transform={`translate(0, 18) rotate(${minHandDeg})`}>
            <line x1="0" y1="0" x2="0" y2="-32" stroke="#DC2626" strokeWidth="4.5" strokeLinecap="round" />
          </g>
          <circle cx="0" cy="18" r="5" fill="#0F172A" />
          <rect x="-46" y="84" width="92" height="32" rx="6" fill="#0F172A" />
          <text x="0" y="107" fill="#FACC15" fontSize="22" fontWeight="900" textAnchor="middle" fontFamily="monospace">
            15:59
          </text>
        </g>

        {/* Chalk Arrow & Cartoon Doodle "AUSTRALIA" on Plaza Floor */}
        <g transform="translate(540, 1345)" opacity="0.88">
          <path
            d="M -290 -10 Q -80 28 195 16"
            fill="none"
            stroke="#0284C7"
            strokeWidth="8"
            strokeDasharray="16 10"
            strokeLinecap="round"
          />
          <polygon points="225,16 175,-6 184,36" fill="#0284C7" />
          {/* Chalk outline of Australia on right ground */}
          <path
            d="M 248 -18 L 288 -26 L 332 -8 L 326 28 L 284 34 L 252 16 Z"
            fill="rgba(250, 204, 21, 0.35)"
            stroke="#B45309"
            strokeWidth="3.5"
            strokeDasharray="6 4"
          />
          <text x="290" y="56" fill="#B45309" fontSize="19" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
            AUSTRALIA
          </text>
        </g>

        {/* Lively Town Square Citizens Warming Up & Watching the Clock */}
        <g>
          {(
            [
              { x: 350, y: 1075, scale: 0.92, shirt: '#EF4444', headwear: 'cap', pose: 'wave', facing: -1 },
              { x: 430, y: 1068, scale: 0.88, shirt: '#EC4899', headwear: 'hijab', pose: 'stand', facing: 1 },
              { x: 655, y: 1070, scale: 0.9, shirt: '#0EA5E9', headwear: 'none', pose: 'wave', facing: -1 },
              { x: 745, y: 1078, scale: 0.94, shirt: '#F59E0B', headwear: 'peci', pose: 'stand', facing: 1 },
              { x: 845, y: 1066, scale: 0.86, shirt: '#16A34A', headwear: 'helmet', pose: 'wave', facing: -1 },
              { x: 935, y: 1076, scale: 0.92, shirt: '#8B5CF6', headwear: 'hijab', pose: 'stand', facing: -1 },
            ] as WargaPersonSpec[]
          ).map((w, idx) => (
            <GhibliWargaPerson
              key={idx}
              {...w}
              jumpOffsetY={Math.sin(frame * 0.14 + idx * 1.1) * 4}
            />
          ))}
        </g>
      </g>
    );
  }

  return (
    <g>
      {/* Scattered colorful flip-flops near curb & softly drifting foliage */}
      <g transform="translate(860, 1740) rotate(-24)">
        <ellipse cx="0" cy="0" rx="28" ry="62" fill="#0EA5E9" stroke={GHIBLI_INK} strokeWidth="3.5" />
        <path d="M -18 8 Q 0 -32 18 8" fill="none" stroke="#FFFFFF" strokeWidth="7" strokeLinecap="round" />
      </g>
      <g transform={`translate(-14, 180) rotate(${sway * 0.6})`}>
        <ellipse cx="75" cy="45" rx="95" ry="30" fill="#15803D" opacity="0.72" />
        <ellipse cx="120" cy="88" rx="78" ry="25" fill="#22C55E" opacity="0.62" />
      </g>
    </g>
  );
};

/**
 * S02: Aba-Aba Nasional (10.0s — NO_CHARACTER)
 * Indonesian sunset skyline, TOA loudspeaker horns, halted highway cars,
 * Gerobak Bakso turned OFF with closed lid, and live smartphone countdown 00:10 -> 00:01.
 */
const renderS02AbaAbaNasional = ({ layer, frame, fps, durationInFrames, uid }: LompatLayerProps) => {
  const p = Math.min(1, frame / Math.max(1, durationInFrames));
  const secLeft = Math.max(1, 10 - Math.floor(p * 10));
  const secText = `00:${String(secLeft).padStart(2, '0')}`;
  const bannerSway = Math.sin(frame * 0.14) * 5;
  const smokeFade = Math.max(0, 1 - frame / (fps * 3));

  if (layer === 'far') {
    return (
      <g>
        <linearGradient id={`${uid}_sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1E3A8A" />
          <stop offset="48%" stopColor="#F59E0B" />
          <stop offset="86%" stopColor="#FB923C" />
          <stop offset="100%" stopColor="#FEF3C7" />
        </linearGradient>
        <rect width="1080" height="1920" fill={`url(#${uid}_sky)`} />
        <circle cx="810" cy="390" r="95" fill="#FEF08A" opacity="0.86" />
        <GhibliCumulus x={((frame * 0.35 + 160) % 1300) - 180} y={295} scale={0.92} tone="sunset" />
        {/* Panoramic city skyline -> village horizon */}
        <g fill="#334155" opacity="0.48">
          <rect x="70" y="640" width="85" height="280" />
          <rect x="175" y="590" width="95" height="330" />
          <rect x="295" y="670" width="75" height="250" />
        </g>
        <path
          d="M 420 920 Q 640 760 880 860 Q 980 810 1100 890 L 1100 1050 L 420 1050 Z"
          fill="#1E293B"
          opacity="0.45"
        />
      </g>
    );
  }

  if (layer === 'mid') {
    return (
      <g>
        {/* Utility Poles & Dual TOA Horn Loudspeakers Upper Left/Right */}
        {[175, 905].map((px, idx) => (
          <g key={idx} transform={`translate(${px}, 520)`}>
            <rect x="-12" y="-110" width="24" height="580" fill="#475569" stroke={GHIBLI_INK} strokeWidth="3.5" />
            <g transform={`scale(${idx === 0 ? 1 : -1}, 1)`}>
              <polygon points="10,-32 82,-64 82,22 10,-8" fill="#E2E8F0" stroke={GHIBLI_INK} strokeWidth="3.5" />
              <ellipse cx="82" cy="-21" rx="14" ry="43" fill="#CBD5E1" stroke={GHIBLI_INK} strokeWidth="3" />
            </g>
          </g>
        ))}

        {/* Elevated Highway / Toll Road Deck with Stopped Traffic */}
        <g transform="translate(0, 740)">
          <rect x="0" y="120" width="1080" height="72" fill="#64748B" stroke={GHIBLI_INK} strokeWidth="4" />
          <rect x="0" y="102" width="1080" height="20" fill="#94A3B8" stroke={GHIBLI_INK} strokeWidth="3" />
          {/* Stopped Cars with Red Brake Lights */}
          {[
            { x: 245, color: '#EF4444' },
            { x: 465, color: '#F8FAFC' },
            { x: 685, color: '#0EA5E9' },
            { x: 880, color: '#FACC15' },
          ].map((c, idx) => (
            <g key={idx} transform={`translate(${c.x}, 78)`}>
              <rect x="-65" y="-24" width="130" height="44" rx="12" fill={c.color} stroke={GHIBLI_INK} strokeWidth="3.5" />
              <path d="M -42 -24 L -24 -48 L 32 -48 L 48 -24 Z" fill="#BAE6FD" stroke={GHIBLI_INK} strokeWidth="3" />
              <circle cx="-42" cy="22" r="14" fill="#1E293B" />
              <circle cx="42" cy="22" r="14" fill="#1E293B" />
              <circle cx="-63" cy="-4" r="6" fill="#DC2626" />
            </g>
          ))}
        </g>

        {/* Ground Street Promenade */}
        <rect x="0" y="1050" width="1080" height="870" fill="#D6D3D1" />
        <rect x="0" y="1050" width="1080" height="24" fill="#A8A29E" stroke={GHIBLI_INK} strokeWidth="2.5" />

        {/* Gerobak Bakso Left with Turned-OFF Burner & TUTUP Sign */}
        <g transform="translate(310, 1210)">
          <ellipse cx="0" cy="145" rx="165" ry="22" fill={GHIBLI_CEL_SHADOW} />
          {/* Cart wheels */}
          <circle cx="-88" cy="108" r="36" fill="#1E293B" stroke="#0F172A" strokeWidth="5" />
          <circle cx="88" cy="108" r="36" fill="#1E293B" stroke="#0F172A" strokeWidth="5" />
          <rect x="-135" y="-120" width="270" height="215" rx="10" fill="#0284C7" stroke={GHIBLI_INK} strokeWidth="4.5" />
          <rect x="-115" y="-102" width="145" height="105" rx="6" fill="#BAE6FD" stroke={GHIBLI_INK} strokeWidth="3.5" />
          {/* Closed metal bakso broth pot + fading final steam */}
          <rect x="44" y="-65" width="76" height="68" rx="6" fill="#CBD5E1" stroke={GHIBLI_INK} strokeWidth="3" />
          <ellipse cx="82" cy="-65" rx="40" ry="9" fill="#94A3B8" stroke={GHIBLI_INK} strokeWidth="2.5" />
          {smokeFade > 0.05 && (
            <path d="M 82 -82 Q 72 -106 88 -126" stroke="#FFFFFF" strokeWidth="4" fill="none" opacity={smokeFade * 0.6} />
          )}
          {/* Top Sign & Hanging Closed Card */}
          <rect x="-150" y="-175" width="300" height="48" rx="8" fill="#FEF08A" stroke={GHIBLI_INK} strokeWidth="3.5" />
          <text x="0" y="-143" fill="#B91C1C" fontSize="21" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
            BAKSO · KOMPOR OFF
          </text>
        </g>

        {/* Tukang Bakso & Sidewalk Warga Listening to TOA Countdown */}
        <g>
          <GhibliWargaPerson
            x={115}
            y={1245}
            scale={1.38}
            shirt="#0369A1"
            headwear="cap"
            pose="stand"
            facing={1}
          />
          <GhibliWargaPerson
            x={525}
            y={1095}
            scale={0.95}
            shirt="#16A34A"
            headwear="helmet"
            pose="wave"
            facing={-1}
          />
          <GhibliWargaPerson
            x={605}
            y={1102}
            scale={0.92}
            shirt="#EC4899"
            headwear="hijab"
            pose="stand"
            facing={1}
          />
          <GhibliWargaPerson
            x={965}
            y={1100}
            scale={0.96}
            shirt="#F59E0B"
            headwear="peci"
            pose="wave"
            facing={-1}
          />
        </g>

        {/* Handheld Countdown Smartphone Right */}
        <g transform="translate(795, 1185) rotate(-5)">
          <ellipse cx="0" cy="160" rx="130" ry="20" fill={GHIBLI_CEL_SHADOW} />
          <rect x="-130" y="-190" width="260" height="360" rx="30" fill="#0F172A" stroke="#475569" strokeWidth="5" />
          <rect x="-112" y="-172" width="224" height="324" rx="20" fill="#FFFBEB" />
          <rect x="-92" y="-138" width="184" height="44" rx="8" fill="#DC2626" />
          <text x="0" y="-108" fill="#FFFFFF" fontSize="18" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
            ABA-ABA 16:00
          </text>
          <text x="0" y="10" fill="#0F172A" fontSize="64" fontWeight="900" textAnchor="middle" fontFamily="monospace">
            {secText}
          </text>
          <text x="0" y="88" fill="#0284C7" fontSize="20" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
            SIAP LOMPAT!
          </text>
        </g>
      </g>
    );
  }

  return (
    <g>
      {/* Overhead Power Lines & Fluttering Indonesian Red-White Street Pennants */}
      <path d="M -20 190 Q 540 245 1100 185" stroke="#1E293B" strokeWidth="4" fill="none" />
      {[120, 260, 400, 540, 680, 820, 960].map((px, idx) => (
        <polygon
          key={idx}
          points={`${px - 28},${205 + Math.sin(idx) * 14} ${px + 28},${205 + Math.sin(idx) * 14} ${px + bannerSway},${265 + Math.sin(idx) * 14}`}
          fill={idx % 2 === 0 ? '#EF4444' : '#FFFFFF'}
          opacity="0.88"
        />
      ))}
    </g>
  );
};

/**
 * S03: Jongkok Lompat (10.0s — WITH_CHARACTER: mc_adit squat_ready_then_jump_high)
 * Crowded Indonesian square silhouettes squatting together -> shooting skyward at 70% beatProgress!
 */
const renderS03JongkokLompat = ({ layer, frame, fps, durationInFrames, uid }: LompatLayerProps) => {
  const beatProg = Math.min(1, frame / Math.max(1, durationInFrames));
  const isJump = beatProg >= 0.7;
  const crowdJumpY = isJump
    ? -190 * Math.sin(Math.min(1, (beatProg - 0.7) / 0.2) * Math.PI * 0.65)
    : Math.min(1, beatProg / 0.25) * 32;
  const gust = Math.sin(frame * 0.28) * 14;
  const grassBend = isJump ? 28 : 8 + Math.sin(frame * 0.12) * 5;

  if (layer === 'far') {
    return (
      <g>
        <linearGradient id={`${uid}_sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0284C7" />
          <stop offset="56%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#E0F2FE" />
        </linearGradient>
        <rect width="1080" height="1920" fill={`url(#${uid}_sky)`} />
        {/* Towering bright Ghibli cumulus clouds */}
        <GhibliCumulus x={220} y={290} scale={1.35} tone="day" />
        <GhibliCumulus x={840} y={350} scale={1.15} tone="day" />
        <GhibliCumulus x={540} y={500} scale={1.45} tone="day" />
        <path d="M -20 980 Q 260 880 540 940 Q 820 875 1100 970 L 1100 1200 L -20 1200 Z" fill="#15803D" opacity="0.52" />
      </g>
    );
  }

  if (layer === 'mid') {
    return (
      <g>
        {/* Asphalt Public Square Ground */}
        <rect x="0" y="1030" width="1080" height="890" fill="#94A3B8" />
        <rect x="0" y="1030" width="1080" height="22" fill="#64748B" />
        <rect x="0" y="1220" width="1080" height="700" fill="#64748B" opacity="0.25" />

        {/* Dense 2-Row Indonesian Crowd Squatting Together -> Leaping Skyward Simultaneously! */}
        <g>
          {(
            [
              // Back row across entire square
              { x: 85, y: 1015, scale: 0.85, shirt: '#0EA5E9', headwear: 'cap', facing: 1 },
              { x: 185, y: 1012, scale: 0.85, shirt: '#EC4899', headwear: 'hijab', facing: -1 },
              { x: 285, y: 1018, scale: 0.86, shirt: '#FACC15', headwear: 'none', facing: 1 },
              { x: 385, y: 1014, scale: 0.84, shirt: '#16A34A', headwear: 'helmet', facing: 1 },
              { x: 695, y: 1014, scale: 0.84, shirt: '#EF4444', headwear: 'none', facing: -1 },
              { x: 795, y: 1018, scale: 0.86, shirt: '#8B5CF6', headwear: 'hijab', facing: -1 },
              { x: 895, y: 1012, scale: 0.85, shirt: '#F97316', headwear: 'peci', facing: 1 },
              { x: 995, y: 1015, scale: 0.85, shirt: '#14B8A6', headwear: 'cap', facing: -1 },
              // Mid-front row flanking Adit
              { x: 110, y: 1110, scale: 1.02, shirt: '#DC2626', headwear: 'none', facing: 1 },
              { x: 225, y: 1115, scale: 1.04, shirt: '#2563EB', headwear: 'peci', facing: 1 },
              { x: 340, y: 1108, scale: 1.0, shirt: '#DB2777', headwear: 'hijab', facing: 1 },
              { x: 740, y: 1108, scale: 1.0, shirt: '#15803D', headwear: 'helmet', facing: -1 },
              { x: 855, y: 1115, scale: 1.04, shirt: '#D97706', headwear: 'cap', facing: -1 },
              { x: 970, y: 1110, scale: 1.02, shirt: '#0284C7', headwear: 'none', facing: -1 },
            ] as WargaPersonSpec[]
          ).map((w, idx) => (
            <GhibliWargaPerson
              key={idx}
              {...w}
              pose={isJump ? 'jump' : 'squat'}
              jumpOffsetY={crowdJumpY + (isJump ? (idx % 3) * -12 : 0)}
            />
          ))}
        </g>

        {/* Neat Rows of Kicked-off Flip-Flops & Dust Burst at Takeoff */}
        {[160, 285, 795, 915].map((fx, idx) => (
          <g key={idx} transform={`translate(${fx}, 1365)`}>
            <ellipse cx="0" cy="0" rx="22" ry="11" fill={['#EF4444', '#0EA5E9', '#22C55E', '#FACC15'][idx]} stroke={GHIBLI_INK} strokeWidth="2.5" />
            <ellipse cx="30" cy="8" rx="22" ry="11" fill={['#EF4444', '#0EA5E9', '#22C55E', '#FACC15'][idx]} stroke={GHIBLI_INK} strokeWidth="2.5" />
          </g>
        ))}

        {isJump && (
          <g opacity={Math.max(0, 1 - (beatProg - 0.7) * 4)} fill="#F8FAFC">
            <ellipse cx="420" cy="1470" rx="95" ry="26" />
            <ellipse cx="660" cy="1470" rx="95" ry="26" />
            <ellipse cx="540" cy="1485" rx="140" ry="34" />
          </g>
        )}
      </g>
    );
  }

  return (
    <g>
      {/* Bending green square grass blades pushed outward by takeoff wind blast */}
      {[120, 260, 820, 960].map((gx, idx) => (
        <path
          key={idx}
          d={`M ${gx} 1920 Q ${gx + (idx < 2 ? -grassBend : grassBend)} 1720 ${gx + (idx < 2 ? -grassBend * 1.6 : grassBend * 1.6)} 1580`}
          stroke="#15803D"
          strokeWidth="12"
          fill="none"
          strokeLinecap="round"
          opacity="0.72"
        />
      ))}
      {isJump && (
        <ellipse cx={540 + gust * 0.2} cy="1660" rx="460" ry="60" fill="none" stroke="#FFFFFF" strokeWidth="5" opacity="0.35" />
      )}
    </g>
  );
};

/**
 * S04: Skala 16,8 Juta Ton (10.0s — NO_CHARACTER)
 * Epic aerial Ghibli Indonesian Archipelago map, glowing crowd halo lifting & slamming into Java
 * with bold golden downward 16,8 JUTA TON arrows and shockwave ring!
 */
const renderS04Skala16JutaTon = ({ layer, frame, fps, durationInFrames, uid }: LompatLayerProps) => {
  const beatProg = Math.min(1, frame / Math.max(1, durationInFrames));
  const slamProg = interpolate(beatProg, [0.42, 0.76], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const arrowY = interpolate(slamProg, [0, 1], [-185, 18]);
  const impactRingProg = Math.max(0, Math.min(1, (beatProg - 0.72) / 0.25));
  const cloudDrift = (frame * 4.5) % 1400;

  if (layer === 'far') {
    return (
      <g>
        <linearGradient id={`${uid}_sea`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0369A1" />
          <stop offset="52%" stopColor="#0EA5E9" />
          <stop offset="100%" stopColor="#38BDF8" />
        </linearGradient>
        <rect width="1080" height="1920" fill={`url(#${uid}_sea)`} />
        {/* Sunlit shimmering ocean ripples */}
        {[340, 620, 980, 1340, 1620].map((ry, idx) => (
          <ellipse
            key={idx}
            cx={240 + (idx % 3) * 260}
            cy={ry}
            rx="165"
            ry="18"
            fill="#BAE6FD"
            opacity="0.18"
          />
        ))}
      </g>
    );
  }

  if (layer === 'mid') {
    return (
      <g>
        {/* Indonesian Emerald Archipelago Islands (Sumatera tip, FULL JAVA center, Kalimantan & Bali-NTB) */}
        <g stroke="#14532D" strokeWidth="4" strokeLinejoin="round">
          {/* Sumatera southern tip left-top */}
          <path d="M -20 560 Q 110 610 175 790 L 95 850 Q 10 730 -20 670 Z" fill="#16A34A" />
          {/* Kalimantan southern coast top */}
          <path d="M 380 410 Q 560 365 735 425 L 710 615 Q 520 645 365 595 Z" fill="#15803D" />
          {/* Sulawesi outline hint top-right */}
          <path d="M 885 455 Q 985 415 1075 495 L 1045 640 Q 940 615 885 525 Z" fill="#16A34A" opacity="0.88" />
          {/* Bali & Nusa Tenggara eastern chain */}
          <ellipse cx="835" cy="955" rx="34" ry="18" fill="#22C55E" />
          <ellipse cx="920" cy="968" rx="46" ry="18" fill="#22C55E" />
          <ellipse cx="1025" cy="975" rx="52" ry="20" fill="#16A34A" />

          {/* PULAU JAWA HERO CENTERSTAGE */}
          <path
            d="M 155 880 Q 320 835 510 865 Q 675 845 785 905 Q 765 980 610 975 Q 410 995 215 955 Q 150 935 155 880 Z"
            fill="#22C55E"
            strokeWidth="5"
          />
          {/* Volcanic mountain highlights along Java spine */}
          <path d="M 240 915 Q 480 885 710 930" stroke="#4ADE80" strokeWidth="8" fill="none" opacity="0.72" />
        </g>

        {/* Millions of Tiny Citizen Dots Lifting & Slamming Across Java */}
        <g transform={`translate(0, ${-18 * (1 - slamProg)})`}>
          {[
            [215, 905, '#FEF08A'], [255, 892, '#FFFFFF'], [298, 912, '#EF4444'],
            [340, 888, '#FEF08A'], [382, 915, '#FFFFFF'], [425, 895, '#38BDF8'],
            [468, 918, '#FEF08A'], [510, 892, '#FFFFFF'], [552, 910, '#EF4444'],
            [595, 894, '#FEF08A'], [638, 916, '#FFFFFF'], [680, 902, '#FACC15'],
            [722, 922, '#FFFFFF'],
          ].map(([jx, jy, jcol], idx) => (
            <circle
              key={idx}
              cx={Number(jx)}
              cy={Number(jy)}
              r="7.5"
              fill={String(jcol)}
              stroke={GHIBLI_INK}
              strokeWidth="2"
            />
          ))}
        </g>

        {/* Glowing Population Force Ring Expanding on Impact */}
        {impactRingProg > 0.02 && (
          <g opacity={(1 - impactRingProg) * 0.88}>
            <ellipse
              cx="480"
              cy="915"
              rx={180 + impactRingProg * 420}
              ry={75 + impactRingProg * 195}
              fill="none"
              stroke="#FEF08A"
              strokeWidth="8"
            />
            <ellipse
              cx="480"
              cy="915"
              rx={110 + impactRingProg * 300}
              ry={45 + impactRingProg * 130}
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="5"
            />
          </g>
        )}

        {/* Golden Downward Force Arrows + 16,8 JUTA TON Callout */}
        <g transform={`translate(480, ${750 + arrowY})`}>
          {[-175, 0, 175].map((ax, idx) => (
            <g key={idx} transform={`translate(${ax}, 0)`}>
              <rect x="-22" y="-120" width="44" height="125" rx="10" fill="#FACC15" stroke={GHIBLI_INK} strokeWidth="4" />
              <polygon points="-52,0 52,0 0,68" fill="#F59E0B" stroke={GHIBLI_INK} strokeWidth="4" strokeLinejoin="round" />
            </g>
          ))}
          <rect x="-235" y="-215" width="470" height="76" rx="18" fill="rgba(15, 23, 42, 0.88)" stroke="#FEF08A" strokeWidth="4" />
          <text x="0" y="-167" fill="#FACC15" fontSize="36" fontWeight="900" textAnchor="middle" fontFamily="sans-serif" letterSpacing="1.5">
            16,8 JUTA TON ↓
          </text>
        </g>
      </g>
    );
  }

  return (
    <g>
      {/* Fast-passing translucent aerial white clouds */}
      <g opacity="0.55">
        <GhibliCumulus x={cloudDrift - 240} y={240} scale={1.1} tone="day" />
        <GhibliCumulus x={1280 - cloudDrift} y={1380} scale={1.3} tone="day" />
      </g>
    </g>
  );
};

/**
 * S05: Halu Kanguru (10.0s — WITH_CHARACTER: mc_adit chill_sunglasses_coffee_cheers)
 * Pastel daydream sky, Java surfing waves past Sydney Opera House silhouette,
 * sunny meadow with SYDNEY 5 KM sign, and friendly Ghibli Kangaroo toasting coffee!
 */
const renderS05HaluKanguru = ({ layer, frame, uid }: LompatLayerProps) => {
  const surfBob = Math.sin(frame * 0.14) * 10;
  const rooCheers = Math.sin(frame * 0.14) * 5;

  if (layer === 'far') {
    return (
      <g>
        <linearGradient id={`${uid}_dream`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="48%" stopColor="#FBCFE8" />
          <stop offset="100%" stopColor="#FEF3C7" />
        </linearGradient>
        <rect width="1080" height="1920" fill={`url(#${uid}_dream)`} />
        <GhibliCumulus x={((frame * 0.3 + 220) % 1300) - 180} y={260} scale={0.95} tone="sunset" />

        {/* Sydney Opera House White Shells Silhouette Right Horizon */}
        <g transform="translate(825, 860)" fill="#FFFBEB" stroke="#94A3B8" strokeWidth="3" opacity="0.88">
          <path d="M -95 40 Q -65 -55 -25 40 Z" />
          <path d="M -38 40 Q 8 -82 48 40 Z" />
          <path d="M 35 40 Q 75 -45 108 40 Z" />
          <rect x="-110" y="40" width="235" height="22" fill="#CBD5E1" />
        </g>

        {/* Cartoon Pulau Jawa Surfing on Ocean Wave Toward Sydney */}
        <g transform={`translate(340, ${780 + surfBob}) rotate(-6)`}>
          <path d="M -140 55 Q 0 18 145 55 Q 65 88 -65 84 Z" fill="#0EA5E9" stroke="#FFFFFF" strokeWidth="4" />
          <path
            d="M -115 24 Q -30 -4 55 12 Q 115 6 135 28 Q 95 54 -15 50 Q -95 56 -115 24 Z"
            fill="#22C55E"
            stroke={GHIBLI_INK}
            strokeWidth="4"
          />
        </g>
      </g>
    );
  }

  if (layer === 'mid') {
    return (
      <g>
        {/* Sunny Dream Meadow Ground */}
        <path d="M 0 1050 Q 540 975 1080 1050 L 1080 1920 L 0 1920 Z" fill="#4ADE80" />
        <path d="M 0 1200 Q 540 1150 1080 1200 L 1080 1920 L 0 1920 Z" fill="#22C55E" />

        {/* Indonesian Tourists Enjoying Visa-Free Australian Picnic + 2nd Kangaroo */}
        <g>
          <GhibliWargaPerson x={125} y={1048} scale={0.85} shirt="#EF4444" headwear="cap" pose="wave" facing={1} />
          <GhibliWargaPerson x={320} y={1035} scale={0.82} shirt="#EC4899" headwear="hijab" pose="wave" facing={1} />
          <GhibliWargaPerson x={595} y={1032} scale={0.84} shirt="#0EA5E9" headwear="none" pose="wave" facing={-1} />
          {/* 2nd background Kangaroo hopping */}
          <g transform={`translate(955, ${1025 - Math.abs(Math.sin(frame * 0.12)) * 24}) scale(0.45)`}>
            <ellipse cx="0" cy="112" rx="64" ry="118" fill="#D97706" stroke={GHIBLI_INK} strokeWidth="5" />
            <ellipse cx="-8" cy="128" rx="42" ry="86" fill="#FEF3C7" />
            <circle cx="-12" cy="-36" r="38" fill="#D97706" stroke={GHIBLI_INK} strokeWidth="5" />
            <ellipse cx="-22" cy="-88" rx="12" ry="38" fill="#D97706" stroke={GHIBLI_INK} strokeWidth="4" />
            <ellipse cx="6" cy="-86" rx="12" ry="38" fill="#D97706" stroke={GHIBLI_INK} strokeWidth="4" />
          </g>
        </g>

        {/* Wooden Vacation Signpost: SYDNEY 5 KM · FREE VISA */}
        <g transform="translate(215, 910)">
          <rect x="-12" y="25" width="24" height="205" fill="#78350F" stroke={GHIBLI_INK} strokeWidth="3.5" />
          <rect x="-135" y="-58" width="270" height="92" rx="12" fill="#FEF3C7" stroke={GHIBLI_INK} strokeWidth="4" />
          <text x="0" y="-18" fill="#0F172A" fontSize="24" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
            SYDNEY 5 KM →
          </text>
          <text x="0" y="16" fill="#15803D" fontSize="20" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
            VISA: GRATIS!
          </text>
        </g>

        {/* Friendly Illustrated Studio Ghibli Kangaroo Holding Iced Coffee (Right of MC Adit!) */}
        <g transform={`translate(760, ${1140 + rooCheers * 0.4})`}>
          <ellipse cx="0" cy="245" rx="95" ry="22" fill={GHIBLI_CEL_SHADOW} />
          {/* Balancing Kangaroo Tail */}
          <path d="M 28 165 Q 135 215 175 182" stroke="#B45309" strokeWidth="26" strokeLinecap="round" fill="none" />
          {/* Strong Hind Feet & Legs */}
          <ellipse cx="-24" cy="232" rx="44" ry="15" fill="#92400E" stroke={GHIBLI_INK} strokeWidth="3.5" />
          <ellipse cx="24" cy="232" rx="44" ry="15" fill="#92400E" stroke={GHIBLI_INK} strokeWidth="3.5" />
          {/* Torso & Cream Pouch Belly */}
          <ellipse cx="0" cy="112" rx="64" ry="118" fill="#D97706" stroke={GHIBLI_INK} strokeWidth="4.5" />
          <ellipse cx="-8" cy="128" rx="42" ry="86" fill="#FEF3C7" />
          {/* Head, Long Ears & Friendly Snout Facing Left toward Adit */}
          <g transform="translate(-14, -45)">
            <ellipse cx="-8" cy="-58" rx="14" ry="44" transform="rotate(-12 -8 -58)" fill="#D97706" stroke={GHIBLI_INK} strokeWidth="3.5" />
            <ellipse cx="16" cy="-56" rx="14" ry="44" transform="rotate(10 16 -56)" fill="#D97706" stroke={GHIBLI_INK} strokeWidth="3.5" />
            <ellipse cx="-6" cy="-58" rx="7" ry="28" transform="rotate(-12 -6 -58)" fill="#FBCFE8" />
            <ellipse cx="0" cy="0" rx="44" ry="38" fill="#D97706" stroke={GHIBLI_INK} strokeWidth="4" />
            <ellipse cx="-34" cy="10" rx="26" ry="20" fill="#FEF3C7" stroke={GHIBLI_INK} strokeWidth="3.5" />
            <circle cx="-54" cy="4" r="7" fill="#1E293B" />
            <circle cx="-18" cy="-10" r="6" fill="#0F172A" />
            <circle cx="-19" cy="-12" r="2.2" fill="#FFFFFF" />
            <path d="M -38 22 Q -28 28 -18 22" stroke={GHIBLI_INK} strokeWidth="3" fill="none" strokeLinecap="round" />
          </g>
          {/* Kangaroo Arm Raising Iced Coffee Cup to Toast Adit */}
          <g transform={`translate(-62, 58) rotate(${-18 + rooCheers})`}>
            <path d="M 28 0 Q -18 14 -52 -14" stroke="#B45309" strokeWidth="22" strokeLinecap="round" fill="none" />
            <g transform="translate(-56, -24)">
              <polygon points="-14,-22 14,-22 10,20 -10,20" fill="#D97706" stroke={GHIBLI_INK} strokeWidth="3" />
              <ellipse cx="0" cy="-22" rx="15" ry="4.5" fill="#FFFBEB" stroke={GHIBLI_INK} strokeWidth="2.5" />
              <line x1="3" y1="-38" x2="-2" y2="-10" stroke="#EF4444" strokeWidth="4" strokeLinecap="round" />
            </g>
          </g>
        </g>
      </g>
    );
  }

  return (
    <g>
      <GhibliCumulus x={80} y={1680} scale={0.75} tone="sunset" />
      <GhibliCumulus x={1000} y={1640} scale={0.82} tone="sunset" />
    </g>
  );
};

export const renderLompatJawaPart1 = (
  sceneId: string,
  props: LompatLayerProps
): React.ReactNode | null => {
  switch (sceneId) {
    case 's01_hook_lompat_jawa':
      return renderS01HookLompatJawa(props);
    case 's02_aba_aba_nasional':
      return renderS02AbaAbaNasional(props);
    case 's03_jongkok_lompat':
      return renderS03JongkokLompat(props);
    case 's04_skala_16juta_ton':
      return renderS04Skala16JutaTon(props);
    case 's05_halu_kanguru':
      return renderS05HaluKanguru(props);
    default:
      return null;
  }
};
