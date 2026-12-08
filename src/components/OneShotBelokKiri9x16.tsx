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
import timelineRaw from '../generated/timeline_oneshot_belok_kiri.json';
import { StudioOptions } from '../MainVideo';
import {
  CharacterMood,
  CharacterPose,
  ParticlePreset,
  SceneItem,
  TimelineData,
} from '../types';
import {
  computeDynamicCamera,
  computeKeywordImpactZoom,
} from '../utils/dynamicCamera';
import { alignCozySubtitlesToWords } from './backgrounds/cozy/kucingHelpers';
import { renderBelokKiriSceneLayer } from './backgrounds/ghibli/BelokKiriBackgrounds';
import {
  AditReusableRig,
  CharacterLightingPreset,
} from './characters/AditReusableRig';
import { HudStatus } from './HudStatus';
import { KineticSubtitle } from './KineticSubtitle';
import { ParticleSystem } from './ParticleSystem';

const timeline = timelineRaw as unknown as TimelineData;

interface BelokAtmosphereConfig {
  primaryParticle?: ParticlePreset;
  secondaryParticle?: ParticlePreset;
  lightingPreset: CharacterLightingPreset;
  rimColor: string;
  vignetteStrength: number;
}

function getBelokKiriAtmosphere(sceneId: string): BelokAtmosphereConfig {
  switch (sceneId) {
    case 's01_hook_belok_kiri_mitos':
      return {
        primaryParticle: 'purple_gold_aura_flames',
        lightingPreset: 'sunlit_right',
        rimColor: '#E879F9',
        vignetteStrength: 0.14,
      };
    case 's02_dunia_right_only_lore':
      return {
        lightingPreset: 'sunlit_right',
        rimColor: '#FACC15',
        vignetteStrength: 0.14,
      };
    case 's03_kontrakan_bocor_aura_minus':
      return {
        lightingPreset: 'top_warm',
        rimColor: '#94A3B8',
        vignetteStrength: 0.28,
      };
    case 's04_gang_buntu_motor_ngebut':
      return {
        lightingPreset: 'sunset_rim',
        rimColor: '#FCA5A5',
        vignetteStrength: 0.24,
      };
    case 's05_klimaks_kaki_gacor_aura':
      return {
        primaryParticle: 'anime_speed_lines',
        secondaryParticle: 'purple_gold_aura_flames',
        lightingPreset: 'sunlit_left',
        rimColor: '#FACC15',
        vignetteStrength: 0.2,
      };
    case 's06_alphard_muter_muter':
      return {
        primaryParticle: 'sparkles',
        lightingPreset: 'sunlit_left',
        rimColor: '#FACC15',
        vignetteStrength: 0.14,
      };
    case 's07_aura_farming_sepatu_soldout':
      return {
        primaryParticle: 'camera_flashes_aura',
        secondaryParticle: 'anime_speed_lines',
        lightingPreset: 'sunlit_left',
        rimColor: '#E879F9',
        vignetteStrength: 0.16,
      };
    case 's08_twist_kanan_terkunci_muter_benua':
      return {
        lightingPreset: 'sunlit_right',
        rimColor: '#FCA5A5',
        vignetteStrength: 0.16,
      };
    case 's09_outro_cta_jalur_kiri':
    default:
      return {
        primaryParticle: 'purple_gold_aura_flames',
        lightingPreset: 'sunset_rim',
        rimColor: '#FACC15',
        vignetteStrength: 0.14,
      };
  }
}

function mapBelokMood(emotion: string | undefined): CharacterMood {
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

const SingleBelokKiriScene: React.FC<{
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

  const syncedSubtitles = alignCozySubtitlesToWords(scene.subtitles, scene, fps, 4);
  const sceneKey = scene.scene_id ?? scene.id;
  const baseCam = computeDynamicCamera(
    scene.camera,
    frame,
    scene.durationInFrames
  );
  const keywordImpact = computeKeywordImpactZoom(
    syncedSubtitles ?? scene.subtitles,
    frame,
    fps,
    'BELOK KIRI'
  );
  const zoom = baseCam.zoom + keywordImpact.extraZoom;
  const camX = baseCam.camX + keywordImpact.extraShakeX;
  const camY = baseCam.camY + keywordImpact.extraShakeY;
  const tiltDeg = baseCam.tiltDeg;

  const atmo = getBelokKiriAtmosphere(sceneKey);

  const farLayer = renderBelokKiriSceneLayer(sceneKey, {
    layer: 'far',
    frame,
    fps,
    durationInFrames: scene.durationInFrames,
  });
  const midLayer = renderBelokKiriSceneLayer(sceneKey, {
    layer: 'mid',
    frame,
    fps,
    durationInFrames: scene.durationInFrames,
  });
  const foreLayer = renderBelokKiriSceneLayer(sceneKey, {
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
  const charMood = mapBelokMood(charSpec?.emotion);
  const charPose = (charSpec?.gesture ?? 'idle') as CharacterPose;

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

      {/* LAYER 2: MIDGROUND + PROPS + SELECTIVE MC_ADIT WITH AURA FX (1.0x) */}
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
              uid={`belok_${sceneKey}_char`}
              auraFoot={Boolean(charSpec.aura_foot)}
              sunglasses={Boolean(charSpec.sunglasses)}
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

      {/* BRAIN ROT AURA & SPEED LINE PARTICLES */}
      {(scene.particles ?? atmo.primaryParticle) && (
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
          <ParticleSystem
            preset={scene.particles ?? atmo.primaryParticle}
            beatIdx={beatIdx}
            width={1080}
            height={1920}
          />
          {atmo.secondaryParticle && (
            <ParticleSystem
              preset={atmo.secondaryParticle}
              beatIdx={beatIdx}
              width={1080}
              height={1920}
            />
          )}
        </div>
      )}

      {/* SUBTLE GHIBLI PAINT VIGNETTE */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          boxShadow: `inset 0 0 160px rgba(15, 23, 42, ${atmo.vignetteStrength})`,
        }}
      />

      {/* SAFE-ZONE 9:16 DUAL AURA_LEFTTURN HUD */}
      <HudStatus
        timeBadge={scene.timeBadge ?? ''}
        hud={scene.snowHud ?? scene.hud}
        hudMode="aura_leftturn"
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

      {/* AUDIO: CHAPTER GHIBLI x PHONK BGM */}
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

      {/* AUDIO: VOICEOVER + BRAIN ROT AURA SFX */}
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
 * Full-Screen Native 1080x1920 Studio Ghibli x Brain Rot Aura FX Composition
 * for "Dewa Belok Kiri".
 */
export const OneShotBelokKiri9x16: React.FC<StudioOptions> = (options) => {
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
                <SingleBelokKiriScene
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
