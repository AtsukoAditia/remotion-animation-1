import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { AditReusableRig } from '../characters/AditReusableRig';
import {
  GhibliCumulusClouds,
  GhibliGouacheTexture,
  GhibliOceanLayer,
  GhibliPalmTree,
  GhibliWindLeaves,
} from './GhibliAtmosphere';
import { GhibliSceneProps } from './PulauNegaraScenes1to4';
import { GHIBLI_PALETTE } from './ghibliPalette';

/**
 * Scene 5: 05_paspor_ditolak (42.55s - 50.85s)
 * Sunlit harbor stone & timber immigration counter with bright blue sea window,
 * noticeboards (PENGAKUAN PBB: 0 / 193, SINYAL & LISTRIK: NUMPANG TETANGGA),
 * mc_adit presenting handmade passport, and officer hand stamping DITOLAK!
 */
export const ImmigrationCounterScene: React.FC<GhibliSceneProps> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  const stampSec = 1.95;
  const stamped = sec >= stampSec;
  const stampSpring = stamped
    ? spring({ frame: Math.max(0, frame - Math.round(stampSec * fps)), fps, config: { damping: 11, stiffness: 215 } })
    : 0;
  const handY = stamped ? interpolate(stampSpring, [0, 1], [-220, 0]) : -260;

  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920">
      <defs>
        <linearGradient id="g_s5_wall" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FBF3E8" />
          <stop offset="65%" stopColor={GHIBLI_PALETTE.plasterCream} />
          <stop offset="100%" stopColor="#E6CCB2" />
        </linearGradient>
        <clipPath id="g_s5_win">
          <rect x="740" y="340" width="260" height="390" rx="16" />
        </clipPath>
      </defs>

      <rect width="1080" height="1920" fill="url(#g_s5_wall)" />

      {/* Coastal Harbor Window on Right */}
      <rect x="728" y="328" width="284" height="414" rx="20" fill="#854D0E" stroke={GHIBLI_PALETTE.inkWarm} strokeWidth="4" />
      <g clipPath="url(#g_s5_win)">
        <rect x="740" y="340" width="260" height="390" fill={GHIBLI_PALETTE.skyAzure} />
        <GhibliCumulusClouds frame={frame} baseY={490} speed={0.45} />
        <GhibliOceanLayer frame={frame} horizonY={580} height={160} />
      </g>

      {/* Harbor Immigration Noticeboards */}
      <g transform="translate(365, 420)">
        <rect x="-285" y="-52" width="570" height="72" rx="10" fill="#FFFDF7" stroke="#1E3A8A" strokeWidth="4" />
        <text x="0" y="-6" fill={GHIBLI_PALETTE.stampCrimson} fontSize="31" fontWeight="900" textAnchor="middle" fontFamily="Impact, sans-serif" letterSpacing="1.6">
          PENGAKUAN PBB: 0 / 193
        </text>
        <rect x="-305" y="38" width="610" height="68" rx="10" fill="#FFFDF7" stroke="#9A5B25" strokeWidth="4" />
        <text x="0" y="82" fill="#78350F" fontSize="25" fontWeight="900" textAnchor="middle" fontFamily="Impact, sans-serif" letterSpacing="1">
          SINYAL &amp; LISTRIK: NUMPANG TETANGGA
        </text>
      </g>

      {/* Global Reusable Character mc_adit Behind Immigration Counter */}
      <AditReusableRig
        characterId="mc_adit"
        artStyle="ghibli_cel"
        lightingPreset="sunlit_right"
        uid="gh_s5_adit"
        showGroundShadow={false}
        actor={{
          view: 'front',
          facing: 1,
          x: 380,
          y: 880,
          scale: 1.15,
          pose: 'idle',
          mood: stamped ? (sec > 3.6 ? 'worried' : 'shock') : 'happy',
          lookX: 0.45,
          lookY: 0.3,
        }}
      />

      {/* Warm Oak Immigration Counter Foreground */}
      <rect x="0" y="1045" width="1080" height="875" fill="#B4763E" />
      <rect x="0" y="1028" width="1080" height="34" fill="#8C5222" stroke={GHIBLI_PALETTE.inkWarm} strokeWidth="3" />

      {/* Handmade DIY Passport Lying on Counter */}
      <g transform="translate(650, 995) rotate(-5)">
        <rect x="-86" y="-64" width="172" height="128" rx="12" fill="#0284C7" stroke="#0F172A" strokeWidth="4" />
        <path d="M -28 -8 Q 0 -36 28 -8 Z" fill="#22C55E" stroke="#FDE047" strokeWidth="2.5" />
        <text x="0" y="24" fill="#FFFBEB" fontSize="18" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
          PASPOR
        </text>
        <text x="0" y="46" fill="#FDE047" fontSize="14" fontWeight="800" textAnchor="middle" fontFamily="sans-serif">
          REPUBLIK ADIT
        </text>

        {/* Bright Crimson DITOLAK Ink Stamp */}
        {stamped && (
          <g transform="rotate(-12)" opacity={Math.min(1, stampSpring * 1.5)}>
            <rect x="-78" y="-26" width="156" height="52" rx="8" fill="rgba(255, 255, 255, 0.92)" stroke={GHIBLI_PALETTE.stampCrimson} strokeWidth="5" />
            <text x="0" y="12" fill={GHIBLI_PALETTE.stampCrimson} fontSize="34" fontWeight="900" textAnchor="middle" fontFamily="Impact, sans-serif" letterSpacing="2">
              DITOLAK
            </text>
          </g>
        )}
      </g>

      {/* Officer's White-Gloved Hand & Wooden Stamp Dropping Down */}
      {stamped && sec < 4.8 && (
        <g transform={`translate(710, ${850 + handY})`}>
          {/* Arm sleeve + cuff */}
          <rect x="28" y="-260" width="76" height="220" rx="18" fill="#1E3A8A" stroke="#0F172A" strokeWidth="3.5" />
          <ellipse cx="60" cy="-36" rx="44" ry="34" fill="#FFFFFF" stroke="#1E293B" strokeWidth="3.5" />
          {/* Wooden stamp handle */}
          <rect x="-22" y="-12" width="44" height="52" rx="14" fill="#9A5B25" stroke="#451A03" strokeWidth="3" />
          <rect x="-54" y="34" width="108" height="24" rx="6" fill="#5C3414" stroke="#451A03" strokeWidth="3" />
        </g>
      )}

      <GhibliGouacheTexture idPrefix="s5" opacity={0.05} />
    </svg>
  );
};

/**
 * Scene 6: 06_kerajaan_sealand (50.85s - 62.20s)
 * Ghibli coastal painting (1967): bright cobalt/turquoise choppy swells, seagulls,
 * towering clouds, twin-legged Sealand iron fort with fluttering flag & swaying clothesline!
 */
export const SealandCoastalScene: React.FC<GhibliSceneProps> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  const driftZoom = interpolate(sec, [0, 11.35], [1.0, 1.09], {
    easing: Easing.inOut(Easing.ease),
    extrapolateRight: 'clamp',
  });
  const flagFlap = Math.sin(frame * 0.25) * 12;
  const lineSway = Math.sin(frame * 0.14) * 8;
  const gullX = ((frame * 2.8) % 1260) - 90;
  const gullWing = Math.sin(frame * 0.28) * 10;
  const showZeroPbb = sec >= 8.4;
  const zeroOpacity = showZeroPbb ? interpolate(sec, [8.4, 9.0], [0, 1], { extrapolateRight: 'clamp' }) : 0;

  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920">
      <defs>
        <linearGradient id="g_s6_sky" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={GHIBLI_PALETTE.skyCobalt} />
          <stop offset="56%" stopColor={GHIBLI_PALETTE.skyAzure} />
          <stop offset="100%" stopColor={GHIBLI_PALETTE.skyPale} />
        </linearGradient>
      </defs>

      <rect width="1080" height="1920" fill="url(#g_s6_sky)" />

      <g transform={`translate(580, 740) scale(${driftZoom}) translate(-580, -740)`}>
        <GhibliCumulusClouds frame={frame} baseY={520} speed={0.85} />

        {/* Flying White Seagulls */}
        {[
          { x: gullX, y: 460, sc: 1 },
          { x: (gullX + 260) % 1200, y: 415, sc: 0.78 },
        ].map((g, idx) => (
          <path
            key={idx}
            d={`M ${g.x - 24 * g.sc} ${g.y + gullWing} Q ${g.x - 10 * g.sc} ${g.y - 14 * g.sc} ${g.x} ${g.y} Q ${g.x + 10 * g.sc} ${g.y - 14 * g.sc} ${g.x + 24 * g.sc} ${g.y + gullWing}`}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        ))}

        {/* Breezy Turquoise & Cobalt Open Sea */}
        <GhibliOceanLayer frame={frame} horizonY={840} height={640} />

        {/* Quirky Twin-Legged Sea Fortress: KERAJAAN SEALAND · 1967 */}
        <g transform="translate(615, 710)">
          {/* Concrete Twin Legs */}
          <rect x="-126" y="24" width="80" height="230" fill="#64748B" stroke="#1E293B" strokeWidth="3.5" />
          <rect x="46" y="24" width="80" height="230" fill="#475569" stroke="#1E293B" strokeWidth="3.5" />
          {/* Steel Cross Bracing */}
          <line x1="-46" y1="75" x2="46" y2="165" stroke="#334155" strokeWidth="10" />
          <line x1="46" y1="75" x2="-46" y2="165" stroke="#334155" strokeWidth="10" />
          {/* Main Sunlit Steel Deck */}
          <rect x="-185" y="-18" width="370" height="46" rx="6" fill="#CBD5E1" stroke="#1E293B" strokeWidth="3.5" />
          <rect x="-145" y="-60" width="128" height="42" rx="4" fill="#F1F5F9" stroke="#1E293B" strokeWidth="3" />
          <rect x="40" y="-92" width="76" height="74" rx="4" fill="#E2E8F0" stroke="#1E293B" strokeWidth="3" />

          {/* Whimsical Ghibli Swaying Clothesline / Signal Pennants */}
          <path d={`M -18 -58 Q 10 ${-40 + lineSway} 40 -58`} fill="none" stroke="#475569" strokeWidth="2.5" />
          <polygon points="-2,-48 10,-45 6,-28 -4,-30" fill="#FACC15" />
          <polygon points="16,-45 28,-48 26,-30 14,-30" fill="#EF4444" />

          {/* Sealand Flag Whipping in Sea Wind */}
          <line x1="-82" y1="-152" x2="-82" y2="-60" stroke="#1E293B" strokeWidth="4" />
          <path
            d={`M -82 -150 Q -44 ${-154 + flagFlap * 0.5} -6 -140 L -10 -106 Q -46 ${-118 - flagFlap * 0.4} -82 -112 Z`}
            fill="#DC2626"
            stroke="#1E293B"
            strokeWidth="2.5"
          />
          <polygon points="-82,-112 -6,-140 -10,-106" fill="#1E293B" />
          <text x="0" y="13" fill="#0F172A" fontSize="20" fontWeight="900" textAnchor="middle" fontFamily="Impact, sans-serif" letterSpacing="2">
            KERAJAAN SEALAND · 1967
          </text>
        </g>

        {/* White sea spray splashing around concrete legs */}
        <ellipse cx={615 + Math.sin(frame * 0.14) * 8} cy="905" rx="185" ry="18" fill="#FFFFFF" opacity="0.72" />

        {/* Reveal Badge: 0 NEGARA PBB */}
        {showZeroPbb && (
          <g transform="translate(615, 480)" opacity={zeroOpacity}>
            <rect x="-155" y="-30" width="310" height="58" rx="12" fill={GHIBLI_PALETTE.stampCrimson} stroke="#FFFFFF" strokeWidth="3.5" />
            <text x="0" y="10" fill="#FFFFFF" fontSize="31" fontWeight="900" textAnchor="middle" fontFamily="Impact, sans-serif" letterSpacing="1.8">
              0 NEGARA PBB
            </text>
          </g>
        )}
      </g>

      {/* Historical Context Banner (rendered above sky/clouds) */}
      <g transform="translate(540, 338)">
        <rect x="-245" y="-24" width="490" height="46" rx="10" fill="rgba(255, 253, 247, 0.94)" stroke="#0369A1" strokeWidth="3" />
        <text x="0" y="7" fill="#0C4A6E" fontSize="22" fontWeight="900" textAnchor="middle" fontFamily="sans-serif" letterSpacing="2">
          LAUT UTARA INGGRIS · 1967
        </text>
      </g>

      {/* Sunlit Stone Harbor Jetty in Lower-Left Foreground + Timber Bollard */}
      <path d="M -40 1200 L 420 1200 L 460 1940 L -40 1940 Z" fill="#E6CCB2" stroke="#78350F" strokeWidth="4" />
      <line x1="-40" y1="1260" x2="424" y2="1260" stroke="#C49E7B" strokeWidth="3" />
      <line x1="180" y1="1200" x2="190" y2="1260" stroke="#C49E7B" strokeWidth="3" />
      <rect x="362" y="1145" width="34" height="62" rx="6" fill="#78350F" stroke="#451A03" strokeWidth="3" />
      <AditReusableRig
        characterId="mc_adit"
        artStyle="ghibli_cel"
        lightingPreset="sunlit_right"
        uid="gh_s6_adit"
        actor={{
          view: 'side',
          facing: 1,
          x: 235,
          y: 945,
          scale: 1.05,
          pose: 'idle',
          mood: 'neutral',
          lookX: 0.45,
          lookY: -0.15,
        }}
      />

      <GhibliWindLeaves frame={frame} count={10} />
      <GhibliGouacheTexture idPrefix="s6" opacity={0.05} />
    </svg>
  );
};

/**
 * Scene 7: 07_klimaks_patroli_senja (62.20s - 73.15s)
 * Bright, rich golden-orange Ghibli sunset (NEVER dark black);
 * cel-illustrated blue-and-white patrol boat racing through surf with npc_dodi,
 * flashing beacons, PASAL MAKAR (KUHP), and mc_adit raising both hands in comedic-tense surrender!
 */
export const SunsetPatrolScene: React.FC<GhibliSceneProps> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  const patrolSec = 4.85;
  const patrolActive = sec >= patrolSec;
  const patrolSpring = patrolActive
    ? spring({ frame: Math.max(0, frame - Math.round(patrolSec * fps)), fps, config: { damping: 13, stiffness: 135 } })
    : 0;

  const boatX = interpolate(patrolSpring, [0, 1], [1190, 745]);
  const isRedBeacon = patrolActive && frame % 10 < 5;
  const flagTilt = -12 + Math.sin(frame * 0.24) * 5;

  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920">
      <defs>
        <linearGradient id="g_s7_sunset" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={GHIBLI_PALETTE.sunsetCobalt} />
          <stop offset="38%" stopColor={GHIBLI_PALETTE.sunsetRose} />
          <stop offset="70%" stopColor={GHIBLI_PALETTE.sunsetOrange} />
          <stop offset="100%" stopColor={GHIBLI_PALETTE.sunsetGold} />
        </linearGradient>
        <linearGradient id="g_s7_sand" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="35%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
      </defs>

      <rect width="1080" height="1920" fill="url(#g_s7_sunset)" />

      {/* Warm Glowing Ghibli Sunset Sun & Sunset Cumulus Clouds */}
      <circle cx="520" cy="835" r="140" fill="#FEF9C3" opacity="0.88" />
      <GhibliCumulusClouds frame={frame} baseY={520} speed={0.7} tint="sunset" />

      {/* Sunlit Sunset Ocean */}
      <GhibliOceanLayer frame={frame} horizonY={845} height={310} sunset={true} />

      {/* Cel-Illustrated Blue & White Maritime Patrol Boat */}
      <g transform={`translate(${boatX}, 875)`}>
        {/* White foamy bow wake */}
        <path d="M -230 78 Q -150 56 -60 76 T 170 76" fill="none" stroke="#FFFFFF" strokeWidth="10" strokeLinecap="round" opacity="0.92" />
        {/* Hull */}
        <polygon points="-210,32 230,32 195,86 -175,86" fill="#1D4ED8" stroke="#0F172A" strokeWidth="4" />
        <polygon points="-202,32 224,32 214,52 -192,52" fill="#FFFFFF" />
        {/* Cabin Bridge */}
        <rect x="-72" y="-34" width="150" height="66" rx="6" fill="#F8FAFC" stroke="#0F172A" strokeWidth="3.5" />
        <rect x="-54" y="-20" width="96" height="24" rx="4" fill="#38BDF8" stroke="#0F172A" strokeWidth="2.5" />
        {/* Supporting npc_dodi Crew on Deck */}
        <AditReusableRig
          characterId="npc_dodi"
          artStyle="ghibli_cel"
          lightingPreset="sunset_rim"
          uid="gh_s7_dodi"
          showGroundShadow={false}
          actor={{
            view: 'side',
            facing: -1,
            x: -115,
            y: -12,
            scale: 0.14,
            pose: 'idle',
            mood: 'neutral',
          }}
        />
        {/* Flashing Red-Blue Siren Beacon */}
        {patrolActive && (
          <g>
            <circle cx="0" cy="-46" r="12" fill={isRedBeacon ? '#EF4444' : '#3B82F6'} stroke="#FFFFFF" strokeWidth="3" />
            <circle cx="0" cy="-46" r="48" fill={isRedBeacon ? '#EF4444' : '#3B82F6'} opacity="0.36" />
          </g>
        )}
      </g>

      {/* Warm Golden Sunset Beach Sand */}
      <path
        d="M -60 1060 Q 340 1005 740 1045 Q 960 1065 1140 1035 L 1140 1980 L -60 1980 Z"
        fill="url(#g_s7_sand)"
        stroke="#FFFBEB"
        strokeWidth="4"
      />

      {/* Tilted REPUBLIK ADIT Flag in Coastal Wind */}
      <g transform={`translate(175, 1055) rotate(${flagTilt})`}>
        <rect x="-5" y="-345" width="10" height="350" rx="4" fill="#78350F" />
        <path d="M 5 -336 Q 75 -348 135 -328 L 128 -254 Q 68 -268 5 -258 Z" fill="#0284C7" stroke="#0F172A" strokeWidth="3" />
      </g>

      {/* Global Reusable Character mc_adit Raising Both Hands in Surrender */}
      <AditReusableRig
        characterId="mc_adit"
        artStyle="ghibli_cel"
        lightingPreset="sunset_rim"
        uid="gh_s7_adit"
        actor={{
          view: 'front',
          facing: 1,
          x: 420,
          y: 955,
          scale: 1.04,
          pose: patrolActive ? 'celebrate' : 'idle',
          mood: patrolActive ? 'panic' : 'worried',
          lookX: 0.68,
          lookY: -0.2,
        }}
      />

      {/* Bold Crisp Banner: PASAL MAKAR (KUHP) */}
      {patrolActive && (
        <g transform="translate(540, 545)" opacity={patrolSpring}>
          <rect x="-265" y="-44" width="530" height="88" rx="14" fill={GHIBLI_PALETTE.stampCrimson} stroke="#FFFFFF" strokeWidth="4.5" />
          <text x="0" y="14" fill="#FFFFFF" fontSize="42" fontWeight="900" textAnchor="middle" fontFamily="Impact, sans-serif" letterSpacing="2">
            PASAL MAKAR (KUHP)
          </text>
        </g>
      )}

      <GhibliWindLeaves frame={frame} count={12} color="#FDE047" />
      <GhibliGouacheTexture idPrefix="s7" opacity={0.05} />
    </svg>
  );
};

/**
 * Scene 8: 08_outro_cta_ghibli (73.15s - 83.50s)
 * Warm uplifting Ghibli coastal grassy hill under bright blue sky & towering clouds,
 * wind-swept green leaves, mc_adit pointing cheerfully toward viewer, ATURAN PERTAMA LU? + @andaikanmisalnya.
 */
export const OutroGhibliScene: React.FC<GhibliSceneProps> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  const pushIn = interpolate(sec, [0, 10.35], [1.0, 1.05], { extrapolateRight: 'clamp' });
  const ctaOpacity = interpolate(sec, [3.5, 4.3], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920">
      <defs>
        <linearGradient id="g_s8_sky" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={GHIBLI_PALETTE.skyCobalt} />
          <stop offset="56%" stopColor={GHIBLI_PALETTE.skyAzure} />
          <stop offset="100%" stopColor={GHIBLI_PALETTE.skyPale} />
        </linearGradient>
        <linearGradient id="g_s8_hill" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={GHIBLI_PALETTE.leafBright} />
          <stop offset="32%" stopColor={GHIBLI_PALETTE.leafMid} />
          <stop offset="100%" stopColor={GHIBLI_PALETTE.leafDeep} />
        </linearGradient>
      </defs>

      <rect width="1080" height="1920" fill="url(#g_s8_sky)" />

      <g transform={`translate(540, 960) scale(${pushIn}) translate(-540, -960)`}>
        <GhibliCumulusClouds frame={frame} baseY={510} speed={0.8} />

        {/* Distant Turquoise Ocean Horizon */}
        <GhibliOceanLayer frame={frame} horizonY={845} height={240} />

        {/* Lush Sunlit Emerald Grassy Hill */}
        <path
          d="M -80 1060 Q 340 960 680 1020 Q 940 1060 1160 1000 L 1160 1980 L -80 1980 Z"
          fill="url(#g_s8_hill)"
          stroke="#14532D"
          strokeWidth="4"
        />

        <GhibliPalmTree x={135} y={1045} scale={1.08} frame={frame} />

        {/* Swaying Coastal Wildflowers */}
        {[90, 210, 810, 940].map((fx, i) => {
          const sw = Math.sin(frame * 0.14 + i) * 8;
          return (
            <g key={fx} transform={`translate(${fx + sw}, 1190)`}>
              <line x1="0" y1="0" x2={-sw * 0.4} y2="38" stroke="#14532D" strokeWidth="4" />
              <circle cx="-5" cy="-2" r="5" fill="#FFFFFF" />
              <circle cx="5" cy="-2" r="5" fill="#FFFFFF" />
              <circle cx="0" cy="-6" r="5" fill="#FFFFFF" />
              <circle cx="0" cy="0" r="4.5" fill="#FACC15" />
            </g>
          );
        })}

        {/* Global Reusable Character mc_adit Warm Pointing Outro */}
        <AditReusableRig
          characterId="mc_adit"
          artStyle="ghibli_cel"
          lightingPreset="sunlit_right"
          uid="gh_s8_adit"
          actor={{
            view: 'front',
            facing: 1,
            x: 525,
            y: 865,
            scale: 1.28,
            pose: 'point_camera',
            mood: 'smirk',
            lookX: 0,
            lookY: 0,
          }}
        />

        {/* Clean High-Contrast Safe Area CTA Prompt */}
        <g opacity={ctaOpacity} transform="translate(540, 410)">
          <rect
            x="-295"
            y="-44"
            width="590"
            height="88"
            rx="16"
            fill="#FFFDF7"
            stroke="#0F172A"
            strokeWidth="4.5"
          />
          <text
            x="0"
            y="14"
            fill="#0F172A"
            fontSize="43"
            fontWeight="900"
            textAnchor="middle"
            fontFamily="Impact, sans-serif"
            letterSpacing="2"
          >
            ATURAN PERTAMA LU?
          </text>
          <rect x="-145" y="54" width="290" height="36" rx="18" fill="#0F172A" fillOpacity="0.82" />
          <text
            x="0"
            y="79"
            fill="#FEF08A"
            fontSize="21"
            fontWeight="800"
            textAnchor="middle"
            fontFamily="sans-serif"
            letterSpacing="1.2"
          >
            @andaikanmisalnya
          </text>
        </g>

        <GhibliWindLeaves frame={frame} count={18} />
      </g>
      <GhibliGouacheTexture idPrefix="s8" opacity={0.05} />
    </svg>
  );
};
