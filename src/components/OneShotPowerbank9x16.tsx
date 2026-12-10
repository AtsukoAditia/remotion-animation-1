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
import timelineRaw from '../generated/timeline_oneshot_powerbank_loop.json';
import { StudioOptions } from '../MainVideo';
import { ParticlePreset, SceneItem, TimelineData } from '../types';
import { computeDynamicCamera } from '../utils/dynamicCamera';
import { alignCozySubtitlesToWords } from './backgrounds/cozy/kucingHelpers';
import { renderPowerbankLoopSceneLayer } from './backgrounds/ghibli/PowerbankLoopScenes';
import { HudStatus } from './HudStatus';
import { KineticSubtitle } from './KineticSubtitle';
import { ParticleSystem } from './ParticleSystem';

const timeline = timelineRaw as unknown as TimelineData;

interface PowerbankAtmosphere {
  particle?: ParticlePreset;
  vignetteStrength: number;
}

function getPowerbankAtmosphere(sceneKey: string): PowerbankAtmosphere {
  switch (sceneKey) {
    case 's02_alur_ngawur_loop':
    case 's03_halu_sumber_abadi':
      return { particle: 'electric_flow_sparks', vignetteStrength: 0.12 };
    case 's04_lcd_glitch_zona_merah':
      return { particle: 'heat_steam_red', vignetteStrength: 0.24 };
    case 's05_tamparan_energi_panas':
      return { particle: 'heat_steam_red', vignetteStrength: 0.18 };
    case 's06_kompak_mati_nol':
      return { particle: 'fading_warm_vapor', vignetteStrength: 0.38 };
    default:
      return { vignetteStrength: 0.12 };
  }
}

const SinglePowerbankScene: React.FC<{
  scene: SceneItem;
  options: StudioOptions;
  transitionFrames: number;
  nextSceneBgmNull: boolean;
  isFinalScene: boolean;
}> = ({ scene, options, transitionFrames, nextSceneBgmNull, isFinalScene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const beatIdx = 0;
  const activeBeat = scene.dialogues[0];
  const beatProgress = Math.min(1, frame / Math.max(1, scene.durationInFrames));
  const sceneKey = scene.scene_id ?? scene.id;

  const { zoom, camX, camY, tiltDeg } = computeDynamicCamera(
    scene.camera,
    frame,
    scene.durationInFrames
  );
  const atmo = getPowerbankAtmosphere(sceneKey);

  const farLayer = renderPowerbankLoopSceneLayer(sceneKey, {
    layer: 'far',
    frame,
    fps,
    durationInFrames: scene.durationInFrames,
    beatProgress,
    telemetry: scene.telemetry,
  });
  const midLayer = renderPowerbankLoopSceneLayer(sceneKey, {
    layer: 'mid',
    frame,
    fps,
    durationInFrames: scene.durationInFrames,
    beatProgress,
    telemetry: scene.telemetry,
  });
  const foreLayer = renderPowerbankLoopSceneLayer(sceneKey, {
    layer: 'fore',
    frame,
    fps,
    durationInFrames: scene.durationInFrames,
    beatProgress,
    telemetry: scene.telemetry,
  });

  const syncedSubtitles = alignCozySubtitlesToWords(scene.subtitles, scene, fps, 4);
  const bgmDur = nextSceneBgmNull
    ? Math.max(1, scene.durationInFrames - transitionFrames)
    : scene.durationInFrames;

  return (
    <AbsoluteFill style={{ backgroundColor: '#0F172A', overflow: 'hidden' }}>
      {/* LAYER 1: FAR PARALLAX (0.3x + overscan) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translate(${camX * 0.3}px, ${camY * 0.3}px) scale(${Math.max(
            1.05,
            1 + (zoom - 1) * 0.55
          )}) rotate(${tiltDeg * 0.45}deg)`,
          transformOrigin: 'center center',
        }}
      >
        <svg width="1080" height="1920" viewBox="0 0 1080 1920">
          {farLayer}
        </svg>
      </div>

      {/* LAYER 2: MIDGROUND TABLETOP + DUAL POWERBANK RIG (1.0x, ZERO CHARACTER) */}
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
        </svg>
      </div>

      {/* LAYER 3: FOREGROUND PARALLAX (1.55x + soft blur) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translate(${camX * 1.55}px, ${camY * 1.35}px) scale(${
            1 + (zoom - 1) * 1.25
          })`,
          transformOrigin: 'center center',
          filter: 'blur(2.4px)',
          pointerEvents: 'none',
        }}
      >
        <svg width="1080" height="1920" viewBox="0 0 1080 1920">
          {foreLayer}
        </svg>
      </div>

      {/* ELECTRIC FLOW SPARKS & THERMAL STEAM PARTICLES */}
      {(scene.particles ?? atmo.particle) && (
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
          <ParticleSystem
            preset={scene.particles ?? atmo.particle}
            beatIdx={beatIdx}
            width={1080}
            height={1920}
          />
        </div>
      )}

      {/* SUBTLE VIGNETTE */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          boxShadow: `inset 0 0 160px rgba(15, 23, 42, ${atmo.vignetteStrength})`,
        }}
      />

      {/* SAFE-ZONE 9:16 POWERBANK_LOOP TELEMETRY HUD */}
      <HudStatus
        timeBadge=""
        hud={scene.snowHud ?? scene.hud}
        hudMode="powerbank_loop"
        enabled={options.showHud && !scene.hideHud}
        sceneDurationInFrames={scene.durationInFrames}
      />

      {/* SAFE-ZONE WORD-SYNCED KINETIC SUBTITLES */}
      <KineticSubtitle
        dialogue={activeBeat}
        snowSubtitles={syncedSubtitles}
        enabled={options.showSubtitles}
        variant="snow_9x16"
      />

      {/* CHAPTER BGM */}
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
                      [0.16, 0],
                      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
                    )
                : 0.16
            }
            loop
          />
        </Sequence>
      )}

      {/* VOICEOVER + ELECTRONIC SFX EVENTS */}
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
                durationInFrames={Math.max(10, scene.durationInFrames - atFrame)}
              >
                <Audio
                  src={staticFile(`generated/sfx/${evt.file}.wav`)}
                  volume={evt.volume ?? 0.68}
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
 * Full-Screen Native 1080x1920 Studio Ghibli Tabletop Composition (100% Characterless)
 * for "Dua Powerbank Saling Ngecas".
 */
export const OneShotPowerbank9x16: React.FC<StudioOptions> = (options) => {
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
                <SinglePowerbankScene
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
