import React from 'react';
import { MlbbRoleKind, ROLE_B2_PALETTE } from './rolePalette';

export type RoleMood = 'neutral' | 'shock' | 'smirk' | 'confident' | 'focused' | 'calm' | 'stoic' | 'proud' | 'happy';

export type RolePose =
  | 'stand_idle'
  | 'hold_map_point'
  | 'roam_raise_shield'
  | 'jungler_slam_stamp'
  | 'mm_take_notes'
  | 'mm_aim_spotlight'
  | 'exp_brace_wall'
  | 'mid_conduct_radar'
  | 'squad_arms_crossed'
  | 'outro_point_cam';

export interface PureStickmanRoleB2Props {
  x: number;
  y: number;
  scale?: number;
  flipX?: boolean;
  frame?: number;
  role?: MlbbRoleKind;
  mood?: RoleMood;
  pose?: RolePose;
  isTalking?: boolean;
  lookX?: number;
  lookY?: number;
  showShadow?: boolean;
}

/**
 * 100% NEW pure stickman component for `oneshot_mlbb_role_dunia`.
 * - Dark navy-ink contours (#1C2541), pure clean white round head (#FFFFFF)
 * - Voice-driven mouth lip-sync & gentle syllable bounce when `isTalking` is true
 * - Expressive role props (Roamer shield/lanyard, Jungler stamp, MM blueprint/crosshair, EXP brace, Mid baton)
 */
export const PureStickmanRoleB2: React.FC<PureStickmanRoleB2Props> = ({
  x,
  y,
  scale = 1,
  flipX = false,
  frame = 0,
  role = 'narrator',
  mood = 'neutral',
  pose = 'stand_idle',
  isTalking = false,
  lookX = 0,
  lookY = 0,
  showShadow = true,
}) => {
  const talkBounce = isTalking ? Math.abs(Math.sin(frame * 0.65)) * 3.2 : 0;
  const idleBreathe = Math.sin(frame * 0.08) * 1.4;
  const dy = -(talkBounce * 0.7) + idleBreathe;

  const blinkPhase = frame % 112;
  const isBlinking = blinkPhase >= 106 && blinkPhase <= 109;

  // Base joints from grounded feet (0,0)
  let hip = { x: 0, y: -88 + dy * 0.3 };
  let shoulder = { x: 0, y: -158 + dy * 0.6 };
  let head = { x: 0, y: -206 + dy };

  let legL = { kneeX: -18, kneeY: -45, footX: -28, footY: 0 };
  let legR = { kneeX: 18, kneeY: -45, footX: 28, footY: 0 };
  let armL = { elbowX: -28, elbowY: -120, handX: -18, handY: -90 };
  let armR = { elbowX: 28, elbowY: -120, handX: 18, handY: -90 };

  switch (pose) {
    case 'hold_map_point':
      armL = { elbowX: -32, elbowY: -128, handX: -48, handY: -136 };
      armR = { elbowX: 38, elbowY: -148, handX: 66, handY: -176 };
      break;
    case 'roam_raise_shield':
      shoulder = { x: 4, y: -156 + dy * 0.6 };
      head = { x: 6, y: -204 + dy };
      armL = { elbowX: -34, elbowY: -130, handX: -54, handY: -152 };
      armR = { elbowX: 38, elbowY: -146, handX: 60, handY: -138 };
      legL = { kneeX: -24, kneeY: -45, footX: -36, footY: 0 };
      legR = { kneeX: 22, kneeY: -44, footX: 34, footY: 0 };
      break;
    case 'jungler_slam_stamp':
      shoulder = { x: 6, y: -152 + dy * 0.6 };
      head = { x: 8, y: -198 + dy };
      armL = { elbowX: -30, elbowY: -136, handX: -46, handY: -158 };
      armR = { elbowX: 44, elbowY: -130, handX: 64, handY: -102 };
      break;
    case 'mm_take_notes':
      armL = { elbowX: -24, elbowY: -120, handX: -4, handY: -116 };
      armR = { elbowX: 24, elbowY: -118, handX: 8, handY: -114 };
      break;
    case 'mm_aim_spotlight':
      armL = { elbowX: -28, elbowY: -122, handX: -16, handY: -88 };
      armR = { elbowX: 40, elbowY: -156, handX: 74, handY: -156 };
      break;
    case 'exp_brace_wall':
      shoulder = { x: 10, y: -152 + dy * 0.5 };
      head = { x: 12, y: -198 + dy };
      armL = { elbowX: 36, elbowY: -144, handX: 62, handY: -150 };
      armR = { elbowX: 34, elbowY: -120, handX: 62, handY: -122 };
      legL = { kneeX: -24, kneeY: -42, footX: -40, footY: 0 };
      legR = { kneeX: 20, kneeY: -46, footX: 30, footY: 0 };
      break;
    case 'mid_conduct_radar':
      armL = { elbowX: -36, elbowY: -146, handX: -58, handY: -168 };
      armR = { elbowX: 36, elbowY: -146, handX: 58, handY: -168 };
      break;
    case 'squad_arms_crossed':
      armL = { elbowX: -26, elbowY: -128, handX: 10, handY: -126 };
      armR = { elbowX: 26, elbowY: -126, handX: -10, handY: -122 };
      break;
    case 'outro_point_cam':
      armL = { elbowX: -26, elbowY: -122, handX: -16, handY: -90 };
      armR = { elbowX: 40, elbowY: -138, handX: 72, handY: -146 };
      break;
    default:
      break;
  }

  const ink = ROLE_B2_PALETTE.inkLine;
  const roleColors: Record<MlbbRoleKind, string> = {
    roamer: ROLE_B2_PALETTE.accentEmerald,
    jungler: ROLE_B2_PALETTE.accentGold,
    marksman: ROLE_B2_PALETTE.accentCoral,
    exp: ROLE_B2_PALETTE.accentCoral,
    mid: ROLE_B2_PALETTE.accentPurple,
    narrator: ROLE_B2_PALETTE.accentSky,
  };
  const roleAccent = roleColors[role];

  const eyeX1 = -11 + lookX * 3.5;
  const eyeX2 = 11 + lookX * 3.5;
  const eyeY = -4 + lookY * 2.5;
  const mouthOpen = isTalking ? 2 + Math.abs(Math.sin(frame * 0.8)) * 5 : 0;

  return (
    <g transform={`translate(${x}, ${y}) scale(${flipX ? -scale : scale}, ${scale})`}>
      {showShadow && <ellipse cx="0" cy="4" rx="46" ry="8" fill={ROLE_B2_PALETTE.shadowSoft} />}

      {/* Limbs & Torso */}
      <g filter="url(#b2RoleInk)" stroke={ink} strokeWidth="4.6" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d={`M ${hip.x} ${hip.y} L ${legL.kneeX} ${legL.kneeY} L ${legL.footX} ${legL.footY} L ${legL.footX - 11} ${legL.footY}`} />
        <path d={`M ${hip.x} ${hip.y} L ${legR.kneeX} ${legR.kneeY} L ${legR.footX} ${legR.footY} L ${legR.footX + 11} ${legR.footY}`} />
        <path d={`M ${hip.x} ${hip.y} L ${shoulder.x} ${shoulder.y}`} />
        <path d={`M ${shoulder.x} ${shoulder.y + 4} L ${armL.elbowX} ${armL.elbowY} L ${armL.handX} ${armL.handY}`} />
        <path d={`M ${shoulder.x} ${shoulder.y + 4} L ${armR.elbowX} ${armR.elbowY} L ${armR.handX} ${armR.handY}`} />
      </g>

      {/* Role Chest Lanyard / Emblem Pin (pure minimal ink + pastel color) */}
      {role !== 'narrator' && (
        <g transform={`translate(${shoulder.x}, ${shoulder.y + 22})`} filter="url(#b2RoleInk)">
          <rect x="-11" y="-11" width="22" height="22" rx="6" fill={roleAccent} stroke={ink} strokeWidth="2.4" />
          <circle cx="0" cy="0" r="4" fill="#FFFFFF" />
        </g>
      )}

      {/* Roamer Hand-Held Emerald Shield */}
      {pose === 'roam_raise_shield' && (
        <g transform={`translate(${armR.handX + 12}, ${armR.handY - 4})`} filter="url(#b2RoleInk)">
          <path
            d="M -22 -26 L 0 -34 L 22 -26 L 19 14 L 0 32 L -19 14 Z"
            fill={ROLE_B2_PALETTE.pastelEmerald}
            stroke={ROLE_B2_PALETTE.accentEmerald}
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <circle cx="-14" cy="0" r="4.5" fill="#FFFFFF" stroke={ink} strokeWidth="2.2" />
        </g>
      )}

      {/* Clean White Round Head */}
      <g transform={`translate(${head.x}, ${head.y})`}>
        <circle cx="0" cy="0" r="40" fill="#FFFFFF" stroke={ink} strokeWidth="4.6" filter="url(#b2RoleInk)" />

        {/* Eyes */}
        {isBlinking ? (
          <g stroke={ink} strokeWidth="3" strokeLinecap="round">
            <line x1={eyeX1 - 4} y1={eyeY} x2={eyeX1 + 4} y2={eyeY} />
            <line x1={eyeX2 - 4} y1={eyeY} x2={eyeX2 + 4} y2={eyeY} />
          </g>
        ) : (
          <g fill={ink}>
            <circle cx={eyeX1} cy={eyeY} r={mood === 'shock' ? 4.5 : 3.8} />
            <circle cx={eyeX2} cy={eyeY} r={mood === 'shock' ? 4.5 : 3.8} />
          </g>
        )}

        {/* Dynamic Eyebrows */}
        {(mood === 'confident' || mood === 'focused' || mood === 'stoic') && (
          <g stroke={ink} strokeWidth="2.6" strokeLinecap="round">
            <line x1={eyeX1 - 6} y1={eyeY - 12} x2={eyeX1 + 5} y2={eyeY - 9} />
            <line x1={eyeX2 - 5} y1={eyeY - 9} x2={eyeX2 + 6} y2={eyeY - 12} />
          </g>
        )}
        {mood === 'shock' && (
          <g stroke={ink} strokeWidth="2.6" strokeLinecap="round" fill="none">
            <path d={`M ${eyeX1 - 6} ${eyeY - 14} Q ${eyeX1} ${eyeY - 19} ${eyeX1 + 6} ${eyeY - 14}`} />
            <path d={`M ${eyeX2 - 6} ${eyeY - 14} Q ${eyeX2} ${eyeY - 19} ${eyeX2 + 6} ${eyeY - 14}`} />
          </g>
        )}

        {/* Mouth with VO lip-sync */}
        {mouthOpen > 1.5 ? (
          <ellipse cx="0" cy="15" rx="6.5" ry={mouthOpen} fill={ROLE_B2_PALETTE.pastelCoral} stroke={ink} strokeWidth="2.8" />
        ) : mood === 'happy' || mood === 'proud' ? (
          <path d="M -9 12 Q 0 21 9 12" fill="none" stroke={ink} strokeWidth="3.2" strokeLinecap="round" />
        ) : mood === 'smirk' || mood === 'confident' ? (
          <path d="M -6 15 Q 2 18 9 11" fill="none" stroke={ink} strokeWidth="3.2" strokeLinecap="round" />
        ) : mood === 'shock' ? (
          <ellipse cx="0" cy="16" rx="5.5" ry="7" fill={ROLE_B2_PALETTE.paperWarm} stroke={ink} strokeWidth="3" />
        ) : (
          <line x1="-6" y1="15" x2="6" y2="15" stroke={ink} strokeWidth="3.2" strokeLinecap="round" />
        )}
      </g>
    </g>
  );
};
