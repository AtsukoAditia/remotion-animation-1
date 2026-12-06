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
import timelineRaw from '../generated/timeline_oneshot_kucing_hilang.json';
import { StudioOptions } from '../MainVideo';
import { SceneItem, TimelineData } from '../types';
import { computeDynamicCamera } from '../utils/dynamicCamera';
import { HudStatus } from './HudStatus';
import { KineticSubtitle } from './KineticSubtitle';
import { ParticleSystem } from './ParticleSystem';
import { renderKucingSceneLayer } from './backgrounds/cozy/KucingHilangBackgrounds';
import { KucingFiguransLayer } from './backgrounds/cozy/KucingFiguransLayer';
import {
  alignCozySubtitlesToWords,
  getKucingSceneAtmosphere,
} from './backgrounds/cozy/kucingHelpers';

const timeline = timelineRaw as unknown as TimelineData;

const SingleKucingScene: React.FC<{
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

  const sceneKey = scene.scene_id ?? scene.id;
  const { zoom, camX, camY, tiltDeg } = computeDynamicCamera(
    scene.camera,
    frame,
    scene.durationInFrames
  );
  const atmo = getKucingSceneAtmosphere(sceneKey);

  const figuransNode =
    scene.figurans && scene.figurans.length > 0 ? (
      <KucingFiguransLayer
        scene={scene}
        frame={frame}
        fps={fps}
        beatIdx={beatIdx}
        artStyle={options.artStyle ?? 'ghibli_cel'}
      />
    ) : undefined;

  const farLayer = renderKucingSceneLayer(sceneKey, {
    layer: 'far',
    frame,
    fps,
    durationInFrames: scene.durationInFrames,
  });
  const midLayer = renderKucingSceneLayer(sceneKey, {
    layer: 'mid',
    frame,
    fps,
    durationInFrames: scene.durationInFrames,
    figuransNode,
  });
  const foreLayer = renderKucingSceneLayer(sceneKey, {
    layer: 'fore',
    frame,
    fps,
    durationInFrames: scene.durationInFrames,
  });

  const syncedSubtitles = alignCozySubtitlesToWords(scene.subtitles, scene, fps);
  const bgmDur = nextSceneBgmNull
    ? Math.max(1, scene.durationInFrames - transitionFrames)
    : scene.durationInFrames;

  // Dynamic vignette deepens slightly during plague/fire scenes and opens on golden hour
  const isDarkTensionScene =
    sceneKey === 's05_ledakan_tikus_pasar' ||
    sceneKey === 's06_gudang_beras_korsleting' ||
    sceneKey === 's07_wabah_kota_hujan' ||
    sceneKey === 's09_paradoks_racun_kimia';
  const vignetteStrength = isDarkTensionScene ? 0.34 : 0.16;

  return (
    <AbsoluteFill style={{ backgroundColor: '#1C1917', overflow: 'hidden' }}>
      {/* LAYER 1: FAR BACKGROUND PARALLAX (0.3x) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translate(${camX * 0.3}px, ${camY * 0.3}px) scale(${1 + (zoom - 1) * 0.55}) rotate(${tiltDeg * 0.45}deg)`,
          transformOrigin: 'center center',
        }}
      >
        <svg width="1080" height="1920" viewBox="0 0 1080 1920">
          {farLayer}
        </svg>
      </div>

      {/* LAYER 2: MIDGROUND + ANIMATED PROPS (1.0x — 100% NO_CHARACTER) */}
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
          transform: `translate(${camX * 1.55}px, ${camY * 1.35}px) scale(${1 + (zoom - 1) * 1.25})`,
          transformOrigin: 'center center',
          filter: 'blur(2.5px)',
          pointerEvents: 'none',
        }}
      >
        <svg width="1080" height="1920" viewBox="0 0 1080 1920">
          {foreLayer}
        </svg>
      </div>

      {/* COZY ATMOSPHERIC PARTICLES */}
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

      {/* SUBTLE STORYBOOK VIGNETTE */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          boxShadow: `inset 0 0 180px rgba(28, 25, 23, ${vignetteStrength})`,
        }}
      />

      {/* SAFE-ZONE 9:16 COZY ECOSYSTEM HUD */}
      <HudStatus
        timeBadge={scene.timeBadge ?? ''}
        hud={scene.snowHud ?? scene.hud}
        hudMode="cozy_ecosystem"
        enabled={options.showHud && !scene.hideHud}
        sceneDurationInFrames={scene.durationInFrames}
      />

      {/* SAFE-ZONE 2-LINE UPPERCASE HIGHLIGHT KINETIC SUBTITLES */}
      <KineticSubtitle
        dialogue={isBeatActive ? activeBeat : undefined}
        snowSubtitles={syncedSubtitles}
        enabled={options.showSubtitles}
        variant="cozy_9x16"
      />

      {/* AUDIO: CHAPTER COZY STORYTELLING BGM */}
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

      {/* AUDIO: VOICEOVER + PROCEDURAL ECOSYSTEM SFX */}
      {scene.dialogues.map((dlg, idx) => (
        <React.Fragment key={idx}>
          <Sequence from={dlg.startFrame} durationInFrames={dlg.durationInFrames}>
            {dlg.audioFile ? (
              <Audio src={staticFile(dlg.audioFile)} volume={dlg.audioVolume ?? 1.0} />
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
 * Full-Screen Native 1080x1920 A4: Cozy Storytelling Composition (100% No-Character)
 * for "Semua Kucing Hilang dari Dunia".
 */
export const OneShotKucing9x16: React.FC<StudioOptions> = (options) => {
  const defaultTFrames = timeline.transitionFrames ?? 10;

  return (
    <AbsoluteFill style={{ backgroundColor: '#1C1917', overflow: 'hidden' }}>
      <TransitionSeries>
        {timeline.scenes.map((scene, idx) => {
          const tFrames = scene.transitionFrames ?? defaultTFrames;
          const nextScene = timeline.scenes[idx + 1];
          const nextSceneBgmNull = Boolean(nextScene && nextScene.bgm === null);
          const isFinalScene = idx === timeline.scenes.length - 1;
          return (
            <React.Fragment key={scene.scene_id ?? scene.id}>
              <TransitionSeries.Sequence durationInFrames={scene.durationInFrames}>
                <SingleKucingScene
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
