import React from 'react';
import { B2_PALETTE } from './b2Palette';

export type StickmanMood =
  | 'neutral'
  | 'curious'
  | 'worried'
  | 'shocked'
  | 'smug'
  | 'sleepy'
  | 'happy';

export type StickmanPose =
  | 'stand_idle'
  | 'stand_hold_phone'
  | 'stand_point_up'
  | 'stand_point_cam'
  | 'stand_nervous'
  | 'sit_chair_lean'
  | 'sit_hand_phone'
  | 'sit_boss_calm'
  | 'lean_mabar'
  | 'sit_bed_wake'
  | 'juggle_panic'
  | 'lounge_beanbag';

export type StickmanRole = 'hero' | 'hrd' | 'boss' | 'teammate';

export interface PureStickmanB2Props {
  x: number;
  y: number;
  scale?: number;
  flipX?: boolean;
  frame?: number;
  mood?: StickmanMood;
  pose?: StickmanPose;
  role?: StickmanRole;
  lookX?: number;
  lookY?: number;
  sweat?: boolean;
  showShadow?: boolean;
  headTiltDeg?: number;
  withPhoneInHand?: boolean;
  phoneScreenMode?: 'mlbb_mythic' | 'mlbb_lose' | 'job_app' | 'mabar' | 'epic_drop';
}

/**
 * 100% NEW pure round-headed stickman crafted specifically for B2-Colorful Hand-Drawn
 * ("mlbb-rank-gaji"). Sparse dot eyes, short line mouth, thin irregular charcoal ink
 * limbs, zero presets from CharacterShowcase / AditReusableRig.
 */
export const PureStickmanB2: React.FC<PureStickmanB2Props> = ({
  x,
  y,
  scale = 1,
  flipX = false,
  frame = 0,
  mood = 'neutral',
  pose = 'stand_idle',
  role = 'hero',
  lookX = 0,
  lookY = 0,
  sweat = false,
  showShadow = true,
  headTiltDeg = 0,
  withPhoneInHand = false,
  phoneScreenMode = 'mlbb_mythic',
}) => {
  const breathe = Math.sin(frame * 0.08) * 1.6;
  const blinkPhase = frame % 108;
  const isBlinking = blinkPhase >= 102 && blinkPhase <= 105;

  // Pose joint coordinates relative to ground anchor (0, 0)
  let hip = { x: 0, y: -88 };
  let shoulder = { x: 0, y: -158 + breathe * 0.5 };
  let head = { x: 0, y: -206 + breathe };

  let legL = { kneeX: -18, kneeY: -45, footX: -30, footY: 0 };
  let legR = { kneeX: 18, kneeY: -45, footX: 30, footY: 0 };

  let armL = { elbowX: -28, elbowY: -120, handX: -18, handY: -90 };
  let armR = { elbowX: 28, elbowY: -120, handX: 20, handY: -92 };
  let phonePos: { x: number; y: number; rot: number } | null = null;

  switch (pose) {
    case 'stand_hold_phone': {
      armL = { elbowX: -26, elbowY: -118, handX: -14, handY: -86 };
      armR = { elbowX: 34, elbowY: -116, handX: 54, handY: -150 + breathe * 0.4 };
      phonePos = { x: 58, y: -162 + breathe * 0.4, rot: 8 };
      break;
    }
    case 'stand_point_up': {
      armL = { elbowX: -24, elbowY: -122, handX: -14, handY: -88 };
      armR = { elbowX: 38, elbowY: -158, handX: 66, handY: -194 + breathe * 0.4 };
      break;
    }
    case 'stand_point_cam': {
      armL = { elbowX: -24, elbowY: -122, handX: -16, handY: -88 };
      armR = { elbowX: 40, elbowY: -136, handX: 70, handY: -144 + breathe * 0.3 };
      break;
    }
    case 'stand_nervous': {
      const shiver = Math.sin(frame * 0.55) * 1.4;
      shoulder = { x: shiver, y: -154 + breathe * 0.5 };
      head = { x: shiver, y: -200 + breathe };
      armL = { elbowX: -30, elbowY: -122, handX: -10, handY: -108 };
      armR = { elbowX: 32, elbowY: -122, handX: 10, handY: -108 };
      legL = { kneeX: -16, kneeY: -45, footX: -24, footY: 0 };
      legR = { kneeX: 16, kneeY: -45, footX: 24, footY: 0 };
      break;
    }
    case 'sit_chair_lean': {
      hip = { x: 0, y: -62 };
      shoulder = { x: 8, y: -130 + breathe * 0.5 };
      head = { x: 12, y: -178 + breathe };
      legL = { kneeX: 36, kneeY: -62, footX: 38, footY: 0 };
      legR = { kneeX: 48, kneeY: -62, footX: 52, footY: 0 };
      armL = { elbowX: 28, elbowY: -104, handX: 52, handY: -98 };
      armR = { elbowX: 38, elbowY: -108, handX: 66, handY: -102 };
      break;
    }
    case 'sit_hand_phone': {
      hip = { x: 0, y: -62 };
      shoulder = { x: 10, y: -130 + breathe * 0.4 };
      head = { x: 14, y: -178 + breathe };
      legL = { kneeX: 36, kneeY: -62, footX: 36, footY: 0 };
      legR = { kneeX: 46, kneeY: -62, footX: 48, footY: 0 };
      armL = { elbowX: -16, elbowY: -100, handX: 4, handY: -76 };
      armR = { elbowX: 38, elbowY: -112, handX: 74, handY: -104 };
      phonePos = { x: 78, y: -116, rot: 22 };
      break;
    }
    case 'sit_boss_calm': {
      hip = { x: 0, y: -68 };
      shoulder = { x: -4, y: -140 + breathe * 0.4 };
      head = { x: -4, y: -188 + breathe };
      legL = { kneeX: 34, kneeY: -68, footX: 36, footY: 0 };
      legR = { kneeX: 44, kneeY: -68, footX: 46, footY: 0 };
      armL = { elbowX: -26, elbowY: -108, handX: -18, handY: -86 };
      armR = { elbowX: 30, elbowY: -112, handX: 50, handY: -118 };
      break;
    }
    case 'lean_mabar': {
      const thumbTap = Math.sin(frame * 0.7) * 3;
      hip = { x: 0, y: -64 };
      shoulder = { x: 16, y: -126 + breathe * 0.5 };
      head = { x: 24, y: -172 + breathe };
      legL = { kneeX: 30, kneeY: -64, footX: 28, footY: 0 };
      legR = { kneeX: 42, kneeY: -64, footX: 42, footY: 0 };
      armL = { elbowX: 36, elbowY: -104, handX: 58, handY: -116 + thumbTap * 0.4 };
      armR = { elbowX: 42, elbowY: -102, handX: 64, handY: -114 - thumbTap * 0.4 };
      phonePos = { x: 64, y: -120, rot: -65 };
      break;
    }
    case 'sit_bed_wake': {
      const jolt = Math.sin(frame * 0.14) * 1.5;
      hip = { x: 0, y: -32 };
      shoulder = { x: 6, y: -104 + jolt };
      head = { x: 8, y: -152 + jolt };
      legL = { kneeX: 44, kneeY: -32, footX: 84, footY: -34 };
      legR = { kneeX: 48, kneeY: -26, footX: 90, footY: -28 };
      armL = { elbowX: -24, elbowY: -86, handX: -18, handY: -54 };
      armR = { elbowX: 32, elbowY: -88, handX: 54, handY: -114 };
      phonePos = { x: 58, y: -126, rot: 10 };
      break;
    }
    case 'juggle_panic': {
      const wave = Math.sin(frame * 0.35) * 14;
      shoulder = { x: 0, y: -154 };
      head = { x: Math.sin(frame * 0.25) * 3, y: -202 };
      armL = { elbowX: -36, elbowY: -164 + wave * 0.4, handX: -62, handY: -186 - wave * 0.6 };
      armR = { elbowX: 36, elbowY: -164 - wave * 0.4, handX: 62, handY: -186 + wave * 0.6 };
      legL = { kneeX: -22, kneeY: -45, footX: -34, footY: 0 };
      legR = { kneeX: 22, kneeY: -45, footX: 34, footY: 0 };
      break;
    }
    case 'lounge_beanbag': {
      const bob = Math.sin(frame * 0.12) * 2;
      hip = { x: -8, y: -38 };
      shoulder = { x: -34, y: -88 + bob * 0.4 };
      head = { x: -46, y: -134 + bob };
      legL = { kneeX: 36, kneeY: -52, footX: 66, footY: -18 };
      legR = { kneeX: 46, kneeY: -42, footX: 78, footY: -12 };
      armL = { elbowX: -14, elbowY: -66, handX: 14, handY: -94 };
      armR = { elbowX: -2, elbowY: -70, handX: 20, handY: -96 };
      phonePos = { x: 20, y: -102, rot: -52 };
      break;
    }
    default:
      break;
  }

  const inkStroke = B2_PALETTE.inkDark;
  const strokeW = 4.5;

  // Facial eye/mouth rendering in head-local coordinates
  const eyeCenterY = -4;
  const eyeLeftX = -11 + lookX * 3.5;
  const eyeRightX = 11 + lookX * 3.5;
  const eyeOffsetY = eyeCenterY + lookY * 2.5;

  return (
    <g transform={`translate(${x}, ${y}) scale(${flipX ? -scale : scale}, ${scale})`}>
      {/* Soft warm ground shadow */}
      {showShadow && pose !== 'sit_bed_wake' && pose !== 'lounge_beanbag' && (
        <ellipse cx="0" cy="3" rx="46" ry="8" fill={B2_PALETTE.shadowWarm} />
      )}

      {/* Legs & flat grounded foot ticks */}
      <g filter="url(#b2HandInk)" stroke={inkStroke} strokeWidth={strokeW} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d={`M ${hip.x} ${hip.y} L ${legL.kneeX} ${legL.kneeY} L ${legL.footX} ${legL.footY}`} />
        <path d={`M ${legL.footX} ${legL.footY} L ${legL.footX - 11} ${legL.footY}`} />
        <path d={`M ${hip.x} ${hip.y} L ${legR.kneeX} ${legR.kneeY} L ${legR.footX} ${legR.footY}`} />
        <path d={`M ${legR.footX} ${legR.footY} L ${legR.footX + 11} ${legR.footY}`} />

        {/* Torso */}
        <path d={`M ${hip.x} ${hip.y} Q ${(hip.x + shoulder.x) * 0.5 - 2} ${(hip.y + shoulder.y) * 0.5} ${shoulder.x} ${shoulder.y}`} />

        {/* Role minimal tie for HRD / Boss (pure ink + pastel accent, no jacket rig) */}
        {(role === 'hrd' || role === 'boss') && (
          <path
            d={`M ${shoulder.x + 2} ${shoulder.y + 8} L ${shoulder.x - 4} ${shoulder.y + 34} L ${shoulder.x + 2} ${shoulder.y + 42} L ${shoulder.x + 8} ${shoulder.y + 34} Z`}
            fill={role === 'boss' ? B2_PALETTE.mustard : B2_PALETTE.slateMid}
            stroke={inkStroke}
            strokeWidth={2.4}
          />
        )}

        {/* Arms */}
        <path d={`M ${shoulder.x} ${shoulder.y + 4} L ${armL.elbowX} ${armL.elbowY} L ${armL.handX} ${armL.handY}`} />
        <path d={`M ${shoulder.x} ${shoulder.y + 4} L ${armR.elbowX} ${armR.elbowY} L ${armR.handX} ${armR.handY}`} />
      </g>

      {/* Smartphone in hand when held */}
      {withPhoneInHand && phonePos && (
        <g transform={`translate(${phonePos.x}, ${phonePos.y}) rotate(${phonePos.rot})`}>
          <rect
            x="-13"
            y="-22"
            width="26"
            height="44"
            rx="5"
            fill={B2_PALETTE.inkDark}
            stroke={B2_PALETTE.inkDark}
            strokeWidth="2"
          />
          <rect
            x="-10"
            y="-17"
            width="20"
            height="33"
            rx="2"
            fill={
              phoneScreenMode === 'mlbb_lose'
                ? B2_PALETTE.rosePale
                : phoneScreenMode === 'mlbb_mythic'
                ? B2_PALETTE.butterPale
                : phoneScreenMode === 'epic_drop'
                ? B2_PALETTE.lavenderPale
                : B2_PALETTE.slatePale
            }
          />
          {/* Simple graphic icon on tiny screen */}
          {phoneScreenMode === 'mlbb_lose' ? (
            <path d="M -5 -5 L 5 5 M 5 -5 L -5 5" stroke={B2_PALETTE.crimsonMuted} strokeWidth="2.5" strokeLinecap="round" />
          ) : phoneScreenMode === 'mlbb_mythic' ? (
            <polygon points="0,-10 7,-2 4,7 -4,7 -7,-2" fill={B2_PALETTE.mustard} stroke={B2_PALETTE.inkDark} strokeWidth="1.2" />
          ) : (
            <g stroke={B2_PALETTE.slateDark} strokeWidth="1.8" strokeLinecap="round">
              <line x1="-6" y1="-8" x2="6" y2="-8" />
              <line x1="-6" y1="0" x2="4" y2="0" />
              <line x1="-6" y1="8" x2="2" y2="8" />
            </g>
          )}
          {/* Small gripping hand dot over phone edge for physical contact */}
          <circle cx="-11" cy="8" r="4" fill={B2_PALETTE.paperLight} stroke={B2_PALETTE.inkDark} strokeWidth="2.2" />
        </g>
      )}

      {/* Round hand-drawn head */}
      <g transform={`translate(${head.x}, ${head.y}) rotate(${headTiltDeg})`}>
        <circle
          cx="0"
          cy="0"
          r="39"
          fill={B2_PALETTE.paperLight}
          stroke={inkStroke}
          strokeWidth={strokeW}
          filter="url(#b2HandInk)"
        />

        {/* Boss floating mini paper crown */}
        {role === 'boss' && (
          <path
            d="M -18 -42 L -20 -60 L -8 -49 L 0 -64 L 8 -49 L 20 -60 L 18 -42 Z"
            fill={B2_PALETTE.mustard}
            stroke={inkStroke}
            strokeWidth="2.8"
            strokeLinejoin="round"
            filter="url(#b2HandInk)"
          />
        )}

        {/* Sparse dot eyes */}
        {isBlinking ? (
          <g stroke={inkStroke} strokeWidth="2.8" strokeLinecap="round">
            <line x1={eyeLeftX - 4} y1={eyeOffsetY} x2={eyeLeftX + 4} y2={eyeOffsetY} />
            <line x1={eyeRightX - 4} y1={eyeOffsetY} x2={eyeRightX + 4} y2={eyeOffsetY} />
          </g>
        ) : (
          <g fill={inkStroke}>
            <circle cx={eyeLeftX} cy={eyeOffsetY} r={mood === 'shocked' ? 4.4 : 3.6} />
            <circle cx={eyeRightX} cy={eyeOffsetY} r={mood === 'shocked' ? 4.4 : 3.6} />
          </g>
        )}

        {/* HRD wire glasses */}
        {role === 'hrd' && (
          <g fill="none" stroke={inkStroke} strokeWidth="2.2">
            <circle cx={eyeLeftX} cy={eyeOffsetY} r="9" />
            <circle cx={eyeRightX} cy={eyeOffsetY} r="9" />
            <line x1={eyeLeftX + 9} y1={eyeOffsetY} x2={eyeRightX - 9} y2={eyeOffsetY} />
          </g>
        )}

        {/* Subtle expressive brows only when mood calls for it */}
        {mood === 'worried' && (
          <g stroke={inkStroke} strokeWidth="2.4" strokeLinecap="round">
            <line x1={eyeLeftX - 6} y1={eyeOffsetY - 11} x2={eyeLeftX + 4} y2={eyeOffsetY - 14} />
            <line x1={eyeRightX - 4} y1={eyeOffsetY - 14} x2={eyeRightX + 6} y2={eyeOffsetY - 11} />
          </g>
        )}
        {mood === 'curious' && (
          <g stroke={inkStroke} strokeWidth="2.4" strokeLinecap="round">
            <line x1={eyeLeftX - 5} y1={eyeOffsetY - 11} x2={eyeLeftX + 5} y2={eyeOffsetY - 11} />
            <path d={`M ${eyeRightX - 5} ${eyeOffsetY - 14} Q ${eyeRightX} ${eyeOffsetY - 18} ${eyeRightX + 5} ${eyeOffsetY - 13}`} fill="none" />
          </g>
        )}
        {mood === 'shocked' && (
          <g stroke={inkStroke} strokeWidth="2.6" strokeLinecap="round" fill="none">
            <path d={`M ${eyeLeftX - 6} ${eyeOffsetY - 13} Q ${eyeLeftX} ${eyeOffsetY - 19} ${eyeLeftX + 6} ${eyeOffsetY - 13}`} />
            <path d={`M ${eyeRightX - 6} ${eyeOffsetY - 13} Q ${eyeRightX} ${eyeOffsetY - 19} ${eyeRightX + 6} ${eyeOffsetY - 13}`} />
          </g>
        )}
        {mood === 'smug' && (
          <g stroke={inkStroke} strokeWidth="2.4" strokeLinecap="round">
            <line x1={eyeLeftX - 5} y1={eyeOffsetY - 12} x2={eyeLeftX + 5} y2={eyeOffsetY - 9} />
            <line x1={eyeRightX - 5} y1={eyeOffsetY - 9} x2={eyeRightX + 5} y2={eyeOffsetY - 12} />
          </g>
        )}

        {/* Minimal short line mouth */}
        {mood === 'neutral' || mood === 'curious' ? (
          <line x1="-6" y1="15" x2="6" y2="15" stroke={inkStroke} strokeWidth="3.2" strokeLinecap="round" />
        ) : mood === 'happy' ? (
          <path d="M -8 13 Q 0 22 8 13" fill="none" stroke={inkStroke} strokeWidth="3.2" strokeLinecap="round" />
        ) : mood === 'smug' ? (
          <path d="M -5 16 Q 3 19 9 11" fill="none" stroke={inkStroke} strokeWidth="3.2" strokeLinecap="round" />
        ) : mood === 'worried' || mood === 'sleepy' ? (
          <path d="M -7 18 Q 0 13 7 18" fill="none" stroke={inkStroke} strokeWidth="3.0" strokeLinecap="round" />
        ) : (
          <ellipse cx="0" cy="17" rx="5.5" ry="7.5" fill={B2_PALETTE.paperWarm} stroke={inkStroke} strokeWidth="3.0" />
        )}

        {/* Sweat drop for comic anxiety */}
        {sweat && (
          <path
            d="M 28 -18 C 32 -10 35 -5 33 0 C 31 4 25 4 24 0 C 23 -5 26 -11 28 -18 Z"
            fill={B2_PALETTE.slatePale}
            stroke={B2_PALETTE.slateDark}
            strokeWidth="2"
          />
        )}
      </g>
    </g>
  );
};
