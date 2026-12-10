import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { ActorState, CharacterAgeStage, CharacterAppearance, CharacterPose } from '../types';

interface Character3DProps {
  appearance: CharacterAppearance;
  actor: ActorState;
  prevPose?: CharacterPose;
  poseBlend?: number;
  prevAgeStage?: CharacterAgeStage;
  ageBlend?: number;
  isTalking: boolean;
  talkFrame: number;
  beatIdx?: number;
  beatProgress?: number;
  rimColor?: string;
  uid?: string;
  frozen?: boolean;
  freezeFrame?: number;
  hideGroundShadow?: boolean;
  auraFoot?: boolean;
  sunglasses?: boolean;
}

function renderLeftFootAura(frame: number, x: number, y: number) {
  const pulse = 0.85 + 0.2 * Math.sin(frame * 0.45);
  return (
    <g transform={`translate(${x}, ${y}) scale(${pulse})`}>
      <ellipse cx="0" cy="0" rx="54" ry="20" fill="rgba(168, 85, 247, 0.35)" stroke="#FACC15" strokeWidth="2.5" />
      <path
        d="M -38 4 Q -46 -32 -18 -54 Q -4 -30 4 -62 Q 22 -32 38 -42 Q 46 -12 34 8 Z"
        fill="rgba(168, 85, 247, 0.65)"
        stroke="#C084FC"
        strokeWidth="2.5"
      />
      <path
        d="M -22 6 Q -24 -18 -8 -34 Q 2 -14 14 -36 Q 24 -14 20 8 Z"
        fill="rgba(250, 204, 21, 0.82)"
      />
    </g>
  );
}

const parseHexRgb = (hex: string): [number, number, number] => {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

const lerpHex = (hexA: string, hexB: string, t: number): string => {
  const c = Math.max(0, Math.min(1, t));
  if (c <= 0.001) return hexA;
  if (c >= 0.999) return hexB;
  const [r1, g1, b1] = parseHexRgb(hexA);
  const [r2, g2, b2] = parseHexRgb(hexB);
  const r = Math.round(r1 + (r2 - r1) * c);
  const g = Math.round(g1 + (g2 - g1) * c);
  const b = Math.round(b1 + (b2 - b1) * c);
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
};

const getAgeStageMetrics = (stage: CharacterAgeStage) => {
  switch (stage) {
    case 'prime_32':
    case 'part3_prime':
      return {
        muscleScale: 1.14,
        armBulk: 1.12,
        shoulderSlump: 0,
        elderFactor: 0,
        whiteHairFactor: 0,
        hairLong: 1.0,
        beardFullness: 1.0,
      };
    case 'elder_72':
    case 'part3_elder':
      return {
        muscleScale: 0.96,
        armBulk: 0.94,
        shoulderSlump: 5.5,
        elderFactor: 1.0,
        whiteHairFactor: 0,
        hairLong: 0.35,
        beardFullness: 0.95,
      };
    case 'elder_92':
    case 'part4_final':
      return {
        muscleScale: 0.9,
        armBulk: 0.88,
        shoulderSlump: 8.5,
        elderFactor: 1.0,
        whiteHairFactor: 1.0,
        hairLong: 0.28,
        beardFullness: 1.0,
      };
    case 'year2_5':
    case 'part2':
      return {
        muscleScale: 1.05,
        armBulk: 1.03,
        shoulderSlump: 0,
        elderFactor: 0,
        whiteHairFactor: 0,
        hairLong: 0.55,
        beardFullness: 0.65,
      };
    default:
      return {
        muscleScale: 1.0,
        armBulk: 1.0,
        shoulderSlump: 0,
        elderFactor: 0,
        whiteHairFactor: 0,
        hairLong: 0,
        beardFullness: 0,
      };
  }
};

interface PoseKinematics {
  leftArmRot: number;
  rightArmRot: number;
  leftForearmRot: number;
  rightForearmRot: number;
  leftLegRot: number;
  rightLegRot: number;
  bodyLean: number;
}

function computeSquatJumpState(pose: CharacterPose, beatProgress: number) {
  const isSquatJumpPose = pose === 'squat_ready_then_jump_high';
  const isJumpAirborne = isSquatJumpPose && beatProgress >= 0.7;
  const squatProgress = isSquatJumpPose ? Math.min(1, beatProgress / 0.24) : 0;
  const jumpAirProgress = isJumpAirborne ? Math.min(1, (beatProgress - 0.7) / 0.18) : 0;
  return { isSquatJumpPose, isJumpAirborne, squatProgress, jumpAirProgress };
}

const computePoseKinematics = (
  p: CharacterPose,
  frame: number,
  breathe: number,
  walkCycle: number,
  wakeSpring: number,
  isAsleepInBed: boolean,
  hasMoveTarget: boolean,
  beatIdx = 0,
  beatProgress = 0
): PoseKinematics => {
  const isMoving =
    p === 'walk' ||
    p === 'rush_dress' ||
    p === 'carry_shopping' ||
    p === 'carry_box' ||
    p === 'hold_handrail' ||
    (p === 'walk_cane' && hasMoveTarget) ||
    (p === 'cautious_retreat' && hasMoveTarget);

  const { isJumpAirborne, squatProgress, jumpAirProgress } = computeSquatJumpState(
    p,
    beatProgress
  );

  let leftLegRot = isMoving
    ? walkCycle * (p === 'rush_dress' ? 28 : p === 'hold_handrail' || p === 'walk_cane' ? 11 : 20)
    : 0;
  let rightLegRot = isMoving
    ? -walkCycle * (p === 'rush_dress' ? 28 : p === 'hold_handrail' || p === 'walk_cane' ? 11 : 20)
    : 0;
  if (p === 'relax_luxury') {
    leftLegRot = -52;
    rightLegRot = -60;
  } else if (p === 'warmup_stretch_point') {
    leftLegRot = 9;
    rightLegRot = -9;
  } else if (p === 'turn_head_glowing_left_foot') {
    leftLegRot = 12;
    rightLegRot = -4;
  } else if (p === 'lean_left_90deg_kick_aura_sunglasses_drop') {
    leftLegRot = 62;
    rightLegRot = -18;
  } else if (p === 'casual_left_step_aura_farming') {
    leftLegRot = 26 + Math.sin(frame * 0.14) * 5;
    rightLegRot = -14;
  } else if (p === 'bounce_off_right_barrier_confused') {
    leftLegRot = -18;
    rightLegRot = 20;
  } else if (p === 'squat_ready_then_jump_high') {
    if (isJumpAirborne) {
      leftLegRot = 18 * jumpAirProgress;
      rightLegRot = -18 * jumpAirProgress;
    } else {
      leftLegRot = 18 * squatProgress;
      rightLegRot = -18 * squatProgress;
    }
  } else if (p === 'hold_lower_back_wince') {
    leftLegRot = 11;
    rightLegRot = -11;
  } else if (p === 'morning_stretch_then_bed_collapse_crush') {
    if (beatProgress >= 0.68) {
      leftLegRot = 28;
      rightLegRot = -28;
    } else {
      leftLegRot = 6;
      rightLegRot = -6;
    }
  } else if (p === 'free_leap_arms_wide_open') {
    const airborne = Math.sin(Math.min(1, beatProgress * 1.15) * Math.PI);
    leftLegRot = 24 * airborne;
    rightLegRot = -24 * airborne;
  } else if (p === 'slam_gate_jawdrop_carrying_sack') {
    leftLegRot = 16;
    rightLegRot = -14;
  } else if (p === 'cut_chain_scissors_bend_then_wide_eyed_freeze') {
    leftLegRot = 14;
    rightLegRot = -14;
  } else if (p === 'turn_slowly_toward_alley_dread') {
    leftLegRot = -8;
    rightLegRot = 8;
  } else if (p === 'cautious_retreat' && !isMoving) {
    leftLegRot = -14;
    rightLegRot = 16;
  } else if (p === 'ride_bike') {
    const pedal = Math.sin(frame * 0.38) * 28;
    leftLegRot = -34 + pedal;
    rightLegRot = -34 - pedal;
  } else if (p === 'pet_dog') {
    leftLegRot = -44;
    rightLegRot = 36;
  } else if (p === 'fishing_river') {
    leftLegRot = -52;
    rightLegRot = -36;
  } else if (p === 'sit_journals' || p === 'peaceful_chair') {
    leftLegRot = -66;
    rightLegRot = -62;
  }

  let leftArmRot = 10 + breathe * 2;
  let rightArmRot = -10 - breathe * 2;
  let leftForearmRot = 4;
  let rightForearmRot = -4;

  if (p === 'walk') {
    leftArmRot = -walkCycle * 24;
    rightArmRot = walkCycle * 24;
    leftForearmRot = -12;
    rightForearmRot = 12;
  } else if (p === 'rush_dress') {
    leftArmRot = 12 + Math.sin(frame * 0.42) * 4;
    leftForearmRot = -144;
    rightArmRot = -26 + walkCycle * 15;
    rightForearmRot = 38;
  } else if (p === 'wake_shock_bed') {
    if (isAsleepInBed) {
      leftArmRot = 18;
      leftForearmRot = -22;
      rightArmRot = -18;
      rightForearmRot = 22;
    } else {
      const fling = interpolate(wakeSpring, [0, 1], [18, 98]);
      leftArmRot = fling;
      leftForearmRot = 32;
      rightArmRot = -fling;
      rightForearmRot = -32;
    }
  } else if (p === 'look_around') {
    leftArmRot = 20 + Math.sin(frame * 0.1) * 4;
    leftForearmRot = 42;
    rightArmRot = -20 - Math.sin(frame * 0.1) * 4;
    rightForearmRot = -42;
  } else if (p === 'confused_shrug') {
    const shrugLift = Math.sin(frame * 0.18) * 4.5;
    leftArmRot = 24 + shrugLift;
    leftForearmRot = 90;
    rightArmRot = -24 - shrugLift;
    rightForearmRot = -90;
  } else if (p === 'carry_shopping') {
    leftArmRot = 24 + walkCycle * 9;
    leftForearmRot = 44;
    rightArmRot = -46 - walkCycle * 9;
    rightForearmRot = -52;
  } else if (p === 'celebrate') {
    const wave = Math.sin(frame * 0.28) * 12;
    leftArmRot = 140 + wave;
    rightArmRot = -140 - wave;
    leftForearmRot = 18;
    rightForearmRot = -18;
  } else if (p === 'panic') {
    const shake = Math.sin(frame * 0.48) * 4;
    leftArmRot = 126 + shake;
    rightArmRot = -126 - shake;
    leftForearmRot = 96;
    rightForearmRot = -96;
  } else if (p === 'car_panic') {
    const shake = Math.sin(frame * 0.48) * 4.5;
    leftArmRot = 88 + Math.sin(frame * 0.28) * 6;
    leftForearmRot = 6;
    rightArmRot = -126 - shake;
    rightForearmRot = -96;
  } else if (p === 'phone_check' || p === 'phone') {
    leftArmRot = 12;
    rightArmRot = -52 + Math.sin(frame * 0.12) * 3;
    rightForearmRot = -62;
  } else if (p === 'cover_nose') {
    leftArmRot = 14;
    rightArmRot = -152;
    rightForearmRot = -102;
  } else if (p === 'hold_solar') {
    leftArmRot = 48;
    leftForearmRot = -36;
    rightArmRot = -54;
    rightForearmRot = 30;
  } else if (p === 'relax_luxury') {
    leftArmRot = 54;
    leftForearmRot = -20;
    rightArmRot = -28;
    rightForearmRot = 104 + Math.sin(frame * 0.08) * 3;
  } else if (p === 'turn_faucet') {
    leftArmRot = 18;
    leftForearmRot = -24;
    rightArmRot = -66 + Math.sin(frame * 0.42) * 11;
    rightForearmRot = -42 + Math.cos(frame * 0.42) * 9;
  } else if (p === 'cautious_retreat') {
    leftArmRot = 34;
    leftForearmRot = -64;
    rightArmRot = -56;
    rightForearmRot = -42;
  } else if (p === 'carry_box') {
    leftArmRot = 42;
    leftForearmRot = -72;
    rightArmRot = -42;
    rightForearmRot = 72;
  } else if (p === 'write_journal') {
    const scribble = Math.sin(frame * 0.44) * 8;
    leftArmRot = 16;
    leftForearmRot = -84;
    rightArmRot = -16 + scribble * 0.35;
    rightForearmRot = 84 + scribble;
  } else if (p === 'inspect_fuel') {
    leftArmRot = 38;
    leftForearmRot = -54;
    rightArmRot = -54 + Math.sin(frame * 0.16) * 5;
    rightForearmRot = -28;
  } else if (p === 'smirk') {
    leftArmRot = 28;
    leftForearmRot = -78;
    rightArmRot = -44;
    rightForearmRot = 24;
  } else if (p === 'ride_bike') {
    leftArmRot = 32;
    leftForearmRot = -48;
    rightArmRot = -32;
    rightForearmRot = 48;
  } else if (p === 'inspect_can') {
    leftArmRot = 44;
    leftForearmRot = -78;
    rightArmRot = -24;
    rightForearmRot = 56;
  } else if (p === 'farming_hoe') {
    const chop = Math.sin(frame * 0.28);
    leftArmRot = 28 + chop * 26;
    leftForearmRot = -48 - chop * 16;
    rightArmRot = -18 - chop * 22;
    rightForearmRot = 62 + chop * 14;
  } else if (p === 'read_book') {
    leftArmRot = 30;
    leftForearmRot = -84;
    rightArmRot = -30;
    rightForearmRot = 84;
  } else if (p === 'hallucinate_head') {
    const tremble = Math.sin(frame * 0.72) * 3.5;
    leftArmRot = 122 + tremble;
    leftForearmRot = 108;
    rightArmRot = -122 - tremble;
    rightForearmRot = -108;
  } else if (p === 'workout_dumbbell') {
    const curlL = (0.5 + 0.5 * Math.sin(frame * 0.34)) * 96;
    const curlR = (0.5 + 0.5 * Math.sin(frame * 0.34 + Math.PI * 0.6)) * 96;
    leftArmRot = 14;
    leftForearmRot = -14 - curlL;
    rightArmRot = -14;
    rightForearmRot = 14 + curlR;
  } else if (p === 'brush_teeth') {
    const scrub = Math.sin(frame * 0.92) * 10;
    leftArmRot = 16;
    leftForearmRot = -32;
    rightArmRot = -62;
    rightForearmRot = -118 + scrub;
  } else if (p === 'pet_dog') {
    leftArmRot = 22;
    leftForearmRot = -42;
    rightArmRot = -48 + Math.sin(frame * 0.28) * 6;
    rightForearmRot = -22;
  } else if (p === 'cut_metal_hurt') {
    leftArmRot = 36;
    leftForearmRot = -42;
    rightArmRot = -46;
    rightForearmRot = 38;
  } else if (p === 'hold_medicine') {
    leftArmRot = 16;
    leftForearmRot = -28;
    rightArmRot = -54 + Math.sin(frame * 0.24) * 3;
    rightForearmRot = -66;
  } else if (p === 'thumbs_up') {
    leftArmRot = 24;
    leftForearmRot = -68;
    rightArmRot = -66 + Math.sin(frame * 0.16) * 3;
    rightForearmRot = -86;
  } else if (p === 'flex_healthy') {
    const pump = Math.sin(frame * 0.18) * 4;
    leftArmRot = 88 + pump;
    leftForearmRot = 112;
    rightArmRot = -88 - pump;
    rightForearmRot = -112;
  } else if (p === 'fishing_river') {
    leftArmRot = 30;
    leftForearmRot = -58;
    rightArmRot = -44 + Math.sin(frame * 0.08) * 3;
    rightForearmRot = -30;
  } else if (p === 'hold_handrail') {
    leftArmRot = 14 + walkCycle * 10;
    leftForearmRot = -18;
    rightArmRot = -46 + Math.sin(frame * 0.14) * 3;
    rightForearmRot = -26;
  } else if (p === 'try_glasses') {
    leftArmRot = 28;
    leftForearmRot = -78;
    rightArmRot = -112 + Math.sin(frame * 0.16) * 4;
    rightForearmRot = -96;
  } else if (p === 'carry_new_solar') {
    leftArmRot = 48;
    leftForearmRot = -40;
    rightArmRot = -54;
    rightForearmRot = 36;
  } else if (p === 'sit_journals') {
    const pageWave = Math.sin(frame * 0.34) * 8;
    leftArmRot = 20;
    leftForearmRot = -82;
    rightArmRot = -22 + pageWave * 0.4;
    rightForearmRot = 84 + pageWave;
  } else if (p === 'walk_cane') {
    leftArmRot = 10 - walkCycle * 9;
    leftForearmRot = -8;
    rightArmRot = -26 + walkCycle * 9;
    rightForearmRot = -22;
  } else if (p === 'seal_steel_box') {
    const isPatBeat = beatIdx >= 1;
    const patMotion = isPatBeat ? Math.sin(frame * 0.24) * 6 : 0;
    const latchPress = !isPatBeat && beatProgress >= 0.56 ? 12 : 0;
    leftArmRot = isPatBeat ? 14 : 34;
    leftForearmRot = isPatBeat ? -24 : -68 - latchPress;
    rightArmRot = isPatBeat ? -36 + patMotion : -36;
    rightForearmRot = isPatBeat ? 52 + patMotion * 0.7 : 68 + latchPress;
  } else if (p === 'peaceful_chair') {
    leftArmRot = 20;
    leftForearmRot = -38;
    rightArmRot = -20;
    rightForearmRot = 38;
  } else if (p === 'wave') {
    const waveSwing = Math.sin(frame * 0.24) * 14;
    leftArmRot = 14 + breathe * 2;
    leftForearmRot = 6;
    rightArmRot = -138 + waveSwing;
    rightForearmRot = -24 + Math.cos(frame * 0.24) * 12;
  } else if (p === 'finger_snap') {
    const snapFlick = Math.sin(frame * 0.22) * 4;
    leftArmRot = 18;
    leftForearmRot = -18;
    rightArmRot = -94 + snapFlick;
    rightForearmRot = -46;
  } else if (p === 'point_camera') {
    leftArmRot = 16;
    leftForearmRot = -12;
    rightArmRot = -66 + Math.sin(frame * 0.16) * 4;
    rightForearmRot = -44;
  } else if (p === 'phone_rich') {
    leftArmRot = 18;
    leftForearmRot = -24;
    rightArmRot = -62 + Math.sin(frame * 0.1) * 2.5;
    rightForearmRot = -70;
  } else if (p === 'throw_lanyard') {
    const toss = Math.sin(frame * 0.24) * 10;
    leftArmRot = 132 + toss;
    leftForearmRot = 22;
    rightArmRot = -146 - toss;
    rightForearmRot = -18;
  } else if (p === 'shock_price') {
    const tremble = Math.sin(frame * 0.48) * 3.5;
    leftArmRot = 114 + tremble;
    leftForearmRot = 88;
    rightArmRot = -114 - tremble;
    rightForearmRot = -88;
  } else if (p === 'hold_worthless_cash') {
    leftArmRot = 30;
    leftForearmRot = -72;
    rightArmRot = -30;
    rightForearmRot = 72;
  } else if (p === 'hold_passbook') {
    const shiver = Math.sin(frame * 0.56) * 2.5;
    leftArmRot = 28 + shiver;
    leftForearmRot = -76;
    rightArmRot = -28 - shiver;
    rightForearmRot = 76;
  } else if (p === 'swipe_reject') {
    const sweep = Math.sin(frame * 0.25) * 14;
    leftArmRot = 18;
    leftForearmRot = -36;
    rightArmRot = -76 + sweep;
    rightForearmRot = -34 + sweep * 0.7;
  } else if (p === 'hold_box') {
    leftArmRot = 36;
    leftForearmRot = -74;
    rightArmRot = -36;
    rightForearmRot = 74;
  } else if (p === 'arms_crossed') {
    leftArmRot = 32;
    leftForearmRot = -96;
    rightArmRot = -32;
    rightForearmRot = 96;
  } else if (p === 'raise_paddle') {
    const bidWave = Math.sin(frame * 0.14) * 5;
    leftArmRot = 16;
    leftForearmRot = -24;
    rightArmRot = -148 + bidWave;
    rightForearmRot = -16;
  } else if (p === 'push_folder') {
    leftArmRot = 20;
    leftForearmRot = -32;
    rightArmRot = -52;
    rightForearmRot = -36;
  } else if (p === 'offer_contract') {
    const nod = Math.sin(frame * 0.15) * 3;
    leftArmRot = 42 + nod;
    leftForearmRot = -54;
    rightArmRot = -44 - nod;
    rightForearmRot = 52;
  } else if (p === 'point_board') {
    leftArmRot = 18;
    leftForearmRot = -22;
    rightArmRot = -102 + Math.sin(frame * 0.16) * 5;
    rightForearmRot = -22;
  } else if (p === 'freeze_spoon') {
    leftArmRot = 20;
    leftForearmRot = -40;
    rightArmRot = -54;
    rightForearmRot = -82;
  } else if (p === 'eating') {
    const scoop = Math.sin(frame * 0.18) * 14;
    leftArmRot = 18;
    leftForearmRot = -36;
    rightArmRot = -48;
    rightForearmRot = -88 + scoop;
  } else if (p === 'lean_forward') {
    leftArmRot = 24;
    leftForearmRot = -42;
    rightArmRot = -24;
    rightForearmRot = 42;
  } else if (p === 'sigh_slouch') {
    const sighDrop = Math.sin(frame * 0.12) * 2.5;
    leftArmRot = 8;
    leftForearmRot = -10 + sighDrop;
    rightArmRot = -8;
    rightForearmRot = 10 - sighDrop;
  } else if (p === 'hold_cup') {
    leftArmRot = 22;
    leftForearmRot = -58;
    rightArmRot = -38;
    rightForearmRot = -70;
  } else if (p === 'show_ktp') {
    leftArmRot = 14;
    leftForearmRot = -18;
    rightArmRot = -74 + Math.sin(frame * 0.14) * 3;
    rightForearmRot = -38;
  } else if (p === 'phone_choice') {
    leftArmRot = 36 + Math.sin(frame * 0.16) * 4;
    leftForearmRot = -52;
    rightArmRot = -56 + Math.sin(frame * 0.24) * 2.5;
    rightForearmRot = -58;
  } else if (p === 'look_up_shield_head') {
    const tremor = Math.sin(frame * 0.55) * 4;
    leftArmRot = 148 + tremor;
    leftForearmRot = 88;
    rightArmRot = -148 - tremor;
    rightForearmRot = -88;
  } else if (p === 'hold_phone_selfie_then_shiver_hug') {
    const isShiverPhase = beatProgress >= 0.5;
    const blend = isShiverPhase ? Math.min(1, (beatProgress - 0.5) * 5) : 0;
    const shiver = isShiverPhase ? Math.sin(frame * 1.4) * 3.5 : 0;
    leftArmRot = interpolate(blend, [0, 1], [24, 54 + shiver]);
    leftForearmRot = interpolate(blend, [0, 1], [-46, -112]);
    rightArmRot = interpolate(blend, [0, 1], [-110, -54 - shiver]);
    rightForearmRot = interpolate(blend, [0, 1], [-48, 112]);
  } else if (p === 'wrapped_in_blanket_check_dead_phone') {
    const shiver = Math.sin(frame * 0.85) * 2.2;
    leftArmRot = 38 + shiver;
    leftForearmRot = -88;
    rightArmRot = -52 + Math.sin(frame * 0.2) * 2.5;
    rightForearmRot = -64;
  } else if (p === 'twist_frozen_faucet_frustrated') {
    const jerk = Math.sin(frame * 0.65) * 14 + Math.cos(frame * 1.45) * 6;
    leftArmRot = 24;
    leftForearmRot = -42;
    rightArmRot = -72 + jerk;
    rightForearmRot = -34 + jerk * 0.6;
  } else if (p === 'sling_backpack_point_camera') {
    const isPointing = beatProgress >= 0.48;
    const pBlend = isPointing ? Math.min(1, (beatProgress - 0.48) * 5) : 0;
    leftArmRot = 22;
    leftForearmRot = -48;
    rightArmRot = interpolate(pBlend, [0, 1], [-34, -84]);
    rightForearmRot = interpolate(pBlend, [0, 1], [-56, -12]);
  } else if (p === 'warmup_stretch_point') {
    leftArmRot = 146 + Math.sin(frame * 0.2) * 5;
    leftForearmRot = -42;
    rightArmRot = -84 + Math.sin(frame * 0.14) * 3;
    rightForearmRot = -10;
  } else if (p === 'squat_ready_then_jump_high') {
    if (isJumpAirborne) {
      leftArmRot = interpolate(jumpAirProgress, [0, 1], [-18, 152]);
      leftForearmRot = interpolate(jumpAirProgress, [0, 1], [42, 12]);
      rightArmRot = interpolate(jumpAirProgress, [0, 1], [18, -152]);
      rightForearmRot = interpolate(jumpAirProgress, [0, 1], [-42, -12]);
    } else {
      const creakShake = beatProgress >= 0.36 ? Math.sin(frame * 1.9) * 2.5 : 0;
      leftArmRot = -18 * squatProgress + creakShake;
      leftForearmRot = 42 * squatProgress;
      rightArmRot = 18 * squatProgress - creakShake;
      rightForearmRot = -42 * squatProgress;
    }
  } else if (p === 'chill_sunglasses_coffee_cheers') {
    leftArmRot = 16;
    leftForearmRot = -22;
    rightArmRot = -76 + Math.sin(frame * 0.14) * 5;
    rightForearmRot = -44;
  } else if (p === 'hold_lower_back_wince') {
    const wince = Math.sin(frame * 0.65) * 3;
    leftArmRot = 36 + wince;
    leftForearmRot = -108;
    rightArmRot = -36 - wince;
    rightForearmRot = 108;
  } else if (p === 'point_camera_hold_back_comedy') {
    leftArmRot = 36 + Math.sin(frame * 0.2) * 2.5;
    leftForearmRot = -108;
    rightArmRot = -84 + Math.sin(frame * 0.16) * 3;
    rightForearmRot = -12;
  } else if (p === 'turn_head_glowing_left_foot') {
    leftArmRot = 18;
    leftForearmRot = -24;
    rightArmRot = -22;
    rightForearmRot = 26;
  } else if (p === 'open_empty_wallet_receipt_falls') {
    leftArmRot = 42;
    leftForearmRot = -76;
    rightArmRot = -42;
    rightForearmRot = 76;
  } else if (p === 'cornered_glance_right_left') {
    const panicShake = Math.sin(frame * 0.85) * 4;
    leftArmRot = 54 + panicShake;
    leftForearmRot = -96;
    rightArmRot = -54 - panicShake;
    rightForearmRot = 96;
  } else if (p === 'lean_left_90deg_kick_aura_sunglasses_drop') {
    leftArmRot = 74;
    leftForearmRot = -28;
    rightArmRot = -106;
    rightForearmRot = -16;
  } else if (p === 'casual_left_step_aura_farming') {
    leftArmRot = 16;
    leftForearmRot = -46;
    rightArmRot = -22;
    rightForearmRot = 58;
  } else if (p === 'bounce_off_right_barrier_confused') {
    const recoil = Math.sin(frame * 0.45) * 6;
    leftArmRot = 48 + recoil;
    leftForearmRot = -72;
    rightArmRot = -98 - recoil;
    rightForearmRot = -24;
  } else if (p === 'lower_sunglasses_point_camera') {
    leftArmRot = 80;
    leftForearmRot = -126;
    rightArmRot = -84 + Math.sin(frame * 0.16) * 3;
    rightForearmRot = -12;
  } else if (p === 'morning_stretch_then_bed_collapse_crush') {
    if (beatProgress < 0.68) {
      const stretchWave = Math.sin(frame * 0.14) * 5;
      leftArmRot = 146 + stretchWave;
      rightArmRot = -146 - stretchWave;
      leftForearmRot = -12;
      rightForearmRot = 12;
    } else {
      const shake = Math.sin(frame * 1.1) * 6;
      leftArmRot = 78 + shake;
      rightArmRot = -78 - shake;
      leftForearmRot = 36;
      rightForearmRot = -36;
    }
  } else if (p === 'cut_chain_scissors_bend_then_wide_eyed_freeze') {
    const tremble = Math.sin(frame * 0.95) * 4;
    if (beatProgress < 0.72) {
      leftArmRot = 44 + tremble;
      leftForearmRot = -92;
      rightArmRot = -44 - tremble;
      rightForearmRot = 92;
    } else {
      leftArmRot = 112;
      leftForearmRot = 58;
      rightArmRot = -112;
      rightForearmRot = -58;
    }
  } else if (p === 'slam_gate_jawdrop_carrying_sack') {
    leftArmRot = 68;
    leftForearmRot = 24;
    rightArmRot = -96;
    rightForearmRot = -14;
  } else if (p === 'read_phone_delighted_grin') {
    leftArmRot = 26 + Math.sin(frame * 0.16) * 4;
    leftForearmRot = 32;
    rightArmRot = -56 + Math.sin(frame * 0.14) * 3;
    rightForearmRot = -68;
  } else if (p === 'tap_pay_chains_shatter_deep_relief') {
    if (beatProgress < 0.44) {
      leftArmRot = 24;
      leftForearmRot = 48;
      rightArmRot = -62;
      rightForearmRot = -78;
    } else {
      leftArmRot = 122 + Math.sin(frame * 0.12) * 5;
      leftForearmRot = 18;
      rightArmRot = -122 - Math.sin(frame * 0.12) * 5;
      rightForearmRot = -18;
    }
  } else if (p === 'free_leap_arms_wide_open') {
    const wave = Math.sin(frame * 0.22) * 8;
    leftArmRot = 142 + wave;
    leftForearmRot = 14;
    rightArmRot = -142 - wave;
    rightForearmRot = -14;
  } else if (p === 'turn_slowly_toward_alley_dread') {
    const jitter = Math.sin(frame * 1.15) * 2.5;
    leftArmRot = 22 + jitter;
    leftForearmRot = 54;
    rightArmRot = -22 - jitter;
    rightForearmRot = -54;
  } else if (p === 'stare_deadpan_at_camera_final_hold') {
    leftArmRot = 10;
    leftForearmRot = 4;
    rightArmRot = -10;
    rightForearmRot = -4;
  }

  const bedTilt = p === 'wake_shock_bed' ? interpolate(wakeSpring, [0, 1], [-72, 2]) : 0;
  const bodyLean =
    p === 'rush_dress'
      ? 10
      : p === 'walk' || p === 'carry_shopping' || p === 'carry_box' || p === 'carry_new_solar'
      ? 4.2
      : p === 'walk_cane'
      ? 3.8
      : p === 'relax_luxury'
      ? -10
      : p === 'peaceful_chair'
      ? -13
      : p === 'shock_price'
      ? -10.5
      : p === 'throw_lanyard'
      ? -4.5
      : p === 'hold_worthless_cash' || p === 'hold_passbook'
      ? 5.5
      : p === 'write_journal'
      ? 8.5
      : p === 'seal_steel_box'
      ? 7.5
      : p === 'turn_faucet' || p === 'read_book' || p === 'hold_handrail' || p === 'sit_journals'
      ? 6.5
      : p === 'inspect_fuel' || p === 'inspect_can' || p === 'hold_medicine' || p === 'try_glasses'
      ? 4.5
      : p === 'farming_hoe'
      ? 9.0 + Math.sin(frame * 0.28) * 6.5
      : p === 'ride_bike' || p === 'pet_dog'
      ? 15
      : p === 'fishing_river'
      ? 7
      : p === 'cut_metal_hurt'
      ? 10
      : p === 'cautious_retreat'
      ? -5.5
      : p === 'celebrate' || p === 'flex_healthy' || p === 'thumbs_up'
      ? -2.5
      : p === 'lean_forward'
      ? 9.0
      : p === 'sigh_slouch'
      ? 7.5
      : p === 'hold_cup'
      ? 2.0
      : p === 'warmup_stretch_point'
      ? -3.5 + Math.sin(frame * 0.16) * 2.2
      : p === 'squat_ready_then_jump_high'
      ? isJumpAirborne
        ? -4.5
        : 15 * squatProgress
      : p === 'chill_sunglasses_coffee_cheers'
      ? -5.0
      : p === 'hold_lower_back_wince'
      ? 14.0
      : p === 'point_camera_hold_back_comedy'
      ? 4.5
      : p === 'turn_head_glowing_left_foot' || p === 'casual_left_step_aura_farming'
      ? -4.5
      : p === 'open_empty_wallet_receipt_falls'
      ? 6.5
      : p === 'cornered_glance_right_left'
      ? 4.0 + Math.sin(frame * 0.4) * 2.0
      : p === 'lean_left_90deg_kick_aura_sunglasses_drop'
      ? -20.0
      : p === 'bounce_off_right_barrier_confused'
      ? -12.0 + Math.sin(frame * 0.35) * 3.0
      : p === 'lower_sunglasses_point_camera'
      ? 3.0
      : p === 'morning_stretch_then_bed_collapse_crush'
      ? beatProgress >= 0.68
        ? -14
        : -3
      : p === 'cut_chain_scissors_bend_then_wide_eyed_freeze'
      ? 9.0
      : p === 'slam_gate_jawdrop_carrying_sack'
      ? 11.0
      : p === 'free_leap_arms_wide_open'
      ? -6.5
      : p === 'turn_slowly_toward_alley_dread'
      ? -5.0
      : p === 'stare_deadpan_at_camera_final_hold'
      ? 0
      : bedTilt + Math.sin(frame * 0.05) * 1.0;

  return {
    leftArmRot,
    rightArmRot,
    leftForearmRot,
    rightForearmRot,
    leftLegRot,
    rightLegRot,
    bodyLean,
  };
};

/**
 * 3D-Wannabe Pixar-Inspired Articulated Rig (v3.1 Smooth Edition)
 * - Smooth spring-interpolated pose transitions & seamless shoulder/elbow joints
 * - Strictly voice-gated continuous lip-sync (mouth ONLY opens during active spoken words)
 * - Outfits: sleepwear, casual_hoodie, work_rush
 * - 18 dynamic poses & 3-stage beard growth (0, 1, 2)
 */
export const Character3D: React.FC<Character3DProps> = ({
  appearance,
  actor,
  prevPose,
  poseBlend = 1,
  prevAgeStage,
  ageBlend = 1,
  isTalking,
  talkFrame,
  beatIdx = 0,
  beatProgress = 0,
  rimColor = '#FFFFFF',
  uid = 'mc',
  frozen = false,
  freezeFrame = 0,
  hideGroundShadow = false,
  auraFoot = false,
  sunglasses = false,
}) => {
  const rawFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const frame = frozen ? freezeFrame : rawFrame;
  const effectiveTalkFrame = frozen ? freezeFrame : talkFrame;
  const effectiveIsTalking = frozen ? false : isTalking;

  const ageStage = actor.ageStage ?? 'part1';
  const targetMetrics = getAgeStageMetrics(ageStage);
  const prevMetrics = prevAgeStage && ageBlend < 1 ? getAgeStageMetrics(prevAgeStage) : targetMetrics;

  const muscleScale = interpolate(ageBlend, [0, 1], [prevMetrics.muscleScale, targetMetrics.muscleScale]);
  const armBulk = interpolate(ageBlend, [0, 1], [prevMetrics.armBulk, targetMetrics.armBulk]);
  const shoulderSlump = interpolate(ageBlend, [0, 1], [prevMetrics.shoulderSlump, targetMetrics.shoulderSlump]);
  const elderFactor = interpolate(ageBlend, [0, 1], [prevMetrics.elderFactor, targetMetrics.elderFactor]);
  const whiteHairFactor = interpolate(ageBlend, [0, 1], [prevMetrics.whiteHairFactor, targetMetrics.whiteHairFactor]);
  const hairLong = interpolate(ageBlend, [0, 1], [prevMetrics.hairLong, targetMetrics.hairLong]);
  const beardFullness = interpolate(ageBlend, [0, 1], [prevMetrics.beardFullness, targetMetrics.beardFullness]);

  const isYear2_5 = ageStage === 'year2_5' || ageStage === 'part2';
  const isPrime32 = ageStage === 'prime_32' || ageStage === 'part3_prime';
  const isElder92 = ageStage === 'elder_92' || ageStage === 'part4_final';
  const isElderStage = ageStage === 'elder_72' || ageStage === 'part3_elder' || isElder92;
  const isOlderStage = isYear2_5 || isPrime32 || isElderStage || prevMetrics.elderFactor > 0 || prevMetrics.beardFullness > 0;
  const hasGlasses =
    actor.glasses !== undefined ? actor.glasses : isElder92 ? true : Boolean(appearance.glasses);

  // Smoothly interpolate skin & graying/white hair & beard colors across ageStage transitions
  const grayHairBase = lerpHex(appearance.hairBase, '#9CA3AF', elderFactor);
  const grayHairHighlight = lerpHex(appearance.hairHighlight, '#E5E7EB', elderFactor);
  const grayHairDeep = lerpHex('#09090B', '#4B5563', elderFactor);
  const resolvedHairBase = lerpHex(grayHairBase, '#F1F5F9', whiteHairFactor);
  const resolvedHairHighlight = lerpHex(grayHairHighlight, '#FFFFFF', whiteHairFactor);
  const resolvedHairDeep = lerpHex(grayHairDeep, '#CBD5E1', whiteHairFactor);
  const resolvedSkinLight = lerpHex(appearance.skinLight, '#E5B79A', elderFactor);
  const resolvedSkinMid = lerpHex(appearance.skinMid, '#CE9B7D', elderFactor);
  const resolvedSkinShadow = lerpHex(appearance.skinShadow, '#A37054', elderFactor);

  const rakaStage = actor.stage ?? appearance.defaultStage;
  const isRaka = appearance.id === 'mc_raka' || Boolean(rakaStage);
  const isFemale = appearance.gender === 'female';

  const stageOutfit =
    rakaStage === 'c1_gamer'
      ? 'raka_gamer'
      : rakaStage === 'c2_sultan'
      ? 'raka_sultan'
      : rakaStage === 'c3_overwhelmed'
      ? 'raka_overwhelmed'
      : rakaStage === 'c4_philosopher'
      ? 'raka_philosopher'
      : undefined;

  const defaultOutfit = stageOutfit
    ? stageOutfit
    : isPrime32
    ? 'outdoor_vest'
    : isElderStage
    ? 'elder_cardigan'
    : appearance.defaultOutfit ?? (actor.shirt ? 'business_suit' : 'casual_hoodie');
  const outfit = actor.outfit ?? defaultOutfit;
  const pose = actor.pose;
  const suitBaseColor = actor.shirt ?? appearance.hoodieMid ?? '#1E293B';
  const tieColor = appearance.tieColor ?? '#DC2626';
  const resolvedHairStyle =
    rakaStage === 'c2_sultan'
      ? 'slick_back'
      : rakaStage === 'c1_gamer' || rakaStage === 'c3_overwhelmed'
      ? 'curtain_bangs'
      : rakaStage === 'c4_philosopher'
      ? 'messy_asian'
      : appearance.hairStyle;
  const eyeBagOpacity =
    actor.mood === 'deadpan'
      ? 0.42
      : rakaStage === 'c3_overwhelmed'
      ? 0.46
      : rakaStage === 'c1_gamer'
      ? 0.24
      : pose === 'hallucinate_head' || pose === 'hold_medicine'
      ? 0.34
      : 0;
  const stageSlump = rakaStage === 'c3_overwhelmed' ? 4.5 : 0;

  // Entrance motion (smooth spring)
  let entranceX = 0;
  let entranceY = 0;
  let entranceScale = 1;
  if (actor.entrance && actor.entrance !== 'none') {
    const prog = spring({
      frame: Math.max(0, effectiveTalkFrame),
      fps,
      config: { damping: 16, stiffness: 120, mass: 0.9 },
    });
    if (actor.entrance === 'slide_left') entranceX = (1 - prog) * -280;
    if (actor.entrance === 'slide_right') entranceX = (1 - prog) * 280;
    if (actor.entrance === 'pop_up') {
      entranceY = (1 - prog) * 140;
      entranceScale = 0.85 + 0.15 * prog;
    }
  }

  // Smooth eased positional walk/retreat inside beat
  const moveEase = interpolate(beatProgress, [0.04, 0.88], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const smoothMove = moveEase * moveEase * (3 - 2 * moveEase);
  const baseX = actor.moveToX !== undefined ? interpolate(smoothMove, [0, 1], [actor.x, actor.moveToX]) : actor.x;
  const baseY = actor.moveToY !== undefined ? interpolate(smoothMove, [0, 1], [actor.y, actor.moveToY]) : actor.y;

  // Wake-from-Bed Timing (Scene 1 Beat 1)
  const isBedWake = pose === 'wake_shock_bed';
  const wakeTriggerFrame = 7;
  const wakeSpring = isBedWake
    ? spring({
        frame: Math.max(0, effectiveTalkFrame - wakeTriggerFrame),
        fps,
        config: { damping: 11, stiffness: 195, mass: 0.78 },
      })
    : 1;
  const isAsleepInBed = isBedWake && effectiveTalkFrame < wakeTriggerFrame;

  // Smooth animation primitives
  const isMoving =
    pose === 'walk' ||
    pose === 'rush_dress' ||
    pose === 'carry_shopping' ||
    pose === 'carry_box' ||
    pose === 'hold_handrail' ||
    (pose === 'walk_cane' && actor.moveToX !== undefined) ||
    (pose === 'cautious_retreat' && actor.moveToX !== undefined);
  const strideSpeed =
    pose === 'rush_dress'
      ? 0.46
      : pose === 'walk_cane'
      ? 0.14
      : pose === 'hold_handrail'
      ? 0.18
      : pose === 'cautious_retreat'
      ? 0.24
      : 0.32;
  const isShiveringWinter =
    pose === 'hold_phone_selfie_then_shiver_hug' && beatProgress >= 0.5;
  const isPanicking =
    pose === 'panic' || pose === 'car_panic' || pose === 'hallucinate_head' || actor.mood === 'panic';
  const breathe = Math.sin(frame * 0.085);
  const walkCycle = isMoving ? Math.sin(frame * strideSpeed) : 0;
  const bikeBob = pose === 'ride_bike' ? Math.sin(frame * 0.76) * 2.5 : 0;
  const walkBob = isMoving
    ? (0.5 - 0.5 * Math.cos(frame * strideSpeed * 2)) *
      (pose === 'rush_dress' ? -14 : pose === 'hold_handrail' || pose === 'walk_cane' ? -3.5 : -10)
    : bikeBob;
  const talkBounce = effectiveIsTalking && !isAsleepInBed ? (0.5 - 0.5 * Math.cos(effectiveTalkFrame * 0.42)) * -3.0 : 0;
  const panicTremorX = isShiveringWinter
    ? Math.sin(frame * 1.4) * 2.4
    : isPanicking
    ? Math.sin(frame * 0.85) * 1.4
    : 0;
  const panicTremorY = isShiveringWinter
    ? Math.cos(frame * 1.65) * 1.4
    : isPanicking
    ? Math.cos(frame * 1.05) * 1.0
    : 0;

  // Squash & Stretch
  let squashX = 1;
  let squashY = 1;
  if (isBedWake) {
    const jumpPeak = Math.sin(Math.min(1, wakeSpring) * Math.PI);
    squashY = 1 + jumpPeak * 0.11;
    squashX = 1 - jumpPeak * 0.07;
  } else if (pose === 'shock_price') {
    const recoilPop = spring({
      frame: Math.max(0, effectiveTalkFrame),
      fps,
      config: { damping: 9, stiffness: 215 },
    });
    const recoilArc = Math.sin(Math.min(1, recoilPop) * Math.PI);
    squashY = 1 - recoilArc * 0.065;
    squashX = 1 + recoilArc * 0.055;
  } else if (
    pose === 'confused_shrug' ||
    pose === 'celebrate' ||
    pose === 'throw_lanyard' ||
    pose === 'thumbs_up' ||
    pose === 'flex_healthy' ||
    pose === 'wave'
  ) {
    const popProg = spring({ frame: Math.max(0, effectiveTalkFrame), fps, config: { damping: 12, stiffness: 165 } });
    const arc = Math.sin(Math.min(1, popProg) * Math.PI);
    squashY = 1 + arc * 0.055;
    squashX = 1 - arc * 0.04;
  }

  const shockRecoilX =
    pose === 'shock_price'
      ? interpolate(
          spring({
            frame: Math.max(0, effectiveTalkFrame),
            fps,
            config: { damping: 9, stiffness: 195 },
          }),
          [0, 1],
          [0, -18 * actor.facing]
        )
      : 0;

  const isHurtSeated = pose === 'cut_metal_hurt' && actor.mood === 'panic';
  const isPeacefulClosed =
    pose === 'peaceful_chair' && (beatIdx >= 1 ? beatProgress >= 0.44 : false);
  const bedOffsetY = isBedWake ? interpolate(wakeSpring, [0, 1], [-58, -52]) : 0;
  const bedOffsetX = isBedWake ? interpolate(wakeSpring, [0, 1], [-18, 0]) : 0;
  const relaxOffsetY =
    pose === 'relax_luxury'
      ? 42
      : pose === 'peaceful_chair'
      ? 48
      : pose === 'write_journal' || pose === 'sit_journals'
      ? 28
      : 0;
  const { isSquatJumpPose, isJumpAirborne, squatProgress, jumpAirProgress } =
    computeSquatJumpState(pose, beatProgress);
  const squatJumpY = isSquatJumpPose
    ? isJumpAirborne
      ? -280 * Math.sin(jumpAirProgress * Math.PI * 0.62)
      : 66 * squatProgress + (beatProgress >= 0.36 ? Math.sin(frame * 1.9) * 2.4 : 0)
    : 0;
  const crouchOffsetY =
    pose === 'cautious_retreat'
      ? 18
      : pose === 'pet_dog'
      ? 92
      : pose === 'fishing_river'
      ? 52
      : isHurtSeated
      ? 112
      : pose === 'cut_metal_hurt'
      ? 18
      : pose === 'ride_bike'
      ? 26
      : pose === 'hold_lower_back_wince'
      ? 24
      : pose === 'squat_ready_then_jump_high'
      ? squatJumpY
      : pose === 'morning_stretch_then_bed_collapse_crush'
      ? beatProgress >= 0.68
        ? 46
        : 0
      : pose === 'free_leap_arms_wide_open'
      ? -112 * Math.sin(Math.min(1, beatProgress * 1.15) * Math.PI)
      : pose === 'cut_chain_scissors_bend_then_wide_eyed_freeze'
      ? 26
      : 0;

  const frontLegScaleY = isBedWake
    ? 0.72
    : isSquatJumpPose
    ? isJumpAirborne
      ? 1 - 0.16 * jumpAirProgress
      : 1 - 0.30 * squatProgress
    : pose === 'hold_lower_back_wince' || pose === 'cut_chain_scissors_bend_then_wide_eyed_freeze'
    ? 0.88
    : pose === 'morning_stretch_then_bed_collapse_crush' && beatProgress >= 0.68
    ? 0.78
    : 1;

  const totalY =
    baseY + entranceY + walkBob + talkBounce + breathe * 2.2 + panicTremorY + bedOffsetY + relaxOffsetY + crouchOffsetY;
  const totalX = baseX + entranceX + panicTremorX + bedOffsetX + shockRecoilX;
  const scale = (actor.scale ?? 1) * entranceScale;

  // Secondary motion: head tilt, hair bounce, drawstring sway, look sweep
  const lookAroundSweep =
    pose === 'look_around'
      ? Math.sin(effectiveTalkFrame * 0.14)
      : pose === 'cornered_glance_right_left'
      ? Math.sin(effectiveTalkFrame * 0.24)
      : 0;
  const effectiveLookX =
    pose === 'look_around' || pose === 'cornered_glance_right_left'
      ? lookAroundSweep * 0.9
      : actor.lookX ?? 0;
  const effectiveLookY = actor.lookY ?? 0;

  const headTilt =
    (effectiveIsTalking && !isAsleepInBed ? Math.sin(effectiveTalkFrame * 0.22) * 3.0 : Math.sin(frame * 0.05) * 1.3) +
    (actor.mood === 'shock' ? -3.5 : 0) +
    (actor.mood === 'worried' ? 3.5 : 0) +
    (pose === 'confused_shrug' ? 7 : 0) +
    (pose === 'read_book' || pose === 'inspect_fuel' || pose === 'inspect_can' ? 5 : 0) +
    (pose === 'sigh_slouch' ? 6 : 0) +
    (pose === 'look_around' ? lookAroundSweep * 6 : 0) +
    (actor.headTilt ?? 0);

  const stringSway = Math.sin(frame * 0.15) * 3.5 + walkCycle * 8 + (pose === 'rush_dress' ? -7 : 0);
  const hairBounce = isMoving
    ? Math.sin(frame * strideSpeed - 0.6) * 2.6
    : isBedWake
    ? Math.sin(Math.min(1, wakeSpring) * Math.PI) * -6
    : breathe * 1.1;

  // Natural blinking
  const blinkCycle = frame % 112;
  const isBlinking =
    !frozen &&
    (Boolean(actor.eyeBlink) ||
      isAsleepInBed ||
      isPeacefulClosed ||
      (actor.mood !== 'shock' &&
        actor.mood !== 'panic' &&
        ((blinkCycle >= 104 && blinkCycle <= 108) ||
          (blinkCycle >= 100 && blinkCycle <= 102 && frame % 336 > 220))));

  // Continuous smooth mouth kinematics (STRICTLY gated by isTalking!)
  const voiceActive = effectiveIsTalking && !isAsleepInBed;
  const mouthOpenScale = actor.mouthOpenScale ?? 1.0;
  const mouthOpen = voiceActive ? (0.24 + 0.76 * Math.abs(Math.sin(effectiveTalkFrame * 0.66))) * mouthOpenScale : 0;
  const mouthRx = voiceActive ? 10.5 + 5.0 * (0.5 + 0.5 * Math.cos(effectiveTalkFrame * 0.42)) : 0;
  const mouthRy = voiceActive ? 2.2 + mouthOpen * 9.5 : 0;

  // Gaze tracking
  const gx = effectiveLookX * 5.6;
  const gy = effectiveLookY * 3.8;

  const showSunglasses =
    Boolean(sunglasses) ||
    pose === 'chill_sunglasses_coffee_cheers' ||
    pose === 'lower_sunglasses_point_camera';
  const sunglassesDropProg =
    pose === 'lean_left_90deg_kick_aura_sunglasses_drop'
      ? spring({
          frame: Math.max(0, frame - Math.round(fps * 0.85)),
          fps,
          config: { damping: 12, stiffness: 210 },
        })
      : 1;
  const sunglassesOffsetY =
    pose === 'lower_sunglasses_point_camera'
      ? 11
      : pose === 'lean_left_90deg_kick_aura_sunglasses_drop'
      ? interpolate(sunglassesDropProg, [0, 1], [-58, 0])
      : 0;
  const sunglassesTilt = pose === 'lower_sunglasses_point_camera' ? -6 : 0;

  // Smoothly interpolated kinematics between prevPose -> pose
  const targetKin = computePoseKinematics(
    pose,
    frame,
    breathe,
    walkCycle,
    wakeSpring,
    isAsleepInBed,
    actor.moveToX !== undefined,
    beatIdx,
    beatProgress
  );
  const prevKin =
    prevPose && poseBlend < 1
      ? computePoseKinematics(
          prevPose,
          frame,
          breathe,
          walkCycle,
          wakeSpring,
          isAsleepInBed,
          actor.moveToX !== undefined,
          beatIdx,
          beatProgress
        )
      : targetKin;

  const leftArmRot = interpolate(poseBlend, [0, 1], [prevKin.leftArmRot, targetKin.leftArmRot]);
  const rightArmRot =
    pose === 'try_glasses' && hasGlasses
      ? -36
      : interpolate(poseBlend, [0, 1], [prevKin.rightArmRot, targetKin.rightArmRot]);
  const leftForearmRot = interpolate(poseBlend, [0, 1], [prevKin.leftForearmRot, targetKin.leftForearmRot]);
  const rightForearmRot =
    pose === 'try_glasses' && hasGlasses
      ? 48
      : interpolate(poseBlend, [0, 1], [prevKin.rightForearmRot, targetKin.rightForearmRot]);
  const leftLegRot = interpolate(poseBlend, [0, 1], [prevKin.leftLegRot, targetKin.leftLegRot]);
  const rightLegRot = interpolate(poseBlend, [0, 1], [prevKin.rightLegRot, targetKin.rightLegRot]);
  const baseBodyLean = interpolate(poseBlend, [0, 1], [prevKin.bodyLean, targetKin.bodyLean]);
  const bodyLean = pose === 'peaceful_chair' ? baseBodyLean : baseBodyLean + shoulderSlump + stageSlump;

  const beardLevel =
    actor.beard === false
      ? 0
      : actor.beardLevel ?? (actor.beard === true ? 1 : isPrime32 ? 3 : isOlderStage ? 2 : 0);
  const showSurvivorBeard =
    actor.beard !== false && (actor.beard === true || isOlderStage || beardFullness > 0.1) && beardLevel > 0;

  // Unique gradient IDs
  const gSkin = `${uid}_skin`;
  const gHoodie = `${uid}_hoodie`;
  const gHoodiePocket = `${uid}_pocket`;
  const gSleep = `${uid}_sleepwear`;
  const gCasualTee = `${uid}_casual_tee`;
  const gSmartShirt = `${uid}_smart_shirt`;
  const gBusinessSuit = `${uid}_business_suit`;
  const gTee = `${uid}_survival_tee`;
  const gJacket = `${uid}_survival_jacket`;
  const gVest = `${uid}_outdoor_vest`;
  const gCardigan = `${uid}_elder_cardigan`;
  const gPants = `${uid}_pants`;
  const gHair = `${uid}_hair`;
  const gShadow = `${uid}_softShadow`;
  const gEye = `${uid}_eye`;

  // ==============================================================
  // FACIAL EXPRESSIONS (FRONT VIEW)
  // ==============================================================
  const renderFrontFace = () => {
    const eyeScaleY = isBlinking
      ? 0.08
      : actor.mood === 'deadpan'
      ? 0.62
      : actor.mood === 'happy'
      ? 0.85
      : actor.mood === 'shock' || actor.mood === 'panic'
      ? 1.18
      : 1.0;

    let leftBrow = 'M -46 -32 Q -30 -40 -14 -33';
    let rightBrow = 'M 14 -33 Q 30 -40 46 -32';
    if (isAsleepInBed) {
      leftBrow = 'M -46 -26 Q -30 -30 -14 -26';
      rightBrow = 'M 14 -26 Q 30 -30 46 -26';
    } else if (actor.mood === 'deadpan') {
      leftBrow = 'M -46 -21 L -14 -21';
      rightBrow = 'M 14 -21 L 46 -21';
    } else if (actor.mood === 'shock' || actor.mood === 'panic') {
      leftBrow = 'M -46 -41 Q -30 -52 -14 -40';
      rightBrow = 'M 14 -40 Q 30 -52 46 -41';
    } else if (actor.mood === 'worried') {
      leftBrow = 'M -46 -28 Q -30 -34 -14 -42';
      rightBrow = 'M 14 -42 Q 30 -34 46 -28';
    } else if (actor.mood === 'disgusted') {
      leftBrow = 'M -46 -36 Q -30 -26 -14 -30';
      rightBrow = 'M 14 -30 Q 30 -26 46 -36';
    } else if (actor.mood === 'smirk') {
      leftBrow = 'M -46 -31 Q -30 -35 -14 -31';
      rightBrow = 'M 14 -34 Q 30 -45 46 -36';
    } else if (actor.mood === 'happy') {
      leftBrow = 'M -46 -36 Q -30 -46 -14 -36';
      rightBrow = 'M 14 -36 Q 30 -46 46 -36';
    }

    // Mouth: STRICTLY closed unless voiceActive === true!
    const renderMouth = () => {
      if (isAsleepInBed) {
        return <path d="M -9 35 Q 0 38 9 35" stroke="#6E3B2E" strokeWidth="3.2" fill="none" strokeLinecap="round" />;
      }

      if (voiceActive) {
        return (
          <g transform="translate(0, 35)">
            <ellipse cx="0" cy="0" rx={mouthRx} ry={mouthRy} fill="#4A1A1A" stroke="#7A4535" strokeWidth="1.8" />
            {mouthRy > 5.0 && (
              <path
                d={`M ${-mouthRx * 0.72} ${-mouthRy * 0.58} Q 0 ${-mouthRy * 0.25} ${mouthRx * 0.72} ${-mouthRy * 0.58} L ${mouthRx * 0.65} ${-mouthRy * 0.15} Q 0 ${mouthRy * 0.05} ${-mouthRx * 0.65} ${-mouthRy * 0.15} Z`}
                fill="#FFFFFF"
              />
            )}
            {mouthRy > 6.5 && (
              <ellipse cx="0" cy={mouthRy * 0.55} rx={mouthRx * 0.55} ry={mouthRy * 0.34} fill="#D95D5D" />
            )}
          </g>
        );
      }

      // Silent / Pause / Between Words: ALL moods render a clean CLOSED mouth!
      switch (actor.mood) {
        case 'happy':
          return (
            <path d="M -18 32 Q 0 43 18 32" stroke="#6E3B2E" strokeWidth="4" fill="none" strokeLinecap="round" />
          );
        case 'shock':
        case 'panic':
          return (
            <path d="M -12 36 Q 0 33 12 36" stroke="#6E3B2E" strokeWidth="4" fill="none" strokeLinecap="round" />
          );
        case 'worried':
          return (
            <path d="M -15 39 Q 0 30 15 39" stroke="#6E3B2E" strokeWidth="4" fill="none" strokeLinecap="round" />
          );
        case 'disgusted':
          return (
            <path d="M -15 37 Q -4 31 5 38 Q 12 32 17 36" stroke="#6E3B2E" strokeWidth="4" fill="none" strokeLinecap="round" />
          );
        case 'smirk':
          return (
            <path d="M -14 34 Q 4 40 20 28" stroke="#6E3B2E" strokeWidth="4" fill="none" strokeLinecap="round" />
          );
        case 'deadpan':
          return (
            <path d="M -16 35 L 16 35" stroke="#1E1715" strokeWidth="4.2" fill="none" strokeLinecap="round" />
          );
        default:
          return (
            <path d="M -15 33 Q 0 41 15 33" stroke="#7A4535" strokeWidth="3.8" fill="none" strokeLinecap="round" />
          );
      }
    };

    return (
      <g>
        <ellipse cx="-38" cy="14" rx="15" ry="9" fill={appearance.blush} opacity="0.28" />
        <ellipse cx="38" cy="14" rx="15" ry="9" fill={appearance.blush} opacity="0.28" />

        {[-29, 29].map((ex, idx) =>
          isPeacefulClosed ? (
            <g key={idx} transform={`translate(${ex}, -6)`}>
              <path
                d="M -14 -2 Q 0 8 14 -2"
                stroke="#1E1715"
                strokeWidth="4.2"
                fill="none"
                strokeLinecap="round"
              />
              <path
                d="M -11 2 Q 0 9 11 2"
                stroke={resolvedSkinShadow}
                strokeWidth="2.2"
                fill="none"
                strokeLinecap="round"
                opacity="0.5"
              />
            </g>
          ) : (
            <g key={idx} transform={`translate(${ex}, -8) scale(1, ${eyeScaleY})`}>
              <ellipse cx="0" cy="-2" rx="15.5" ry="16.5" fill="rgba(60,30,18,0.18)" />
              <ellipse cx="0" cy="0" rx="14.5" ry="15.5" fill="#FDFDFD" />
              {actor.xrayEyes ? (
                <>
                  <circle cx={gx} cy={gy} r="12.5" fill="#38BDF8" opacity="0.28" />
                  <circle cx={gx} cy={gy} r="9.4" fill="#38BDF8" stroke="#E0F2FE" strokeWidth="1.5" />
                  <circle cx={gx} cy={gy} r="6.2" fill="none" stroke="#FACC15" strokeWidth="1.8" strokeDasharray="4 3" />
                  <circle cx={gx} cy={gy} r="3.6" fill="#0F172A" />
                  <circle cx={gx - 3.2} cy={gy - 3.6} r="2.8" fill="#FFFFFF" opacity="0.96" />
                </>
              ) : (
                <>
                  <circle cx={gx} cy={gy} r="9.2" fill={`url(#${gEye})`} />
                  <circle cx={gx} cy={gy} r="4.8" fill="#0F0B0A" />
                  <circle cx={gx - 3.6} cy={gy - 4.2} r="3.2" fill="#FFFFFF" opacity="0.96" />
                  <circle cx={gx + 3.2} cy={gy + 3.0} r="1.4" fill="#FFFFFF" opacity="0.72" />
                </>
              )}
              <path d="M -14.5 -3 Q 0 -18 14.5 -3" stroke="#1E1715" strokeWidth="3.6" fill="none" strokeLinecap="round" />
              {actor.mood === 'deadpan' && !isBlinking && (
                <>
                  <path d="M -15 -14 H 15 V -2 H -15 Z" fill={resolvedSkinMid} />
                  <line x1="-15" y1="-2" x2="15" y2="-2" stroke="#1E1715" strokeWidth="4" strokeLinecap="round" />
                </>
              )}
              {isFemale && (
                <path
                  d={idx === 0 ? 'M -14 -4 L -19 -9 M -11 -8 L -15 -13' : 'M 14 -4 L 19 -9 M 11 -8 L 15 -13'}
                  stroke="#1E1715"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
              )}
            </g>
          )
        )}

        <path d={leftBrow} stroke={resolvedHairBase} strokeWidth="7.5" fill="none" strokeLinecap="round" />
        <path d={rightBrow} stroke={resolvedHairBase} strokeWidth="7.5" fill="none" strokeLinecap="round" />

        <path d="M -6 14 Q 0 21 7 14" stroke={resolvedSkinShadow} strokeWidth="3.2" fill="none" strokeLinecap="round" />
        <ellipse cx="-2" cy="11" rx="4.5" ry="2.6" fill="#FFE7D6" opacity="0.55" />

        {/* Subtle Aging Wrinkle Lines (elder_72) */}
        {elderFactor > 0.12 && (
          <g stroke={resolvedSkinShadow} fill="none" strokeLinecap="round" opacity={elderFactor * 0.62}>
            {/* Forehead creases */}
            <path d="M -26 -46 Q 0 -52 26 -46" strokeWidth="2.2" />
            <path d="M -18 -54 Q 0 -59 18 -54" strokeWidth="1.9" />
            {/* Crow's-feet near eyes */}
            <path d="M -46 -12 L -54 -16 M -47 -6 L -55 -6" strokeWidth="1.9" />
            <path d="M 46 -12 L 54 -16 M 47 -6 L 55 -6" strokeWidth="1.9" />
            {/* Nasolabial smile lines */}
            <path d="M -26 15 Q -33 27 -27 38" strokeWidth="2.4" />
            <path d="M 26 15 Q 33 27 27 38" strokeWidth="2.4" />
          </g>
        )}

        {hasGlasses && !showSunglasses && (
          <g stroke="#1E293B" strokeWidth="4.2" fill="rgba(224,242,254,0.22)">
            <rect x="-50" y="-25" width="42" height="32" rx="10" />
            <rect x="8" y="-25" width="42" height="32" rx="10" />
            <line x1="-8" y1="-10" x2="8" y2="-10" strokeWidth="4" />
            {/* Specular lens glint */}
            <line x1="-43" y1="-19" x2="-31" y2="-5" stroke="#FFFFFF" strokeWidth="2.4" opacity="0.55" strokeLinecap="round" />
            <line x1="15" y1="-19" x2="27" y2="-5" stroke="#FFFFFF" strokeWidth="2.4" opacity="0.55" strokeLinecap="round" />
          </g>
        )}

        {showSunglasses && (
          <g transform={`translate(0, ${sunglassesOffsetY}) rotate(${sunglassesTilt})`}>
            <rect x="-52" y="-26" width="45" height="30" rx="9" fill="#0F172A" stroke="#1E293B" strokeWidth="4" />
            <rect x="7" y="-26" width="45" height="30" rx="9" fill="#0F172A" stroke="#1E293B" strokeWidth="4" />
            <line x1="-7" y1="-12" x2="7" y2="-12" stroke="#0F172A" strokeWidth="5" />
            <line x1="-44" y1="-20" x2="-28" y2="-4" stroke="#FFFFFF" strokeWidth="3.5" opacity="0.72" strokeLinecap="round" />
            <line x1="15" y1="-20" x2="31" y2="-4" stroke="#FFFFFF" strokeWidth="3.5" opacity="0.72" strokeLinecap="round" />
          </g>
        )}

        {/* Comedy Koyo Cabe Patch on Lower Cheek/Jaw for Backpain Scenes */}
        {(pose === 'hold_lower_back_wince' || pose === 'point_camera_hold_back_comedy') && (
          <g transform="translate(36, 26) rotate(-14)">
            <rect x="-13" y="-8" width="26" height="16" rx="4" fill="#FFFBEB" stroke="#DC2626" strokeWidth="2" />
            <circle cx="0" cy="0" r="3" fill="#DC2626" />
          </g>
        )}

        {/* Tired under-eye shadows when hallucinating / feverish / Raka gamer & overwhelmed */}
        {eyeBagOpacity > 0 && (
          <g fill="#334155" opacity={eyeBagOpacity}>
            <ellipse cx="-29" cy="9.5" rx="13.5" ry="4.8" />
            <ellipse cx="29" cy="9.5" rx="13.5" ry="4.8" />
            {rakaStage === 'c3_overwhelmed' && (
              <>
                <path d="M -41 11 Q -29 16 -17 11" stroke="#1E293B" strokeWidth="2.2" fill="none" />
                <path d="M 17 11 Q 29 16 41 11" stroke="#1E293B" strokeWidth="2.2" fill="none" />
              </>
            )}
          </g>
        )}

        {/* Survivor Beard (thicker & fuller for prime_32 & elder_72, light stubble for Raka beard:true) */}
        {showSurvivorBeard && (
          <g opacity={actor.beard === true && !isOlderStage ? 0.38 : 0.86}>
            <path
              d={
                beardLevel >= 3 || beardFullness >= 0.85
                  ? 'M -56 6 C -56 54 -34 78 0 78 C 34 78 56 54 56 6 C 48 30 35 45 22 45 C 14 45 12 29 0 27 C -12 29 -14 45 -22 45 C -35 45 -48 30 -56 6 Z'
                  : 'M -54 8 C -53 48 -31 69 0 69 C 31 69 53 48 54 8 C 48 30 35 44 22 44 C 15 44 13 30 0 28 C -13 30 -15 44 -22 44 C -35 44 -48 30 -54 8 Z'
              }
              fill={resolvedHairBase}
            />
            <path
              d="M -21 27 Q 0 19 21 27 Q 11 33 0 30 Q -11 33 -21 27 Z"
              fill={resolvedHairBase}
            />
            {beardFullness >= 0.8 && (
              <path
                d="M -24 58 Q 0 71 24 58"
                stroke={resolvedHairHighlight}
                strokeWidth="3.5"
                fill="none"
                strokeLinecap="round"
                opacity="0.48"
              />
            )}
          </g>
        )}

        {renderMouth()}

        {/* Toothpaste foam bubbles when brushing teeth */}
        {pose === 'brush_teeth' && (
          <g fill="#FFFFFF" stroke="#BAE6FD" strokeWidth="1.5" opacity="0.92">
            <circle cx={14 + Math.sin(frame * 0.8) * 3} cy="34" r="5" />
            <circle cx={21 + Math.cos(frame * 0.9) * 2} cy="39" r="3.8" />
            <circle cx={9 + Math.sin(frame * 0.7) * 2} cy="38" r="3.4" />
          </g>
        )}

        {(actor.mood === 'worried' ||
          actor.mood === 'panic' ||
          pose === 'farming_hoe' ||
          pose === 'workout_dumbbell' ||
          (actor.mood === 'shock' && !isAsleepInBed)) && (
          <path
            d={`M 54 ${-26 + (frame % 24) * 0.7} Q 62 ${-14 + (frame % 24) * 0.7} 54 ${-8 + (frame % 24) * 0.7} Q 46 ${-14 + (frame % 24) * 0.7} 54 ${-26 + (frame % 24) * 0.7} Z`}
            fill="#38BDF8"
            opacity={0.85 - (frame % 24) / 30}
          />
        )}
      </g>
    );
  };

  const renderPhoneRichProp = () => (
    <g transform={`translate(-4, 72) rotate(${-rightArmRot - rightForearmRot + 10})`}>
      <polygon
        points="-10,-26 10,-26 52,-128 -36,-116"
        fill={actor.mood === 'worried' ? '#EF4444' : '#FACC15'}
        opacity={actor.mood === 'worried' ? 0.24 : 0.34 + 0.08 * Math.sin(frame * 0.16)}
      />
      <circle
        cx="0"
        cy="-12"
        r="34"
        fill={actor.mood === 'worried' ? '#EF4444' : '#FACC15'}
        opacity={actor.mood === 'worried' ? 0.22 : 0.32}
      />
      <rect x="-15" y="-36" width="30" height="52" rx="5" fill="#0F172A" stroke="#FACC15" strokeWidth="2.5" />
      <rect
        x="-12"
        y="-31"
        width="24"
        height="42"
        rx="3"
        fill={actor.mood === 'worried' ? '#EF4444' : '#FDE047'}
      />
      <g transform={`scale(${actor.facing}, 1)`}>
        <text x="0" y="-7" fill="#0F172A" fontSize="9.5" fontWeight="900" textAnchor="middle">
          10M
        </text>
      </g>
    </g>
  );

  const renderThrowLanyardProp = () => (
    <g transform={`translate(0, 76) rotate(${-rightArmRot - rightForearmRot})`}>
      <g
        transform={`translate(${6 + Math.sin(frame * 0.14) * 14}, ${
          -42 - Math.abs(Math.sin(frame * 0.085)) * 78
        }) rotate(${Math.sin(frame * 0.2) * 24})`}
      >
        <path
          d="M -6 0 Q -20 -36 4 -62 Q 22 -38 8 0"
          stroke="#EF4444"
          strokeWidth="5"
          fill="none"
          strokeLinecap="round"
        />
        <rect x="-16" y="0" width="32" height="44" rx="4" fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5" />
        <rect x="-16" y="0" width="32" height="11" rx="3" fill="#0284C7" />
        <circle cx="0" cy="23" r="6" fill="#64748B" />
        <g transform={`scale(${actor.facing}, 1)`}>
          <text x="0" y="38" fill="#0F172A" fontSize="8" fontWeight="900" textAnchor="middle">
            ID
          </text>
        </g>
      </g>
    </g>
  );

  const renderPhonePropFront = () => {
    const mode = actor.phoneScreen ?? 'default';
    const isCracked = pose === 'phone' || isRaka;
    return (
      <g transform="translate(-8, 66) rotate(22)">
        <rect x="-14" y="-34" width="28" height="50" rx="5" fill="#0F172A" stroke="#64748B" strokeWidth="2.5" />
        <rect
          x="-11"
          y="-29"
          width="22"
          height="40"
          rx="3"
          fill={mode === 'no_service' ? '#EF4444' : mode === 'flashlight_dim' ? '#FEF08A' : '#38BDF8'}
        />
        {isCracked && (
          <path
            d="M -9 -24 L 2 -8 L -4 4 L 9 10 M 2 -8 L 10 -14"
            stroke="#0F172A"
            strokeWidth="1.6"
            fill="none"
            opacity="0.75"
          />
        )}
        <circle
          cx="0"
          cy="-10"
          r={mode === 'flashlight_dim' ? 46 : 26}
          fill={mode === 'no_service' ? '#EF4444' : mode === 'flashlight_dim' ? '#FEF08A' : '#38BDF8'}
          opacity={mode === 'flashlight_dim' ? 0.34 : 0.22}
        />
      </g>
    );
  };

  const renderWarmCupProp = (counterAngle: number) => (
    <g transform={`translate(-2, 74) rotate(${counterAngle})`}>
      <path
        d={`M -4 -22 Q ${-8 + Math.sin(frame * 0.14) * 4} -34 -2 -44`}
        stroke="#FFFFFF"
        strokeWidth="2.4"
        fill="none"
        opacity="0.65"
        strokeLinecap="round"
      />
      <path
        d={`M 5 -20 Q ${9 + Math.cos(frame * 0.14) * 4} -32 4 -42`}
        stroke="#FFFFFF"
        strokeWidth="2.2"
        fill="none"
        opacity="0.55"
        strokeLinecap="round"
      />
      <rect x="-14" y="-16" width="28" height="26" rx="6" fill="#FFFBEB" stroke="#78350F" strokeWidth="2.5" />
      <path d="M 14 -10 Q 22 -10 22 -3 Q 22 4 14 4" stroke="#78350F" strokeWidth="3" fill="none" />
      <ellipse cx="0" cy="-14" rx="11" ry="3.5" fill="#92400E" />
    </g>
  );

  const renderPhoneCalloutUpright = () => {
    if (pose !== 'phone_check') return null;
    const mode = actor.phoneScreen ?? 'default';
    if (mode === 'centang_satu') {
      return (
        <g transform="translate(132, -26)">
          <rect x="0" y="-34" width="198" height="54" rx="12" fill="#0F172A" stroke="#38BDF8" strokeWidth="3" />
          <text x="14" y="-12" fill="#94A3B8" fontSize="13" fontWeight="800" fontFamily="sans-serif">
            GRUP KANTOR
          </text>
          <text x="14" y="9" fill="#F8FAFC" fontSize="16" fontWeight="900" fontFamily="sans-serif">
            Terkirim · Centang 1 ✓
          </text>
        </g>
      );
    }
    if (mode === 'no_service') {
      return (
        <g transform="translate(132, -26)">
          <rect x="0" y="-34" width="202" height="54" rx="12" fill="#450A0A" stroke="#F87171" strokeWidth="3" />
          <text x="14" y="-12" fill="#FCA5A5" fontSize="14" fontWeight="900" fontFamily="sans-serif">
            ✕ NO SERVICE
          </text>
          <text x="14" y="9" fill="#FFFFFF" fontSize="15" fontWeight="800" fontFamily="sans-serif">
            BATERAI 8% · OFFLINE
          </text>
        </g>
      );
    }
    return null;
  };

  const renderDumbbellProp = () => (
    <g transform="translate(0, 74)">
      <rect x="-32" y="-6" width="64" height="12" rx="4" fill="#94A3B8" />
      <rect x="-38" y="-18" width="18" height="36" rx="4" fill="#1E293B" stroke="#475569" strokeWidth="2.5" />
      <rect x="20" y="-18" width="18" height="36" rx="4" fill="#1E293B" stroke="#475569" strokeWidth="2.5" />
    </g>
  );

  const renderToothbrushProp = () => (
    <g transform={`translate(-8, 76) rotate(${-rightArmRot - rightForearmRot + 16})`}>
      <rect x="-4" y="-32" width="8" height="46" rx="3" fill="#0EA5E9" stroke="#FFFFFF" strokeWidth="1.5" />
      <rect x="-14" y="-34" width="14" height="9" rx="3" fill="#FFFFFF" />
      <circle cx="-10" cy="-36" r="4" fill="#E0F2FE" />
    </g>
  );

  const renderWoodenCaneProp = (counterAngle: number) => (
    <g transform={`translate(2, 76) rotate(${counterAngle})`} filter={`url(#${gShadow})`}>
      {/* Curved Wooden Walking Cane Handle + Shaft + Brass Collar + Rubber Tip */}
      <path
        d="M -24 -4 C -24 -22 0 -22 0 -4 L 0 182"
        stroke="#78350F"
        strokeWidth="10"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M -21 -6 C -21 -18 -3 -18 -3 -4 L -3 176"
        stroke="#D97706"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
        opacity="0.65"
      />
      <rect x="-6" y="18" width="12" height="8" rx="2" fill="#FACC15" stroke="#92400E" strokeWidth="1.5" />
      <rect x="-6.5" y="178" width="13" height="14" rx="4" fill="#1E293B" />
    </g>
  );

  const isShortSleeve =
    outfit === 'sleepwear' ||
    outfit === 'casual_tee' ||
    outfit === 'survival_tee' ||
    outfit === 'outdoor_vest';
  const isShorts = outfit === 'raka_gamer';
  const isFlipFlops = outfit === 'raka_gamer';
  const isLoafers = outfit === 'raka_sultan' || outfit === 'raka_overwhelmed' || outfit === 'woman_exec';
  const isSkirt = outfit === 'woman_village';
  const isSurvivalGear =
    outfit === 'survival_tee' ||
    outfit === 'survival_jacket' ||
    outfit === 'outdoor_vest' ||
    outfit === 'elder_cardigan';
  const torsoFill =
    outfit === 'sleepwear'
      ? `url(#${gSleep})`
      : outfit === 'casual_tee'
      ? `url(#${gCasualTee})`
      : outfit === 'smart_shirt'
      ? `url(#${gSmartShirt})`
      : outfit === 'business_suit'
      ? `url(#${gBusinessSuit})`
      : outfit === 'survival_tee'
      ? `url(#${gTee})`
      : outfit === 'survival_jacket'
      ? `url(#${gJacket})`
      : outfit === 'outdoor_vest'
      ? `url(#${gVest})`
      : outfit === 'elder_cardigan'
      ? `url(#${gCardigan})`
      : outfit === 'raka_gamer'
      ? (actor.shirt ?? '#4B5563')
      : outfit === 'raka_sultan'
      ? (actor.shirt ?? '#1E3A8A')
      : outfit === 'raka_overwhelmed'
      ? (actor.shirt ?? '#475569')
      : outfit === 'raka_philosopher'
      ? (actor.shirt ?? '#4D7C0F')
      : outfit === 'woman_casual'
      ? (actor.shirt ?? '#0284C7')
      : outfit === 'woman_exec'
      ? (actor.shirt ?? '#B45309')
      : outfit === 'woman_village'
      ? (actor.shirt ?? '#FEF3C7')
      : `url(#${gHoodie})`;
  const sleeveFill = outfit === 'outdoor_vest' ? '#334155' : torsoFill;
  const cuffShadowColor =
    outfit === 'survival_jacket'
      ? '#4D331E'
      : outfit === 'casual_tee'
      ? '#0F766E'
      : outfit === 'smart_shirt'
      ? '#94A3B8'
      : outfit === 'business_suit'
      ? '#F8FAFC'
      : outfit === 'survival_tee'
      ? '#274209'
      : outfit === 'outdoor_vest'
      ? '#3F4A2C'
      : outfit === 'elder_cardigan'
      ? '#44403C'
      : outfit === 'raka_gamer'
      ? '#374151'
      : outfit === 'raka_sultan'
      ? '#172554'
      : outfit === 'raka_overwhelmed'
      ? '#334155'
      : outfit === 'raka_philosopher'
      ? '#365314'
      : outfit === 'woman_casual'
      ? '#0369A1'
      : outfit === 'woman_exec'
      ? '#78350F'
      : outfit === 'woman_village'
      ? '#D97706'
      : appearance.hoodieShadow;
  const pantsFill =
    outfit === 'sleepwear'
      ? '#334155'
      : outfit === 'casual_tee'
      ? '#334155'
      : outfit === 'smart_shirt' || outfit === 'business_suit'
      ? '#1E293B'
      : outfit === 'raka_gamer'
      ? '#1F2937'
      : outfit === 'raka_sultan' || outfit === 'raka_overwhelmed' || outfit === 'woman_exec'
      ? '#1E293B'
      : outfit === 'raka_philosopher' || outfit === 'woman_casual'
      ? '#334155'
      : outfit === 'woman_village'
      ? '#4D7C0F'
      : outfit === 'elder_cardigan'
      ? '#44403C'
      : isSurvivalGear
      ? '#3F3B36'
      : `url(#${gPants})`;
  const bootColor =
    outfit === 'smart_shirt' || outfit === 'business_suit'
      ? '#0F172A'
      : isLoafers
      ? '#271A12'
      : isFlipFlops
      ? '#0F172A'
      : outfit === 'woman_village'
      ? '#78350F'
      : outfit === 'elder_cardigan'
      ? '#57534E'
      : isSurvivalGear
      ? '#6B4226'
      : appearance.shoeColor;
  const bootSoleColor =
    outfit === 'smart_shirt' || outfit === 'business_suit'
      ? '#1E293B'
      : isLoafers
      ? '#1C1917'
      : isFlipFlops
      ? '#38BDF8'
      : isSurvivalGear
      ? '#292524'
      : appearance.soleColor;

  // ==============================================================
  // FRONT VIEW FULL BODY
  // ==============================================================
  const renderFrontView = () => (
    <g>
      {/* LEGS & SNEAKERS / SURVIVAL BOOTS */}
      {isHurtSeated ? (
        <g>
          {/* Seated Hurt Posture (holding injured leg on ground!) */}
          <g transform="translate(-34, 152) rotate(56)">
            <rect x="-24" y="0" width="46" height="132" rx="18" fill={pantsFill} />
            <path d="M -28 130 L 28 130 L 26 164 L -28 164 Z" fill={bootColor} />
          </g>
          <g transform="translate(26, 154) rotate(-62)">
            <rect x="-22" y="0" width="46" height="138" rx="18" fill={pantsFill} />
            {/* Torn pant leg + red wound gash on shin */}
            <ellipse cx="4" cy="96" rx="14" ry="22" fill="#EF4444" stroke="#7F1D1D" strokeWidth="3" />
            <path d="M -2 86 L 10 108" stroke="#991B1B" strokeWidth="4" strokeLinecap="round" />
            <path d="M -26 134 L 30 134 L 28 168 L -26 168 Z" fill={bootColor} />
          </g>
          <path d="M -62 142 L 62 142 L 56 184 L -56 184 Z" fill={pantsFill} />
        </g>
      ) : (
        <g
          transform={
            isBedWake
              ? `translate(0, 140) rotate(${interpolate(wakeSpring, [0, 1], [-86, -78])}) translate(0, -140)`
              : undefined
          }
        >
          <g transform={`translate(-34, 152) rotate(${leftLegRot}) scale(1, ${frontLegScaleY})`}>
            {isShorts ? (
              <>
                <rect x="-24" y="0" width="46" height="84" rx="14" fill={pantsFill} />
                <rect x="-26" y="42" width="16" height="28" rx="4" fill="#111827" stroke="#374151" strokeWidth="1.5" />
                <rect x="-15" y="78" width="30" height="84" rx="14" fill={`url(#${gSkin})`} />
                <ellipse cx="-2" cy="186" rx="28" ry="9" fill={bootColor} stroke="#0F172A" strokeWidth="2" />
                <ellipse cx="-2" cy="183" rx="26" ry="6" fill={bootSoleColor} opacity="0.45" />
                <path d="M -20 183 Q -2 164 18 183" stroke="#38BDF8" strokeWidth="4.5" fill="none" strokeLinecap="round" />
              </>
            ) : (
              <>
                <rect x="-24" y="0" width="46" height="148" rx="18" fill={pantsFill} />
                {isSurvivalGear && (
                  <rect x="-19" y="54" width="36" height="32" rx="6" fill="#292524" opacity="0.45" />
                )}
                {outfit !== 'sleepwear' && (
                  <>
                    <rect
                      x="-26"
                      y="136"
                      width="50"
                      height="20"
                      rx="8"
                      fill={isLoafers ? pantsFill : isSurvivalGear ? '#57534E' : appearance.cuffColor}
                      stroke={isLoafers ? undefined : 'rgba(0,0,0,0.12)'}
                      strokeWidth={isLoafers ? undefined : 2}
                    />
                    <rect x="-18" y="154" width="34" height="14" fill={isLoafers ? '#1F2937' : '#374151'} />
                    <path d="M -30 164 Q -32 192 -12 196 L 26 196 Q 34 192 28 164 Z" fill={bootColor} />
                    <path d="M -31 186 L 29 186 L 28 197 Q 0 201 -30 196 Z" fill={bootSoleColor} />
                    <rect x="-30" y="195" width="58" height="5" rx="2.5" fill="#1F2937" />
                    {!isLoafers && (
                      <>
                        <line x1="-12" y1="169" x2="10" y2="169" stroke={isSurvivalGear ? '#D6D3D1' : '#FFFFFF'} strokeWidth="3" strokeLinecap="round" />
                        <line x1="-14" y1="176" x2="12" y2="176" stroke={isSurvivalGear ? '#D6D3D1' : '#FFFFFF'} strokeWidth="3" strokeLinecap="round" />
                      </>
                    )}
                  </>
                )}
                {outfit === 'sleepwear' && (
                  <ellipse cx="0" cy="158" rx="18" ry="14" fill={`url(#${gSkin})`} />
                )}
              </>
            )}
            {auraFoot && renderLeftFootAura(frame, -2, 184)}
          </g>

          <g transform={`translate(34, 152) rotate(${rightLegRot}) scale(1, ${frontLegScaleY})`}>
            {isShorts ? (
              <>
                <rect x="-22" y="0" width="46" height="84" rx="14" fill={pantsFill} />
                <rect x="12" y="42" width="16" height="28" rx="4" fill="#111827" stroke="#374151" strokeWidth="1.5" />
                <rect x="-15" y="78" width="30" height="84" rx="14" fill={`url(#${gSkin})`} />
                <ellipse cx="2" cy="186" rx="28" ry="9" fill={bootColor} stroke="#0F172A" strokeWidth="2" />
                <ellipse cx="2" cy="183" rx="26" ry="6" fill={bootSoleColor} opacity="0.45" />
                <path d="M -18 183 Q 2 164 20 183" stroke="#38BDF8" strokeWidth="4.5" fill="none" strokeLinecap="round" />
              </>
            ) : (
              <>
                <rect x="-22" y="0" width="46" height="148" rx="18" fill={pantsFill} />
                {isSurvivalGear && (
                  <rect x="-17" y="54" width="36" height="32" rx="6" fill="#292524" opacity="0.45" />
                )}
                {outfit !== 'sleepwear' && (
                  <>
                    <rect
                      x="-24"
                      y="136"
                      width="50"
                      height="20"
                      rx="8"
                      fill={isLoafers ? pantsFill : isSurvivalGear ? '#57534E' : appearance.cuffColor}
                      stroke={isLoafers ? undefined : 'rgba(0,0,0,0.12)'}
                      strokeWidth={isLoafers ? undefined : 2}
                    />
                    <rect x="-16" y="154" width="34" height="14" fill={isLoafers ? '#1F2937' : '#374151'} />
                    <path d="M -28 164 Q -34 192 -26 196 L 12 196 Q 32 192 30 164 Z" fill={bootColor} />
                    <path d="M -29 186 L 31 186 L 30 196 Q 0 201 -28 197 Z" fill={bootSoleColor} />
                    <rect x="-28" y="195" width="58" height="5" rx="2.5" fill="#1F2937" />
                    {!isLoafers && (
                      <>
                        <line x1="-10" y1="169" x2="12" y2="169" stroke={isSurvivalGear ? '#D6D3D1' : '#FFFFFF'} strokeWidth="3" strokeLinecap="round" />
                        <line x1="-12" y1="176" x2="14" y2="176" stroke={isSurvivalGear ? '#D6D3D1' : '#FFFFFF'} strokeWidth="3" strokeLinecap="round" />
                      </>
                    )}
                  </>
                )}
                {outfit === 'sleepwear' && (
                  <ellipse cx="0" cy="158" rx="18" ry="14" fill={`url(#${gSkin})`} />
                )}
              </>
            )}
          </g>

          {/* PELVIS BRIDGE OR MODEST VILLAGE SKIRT */}
          {isSkirt ? (
            <path d="M -56 142 L 56 142 L 76 286 Q 0 296 -76 286 Z" fill={pantsFill} stroke="#365314" strokeWidth="2.5" />
          ) : (
            <path d="M -58 142 L 58 142 L 54 185 L 6 185 L 0 174 L -6 185 L -54 185 Z" fill={pantsFill} />
          )}
        </g>
      )}

      {/* UPPER BODY GROUP */}
      <g
        transform={`translate(0, 140) rotate(${bodyLean}) scale(${(1 + breathe * 0.01) * squashX * muscleScale}, ${(1 - breathe * 0.008) * squashY}) translate(0, -140)`}
      >
        {/* BACKPACK BEHIND TORSO WHEN WORK RUSH */}
        {(outfit === 'work_rush' || pose === 'sling_backpack_point_camera') && (
          <g transform="translate(-14, -8)">
            <rect
              x="-78"
              y="2"
              width="144"
              height="142"
              rx="28"
              fill={pose === 'sling_backpack_point_camera' ? '#3F6212' : '#1E293B'}
              stroke={pose === 'sling_backpack_point_camera' ? '#1A2E05' : '#0F172A'}
              strokeWidth="4"
            />
            <rect
              x="-70"
              y="18"
              width="22"
              height="106"
              rx="10"
              fill={pose === 'sling_backpack_point_camera' ? '#65A30D' : '#334155'}
            />
          </g>
        )}

        {/* LEFT ARM (Seamless shoulder & elbow cap blending!) */}
        <g transform={`translate(-64, ${18 + elderFactor * 5}) rotate(${leftArmRot}) scale(${armBulk}, 1)`}>
          {isShortSleeve ? (
            <>
              <rect x="-22" y="-14" width="44" height="62" rx="22" fill={sleeveFill} />
              <rect x="-17" y="40" width="34" height="54" rx="17" fill={`url(#${gSkin})`} />
              {pose === 'flex_healthy' && (
                <ellipse cx="-8" cy="56" rx="10" ry="15" fill={`url(#${gSkin})`} />
              )}
              <circle cx="0" cy="82" r="16.5" fill={`url(#${gSkin})`} />
              <g transform={`translate(0, 82) rotate(${leftForearmRot})`}>
                <rect x="-16" y="-6" width="32" height="72" rx="16" fill={`url(#${gSkin})`} />
                <ellipse cx="0" cy="76" rx="15" ry="17" fill={`url(#${gSkin})`} />
                {pose === 'workout_dumbbell' && renderDumbbellProp()}
              </g>
            </>
          ) : (
            <>
              <rect x="-21" y="-14" width="42" height="104" rx="21" fill={sleeveFill} />
              <circle cx="0" cy="82" r="19.5" fill={sleeveFill} />
              <g transform={`translate(0, 82) rotate(${leftForearmRot})`}>
                <rect x="-19" y="-8" width="38" height="72" rx="19" fill={sleeveFill} />
                <rect x="-19" y="54" width="38" height="16" rx="6" fill={cuffShadowColor} opacity="0.65" />
                <ellipse cx="0" cy="82" rx="16" ry="18" fill={`url(#${gSkin})`} />
                <ellipse cx="12" cy="80" rx="6" ry="8" fill={resolvedSkinMid} />
                {pose === 'carry_shopping' && (
                  <g transform={`translate(0, 86) rotate(${-leftArmRot - leftForearmRot + walkCycle * 6})`}>
                    <path d="M -28 0 Q -28 -26 -8 -26 Q 12 -26 12 0" stroke="#FDE047" strokeWidth="4" fill="none" />
                    <rect x="-42" y="0" width="68" height="78" rx="8" fill="#EF4444" stroke="#B91C1C" strokeWidth="3" />
                    <rect x="-34" y="18" width="52" height="14" rx="4" fill="#FACC15" opacity="0.85" />
                    <rect x="6" y="12" width="56" height="72" rx="8" fill="#F59E0B" stroke="#B45309" strokeWidth="3" />
                    <text x="34" y="54" fill="#FFFFFF" fontSize="18" fontWeight="900" textAnchor="middle">
                      VIP
                    </text>
                  </g>
                )}
                {pose === 'inspect_fuel' && (
                  <g transform={`translate(-8, 86) rotate(${-leftArmRot - leftForearmRot + 24})`}>
                    {/* Transparent Jerrycan showing thick brown oxidized fuel sludge */}
                    <rect x="-26" y="-8" width="56" height="72" rx="10" fill="rgba(226,232,240,0.62)" stroke="#64748B" strokeWidth="3.5" />
                    <rect x="-10" y="-18" width="22" height="12" rx="3" fill="#DC2626" />
                    <path d="M -23 22 Q 0 14 27 24 L 27 59 Q 0 62 -23 59 Z" fill="#78350F" opacity="0.92" />
                    <text x="2" y="45" fill="#FEF3C7" fontSize="10" fontWeight="900" textAnchor="middle">
                      BENSIN
                    </text>
                  </g>
                )}
                {pose === 'inspect_can' && (
                  <g transform={`translate(8, 72) rotate(${-leftArmRot - leftForearmRot - 8})`}>
                    {/* Rusted & Bulging Tin Can */}
                    <rect x="-20" y="-26" width="40" height="52" rx="6" fill="#94A3B8" stroke="#475569" strokeWidth="3" />
                    <ellipse cx="0" cy="-26" rx="20" ry="6" fill="#B45309" stroke="#78350F" strokeWidth="2.5" />
                    <circle cx="-8" cy="-4" r="9" fill="#9A3412" opacity="0.8" />
                    <circle cx="9" cy="12" r="11" fill="#7C2D12" opacity="0.85" />
                    <rect x="-16" y="-8" width="32" height="16" fill="#DC2626" opacity="0.7" />
                  </g>
                )}
                {pose === 'workout_dumbbell' && renderDumbbellProp()}
              </g>
            </>
          )}
        </g>

        {/* TORSO */}
        <path
          d="M -68 12 Q -74 -14 -36 -20 L 36 -20 Q 74 -14 68 12 L 66 138 Q 66 154 48 154 L -48 154 Q -66 154 -66 138 Z"
          fill={torsoFill}
          filter={`url(#${gShadow})`}
        />
        <path
          d="M -65 12 Q -68 -8 -36 -17"
          stroke={rimColor}
          strokeWidth="3.5"
          fill="none"
          opacity="0.45"
          strokeLinecap="round"
        />

        {outfit === 'sleepwear' ? (
          <path d="M -32 -20 Q 0 6 32 -20" stroke="#94A3B8" strokeWidth="7" fill="none" strokeLinecap="round" />
        ) : outfit === 'casual_tee' ? (
          <g>
            {/* Clean Crew-Neck Collar + Chest Pocket + White Tee Trim */}
            <path d="M -32 -20 Q 0 8 32 -20" stroke="#F8FAFC" strokeWidth="7" fill="none" strokeLinecap="round" />
            <rect x="18" y="22" width="28" height="30" rx="5" fill="#0F766E" stroke="#CCFBF1" strokeWidth="2" />
            <rect x="-64" y="138" width="128" height="14" rx="5" fill="#0F766E" opacity="0.45" />
          </g>
        ) : outfit === 'smart_shirt' ? (
          <g>
            {/* Crisp Collared Dress Shirt + Navy Tie + Button Placket + Belt */}
            <polygon points="-28,-22 0,14 28,-22" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2.5" />
            <polygon points="-28,-22 -6,-2 -24,8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
            <polygon points="28,-22 6,-2 24,8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
            {/* Navy Necktie */}
            <polygon points="-7,-4 7,-4 10,64 0,80 -10,64" fill="#1E3A8A" stroke="#0F172A" strokeWidth="2" />
            <polygon points="-8,-8 8,-8 5,4 -5,4" fill="#1D4ED8" />
            {/* Shirt Pocket & Pen */}
            <rect x="20" y="26" width="28" height="32" rx="4" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="2" />
            <line x1="28" y1="16" x2="28" y2="28" stroke="#0284C7" strokeWidth="4" strokeLinecap="round" />
            {/* Leather Belt + Silver Buckle */}
            <line x1="-64" y1="140" x2="64" y2="140" stroke="#0F172A" strokeWidth="13" />
            <rect x="-12" y="133" width="24" height="14" rx="3" fill="#CBD5E1" stroke="#475569" strokeWidth="2" />
          </g>
        ) : outfit === 'business_suit' ? (
          <g>
            <polygon points="-26,-22 0,48 26,-22" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
            <polygon points="-7,-8 7,-8 10,46 0,56 -10,46" fill={tieColor} stroke="#7F1D1D" strokeWidth="1.8" />
            <polygon points="-8,-12 8,-12 5,-2 -5,-2" fill={tieColor} />
            <polygon points="-28,-22 -4,44 -34,36 -42,-4" fill="#0F172A" stroke="#334155" strokeWidth="2" />
            <polygon points="28,-22 4,44 34,36 42,-4" fill="#0F172A" stroke="#334155" strokeWidth="2" />
            <line x1="0" y1="48" x2="0" y2="150" stroke="#0F172A" strokeWidth="3.5" />
            <circle cx="0" cy="76" r="4.5" fill="#475569" stroke="#CBD5E1" strokeWidth="1.2" />
            <circle cx="0" cy="110" r="4.5" fill="#475569" stroke="#CBD5E1" strokeWidth="1.2" />
            <polygon points="22,34 46,34 42,22 26,26" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
          </g>
        ) : outfit === 'raka_gamer' ? (
          <>
            <rect x="-64" y="134" width="128" height="20" rx="8" fill="#374151" opacity="0.45" />
            <path d="M -44 74 L 44 74 L 52 132 L -52 132 Z" fill="#374151" stroke="rgba(0,0,0,0.14)" strokeWidth="2" />
            <path d="M -52 -24 Q -56 -48 -28 -44 L 28 -44 Q 56 -48 52 -24 Q 44 2 0 4 Q -44 2 -52 -24 Z" fill="#374151" />
            <path d="M -48 -20 Q -40 4 0 8 Q 40 4 48 -20 Q 28 -8 0 -6 Q -28 -8 -48 -20 Z" fill="#6B7280" />
            <path d={`M -16 -2 Q ${-18 + stringSway * 0.5} 34 ${-16 + stringSway} 68`} stroke="#F8FAFC" strokeWidth="5.5" fill="none" strokeLinecap="round" />
            <path d={`M 16 -2 Q ${18 + stringSway * 0.5} 34 ${16 + stringSway} 68`} stroke="#F8FAFC" strokeWidth="5.5" fill="none" strokeLinecap="round" />
            {/* Gaming Headset Around Neck */}
            <path d="M -32 -18 Q 0 18 32 -18" stroke="#0F172A" strokeWidth="7" fill="none" strokeLinecap="round" />
            <rect x="-40" y="-12" width="16" height="26" rx="7" fill="#1E293B" stroke="#38BDF8" strokeWidth="2" />
            <rect x="24" y="-12" width="16" height="26" rx="7" fill="#1E293B" stroke="#38BDF8" strokeWidth="2" />
          </>
        ) : outfit === 'raka_sultan' ? (
          <g>
            <polygon points="-24,-22 0,68 24,-22" fill="#9CA3AF" stroke="#64748B" strokeWidth="1.5" />
            <path d="M -22 -22 Q 0 -6 22 -22" stroke="#E2E8F0" strokeWidth="4" fill="none" strokeLinecap="round" />
            <polygon points="-28,-22 -4,52 -36,40 -44,-4" fill="#172554" stroke="#3B82F6" strokeWidth="1.6" />
            <polygon points="28,-22 4,52 36,40 44,-4" fill="#172554" stroke="#3B82F6" strokeWidth="1.6" />
            <line x1="0" y1="54" x2="0" y2="150" stroke="#0F172A" strokeWidth="3" />
            <circle cx="0" cy="82" r="4.5" fill="#1E293B" stroke="#93C5FD" strokeWidth="1.2" />
            <circle cx="0" cy="114" r="4.5" fill="#1E293B" stroke="#93C5FD" strokeWidth="1.2" />
            <polygon points="22,34 46,34 42,22 26,26" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
          </g>
        ) : outfit === 'raka_overwhelmed' ? (
          <g>
            <polygon points="-24,-22 -18,148 18,148 24,-22" fill="#94A3B8" />
            <path d="M -22 -22 Q 0 -4 22 -22" stroke="#E2E8F0" strokeWidth="4.5" fill="none" strokeLinecap="round" />
            <polygon points="-28,-22 -14,16 -40,20 -44,-6" fill="#334155" stroke="#1E293B" strokeWidth="2" />
            <polygon points="28,-22 14,16 40,20 44,-6" fill="#334155" stroke="#1E293B" strokeWidth="2" />
            <path d="M -46 46 Q -28 54 -18 48 M 20 68 Q 38 74 48 64" stroke="#1E293B" strokeWidth="2.5" fill="none" opacity="0.55" />
            <rect x="-50" y="34" width="26" height="30" rx="4" fill="#334155" stroke="#1E293B" strokeWidth="2" />
          </g>
        ) : outfit === 'raka_philosopher' ? (
          <g>
            <path d="M -28 -20 Q 0 6 28 -20" stroke="#ECFCCB" strokeWidth="5.5" fill="none" strokeLinecap="round" />
            <rect x="-64" y="138" width="128" height="14" rx="5" fill="#365314" opacity="0.45" />
          </g>
        ) : outfit === 'woman_casual' ? (
          <g>
            <polygon points="-20,-22 -14,148 14,148 20,-22" fill="#F8FAFC" />
            <path d="M -18 -20 Q 0 -4 18 -20" stroke="#CBD5E1" strokeWidth="3.5" fill="none" />
            <circle cx="0" cy="24" r="3.5" fill="#0369A1" />
            <circle cx="0" cy="58" r="3.5" fill="#0369A1" />
            <circle cx="0" cy="92" r="3.5" fill="#0369A1" />
          </g>
        ) : outfit === 'woman_exec' ? (
          <g>
            <polygon points="-22,-22 0,54 22,-22" fill="#FFFBEB" stroke="#E2E8F0" strokeWidth="1.5" />
            <polygon points="-24,-22 -4,46 -34,36 -42,-4" fill="#78350F" stroke="#FDE68A" strokeWidth="1.5" />
            <polygon points="24,-22 4,46 34,36 42,-4" fill="#78350F" stroke="#FDE68A" strokeWidth="1.5" />
            <line x1="0" y1="54" x2="0" y2="150" stroke="#451A03" strokeWidth="2.5" />
          </g>
        ) : outfit === 'woman_village' ? (
          <g>
            <path d="M -28 -20 L -10 4 L 0 -6 L 10 4 L 28 -20" fill="#FFFFFF" stroke="#D97706" strokeWidth="2" />
            <rect x="-56" y="134" width="112" height="18" rx="6" fill="#4D7C0F" stroke="#365314" strokeWidth="2" />
          </g>
        ) : outfit === 'survival_tee' ? (
          <g>
            <path d="M -32 -20 Q 0 10 32 -20" stroke="#1E293B" strokeWidth="7" fill="none" strokeLinecap="round" />
            <rect x="16" y="24" width="30" height="32" rx="5" fill="#274209" stroke="#1A2E05" strokeWidth="2.5" />
            <line x1="-64" y1="138" x2="64" y2="138" stroke="#1E293B" strokeWidth="14" rx="4" />
            <rect x="-12" y="131" width="24" height="14" rx="3" fill="#94A3B8" />
          </g>
        ) : outfit === 'survival_jacket' ? (
          <g>
            {/* Dark undershirt V-opening + canvas jacket pockets & zipper */}
            <polygon points="-24,-20 24,-20 12,18 -12,18" fill="#1E293B" />
            <line x1="0" y1="16" x2="0" y2="152" stroke="#3E2716" strokeWidth="5" />
            <polygon points="-26,-20 -6,12 -36,16" fill="#A17852" />
            <polygon points="26,-20 6,12 36,16" fill="#A17852" />
            <rect x="-48" y="24" width="32" height="36" rx="5" fill="#634328" stroke="#3E2716" strokeWidth="2.5" />
            <rect x="16" y="24" width="32" height="36" rx="5" fill="#634328" stroke="#3E2716" strokeWidth="2.5" />
            <rect x="-64" y="134" width="128" height="20" rx="8" fill="#3E2716" opacity="0.5" />
          </g>
        ) : outfit === 'outdoor_vest' ? (
          <g>
            {/* Inner athletic dark tee V-neck + multi-pocket survivor tactical vest */}
            <polygon points="-28,-20 28,-20 16,24 -16,24" fill="#1E293B" />
            <path d="M -28 -20 Q 0 12 28 -20" stroke="#334155" strokeWidth="6" fill="none" strokeLinecap="round" />
            {/* Vest collar lapels & center zip */}
            <line x1="0" y1="22" x2="0" y2="148" stroke="#292524" strokeWidth="5" />
            <polygon points="-32,-20 -12,18 -46,24" fill="#A8A29E" opacity="0.45" />
            <polygon points="32,-20 12,18 46,24" fill="#A8A29E" opacity="0.45" />
            {/* Tactical chest & lower utility pockets */}
            <rect x="-50" y="26" width="34" height="38" rx="6" fill="#4D5738" stroke="#2F3721" strokeWidth="2.5" />
            <rect x="16" y="26" width="34" height="38" rx="6" fill="#4D5738" stroke="#2F3721" strokeWidth="2.5" />
            <rect x="-52" y="78" width="36" height="42" rx="6" fill="#4D5738" stroke="#2F3721" strokeWidth="2.5" />
            <rect x="16" y="78" width="36" height="42" rx="6" fill="#4D5738" stroke="#2F3721" strokeWidth="2.5" />
            {/* Heavy outdoor utility belt */}
            <line x1="-64" y1="136" x2="64" y2="136" stroke="#1E293B" strokeWidth="14" />
            <rect x="-14" y="128" width="28" height="16" rx="4" fill="#D97706" stroke="#78350F" strokeWidth="2" />
          </g>
        ) : outfit === 'elder_cardigan' ? (
          <g>
            {/* Cozy cream inner henley + warm earth-tone cardigan buttons & side pockets */}
            <polygon points="-24,-20 24,-20 10,34 -10,34" fill="#E7E5E4" />
            <line x1="0" y1="30" x2="0" y2="152" stroke="#292524" strokeWidth="4.5" />
            {[46, 78, 110].map((by) => (
              <circle key={by} cx="0" cy={by} r="5" fill="#292524" stroke="#A8A29E" strokeWidth="1.5" />
            ))}
            <rect x="-52" y="84" width="34" height="44" rx="7" fill="#57534E" stroke="#292524" strokeWidth="2.5" />
            <rect x="18" y="84" width="34" height="44" rx="7" fill="#57534E" stroke="#292524" strokeWidth="2.5" />
            <rect x="-64" y="136" width="128" height="18" rx="8" fill="#292524" opacity="0.45" />
          </g>
        ) : (
          <>
            <rect x="-64" y="134" width="128" height="20" rx="8" fill={appearance.hoodieShadow} opacity="0.35" />

            <path
              d="M -42 74 L 42 74 L 50 132 L -50 132 Z"
              fill={`url(#${gHoodiePocket})`}
              stroke="rgba(0,0,0,0.09)"
              strokeWidth="2"
            />
            <line x1="-42" y1="74" x2="-49" y2="128" stroke="rgba(0,0,0,0.18)" strokeWidth="3" strokeLinecap="round" />
            <line x1="42" y1="74" x2="49" y2="128" stroke="rgba(0,0,0,0.18)" strokeWidth="3" strokeLinecap="round" />

            {outfit === 'work_rush' && (
              <g>
                <polygon points="-28,-22 0,14 28,-22" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
                <polygon points="-28,-22 -6,-2 -24,6" fill="#FFFFFF" />
                <polygon points="28,-22 6,-2 24,6" fill="#FFFFFF" />
                <g transform={`translate(0, -4) rotate(${-18 + stringSway * 0.6})`}>
                  <polygon points="-7,0 7,0 11,56 0,72 -11,56" fill="#B91C1C" stroke="#7F1D1D" strokeWidth="2" />
                  <polygon points="-8,-4 8,-4 5,8 -5,8" fill="#991B1B" />
                </g>
                <path d="M -52 -16 Q -44 45 -50 112" stroke="#1E293B" strokeWidth="14" fill="none" strokeLinecap="round" />
                <path d="M 52 -16 Q 44 45 50 112" stroke="#1E293B" strokeWidth="14" fill="none" strokeLinecap="round" />
              </g>
            )}

            <path
              d="M -52 -24 Q -56 -48 -28 -44 L 28 -44 Q 56 -48 52 -24 Q 44 2 0 4 Q -44 2 -52 -24 Z"
              fill={appearance.hoodieShadow}
            />
            <path
              d="M -48 -20 Q -40 4 0 8 Q 40 4 48 -20 Q 28 -8 0 -6 Q -28 -8 -48 -20 Z"
              fill={appearance.hoodieLight}
            />

            <path
              d={`M -16 -2 Q ${-18 + stringSway * 0.5} 34 ${-16 + stringSway} 68`}
              stroke={appearance.drawstringColor}
              strokeWidth="5.5"
              fill="none"
              strokeLinecap="round"
            />
            <path
              d={`M 16 -2 Q ${18 + stringSway * 0.5} 34 ${16 + stringSway} 68`}
              stroke={appearance.drawstringColor}
              strokeWidth="5.5"
              fill="none"
              strokeLinecap="round"
            />
          </>
        )}

        {/* NECK + CHIN AO */}
        <rect x="-18" y="-44" width="36" height="36" rx="14" fill={resolvedSkinShadow} />
        <ellipse cx="0" cy="-32" rx="22" ry="10" fill="rgba(50,20,10,0.28)" />

        {/* HEAD GROUP */}
        <g transform={`translate(0, ${-88 + elderFactor * 6}) rotate(${headTilt})`}>
          <ellipse cx="-62" cy="4" rx="14" ry="18" fill={`url(#${gSkin})`} />
          <path d="M -65 -2 Q -59 4 -64 11" stroke={resolvedSkinShadow} strokeWidth="3" fill="none" strokeLinecap="round" />
          <ellipse cx="62" cy="4" rx="14" ry="18" fill={`url(#${gSkin})`} />
          <path d="M 65 -2 Q 59 4 64 11" stroke={resolvedSkinShadow} strokeWidth="3" fill="none" strokeLinecap="round" />

          <path
            d="M -58 -16 C -58 -68 58 -68 58 -16 C 58 46 34 68 0 68 C -34 68 -58 46 -58 -16 Z"
            fill={`url(#${gSkin})`}
            filter={`url(#${gShadow})`}
          />
          <path
            d="M -56 -10 C -55 28 -36 56 -12 64"
            stroke={rimColor}
            strokeWidth="3"
            fill="none"
            opacity="0.4"
            strokeLinecap="round"
          />

          {pose === 'phone_rich' && (
            <ellipse
              cx="4"
              cy="18"
              rx="50"
              ry="46"
              fill={actor.mood === 'worried' ? '#EF4444' : '#FACC15'}
              opacity={actor.mood === 'worried' ? 0.16 : 0.24 + 0.06 * Math.sin(frame * 0.15)}
            />
          )}

          {renderFrontFace()}

          <g transform={`translate(0, ${hairBounce})`}>
            {resolvedHairStyle === 'slick_back' ? (
              <>
                <path
                  d="M -60 -16 C -64 -68 -36 -94 0 -92 C 36 -94 64 -68 60 -16 C 54 -38 36 -54 0 -52 C -36 -54 -54 -38 -60 -16 Z"
                  fill={`url(#${gHair})`}
                />
                <path d="M -36 -74 Q 0 -90 36 -74" stroke={resolvedHairHighlight} strokeWidth="5" fill="none" strokeLinecap="round" opacity="0.72" />
              </>
            ) : resolvedHairStyle === 'curtain_bangs' ? (
              <>
                <path
                  d="M -64 -14 C -72 -62 -44 -94 0 -92 C 44 -94 72 -62 64 -14 C 54 -32 42 -42 26 -38 C 14 -16 4 -12 -2 -34 C -8 -12 -18 -16 -28 -38 C -42 -42 -54 -30 -64 -14 Z"
                  fill={`url(#${gHair})`}
                />
                <path d="M -46 -76 Q -30 -106 -10 -86 Q 4 -110 26 -88 Q 48 -100 54 -68 Z" fill={`url(#${gHair})`} />
                <path d="M -32 -44 Q -18 -14 -4 -18 M 32 -44 Q 18 -14 4 -18" stroke={resolvedHairHighlight} strokeWidth="3.5" fill="none" opacity="0.55" strokeLinecap="round" />
              </>
            ) : resolvedHairStyle === 'woman_bob' ? (
              <>
                <path d="M -68 -14 C -78 24 -76 62 -56 72 L -44 58 C -56 32 -54 -14 -48 -36 Z" fill={`url(#${gHair})`} />
                <path d="M 68 -14 C 78 24 76 62 56 72 L 44 58 C 56 32 54 -14 48 -36 Z" fill={`url(#${gHair})`} />
                <path
                  d="M -66 -16 C -72 -64 -42 -94 0 -92 C 42 -94 72 -64 66 -16 C 54 -36 32 -46 6 -44 C -10 -24 -22 -24 -36 -44 C -52 -42 -58 -30 -66 -16 Z"
                  fill={`url(#${gHair})`}
                />
                <path d="M -28 -76 Q 0 -90 28 -72" stroke={resolvedHairHighlight} strokeWidth="5" fill="none" strokeLinecap="round" opacity="0.65" />
              </>
            ) : resolvedHairStyle === 'woman_long' ? (
              <>
                <path d="M -70 -16 C -82 38 -80 104 -60 124 L -46 108 C -58 64 -56 10 -50 -30 Z" fill={`url(#${gHair})`} />
                <path d="M 70 -16 C 82 38 80 104 60 124 L 46 108 C 58 64 56 10 50 -30 Z" fill={`url(#${gHair})`} />
                <path
                  d="M -66 -18 C -72 -66 -42 -96 0 -94 C 42 -96 72 -66 66 -18 C 52 -40 24 -52 0 -46 C -24 -52 -52 -40 -66 -18 Z"
                  fill={`url(#${gHair})`}
                />
                <path d="M -28 -76 Q 0 -90 30 -74" stroke={resolvedHairHighlight} strokeWidth="5" fill="none" strokeLinecap="round" opacity="0.7" />
              </>
            ) : resolvedHairStyle === 'woman_braid' ? (
              <>
                <path
                  d="M -64 -16 C -70 -62 -42 -92 0 -90 C 42 -92 70 -62 64 -16 C 52 -36 28 -48 0 -42 C -28 -48 -52 -36 -64 -16 Z"
                  fill={`url(#${gHair})`}
                />
                {/* Soft low braid resting over shoulder */}
                <g transform="translate(54, 34)">
                  <ellipse cx="0" cy="14" rx="12" ry="15" fill={`url(#${gHair})`} />
                  <ellipse cx="2" cy="36" rx="10" ry="13" fill={`url(#${gHair})`} />
                  <ellipse cx="0" cy="56" rx="8" ry="11" fill={`url(#${gHair})`} />
                  <rect x="-7" y="64" width="14" height="6" rx="3" fill="#EF4444" />
                </g>
                <path d="M -26 -74 Q 0 -88 26 -72" stroke={resolvedHairHighlight} strokeWidth="4.5" fill="none" strokeLinecap="round" opacity="0.6" />
              </>
            ) : (
              <>
                <path
                  d="M -64 -16 C -72 -62 -44 -94 0 -92 C 44 -94 72 -62 64 -16 C 58 -34 46 -46 30 -44 C 24 -56 8 -58 -4 -46 C -16 -56 -36 -54 -44 -38 C -52 -42 -58 -30 -64 -16 Z"
                  fill={`url(#${gHair})`}
                />
                <path d="M -46 -78 Q -34 -106 -14 -88 Q 2 -114 26 -90 Q 48 -102 54 -70 Z" fill={`url(#${gHair})`} />
              </>
            )}
            {/* Longer wilder survivor hair locks (year2_5 -> prime_32) */}
            {(isYear2_5 || hairLong > 0.2) && (
              <g fill={`url(#${gHair})`} opacity={Math.max(isYear2_5 ? 1 : 0, Math.min(1, hairLong * 1.1))}>
                <path d="M -66 -18 Q -78 18 -60 44 Q -52 14 -56 -14 Z" />
                <path d="M 66 -18 Q 78 18 60 44 Q 52 14 56 -14 Z" />
                <path d="M -26 -54 Q -18 -24 -8 -36 Q 2 -52 -26 -54 Z" />
                <path d="M 28 -52 Q 36 -22 22 -32 Q 14 -48 28 -52 Z" />
              </g>
            )}
            <path d="M -24 -76 Q 0 -92 26 -72" stroke={resolvedHairHighlight} strokeWidth="5" fill="none" strokeLinecap="round" opacity="0.65" />
            <path d="M -44 -58 Q -22 -72 -4 -58" stroke={resolvedHairHighlight} strokeWidth="4" fill="none" strokeLinecap="round" opacity="0.5" />
            {actor.whiteStreak && (
              <g>
                <path
                  d="M -14 -72 Q -2 -58 6 -36 Q -6 -44 -18 -56 Z"
                  fill="#F8FAFC"
                  stroke="#CBD5E1"
                  strokeWidth="1.5"
                />
                <path
                  d="M -8 -68 Q 2 -54 10 -40"
                  stroke="#FFFFFF"
                  strokeWidth="3"
                  fill="none"
                  strokeLinecap="round"
                />
              </g>
            )}
          </g>
        </g>

        {/* Crossed Arms Front Overlap Visual Wrap */}
        {pose === 'arms_crossed' && (
          <g transform="translate(0, 86)" filter={`url(#${gShadow})`}>
            <rect x="-56" y="-14" width="112" height="32" rx="15" fill={sleeveFill} stroke="rgba(15,23,42,0.22)" strokeWidth="2.5" />
            <ellipse cx="-52" cy="2" rx="14" ry="12" fill={`url(#${gSkin})`} />
            <ellipse cx="52" cy="2" rx="14" ry="12" fill={`url(#${gSkin})`} />
          </g>
        )}

        {/* Cozy Blanket Wrap (Front View) */}
        {pose === 'wrapped_in_blanket_check_dead_phone' && (
          <g filter={`url(#${gShadow})`}>
            <path
              d="M -78 -16 Q -84 -32 -32 -28 L 32 -28 Q 84 -32 78 -16 L 86 154 Q 0 166 -86 154 Z"
              fill="#991B1B"
              stroke="#450A0A"
              strokeWidth="4"
              opacity="0.94"
            />
            <path d="M -68 -6 L 68 8 M -72 48 L 72 62 M -76 104 L 76 116" stroke="#F59E0B" strokeWidth="5" opacity="0.48" />
            <path d="M -38 -26 Q 0 18 38 -26" fill="none" stroke="#FCA5A5" strokeWidth="12" strokeLinecap="round" />
          </g>
        )}

        {/* Emergency Towel Scarf (Front View) */}
        {pose === 'twist_frozen_faucet_frustrated' && (
          <g transform="translate(0, -24)">
            <ellipse cx="0" cy="4" rx="52" ry="18" fill="#38BDF8" stroke="#0369A1" strokeWidth="3.5" />
            <rect x="8" y="8" width="24" height="58" rx="8" fill="#0EA5E9" stroke="#0369A1" strokeWidth="3" />
          </g>
        )}

        {/* Survival Backpack Chest Strap (Front View) */}
        {pose === 'sling_backpack_point_camera' && (
          <g>
            <line x1="-50" y1="-22" x2="54" y2="128" stroke="#D97706" strokeWidth="14" strokeLinecap="round" />
            <rect x="-8" y="42" width="18" height="22" rx="4" fill="#1E293B" stroke="#FACC15" strokeWidth="2" />
          </g>
        )}

        {/* Mystery Blind Box Prop (Front View) */}
        {pose === 'hold_box' && (
          <g transform="translate(0, 74)" filter={`url(#${gShadow})`}>
            <rect x="-42" y="-42" width="84" height="84" rx="12" fill="#A855F7" stroke="#2B2118" strokeWidth="4" />
            <rect x="-42" y="-42" width="84" height="20" rx="8" fill="#FACC15" stroke="#2B2118" strokeWidth="3" />
            <text x="0" y="20" fill="#FFFFFF" fontSize="34" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
              ?
            </text>
          </g>
        )}

        {/* Business Contract Folder / Document (Front View Fallback) */}
        {(pose === 'offer_contract' || pose === 'push_folder') && (
          <g transform="translate(0, 76)" filter={`url(#${gShadow})`}>
            <rect
              x="-44"
              y="-30"
              width="88"
              height="64"
              rx="6"
              fill={pose === 'offer_contract' ? '#FFFBEB' : '#1E3A8A'}
              stroke="#0F172A"
              strokeWidth="3.5"
            />
            <line x1="-28" y1="-10" x2="28" y2="-10" stroke={pose === 'offer_contract' ? '#64748B' : '#93C5FD'} strokeWidth="3" />
            <line x1="-28" y1="6" x2="22" y2="6" stroke={pose === 'offer_contract' ? '#64748B' : '#93C5FD'} strokeWidth="3" />
            {pose === 'offer_contract' && <circle cx="20" cy="18" r="8" fill="#DC2626" />}
          </g>
        )}

        {/* Open Aged Journal for try_glasses or sit_journals */}
        {(pose === 'try_glasses' || pose === 'sit_journals') && (
          <g transform={`translate(${pose === 'try_glasses' ? -18 : 0}, ${pose === 'sit_journals' ? 118 : 96})`} filter={`url(#${gShadow})`}>
            <polygon points="-62,-14 0,-6 0,44 -58,36" fill="#78350F" stroke="#451A03" strokeWidth="3" />
            <polygon points="0,-6 62,-14 58,36 0,44" fill="#92400E" stroke="#451A03" strokeWidth="3" />
            <polygon points="-54,-10 -3,-4 -3,38 -52,31" fill="#FEFCE8" />
            <polygon points="3,-4 54,-10 52,31 3,38" fill="#FFFBEB" />
            <line x1="-44" y1="3" x2="-12" y2="6" stroke="#64748B" strokeWidth="2.5" />
            <line x1="-44" y1="13" x2="-12" y2="16" stroke="#64748B" strokeWidth="2.5" />
            <line x1="-44" y1="23" x2="-18" y2="25" stroke="#64748B" strokeWidth="2.5" />
            <line x1="12" y1="6" x2="44" y2="3" stroke="#64748B" strokeWidth="2.5" />
            <line x1="12" y1="16" x2="44" y2="13" stroke="#64748B" strokeWidth="2.5" />
            {pose === 'sit_journals' && (
              <path
                d={`M 0 38 Q ${-14 + Math.sin(frame * 0.25) * 24} -18 ${-24 + Math.sin(frame * 0.25) * 42} -6 L ${-18 + Math.sin(frame * 0.25) * 34} 34 Z`}
                fill="#FFFFFF"
                stroke="#CBD5E1"
                strokeWidth="2"
                opacity="0.92"
              />
            )}
          </g>
        )}

        {/* Open Journal Notebook resting in front of hands (Scene 13) */}
        {pose === 'write_journal' && (
          <g transform="translate(0, 134)">
            <polygon points="-58,-12 0,-6 0,28 -54,22" fill="#FEF3C7" stroke="#92400E" strokeWidth="3.5" />
            <polygon points="0,-6 58,-12 54,22 0,28" fill="#FFFBEB" stroke="#92400E" strokeWidth="3.5" />
            <line x1="-42" y1="0" x2="-10" y2="3" stroke="#94A3B8" strokeWidth="2.5" />
            <line x1="-42" y1="10" x2="-10" y2="13" stroke="#94A3B8" strokeWidth="2.5" />
            <line x1="10" y1="3" x2="42" y2="0" stroke="#94A3B8" strokeWidth="2.5" />
            <line x1="10" y1="13" x2="36" y2="11" stroke="#94A3B8" strokeWidth="2.5" />
          </g>
        )}

        {/* Open Medical/Botany Encyclopedia (Scene 5 Beat 2) */}
        {pose === 'read_book' && (
          <g transform="translate(0, 62)" filter={`url(#${gShadow})`}>
            <polygon points="-64,-16 0,-8 0,48 -60,40" fill="#1E3A8A" stroke="#0F172A" strokeWidth="3" />
            <polygon points="0,-8 64,-16 60,40 0,48" fill="#1D4ED8" stroke="#0F172A" strokeWidth="3" />
            <polygon points="-56,-12 -4,-6 -4,42 -54,34" fill="#FEFCE8" />
            <polygon points="4,-6 56,-12 54,34 4,42" fill="#FFFFFF" />
            <line x1="-46" y1="2" x2="-14" y2="5" stroke="#64748B" strokeWidth="2.5" />
            <line x1="-46" y1="12" x2="-14" y2="15" stroke="#64748B" strokeWidth="2.5" />
            <line x1="-46" y1="22" x2="-18" y2="24" stroke="#64748B" strokeWidth="2.5" />
            {/* Red Cross Medical Diagram on Right Page */}
            <rect x="24" y="4" width="12" height="22" rx="2" fill="#EF4444" />
            <rect x="19" y="9" width="22" height="12" rx="2" fill="#EF4444" />
          </g>
        )}

        {/* Thick Stack of Worthless Banknotes (10 Miliar Inflation Scene 7) */}
        {pose === 'hold_worthless_cash' && (
          <g transform="translate(0, 82)" filter={`url(#${gShadow})`}>
            {/* Drooping Stack of Dull Red & Blue Bills */}
            <g transform="rotate(-6)">
              <rect x="-52" y="-12" width="104" height="44" rx="5" fill="#93C5FD" stroke="#1E40AF" strokeWidth="2.5" />
              <rect x="-50" y="-20" width="100" height="42" rx="5" fill="#FCA5A5" stroke="#991B1B" strokeWidth="2.5" />
              <rect x="-48" y="-27" width="96" height="40" rx="5" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2.5" />
              <rect x="-12" y="-28" width="24" height="54" rx="2" fill="#F8FAFC" opacity="0.92" stroke="#94A3B8" strokeWidth="1.5" />
              <rect x="-32" y="-17" width="64" height="18" rx="4" fill="#7F1D1D" stroke="#FEF08A" strokeWidth="1.5" />
              <g transform={`scale(${actor.facing}, 1)`}>
                <text x="0" y="-4" fill="#FEF08A" fontSize="11.5" fontWeight="900" textAnchor="middle">
                  Rp100RB
                </text>
              </g>
            </g>
            {/* Loose drooping bill slipping off the stack */}
            <g transform={`translate(${26 + Math.sin(frame * 0.14) * 5}, ${22 + Math.cos(frame * 0.14) * 4}) rotate(22)`}>
              <rect x="-22" y="-10" width="44" height="20" rx="3" fill="#FCA5A5" stroke="#991B1B" strokeWidth="2" />
            </g>
          </g>
        )}

        {/* Open Bank Savings Passbook Showing Plunging Savings Value (Scene 6) */}
        {pose === 'hold_passbook' && (
          <g transform="translate(0, 72)" filter={`url(#${gShadow})`}>
            <polygon points="-58,-14 0,-6 0,44 -54,36" fill="#1E3A8A" stroke="#0F172A" strokeWidth="3" />
            <polygon points="0,-6 58,-14 54,36 0,44" fill="#2563EB" stroke="#0F172A" strokeWidth="3" />
            <polygon points="-50,-10 -3,-4 -3,38 -48,31" fill="#F8FAFC" />
            <polygon points="3,-4 50,-10 48,31 3,38" fill="#FFFFFF" />
            {/* Left Page Passbook Lines */}
            <line x1="-42" y1="3" x2="-12" y2="6" stroke="#64748B" strokeWidth="2.5" />
            <line x1="-42" y1="13" x2="-12" y2="16" stroke="#64748B" strokeWidth="2.5" />
            <line x1="-42" y1="23" x2="-16" y2="25" stroke="#94A3B8" strokeWidth="2.5" />
            {/* Right Page Steep Red Crash Line */}
            <polyline points="10,4 22,6 30,24 44,30" stroke="#DC2626" strokeWidth="3.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <g transform={`scale(${actor.facing}, 1)`}>
              <rect x="-42" y="-32" width="84" height="16" rx="4" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.5" />
              <text x="0" y="-20" fill="#E0F2FE" fontSize="10" fontWeight="900" textAnchor="middle">
                TABUNGAN
              </text>
            </g>
          </g>
        )}

        {/* Farming Hoe (Cangkul) Swinging (Part 2 Scene 4) */}
        {pose === 'farming_hoe' && (
          <g transform={`translate(10, 118) rotate(${-18 + Math.sin(frame * 0.28) * 18})`}>
            <rect x="-7" y="-85" width="14" height="215" rx="6" fill="#92400E" stroke="#451A03" strokeWidth="3" />
            <path d="M -7 122 L 52 134 L 46 154 L -12 136 Z" fill="#64748B" stroke="#1E293B" strokeWidth="3" />
          </g>
        )}

        {/* Rusted Fence Iron Bar & Cutter (Part 2 Scene 11 Beat 1 before slip) */}
        {pose === 'cut_metal_hurt' && !isHurtSeated && (
          <g transform="translate(8, 128) rotate(14)">
            <rect x="-8" y="-26" width="16" height="160" rx="4" fill="#7C2D12" stroke="#431407" strokeWidth="3" />
            <circle cx="0" cy="40" r="6" fill="#9A3412" />
            <circle cx="-2" cy="86" r="5" fill="#B45309" />
          </g>
        )}

        {/* Airtight Stainless Steel Journal Box & Wooden Terrace Table (Part 4 Scene 2) */}
        {pose === 'seal_steel_box' && (() => {
          const isBeat2 = beatIdx >= 1;
          const lidCloseProg = isBeat2
            ? 1
            : interpolate(beatProgress, [0.54, 0.78], [0, 1], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              });
          const bookDropY = isBeat2
            ? 30
            : interpolate(beatProgress, [0.12, 0.48], [-58, 12], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              });
          const latchClosed = isBeat2 || beatProgress >= 0.78;
          const lidHeight = interpolate(lidCloseProg, [0, 1], [8, 28]);
          const lidLiftY = interpolate(lidCloseProg, [0, 1], [-52, 0]);
          return (
            <g transform={`translate(0, 136) rotate(${-bodyLean})`} filter={`url(#${gShadow})`}>
              {/* Wooden Terrace Table Surface */}
              <rect x="-250" y="34" width="500" height="26" rx="8" fill="#92400E" stroke="#451A03" strokeWidth="4" />
              <rect x="-220" y="60" width="440" height="18" fill="#78350F" />
              <rect x="-200" y="78" width="26" height="150" fill="#451A03" />
              <rect x="174" y="78" width="26" height="150" fill="#451A03" />

              {/* Stainless Steel Airtight Survival Box */}
              <g transform="translate(0, -48)">
                {/* Open Box Interior + Packed 70-Year Journals */}
                {lidCloseProg < 0.92 && (
                  <g>
                    <rect x="-126" y="-8" width="252" height="44" rx="6" fill="#1E293B" stroke="#64748B" strokeWidth="4" />
                    <rect x="-112" y="2" width="102" height="22" rx="3" fill="#B91C1C" />
                    <rect x="8" y="4" width="104" height="20" rx="3" fill="#1D4ED8" />
                    {/* Final THN 70 Journal Being Placed Inside */}
                    <g transform={`translate(0, ${bookDropY})`}>
                      <rect x="-66" y="-16" width="132" height="30" rx="5" fill="#D97706" stroke="#78350F" strokeWidth="3" />
                      <rect x="-48" y="-10" width="96" height="18" rx="3" fill="#FEF3C7" />
                      <text x="0" y="4" fill="#78350F" fontSize="11" fontWeight="900" textAnchor="middle">
                        JURNAL THN 70
                      </text>
                    </g>
                  </g>
                )}

                {/* Steel Box Main Body */}
                <rect
                  x="-134"
                  y="14"
                  width="268"
                  height="78"
                  rx="10"
                  fill="#94A3B8"
                  stroke="#334155"
                  strokeWidth="4.5"
                />
                <rect x="-128" y="20" width="256" height="16" rx="4" fill="#CBD5E1" opacity="0.65" />
                {/* Rubber Airtight Gasket Seal Line */}
                <rect x="-134" y="10" width="268" height="8" rx="3" fill="#0F172A" />

                {/* Hinged Steel Lid */}
                <g transform={`translate(0, ${lidLiftY})`}>
                  <rect
                    x="-138"
                    y={14 - lidHeight}
                    width="276"
                    height={lidHeight + 6}
                    rx="9"
                    fill="#CBD5E1"
                    stroke="#334155"
                    strokeWidth="4"
                  />
                  <line x1="-122" y1={18 - lidHeight} x2="122" y2={18 - lidHeight} stroke="#FFFFFF" strokeWidth="3" opacity="0.7" />
                </g>

                {/* Engraved Brass/Steel Nameplate */}
                <rect x="-102" y="34" width="204" height="38" rx="6" fill="#1E293B" stroke="#E2E8F0" strokeWidth="2.5" />
                <text x="0" y="51" fill="#F8FAFC" fontSize="11.5" fontWeight="900" textAnchor="middle" letterSpacing="0.7">
                  CATATAN MANUSIA
                </text>
                <text x="0" y="65" fill="#FACC15" fontSize="11.5" fontWeight="900" textAnchor="middle" letterSpacing="1.2">
                  TERAKHIR · 70 THN
                </text>

                {/* Twin Heavy Toggle Latches */}
                {[-114, 100].map((lx, i) => (
                  <g key={i} transform={`translate(${lx}, ${latchClosed ? 10 : -8})`}>
                    <rect x="0" y="0" width="16" height="26" rx="4" fill={latchClosed ? '#FACC15' : '#64748B'} stroke="#0F172A" strokeWidth="2.5" />
                    <circle cx="8" cy="18" r="3" fill="#0F172A" />
                  </g>
                ))}

                {/* Seal Latch Sparkle */}
                {latchClosed && beatIdx === 0 && beatProgress >= 0.78 && beatProgress <= 0.96 && (
                  <g stroke="#FEF08A" strokeWidth="3.5" strokeLinecap="round">
                    <line x1="-106" y1="-6" x2="-106" y2="-20" />
                    <line x1="108" y1="-6" x2="108" y2="-20" />
                  </g>
                )}
              </g>
            </g>
          );
        })()}

        {/* RIGHT ARM (Seamless shoulder & elbow cap blending!) */}
        <g transform={`translate(64, ${18 + elderFactor * 5}) rotate(${rightArmRot}) scale(${armBulk}, 1)`}>
          {isShortSleeve ? (
            <>
              <rect x="-22" y="-14" width="44" height="62" rx="22" fill={sleeveFill} />
              <rect x="-17" y="40" width="34" height="54" rx="17" fill={`url(#${gSkin})`} />
              {pose === 'flex_healthy' && (
                <ellipse cx="8" cy="56" rx="10" ry="15" fill={`url(#${gSkin})`} />
              )}
              <circle cx="0" cy="82" r="16.5" fill={`url(#${gSkin})`} />
              <g transform={`translate(0, 82) rotate(${rightForearmRot})`}>
                <rect x="-16" y="-6" width="32" height="72" rx="16" fill={`url(#${gSkin})`} />
                <ellipse cx="0" cy="76" rx="15" ry="17" fill={`url(#${gSkin})`} />
                {pose === 'phone_rich' && renderPhoneRichProp()}
                {pose === 'throw_lanyard' && renderThrowLanyardProp()}
                {pose === 'workout_dumbbell' && renderDumbbellProp()}
                {pose === 'brush_teeth' && renderToothbrushProp()}
                {pose === 'thumbs_up' && (
                  <g transform={`translate(6, 74) rotate(${-rightArmRot - rightForearmRot})`}>
                    <rect x="-15" y="-12" width="30" height="24" rx="9" fill={`url(#${gSkin})`} stroke={resolvedSkinShadow} strokeWidth="2" />
                    <path d="M -8 -10 Q -8 -36 4 -36 Q 13 -36 12 -10 Z" fill={`url(#${gSkin})`} stroke={resolvedSkinShadow} strokeWidth="2" />
                  </g>
                )}
              </g>
            </>
          ) : (
            <>
              <rect x="-21" y="-14" width="42" height="104" rx="21" fill={sleeveFill} />
              <circle cx="0" cy="82" r="19.5" fill={sleeveFill} />
              <g transform={`translate(0, 82) rotate(${rightForearmRot})`}>
                <rect x="-19" y="-8" width="38" height="72" rx="19" fill={sleeveFill} />
                <rect x="-19" y="54" width="38" height="16" rx="6" fill={cuffShadowColor} opacity="0.65" />
                <ellipse cx="0" cy="82" rx="16" ry="18" fill={`url(#${gSkin})`} />

                {(pose === 'phone_check' ||
                  pose === 'phone' ||
                  pose === 'phone_choice' ||
                  pose === 'read_phone_delighted_grin' ||
                  (pose === 'tap_pay_chains_shatter_deep_relief' && beatProgress < 0.44) ||
                  (pose === 'hold_phone_selfie_then_shiver_hug' && beatProgress < 0.5) ||
                  pose === 'wrapped_in_blanket_check_dead_phone') && (
                  <g>
                    {renderPhonePropFront()}
                    {pose === 'tap_pay_chains_shatter_deep_relief' && (
                      <g transform="translate(-8, 56) rotate(22)">
                        <rect x="-11" y="-19" width="22" height="40" rx="3" fill="#22C55E" />
                        <text x="0" y="3" fill="#FFFFFF" fontSize="9" fontWeight="900" textAnchor="middle">
                          ✓
                        </text>
                      </g>
                    )}
                    {pose === 'wrapped_in_blanket_check_dead_phone' && (
                      <g transform="translate(-8, 56) rotate(22)">
                        <rect x="-11" y="-19" width="22" height="40" rx="3" fill="#991B1B" />
                        <text x="0" y="3" fill="#FECACA" fontSize="11" fontWeight="900" textAnchor="middle">
                          ✕
                        </text>
                      </g>
                    )}
                  </g>
                )}

                {pose === 'cut_chain_scissors_bend_then_wide_eyed_freeze' && (
                  <g transform={`translate(-14, 70) rotate(${-rightArmRot - rightForearmRot - 12})`}>
                    {/* Bent Silver Household Scissors */}
                    <path d="M -22 10 L 0 -2 L 16 -24" stroke="#CBD5E1" strokeWidth="7" fill="none" strokeLinecap="round" />
                    <path d="M -8 24 L 0 -2 L 26 8" stroke="#94A3B8" strokeWidth="7" fill="none" strokeLinecap="round" />
                    <circle cx="-24" cy="14" r="9" fill="none" stroke="#1E293B" strokeWidth="4" />
                    <circle cx="-10" cy="28" r="9" fill="none" stroke="#1E293B" strokeWidth="4" />
                  </g>
                )}

                {pose === 'sling_backpack_point_camera' && beatProgress >= 0.48 && (
                  <g transform={`translate(-4, 78) rotate(${-rightArmRot - rightForearmRot})`}>
                    <circle cx="0" cy="0" r="16" fill={`url(#${gSkin})`} stroke={resolvedSkinShadow} strokeWidth="2.5" />
                    <circle cx="0" cy="0" r="7" fill={resolvedSkinLight} />
                  </g>
                )}

                {pose === 'show_ktp' && (
                  <g transform={`translate(-14, 72) rotate(${-rightArmRot - rightForearmRot - 8})`}>
                    <rect
                      x="-32"
                      y="-22"
                      width="66"
                      height="42"
                      rx="6"
                      fill="#0EA5E9"
                      stroke="#E0F2FE"
                      strokeWidth="2.5"
                    />
                    <rect x="-26" y="-16" width="54" height="8" rx="2" fill="#0369A1" />
                    <rect x="12" y="-4" width="16" height="19" rx="2" fill="#DC2626" />
                    <circle cx="20" cy="3" r="4" fill="#FDE68A" />
                    <line x1="-25" y1="0" x2="6" y2="0" stroke="#F8FAFC" strokeWidth="2.5" />
                    <line x1="-25" y1="7" x2="2" y2="7" stroke="#E0F2FE" strokeWidth="2" />
                    <text x="-25" y="16" fill="#FEF08A" fontSize="8" fontWeight="900" fontFamily="sans-serif">
                      25 TH
                    </text>
                  </g>
                )}

                {pose === 'hold_cup' && renderWarmCupProp(-rightArmRot - rightForearmRot)}

                {pose === 'chill_sunglasses_coffee_cheers' && (
                  <g transform={`translate(0, 74) rotate(${-rightArmRot - rightForearmRot})`}>
                    <polygon points="-13,-22 13,-22 10,16 -10,16" fill="#D97706" stroke="#78350F" strokeWidth="2.5" />
                    <ellipse cx="0" cy="-22" rx="14" ry="4" fill="#FFFBEB" stroke="#78350F" strokeWidth="2" />
                    <line x1="3" y1="-36" x2="-2" y2="-10" stroke="#EF4444" strokeWidth="3.5" strokeLinecap="round" />
                  </g>
                )}

                {pose === 'phone_rich' && renderPhoneRichProp()}

                {pose === 'throw_lanyard' && renderThrowLanyardProp()}

                {pose === 'thumbs_up' && (
                  <g transform={`translate(6, 78) rotate(${-rightArmRot - rightForearmRot})`}>
                    <rect x="-15" y="-12" width="30" height="24" rx="9" fill={`url(#${gSkin})`} stroke={resolvedSkinShadow} strokeWidth="2" />
                    <path d="M -8 -10 Q -8 -36 4 -36 Q 13 -36 12 -10 Z" fill={`url(#${gSkin})`} stroke={resolvedSkinShadow} strokeWidth="2" />
                  </g>
                )}

                {pose === 'finger_snap' && (
                  <g transform={`translate(6, 78) rotate(${-rightArmRot - rightForearmRot})`}>
                    <circle cx="0" cy="-6" r="14" fill="#38BDF8" opacity={Math.max(0, 0.55 - Math.abs(frame - 18) * 0.08)} />
                    {[0, 45, 90, 135, 180, 225, 270, 315].map((ang) => (
                      <line
                        key={ang}
                        x1={Math.cos((ang * Math.PI) / 180) * 12}
                        y1={-6 + Math.sin((ang * Math.PI) / 180) * 12}
                        x2={Math.cos((ang * Math.PI) / 180) * 28}
                        y2={-6 + Math.sin((ang * Math.PI) / 180) * 28}
                        stroke="#7DD3FC"
                        strokeWidth="3.2"
                        strokeLinecap="round"
                        opacity={Math.max(0, 1 - Math.abs(frame - 18) * 0.14)}
                      />
                    ))}
                  </g>
                )}

                {(pose === 'point_camera' ||
                  pose === 'warmup_stretch_point' ||
                  pose === 'point_camera_hold_back_comedy' ||
                  pose === 'lower_sunglasses_point_camera') && (
                  <g transform={`translate(-4, 78) rotate(${-rightArmRot - rightForearmRot})`}>
                    <circle cx="0" cy="0" r="16" fill={`url(#${gSkin})`} stroke={resolvedSkinShadow} strokeWidth="2.5" />
                    <circle cx="0" cy="0" r="7" fill={resolvedSkinLight} />
                  </g>
                )}

                {pose === 'open_empty_wallet_receipt_falls' && (
                  <g transform={`translate(-34, 68) rotate(${-rightArmRot - rightForearmRot})`}>
                    <path d="M -32 -14 L 0 -6 L 32 -14 L 30 16 L 0 22 L -30 16 Z" fill="#451A03" stroke="#1E293B" strokeWidth="2.5" />
                    <path d="M -28 -8 L 0 -1 L 28 -8" stroke="#78350F" strokeWidth="2.5" fill="none" />
                    <g transform={`translate(4, ${18 + ((frame * 1.8) % 68)}) rotate(${Math.sin(frame * 0.25) * 14})`}>
                      <rect x="-12" y="0" width="24" height="58" rx="2" fill="#FFFBEB" stroke="#CBD5E1" strokeWidth="1.5" />
                      <line x1="-7" y1="12" x2="7" y2="12" stroke="#94A3B8" strokeWidth="2" />
                      <line x1="-7" y1="22" x2="5" y2="22" stroke="#94A3B8" strokeWidth="2" />
                      <line x1="-7" y1="32" x2="7" y2="32" stroke="#94A3B8" strokeWidth="2" />
                    </g>
                  </g>
                )}

                {pose === 'try_glasses' && !hasGlasses && (
                  <g transform={`translate(-8, 82) rotate(${-rightArmRot - rightForearmRot - 12})`} stroke="#1E293B" strokeWidth="3.5" fill="rgba(224,242,254,0.34)">
                    <rect x="-36" y="-14" width="30" height="22" rx="7" />
                    <rect x="4" y="-14" width="30" height="22" rx="7" />
                    <line x1="-6" y1="-4" x2="4" y2="-4" />
                    <line x1="34" y1="-6" x2="48" y2="8" />
                  </g>
                )}

                {pose === 'rush_dress' && (
                  <g transform="translate(8, 72) rotate(-18)">
                    <rect x="-11" y="-26" width="22" height="40" rx="4" fill="#0F172A" stroke="#64748B" strokeWidth="2" />
                    <rect x="-8" y="-22" width="16" height="32" rx="2" fill="#38BDF8" />
                    <g transform={`translate(14, 10) rotate(${Math.sin(frame * 0.55) * 22})`}>
                      <circle cx="0" cy="0" r="7" fill="none" stroke="#CBD5E1" strokeWidth="3" />
                      <rect x="-2" y="7" width="5" height="20" rx="2" fill="#94A3B8" />
                      <rect x="-6" y="18" width="6" height="4" fill="#94A3B8" />
                    </g>
                  </g>
                )}

                {pose === 'carry_shopping' && (
                  <g transform="translate(-8, 66) rotate(12)">
                    <rect x="-22" y="-36" width="44" height="60" rx="6" fill="#F8FAFC" stroke="#F59E0B" strokeWidth="3" />
                    <rect x="-14" y="-24" width="28" height="32" rx="4" fill="#38BDF8" />
                  </g>
                )}

                {pose === 'relax_luxury' && (
                  <g transform={`translate(-6, 62) rotate(${-rightArmRot - rightForearmRot})`}>
                    <polygon points="-14,-18 14,-18 10,18 -10,18" fill="rgba(186,230,253,0.75)" stroke="#FFFFFF" strokeWidth="2" />
                    <polygon points="-11,-6 11,-6 8,16 -8,16" fill="#F97316" opacity="0.88" />
                    <line x1="4" y1="-34" x2="-2" y2="12" stroke="#FACC15" strokeWidth="3.5" strokeLinecap="round" />
                  </g>
                )}

                {pose === 'write_journal' && (
                  <g transform="translate(-10, 74) rotate(35)">
                    <rect x="-3" y="-28" width="6" height="42" rx="2" fill="#1E293B" />
                    <polygon points="-3,14 3,14 0,24" fill="#FACC15" />
                  </g>
                )}

                {pose === 'inspect_fuel' && (
                  <g transform={`translate(-4, 84) rotate(${-rightArmRot - rightForearmRot})`}>
                    {/* Fuel siphon hose dripping thick brown gel */}
                    <path d="M -18 -26 Q 4 -12 8 18" stroke="#1E293B" strokeWidth="9" fill="none" strokeLinecap="round" />
                    <path
                      d={`M 8 22 Q 15 ${34 + ((frame * 2) % 24)} 8 ${44 + ((frame * 2) % 24)} Q 1 ${34 + ((frame * 2) % 24)} 8 22 Z`}
                      fill="#78350F"
                    />
                  </g>
                )}

                {pose === 'workout_dumbbell' && renderDumbbellProp()}

                {pose === 'brush_teeth' && renderToothbrushProp()}

                {pose === 'walk_cane' &&
                  renderWoodenCaneProp(-rightArmRot - rightForearmRot - bodyLean)}

                {pose === 'hold_medicine' && (
                  <g transform={`translate(-10, 68) rotate(${-rightArmRot - rightForearmRot - 12})`}>
                    {/* Antibiotic Blister Strip with EXP Warning */}
                    <rect x="-28" y="-42" width="56" height="72" rx="6" fill="#E2E8F0" stroke="#64748B" strokeWidth="3" />
                    <rect x="-24" y="-38" width="48" height="14" rx="3" fill="#DC2626" />
                    <text x="0" y="-28" fill="#FFFFFF" fontSize="9.5" fontWeight="900" textAnchor="middle">
                      EXP 2 THN
                    </text>
                    {[
                      [-12, -10],
                      [12, -10],
                      [-12, 12],
                      [12, 12],
                    ].map(([cx, cy], idx) => (
                      <g key={idx} transform={`translate(${cx}, ${cy})`}>
                        <rect x="-7" y="-10" width="14" height="20" rx="7" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.5" />
                        <path d="M -7 0 L 7 0 L 7 4 Q 7 10 0 10 Q -7 10 -7 4 Z" fill="#DC2626" />
                      </g>
                    ))}
                  </g>
                )}

                {pose === 'raise_paddle' && (
                  <g transform={`translate(0, 74) rotate(${-rightArmRot - rightForearmRot})`} filter={`url(#${gShadow})`}>
                    <rect x="-5" y="-56" width="10" height="60" rx="4" fill="#9A5B25" stroke="#2B2118" strokeWidth="2" />
                    <circle cx="0" cy="-84" r="32" fill="#FACC15" stroke="#2B2118" strokeWidth="4" />
                    <text x="0" y="-74" fill="#0F172A" fontSize="26" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
                      88
                    </text>
                  </g>
                )}

                {(pose === 'freeze_spoon' || pose === 'eating') && (
                  <g transform={`translate(-8, 76) rotate(${-rightArmRot - rightForearmRot - 18})`}>
                    <rect x="-3" y="-42" width="6" height="44" rx="3" fill="#CBD5E1" stroke="#475569" strokeWidth="1.5" />
                    <ellipse cx="0" cy="-50" rx="9" ry="13" fill="#E2E8F0" stroke="#475569" strokeWidth="2" />
                  </g>
                )}
              </g>
            </>
          )}
        </g>

        {(pose === 'hold_solar' || pose === 'carry_new_solar') && (
          <g transform={`translate(74, 4) rotate(${-10 + breathe * 1.5})`} filter={`url(#${gShadow})`}>
            <rect x="0" y="0" width="134" height="90" rx="6" fill={pose === 'carry_new_solar' ? '#1D4ED8' : '#1E3A8A'} stroke="#E2E8F0" strokeWidth="5" />
            <rect x="4" y="4" width="126" height="82" fill={pose === 'carry_new_solar' ? '#2563EB' : '#1D4ED8'} opacity="0.88" />
            <line x1="44" y1="0" x2="44" y2="90" stroke="#93C5FD" strokeWidth="2.5" />
            <line x1="88" y1="0" x2="88" y2="90" stroke="#93C5FD" strokeWidth="2.5" />
            <line x1="0" y1="30" x2="134" y2="30" stroke="#93C5FD" strokeWidth="2.5" />
            <line x1="0" y1="60" x2="134" y2="60" stroke="#93C5FD" strokeWidth="2.5" />
            <polygon points="10,6 52,6 22,84 6,84" fill="#FFFFFF" opacity={pose === 'carry_new_solar' ? 0.38 : 0.2} />
            {pose === 'carry_new_solar' && (
              <>
                {/* Red & Black Battery Terminal Jumper Cables */}
                <path d="M 16 90 Q 4 116 26 126" stroke="#DC2626" strokeWidth="6" fill="none" strokeLinecap="round" />
                <path d="M 38 90 Q 30 120 48 128" stroke="#0F172A" strokeWidth="6" fill="none" strokeLinecap="round" />
              </>
            )}
          </g>
        )}

        {renderPhoneCalloutUpright()}

        {isBedWake && isAsleepInBed && (
          <g transform="translate(-12, 92)">
            <path
              d="M -78 -12 Q 8 -32 92 -8 Q 106 38 82 68 Q -4 58 -84 36 Z"
              fill="#3B82F6"
              stroke="#1D4ED8"
              strokeWidth="4"
            />
            <path d="M -52 -2 Q 10 -14 66 6" stroke="#93C5FD" strokeWidth="4" fill="none" opacity="0.65" />
          </g>
        )}
        {isBedWake && !isAsleepInBed && (
          <g
            transform={`translate(${interpolate(wakeSpring, [0, 1], [-10, 125])}, ${interpolate(
              wakeSpring,
              [0, 1],
              [95, 138]
            )}) rotate(${interpolate(wakeSpring, [0, 1], [0, 18])})`}
            opacity={0.92}
          >
            <path
              d="M -68 -16 Q 10 -34 86 -10 Q 102 28 78 52 Q -4 44 -74 28 Z"
              fill="#2563EB"
              stroke="#1D4ED8"
              strokeWidth="4"
            />
            <path d="M -46 -6 Q 10 -16 62 4" stroke="#93C5FD" strokeWidth="4" fill="none" opacity="0.7" />
          </g>
        )}
      </g>
    </g>
  );

  // ==============================================================
  // SIDE PROFILE VIEW
  // ==============================================================
  const renderSideView = () => {
    const sideArmRot =
      pose === 'walk' || pose === 'carry_shopping'
        ? -walkCycle * 26
        : pose === 'walk_cane'
        ? -24 + walkCycle * 9
        : pose === 'peaceful_chair'
        ? -18
        : pose === 'seal_steel_box'
        ? -42
        : pose === 'phone_check' || pose === 'phone'
        ? -45
        : pose === 'turn_faucet'
        ? -68 + Math.sin(frame * 0.42) * 9
        : pose === 'carry_box'
        ? -46
        : pose === 'cautious_retreat'
        ? -48
        : pose === 'ride_bike'
        ? -56
        : pose === 'pet_dog'
        ? -38 + Math.sin(frame * 0.28) * 6
        : pose === 'fishing_river'
        ? -44 + Math.sin(frame * 0.08) * 3
        : pose === 'hold_handrail'
        ? -52 + Math.sin(frame * 0.14) * 3
        : pose === 'sit_journals'
        ? -24
        : pose === 'carry_new_solar'
        ? -42
        : pose === 'farming_hoe'
        ? -34 + Math.sin(frame * 0.28) * 26
        : pose === 'read_book'
        ? -42
        : pose === 'cut_metal_hurt'
        ? -44
        : pose === 'swipe_reject'
        ? -68 + Math.sin(frame * 0.25) * 12
        : pose === 'hold_box'
        ? -48
        : pose === 'arms_crossed'
        ? 18
        : pose === 'raise_paddle'
        ? -142 + Math.sin(frame * 0.14) * 5
        : pose === 'push_folder'
        ? -58
        : pose === 'offer_contract'
        ? -64
        : pose === 'point_board'
        ? -102 + Math.sin(frame * 0.16) * 5
        : pose === 'freeze_spoon'
        ? -56
        : pose === 'eating'
        ? -50
        : pose === 'point_camera'
        ? -78
        : pose === 'lean_forward'
        ? -22
        : pose === 'sigh_slouch'
        ? 8
        : pose === 'hold_cup'
        ? -36
        : pose === 'show_ktp'
        ? -74
        : pose === 'phone_choice'
        ? -52
        : pose === 'look_up_shield_head'
        ? -142
        : pose === 'hold_phone_selfie_then_shiver_hug'
        ? beatProgress >= 0.5
          ? 16
          : -96
        : pose === 'wrapped_in_blanket_check_dead_phone'
        ? -52
        : pose === 'twist_frozen_faucet_frustrated'
        ? -74 + Math.sin(frame * 0.65) * 14
        : pose === 'sling_backpack_point_camera'
        ? beatProgress >= 0.48
          ? -82
          : -28
        : pose === 'warmup_stretch_point'
        ? -82
        : pose === 'squat_ready_then_jump_high'
        ? isJumpAirborne
          ? -148
          : 18 * squatProgress
        : pose === 'chill_sunglasses_coffee_cheers'
        ? -74 + Math.sin(frame * 0.14) * 5
        : pose === 'hold_lower_back_wince'
        ? 34
        : pose === 'point_camera_hold_back_comedy' || pose === 'lower_sunglasses_point_camera'
        ? -84
        : pose === 'lean_left_90deg_kick_aura_sunglasses_drop'
        ? 68
        : pose === 'casual_left_step_aura_farming'
        ? -18
        : pose === 'bounce_off_right_barrier_confused'
        ? -96
        : pose === 'slam_gate_jawdrop_carrying_sack'
        ? -84
        : pose === 'read_phone_delighted_grin' || pose === 'tap_pay_chains_shatter_deep_relief'
        ? -48
        : pose === 'free_leap_arms_wide_open'
        ? -142 + Math.sin(frame * 0.22) * 6
        : pose === 'turn_slowly_toward_alley_dread'
        ? -26
        : pose === 'stare_deadpan_at_camera_final_hold'
        ? 4
        : 4;

    const sideForearmRot =
      pose === 'phone_check' || pose === 'phone'
        ? -68
        : pose === 'walk_cane'
        ? -24
        : pose === 'peaceful_chair'
        ? -58
        : pose === 'seal_steel_box'
        ? -42
        : pose === 'turn_faucet'
        ? -24 + Math.cos(frame * 0.42) * 10
        : pose === 'carry_box'
        ? -46
        : pose === 'cautious_retreat'
        ? -58
        : pose === 'ride_bike'
        ? -28
        : pose === 'pet_dog'
        ? -24
        : pose === 'fishing_river'
        ? -32
        : pose === 'hold_handrail'
        ? -26
        : pose === 'sit_journals'
        ? -52
        : pose === 'read_book'
        ? -58
        : pose === 'cut_metal_hurt'
        ? -32
        : pose === 'swipe_reject'
        ? -34
        : pose === 'hold_box'
        ? -54
        : pose === 'arms_crossed'
        ? -92
        : pose === 'raise_paddle'
        ? -22
        : pose === 'push_folder'
        ? -26
        : pose === 'offer_contract'
        ? -32
        : pose === 'point_board'
        ? -18
        : pose === 'freeze_spoon'
        ? -76
        : pose === 'eating'
        ? -84 + Math.sin(frame * 0.18) * 15
        : pose === 'point_camera'
        ? -16
        : pose === 'lean_forward'
        ? -34
        : pose === 'sigh_slouch'
        ? -10
        : pose === 'hold_cup'
        ? -68
        : pose === 'show_ktp'
        ? -24
        : pose === 'phone_choice'
        ? -64
        : pose === 'look_up_shield_head'
        ? -76
        : pose === 'hold_phone_selfie_then_shiver_hug'
        ? beatProgress >= 0.5
          ? -92
          : -54
        : pose === 'wrapped_in_blanket_check_dead_phone'
        ? -66
        : pose === 'twist_frozen_faucet_frustrated'
        ? -30 + Math.cos(frame * 1.45) * 8
        : pose === 'sling_backpack_point_camera'
        ? beatProgress >= 0.48
          ? -12
          : -48
        : pose === 'warmup_stretch_point' ||
          pose === 'point_camera_hold_back_comedy' ||
          pose === 'lower_sunglasses_point_camera'
        ? -12
        : pose === 'lean_left_90deg_kick_aura_sunglasses_drop' ||
          pose === 'bounce_off_right_barrier_confused'
        ? -24
        : pose === 'casual_left_step_aura_farming'
        ? -48
        : pose === 'squat_ready_then_jump_high'
        ? isJumpAirborne
          ? -14
          : -44
        : pose === 'chill_sunglasses_coffee_cheers'
        ? -42
        : pose === 'hold_lower_back_wince'
        ? -106
        : pose === 'slam_gate_jawdrop_carrying_sack'
        ? -18
        : pose === 'read_phone_delighted_grin' || pose === 'tap_pay_chains_shatter_deep_relief'
        ? -64
        : pose === 'free_leap_arms_wide_open'
        ? -14
        : pose === 'turn_slowly_toward_alley_dread'
        ? -58
        : -8;

    const wheelSpin = (frame * 16) % 360;
    const bellShake = pose === 'ride_bike' ? Math.sin(frame * 1.4) * 5 : 0;

    return (
      <g>
        {/* WOODEN ROCKING TERRACE CHAIR (Part 4 Scene 3 Peaceful Farewell) */}
        {pose === 'peaceful_chair' && (
          <g transform={`translate(-12, 24) rotate(${isPeacefulClosed ? 0 : Math.sin(frame * 0.04) * 1.1})`} filter={`url(#${gShadow})`}>
            {/* Ground Contact Shadow */}
            <ellipse cx="14" cy="284" rx="124" ry="18" fill="rgba(0,0,0,0.34)" />
            {/* Curved Wooden Rocking Runners & Chair Frame */}
            <path
              d="M -105 268 Q 10 296 125 268"
              stroke="#451A03"
              strokeWidth="15"
              fill="none"
              strokeLinecap="round"
            />
            <path
              d="M -105 266 Q 10 294 125 266"
              stroke="#78350F"
              strokeWidth="7"
              fill="none"
              strokeLinecap="round"
            />
            {/* Rear & Front Chair Legs */}
            <line x1="-58" y1="154" x2="-74" y2="274" stroke="#78350F" strokeWidth="18" strokeLinecap="round" />
            <line x1="66" y1="158" x2="78" y2="274" stroke="#78350F" strokeWidth="18" strokeLinecap="round" />
            {/* Reclined Slatted Backrest */}
            <g transform="translate(-44, 152) rotate(-17)">
              <rect x="-22" y="-212" width="24" height="225" rx="10" fill="#78350F" stroke="#451A03" strokeWidth="4" />
              <rect x="-12" y="-196" width="32" height="195" rx="12" fill="#FEF3C7" stroke="#D97706" strokeWidth="3" opacity="0.9" />
            </g>
            {/* Seat Platform & Plush Cushion */}
            <rect x="-66" y="138" width="146" height="24" rx="9" fill="#78350F" stroke="#451A03" strokeWidth="4" />
            <rect x="-58" y="116" width="132" height="28" rx="12" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="3" />
          </g>
        )}

        {/* MOUNTAIN BIKE REAR STRUCTURE & WHEELS (Scene 2 Beat 2) */}
        {pose === 'ride_bike' && (
          <g transform="translate(8, 22)">
            {/* Rear Wheel */}
            <g transform="translate(-82, 248)">
              <circle cx="0" cy="0" r="56" fill="none" stroke="#0F172A" strokeWidth="14" />
              <circle cx="0" cy="0" r="48" fill="none" stroke="#CBD5E1" strokeWidth="4" />
              <g transform={`rotate(${wheelSpin})`}>
                {[0, 45, 90, 135].map((deg) => (
                  <line
                    key={deg}
                    x1={-46 * Math.cos((deg * Math.PI) / 180)}
                    y1={-46 * Math.sin((deg * Math.PI) / 180)}
                    x2={46 * Math.cos((deg * Math.PI) / 180)}
                    y2={46 * Math.sin((deg * Math.PI) / 180)}
                    stroke="#94A3B8"
                    strokeWidth="2.5"
                  />
                ))}
              </g>
              <circle cx="0" cy="0" r="8" fill="#475569" />
            </g>

            {/* Front Wheel */}
            <g transform="translate(108, 248)">
              <circle cx="0" cy="0" r="56" fill="none" stroke="#0F172A" strokeWidth="14" />
              <circle cx="0" cy="0" r="48" fill="none" stroke="#CBD5E1" strokeWidth="4" />
              <g transform={`rotate(${wheelSpin})`}>
                {[0, 45, 90, 135].map((deg) => (
                  <line
                    key={deg}
                    x1={-46 * Math.cos((deg * Math.PI) / 180)}
                    y1={-46 * Math.sin((deg * Math.PI) / 180)}
                    x2={46 * Math.cos((deg * Math.PI) / 180)}
                    y2={46 * Math.sin((deg * Math.PI) / 180)}
                    stroke="#94A3B8"
                    strokeWidth="2.5"
                  />
                ))}
              </g>
              <circle cx="0" cy="0" r="8" fill="#475569" />
            </g>

            {/* Mountain Bike Frame */}
            <path
              d="M -82 248 L -14 242 L -28 158 L 58 148 L 108 248 M -14 242 L 58 148"
              stroke="#DC2626"
              strokeWidth="11"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Front Fork & Handlebar + Bell */}
            <line x1="58" y1="148" x2="64" y2="108" stroke="#94A3B8" strokeWidth="9" strokeLinecap="round" />
            <path d="M 52 108 L 78 104" stroke="#1E293B" strokeWidth="9" strokeLinecap="round" />
            <g transform={`translate(66, 98) rotate(${bellShake})`}>
              <circle cx="0" cy="0" r="6.5" fill="#E2E8F0" stroke="#475569" strokeWidth="2" />
            </g>
            {/* Front Supply Wire Basket Full of Logistics */}
            <g transform="translate(64, 114)">
              <rect x="4" y="-20" width="16" height="24" rx="3" fill="#EF4444" />
              <rect x="20" y="-28" width="14" height="32" rx="4" fill="#38BDF8" />
              <rect x="34" y="-16" width="14" height="20" rx="2" fill="#FACC15" />
              <polygon points="0,0 54,0 46,36 6,36" fill="none" stroke="#334155" strokeWidth="4" />
              <line x1="18" y1="0" x2="18" y2="36" stroke="#475569" strokeWidth="2.5" />
              <line x1="36" y1="0" x2="36" y2="36" stroke="#475569" strokeWidth="2.5" />
            </g>
            {/* Bike Saddle */}
            <ellipse cx="-26" cy="146" rx="24" ry="8" fill="#0F172A" />
          </g>
        )}

        {/* SIDE LEGS */}
        {pose === 'peaceful_chair' ? (
          <g>
            {/* Bent Seated Elderly Legs Resting Comfortably on Terrace Floor */}
            <g transform="translate(0, 144)">
              {/* Far Leg */}
              <g transform="translate(4, 2)">
                <rect x="-16" y="-12" width="112" height="40" rx="18" fill={isSurvivalGear ? '#292524' : appearance.pantsShadow} />
                <rect x="66" y="4" width="40" height="122" rx="17" fill={isSurvivalGear ? '#292524' : appearance.pantsShadow} />
                <path d="M 64 118 L 112 118 Q 130 128 128 148 L 62 148 Z" fill={bootColor} />
                <rect x="62" y="142" width="66" height="9" rx="4" fill={bootSoleColor} />
              </g>
              {/* Near Leg */}
              <g transform="translate(-4, 6)">
                <rect x="-18" y="-14" width="116" height="42" rx="19" fill={pantsFill} />
                <rect x="68" y="4" width="42" height="124" rx="18" fill={pantsFill} />
                <rect x="66" y="112" width="46" height="16" rx="6" fill={isSurvivalGear ? '#57534E' : appearance.cuffColor} />
                <path d="M 66 122 L 116 122 Q 136 132 134 152 L 64 152 Z" fill={bootColor} />
                <rect x="64" y="146" width="70" height="10" rx="4" fill={bootSoleColor} />
              </g>
            </g>
          </g>
        ) : (
          <>
            <g
              transform={
                pose === 'pet_dog'
                  ? 'translate(-12, 162) rotate(56)'
                  : `translate(-4, 152) rotate(${rightLegRot})`
              }
            >
              <rect
                x="-22"
                y="0"
                width="44"
                height={pose === 'pet_dog' ? 110 : pose === 'ride_bike' ? 105 : 148}
                rx="18"
                fill={isSurvivalGear ? '#292524' : appearance.pantsShadow}
              />
              {pose !== 'pet_dog' && (
                <>
                  <rect x="-24" y={pose === 'ride_bike' ? 92 : 136} width="48" height="18" rx="7" fill={isSurvivalGear ? '#57534E' : appearance.cuffColor} opacity="0.85" />
                  <path
                    d={pose === 'ride_bike' ? 'M -22 108 L 26 108 Q 44 118 42 138 L -24 138 Z' : 'M -22 162 L 26 162 Q 44 172 42 194 L -24 194 Z'}
                    fill={bootColor}
                  />
                  <rect x="-24" y={pose === 'ride_bike' ? 130 : 186} width="66" height="10" rx="4" fill={bootSoleColor} />
                </>
              )}
            </g>
            <g
              transform={
                pose === 'pet_dog'
                  ? 'translate(10, 152) rotate(-52)'
                  : `translate(4, 152) rotate(${leftLegRot})`
              }
            >
              <rect
                x="-22"
                y="0"
                width="44"
                height={pose === 'pet_dog' ? 115 : pose === 'ride_bike' ? 105 : 148}
                rx="18"
                fill={pantsFill}
              />
              {pose !== 'pet_dog' && (
                <>
                  <rect x="-24" y={pose === 'ride_bike' ? 92 : 136} width="48" height="18" rx="7" fill={isSurvivalGear ? '#57534E' : appearance.cuffColor} />
                  <path
                    d={pose === 'ride_bike' ? 'M -22 108 L 28 108 Q 48 118 46 138 L -24 138 Z' : 'M -22 162 L 28 162 Q 48 172 46 194 L -24 194 Z'}
                    fill={bootColor}
                  />
                  <rect x="-24" y={pose === 'ride_bike' ? 130 : 186} width="70" height="10" rx="4" fill={bootSoleColor} />
                  <rect x="-24" y={pose === 'ride_bike' ? 138 : 194} width="70" height="5" rx="2" fill="#1F2937" />
                </>
              )}
              {auraFoot && renderLeftFootAura(frame, 12, 184)}
            </g>
          </>
        )}

        <g transform={`translate(0, 140) rotate(${bodyLean}) scale(${muscleScale}, 1) translate(0, -140)`}>
          {(outfit === 'casual_hoodie' || outfit === 'raka_gamer') && (
            <>
              <path
                d="M -26 -24 C -68 -30 -90 -4 -84 36 C -76 62 -46 62 -28 42 Z"
                fill={outfit === 'raka_gamer' ? '#374151' : appearance.hoodieShadow}
              />
              <path
                d="M -24 -20 C -62 -24 -80 -2 -76 30 C -68 50 -44 48 -28 32 Z"
                fill={torsoFill}
              />
            </>
          )}

          <path
            d="M -42 -12 Q 0 -22 44 -8 L 48 140 Q 48 154 30 154 L -32 154 Q -46 154 -46 140 Z"
            fill={torsoFill}
            filter={`url(#${gShadow})`}
          />
          {outfit === 'business_suit' && (
            <g>
              <polygon points="10,-20 38,-10 44,24 22,22" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
              <polygon points="34,-4 46,8 48,54 34,48" fill={tieColor} stroke="#7F1D1D" strokeWidth="1.5" />
              <path d="M 6 -16 L 34 28 L 16 32 Z" fill="#0F172A" />
            </g>
          )}
          {outfit === 'raka_gamer' && (
            <g>
              <path d="M -12 -14 Q 10 12 36 -8" stroke="#0F172A" strokeWidth="7" fill="none" strokeLinecap="round" />
              <rect x="4" y="-6" width="16" height="24" rx="7" fill="#1E293B" stroke="#38BDF8" strokeWidth="2" />
            </g>
          )}
          {outfit === 'raka_sultan' && (
            <g>
              <polygon points="12,-18 36,-8 42,24 20,22" fill="#9CA3AF" stroke="#64748B" strokeWidth="1.5" />
              <path d="M 6 -16 L 34 30 L 16 34 Z" fill="#172554" />
            </g>
          )}
          {pose === 'wrapped_in_blanket_check_dead_phone' && (
            <g>
              <path
                d="M -56 -14 Q 0 -30 50 -10 L 54 148 Q 0 158 -58 148 Z"
                fill="#991B1B"
                stroke="#450A0A"
                strokeWidth="3.5"
                opacity="0.94"
              />
              <path d="M -46 18 L 46 28 M -48 76 L 48 86" stroke="#F59E0B" strokeWidth="4.5" opacity="0.48" />
            </g>
          )}
          {pose === 'twist_frozen_faucet_frustrated' && (
            <g transform="translate(4, -22)">
              <ellipse cx="0" cy="4" rx="44" ry="15" fill="#38BDF8" stroke="#0369A1" strokeWidth="3" />
              <rect x="14" y="6" width="20" height="52" rx="7" fill="#0EA5E9" stroke="#0369A1" strokeWidth="2.5" />
            </g>
          )}
          {pose === 'sling_backpack_point_camera' && (
            <g transform="translate(-52, 4)">
              <rect x="-24" y="-8" width="44" height="118" rx="14" fill="#3F6212" stroke="#1A2E05" strokeWidth="3.5" />
              <line x1="20" y1="6" x2="72" y2="112" stroke="#D97706" strokeWidth="10" strokeLinecap="round" />
            </g>
          )}
          {(pose === 'hold_lower_back_wince' || pose === 'point_camera_hold_back_comedy') && (
            <g transform="translate(-38, 108) rotate(-8)">
              <rect x="-14" y="-10" width="28" height="20" rx="4" fill="#FFFBEB" stroke="#DC2626" strokeWidth="2.5" />
              <text x="0" y="3" fill="#DC2626" fontSize="8" fontWeight="900" textAnchor="middle">
                KOYO
              </text>
            </g>
          )}
          <rect x="-44" y="134" width="90" height="20" rx="8" fill={cuffShadowColor} opacity="0.35" />

          <g transform={`translate(${4 + elderFactor * 4}, ${-88 + elderFactor * 6}) rotate(${headTilt})`}>
            <rect x="-16" y="42" width="32" height="36" rx="12" fill={resolvedSkinShadow} />
            <path
              d="M -46 -18 C -46 -68 38 -66 44 -18 L 54 6 Q 58 14 48 18 L 45 36 Q 42 62 4 64 C -32 64 -46 38 -46 -18 Z"
              fill={`url(#${gSkin})`}
            />
            {/* Survivor Beard in Side Profile */}
            {showSurvivorBeard && (
              <path
                d={
                  beardFullness >= 0.85
                    ? 'M -24 12 Q -10 52 32 52 Q 46 50 48 36 L 34 36 Q 18 32 14 20 Q 2 18 -14 12 Z'
                    : 'M -22 14 Q -8 46 28 46 Q 44 46 46 36 L 34 36 Q 18 32 14 20 Q 2 18 -14 14 Z'
                }
                fill={resolvedHairBase}
                opacity="0.86"
              />
            )}
            {isPeacefulClosed ? (
              <g transform="translate(28, -8)">
                <path
                  d="M -7 -1 Q 2 7 11 -1"
                  stroke="#1E1715"
                  strokeWidth="3.8"
                  fill="none"
                  strokeLinecap="round"
                />
              </g>
            ) : (
              <g transform={`translate(28, -10) scale(1, ${isBlinking ? 0.1 : actor.mood === 'deadpan' ? 0.65 : 1})`}>
                <ellipse cx="0" cy="0" rx="8" ry="13" fill="#FFFFFF" />
                {actor.xrayEyes ? (
                  <>
                    <circle cx="3" cy={gy * 0.5} r="10.5" fill="#38BDF8" opacity="0.35" />
                    <ellipse cx="3" cy={gy * 0.5} rx="5.5" ry="8.5" fill="#38BDF8" stroke="#E0F2FE" strokeWidth="1.2" />
                    <circle cx="3" cy={gy * 0.5} r="4.2" fill="none" stroke="#FACC15" strokeWidth="1.5" strokeDasharray="3 2" />
                    <circle cx="4" cy={gy * 0.5 - 3} r="2.2" fill="#FFFFFF" />
                  </>
                ) : (
                  <>
                    <ellipse cx="3" cy={gy * 0.5} rx="5" ry="8" fill={appearance.eyeColor} />
                    <circle cx="4" cy={gy * 0.5 - 3} r="2.2" fill="#FFFFFF" />
                  </>
                )}
                {actor.mood === 'deadpan' && !isBlinking && (
                  <>
                    <path d="M -9 -13 H 9 V -1 H -9 Z" fill={resolvedSkinMid} />
                    <line x1="-9" y1="-1" x2="9" y2="-1" stroke="#1E1715" strokeWidth="3.5" strokeLinecap="round" />
                  </>
                )}
              </g>
            )}
            {/* Subtle Side Aging Wrinkles */}
            {elderFactor > 0.12 && (
              <g stroke={resolvedSkinShadow} fill="none" strokeLinecap="round" opacity={elderFactor * 0.6}>
                <path d="M 16 -12 L 10 -15 M 16 -6 L 9 -6" strokeWidth="1.8" />
                <path d="M 24 14 Q 17 25 22 36" strokeWidth="2.2" />
              </g>
            )}
            {/* Side Profile Reading Glasses */}
            {hasGlasses && !showSunglasses && (
              <g stroke="#1E293B" strokeWidth="3.8" fill="rgba(224,242,254,0.22)">
                <rect x="20" y="-23" width="22" height="26" rx="7" />
                <line x1="-6" y1="-8" x2="20" y2="-10" />
              </g>
            )}
            {showSunglasses && (
              <g transform={`translate(0, ${sunglassesOffsetY}) rotate(${sunglassesTilt})`}>
                <rect x="18" y="-24" width="25" height="26" rx="7" fill="#0F172A" stroke="#1E293B" strokeWidth="3.5" />
                <line x1="-6" y1="-10" x2="18" y2="-12" stroke="#0F172A" strokeWidth="5" strokeLinecap="round" />
                <line x1="23" y1="-18" x2="34" y2="-4" stroke="#FFFFFF" strokeWidth="3" opacity="0.72" strokeLinecap="round" />
              </g>
            )}
            <path
              d={
                actor.mood === 'deadpan'
                  ? 'M 16 -24 L 44 -24'
                  : actor.mood === 'worried' || actor.mood === 'panic'
                  ? 'M 18 -35 Q 30 -28 42 -32'
                  : 'M 18 -32 Q 30 -38 42 -32'
              }
              stroke={resolvedHairBase}
              strokeWidth="6.5"
              fill="none"
              strokeLinecap="round"
            />

            {/* Side Mouth: STRICTLY closed unless voiceActive! */}
            {voiceActive ? (
              <ellipse cx="36" cy="34" rx="7.5" ry={2.0 + mouthOpen * 6.5} fill="#4A1A1A" />
            ) : (
              <path
                d={
                  actor.mood === 'deadpan'
                    ? 'M 28 35 L 44 35'
                    : actor.mood === 'happy' || actor.mood === 'smirk'
                    ? 'M 27 32 Q 36 40 44 33'
                    : 'M 28 35 Q 38 38 44 34'
                }
                stroke="#7A4535"
                strokeWidth="3.5"
                fill="none"
                strokeLinecap="round"
              />
            )}

            {(actor.mood === 'worried' || actor.mood === 'panic') && (
              <path
                d={`M -16 ${-26 + (frame % 24) * 0.6} Q -10 ${-16 + (frame % 24) * 0.6} -16 ${-10 + (frame % 24) * 0.6} Q -22 ${-16 + (frame % 24) * 0.6} -16 ${-26 + (frame % 24) * 0.6} Z`}
                fill="#38BDF8"
                opacity="0.82"
              />
            )}
            <ellipse cx="-6" cy="6" rx="12" ry="17" fill={resolvedSkinMid} />
            {/* Survivor Tied Ponytail for prime_32 or Female Long/Braid Hair */}
            {(hairLong > 0.65 || resolvedHairStyle === 'woman_long' || resolvedHairStyle === 'woman_braid') && (
              <g opacity={resolvedHairStyle === 'woman_long' || resolvedHairStyle === 'woman_braid' ? 1 : Math.min(1, (hairLong - 0.6) * 2.5)}>
                {resolvedHairStyle === 'woman_long' ? (
                  <path d="M -48 -14 C -74 28 -68 92 -52 124 L -32 108 C -44 58 -42 12 -46 -12 Z" fill={`url(#${gHair})`} />
                ) : resolvedHairStyle === 'woman_braid' ? (
                  <g transform="translate(-54, 18)">
                    <ellipse cx="0" cy="14" rx="11" ry="14" fill={`url(#${gHair})`} />
                    <ellipse cx="-2" cy="36" rx="9.5" ry="12" fill={`url(#${gHair})`} />
                    <ellipse cx="-2" cy="56" rx="8" ry="10" fill={`url(#${gHair})`} />
                    <rect x="-8" y="64" width="12" height="5" rx="2.5" fill="#EF4444" />
                  </g>
                ) : (
                  <>
                    <path d="M -48 -14 Q -84 -4 -80 34 Q -62 24 -48 6 Z" fill={`url(#${gHair})`} />
                    <circle cx="-50" cy="-6" r="6" fill="#0F172A" />
                  </>
                )}
              </g>
            )}
            <path
              d={
                resolvedHairStyle === 'slick_back'
                  ? 'M -54 -14 C -58 -66 -24 -94 16 -90 C 42 -86 50 -64 42 -42 C 24 -52 4 -42 -4 -18 C -12 4 -26 20 -40 12 C -50 4 -52 -4 -54 -14 Z'
                  : resolvedHairStyle === 'woman_bob'
                  ? 'M -58 -10 C -66 -64 -28 -96 14 -92 C 44 -88 54 -64 46 -40 C 30 -52 6 -44 -2 -18 C -10 22 -24 58 -48 54 C -58 34 -56 12 -58 -10 Z'
                  : isYear2_5 || hairLong > 0.45
                  ? 'M -58 -10 C -66 -64 -28 -98 16 -94 C 46 -90 56 -64 48 -38 C 30 -52 6 -44 -2 -16 C -10 12 -28 34 -46 28 C -56 20 -54 4 -58 -10 Z'
                  : 'M -56 -12 C -62 -64 -28 -96 14 -92 C 44 -88 54 -64 46 -40 C 30 -52 6 -44 -2 -18 C -8 6 -22 24 -36 16 C -48 8 -52 -2 -56 -12 Z'
              }
              fill={`url(#${gHair})`}
            />
            <path d="M -32 -78 Q 2 -96 36 -74" stroke={resolvedHairHighlight} strokeWidth="5" fill="none" strokeLinecap="round" opacity="0.6" />
          </g>

          {pose === 'carry_box' &&
            (actor.propVariant === 'books' ? (
              <g transform="translate(34, -8)">
                <rect x="0" y="64" width="106" height="24" rx="4" fill="#B91C1C" stroke="#7F1D1D" strokeWidth="3" />
                <text x="53" y="81" fill="#FEF3C7" fontSize="14" fontWeight="900" textAnchor="middle">
                  TEKNIK
                </text>
                <rect x="4" y="38" width="98" height="24" rx="4" fill="#15803D" stroke="#052E16" strokeWidth="3" />
                <text x="53" y="55" fill="#DCFCE7" fontSize="14" fontWeight="900" textAnchor="middle">
                  BOTANI
                </text>
                <rect x="-2" y="10" width="104" height="26" rx="4" fill="#1D4ED8" stroke="#1E3A8A" strokeWidth="3" />
                <text x="50" y="28" fill="#FFFFFF" fontSize="15" fontWeight="900" textAnchor="middle">
                  MEDIS
                </text>
              </g>
            ) : (
              <g transform="translate(36, 12)">
                <rect x="0" y="0" width="96" height="82" rx="6" fill="#D97706" stroke="#78350F" strokeWidth="4" />
                <rect x="0" y="0" width="96" height="16" fill="#B45309" />
                <rect x="34" y="0" width="28" height="28" fill="#FEF3C7" opacity="0.7" />
                <text x="48" y="54" fill="#FEF3C7" fontSize="15" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
                  LOGISTIK
                </text>
              </g>
            ))}

          {/* Seamless Side Arm */}
          <g transform={`translate(2, ${16 + elderFactor * 4}) rotate(${sideArmRot}) scale(${armBulk}, 1)`}>
            {isShortSleeve ? (
              <>
                <rect x="-20" y="-12" width="40" height="58" rx="20" fill={sleeveFill} />
                <rect x="-15" y="38" width="30" height="52" rx="15" fill={`url(#${gSkin})`} />
                <circle cx="0" cy="82" r="15.5" fill={`url(#${gSkin})`} />
                <g transform={`translate(0, 82) rotate(${sideForearmRot})`}>
                  <rect x="-15" y="-6" width="30" height="72" rx="15" fill={`url(#${gSkin})`} />
                  <ellipse cx="0" cy="80" rx="15" ry="17" fill={`url(#${gSkin})`} />
                  {pose === 'fishing_river' && (
                    <g transform={`translate(10, 74) rotate(${-sideArmRot - sideForearmRot - bodyLean - 18})`}>
                      {/* Long Bamboo/Graphite Fishing Rod + Line + Bobber */}
                      <line x1="-18" y1="12" x2="265" y2="-130" stroke="#78350F" strokeWidth="7" strokeLinecap="round" />
                      <line x1="80" y1="-38" x2="265" y2="-130" stroke="#D97706" strokeWidth="4" strokeLinecap="round" />
                      <circle cx="14" cy="4" r="9" fill="#475569" stroke="#CBD5E1" strokeWidth="2.5" />
                      <line
                        x1="265"
                        y1="-130"
                        x2="265"
                        y2={132 + Math.sin(frame * 0.16) * 5}
                        stroke="#E0F2FE"
                        strokeWidth="2.2"
                        opacity="0.85"
                      />
                      <g transform={`translate(265, ${132 + Math.sin(frame * 0.16) * 5})`}>
                        <circle cx="0" cy="0" r="8" fill="#EF4444" stroke="#FFFFFF" strokeWidth="2.5" />
                        <path d="M -8 0 L 8 0 A 8 8 0 0 1 -8 0 Z" fill="#FFFFFF" />
                      </g>
                    </g>
                  )}
                </g>
              </>
            ) : (
              <>
                <rect x="-20" y="-12" width="40" height="102" rx="20" fill={sleeveFill} />
                <circle cx="0" cy="82" r="18.5" fill={sleeveFill} />
                <g transform={`translate(0, 82) rotate(${sideForearmRot})`}>
                  <rect x="-18" y="-8" width="36" height="72" rx="18" fill={sleeveFill} />
                  <ellipse cx="0" cy="80" rx="15" ry="17" fill={`url(#${gSkin})`} />
                  {(pose === 'phone_check' ||
                    pose === 'phone' ||
                    pose === 'phone_choice' ||
                    pose === 'read_phone_delighted_grin' ||
                    (pose === 'tap_pay_chains_shatter_deep_relief' && beatProgress < 0.44) ||
                    (pose === 'hold_phone_selfie_then_shiver_hug' && beatProgress < 0.5) ||
                    pose === 'wrapped_in_blanket_check_dead_phone') && (
                    <g transform="translate(14, 62) rotate(18)">
                      <rect x="-6" y="-26" width="14" height="44" rx="4" fill="#0F172A" />
                      <rect
                        x="-4"
                        y="-22"
                        width="10"
                        height="36"
                        rx="2"
                        fill={
                          pose === 'wrapped_in_blanket_check_dead_phone'
                            ? '#EF4444'
                            : pose === 'tap_pay_chains_shatter_deep_relief'
                            ? '#22C55E'
                            : '#38BDF8'
                        }
                      />
                    </g>
                  )}
                  {pose === 'show_ktp' && (
                    <g transform={`translate(18, 68) rotate(${-sideArmRot - sideForearmRot - bodyLean})`}>
                      <rect x="-26" y="-18" width="54" height="36" rx="5" fill="#0EA5E9" stroke="#E0F2FE" strokeWidth="2.5" />
                      <rect x="8" y="-8" width="14" height="18" rx="2" fill="#DC2626" />
                      <line x1="-20" y1="-4" x2="2" y2="-4" stroke="#FFFFFF" strokeWidth="2.5" />
                      <line x1="-20" y1="5" x2="0" y2="5" stroke="#FEF08A" strokeWidth="2.5" />
                    </g>
                  )}
                  {pose === 'hold_cup' && renderWarmCupProp(-sideArmRot - sideForearmRot - bodyLean)}
                  {pose === 'chill_sunglasses_coffee_cheers' && (
                    <g transform={`translate(14, 72) rotate(${-sideArmRot - sideForearmRot - bodyLean})`}>
                      <polygon points="-13,-22 13,-22 10,16 -10,16" fill="#D97706" stroke="#78350F" strokeWidth="2.5" />
                      <ellipse cx="0" cy="-22" rx="14" ry="4" fill="#FFFBEB" stroke="#78350F" strokeWidth="2" />
                      <line x1="3" y1="-36" x2="-2" y2="-10" stroke="#EF4444" strokeWidth="3.5" strokeLinecap="round" />
                    </g>
                  )}
                  {pose === 'cautious_retreat' && (
                    <g transform="translate(10, 74) rotate(32)">
                      <rect x="-6" y="-135" width="12" height="175" rx="5" fill="#78350F" stroke="#451A03" strokeWidth="2.5" />
                      <rect x="-6" y="-135" width="12" height="24" rx="3" fill="#94A3B8" />
                    </g>
                  )}
                  {pose === 'pet_dog' && actor.mood === 'worried' && (
                    <g transform={`translate(16, 86) rotate(${-sideArmRot - sideForearmRot - bodyLean})`}>
                      <path d="M -20 0 L -16 14 Q 0 18 16 14 L 20 0 Z" fill="#CBD5E1" stroke="#475569" strokeWidth="2.5" />
                      <circle cx="-4" cy="-2" r="5" fill="#9A3412" />
                      <circle cx="5" cy="-1" r="5" fill="#7C2D12" />
                    </g>
                  )}
                  {pose === 'fishing_river' && (
                    <g transform={`translate(10, 74) rotate(${-sideArmRot - sideForearmRot - bodyLean - 18})`}>
                      <line x1="-18" y1="12" x2="265" y2="-130" stroke="#78350F" strokeWidth="7" strokeLinecap="round" />
                      <line x1="80" y1="-38" x2="265" y2="-130" stroke="#D97706" strokeWidth="4" strokeLinecap="round" />
                      <line
                        x1="265"
                        y1="-130"
                        x2="265"
                        y2={132 + Math.sin(frame * 0.16) * 5}
                        stroke="#E0F2FE"
                        strokeWidth="2.2"
                        opacity="0.85"
                      />
                      <circle cx="265" cy={132 + Math.sin(frame * 0.16) * 5} r="8" fill="#EF4444" stroke="#FFFFFF" strokeWidth="2.5" />
                    </g>
                  )}
                  {pose === 'walk_cane' &&
                    renderWoodenCaneProp(-sideArmRot - sideForearmRot - bodyLean + walkCycle * 5)}
                  {pose === 'hold_box' && (
                    <g transform={`translate(14, 72) rotate(${-sideArmRot - sideForearmRot - bodyLean})`} filter={`url(#${gShadow})`}>
                      <rect x="-32" y="-34" width="64" height="64" rx="10" fill="#A855F7" stroke="#2B2118" strokeWidth="3.5" />
                      <rect x="-32" y="-34" width="64" height="16" rx="6" fill="#FACC15" stroke="#2B2118" strokeWidth="2.5" />
                      <g transform={`scale(${actor.facing}, 1)`}>
                        <text x="0" y="14" fill="#FFFFFF" fontSize="26" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
                          ?
                        </text>
                      </g>
                    </g>
                  )}
                  {pose === 'raise_paddle' && (
                    <g transform={`translate(4, 76) rotate(${-sideArmRot - sideForearmRot - bodyLean})`} filter={`url(#${gShadow})`}>
                      <rect x="-5" y="-56" width="10" height="58" rx="4" fill="#9A5B25" stroke="#2B2118" strokeWidth="2" />
                      <circle cx="0" cy="-84" r="30" fill="#FACC15" stroke="#2B2118" strokeWidth="4" />
                      <g transform={`scale(${actor.facing}, 1)`}>
                        <text x="0" y="-75" fill="#0F172A" fontSize="24" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
                          88
                        </text>
                      </g>
                    </g>
                  )}
                  {pose === 'push_folder' && (
                    <g transform={`translate(20, 74) rotate(${-sideArmRot - sideForearmRot - bodyLean + 6})`} filter={`url(#${gShadow})`}>
                      <rect x="-12" y="-12" width="72" height="22" rx="5" fill="#1E3A8A" stroke="#0F172A" strokeWidth="3" />
                      <rect x="-6" y="-8" width="58" height="7" rx="2" fill="#93C5FD" />
                    </g>
                  )}
                  {pose === 'offer_contract' && (
                    <g transform={`translate(18, 70) rotate(${-sideArmRot - sideForearmRot - bodyLean - 12})`} filter={`url(#${gShadow})`}>
                      <rect x="-10" y="-38" width="56" height="68" rx="5" fill="#FFFBEB" stroke="#0F172A" strokeWidth="3" />
                      <line x1="0" y1="-22" x2="36" y2="-22" stroke="#64748B" strokeWidth="3" />
                      <line x1="0" y1="-8" x2="36" y2="-8" stroke="#64748B" strokeWidth="3" />
                      <line x1="0" y1="6" x2="28" y2="6" stroke="#64748B" strokeWidth="3" />
                      <circle cx="30" cy="18" r="7" fill="#DC2626" />
                    </g>
                  )}
                  {(pose === 'freeze_spoon' || pose === 'eating') && (
                    <g transform={`translate(8, 72) rotate(${-sideArmRot - sideForearmRot - bodyLean - 16})`}>
                      <rect x="-3" y="-38" width="6" height="40" rx="3" fill="#CBD5E1" stroke="#475569" strokeWidth="1.5" />
                      <ellipse cx="0" cy="-46" rx="8" ry="12" fill="#E2E8F0" stroke="#475569" strokeWidth="2" />
                    </g>
                  )}
                </g>
              </>
            )}
          </g>
        </g>

        {/* Near-side wooden chair armrest when seated peacefully */}
        {pose === 'peaceful_chair' && (
          <g transform={`translate(-12, 24) rotate(${isPeacefulClosed ? 0 : Math.sin(frame * 0.04) * 1.1})`}>
            <rect x="-28" y="64" width="108" height="16" rx="8" fill="#92400E" stroke="#451A03" strokeWidth="3.5" />
            <rect x="54" y="76" width="16" height="68" rx="6" fill="#78350F" stroke="#451A03" strokeWidth="3" />
          </g>
        )}
      </g>
    );
  };

  // ==============================================================
  // BACK VIEW
  // ==============================================================
  const renderBackView = () => (
    <g>
      <g transform={`translate(-34, 152) rotate(${leftLegRot})`}>
        <rect x="-24" y="0" width="46" height="148" rx="18" fill={pantsFill} />
        <rect x="-26" y="136" width="50" height="20" rx="8" fill={isSurvivalGear ? '#57534E' : appearance.cuffColor} />
        <rect x="-24" y="164" width="48" height="32" rx="12" fill={bootColor} />
        <rect x="-24" y="186" width="48" height="10" rx="4" fill={bootSoleColor} />
      </g>
      <g transform={`translate(34, 152) rotate(${rightLegRot})`}>
        <rect x="-22" y="0" width="46" height="148" rx="18" fill={pantsFill} />
        <rect x="-24" y="136" width="50" height="20" rx="8" fill={isSurvivalGear ? '#57534E' : appearance.cuffColor} />
        <rect x="-22" y="164" width="48" height="32" rx="12" fill={bootColor} />
        <rect x="-22" y="186" width="48" height="10" rx="4" fill={bootSoleColor} />
      </g>
      <path d="M -58 142 L 58 142 L 54 185 L 6 185 L 0 174 L -6 185 L -54 185 Z" fill={pantsFill} />

      <g transform={`translate(0, 140) rotate(${bodyLean}) translate(0, -140)`}>
        <g transform={`translate(-64, 18) rotate(${leftArmRot})`}>
          <rect x="-21" y="-14" width="42" height={isShortSleeve ? 58 : 104} rx="21" fill={torsoFill} />
          {isShortSleeve ? (
            <>
              <rect x="-16" y="40" width="32" height="52" rx="16" fill={`url(#${gSkin})`} />
              <g transform={`translate(0, 82) rotate(${leftForearmRot})`}>
                <rect x="-15" y="-6" width="30" height="72" rx="15" fill={`url(#${gSkin})`} />
                <ellipse cx="0" cy="82" rx="16" ry="18" fill={`url(#${gSkin})`} />
              </g>
            </>
          ) : (
            <>
              <circle cx="0" cy="82" r="19.5" fill={torsoFill} />
              <g transform={`translate(0, 82) rotate(${leftForearmRot})`}>
                <rect x="-19" y="-8" width="38" height="72" rx="19" fill={torsoFill} />
                <ellipse cx="0" cy="82" rx="16" ry="18" fill={`url(#${gSkin})`} />
              </g>
            </>
          )}
        </g>
        <g transform={`translate(64, 18) rotate(${rightArmRot})`}>
          <rect x="-21" y="-14" width="42" height={isShortSleeve ? 58 : 104} rx="21" fill={torsoFill} />
          {isShortSleeve ? (
            <>
              <rect x="-16" y="40" width="32" height="52" rx="16" fill={`url(#${gSkin})`} />
              <g transform={`translate(0, 82) rotate(${rightForearmRot})`}>
                <rect x="-15" y="-6" width="30" height="72" rx="15" fill={`url(#${gSkin})`} />
                <ellipse cx="0" cy="82" rx="16" ry="18" fill={`url(#${gSkin})`} />
              </g>
            </>
          ) : (
            <>
              <circle cx="0" cy="82" r="19.5" fill={torsoFill} />
              <g transform={`translate(0, 82) rotate(${rightForearmRot})`}>
                <rect x="-19" y="-8" width="38" height="72" rx="19" fill={torsoFill} />
                <ellipse cx="0" cy="82" rx="16" ry="18" fill={`url(#${gSkin})`} />
              </g>
            </>
          )}
        </g>

        <path
          d="M -68 12 Q -74 -14 -36 -20 L 36 -20 Q 74 -14 68 12 L 66 138 Q 66 154 48 154 L -48 154 Q -66 154 -66 138 Z"
          fill={torsoFill}
          stroke={rimColor}
          strokeWidth="2.5"
          strokeOpacity="0.45"
        />
        <rect x="-64" y="134" width="128" height="20" rx="8" fill={cuffShadowColor} opacity="0.35" />

        {(outfit === 'casual_hoodie' || outfit === 'raka_gamer') && (
          <path
            d="M -52 -24 Q 0 -36 52 -24 L 40 38 Q 0 68 -40 38 Z"
            fill={outfit === 'raka_gamer' ? '#6B7280' : appearance.hoodieLight}
            stroke="rgba(0,0,0,0.16)"
            strokeWidth="3"
            filter={`url(#${gShadow})`}
          />
        )}

        <g transform={`translate(0, ${-88 + elderFactor * 6}) rotate(${headTilt})`}>
          <ellipse cx="-58" cy="6" rx="13" ry="16" fill={resolvedSkinShadow} />
          <ellipse cx="58" cy="6" rx="13" ry="16" fill={resolvedSkinShadow} />
          <rect x="-22" y="32" width="44" height="36" rx="14" fill={resolvedSkinShadow} />
          <path
            d={
              resolvedHairStyle === 'woman_long'
                ? 'M -64 -10 C -74 -64 -42 -96 0 -94 C 42 -96 74 -64 64 -10 L 62 128 Q 0 140 -62 128 Z'
                : resolvedHairStyle === 'woman_bob'
                ? 'M -64 -10 C -72 -64 -42 -96 0 -94 C 42 -96 72 -64 64 -10 L 58 68 Q 0 80 -58 68 Z'
                : isYear2_5 || hairLong > 0.4
                ? 'M -64 -10 C -72 -64 -42 -96 0 -94 C 42 -96 72 -64 64 -10 C 58 40 38 62 0 64 C -38 62 -58 40 -64 -10 Z'
                : 'M -62 -10 C -68 -62 -42 -94 0 -92 C 42 -94 68 -62 62 -10 C 56 34 34 52 0 54 C -34 52 -56 34 -62 -10 Z'
            }
            fill={`url(#${gHair})`}
            stroke={rimColor}
            strokeWidth="3"
            strokeOpacity="0.55"
          />
          {resolvedHairStyle === 'woman_braid' && (
            <g transform="translate(0, 44)">
              <ellipse cx="0" cy="14" rx="13" ry="15" fill={`url(#${gHair})`} />
              <ellipse cx="0" cy="36" rx="11" ry="13" fill={`url(#${gHair})`} />
              <ellipse cx="0" cy="56" rx="9" ry="11" fill={`url(#${gHair})`} />
              <rect x="-7" y="64" width="14" height="6" rx="3" fill="#EF4444" />
            </g>
          )}
          {hairLong > 0.65 && (
            <g opacity={Math.min(1, (hairLong - 0.6) * 2.5)}>
              <path d="M -16 42 Q 0 92 16 42 Z" fill={`url(#${gHair})`} />
              <ellipse cx="0" cy="40" rx="14" ry="7" fill="#0F172A" />
            </g>
          )}
          <path d="M -32 -64 Q 0 -80 32 -64" stroke={resolvedHairHighlight} strokeWidth="5" fill="none" strokeLinecap="round" opacity="0.5" />
          <path d="M -24 -28 Q 0 -42 24 -28" stroke={resolvedHairHighlight} strokeWidth="4" fill="none" strokeLinecap="round" opacity="0.35" />
        </g>
      </g>
    </g>
  );

  return (
    <g transform={`translate(${totalX}, ${totalY}) scale(${scale * actor.facing}, ${scale})`}>
      <defs>
        <radialGradient id={gSkin} cx="35%" cy="30%" r="72%">
          <stop offset="0%" stopColor={resolvedSkinLight} />
          <stop offset="62%" stopColor={resolvedSkinMid} />
          <stop offset="100%" stopColor={resolvedSkinShadow} />
        </radialGradient>

        <linearGradient id={gHoodie} x1="15%" y1="0%" x2="88%" y2="100%">
          <stop offset="0%" stopColor={appearance.hoodieLight} />
          <stop offset="55%" stopColor={appearance.hoodieMid} />
          <stop offset="100%" stopColor={appearance.hoodieShadow} />
        </linearGradient>

        <linearGradient id={gHoodiePocket} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={appearance.hoodieMid} />
          <stop offset="100%" stopColor={appearance.hoodieShadow} />
        </linearGradient>

        <linearGradient id={gSleep} x1="15%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stopColor="#60A5FA" />
          <stop offset="55%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#1D4ED8" />
        </linearGradient>

        <linearGradient id={gCasualTee} x1="15%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stopColor="#2DD4BF" />
          <stop offset="55%" stopColor="#0D9488" />
          <stop offset="100%" stopColor="#0F766E" />
        </linearGradient>

        <linearGradient id={gSmartShirt} x1="15%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="55%" stopColor="#F1F5F9" />
          <stop offset="100%" stopColor="#CBD5E1" />
        </linearGradient>

        <linearGradient id={gBusinessSuit} x1="15%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stopColor="#334155" />
          <stop offset="55%" stopColor={suitBaseColor} />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>

        <linearGradient id={gTee} x1="15%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stopColor="#65A30D" />
          <stop offset="55%" stopColor="#4D7C0F" />
          <stop offset="100%" stopColor="#365314" />
        </linearGradient>

        <linearGradient id={gJacket} x1="15%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stopColor="#926843" />
          <stop offset="55%" stopColor="#714E30" />
          <stop offset="100%" stopColor="#4D331E" />
        </linearGradient>

        <linearGradient id={gVest} x1="15%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stopColor="#849068" />
          <stop offset="55%" stopColor="#5F6B48" />
          <stop offset="100%" stopColor="#3E472D" />
        </linearGradient>

        <linearGradient id={gCardigan} x1="15%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stopColor="#8A827B" />
          <stop offset="55%" stopColor="#68615B" />
          <stop offset="100%" stopColor="#44403C" />
        </linearGradient>

        <linearGradient id={gPants} x1="20%" y1="0%" x2="90%" y2="100%">
          <stop offset="0%" stopColor={appearance.pantsLight} />
          <stop offset="55%" stopColor={appearance.pantsMid} />
          <stop offset="100%" stopColor={appearance.pantsShadow} />
        </linearGradient>

        <radialGradient id={gHair} cx="35%" cy="22%" r="75%">
          <stop offset="0%" stopColor={resolvedHairHighlight} />
          <stop offset="45%" stopColor={resolvedHairBase} />
          <stop offset="100%" stopColor={resolvedHairDeep} />
        </radialGradient>

        <radialGradient id={gEye} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#6D442B" />
          <stop offset="70%" stopColor={appearance.eyeColor} />
          <stop offset="100%" stopColor="#1A0D07" />
        </radialGradient>

        <filter id={gShadow} x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="8" stdDeviation="6" floodColor="#000000" floodOpacity="0.28" />
        </filter>
      </defs>

      {!hideGroundShadow &&
        !isBedWake &&
        pose !== 'relax_luxury' &&
        pose !== 'write_journal' &&
        pose !== 'peaceful_chair' &&
        pose !== 'seal_steel_box' && (
          <ellipse
            cx="0"
            cy={pose === 'ride_bike' ? 330 : 352 - crouchOffsetY - walkBob * 0.5}
            rx={
              pose === 'ride_bike'
                ? 132
                : isJumpAirborne
                ? Math.max(36, 78 - Math.abs(squatJumpY) * 0.16)
                : 78 - Math.abs(walkBob) * 0.8
            }
            ry="18"
            fill={isJumpAirborne ? 'rgba(0,0,0,0.20)' : 'rgba(0,0,0,0.34)'}
          />
        )}

      {actor.view === 'front' && renderFrontView()}
      {actor.view === 'side' && renderSideView()}
      {actor.view === 'back' && renderBackView()}
    </g>
  );
};
