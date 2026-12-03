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
import { GHIBLI_PALETTE } from './ghibliPalette';

export interface GhibliSceneProps {
  enableLighting: boolean;
}

/**
 * Scene 1: 01_hook_godaan_pulau (0.00s - 5.45s)
 * Sunlit cream plaster study with fluttering white curtains, PAJAK stack,
 * open window showing Ghibli clouds & turquoise island daydream, then red stamp NGGAK SEGAMPANG ITU!
 */
export const HookStudyScene: React.FC<GhibliSceneProps> = ({ enableLighting }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  const isBeat2 = sec >= 3.68;
  const stampProg = isBeat2
    ? spring({ frame: Math.max(0, frame - Math.round(3.68 * fps)), fps, config: { damping: 12, stiffness: 220 } })
    : 0;

  const zoom = isBeat2
    ? interpolate(stampProg, [0, 1], [1.03, 1.09])
    : interpolate(sec, [0, 3.68], [1.0, 1.04], { extrapolateRight: 'clamp' });

  const shakeFade = isBeat2 ? Math.max(0, 1 - (sec - 3.68) / 0.35) : 0;
  const shakeX = Math.sin(frame * 2.4) * 7 * shakeFade;
  const shakeY = Math.cos(frame * 2.9) * 5 * shakeFade;

  const lookOut = interpolate(sec, [1.2, 2.2], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const curtainSway = Math.sin(frame * 0.11) * 14;
  const noteFlutter = Math.sin(frame * 0.16) * 5;

  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920">
      <defs>
        <linearGradient id="g_s1_wall" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FDF6EC" />
          <stop offset="55%" stopColor={GHIBLI_PALETTE.plasterCream} />
          <stop offset="100%" stopColor={GHIBLI_PALETTE.plasterWarm} />
        </linearGradient>
        <linearGradient id="g_s1_winSky" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={GHIBLI_PALETTE.skyCobalt} />
          <stop offset="58%" stopColor={GHIBLI_PALETTE.skyAzure} />
          <stop offset="100%" stopColor={GHIBLI_PALETTE.skyPale} />
        </linearGradient>
        <clipPath id="g_s1_winClip">
          <rect x="515" y="330" width="445" height="585" rx="18" />
        </clipPath>
      </defs>

      <rect width="1080" height="1920" fill="url(#g_s1_wall)" />

      <g transform={`translate(${540 + shakeX}, ${960 + shakeY}) scale(${zoom}) translate(-540, -960)`}>
        {/* Warm sunlit wooden bookshelf silhouette on left */}
        <rect x="65" y="310" width="225" height="720" rx="8" fill="#DFC5A6" stroke="#B8936C" strokeWidth="3" />
        {[400, 520, 640, 760, 880].map((sy) => (
          <rect key={sy} x="80" y={sy} width="195" height="14" rx="3" fill="#B88758" />
        ))}
        <rect x="96" y="346" width="24" height="54" rx="3" fill="#0284C7" />
        <rect x="126" y="356" width="22" height="44" rx="3" fill="#15803D" />
        <rect x="156" y="466" width="28" height="54" rx="3" fill="#D97706" />
        <rect x="192" y="476" width="24" height="44" rx="3" fill="#DC2626" />

        {/* Cool blue-violet cast shadow on plaster wall from window sunlight */}
        {enableLighting && (
          <polygon
            points="515,330 960,330 560,1115 115,1115"
            fill="#FEF9C3"
            opacity="0.34"
            pointerEvents="none"
          />
        )}

        {/* Open Window Revealing Ghibli Sky, Towering Clouds & Tropical Island */}
        <rect
          x="500"
          y="315"
          width="475"
          height="615"
          rx="22"
          fill="#9A5B25"
          stroke={GHIBLI_PALETTE.inkWarm}
          strokeWidth="4"
        />
        <g clipPath="url(#g_s1_winClip)">
          <rect x="515" y="330" width="445" height="585" fill="url(#g_s1_winSky)" />
          {/* Billowing Cumulus Cloud outside window */}
          <g fill="#FFFFFF">
            <ellipse cx="755" cy="590" rx="145" ry="42" fill={GHIBLI_PALETTE.cloudShadow} />
            <circle cx="670" cy="555" r="72" />
            <circle cx="745" cy="500" r="88" />
            <circle cx="835" cy="550" r="68" />
          </g>
          {/* Turquoise Sea & Sunlit Green Island */}
          <rect x="515" y="695" width="445" height="220" fill={GHIBLI_PALETTE.seaTurquoise} />
          <ellipse cx={735 + Math.sin(frame * 0.08) * 10} cy="735" rx="125" ry="9" fill="#FFFFFF" opacity="0.65" />
          <path d="M 595 708 Q 690 632 765 640 Q 835 648 890 708 Z" fill={GHIBLI_PALETTE.leafMid} stroke="#14532D" strokeWidth="2.5" />
          <path d="M 605 708 Q 740 692 880 708 Z" fill={GHIBLI_PALETTE.sandMid} />
          <GhibliPalmTree x={755} y={660} scale={0.55} frame={frame} />
        </g>

        {/* Window Cross Mullion behind daydream stamp */}
        <line x1="738" y1="322" x2="738" y2="922" stroke="#78350F" strokeWidth="10" />

        {/* Beat 2: Hand-stamped Crimson Seal NGGAK SEGAMPANG ITU! */}
        {isBeat2 && (
          <g
            transform={`translate(738, 560) rotate(-10) scale(${interpolate(stampProg, [0, 1], [1.55, 1.0])})`}
            opacity={Math.min(1, stampProg * 1.4)}
          >
            <rect
              x="-192"
              y="-56"
              width="384"
              height="112"
              rx="14"
              fill="rgba(255, 253, 247, 0.96)"
              stroke={GHIBLI_PALETTE.stampCrimson}
              strokeWidth="8"
            />
            <text
              x="0"
              y="-6"
              fill={GHIBLI_PALETTE.stampCrimson}
              fontSize="36"
              fontWeight="900"
              textAnchor="middle"
              fontFamily="Impact, sans-serif"
              letterSpacing="1.6"
            >
              NGGAK SEGAMPANG
            </text>
            <text
              x="0"
              y="38"
              fill={GHIBLI_PALETTE.stampCrimson}
              fontSize="38"
              fontWeight="900"
              textAnchor="middle"
              fontFamily="Impact, sans-serif"
              letterSpacing="2"
            >
              ITU!
            </text>
          </g>
        )}

        {/* Fluttering White Linen Curtains in Coastal Breeze */}
        <path
          d={`M 505 322 L 585 322 Q ${565 + curtainSway} 620 ${545 + curtainSway * 1.4} 918 L 495 918 Z`}
          fill="#FFFDF9"
          stroke="#CBD5E1"
          strokeWidth="3"
          opacity="0.92"
        />
        <path
          d={`M 970 322 L 895 322 Q ${910 + curtainSway * 0.7} 620 ${935 + curtainSway} 918 L 975 918 Z`}
          fill="#FFFDF9"
          stroke="#CBD5E1"
          strokeWidth="3"
          opacity="0.92"
        />

        {/* mc_adit Global Asset (ghibli_cel) */}
        <AditReusableRig
          characterId="mc_adit"
          artStyle="ghibli_cel"
          lightingPreset="sunlit_right"
          uid="gh_s1_adit"
          showGroundShadow={false}
          actor={{
            view: 'front',
            facing: 1,
            x: 340,
            y: 945,
            scale: 1.24,
            mood: isBeat2 ? 'shock' : lookOut > 0.5 ? 'happy' : 'worried',
            pose: isBeat2 ? 'confused_shrug' : 'idle',
            lookX: isBeat2 ? 0.45 : lookOut * 0.72,
            lookY: isBeat2 ? -0.2 : interpolate(lookOut, [0, 1], [0.7, -0.25]),
          }}
        />

        {/* Sun-Warmed Wooden Desk Foreground */}
        <rect x="0" y="1115" width="1080" height="805" fill="#C48A52" />
        <rect x="0" y="1100" width="1080" height="32" fill="#9A5B25" stroke={GHIBLI_PALETTE.inkWarm} strokeWidth="3" />
        {/* Cool blue-violet cast shadow under PAJAK stack */}
        <ellipse cx="385" cy="1112" rx="115" ry="14" fill={GHIBLI_PALETTE.castShadowCool} />

        {/* Fluttering Sticky Note on Desk */}
        <g transform={`translate(175, 1085) rotate(${-8 + noteFlutter})`}>
          <rect x="-42" y="-58" width="84" height="62" rx="4" fill="#FEF08A" stroke="#CA8A04" strokeWidth="2.5" />
          <line x1="-26" y1="-38" x2="26" y2="-38" stroke="#92400E" strokeWidth="3" />
          <line x1="-26" y1="-22" x2="18" y2="-22" stroke="#92400E" strokeWidth="3" />
        </g>

        {/* Stacked Bills Marked PAJAK */}
        <g transform="translate(365, 1068)">
          <rect x="-82" y="-12" width="164" height="44" rx="5" fill="#F1F5F9" stroke="#475569" strokeWidth="2.5" />
          <rect x="-76" y="-28" width="158" height="40" rx="5" fill="#F8FAFC" stroke="#475569" strokeWidth="2.5" />
          <g transform="rotate(-5)">
            <rect x="-68" y="-44" width="148" height="36" rx="5" fill="#FFFFFF" stroke="#334155" strokeWidth="2.5" />
            <rect x="-46" y="-36" width="92" height="22" rx="3" fill="none" stroke={GHIBLI_PALETTE.stampCrimson} strokeWidth="2.5" />
            <text x="0" y="-20" fill={GHIBLI_PALETTE.stampCrimson} fontSize="15" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
              PAJAK
            </text>
          </g>
        </g>

        <GhibliWindLeaves frame={frame} count={8} />
      </g>
      <GhibliGouacheTexture idPrefix="s1" opacity={0.05} />
    </svg>
  );
};

/**
 * Scene 2: 02_surga_pulau_tropis (5.45s - 12.55s)
 * Whimsical Ghibli beach: towering cumulus clouds, deep cobalt->turquoise sea,
 * swaying palm trees, sunlit sand, REPUBLIK ADIT cloth banner & BEBAS PAJAK 0% sign.
 */
export const TropicalParadiseScene: React.FC<GhibliSceneProps> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  const camZoom = interpolate(sec, [0, 7.1], [1.0, 1.07], { extrapolateRight: 'clamp' });
  const camPanY = interpolate(sec, [0, 7.1], [26, -34], {
    easing: Easing.inOut(Easing.ease),
    extrapolateRight: 'clamp',
  });

  const walkEnd = 2.85;
  const isWalking = sec < walkEnd;
  const aditX = interpolate(sec, [0, walkEnd], [235, 425], {
    easing: Easing.out(Easing.cubic),
    extrapolateRight: 'clamp',
  });

  const flagSec = 3.5;
  const flagPlanted = sec >= flagSec;
  const flagSpring = flagPlanted
    ? spring({ frame: Math.max(0, frame - Math.round(flagSec * fps)), fps, config: { damping: 11, stiffness: 190 } })
    : 0;
  const flagY = interpolate(flagSpring, [0, 1], [-190, 0]);
  const flagFlap = Math.sin(frame * 0.22) * 14;

  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920">
      <defs>
        <linearGradient id="g_s2_sky" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={GHIBLI_PALETTE.skyCobalt} />
          <stop offset="55%" stopColor={GHIBLI_PALETTE.skyAzure} />
          <stop offset="100%" stopColor={GHIBLI_PALETTE.skyPale} />
        </linearGradient>
        <linearGradient id="g_s2_sand" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={GHIBLI_PALETTE.sandLight} />
          <stop offset="28%" stopColor={GHIBLI_PALETTE.sandMid} />
          <stop offset="100%" stopColor="#FBBF24" />
        </linearGradient>
      </defs>

      <rect width="1080" height="1920" fill="url(#g_s2_sky)" />

      <g transform={`translate(540, ${960 + camPanY}) scale(${camZoom}) translate(-540, -960)`}>
        {/* Towering Ghibli Cumulus Clouds */}
        <GhibliCumulusClouds frame={frame} baseY={560} speed={0.75} />

        {/* Distant Green Headland Island */}
        <path d="M -40 855 Q 150 755 340 815 Q 460 845 540 855 Z" fill="#15803D" opacity="0.72" />

        {/* Sparkling Turquoise Ocean */}
        <GhibliOceanLayer frame={frame} horizonY={850} height={260} />

        {/* Warm Sunlit Beach Sand & Lush Grass Edge */}
        <path
          d="M -60 1085 Q 320 995 660 1040 Q 900 1075 1140 1030 L 1140 1980 L -60 1980 Z"
          fill="url(#g_s2_sand)"
          stroke="#FFFFFF"
          strokeWidth="5"
          strokeOpacity="0.65"
        />
        {/* Lush Curved Grass Mound Left */}
        <path
          d="M -60 1085 Q 150 995 335 1085 Q 205 1135 -60 1165 Z"
          fill={GHIBLI_PALETTE.leafMid}
          stroke="#14532D"
          strokeWidth="3"
        />
        <path
          d="M -40 1090 Q 90 1040 220 1088 Q 110 1110 -40 1125 Z"
          fill={GHIBLI_PALETTE.leafBright}
          opacity="0.55"
        />

        {/* Swaying Coastal Coconut Palms */}
        <GhibliPalmTree x={115} y={1060} scale={1.18} frame={frame} />
        <GhibliPalmTree x={965} y={1075} scale={0.95} frame={frame} flip={true} />

        {/* Hand-Painted Wooden Sign: BEBAS PAJAK 0% */}
        <g transform="translate(835, 965) rotate(3)">
          <rect x="-8" y="0" width="16" height="150" rx="4" fill={GHIBLI_PALETTE.timberDark} />
          <rect x="-105" y="-88" width="210" height="92" rx="10" fill={GHIBLI_PALETTE.plasterCream} stroke={GHIBLI_PALETTE.timberDark} strokeWidth="4" />
          <text x="0" y="-48" fill={GHIBLI_PALETTE.inkWarm} fontSize="22" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
            BEBAS PAJAK
          </text>
          <text x="0" y="-12" fill={GHIBLI_PALETTE.stampCrimson} fontSize="36" fontWeight="900" textAnchor="middle" fontFamily="Impact, sans-serif">
            0%
          </text>
        </g>

        {/* Planted Hand-Painted Cloth Flag: REPUBLIK ADIT */}
        {flagPlanted && (
          <g transform={`translate(580, ${1055 + flagY})`}>
            <rect x="-6" y="-455" width="12" height="465" rx="5" fill="#9A5B25" stroke="#451A03" strokeWidth="2.5" />
            <circle cx="0" cy="-462" r="14" fill="#FACC15" stroke="#854D0E" strokeWidth="3" />
            <path
              d={`M 6 -445 Q 130 ${-464 + flagFlap} 262 -435 L 248 -314 Q 125 ${-334 - flagFlap * 0.7} 6 -318 Z`}
              fill="#0284C7"
              stroke="#0F172A"
              strokeWidth="4"
            />
            <polygon points="100,-388 116,-414 132,-392 148,-414 164,-388 158,-364 106,-364" fill="#FACC15" stroke="#854D0E" strokeWidth="2" />
            <text x="132" y="-332" fill="#FFFFFF" fontSize="22" fontWeight="900" textAnchor="middle" fontFamily="Impact, sans-serif" letterSpacing="1.2">
              REPUBLIK ADIT
            </text>
          </g>
        )}

        {/* Global Reusable Character mc_adit (ghibli_cel) */}
        <AditReusableRig
          characterId="mc_adit"
          artStyle="ghibli_cel"
          lightingPreset="sunlit_right"
          uid="gh_s2_adit"
          actor={{
            view: isWalking ? 'side' : 'front',
            facing: 1,
            x: aditX,
            y: 880,
            scale: 1.04,
            pose: isWalking ? 'walk' : flagPlanted ? 'smirk' : 'idle',
            mood: flagPlanted ? 'happy' : 'smirk',
            lookX: 0.4,
            lookY: -0.1,
          }}
        />

        {/* Swaying hand-painted foreground grass blade tufts */}
        {[95, 175, 735, 915].map((gx, i) => {
          const sw = Math.sin(frame * 0.12 + i) * 10;
          return (
            <g key={gx} stroke={GHIBLI_PALETTE.leafDeep} strokeWidth="5" fill="none" strokeLinecap="round">
              <path d={`M ${gx} 1235 Q ${gx - 12 + sw * 0.6} 1192 ${gx - 22 + sw} 1166`} />
              <path d={`M ${gx + 4} 1235 Q ${gx + sw} 1184 ${gx + 4 + sw * 1.3} 1152`} />
              <path d={`M ${gx + 10} 1235 Q ${gx + 18 + sw * 0.7} 1194 ${gx + 26 + sw} 1170`} />
            </g>
          );
        })}

        <GhibliWindLeaves frame={frame} count={14} />
      </g>
      <GhibliGouacheTexture idPrefix="s2" opacity={0.05} />
    </svg>
  );
};

/**
 * Scene 3: 03_peta_agraria_ri (12.55s - 28.75s)
 * Match-cut to sunlit gouache top-down island map on warm wooden table,
 * brass compass, shimmering water, and bold vermilion boundary locking 30%+coastline.
 */
export const AgrariaGouacheMapScene: React.FC<GhibliSceneProps> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  const fenceDrop = sec >= 8.92;
  const coastLock = sec >= 11.45;
  const fenceSpring = fenceDrop
    ? spring({ frame: Math.max(0, frame - Math.round(8.92 * fps)), fps, config: { damping: 12, stiffness: 190 } })
    : 0;
  const coastLockProg = coastLock
    ? interpolate(sec, [11.45, 12.6], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
    : 0;

  const zoom = interpolate(sec, [0, 16.2], [1.0, 1.06], { extrapolateRight: 'clamp' });
  const rippleShift = Math.sin(frame * 0.08) * 10;

  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920">
      <defs>
        <linearGradient id="g_s3_wall" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#E0F2FE" />
          <stop offset="45%" stopColor={GHIBLI_PALETTE.plasterCream} />
          <stop offset="100%" stopColor="#DFC09C" />
        </linearGradient>
        <pattern id="g_s3_stripe" width="20" height="20" patternTransform="rotate(45)" patternUnits="userSpaceOnUse">
          <line x1="0" y1="0" x2="0" y2="20" stroke={GHIBLI_PALETTE.vermilionBorder} strokeWidth="6" strokeOpacity="0.48" />
        </pattern>
      </defs>

      <rect width="1080" height="1920" fill="url(#g_s3_wall)" />

      {/* Warm sunlit veranda wooden beams in background */}
      <rect x="0" y="0" width="1080" height="215" fill="#B88758" opacity="0.22" />
      <polygon points="180,0 560,0 940,1400 220,1400" fill="#FEF9C3" opacity="0.26" pointerEvents="none" />

      <g transform={`translate(540, 960) scale(${zoom}) translate(-540, -960)`}>
        {/* mc_adit Leaning Behind Map Table */}
        <AditReusableRig
          characterId="mc_adit"
          artStyle="ghibli_cel"
          lightingPreset="top_warm"
          uid="gh_s3_adit"
          showGroundShadow={false}
          actor={{
            view: 'front',
            facing: 1,
            x: 325,
            y: 615,
            scale: 1.02,
            pose: fenceDrop ? 'confused_shrug' : 'look_around',
            mood: coastLock ? 'worried' : fenceDrop ? 'shock' : 'smirk',
            lookX: 0.32,
            lookY: 0.65,
          }}
        />

        {/* Sunlit Wooden Table & Hand-Painted Gouache Top-Down Map */}
        <rect x="44" y="768" width="992" height="596" rx="24" fill="#9A5B25" stroke={GHIBLI_PALETTE.inkWarm} strokeWidth="4" />
        <rect x="72" y="794" width="936" height="544" rx="16" fill="#0EA5E9" stroke="#FDE68A" strokeWidth="4" />

        {/* Animated Gouache Sea Ripples Around Island */}
        {[855, 965, 1185, 1280].map((ry, idx) => (
          <path
            key={ry}
            d={`M ${115 + rippleShift * (idx % 2 ? -1 : 1)} ${ry} Q 250 ${ry - 12} 380 ${ry} T 720 ${ry} T 955 ${ry}`}
            fill="none"
            stroke="#BAE6FD"
            strokeWidth="3.5"
            strokeLinecap="round"
            opacity="0.58"
          />
        ))}

        {/* Parchment Map Header & Brass Compass */}
        <rect x="92" y="810" width="445" height="44" rx="8" fill="#FFFBEB" stroke="#92400E" strokeWidth="2.5" />
        <text x="314" y="839" fill="#78350F" fontSize="20" fontWeight="900" textAnchor="middle" fontFamily="sans-serif" letterSpacing="1.2">
          PETA AGRARIA · PULAU KECIL RI
        </text>
        <g transform="translate(918, 868)">
          <circle cx="0" cy="0" r="40" fill="#FEF3C7" stroke="#92400E" strokeWidth="3.5" />
          <polygon points="0,-32 9,-8 0,0 -9,-8" fill={GHIBLI_PALETTE.stampCrimson} />
          <polygon points="0,32 9,8 0,0 -9,8" fill="#475569" />
          <text x="0" y="-12" fill="#92400E" fontSize="13" fontWeight="900" textAnchor="middle">
            U
          </text>
        </g>

        {/* Hand-Painted Top-Down Island */}
        <g transform="translate(540, 1082)">
          {/* Warm sandy beach ring */}
          <path
            d="M -300 -24 C -320 -138 -150 -212 16 -192 C 188 -172 318 -92 298 28 C 278 148 148 198 -24 190 C -196 182 -278 96 -300 -24 Z"
            fill={GHIBLI_PALETTE.sandMid}
            stroke="#FFFFFF"
            strokeWidth="5"
          />
          {/* Lush green island interior */}
          <path
            d="M -258 -20 C -276 -112 -128 -174 12 -158 C 158 -142 268 -78 252 24 C 236 122 126 164 -20 158 C -166 150 -238 82 -258 -20 Z"
            fill={coastLock ? '#86EFAC' : GHIBLI_PALETTE.leafMid}
            stroke="#15803D"
            strokeWidth="3"
          />

          {/* Vermilion-Orange 30% + Coastline Boundary Lock */}
          {fenceDrop && (
            <g opacity={fenceSpring}>
              <path
                d="M -300 -24 C -320 -138 -150 -212 16 -192 C 188 -172 318 -92 298 28 C 278 148 148 198 -24 190 C -196 182 -278 96 -300 -24 Z"
                fill="url(#g_s3_stripe)"
                stroke={GHIBLI_PALETTE.stampCrimson}
                strokeWidth="7"
              />
              {/* Inner Allowed Zone: MAX 70% HAK GUNA */}
              <path
                d="M -178 -16 C -188 -88 -82 -134 12 -120 C 116 -106 190 -54 176 16 C 162 92 82 124 -16 118 C -116 112 -166 60 -178 -16 Z"
                fill="#BEF264"
                stroke="#15803D"
                strokeWidth="5"
                strokeDasharray="14 8"
              />
            </g>
          )}

          {!fenceDrop && (
            <g>
              <rect x="-195" y="-32" width="390" height="62" rx="12" fill="rgba(255, 253, 247, 0.92)" stroke="#15803D" strokeWidth="3.5" />
              <text x="0" y="10" fill="#14532D" fontSize="32" fontWeight="900" textAnchor="middle" fontFamily="Impact, sans-serif" letterSpacing="1.5">
                100% PULAU PRIBADI?
              </text>
            </g>
          )}

          {fenceDrop && (
            <g opacity={fenceSpring}>
              <rect x="-152" y="-30" width="304" height="58" rx="10" fill="#FFFBEB" stroke="#15803D" strokeWidth="3.5" />
              <text x="0" y="9" fill="#14532D" fontSize="29" fontWeight="900" textAnchor="middle" fontFamily="Impact, sans-serif" letterSpacing="1.4">
                MAX 70% HAK GUNA
              </text>
            </g>
          )}

          {coastLock && (
            <g opacity={coastLockProg} transform="translate(0, -162)">
              <rect x="-310" y="-28" width="620" height="54" rx="10" fill={GHIBLI_PALETTE.stampCrimson} stroke="#FFFFFF" strokeWidth="3" />
              <text x="0" y="9" fill="#FFFFFF" fontSize="25" fontWeight="900" textAnchor="middle" fontFamily="Impact, sans-serif" letterSpacing="1.2">
                MILIK NEGARA · AKSES UMUM (30% + PANTAI)
              </text>
            </g>
          )}
        </g>
      </g>
      <GhibliGouacheTexture idPrefix="s3" opacity={0.055} />
    </svg>
  );
};

/**
 * Scene 4: 04_aturan_montevideo (28.75s - 42.55s)
 * Sunlit watercolor adventure-notebook backdrop; 4 charming illustrated cards spring in;
 * Card 4 (PENGAKUAN DIPLOMATIK) trembles and blows away in a gust of wind!
 */
export const MontevideoChartScene: React.FC<GhibliSceneProps> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  const lit1 = sec >= 8.05;
  const lit2 = sec >= 8.8;
  const lit3 = sec >= 9.6;
  const fail4 = sec >= 11.7;

  const s1 = lit1 ? spring({ frame: Math.max(0, frame - Math.round(8.05 * fps)), fps, config: { damping: 12, stiffness: 180 } }) : 0.35;
  const s2 = lit2 ? spring({ frame: Math.max(0, frame - Math.round(8.8 * fps)), fps, config: { damping: 12, stiffness: 180 } }) : 0.35;
  const s3 = lit3 ? spring({ frame: Math.max(0, frame - Math.round(9.6 * fps)), fps, config: { damping: 12, stiffness: 180 } }) : 0.35;
  const blowProg = fail4
    ? interpolate(sec, [11.7, 13.4], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
    : 0;

  const cards = [
    { num: '1.', title: 'PENDUDUK\nTETAP', x: 315, y: 505, active: lit1, scale: s1, icon: 'house' },
    { num: '2.', title: 'WILAYAH\nJELAS', x: 745, y: 505, active: lit2, scale: s2, icon: 'island' },
    { num: '3.', title: 'PEMERIN-\nTAHAN', x: 315, y: 785, active: lit3, scale: s3, icon: 'hall' },
    { num: '4.', title: 'PENGAKUAN\nDIPLOMATIK', x: 745, y: 785, active: false, scale: 1, icon: 'seal' },
  ] as const;

  const windFlyX = blowProg * 460;
  const windFlyY = -blowProg * 340 + Math.sin(blowProg * 8) * 28;
  const windRot = blowProg * 36;

  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920">
      <defs>
        <linearGradient id="g_s4_paper" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#E0F2FE" />
          <stop offset="30%" stopColor="#FFFDF5" />
          <stop offset="100%" stopColor="#FEF3C7" />
        </linearGradient>
      </defs>

      <rect width="1080" height="1920" fill="url(#g_s4_paper)" />

      {/* Decorative Ghibli notebook clouds & tiny hand-drawn globe in top corner */}
      <g fill="#FFFFFF" opacity="0.85">
        <circle cx="140" cy="360" r="65" />
        <circle cx="215" cy="340" r="80" />
        <circle cx="290" cy="365" r="55" />
      </g>
      <g transform="translate(915, 330)">
        <circle cx="0" cy="0" r="54" fill="#38BDF8" stroke="#1E3A8A" strokeWidth="3.5" />
        <path d="M -28 -18 Q -4 -24 12 -4 Q 24 14 4 30 Q -20 26 -30 4 Z" fill="#22C55E" />
        <path d="M 16 -32 Q 36 -18 32 8" fill="none" stroke="#1E3A8A" strokeWidth="2.5" />
      </g>

      {/* Header Banner */}
      <g transform="translate(540, 345)">
        <rect x="-270" y="-28" width="540" height="52" rx="12" fill="#FFFBEB" stroke="#1E3A8A" strokeWidth="3" />
        <text x="0" y="7" fill="#1E3A8A" fontSize="25" fontWeight="900" textAnchor="middle" fontFamily="sans-serif" letterSpacing="2">
          KONVENSI MONTEVIDEO · 1933
        </text>
      </g>

      {/* 4 Illustrated Watercolor Cards */}
      {cards.map((c, idx) => {
        const isCard4 = idx === 3;
        const tx = isCard4 ? c.x + windFlyX : c.x;
        const ty = isCard4 ? c.y + windFlyY : c.y;
        const rot = isCard4 ? windRot : (idx % 2 === 0 ? -1.5 : 1.5);
        const cardOpacity = isCard4 ? Math.max(0.15, 1 - blowProg * 0.9) : c.active ? 1 : 0.72;

        return (
          <g key={c.num}>
            {/* Empty red X slot left behind when Card 4 blows away */}
            {isCard4 && fail4 && (
              <g transform={`translate(${c.x}, ${c.y})`} opacity={Math.min(1, blowProg * 1.8)}>
                <rect x="-175" y="-140" width="350" height="280" rx="18" fill="rgba(220, 38, 38, 0.08)" stroke={GHIBLI_PALETTE.stampCrimson} strokeWidth="4" strokeDasharray="12 8" />
                <circle cx="0" cy="0" r="52" fill={GHIBLI_PALETTE.stampCrimson} />
                <text x="0" y="18" fill="#FFFFFF" fontSize="56" fontWeight="900" textAnchor="middle">
                  ✕
                </text>
              </g>
            )}

            <g transform={`translate(${tx}, ${ty}) rotate(${rot}) scale(${isCard4 ? 1 : 0.85 + 0.15 * c.scale})`} opacity={cardOpacity}>
              {/* Cool blue-violet card shadow */}
              <rect x="-168" y="-130" width="350" height="280" rx="18" fill={GHIBLI_PALETTE.castShadowCool} />
              <rect
                x="-175"
                y="-140"
                width="350"
                height="280"
                rx="18"
                fill="#FFFFFF"
                stroke={isCard4 && fail4 ? GHIBLI_PALETTE.stampCrimson : c.active ? '#15803D' : '#64748B'}
                strokeWidth="4.5"
              />

              {/* Charming Mini Watercolor Icon */}
              {c.icon === 'house' && (
                <g transform="translate(0, -68)">
                  <polygon points="-42,10 0,-26 42,10" fill="#EF4444" stroke="#1E293B" strokeWidth="2.5" />
                  <rect x="-32" y="10" width="64" height="36" fill="#FEF3C7" stroke="#1E293B" strokeWidth="2.5" />
                  <circle cx="-48" cy="34" r="10" fill="#38BDF8" />
                  <circle cx="48" cy="34" r="10" fill="#22C55E" />
                </g>
              )}
              {c.icon === 'island' && (
                <g transform="translate(0, -68)">
                  <ellipse cx="0" cy="36" rx="68" ry="16" fill="#38BDF8" />
                  <path d="M -48 34 Q 0 -10 48 34 Z" fill="#22C55E" stroke="#14532D" strokeWidth="2.5" />
                </g>
              )}
              {c.icon === 'hall' && (
                <g transform="translate(0, -68)">
                  <polygon points="-48,8 0,-24 48,8" fill="#D97706" stroke="#1E293B" strokeWidth="2.5" />
                  <rect x="-38" y="8" width="76" height="36" fill="#FDE68A" stroke="#1E293B" strokeWidth="2.5" />
                  <line x1="-18" y1="8" x2="-18" y2="44" stroke="#78350F" strokeWidth="5" />
                  <line x1="18" y1="8" x2="18" y2="44" stroke="#78350F" strokeWidth="5" />
                </g>
              )}
              {c.icon === 'seal' && (
                <g transform="translate(0, -68)">
                  <rect x="-42" y="-12" width="84" height="54" rx="6" fill="#FFFBEB" stroke="#1E293B" strokeWidth="2.5" />
                  <polyline points="-42,-12 0,18 42,-12" fill="none" stroke="#1E293B" strokeWidth="2.5" />
                  <circle cx="0" cy="18" r="11" fill={GHIBLI_PALETTE.stampCrimson} />
                </g>
              )}

              {c.title.split('\n').map((ln, lIdx) => (
                <text
                  key={lIdx}
                  x="0"
                  y={20 + lIdx * 36}
                  fill="#0F172A"
                  fontSize="28"
                  fontWeight="900"
                  textAnchor="middle"
                  fontFamily="Impact, sans-serif"
                  letterSpacing="1"
                >
                  {lIdx === 0 ? `${c.num} ${ln}` : ln}
                </text>
              ))}

              {/* Green Checkmark */}
              {c.active && (
                <g transform="translate(122, -96)">
                  <circle cx="0" cy="0" r="24" fill="#22C55E" stroke="#FFFFFF" strokeWidth="3" />
                  <text x="0" y="9" fill="#FFFFFF" fontSize="28" fontWeight="900" textAnchor="middle">
                    ✓
                  </text>
                </g>
              )}
            </g>
          </g>
        );
      })}

      {/* Wind Gust Lines when Card 4 Blows Away */}
      {fail4 && (
        <g stroke="#38BDF8" strokeWidth="5" strokeLinecap="round" fill="none" opacity={Math.sin(Math.min(1, blowProg) * Math.PI) * 0.85}>
          <path d={`M ${560 + blowProg * 140} 835 Q 760 755 ${980 + blowProg * 80} 635`} />
          <path d={`M ${620 + blowProg * 140} 895 Q 820 815 ${1020 + blowProg * 80} 705`} />
        </g>
      )}

      {/* Global Reusable Character mc_adit Reaching for Flying Card 4 */}
      <AditReusableRig
        characterId="mc_adit"
        artStyle="ghibli_cel"
        lightingPreset="sunlit_right"
        uid="gh_s4_adit"
        actor={{
          view: 'front',
          facing: 1,
          x: 205,
          y: 1095,
          scale: 0.72,
          pose: fail4 ? 'celebrate' : 'idle',
          mood: fail4 ? 'worried' : 'neutral',
          lookX: fail4 ? 0.72 : 0.35,
          lookY: fail4 ? -0.45 : -0.25,
        }}
      />

      <GhibliWindLeaves frame={frame} count={10} />
      <GhibliGouacheTexture idPrefix="s4" opacity={0.055} />
    </svg>
  );
};
