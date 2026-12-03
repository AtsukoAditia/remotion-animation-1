import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  interpolate,
  Sequence,
  Series,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { TransitionSeries, linearTiming } from '@remotion/transitions';
import { fade } from '@remotion/transitions/fade';
import { slide } from '@remotion/transitions/slide';
import { wipe } from '@remotion/transitions/wipe';
import timelineRaw from './generated/timeline.json';
import charactersRaw from '../story/characters.json';
import {
  ActorState,
  CharacterAppearance,
  DogState,
  SceneItem,
  ShotSpec,
  TimelineData,
} from './types';
import { Background3D } from './components/Background3D';
import { Character3D } from './components/Character3D';
import {
  AditReusableRig,
  CharacterArtStyle,
  GlobalCharacterId,
} from './components/characters/AditReusableRig';
import { Dog3D } from './components/Dog3D';
import { ParticleSystem } from './components/ParticleSystem';
import { LightingOverlay } from './components/LightingOverlay';
import { HudStatus } from './components/HudStatus';
import { InfographicOverlay } from './components/InfographicOverlay';
import { OpticalFocusEffect } from './components/OpticalFocusEffect';
import { KineticSubtitle } from './components/KineticSubtitle';
import { TimelapseCounter } from './components/TimelapseCounter';

const defaultTimeline = timelineRaw as unknown as TimelineData;
const characters = charactersRaw as unknown as Record<string, CharacterAppearance>;

export type StudioOptions = {
  characterPreset: 'mc_adit' | 'npc_dodi' | 'mc_elder';
  artStyle?: CharacterArtStyle;
  showHud: boolean;
  showSubtitles: boolean;
  enableLighting: boolean;
};

export type ChapterVideoProps = StudioOptions & {
  timeline?: TimelineData;
};

export type FullSeriesProps = StudioOptions & {
  timelines?: TimelineData[];
};

const getShotFinalValues = (shot: ShotSpec) => {
  if (shot.midShot) {
    return {
      zoom: shot.midShot.zoomTo,
      panX: shot.midShot.panXTo,
      panY: shot.midShot.panYTo ?? shot.panYTo ?? 0,
      tiltDeg: shot.midShot.tiltDeg ?? shot.tiltDeg ?? 0,
      dofBlurBg: shot.midShot.dofBlurBg ?? shot.dofBlurBg ?? 0,
    };
  }
  return {
    zoom: shot.zoomTo,
    panX: shot.panXTo,
    panY: shot.panYTo ?? 0,
    tiltDeg: shot.tiltDeg ?? 0,
    dofBlurBg: shot.dofBlurBg ?? 0,
  };
};

const SingleScene: React.FC<{
  scene: SceneItem;
  options: StudioOptions;
  transitionFrames: number;
  uidPrefix?: string;
  hudMode?: 'survival' | 'timestop' | 'inflation';
}> = ({ scene, options, transitionFrames, uidPrefix = '', hudMode = 'survival' }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Determine which dialogue beat is currently active (or nearest previous beat)
  let beatIdx = scene.dialogues.findIndex(
    (d) => frame >= d.startFrame && frame < d.startFrame + d.durationInFrames
  );
  const isBeatActive = beatIdx !== -1;
  if (beatIdx === -1) {
    beatIdx = 0;
    for (let i = 0; i < scene.dialogues.length; i++) {
      if (frame >= scene.dialogues[i].startFrame) beatIdx = i;
    }
  }

  const activeBeat = scene.dialogues[beatIdx];
  const prevBeat = beatIdx > 0 ? scene.dialogues[beatIdx - 1] : activeBeat;
  const beatLocalFrame = Math.max(0, frame - activeBeat.startFrame);
  const beatLocalSec = (frame - activeBeat.startFrame) / fps;
  const beatProgress = Math.min(1, beatLocalFrame / Math.max(1, activeBeat.durationInFrames));

  // Mouth ONLY opens while an active spoken word / subtitle token is occurring!
  const isTalking =
    isBeatActive &&
    activeBeat.words.some(
      (w) => beatLocalSec >= w.startSec - 0.02 && beatLocalSec <= w.endSec + 0.025
    );

  // Smooth spring blend between Shot 1 -> Shot 2
  const cutBlend =
    beatIdx === 0
      ? 1
      : spring({
          frame: beatLocalFrame,
          fps,
          config: { damping: 16, stiffness: 110 },
        });

  const prevFinal = getShotFinalValues(prevBeat.shot);

  // Support optional 2-stage midShot inside a single dialogue beat
  const midShot = activeBeat.shot.midShot;
  let targetZoom: number;
  let targetPanX: number;
  let targetPanY: number;
  let targetTilt = activeBeat.shot.tiltDeg ?? 0;
  let targetDof = activeBeat.shot.dofBlurBg ?? 0;
  let activeShakePow = activeBeat.shot.shakeIntensity ?? 0;
  let activeShakeFrame = beatLocalFrame;

  if (midShot) {
    const split = midShot.atProgress;
    if (beatProgress < split) {
      const p1 = beatProgress / Math.max(0.01, split);
      targetZoom = interpolate(p1, [0, 1], [activeBeat.shot.zoomFrom, activeBeat.shot.zoomTo], {
        easing: Easing.inOut(Easing.ease),
      });
      targetPanX = interpolate(p1, [0, 1], [activeBeat.shot.panXFrom, activeBeat.shot.panXTo]);
      targetPanY = interpolate(p1, [0, 1], [activeBeat.shot.panYFrom ?? 0, activeBeat.shot.panYTo ?? 0]);
    } else {
      const midStartFrame = Math.floor(split * activeBeat.durationInFrames);
      const midSpring = spring({
        frame: Math.max(0, beatLocalFrame - midStartFrame),
        fps,
        config: { damping: 13, stiffness: 190 },
      });
      targetZoom = interpolate(midSpring, [0, 1], [activeBeat.shot.zoomTo, midShot.zoomTo]);
      targetPanX = interpolate(midSpring, [0, 1], [activeBeat.shot.panXTo, midShot.panXTo]);
      targetPanY = interpolate(
        midSpring,
        [0, 1],
        [activeBeat.shot.panYTo ?? 0, midShot.panYTo ?? activeBeat.shot.panYTo ?? 0]
      );
      targetTilt = interpolate(midSpring, [0, 1], [activeBeat.shot.tiltDeg ?? 0, midShot.tiltDeg ?? 0]);
      targetDof = interpolate(midSpring, [0, 1], [activeBeat.shot.dofBlurBg ?? 0, midShot.dofBlurBg ?? 0]);
      activeShakePow = midShot.shakeIntensity ?? activeShakePow;
      activeShakeFrame = Math.max(0, beatLocalFrame - midStartFrame);
    }
  } else {
    targetZoom = interpolate(
      beatProgress,
      [0, 1],
      [activeBeat.shot.zoomFrom, activeBeat.shot.zoomTo],
      { easing: Easing.inOut(Easing.ease) }
    );
    targetPanX = interpolate(beatProgress, [0, 1], [activeBeat.shot.panXFrom, activeBeat.shot.panXTo]);
    targetPanY = interpolate(
      beatProgress,
      [0, 1],
      [activeBeat.shot.panYFrom ?? 0, activeBeat.shot.panYTo ?? 0]
    );
  }

  const zoom = interpolate(cutBlend, [0, 1], [prevFinal.zoom, targetZoom]);
  const panX = interpolate(cutBlend, [0, 1], [prevFinal.panX, targetPanX]);
  const panY = interpolate(cutBlend, [0, 1], [prevFinal.panY, targetPanY]);
  const tiltDeg = interpolate(cutBlend, [0, 1], [prevFinal.tiltDeg, targetTilt]);
  const dofBlurBg = interpolate(cutBlend, [0, 1], [prevFinal.dofBlurBg, targetDof]);

  // Subtle organic handheld camera breathing + trauma impact shake
  const handheldX = Math.sin(frame * 0.045) * 4.2;
  const handheldY = Math.cos(frame * 0.038) * 3.0;
  const shakeDecay = Math.max(0, 1 - activeShakeFrame / 32);
  const shakeX = activeShakePow > 0 ? Math.sin(frame * 2.4) * activeShakePow * shakeDecay : 0;
  const shakeY = activeShakePow > 0 ? Math.cos(frame * 2.9) * activeShakePow * 0.8 * shakeDecay : 0;

  const camX = panX + handheldX + shakeX;
  const camY = panY + handheldY + shakeY;

  // Apply mid-beat actor changes with smooth spring blend progress
  const baseActor: ActorState | undefined = activeBeat.actor;
  let resolvedActor: ActorState | undefined = baseActor;
  let midBlend = 1;
  const prevEndAgeStage = prevBeat.actor?.midChange?.ageStage ?? prevBeat.actor?.ageStage;
  let prevAgeStage = prevEndAgeStage;
  let ageBlend = 1;
  if (baseActor?.midChange && beatProgress >= baseActor.midChange.atProgress) {
    const mc = baseActor.midChange;
    const changeStartFrame = Math.floor(mc.atProgress * activeBeat.durationInFrames);
    midBlend = spring({
      frame: Math.max(0, beatLocalFrame - changeStartFrame),
      fps,
      config: { damping: 16, stiffness: 120 },
    });
    if (mc.ageStage && mc.ageStage !== baseActor.ageStage) {
      prevAgeStage = baseActor.ageStage;
      ageBlend = interpolate(beatProgress, [mc.atProgress, 0.94], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.inOut(Easing.ease),
      });
    }
    resolvedActor = {
      ...baseActor,
      pose: mc.pose ?? baseActor.pose,
      mood: mc.mood ?? baseActor.mood,
      outfit: mc.outfit ?? baseActor.outfit,
      ageStage: mc.ageStage ?? baseActor.ageStage,
      glasses: mc.glasses ?? baseActor.glasses,
      view: mc.view ?? baseActor.view,
      facing: mc.facing ?? baseActor.facing,
      lookX: mc.lookX !== undefined ? interpolate(midBlend, [0, 1], [baseActor.lookX ?? 0, mc.lookX]) : baseActor.lookX,
      lookY: mc.lookY !== undefined ? interpolate(midBlend, [0, 1], [baseActor.lookY ?? 0, mc.lookY]) : baseActor.lookY,
    };
  } else if (
    beatIdx > 0 &&
    prevEndAgeStage &&
    baseActor?.ageStage &&
    prevEndAgeStage !== baseActor.ageStage
  ) {
    prevAgeStage = prevEndAgeStage;
    ageBlend = interpolate(beatLocalFrame, [0, 38], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.ease),
    });
  }

  // Apply mid-beat dog companion changes (Kopi)
  const baseDog: DogState | undefined = activeBeat.dog;
  let resolvedDog: DogState | undefined = baseDog;
  let dogMidBlend = 1;
  if (baseDog?.midChange && beatProgress >= baseDog.midChange.atProgress) {
    const dm = baseDog.midChange;
    const changeStartFrame = Math.floor(dm.atProgress * activeBeat.durationInFrames);
    dogMidBlend = spring({
      frame: Math.max(0, beatLocalFrame - changeStartFrame),
      fps,
      config: { damping: 15, stiffness: 135 },
    });
    resolvedDog = {
      ...baseDog,
      pose: dm.pose ?? baseDog.pose,
      mood: dm.mood ?? baseDog.mood,
      facing: dm.facing ?? baseDog.facing,
      earState: dm.earState ?? baseDog.earState,
      tailWagSpeed: dm.tailWagSpeed ?? baseDog.tailWagSpeed,
    };
  }

  // Dynamic HUD override per beat (e.g. Mental jumping 88% -> 95% on adopting Kopi, or Time-Lapse 32TH -> 72TH!)
  const timeCounterProg = scene.timeCounter
    ? beatIdx > (scene.timeCounter.atBeat ?? 0)
      ? 1
      : beatIdx < (scene.timeCounter.atBeat ?? 0)
      ? 0
      : interpolate(beatProgress, [0.16, 0.92], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
    : 0;

  const hudJumpProg = activeBeat.hud
    ? scene.timeCounter
      ? timeCounterProg
      : activeBeat.dog?.midChange
      ? interpolate(
          beatProgress,
          [
            activeBeat.dog.midChange.atProgress,
            Math.min(1, activeBeat.dog.midChange.atProgress + 0.22),
          ],
          [0, 1],
          { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
        )
      : spring({
          frame: beatLocalFrame,
          fps,
          config: { damping: 14, stiffness: 130 },
        })
    : 0;
  const resolvedHud = activeBeat.hud
    ? {
        age:
          activeBeat.hud.age !== undefined
            ? Math.round(interpolate(hudJumpProg, [0, 1], [scene.hud.age, activeBeat.hud.age]))
            : scene.hud.age,
        ageText: activeBeat.hud.ageText ?? scene.hud.ageText,
        phys:
          activeBeat.hud.phys !== undefined
            ? Math.round(interpolate(hudJumpProg, [0, 1], [scene.hud.phys, activeBeat.hud.phys]))
            : scene.hud.phys,
        mental:
          activeBeat.hud.mental !== undefined
            ? Math.round(interpolate(hudJumpProg, [0, 1], [scene.hud.mental, activeBeat.hud.mental]))
            : scene.hud.mental,
        power: activeBeat.hud.power ?? scene.hud.power,
        mode: activeBeat.hud.mode ?? scene.hud.mode,
        calmMode: activeBeat.hud.calmMode ?? scene.hud.calmMode,
      }
    : scene.hud;

  const resolvedInflationHud = scene.inflationHud
    ? {
        ...scene.inflationHud,
        ...(activeBeat.inflationHud ?? {}),
      }
    : undefined;

  const activeFloatingLabel =
    activeBeat.floatingLabel ??
    (beatIdx >= 1 && scene.floatingLabelBeat2 ? scene.floatingLabelBeat2 : scene.floatingLabel);

  // Mini pop-up info card animation
  const infoCardPop = activeBeat.infoCard
    ? spring({
        frame: Math.max(0, beatLocalFrame - 10),
        fps,
        config: { damping: 13, stiffness: 185 },
      })
    : 0;

  const appearance =
    characters[resolvedActor?.characterId ?? options.characterPreset] ?? characters.mc_adit;

  // Optional NPC actor (rendered in World Layer so Time-Stop freezes & grayscales them!)
  const baseNpc: ActorState | undefined = activeBeat.npc;
  let resolvedNpc: ActorState | undefined = baseNpc;
  let npcMidBlend = 1;
  if (baseNpc?.midChange && beatProgress >= baseNpc.midChange.atProgress) {
    const nmc = baseNpc.midChange;
    const changeStart = Math.floor(nmc.atProgress * activeBeat.durationInFrames);
    npcMidBlend = spring({
      frame: Math.max(0, beatLocalFrame - changeStart),
      fps,
      config: { damping: 15, stiffness: 145 },
    });
    resolvedNpc = {
      ...baseNpc,
      pose: nmc.pose ?? baseNpc.pose,
      mood: nmc.mood ?? baseNpc.mood,
      outfit: nmc.outfit ?? baseNpc.outfit,
      facing: nmc.facing ?? baseNpc.facing,
      lookX: nmc.lookX ?? baseNpc.lookX,
      lookY: nmc.lookY ?? baseNpc.lookY,
    };
  }
  const npcAppearance = resolvedNpc
    ? characters[resolvedNpc.characterId ?? 'npc_dodi'] ?? characters.npc_dodi
    : characters.npc_dodi;

  // Time-Stop Selective Color & Shockwave state
  const tsMode = scene.timeStop?.mode ?? 'none';
  const tsTrigger =
    scene.timeStop?.triggerFrame ?? (tsMode === 'activate' ? 18 : tsMode === 'resume' ? 12 : 0);

  let frozenAmount = 0;
  let worldFrozen = false;
  let worldFreezeFrame = 0;
  let shockwaveProg = 0;
  let resumeRippleProg = 0;

  if (tsMode === 'frozen') {
    frozenAmount = 1;
    worldFrozen = true;
    worldFreezeFrame = 0;
  } else if (tsMode === 'activate') {
    worldFrozen = frame >= tsTrigger;
    worldFreezeFrame = tsTrigger;
    frozenAmount =
      frame >= tsTrigger
        ? interpolate(frame, [tsTrigger, tsTrigger + 14], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          })
        : 0;
    if (frame >= tsTrigger) {
      shockwaveProg = spring({
        frame: frame - tsTrigger,
        fps,
        config: { damping: 16, stiffness: 120 },
      });
    }
  } else if (tsMode === 'resume') {
    worldFrozen = frame < tsTrigger;
    worldFreezeFrame = 0;
    frozenAmount =
      frame < tsTrigger
        ? 1
        : interpolate(frame, [tsTrigger, tsTrigger + 14], [1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
    if (frame >= tsTrigger) {
      resumeRippleProg = spring({
        frame: frame - tsTrigger,
        fps,
        config: { damping: 16, stiffness: 125 },
      });
    }
  }

  const worldFilter =
    frozenAmount > 0.001
      ? `grayscale(${(frozenAmount * 100).toFixed(1)}%) contrast(${(1 + frozenAmount * 0.18).toFixed(3)}) brightness(${(1 - frozenAmount * 0.15).toFixed(3)}) sepia(${(frozenAmount * 18).toFixed(1)}%) hue-rotate(${(frozenAmount * 175).toFixed(1)}deg)`
      : '';
  const heroCyanRim =
    frozenAmount > 0.15
      ? `drop-shadow(0 0 10px rgba(56, 189, 248, ${(0.45 * frozenAmount).toFixed(2)}))`
      : undefined;

  // Compute current animated actor X/Y so world-anchored floating badge stays locked to MC
  const moveEase = interpolate(beatProgress, [0.04, 0.88], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const currentActorX = resolvedActor
    ? resolvedActor.moveToX !== undefined
      ? interpolate(moveEase, [0, 1], [resolvedActor.x, resolvedActor.moveToX])
      : resolvedActor.x
    : 960;
  const currentActorY = resolvedActor
    ? resolvedActor.moveToY !== undefined
      ? interpolate(moveEase, [0, 1], [resolvedActor.y, resolvedActor.moveToY])
      : resolvedActor.y
    : 650;
  const currentNpcX = resolvedNpc
    ? resolvedNpc.moveToX !== undefined
      ? interpolate(moveEase, [0, 1], [resolvedNpc.x, resolvedNpc.moveToX])
      : resolvedNpc.x
    : 1280;
  const currentNpcY = resolvedNpc
    ? resolvedNpc.moveToY !== undefined
      ? interpolate(moveEase, [0, 1], [resolvedNpc.y, resolvedNpc.moveToY])
      : resolvedNpc.y
    : 650;

  const badgePop = spring({ frame: frame - 8, fps, config: { damping: 12, stiffness: 180 } });
  const badgeBeatPop =
    beatIdx >= 1 && (activeBeat.floatingLabel || scene.floatingLabelBeat2)
      ? spring({ frame: beatLocalFrame, fps, config: { damping: 11, stiffness: 210 } })
      : badgePop;
  const badgeStyleMap = {
    gold: { bg: '#F59E0B', border: '#FEF08A', text: '#111827', glow: '0 0 28px rgba(245,158,11,0.7)' },
    danger: { bg: '#DC2626', border: '#FCA5A5', text: '#FFFFFF', glow: '0 0 28px rgba(220,38,38,0.7)' },
    neutral: { bg: '#334155', border: '#94A3B8', text: '#F8FAFC', glow: 'none' },
    gray: { bg: '#4B5563', border: '#9CA3AF', text: '#F3F4F6', glow: 'none' },
  };

  // Dynamic time badge (supports Scene 14 Beat 1 -> Beat 2 flip + Part 3 & Part 4 rapid year counters!)
  const timelapseLiveYear = scene.timelapseCounter
    ? Math.round(
        interpolate(
          frame,
          [
            Math.round(scene.durationInFrames * 0.08),
            Math.max(Math.round(scene.durationInFrames * 0.08) + 1, Math.round(scene.durationInFrames * 0.9)),
          ],
          [scene.timelapseCounter.fromYear, scene.timelapseCounter.toYear],
          {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
            easing: Easing.inOut(Easing.ease),
          }
        )
      )
    : null;

  const activeTimeBadge = scene.timeCounter
    ? `TAHUN KE-${Math.round(
        interpolate(timeCounterProg, [0, 1], [scene.timeCounter.fromYear, scene.timeCounter.toYear])
      )}`
    : scene.timelapseCounter && timelapseLiveYear !== null && scene.timelapseCounter.fromYear >= 80
    ? `TAHUN KE-${timelapseLiveYear}${scene.timeBadge.includes('MALAM') ? ' · MALAM' : ''}`
    : beatIdx >= 1 && scene.timeBadgeBeat2
    ? scene.timeBadgeBeat2
    : scene.timeBadge;

  // Whip-Pan Blur & Blackout / Shock Cut outgoing overlays
  const framesToEnd = scene.durationInFrames - frame;
  const whipBlurPx =
    scene.whipPanBlur && framesToEnd <= transitionFrames + 2
      ? interpolate(framesToEnd, [0, transitionFrames + 2], [4.5, 0], { extrapolateLeft: 'clamp' })
      : 0;

  const blackoutCutOpacity =
    scene.transition === 'blackout' && framesToEnd <= transitionFrames + 2
      ? interpolate(framesToEnd, [2, transitionFrames + 2], [1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;

  const shockCutOpacity =
    scene.transition === 'shock_cut' && framesToEnd <= transitionFrames + 2
      ? interpolate(framesToEnd, [1, transitionFrames + 2], [0.92, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;

  // Cliffhanger End-Card (Scene 14 after final word finishes!)
  const lastBeat = scene.dialogues[scene.dialogues.length - 1];
  const endCardStart = lastBeat.startFrame + lastBeat.durationInFrames;
  const showEndCard = Boolean(scene.endCard && frame >= endCardStart);
  const endCardLocal = Math.max(0, frame - endCardStart);
  const endCardFlash =
    showEndCard && endCardLocal < 6
      ? interpolate(endCardLocal, [0, 5], [0.88, 0], { extrapolateRight: 'clamp' })
      : 0;
  const endCardPop = showEndCard
    ? spring({ frame: endCardLocal, fps, config: { damping: 12, stiffness: 210 } })
    : 0;

  const exitSfxFrame = Math.max(0, scene.durationInFrames - transitionFrames - 4);

  const dogElement =
    resolvedDog && resolvedDog.visible !== false ? (
      <Dog3D
        dog={resolvedDog}
        prevPose={
          baseDog?.midChange && beatProgress >= baseDog.midChange.atProgress
            ? baseDog.pose
            : undefined
        }
        poseBlend={dogMidBlend}
        talkFrame={beatLocalFrame}
        beatProgress={beatProgress}
        rimColor={scene.lighting?.rimColor ?? '#FFFFFF'}
        uid={`${uidPrefix}${scene.id}_dog`}
      />
    ) : null;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#020617',
        overflow: 'hidden',
        filter: whipBlurPx > 0.2 ? `blur(${whipBlurPx}px)` : undefined,
      }}
    >
      {/* ==================== WORLD LAYER (Monochrome + Frozen during Time-Stop) ==================== */}
      {/* LAYER 1: FAR PARALLAX (0.32x camera shift + Rack Focus Blur) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translate(${camX * 0.32}px, ${camY * 0.32}px) scale(${1 + (zoom - 1) * 0.55}) rotate(${tiltDeg * 0.5}deg)`,
          transformOrigin: 'center center',
          filter:
            [dofBlurBg > 0.2 ? `blur(${dofBlurBg}px)` : '', worldFilter]
              .filter(Boolean)
              .join(' ') || undefined,
        }}
      >
        <svg width="1920" height="1080" viewBox="0 0 1920 1080">
          <Background3D
            type={scene.background}
            layer="far"
            beatIdx={beatIdx}
            beatProgress={beatProgress}
            frozen={worldFrozen}
            freezeFrame={worldFreezeFrame}
          />
        </svg>
      </div>

      {/* LAYER 2A: MIDGROUND WORLD + FROZEN NPCs (1.0x camera) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translate(${camX}px, ${camY}px) scale(${zoom}) rotate(${tiltDeg}deg)`,
          transformOrigin: 'center center',
          filter: worldFilter || undefined,
        }}
      >
        <svg width="1920" height="1080" viewBox="0 0 1920 1080">
          <g style={{ filter: dofBlurBg > 2.2 ? `blur(${(dofBlurBg - 2.2) * 0.65}px)` : undefined }}>
            <Background3D
              type={scene.background}
              layer="mid"
              beatIdx={beatIdx}
              beatProgress={beatProgress}
              frozen={worldFrozen}
              freezeFrame={worldFreezeFrame}
            />
          </g>
          {resolvedDog?.zOrder === 'behind' && dogElement}
          {resolvedNpc && (
            <Character3D
              appearance={npcAppearance}
              actor={resolvedNpc}
              prevPose={
                baseNpc?.midChange && beatProgress >= baseNpc.midChange.atProgress
                  ? baseNpc.pose
                  : undefined
              }
              poseBlend={npcMidBlend}
              isTalking={false}
              talkFrame={beatLocalFrame}
              beatIdx={beatIdx}
              beatProgress={beatProgress}
              rimColor={scene.lighting?.rimColor ?? '#FFFFFF'}
              uid={`${uidPrefix}${scene.id}_npc`}
              frozen={worldFrozen && (scene.freezeNpc ?? true)}
              freezeFrame={worldFreezeFrame}
            />
          )}
          {resolvedDog?.zOrder !== 'behind' && dogElement}
        </svg>
      </div>

      {/* LAYER 3: FOREGROUND PARALLAX (1.55x speed + shallow depth-of-field blur) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translate(${camX * 1.55}px, ${camY * 1.35}px) scale(${1 + (zoom - 1) * 1.25})`,
          transformOrigin: 'center center',
          filter: ['blur(3px)', worldFilter].filter(Boolean).join(' '),
          pointerEvents: 'none',
        }}
      >
        <svg width="1920" height="1080" viewBox="0 0 1920 1080">
          <Background3D
            type={scene.background}
            layer="fore"
            beatIdx={beatIdx}
            beatProgress={beatProgress}
            frozen={worldFrozen}
            freezeFrame={worldFreezeFrame}
          />
        </svg>
      </div>

      {/* PROCEDURAL PARTICLE LAYER */}
      <div style={{ position: 'absolute', inset: 0, filter: worldFilter || undefined, pointerEvents: 'none' }}>
        <ParticleSystem
          preset={scene.particles}
          beatIdx={beatIdx}
          frozen={worldFrozen}
          freezeFrame={worldFreezeFrame}
        />
      </div>

      {/* TIME-STOP SCANLINES + COOL-BLUE VIGNETTE + SHOCKWAVE / RESUME RIPPLE */}
      {frozenAmount > 0.01 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: 0.22 * frozenAmount,
            backgroundImage:
              'repeating-linear-gradient(0deg, rgba(56,189,248,0.26) 0px, rgba(56,189,248,0.26) 2px, transparent 2px, transparent 6px)',
            boxShadow: 'inset 0 0 160px rgba(14, 165, 233, 0.85)',
            pointerEvents: 'none',
          }}
        />
      )}
      {tsMode === 'activate' && frame >= tsTrigger && shockwaveProg < 0.99 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            transform: `translate(${camX}px, ${camY}px) scale(${zoom}) rotate(${tiltDeg}deg)`,
            transformOrigin: 'center center',
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: currentActorX,
              top: currentActorY - 40,
              width: 80 + shockwaveProg * 2800,
              height: 80 + shockwaveProg * 2800,
              borderRadius: '50%',
              transform: 'translate(-50%, -50%)',
              border: '14px solid rgba(56, 189, 248, 0.92)',
              boxShadow: '0 0 60px rgba(56, 189, 248, 0.8), inset 0 0 40px rgba(125, 211, 252, 0.65)',
              opacity: Math.max(0, 1 - shockwaveProg),
            }}
          />
        </div>
      )}
      {tsMode === 'resume' && frame >= tsTrigger && resumeRippleProg < 0.99 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            transform: `translate(${camX}px, ${camY}px) scale(${zoom}) rotate(${tiltDeg}deg)`,
            transformOrigin: 'center center',
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: currentActorX,
              top: currentActorY - 40,
              width: 90 + resumeRippleProg * 2600,
              height: 90 + resumeRippleProg * 2600,
              borderRadius: '50%',
              transform: 'translate(-50%, -50%)',
              border: '12px solid rgba(250, 204, 21, 0.88)',
              boxShadow: '0 0 55px rgba(251, 191, 36, 0.7)',
              opacity: Math.max(0, 1 - resumeRippleProg),
            }}
          />
        </div>
      )}

      {/* ==================== HERO LAYER (MC Adit + Floating Pill — 100% FULL COLOR!) ==================== */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translate(${camX}px, ${camY}px) scale(${zoom}) rotate(${tiltDeg}deg)`,
          transformOrigin: 'center center',
          pointerEvents: 'none',
        }}
      >
        {resolvedActor && (
          <svg
            width="1920"
            height="1080"
            viewBox="0 0 1920 1080"
            style={{ filter: heroCyanRim }}
          >
            <Character3D
              appearance={appearance}
              actor={resolvedActor}
              prevPose={
                baseActor?.midChange && beatProgress >= baseActor.midChange.atProgress
                  ? baseActor.pose
                  : undefined
              }
              poseBlend={midBlend}
              prevAgeStage={prevAgeStage}
              ageBlend={ageBlend}
              isTalking={isTalking}
              talkFrame={beatLocalFrame}
              beatIdx={beatIdx}
              beatProgress={beatProgress}
              rimColor={frozenAmount > 0.2 ? '#38BDF8' : scene.lighting?.rimColor ?? '#FFFFFF'}
              uid={`${uidPrefix}${scene.id}_mc`}
            />
          </svg>
        )}

        {/* World-Anchored Floating Badge (Stays locked above head during camera zoom & movement!) */}
        {activeFloatingLabel && resolvedActor && (
          <div
            style={{
              position: 'absolute',
              left: currentActorX,
              top: currentActorY - 235 * (resolvedActor.scale ?? 1),
              transform: `translate(-50%, -50%) scale(${badgeBeatPop})`,
              backgroundColor: badgeStyleMap[activeFloatingLabel.color].bg,
              border: `3px solid ${badgeStyleMap[activeFloatingLabel.color].border}`,
              color: badgeStyleMap[activeFloatingLabel.color].text,
              padding: '10px 26px',
              borderRadius: 999,
              fontSize: 26,
              fontWeight: 900,
              letterSpacing: 0.9,
              whiteSpace: 'nowrap',
              fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif',
              boxShadow: badgeStyleMap[activeFloatingLabel.color].glow,
            }}
          >
            {activeFloatingLabel.text}
          </div>
        )}

        {/* World-Anchored NPC Badge (e.g. TABUNGAN 10 THN: HANCUR above Dodi) */}
        {scene.npcFloatingLabel && resolvedNpc && (
          <div
            style={{
              position: 'absolute',
              left: currentNpcX,
              top: currentNpcY - 225 * (resolvedNpc.scale ?? 1),
              transform: `translate(-50%, -50%) scale(${badgePop})`,
              backgroundColor: badgeStyleMap[scene.npcFloatingLabel.color].bg,
              border: `3px solid ${badgeStyleMap[scene.npcFloatingLabel.color].border}`,
              color: badgeStyleMap[scene.npcFloatingLabel.color].text,
              padding: '8px 20px',
              borderRadius: 999,
              fontSize: 21,
              fontWeight: 900,
              letterSpacing: 0.7,
              whiteSpace: 'nowrap',
              fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif',
              boxShadow: badgeStyleMap[scene.npcFloatingLabel.color].glow,
            }}
          >
            {scene.npcFloatingLabel.text}
          </div>
        )}
      </div>

      {/* INFOGRAPHIC OVERLAY (Part 1 Scene 10, Part 2 Scene 8 & Part 3 Scene 1) */}
      {scene.infographic &&
        (!scene.infographic.activeBeats || scene.infographic.activeBeats.includes(beatIdx)) && (
          <InfographicOverlay
            spec={scene.infographic}
            beatIdx={beatIdx}
            beatStartFrame={activeBeat.startFrame}
          />
        )}

      {/* OPTICAL FOCUS POV OVERLAY (Part 3 Scene 6 Dusty Optician) */}
      {scene.opticalFocus && scene.opticalFocus.enabled !== false && (
        <OpticalFocusEffect
          spec={scene.opticalFocus}
          beatIdx={beatIdx}
          beatProgress={beatProgress}
        />
      )}

      {/* MINI POP-UP INFOGRAPHIC CARD (e.g. Part 2 Scene 1 Fuel Lifespan) */}
      {activeBeat.infoCard && (
        <div
          style={{
            position: 'absolute',
            top: scene.timelapseCounter ? 188 : 132,
            right: 42,
            transform: `scale(${infoCardPop})`,
            transformOrigin: 'top right',
            background:
              activeBeat.infoCard.tone === 'danger'
                ? 'linear-gradient(145deg, rgba(127,29,29,0.94), rgba(15,23,42,0.95))'
                : 'linear-gradient(145deg, rgba(15,23,42,0.94), rgba(30,41,59,0.95))',
            border:
              activeBeat.infoCard.tone === 'danger'
                ? '3px solid #F87171'
                : '3px solid #38BDF8',
            borderRadius: 18,
            padding: '18px 28px',
            boxShadow: '0 18px 44px rgba(0,0,0,0.65)',
            fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif',
            pointerEvents: 'none',
          }}
        >
          {activeBeat.infoCard.header && (
            <div
              style={{
                fontSize: 17,
                fontWeight: 900,
                letterSpacing: 1.1,
                color: '#FACC15',
                marginBottom: 8,
              }}
            >
              {activeBeat.infoCard.header}
            </div>
          )}
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            {activeBeat.infoCard.lines.map((line, lIdx) => (
              <React.Fragment key={lIdx}>
                {lIdx > 0 && <span style={{ color: '#64748B', fontSize: 24, fontWeight: 900 }}>|</span>}
                <span style={{ color: '#FFFFFF', fontSize: 25, fontWeight: 900 }}>{line}</span>
              </React.Fragment>
            ))}
          </div>
        </div>
      )}

      {/* CINEMATIC LIGHTING & VIGNETTE */}
      <LightingOverlay
        lighting={scene.lighting}
        enabled={options.enableLighting}
        beatIdx={beatIdx}
        beatProgress={beatProgress}
      />

      {/* HUD OVERLAY */}
      <HudStatus
        timeBadge={activeTimeBadge}
        hud={resolvedHud}
        hudMode={hudMode}
        inflationHud={resolvedInflationHud}
        isTimeFrozen={worldFrozen}
        enabled={options.showHud && !scene.hideHud}
        beatProgress={beatProgress}
      />

      {/* CINEMATIC TOP-CENTER TIMELAPSE COUNTER (Part 4 Humanless Phase) */}
      <TimelapseCounter
        spec={scene.timelapseCounter}
        durationInFrames={scene.durationInFrames}
        enabled={options.showHud && !scene.hideHud}
      />

      {/* FLOATING BADGE FOR ZERO-CHARACTER SCENES (Part 4 Scenes 5-8) */}
      {activeFloatingLabel && !resolvedActor && (
        <div
          style={{
            position: 'absolute',
            left: activeFloatingLabel.x ?? 42,
            top: activeFloatingLabel.y ?? 116,
            transform: `scale(${badgeBeatPop})`,
            transformOrigin: 'top left',
            backgroundColor: badgeStyleMap[activeFloatingLabel.color].bg,
            border: `3px solid ${badgeStyleMap[activeFloatingLabel.color].border}`,
            color: badgeStyleMap[activeFloatingLabel.color].text,
            padding: '8px 22px',
            borderRadius: 999,
            fontSize: 22,
            fontWeight: 900,
            letterSpacing: 0.9,
            whiteSpace: 'nowrap',
            fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif',
            boxShadow: badgeStyleMap[activeFloatingLabel.color].glow,
            pointerEvents: 'none',
          }}
        >
          {activeFloatingLabel.text}
        </div>
      )}

      {/* KINETIC KARAOKE SUBTITLES */}
      <KineticSubtitle dialogue={isBeatActive ? activeBeat : undefined} enabled={options.showSubtitles} />

      {/* BLACKOUT CUT / SHOCK CUT OVERLAYS */}
      {blackoutCutOpacity > 0 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: '#000000',
            opacity: blackoutCutOpacity,
            pointerEvents: 'none',
          }}
        />
      )}
      {shockCutOpacity > 0 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: '#FB923C',
            opacity: shockCutOpacity,
            pointerEvents: 'none',
          }}
        />
      )}

      {/* CLIFFHANGER OR FINALE END-CARD */}
      {showEndCard && scene.endCard && (
        scene.endCard.variant === 'finale' ? (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'radial-gradient(circle at 50% 48%, rgba(15, 23, 42, 0.72), rgba(2, 6, 23, 0.92))',
              opacity: interpolate(endCardLocal, [0, 18], [0, 1], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              }),
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif',
            }}
          >
            <div
              style={{
                transform: `scale(${0.92 + 0.08 * endCardPop})`,
                textAlign: 'center',
                padding: '44px 76px',
                borderRadius: 28,
                background:
                  'linear-gradient(155deg, rgba(15, 23, 42, 0.88), rgba(30, 58, 138, 0.78))',
                border: '3px solid rgba(250, 204, 21, 0.85)',
                boxShadow: '0 24px 80px rgba(250, 204, 21, 0.25)',
              }}
            >
              {scene.endCard.badge && (
                <div
                  style={{
                    display: 'inline-block',
                    padding: '6px 22px',
                    borderRadius: 999,
                    backgroundColor: 'rgba(250, 204, 21, 0.16)',
                    border: '2px solid #FACC15',
                    color: '#FDE68A',
                    fontSize: 20,
                    fontWeight: 900,
                    letterSpacing: 2.2,
                    marginBottom: 18,
                  }}
                >
                  {scene.endCard.badge}
                </div>
              )}
              <div
                style={{
                  fontSize: 56,
                  fontWeight: 900,
                  color: '#FFFFFF',
                  letterSpacing: 2.4,
                  marginBottom: 14,
                  textShadow: '0 6px 24px rgba(0,0,0,0.8)',
                }}
              >
                {scene.endCard.title}
              </div>
              <div
                style={{
                  fontSize: 28,
                  fontWeight: 800,
                  color: '#FACC15',
                  letterSpacing: 1.8,
                }}
              >
                {scene.endCard.subtitle}
              </div>
            </div>
          </div>
        ) : (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundColor: 'rgba(2, 6, 23, 0.82)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif',
            }}
          >
            <div
              style={{
                transform: `scale(${endCardPop})`,
                textAlign: 'center',
                padding: '38px 68px',
                borderRadius: 24,
                background: 'linear-gradient(135deg, rgba(185,28,28,0.92), rgba(15,23,42,0.96))',
                border: '4px solid #FACC15',
                boxShadow: '0 24px 70px rgba(234,88,12,0.55)',
              }}
            >
              <div
                style={{
                  fontSize: 64,
                  fontWeight: 900,
                  color: '#FFFFFF',
                  letterSpacing: 2.5,
                  marginBottom: 12,
                  textShadow: '0 6px 24px rgba(0,0,0,0.8)',
                }}
              >
                {scene.endCard.title}
              </div>
              <div
                style={{
                  fontSize: 34,
                  fontWeight: 800,
                  color: '#FACC15',
                  letterSpacing: 2,
                }}
              >
                {scene.endCard.subtitle}
              </div>
            </div>
            {endCardFlash > 0 && (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  backgroundColor: '#FFFFFF',
                  opacity: endCardFlash,
                }}
              />
            )}
          </div>
        )
      )}

      {/* AUDIO: SCENE BGM (supports optional hard-cut to bgmBeat2 on Beat 2!) */}
      {scene.bgm &&
        (scene.bgmBeat2 && scene.dialogues.length > 1 ? (
          <>
            <Sequence from={0} durationInFrames={Math.max(1, scene.dialogues[1].startFrame)}>
              <Audio src={staticFile(`generated/sfx/${scene.bgm}.wav`)} volume={0.26} loop />
            </Sequence>
            <Sequence
              from={scene.dialogues[1].startFrame}
              durationInFrames={Math.max(1, scene.durationInFrames - scene.dialogues[1].startFrame)}
            >
              <Audio
                src={staticFile(`generated/sfx/${scene.bgmBeat2}.wav`)}
                volume={
                  scene.bgmFadeOut
                    ? (f) =>
                        interpolate(
                          f,
                          [
                            Math.max(0, scene.durationInFrames - scene.dialogues[1].startFrame - 72),
                            Math.max(1, scene.durationInFrames - scene.dialogues[1].startFrame - 4),
                          ],
                          [0.26, 0],
                          { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
                        )
                    : 0.26
                }
                loop
              />
            </Sequence>
          </>
        ) : (
          <Audio
            src={staticFile(`generated/sfx/${scene.bgm}.wav`)}
            volume={
              scene.bgmFadeOut
                ? (f) =>
                    interpolate(
                      f,
                      [Math.max(0, scene.durationInFrames - 72), Math.max(1, scene.durationInFrames - 4)],
                      [0.26, 0],
                      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
                    )
                : 0.26
            }
            loop
          />
        ))}

      {/* AUDIO: VOICEOVER + PRIMARY SFX + MULTI-BEAT SFX EVENTS */}
      {scene.dialogues.map((dlg, idx) => (
        <React.Fragment key={idx}>
          <Sequence from={dlg.startFrame} durationInFrames={dlg.durationInFrames}>
            {dlg.audioFile ? <Audio src={staticFile(dlg.audioFile)} volume={1.0} /> : null}
            {dlg.sfx ? <Audio src={staticFile(`generated/sfx/${dlg.sfx}.wav`)} volume={0.65} /> : null}
          </Sequence>
          {dlg.sfxEvents?.map((evt, eIdx) => {
            const offset =
              evt.atProgress !== undefined
                ? Math.round(dlg.durationInFrames * evt.atProgress)
                : evt.delayFrames ?? 0;
            const atFrame = Math.min(scene.durationInFrames - 6, dlg.startFrame + offset);
            return (
              <Sequence
                key={`${idx}_evt_${eIdx}`}
                from={Math.max(0, atFrame)}
                durationInFrames={Math.max(10, scene.durationInFrames - atFrame)}
              >
                <Audio src={staticFile(`generated/sfx/${evt.file}.wav`)} volume={evt.volume ?? 0.6} />
              </Sequence>
            );
          })}
        </React.Fragment>
      ))}

      {/* AUDIO: SCENE EXIT SFX (e.g. door_open, whoosh, power_down, boom) */}
      {scene.exitSfx && (
        <Sequence from={exitSfxFrame} durationInFrames={Math.max(8, scene.durationInFrames - exitSfxFrame)}>
          <Audio src={staticFile(`generated/sfx/${scene.exitSfx}.wav`)} volume={0.68} />
        </Sequence>
      )}

      {/* AUDIO: END-CARD CHIME */}
      {scene.endCard && (
        <Sequence from={endCardStart} durationInFrames={Math.max(12, scene.durationInFrames - endCardStart)}>
          <Audio
            src={staticFile(
              scene.endCard.variant === 'finale'
                ? 'generated/sfx/wind_chime_peaceful.wav'
                : 'generated/sfx/ding.wav'
            )}
            volume={scene.endCard.variant === 'finale' ? 0.55 : 0.72}
          />
        </Sequence>
      )}
    </AbsoluteFill>
  );
};

interface TimelineEntry {
  key: string;
  uidPrefix: string;
  scene: SceneItem;
  defaultTFrames: number;
  hudMode?: 'survival' | 'timestop' | 'inflation';
}

const buildSingleTimelineEntries = (tl: TimelineData, partIdx: number): TimelineEntry[] =>
  tl.scenes.map((scene) => ({
    key: `part${partIdx + 1}_${scene.id}`,
    uidPrefix: `p${partIdx + 1}_`,
    scene,
    defaultTFrames: tl.transitionFrames ?? 12,
    hudMode: tl.hudMode ?? 'survival',
  }));

const buildTimelineEntries = (timelines: TimelineData[]): TimelineEntry[] =>
  timelines
    .filter((t) => t.scenes.length > 0)
    .flatMap((tl, partIdx) => buildSingleTimelineEntries(tl, partIdx));

export const CHAPTER_DIVIDER_FRAMES = 60; // 2-second divider card @ 30fps

export const computeCombinedDuration = (timelines: TimelineData[]): number => {
  const active = timelines.filter((t) => t.scenes.length > 0);
  if (active.length === 0) return 30;
  const totalPartsFrames = active.reduce(
    (acc, tl) => acc + Math.max(1, tl.totalDurationInFrames),
    0
  );
  const dividerFrames = Math.max(0, active.length - 1) * CHAPTER_DIVIDER_FRAMES;
  return totalPartsFrames + dividerFrames;
};

const ChapterDividerCard: React.FC<{
  partNum: number;
  totalParts: number;
  timeline: TimelineData;
}> = ({ partNum, totalParts, timeline }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, 10], [0, 1], { extrapolateRight: 'clamp' });
  const fadeOut = interpolate(
    frame,
    [CHAPTER_DIVIDER_FRAMES - 10, CHAPTER_DIVIDER_FRAMES],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  const pop = spring({
    frame: Math.max(0, frame - 2),
    fps,
    config: { damping: 14, stiffness: 185 },
  });

  return (
    <AbsoluteFill
      style={{
        background: 'radial-gradient(circle at 50% 45%, #1E293B 0%, #020617 78%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif',
        opacity: Math.min(fadeIn, fadeOut),
      }}
    >
      <div
        style={{
          transform: `scale(${0.9 + 0.1 * pop})`,
          textAlign: 'center',
          padding: '44px 78px',
          borderRadius: 28,
          background: 'linear-gradient(155deg, rgba(15, 23, 42, 0.94), rgba(30, 41, 59, 0.88))',
          border: '3px solid rgba(250, 204, 21, 0.72)',
          boxShadow: '0 24px 80px rgba(0, 0, 0, 0.72)',
          maxWidth: 1420,
        }}
      >
        <div
          style={{
            display: 'inline-block',
            padding: '8px 26px',
            borderRadius: 999,
            background: 'linear-gradient(135deg, #EF4444, #B91C1C)',
            color: '#FFFFFF',
            fontSize: 22,
            fontWeight: 900,
            letterSpacing: 2.2,
            marginBottom: 20,
          }}
        >
          CHAPTER {partNum} / {totalParts}
        </div>
        <div
          style={{
            fontSize: 54,
            fontWeight: 900,
            color: '#FACC15',
            letterSpacing: 1.6,
            marginBottom: 12,
            textShadow: '0 6px 24px rgba(250, 204, 21, 0.35)',
          }}
        >
          {timeline.partLabel}
        </div>
        <div
          style={{
            fontSize: 28,
            fontWeight: 800,
            color: '#E2E8F0',
            letterSpacing: 1.2,
          }}
        >
          {timeline.seriesTitle}
        </div>

        {/* Chapter Progress Pills */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: 14,
            marginTop: 28,
          }}
        >
          {Array.from({ length: totalParts }).map((_, idx) => {
            const p = idx + 1;
            const isCurrent = p === partNum;
            const isPast = p < partNum;
            return (
              <div
                key={p}
                style={{
                  padding: '6px 18px',
                  borderRadius: 999,
                  fontSize: 16,
                  fontWeight: 900,
                  backgroundColor: isCurrent
                    ? '#FACC15'
                    : isPast
                    ? 'rgba(74, 222, 128, 0.25)'
                    : 'rgba(51, 65, 85, 0.7)',
                  color: isCurrent ? '#090D16' : isPast ? '#86EFAC' : '#94A3B8',
                  border: isCurrent ? '2px solid #FFFFFF' : '2px solid transparent',
                }}
              >
                PART {p}
              </div>
            );
          })}
        </div>
      </div>

      <Sequence from={4} durationInFrames={CHAPTER_DIVIDER_FRAMES - 4}>
        <Audio src={staticFile('generated/sfx/ding.wav')} volume={0.48} />
      </Sequence>
    </AbsoluteFill>
  );
};

const SceneTimelineSeries: React.FC<{ entries: TimelineEntry[]; options: StudioOptions }> = ({
  entries,
  options,
}) => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#000000' }}>
      <TransitionSeries>
        {entries.map((entry, idx) => {
          const { scene, defaultTFrames, key, uidPrefix } = entry;
          const tFrames = scene.transitionFrames ?? defaultTFrames;
          const dir = scene.transitionDirection ?? 'from-right';

          return (
            <React.Fragment key={key}>
              <TransitionSeries.Sequence durationInFrames={scene.durationInFrames}>
                <SingleScene
                  scene={scene}
                  options={options}
                  transitionFrames={tFrames}
                  uidPrefix={uidPrefix}
                  hudMode={entry.hudMode}
                />
              </TransitionSeries.Sequence>
              {idx < entries.length - 1 &&
                (scene.transition === 'slide' ? (
                  <TransitionSeries.Transition
                    presentation={slide({ direction: dir })}
                    timing={linearTiming({ durationInFrames: tFrames })}
                  />
                ) : scene.transition === 'wipe' ? (
                  <TransitionSeries.Transition
                    presentation={wipe({ direction: dir })}
                    timing={linearTiming({ durationInFrames: tFrames })}
                  />
                ) : (
                  <TransitionSeries.Transition
                    presentation={fade()}
                    timing={linearTiming({ durationInFrames: tFrames })}
                  />
                ))}
            </React.Fragment>
          );
        })}
      </TransitionSeries>
    </AbsoluteFill>
  );
};

export const Master16x9: React.FC<ChapterVideoProps> = ({
  timeline: propTimeline,
  ...options
}) => {
  const tl = propTimeline ?? defaultTimeline;
  const entries = buildTimelineEntries([tl]);
  return <SceneTimelineSeries entries={entries} options={options} />;
};

export const FullSeries16x9: React.FC<FullSeriesProps> = ({
  timelines,
  ...options
}) => {
  const active = (timelines && timelines.length > 0 ? timelines : [defaultTimeline]).filter(
    (t) => t.scenes.length > 0
  );
  if (active.length === 0) return <AbsoluteFill style={{ backgroundColor: '#000000' }} />;

  return (
    <AbsoluteFill style={{ backgroundColor: '#000000' }}>
      <Series>
        {active.map((tl, partIdx) => (
          <React.Fragment key={`full_part_${partIdx + 1}`}>
            {partIdx > 0 && (
              <Series.Sequence durationInFrames={CHAPTER_DIVIDER_FRAMES}>
                <ChapterDividerCard
                  partNum={partIdx + 1}
                  totalParts={active.length}
                  timeline={tl}
                />
              </Series.Sequence>
            )}
            <Series.Sequence durationInFrames={Math.max(1, tl.totalDurationInFrames)}>
              <SceneTimelineSeries
                entries={buildSingleTimelineEntries(tl, partIdx)}
                options={options}
              />
            </Series.Sequence>
          </React.Fragment>
        ))}
      </Series>
    </AbsoluteFill>
  );
};

export const TikTok9x16: React.FC<ChapterVideoProps> = ({
  timeline: propTimeline,
  ...options
}) => {
  const tl = propTimeline ?? defaultTimeline;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#050507',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif',
      }}
    >
      {/* Top Permanent Title Header */}
      <div style={{ position: 'absolute', top: 155, width: '90%', textAlign: 'center' }}>
        <div
          style={{
            display: 'inline-block',
            background: 'linear-gradient(135deg, #EF4444, #B91C1C)',
            color: '#FFFFFF',
            padding: '10px 28px',
            borderRadius: 999,
            fontSize: 30,
            fontWeight: 900,
            letterSpacing: 1.5,
            marginBottom: 24,
            boxShadow: '0 8px 24px rgba(220,38,38,0.45)',
          }}
        >
          {tl.partLabel}
        </div>
        <div
          style={{
            color: '#FFFFFF',
            fontSize: 54,
            fontWeight: 900,
            lineHeight: 1.18,
            textShadow: '0 6px 24px rgba(0,0,0,0.85)',
          }}
        >
          {tl.seriesTitle}
        </div>
      </div>

      {/* Centered 16:9 Master Viewport */}
      <div
        style={{
          width: 1080,
          height: 608,
          overflow: 'hidden',
          position: 'relative',
          borderTop: '4px solid #1E293B',
          borderBottom: '4px solid #1E293B',
          boxShadow: '0 0 60px rgba(0,0,0,0.9)',
        }}
      >
        <div
          style={{
            width: 1920,
            height: 1080,
            transform: 'scale(0.5625)',
            transformOrigin: 'top left',
          }}
        >
          <Master16x9 {...options} timeline={tl} />
        </div>
        {/* Subtle Brand Watermark inside 16:9 bottom-right */}
        <div
          style={{
            position: 'absolute',
            bottom: 10,
            right: 16,
            color: 'rgba(248, 250, 252, 0.56)',
            fontSize: 17,
            fontWeight: 800,
            letterSpacing: 0.6,
            textShadow: '0 2px 6px rgba(0,0,0,0.85)',
            pointerEvents: 'none',
          }}
        >
          {tl.brandHandle ?? '@andaikanmisalnya'}
        </div>
      </div>

      {/* Bottom Interactive CTA */}
      <div
        style={{
          position: 'absolute',
          bottom: 220,
          width: '86%',
          textAlign: 'center',
          color: '#CBD5E1',
          fontSize: 30,
          fontWeight: 800,
        }}
      >
        {tl.ctaText ?? 'Tahan berapa hari lu kalau dunia kosong? Tulis di komentar 👇'}
      </div>
    </AbsoluteFill>
  );
};

/**
 * Bonus Composition: Global Reusable Character Turnaround + Art Style & Emotion Tester
 * Supports `ghibli_cel`, `3d_wannabe`, and `neutral` presets via AditReusableRig.
 */
export const CharacterShowcase: React.FC<StudioOptions> = ({
  characterPreset,
  artStyle = 'ghibli_cel',
}) => {
  const frame = useCurrentFrame();
  const charId: GlobalCharacterId = characterPreset ?? 'mc_adit';
  const appearance = characters[charId] ?? characters.mc_adit;
  const moods = ['neutral', 'happy', 'shock', 'worried', 'disgusted', 'smirk', 'panic'] as const;
  const mood = moods[Math.floor(frame / 25) % moods.length];

  const bgGradient =
    artStyle === 'ghibli_cel'
      ? 'linear-gradient(180deg, #1D6FA5 0%, #38BDF8 58%, #E0F2FE 100%)'
      : artStyle === 'neutral'
      ? 'linear-gradient(180deg, #F8FAFC 0%, #E2E8F0 100%)'
      : 'radial-gradient(circle at 50% 35%, #1E293B, #020617)';
  const titleColor = artStyle === 'neutral' ? '#0F172A' : '#F8FAFC';
  const accentColor =
    artStyle === 'ghibli_cel' ? '#FEF08A' : artStyle === 'neutral' ? '#0284C7' : '#FACC15';

  return (
    <AbsoluteFill
      style={{
        background: bgGradient,
        fontFamily: 'Inter, sans-serif',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 44,
          width: '100%',
          textAlign: 'center',
          color: titleColor,
          fontSize: 38,
          fontWeight: 900,
          textShadow: artStyle === 'neutral' ? 'none' : '0 3px 10px rgba(15, 23, 42, 0.45)',
        }}
      >
        {appearance.displayName} · STYLE:{' '}
        <span style={{ color: accentColor }}>{artStyle.toUpperCase()}</span> · EMOSI:{' '}
        <span style={{ color: accentColor }}>{mood.toUpperCase()}</span>
      </div>
      <svg width="1920" height="1080" viewBox="0 0 1920 1080">
        {artStyle === 'ghibli_cel' && (
          <g>
            <g fill="#FFFFFF" opacity="0.92">
              <circle cx="320" cy="360" r="120" />
              <circle cx="440" cy="320" r="145" />
              <circle cx="570" cy="375" r="110" />
              <circle cx="1360" cy="340" r="135" />
              <circle cx="1500" cy="300" r="155" />
              <circle cx="1630" cy="365" r="115" />
            </g>
            <rect x="0" y="845" width="1920" height="235" fill="#86EFAC" />
            <path d="M 0 860 Q 480 820 960 855 T 1920 845 L 1920 1080 L 0 1080 Z" fill="#22C55E" />
          </g>
        )}
        <AditReusableRig
          characterId={charId}
          artStyle={artStyle}
          lightingPreset={artStyle === 'ghibli_cel' ? 'sunlit_right' : 'neutral'}
          actor={{ view: 'front', facing: 1, x: 460, y: 600, scale: 1.15, mood, pose: 'idle' }}
          isTalking={true}
          talkFrame={frame}
          uid="show_front"
        />
        <AditReusableRig
          characterId={charId}
          artStyle={artStyle}
          lightingPreset={artStyle === 'ghibli_cel' ? 'sunlit_right' : 'neutral'}
          actor={{ view: 'side', facing: 1, x: 960, y: 600, scale: 1.15, mood, pose: 'walk' }}
          isTalking={true}
          talkFrame={frame}
          uid="show_side"
        />
        <AditReusableRig
          characterId={charId}
          artStyle={artStyle}
          lightingPreset={artStyle === 'ghibli_cel' ? 'sunlit_right' : 'neutral'}
          actor={{ view: 'back', facing: 1, x: 1460, y: 600, scale: 1.15, mood, pose: 'celebrate' }}
          isTalking={false}
          talkFrame={frame}
          uid="show_back"
        />
      </svg>
    </AbsoluteFill>
  );
};

/**
 * Part 2 Asset Showcase: Year 2-5 Survivor Adit + Kopi Companion Rigs
 */
export const Part2AssetShowcase: React.FC<StudioOptions> = ({ characterPreset }) => {
  const frame = useCurrentFrame();
  const appearance = characters[characterPreset] ?? characters.mc_adit;
  const mcPoses = [
    'inspect_fuel',
    'ride_bike',
    'farming_hoe',
    'read_book',
    'hallucinate_head',
    'workout_dumbbell',
    'brush_teeth',
    'pet_dog',
    'cut_metal_hurt',
  ] as const;
  const dogPoses = [
    'shiver_puppy',
    'eat_bowl',
    'sit_happy',
    'walk_beside',
    'bark_alert',
  ] as const;
  const mcPose = mcPoses[Math.floor(frame / 30) % mcPoses.length];
  const dogPose = dogPoses[Math.floor(frame / 35) % dogPoses.length];

  return (
    <AbsoluteFill
      style={{
        background: 'radial-gradient(circle at 50% 35%, #1E293B, #020617)',
        fontFamily: 'Inter, sans-serif',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 44,
          width: '100%',
          textAlign: 'center',
          color: '#F8FAFC',
          fontSize: 38,
          fontWeight: 900,
        }}
      >
        PART 2 RIGS · ADIT ({mcPose}) &amp; KOPI ({dogPose})
      </div>
      <svg width="1920" height="1080" viewBox="0 0 1920 1080">
        <Character3D
          appearance={appearance}
          actor={{
            ageStage: 'year2_5',
            outfit: mcPose === 'farming_hoe' || mcPose === 'workout_dumbbell' || mcPose === 'brush_teeth' ? 'survival_tee' : 'survival_jacket',
            view: mcPose === 'ride_bike' || mcPose === 'pet_dog' ? 'side' : 'front',
            facing: 1,
            x: 680,
            y: 620,
            scale: 1.12,
            mood: mcPose === 'hallucinate_head' || mcPose === 'cut_metal_hurt' ? 'panic' : mcPose === 'inspect_fuel' ? 'disgusted' : 'happy',
            pose: mcPose,
            beardLevel: 2,
          }}
          isTalking={true}
          talkFrame={frame}
          uid="p2_show_mc"
        />
        <Dog3D
          dog={{
            x: 1280,
            y: 860,
            scale: 1.35,
            facing: -1,
            pose: dogPose,
            stage: dogPose === 'walk_beside' || dogPose === 'bark_alert' ? 'adult' : 'puppy',
            hasCollar: dogPose === 'walk_beside' || dogPose === 'bark_alert',
          }}
          talkFrame={frame}
          uid="p2_show_dog"
        />
      </svg>
    </AbsoluteFill>
  );
};

/**
 * Part 3 Asset Showcase: prime_32 & elder_72 Rigs + 6 New Poses + OpticalFocusEffect
 */
export const Part3AssetShowcase: React.FC<StudioOptions> = ({ characterPreset }) => {
  const frame = useCurrentFrame();
  const appearance = characters[characterPreset] ?? characters.mc_adit;
  const poses = [
    'thumbs_up',
    'flex_healthy',
    'fishing_river',
    'hold_handrail',
    'try_glasses',
    'carry_new_solar',
    'sit_journals',
  ] as const;
  const idx = Math.floor(frame / 36) % poses.length;
  const pose = poses[idx];
  const isElder = idx >= 3;

  return (
    <AbsoluteFill
      style={{
        background: 'radial-gradient(circle at 50% 35%, #1E293B, #020617)',
        fontFamily: 'Inter, sans-serif',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 44,
          width: '100%',
          textAlign: 'center',
          color: '#F8FAFC',
          fontSize: 38,
          fontWeight: 900,
        }}
      >
        PART 3 RIGS · {isElder ? 'ELDER_72 (BERUBAN + KACAMATA)' : 'PRIME_32 (ATLETIS)'} · ({pose})
      </div>
      <svg width="1920" height="1080" viewBox="0 0 1920 1080">
        <Character3D
          appearance={appearance}
          actor={{
            ageStage: isElder ? 'elder_72' : 'prime_32',
            glasses: isElder && pose !== 'try_glasses',
            view: pose === 'fishing_river' || pose === 'hold_handrail' ? 'side' : 'front',
            facing: 1,
            x: 560,
            y: 620,
            scale: 1.12,
            mood: isElder ? 'happy' : 'smirk',
            pose,
          }}
          isTalking={true}
          talkFrame={frame}
          uid="p3_show_mc"
        />
      </svg>
      <OpticalFocusEffect
        spec={{ enabled: true, targetDiopter: '+3.0' }}
        beatIdx={frame % 120 < 60 ? 0 : 1}
        beatProgress={(frame % 60) / 60}
      />
    </AbsoluteFill>
  );
};

/**
 * Part 4 Finale Asset Showcase: elder_92 Rigs (walk_cane, seal_steel_box, peaceful_chair) + rest_knee + TimelapseCounter
 */
export const Part4AssetShowcase: React.FC<StudioOptions> = ({ characterPreset }) => {
  const frame = useCurrentFrame();
  const appearance = characters[characterPreset] ?? characters.mc_elder;
  const poses = ['walk_cane', 'seal_steel_box', 'peaceful_chair'] as const;
  const idx = Math.floor(frame / 75) % poses.length;
  const pose = poses[idx];
  const localBeat = Math.floor((frame % 75) / 38);
  const localProg = ((frame % 75) % 38) / 38;

  return (
    <AbsoluteFill
      style={{
        background: 'radial-gradient(circle at 50% 35%, #1E293B, #020617)',
        fontFamily: 'Inter, sans-serif',
      }}
    >
      <TimelapseCounter
        spec={{
          fromYear: 70,
          toYear: 100,
          subtitle: `PART 4 FINALE RIGS · ELDER_92 (${pose})`,
          showMilestones: true,
        }}
        durationInFrames={225}
      />
      <svg width="1920" height="1080" viewBox="0 0 1920 1080">
        <Character3D
          appearance={appearance}
          actor={{
            ageStage: 'elder_92',
            glasses: true,
            view: pose === 'seal_steel_box' ? 'front' : 'side',
            facing: 1,
            x: 780,
            y: 635,
            scale: 1.08,
            mood: 'happy',
            pose,
          }}
          isTalking={localBeat === 0}
          talkFrame={frame}
          beatIdx={localBeat}
          beatProgress={localProg}
          uid="p4_show_mc"
        />
        {pose !== 'seal_steel_box' && (
          <Dog3D
            dog={{
              x: 985,
              y: 825,
              scale: 1.18,
              facing: -1,
              pose: pose === 'peaceful_chair' ? 'rest_knee' : 'walk_beside',
              stage: 'adult',
              mood: 'happy',
              earState: pose === 'peaceful_chair' ? 'down' : 'up',
              hasCollar: true,
            }}
            talkFrame={frame}
            uid="p4_show_dog"
          />
        )}
      </svg>
    </AbsoluteFill>
  );
};
