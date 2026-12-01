import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { DogPose, DogState } from '../types';

interface Dog3DProps {
  dog: DogState;
  prevPose?: DogPose;
  poseBlend?: number;
  talkFrame?: number;
  beatProgress?: number;
  rimColor?: string;
  uid?: string;
}

interface DogKinematics {
  bodyRot: number;
  headRot: number;
  headY: number;
  headX: number;
  earRot: number;
  tailRot: number;
  tailWagAmp: number;
  tailWagSpeed: number;
  frontNearRot: number;
  frontFarRot: number;
  backNearRot: number;
  backFarRot: number;
  sitAmount: number;
  crouchY: number;
  shiverAmp: number;
  mouthOpen: number;
  tongueOut: number;
  showBowl: boolean;
  showBarkWaves: boolean;
}

const computeDogKinematics = (
  pose: DogPose,
  frame: number,
  earOverride?: 'down' | 'up' | 'alert',
  moodOverride?: 'scared' | 'happy' | 'alert' | 'neutral',
  customWagSpeed?: number
): DogKinematics => {
  const trot = Math.sin(frame * 0.36);
  const barkPulse = Math.max(0, Math.sin(frame * 0.56));

  let earRot = -12;
  let bodyRot = 0;
  let headRot = 0;
  let headX = 56;
  let headY = -28;
  let tailRot = -25;
  let tailWagAmp = 14;
  let tailWagSpeed = customWagSpeed ?? 0.36;
  let frontNearRot = 0;
  let frontFarRot = 0;
  let backNearRot = 0;
  let backFarRot = 0;
  let sitAmount = 0;
  let crouchY = 0;
  let shiverAmp = 0;
  let mouthOpen = 0;
  let tongueOut = 0;
  let showBowl = false;
  let showBarkWaves = false;

  if (pose === 'shiver_puppy') {
    crouchY = 22;
    bodyRot = 4;
    headRot = -10 + Math.sin(frame * 0.12) * 2;
    headX = 50;
    headY = -12;
    earRot = 48; // Ears dropped low in fear & cold
    tailRot = 52; // Tail tucked down nervously
    tailWagAmp = 4;
    tailWagSpeed = customWagSpeed ?? 0.85;
    frontNearRot = -8;
    frontFarRot = 8;
    backNearRot = 18;
    backFarRot = 10;
    shiverAmp = 2.6;
  } else if (pose === 'eat_bowl') {
    crouchY = 6;
    bodyRot = 14;
    headRot = 46 + Math.sin(frame * 0.48) * 7.5;
    headX = 64;
    headY = 18 + Math.sin(frame * 0.48) * 3.5;
    earRot = -6;
    tailRot = -34;
    tailWagAmp = 22;
    tailWagSpeed = customWagSpeed ?? 0.52;
    frontNearRot = -6;
    frontFarRot = 8;
    mouthOpen = 0.25 + 0.35 * Math.abs(Math.sin(frame * 0.48));
    showBowl = true;
  } else if (pose === 'sit_happy') {
    sitAmount = 1;
    bodyRot = -24;
    headRot = -5 + Math.sin(frame * 0.14) * 4.5;
    headX = 36;
    headY = -56;
    earRot = -26; // Perked up cheerfully!
    tailRot = -18;
    tailWagAmp = 32;
    tailWagSpeed = customWagSpeed ?? 0.68;
    frontNearRot = 14;
    frontFarRot = 18;
    mouthOpen = 0.45;
    tongueOut = 1;
  } else if (pose === 'walk_beside') {
    bodyRot = Math.sin(frame * 0.72) * 2.2;
    headRot = Math.sin(frame * 0.36) * 3.5;
    headX = 58;
    headY = -30 + Math.sin(frame * 0.72) * 2.5;
    earRot = -20 + Math.sin(frame * 0.72) * 5;
    tailRot = -36;
    tailWagAmp = 24;
    tailWagSpeed = customWagSpeed ?? 0.48;
    frontNearRot = trot * 26;
    frontFarRot = -trot * 26;
    backNearRot = -trot * 24;
    backFarRot = trot * 24;
    mouthOpen = 0.35;
    tongueOut = 0.85;
  } else if (pose === 'bark_alert') {
    bodyRot = -6;
    headRot = -16 - barkPulse * 8;
    headX = 58;
    headY = -34;
    earRot = -34 - barkPulse * 6; // High alert perked ears
    tailRot = -48;
    tailWagAmp = 10;
    tailWagSpeed = customWagSpeed ?? 0.4;
    frontNearRot = -14;
    frontFarRot = 10;
    backNearRot = 12;
    backFarRot = -8;
    shiverAmp = 0.8;
    mouthOpen = 0.15 + barkPulse * 0.85;
    showBarkWaves = barkPulse > 0.42;
  } else if (pose === 'rest_knee') {
    sitAmount = 1;
    bodyRot = -16;
    headRot = 10 + Math.sin(frame * 0.06) * 1.5;
    headX = 54;
    headY = -44;
    earRot = 28; // Softly lowered comforting ears
    tailRot = 18;
    tailWagAmp = 6;
    tailWagSpeed = customWagSpeed ?? 0.14;
    frontNearRot = 8;
    frontFarRot = 12;
    mouthOpen = 0;
    tongueOut = 0;
  }

  if (earOverride === 'down') earRot = 46;
  if (earOverride === 'up') earRot = -26;
  if (earOverride === 'alert') earRot = -36;
  if (moodOverride === 'scared' && !earOverride) earRot = 44;

  return {
    bodyRot,
    headRot,
    headY,
    headX,
    earRot,
    tailRot,
    tailWagAmp,
    tailWagSpeed,
    frontNearRot,
    frontFarRot,
    backNearRot,
    backFarRot,
    sitAmount,
    crouchY,
    shiverAmp,
    mouthOpen,
    tongueOut,
    showBowl,
    showBarkWaves,
  };
};

/**
 * 3D-Wannabe Pixar-Inspired Rig for Kopi (Adit's loyal local Indonesian dog)
 * - Warm coffee-brown fur with creamy white chest/muzzle/paw-tip markings
 * - Expressive ears (drop down when scared/shivering, perk up when happy/alert)
 * - Frame-synchronized tail wagging, natural eye blinking, and 5 distinct poses
 */
export const Dog3D: React.FC<Dog3DProps> = ({
  dog,
  prevPose,
  poseBlend = 1,
  talkFrame = 0,
  beatProgress = 0,
  rimColor = '#FFFFFF',
  uid = 'kopi',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const facing = dog.facing ?? 1;
  const stage = dog.stage ?? 'puppy';
  const headScale = stage === 'puppy' ? 1.12 : 0.96;

  // Entrance motion
  let entranceX = 0;
  let entranceY = 0;
  let entranceScale = 1;
  if (dog.entrance && dog.entrance !== 'none') {
    const prog = spring({
      frame: Math.max(0, talkFrame),
      fps,
      config: { damping: 15, stiffness: 125, mass: 0.85 },
    });
    if (dog.entrance === 'slide_left') entranceX = (1 - prog) * -220;
    if (dog.entrance === 'slide_right') entranceX = (1 - prog) * 220;
    if (dog.entrance === 'pop_up') {
      entranceY = (1 - prog) * 90;
      entranceScale = 0.82 + 0.18 * prog;
    }
  }

  // Smooth positional walk inside beat
  const moveEase = interpolate(beatProgress, [0.04, 0.9], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const smoothMove = moveEase * moveEase * (3 - 2 * moveEase);
  const baseX = dog.moveToX !== undefined ? interpolate(smoothMove, [0, 1], [dog.x, dog.moveToX]) : dog.x;
  const baseY = dog.moveToY !== undefined ? interpolate(smoothMove, [0, 1], [dog.y, dog.moveToY]) : dog.y;

  const targetKin = computeDogKinematics(
    dog.pose,
    frame,
    dog.earState,
    dog.mood,
    dog.tailWagSpeed
  );
  const prevKin =
    prevPose && poseBlend < 1
      ? computeDogKinematics(prevPose, frame, dog.earState, dog.mood, dog.tailWagSpeed)
      : targetKin;

  const lerp = (a: number, b: number) => interpolate(poseBlend, [0, 1], [a, b]);

  const bodyRot = lerp(prevKin.bodyRot, targetKin.bodyRot);
  const headRot = lerp(prevKin.headRot, targetKin.headRot);
  const headX = lerp(prevKin.headX, targetKin.headX);
  const headY = lerp(prevKin.headY, targetKin.headY);
  const earRot = lerp(prevKin.earRot, targetKin.earRot);
  const tailRot = lerp(prevKin.tailRot, targetKin.tailRot);
  const tailWagAmp = lerp(prevKin.tailWagAmp, targetKin.tailWagAmp);
  const tailWagSpeed = lerp(prevKin.tailWagSpeed, targetKin.tailWagSpeed);
  const frontNearRot = lerp(prevKin.frontNearRot, targetKin.frontNearRot);
  const frontFarRot = lerp(prevKin.frontFarRot, targetKin.frontFarRot);
  const backNearRot = lerp(prevKin.backNearRot, targetKin.backNearRot);
  const backFarRot = lerp(prevKin.backFarRot, targetKin.backFarRot);
  const sitAmount = lerp(prevKin.sitAmount, targetKin.sitAmount);
  const crouchY = lerp(prevKin.crouchY, targetKin.crouchY);
  const shiverAmp = lerp(prevKin.shiverAmp, targetKin.shiverAmp);
  const mouthOpen = lerp(prevKin.mouthOpen, targetKin.mouthOpen);
  const tongueOut = lerp(prevKin.tongueOut, targetKin.tongueOut);

  const trotBounce =
    dog.pose === 'walk_beside' ? -Math.abs(Math.sin(frame * 0.36)) * 9 : 0;
  const breathe = Math.sin(frame * 0.1) * 1.4;
  const shiverX = shiverAmp > 0 ? Math.sin(frame * 1.45) * shiverAmp : 0;
  const shiverY = shiverAmp > 0 ? Math.cos(frame * 1.75) * shiverAmp * 0.6 : 0;

  const tailWag = Math.sin(frame * tailWagSpeed) * tailWagAmp;

  // Natural blinking
  const blinkCycle = frame % 98;
  const isBlinking =
    (blinkCycle >= 91 && blinkCycle <= 95) ||
    (blinkCycle >= 85 && blinkCycle <= 87 && frame % 294 > 190);
  const eyeScaleY = isBlinking ? 0.08 : dog.mood === 'scared' ? 1.15 : 1.0;

  const totalX = baseX + entranceX + shiverX;
  const totalY = baseY + entranceY + crouchY + trotBounce + breathe + shiverY;
  const scale = (dog.scale ?? 0.88) * entranceScale;

  // Unique SVG gradient IDs
  const gFur = `${uid}_fur`;
  const gFurDark = `${uid}_furDark`;
  const gWhite = `${uid}_white`;
  const gShadow = `${uid}_shadow`;

  const showBowl = targetKin.showBowl || (prevPose === 'eat_bowl' && poseBlend < 0.5);
  const isScared = dog.pose === 'shiver_puppy' || dog.mood === 'scared';
  const isHappy = dog.pose === 'sit_happy' || dog.pose === 'walk_beside' || dog.mood === 'happy';

  return (
    <g transform={`translate(${totalX}, ${totalY}) scale(${scale * facing}, ${scale})`}>
      <defs>
        <radialGradient id={gFur} cx="35%" cy="28%" r="76%">
          <stop offset="0%" stopColor="#E08E50" />
          <stop offset="56%" stopColor="#A85424" />
          <stop offset="100%" stopColor="#6B3113" />
        </radialGradient>
        <linearGradient id={gFurDark} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#8E421B" />
          <stop offset="100%" stopColor="#4E210B" />
        </linearGradient>
        <radialGradient id={gWhite} cx="40%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#FFFDF7" />
          <stop offset="68%" stopColor="#F5E9D3" />
          <stop offset="100%" stopColor="#D6C2A3" />
        </radialGradient>
        <filter id={gShadow} x="-25%" y="-25%" width="150%" height="150%">
          <feDropShadow dx="0" dy="7" stdDeviation="5" floodColor="#000000" floodOpacity="0.3" />
        </filter>
      </defs>

      {/* Ground Contact Shadow */}
      <ellipse
        cx={sitAmount * -8}
        cy={94 - crouchY - trotBounce * 0.5}
        rx={74 - Math.abs(trotBounce) * 1.2}
        ry="15"
        fill="rgba(0,0,0,0.34)"
      />

      {/* Pet Food Bowl (in front of Kopi during eat_bowl) */}
      {showBowl && (
        <g transform="translate(88, 72)">
          <ellipse cx="0" cy="18" rx="34" ry="8" fill="rgba(0,0,0,0.28)" />
          <path d="M -30 0 L -24 18 Q 0 24 24 18 L 30 0 Z" fill="#DC2626" stroke="#7F1D1D" strokeWidth="2.5" />
          <ellipse cx="0" cy="0" rx="30" ry="9" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="2.5" />
          {/* Tasty meat chunks / kibble */}
          <circle cx="-10" cy="-1" r="6" fill="#7C2D12" />
          <circle cx="3" cy="1" r="6.5" fill="#9A3412" />
          <circle cx="13" cy="-2" r="5.5" fill="#B45309" />
          <circle cx="-2" cy="-4" r="5" fill="#78350F" />
        </g>
      )}

      {/* BODY ASSEMBLY */}
      <g transform={`translate(0, ${sitAmount * 14}) rotate(${bodyRot})`}>
        {/* FAR BACK LEG */}
        <g
          transform={`translate(-44, 18) rotate(${
            sitAmount > 0.5 ? 58 * sitAmount : backFarRot
          })`}
        >
          <rect x="-12" y="-4" width="24" height="58" rx="12" fill={`url(#${gFurDark})`} />
          <ellipse cx="4" cy="54" rx="13" ry="8" fill={`url(#${gWhite})`} />
        </g>

        {/* FAR FRONT LEG */}
        <g transform={`translate(34, 22) rotate(${frontFarRot})`}>
          <rect x="-10" y="-4" width="20" height="58" rx="10" fill={`url(#${gFurDark})`} />
          <ellipse cx="4" cy="54" rx="12" ry="8" fill={`url(#${gWhite})`} />
        </g>

        {/* WAGGLING TAIL (Synchronized with frame!) */}
        <g transform={`translate(-56, -8) rotate(${tailRot + tailWag})`}>
          <path
            d="M 0 0 Q -26 -24 -42 -12 Q -30 4 -4 10 Z"
            fill={`url(#${gFur})`}
            stroke={rimColor}
            strokeWidth="1.5"
            strokeOpacity="0.35"
          />
          {/* Cute creamy white tail tip */}
          <path d="M -28 -18 Q -42 -18 -42 -12 Q -34 -3 -24 -8 Z" fill={`url(#${gWhite})`} />
        </g>

        {/* TORSO */}
        <path
          d="M -62 -6 C -64 -34 38 -36 56 -10 C 66 8 56 34 32 36 L -34 36 C -58 36 -64 16 -62 -6 Z"
          fill={`url(#${gFur})`}
          filter={`url(#${gShadow})`}
        />
        {/* Rim lighting highlight on back */}
        <path
          d="M -52 -16 Q 0 -30 46 -14"
          stroke={rimColor}
          strokeWidth="3"
          fill="none"
          opacity="0.45"
          strokeLinecap="round"
        />

        {/* Creamy White Belly & Fluffy Chest Blaze */}
        <path
          d="M 18 35 Q 42 35 55 12 Q 60 -6 46 -14 Q 36 8 18 20 Z"
          fill={`url(#${gWhite})`}
        />
        <path
          d="M -28 28 Q 4 38 36 30 Q 12 38 -28 32 Z"
          fill={`url(#${gWhite})`}
          opacity="0.9"
        />

        {/* Optional Survival Collar (in Scene 10 & 11 after adoption!) */}
        {dog.hasCollar && (
          <g transform="translate(40, -10) rotate(24)">
            <rect x="-12" y="-18" width="24" height="44" rx="7" fill="#DC2626" stroke="#7F1D1D" strokeWidth="2.5" />
            <circle cx="10" cy="14" r="6" fill="#FACC15" stroke="#B45309" strokeWidth="2" />
          </g>
        )}

        {/* NEAR BACK LEG (Crouches neatly when sitting!) */}
        <g
          transform={`translate(-38, 16) rotate(${
            sitAmount > 0.5 ? 68 * sitAmount : backNearRot
          })`}
        >
          <ellipse cx="-2" cy="8" rx="18" ry="20" fill={`url(#${gFur})`} />
          <rect x="-11" y="14" width="22" height="44" rx="11" fill={`url(#${gFur})`} />
          <ellipse cx="4" cy="57" rx="13" ry="8" fill={`url(#${gWhite})`} />
        </g>

        {/* NEAR FRONT LEG */}
        <g transform={`translate(28, 22) rotate(${frontNearRot})`}>
          <rect x="-11" y="-4" width="22" height="58" rx="11" fill={`url(#${gFur})`} />
          <ellipse cx="4" cy="55" rx="13" ry="8.5" fill={`url(#${gWhite})`} />
        </g>

        {/* HEAD GROUP */}
        <g transform={`translate(${headX}, ${headY}) rotate(${headRot}) scale(${headScale})`}>
          {/* Far Ear (behind head) */}
          <g transform={`translate(4, -30) rotate(${earRot * 0.85 - 6})`}>
            <path
              d="M -8 4 C -16 -24 6 -36 16 -14 C 20 -2 12 10 2 10 Z"
              fill={`url(#${gFurDark})`}
            />
          </g>

          {/* Main Rounded Pixar Head */}
          <path
            d="M -34 -4 C -36 -38 22 -42 32 -12 C 38 8 24 30 -2 30 C -26 30 -34 16 -34 -4 Z"
            fill={`url(#${gFur})`}
            filter={`url(#${gShadow})`}
          />

          {/* White Forehead Blaze */}
          <path
            d="M 14 -24 Q 24 -12 22 4 Q 14 0 12 -14 Z"
            fill={`url(#${gWhite})`}
            opacity="0.92"
          />

          {/* Muzzle / Snout (Creamy White Patch!) */}
          <g transform="translate(26, 8)">
            <ellipse cx="6" cy="-2" rx="18" ry="14" fill={`url(#${gWhite})`} />
            {/* Lower Jaw + Barking/Panting Mouth */}
            {mouthOpen > 0.12 ? (
              <g>
                <path
                  d={`M -4 4 Q 8 ${4 + mouthOpen * 13} 18 4 Z`}
                  fill="#4A1A1A"
                />
                {tongueOut > 0.2 && (
                  <path
                    d={`M 3 ${6 + mouthOpen * 4} Q 10 ${16 + mouthOpen * 9} 16 ${8 + mouthOpen * 4} Q 10 ${5 + mouthOpen * 3} 3 ${6 + mouthOpen * 4} Z`}
                    fill="#FB7185"
                  />
                )}
              </g>
            ) : (
              <path
                d={isScared ? 'M -2 6 Q 8 2 16 6' : 'M -2 4 Q 8 11 16 4'}
                stroke="#4A2511"
                strokeWidth="2.8"
                fill="none"
                strokeLinecap="round"
              />
            )}
            {/* Glossy Wet Dark Nose */}
            <ellipse cx="19" cy="-8" rx="7" ry="5.5" fill="#1A0F0A" />
            <ellipse cx="17" cy="-10" rx="2.5" ry="1.4" fill="#FFFFFF" opacity="0.85" />
          </g>

          {/* Expressive Pixar Eye + Blinking */}
          <g transform={`translate(10, -8) scale(1, ${eyeScaleY})`}>
            {dog.pose === 'rest_knee' ? (
              <path
                d="M -9 -1 Q 0 7 9 -1"
                stroke="#2C1608"
                strokeWidth="3.8"
                fill="none"
                strokeLinecap="round"
              />
            ) : isHappy && dog.pose === 'sit_happy' ? (
              <path
                d="M -9 2 Q 0 -8 9 2"
                stroke="#2C1608"
                strokeWidth="4"
                fill="none"
                strokeLinecap="round"
              />
            ) : (
              <>
                <ellipse cx="0" cy="0" rx="9.5" ry="11.5" fill="#FDFDFD" />
                <circle cx="2.5" cy="0" r="6.8" fill="#4A2511" />
                <circle cx="2.8" cy="0" r="3.8" fill="#0B0705" />
                <circle cx="0.2" cy="-3.2" r="2.8" fill="#FFFFFF" opacity="0.96" />
                <circle cx="4.8" cy="2.6" r="1.3" fill="#FFFFFF" opacity="0.75" />
                {/* Cute glistening extra tear sparkle when shivering puppy */}
                {isScared && <circle cx="-2" cy="3.5" r="2.2" fill="#E0F2FE" opacity="0.85" />}
              </>
            )}
          </g>

          {/* Expressive Eyebrow */}
          <path
            d={
              isScared
                ? 'M -2 -20 Q 8 -26 17 -19'
                : dog.pose === 'bark_alert'
                ? 'M -2 -18 Q 8 -20 18 -24'
                : 'M -2 -22 Q 8 -27 18 -21'
            }
            stroke="#4E210B"
            strokeWidth="4.2"
            fill="none"
            strokeLinecap="round"
          />

          {/* Warm Blush */}
          <ellipse cx="-2" cy="8" rx="8" ry="4.5" fill="#F472B6" opacity="0.26" />

          {/* Near Ear (Floppy when scared, perked when happy/alert!) */}
          <g transform={`translate(-14, -22) rotate(${earRot})`}>
            <path
              d="M -10 -2 C -22 14 -14 34 0 28 C 12 22 14 4 4 -8 Z"
              fill={`url(#${gFurDark})`}
              stroke="#4E210B"
              strokeWidth="1.5"
            />
            <path
              d="M -6 4 C -12 14 -8 24 0 20 C 6 16 6 6 2 0 Z"
              fill="#F4A6A6"
              opacity="0.55"
            />
          </g>

          {/* Bark Alert Sound Wave Arcs */}
          {targetKin.showBarkWaves && (
            <g transform="translate(52, -4)" stroke="#FACC15" strokeWidth="3.5" fill="none" strokeLinecap="round">
              <path d="M 0 -10 Q 10 0 0 10" opacity="0.9" />
              <path d="M 10 -18 Q 24 0 10 18" opacity="0.65" />
            </g>
          )}
        </g>
      </g>

      {/* Shiver / Cold Tremble Lines when Shivering Puppy */}
      {shiverAmp > 1.5 && (
        <g stroke="#BAE6FD" strokeWidth="2.8" fill="none" opacity="0.68" strokeLinecap="round">
          <path d="M -78 -14 Q -84 -4 -78 6" />
          <path d="M 74 -34 Q 82 -24 76 -14" />
        </g>
      )}
    </g>
  );
};
