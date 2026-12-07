import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { TransitionSeries, linearTiming } from '@remotion/transitions';
import { fade } from '@remotion/transitions/fade';
import timelineRaw from '../generated/timeline_oneshot_lompat_jawa.json';
import { StudioOptions } from '../MainVideo';
import {
  CharacterMood,
  CharacterPose,
  ParticlePreset,
  SceneItem,
  TimelineData,
} from '../types';
import { computeDynamicCamera } from '../utils/dynamicCamera';
import { alignCozySubtitlesToWords } from './backgrounds/cozy/kucingHelpers';
import { renderLompatJawaSceneLayer } from './backgrounds/ghibli/LompatJawaBackgrounds';
import {
  AditReusableRig,
  CharacterLightingPreset,
} from './characters/AditReusableRig';
import { HudStatus } from './HudStatus';
import { KineticSubtitle } from './KineticSubtitle';
import { ParticleSystem } from './ParticleSystem';

const timeline = timelineRaw as unknown as TimelineData;

interface LompatJawaAtmosphereConfig {
  primaryParticle?: ParticlePreset;
  lightingPreset: CharacterLightingPreset;
  rimColor: string;
  vignetteStrength: number;
}

function getLompatJawaAtmosphere(
  sceneId: string,
  beatProgress: number
): LompatJawaAtmosphereConfig {
  switch (sceneId) {
    case 's01_hook_lompat_jawa':
      return {
        lightingPreset: 'sunlit_right',
        rimColor: '#FDE68A',
        vignetteStrength: 0.14,
      };
    case 's02_aba_aba_nasional':
      return {
        primaryParticle: 'sound_rings_toa',
        lightingPreset: 'sunlit_right',
        rimColor: '#FDE68A',
        vignetteStrength: 0.16,
      };
    case 's03_jongkok_lompat':
      return {
        primaryParticle:
          beatProgress >= 0.65 ? 'vertical_jump_lines' : undefined,
        lightingPreset: 'sunlit_right',
        rimColor: '#FDE68A',
        vignetteStrength: 0.18,
      };
    case 's04_skala_16juta_ton':
      return {
        lightingPreset: 'neutral',
        rimColor: '#BAE6FD',
        vignetteStrength: 0.16,
      };
    case 's05_halu_kanguru':
      return {
        primaryParticle: 'dream_sparkles',
        lightingPreset: 'sunlit_left',
        rimColor: '#FDE68A',
        vignetteStrength: 0.12,
      };
    case 's06_tamparan_massa_bumi':
      return {
        lightingPreset: 'neutral',
        rimColor: '#93C5FD',
        vignetteStrength: 0.24,
      };
    case 's07_lempeng_sunda_warteg':
      return {
        lightingPreset: 'top_warm',
        rimColor: '#FEF08A',
        vignetteStrength: 0.18,
      };
    case 's08_encok_berjamaah':
      return {
        primaryParticle: 'comedy_pain_sparks',
        lightingPreset: 'sunlit_right',
        rimColor: '#FDE68A',
        vignetteStrength: 0.16,
      };
    case 's09_sandal_jepit_koyo':
      return {
        primaryParticle: 'falling_flipflops',
        lightingPreset: 'top_warm',
        rimColor: '#FCA5A5',
        vignetteStrength: 0.16,
      };
    case 's10_konklusi_izin_sakit':
      return {
        lightingPreset: 'neutral',
        rimColor: '#BAE6FD',
        vignetteStrength: 0.14,
      };
    case 's11_outro_cta_tetangga':
    default:
      return {
        primaryParticle: 'sparkles',
        lightingPreset: 'sunset_rim',
        rimColor: '#FDE68A',
        vignetteStrength: 0.14,
      };
  }
}

function mapLompatMood(
  emotion: string | undefined,
  beatProgress: number
): CharacterMood {
  if (!emotion) return 'neutral';
  if (emotion === 'focused_to_happy') {
    return beatProgress >= 0.65 ? 'happy' : 'worried';
  }
  if (
    emotion === 'neutral' ||
    emotion === 'happy' ||
    emotion === 'shock' ||
    emotion === 'worried' ||
    emotion === 'disgusted' ||
    emotion === 'smirk' ||
    emotion === 'panic'
  ) {
    return emotion;
  }
  return 'neutral';
}

const SingleLompatJawaScene: React.FC<{
  scene: SceneItem;
  options: StudioOptions;
  transitionFrames: number;
  nextSceneBgmNull: boolean;
  isFinalScene: boolean;
}> = ({ scene, options, transitionFrames, nextSceneBgmNull, isFinalScene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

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
  const beatLocalFrame = activeBeat
    ? Math.max(0, frame - activeBeat.startFrame)
    : frame;
  const beatLocalSec = activeBeat
    ? (frame - activeBeat.startFrame) / fps
    : frame / fps;
  const beatProgress = activeBeat
    ? Math.min(1, beatLocalFrame / Math.max(1, activeBeat.durationInFrames))
    : Math.min(1, frame / Math.max(1, scene.durationInFrames));

  const isTalking = Boolean(
    isBeatActive &&
      activeBeat &&
      activeBeat.words.some(
        (w) =>
          beatLocalSec >= w.startSec - 0.02 && beatLocalSec <= w.endSec + 0.025
      )
  );

  const sceneKey = scene.scene_id ?? scene.id;
  const { zoom, camX, camY, tiltDeg } = computeDynamicCamera(
    scene.camera,
    frame,
    scene.durationInFrames
  );
  const atmo = getLompatJawaAtmosphere(sceneKey, beatProgress);

  const farLayer = renderLompatJawaSceneLayer(sceneKey, {
    layer: 'far',
    frame,
    fps,
    durationInFrames: scene.durationInFrames,
  });
  const midLayer = renderLompatJawaSceneLayer(sceneKey, {
    layer: 'mid',
    frame,
    fps,
    durationInFrames: scene.durationInFrames,
  });
  const foreLayer = renderLompatJawaSceneLayer(sceneKey, {
    layer: 'fore',
    frame,
    fps,
    durationInFrames: scene.durationInFrames,
  });

  const charSpec =
    scene.mode !== 'NO_CHARACTER' &&
    scene.character &&
    'preset_id' in scene.character
      ? scene.character
      : null;
  const charX = charSpec?.position?.x ?? 540;
  const charY = charSpec?.position?.y ?? 1190;
  const charScale = (charSpec?.position?.scale ?? 1.06) * 1.18;
  const charFacing: 1 | -1 =
    charSpec?.position?.facing === 'left' || charSpec?.position?.facing === -1
      ? -1
      : 1;
  const charView =
    charSpec?.position?.facing === 'right' ||
    charSpec?.position?.facing === 'left'
      ? 'side'
      : 'front';
  const charMood = mapLompatMood(charSpec?.emotion, beatProgress);
  const charPose = (charSpec?.gesture ?? 'idle') as CharacterPose;

  const syncedSubtitles = alignCozySubtitlesToWords(scene.subtitles, scene, fps, 4);
  const bgmDur = nextSceneBgmNull
    ? Math.max(1, scene.durationInFrames - transitionFrames)
    : scene.durationInFrames;

  return (
    <AbsoluteFill style={{ backgroundColor: '#0F172A', overflow: 'hidden' }}>
      {/* LAYER 1: FAR BACKGROUND PARALLAX (0.3x + overscan) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translate(${camX * 0.3}px, ${camY * 0.3}px) scale(${Math.max(1.05, 1 + (zoom - 1) * 0.55)}) rotate(${tiltDeg * 0.45}deg)`,
          transformOrigin: 'center center',
        }}
      >
        <svg width="1080" height="1920" viewBox="0 0 1080 1920">
          {farLayer}
        </svg>
      </div>

      {/* LAYER 2: MIDGROUND + PROPS + SELECTIVE MC_ADIT (1.0x) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translate(${camX}px, ${camY}px) scale(${zoom}) rotate(${tiltDeg}deg)`,
          transformOrigin: 'center center',
        }}
      >
        <svg width="1080" height="1920" viewBox="0 0 1080 1920">
          {midLayer}
          {charSpec && (
            <AditReusableRig
              characterId="mc_adit"
              artStyle={
                charSpec.art_style ?? options.artStyle ?? 'ghibli_cel'
              }
              lightingPreset={atmo.lightingPreset}
              actor={{
                characterId: charSpec.preset_id,
                artStyle: charSpec.art_style ?? 'ghibli_cel',
                view: charView,
                facing: charFacing,
                x: charX,
                y: charY,
                scale: charScale,
                mood: charMood,
                pose: charPose,
              }}
              isTalking={isTalking}
              talkFrame={beatLocalFrame}
              beatIdx={beatIdx}
              beatProgress={beatProgress}
              rimColor={atmo.rimColor}
              uid={`lompat_${sceneKey}_char`}
            />
          )}
        </svg>
      </div>

      {/* LAYER 3: FOREGROUND PARALLAX (1.55x + soft blur) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translate(${camX * 1.55}px, ${camY * 1.35}px) scale(${1 + (zoom - 1) * 1.25})`,
          transformOrigin: 'center center',
          filter: 'blur(2.4px)',
          pointerEvents: 'none',
        }}
      >
        <svg width="1080" height="1920" viewBox="0 0 1080 1920">
          {foreLayer}
        </svg>
      </div>

      {/* COMEDY-PHYSICS PARTICLES */}
      {(scene.particles ?? atmo.primaryParticle) && (
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
          <ParticleSystem
            preset={scene.particles ?? atmo.primaryParticle}
            beatIdx={beatIdx}
            width={1080}
            height={1920}
          />
        </div>
      )}

      {/* SUBTLE GHIBLI PAINT VIGNETTE */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          boxShadow: `inset 0 0 155px rgba(15, 23, 42, ${atmo.vignetteStrength})`,
        }}
      />

      {/* SAFE-ZONE 9:16 JUMP PHYSICS HUD */}
      <HudStatus
        timeBadge={scene.timeBadge ?? ''}
        hud={scene.snowHud ?? scene.hud}
        hudMode="jump_physics"
        enabled={options.showHud && !scene.hideHud}
        sceneDurationInFrames={scene.durationInFrames}
      />

      {/* SAFE-ZONE WORD-SYNCED KINETIC SUBTITLES */}
      <KineticSubtitle
        dialogue={isBeatActive ? activeBeat : undefined}
        snowSubtitles={syncedSubtitles}
        enabled={options.showSubtitles}
        variant="snow_9x16"
      />

      {/* AUDIO: CHAPTER GHIBLI BGM */}
      {scene.bgm && (
        <Sequence from={0} durationInFrames={bgmDur}>
          <Audio
            src={staticFile(`generated/sfx/${scene.bgm}.wav`)}
            volume={
              isFinalScene
                ? (f) =>
                    interpolate(
                      f,
                      [Math.max(0, bgmDur - 42), Math.max(1, bgmDur - 3)],
                      [0.18, 0],
                      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
                    )
                : 0.18
            }
            loop
          />
        </Sequence>
      )}

      {/* AUDIO: VOICEOVER + COMEDY PHYSICS SFX */}
      {scene.dialogues.map((dlg, idx) => (
        <React.Fragment key={idx}>
          <Sequence from={dlg.startFrame} durationInFrames={dlg.durationInFrames}>
            {dlg.audioFile ? (
              <Audio
                src={staticFile(dlg.audioFile)}
                volume={dlg.audioVolume ?? 1.0}
              />
            ) : null}
          </Sequence>
          {dlg.sfxEvents?.map((evt, eIdx) => {
            const offset =
              evt.atProgress !== undefined
                ? Math.round(dlg.durationInFrames * evt.atProgress)
                : evt.delayFrames ?? 0;
            const atFrame = Math.max(
              0,
              Math.min(scene.durationInFrames - 6, dlg.startFrame + offset)
            );
            return (
              <Sequence
                key={`${idx}_evt_${eIdx}`}
                from={atFrame}
                durationInFrames={Math.max(
                  10,
                  scene.durationInFrames - atFrame
                )}
              >
                <Audio
                  src={staticFile(`generated/sfx/${evt.file}.wav`)}
                  volume={evt.volume ?? 0.65}
                />
              </Sequence>
            );
          })}
        </React.Fragment>
      ))}
    </AbsoluteFill>
  );
};

/**
 * Full-Screen Native 1080x1920 Studio Ghibli Composition
 * for "280 Juta Orang Lompat Barengan Geser Pulau Jawa".
 */
export const OneShotLompatJawa9x16: React.FC<StudioOptions> = (options) => {
  const defaultTFrames = timeline.transitionFrames ?? 10;

  return (
    <AbsoluteFill style={{ backgroundColor: '#0F172A', overflow: 'hidden' }}>
      <TransitionSeries>
        {timeline.scenes.map((scene, idx) => {
          const tFrames = scene.transitionFrames ?? defaultTFrames;
          const nextScene = timeline.scenes[idx + 1];
          const nextSceneBgmNull = Boolean(nextScene && nextScene.bgm === null);
          const isFinalScene = idx === timeline.scenes.length - 1;
          return (
            <React.Fragment key={scene.scene_id ?? scene.id}>
              <TransitionSeries.Sequence durationInFrames={scene.durationInFrames}>
                <SingleLompatJawaScene
                  scene={scene}
                  options={options}
                  transitionFrames={tFrames}
                  nextSceneBgmNull={nextSceneBgmNull}
                  isFinalScene={isFinalScene}
                />
              </TransitionSeries.Sequence>
              {!isFinalScene && (
                <TransitionSeries.Transition
                  presentation={fade()}
                  timing={linearTiming({ durationInFrames: tFrames })}
                />
              )}
            </React.Fragment>
          );
        })}
      </TransitionSeries>
    </AbsoluteFill>
  );
};
