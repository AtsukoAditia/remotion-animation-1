import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { TransitionSeries, linearTiming } from '@remotion/transitions';
import { fade } from '@remotion/transitions/fade';
import timelineRaw from '../generated/timeline_oneshot_salju_indonesia.json';
import { StudioOptions } from '../MainVideo';
import {
  CharacterMood,
  CharacterPose,
  ParticlePreset,
  SceneItem,
  SnowSubtitleCue,
  TimelineData,
} from '../types';
import { computeDynamicCamera } from '../utils/dynamicCamera';
import { renderSaljuSceneLayer } from './backgrounds/ghibli/SaljuIndonesiaBackgrounds';
import {
  AditReusableRig,
  CharacterLightingPreset,
} from './characters/AditReusableRig';
import { HudStatus } from './HudStatus';
import { KineticSubtitle } from './KineticSubtitle';
import { ParticleSystem } from './ParticleSystem';

const timeline = timelineRaw as unknown as TimelineData;

interface SceneAtmosphereConfig {
  primaryParticle: ParticlePreset;
  secondaryParticle?: ParticlePreset;
  frostIntensity: number;
  lightingPreset: CharacterLightingPreset;
  rimColor: string;
}

function getSceneAtmosphere(
  sceneId: string,
  frame: number,
  fps: number,
  beatProgress: number
): SceneAtmosphereConfig {
  const tSec = frame / fps;
  switch (sceneId) {
    case 's01_hook_atap_ambruk':
      return {
        primaryParticle: 'plaster_dust',
        secondaryParticle: 'snow_light',
        frostIntensity: 0.18,
        lightingPreset: 'sunlit_left',
        rimColor: '#BAE6FD',
      };
    case 's02_jakarta_putih':
      return {
        primaryParticle: 'snow_heavy',
        frostIntensity: 0.25,
        lightingPreset: 'neutral',
        rimColor: '#E0F2FE',
      };
    case 's03_konten_hipotermia':
      return {
        primaryParticle: 'snow_light',
        secondaryParticle: beatProgress >= 0.42 ? 'cold_breath' : undefined,
        frostIntensity: 0.34,
        lightingPreset: 'sunlit_right',
        rimColor: '#E0F2FE',
      };
    case 's04_atap_baja_ringan':
      return {
        primaryParticle: 'snow_heavy',
        frostIntensity: 0.45,
        lightingPreset: 'neutral',
        rimColor: '#BAE6FD',
      };
    case 's05_tol_lumpuh_black_ice':
      return {
        primaryParticle: 'snow_heavy',
        frostIntensity: 0.52,
        lightingPreset: 'neutral',
        rimColor: '#7DD3FC',
      };
    case 's06_blackout_pln': {
      const isBlackout = tSec >= 2.75;
      return {
        primaryParticle: 'cold_breath',
        secondaryParticle: 'snow_light',
        frostIntensity: 0.58,
        lightingPreset: isBlackout ? 'top_warm' : 'sunlit_left',
        rimColor: isBlackout ? '#FB923C' : '#93C5FD',
      };
    }
    case 's07_gagal_panen_pangan':
      return {
        primaryParticle: 'snow_heavy',
        frostIntensity: 0.65,
        lightingPreset: 'neutral',
        rimColor: '#E0F2FE',
      };
    case 's08_pipa_air_pecah':
      return {
        primaryParticle: 'cold_breath',
        frostIntensity: 0.72,
        lightingPreset: 'sunlit_left',
        rimColor: '#BAE6FD',
      };
    case 's09_minus_12_asap':
      return {
        primaryParticle: 'indoor_smoke_haze',
        frostIntensity: 0.86,
        lightingPreset: 'top_warm',
        rimColor: '#FB923C',
      };
    case 's10_plot_twist_banjir_bandang':
      return {
        primaryParticle: 'meltwater_splash',
        frostIntensity: Math.max(0, 0.35 - tSec * 0.25),
        lightingPreset: 'sunset_rim',
        rimColor: '#FEF08A',
      };
    case 's11_outro_cta_survival':
    default:
      return {
        primaryParticle: 'sparkles',
        frostIntensity: 0,
        lightingPreset: 'sunset_rim',
        rimColor: '#FEF08A',
      };
  }
}

function mapCharacterEmotion(emotion: string | undefined, beatProgress: number): CharacterMood {
  if (!emotion) return 'neutral';
  if (emotion === 'smirk_to_worried') {
    return beatProgress >= 0.5 ? 'worried' : 'smirk';
  }
  if (emotion === 'panic_to_worried') {
    return beatProgress >= 0.48 ? 'worried' : 'panic';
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

function alignSnowSubtitlesToWords(
  subtitles: SnowSubtitleCue[] | undefined,
  scene: SceneItem
): SnowSubtitleCue[] | undefined {
  const dlg = scene.dialogues[0];
  if (!dlg || !dlg.words || dlg.words.length === 0) return subtitles;

  const fps = 30;
  const dlgStartSec = dlg.startFrame / fps;
  const words = dlg.words;

  // Group actual spoken ElevenLabs words into 5-word chunks (breaking earlier on sentence punctuation)
  const chunks: typeof words[] = [];
  let current: typeof words = [];
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    current.push(w);
    const hasPauseStop = /[.,!?;:—]$/.test(w.text.trim()) && current.length >= 3;
    if (current.length >= 5 || hasPauseStop || i === words.length - 1) {
      chunks.push(current);
      current = [];
    }
  }

  return chunks.map((chunk, idx) => {
    const nextChunk = chunks[idx + 1];
    const startSec = dlgStartSec + chunk[0].startSec;
    const rawEnd = dlgStartSec + chunk[chunk.length - 1].endSec;
    const endSec = nextChunk
      ? Math.max(rawEnd, dlgStartSec + nextChunk[0].startSec - 0.02)
      : rawEnd + 0.15;

    const cleanText = chunk
      .map((w) => w.text.replace(/^[—\-–.,;:]+|[—–.,;:]+$/g, '').trim())
      .filter(Boolean)
      .join(' ');

    return {
      start_sec: Number(startSec.toFixed(3)),
      end_sec: Number(endSec.toFixed(3)),
      text: cleanText,
      highlight: [],
    };
  });
}

const SingleSaljuScene: React.FC<{
  scene: SceneItem;
  options: StudioOptions;
  transitionFrames: number;
  nextSceneBgmNull: boolean;
}> = ({ scene, options, transitionFrames, nextSceneBgmNull }) => {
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
  const beatLocalFrame = activeBeat ? Math.max(0, frame - activeBeat.startFrame) : frame;
  const beatLocalSec = activeBeat ? (frame - activeBeat.startFrame) / fps : frame / fps;
  const beatProgress = activeBeat
    ? Math.min(1, beatLocalFrame / Math.max(1, activeBeat.durationInFrames))
    : Math.min(1, frame / Math.max(1, scene.durationInFrames));

  const isTalking = Boolean(
    isBeatActive &&
      activeBeat &&
      activeBeat.words.some(
        (w) => beatLocalSec >= w.startSec - 0.02 && beatLocalSec <= w.endSec + 0.025
      )
  );

  const sceneKey = scene.scene_id ?? scene.id;
  const { zoom, camX, camY, tiltDeg } = computeDynamicCamera(
    scene.camera,
    frame,
    scene.durationInFrames
  );
  const atmo = getSceneAtmosphere(sceneKey, frame, fps, beatProgress);

  const farLayer = renderSaljuSceneLayer(sceneKey, {
    layer: 'far',
    frame,
    fps,
    durationInFrames: scene.durationInFrames,
  });
  const midLayer = renderSaljuSceneLayer(sceneKey, {
    layer: 'mid',
    frame,
    fps,
    durationInFrames: scene.durationInFrames,
  });
  const foreLayer = renderSaljuSceneLayer(sceneKey, {
    layer: 'fore',
    frame,
    fps,
    durationInFrames: scene.durationInFrames,
  });

  const snowChar =
    scene.mode !== 'NO_CHARACTER' && scene.character && 'preset_id' in scene.character
      ? scene.character
      : null;
  const charX = snowChar?.position?.x ?? 540;
  const charY = snowChar?.position?.y ?? 1180;
  const charScale = snowChar?.position?.scale ?? 1.06;
  const charFacing: 1 | -1 = snowChar?.position?.facing === 'left' || snowChar?.position?.facing === -1 ? -1 : 1;
  const charView =
    snowChar?.position?.facing === 'right' || snowChar?.position?.facing === 'left'
      ? 'side'
      : 'front';
  const charMood = mapCharacterEmotion(snowChar?.emotion, beatProgress);
  const charPose = (snowChar?.gesture ?? 'idle') as CharacterPose;

  const syncedSubtitles = alignSnowSubtitlesToWords(scene.subtitles, scene);
  const bgmDur = nextSceneBgmNull
    ? Math.max(1, scene.durationInFrames - transitionFrames)
    : scene.durationInFrames;

  return (
    <AbsoluteFill style={{ backgroundColor: '#1E293B', overflow: 'hidden' }}>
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

      {/* LAYER 2: MIDGROUND + PROPS + CHARACTER MC_ADIT (1.0x) */}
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
          {snowChar && (
            <AditReusableRig
              characterId="mc_adit"
              artStyle={snowChar.art_style ?? options.artStyle ?? 'ghibli_cel'}
              lightingPreset={atmo.lightingPreset}
              actor={{
                characterId: snowChar.preset_id,
                artStyle: snowChar.art_style ?? 'ghibli_cel',
                view: charView,
                facing: charFacing,
                x: charX,
                y: charY,
                scale: charScale * 1.18,
                mood: charMood,
                pose: charPose,
                headTilt: charPose === 'look_up_shield_head' ? -10 : 0,
              }}
              isTalking={isTalking}
              talkFrame={beatLocalFrame}
              beatIdx={beatIdx}
              beatProgress={beatProgress}
              rimColor={atmo.rimColor}
              uid={`salju_${sceneKey}_char`}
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
          filter: 'blur(2.5px)',
          pointerEvents: 'none',
        }}
      >
        <svg width="1080" height="1920" viewBox="0 0 1080 1920">
          {foreLayer}
        </svg>
      </div>

      {/* ATMOSPHERIC PARTICLES + FROST VIGNETTE */}
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        <ParticleSystem
          preset={atmo.primaryParticle}
          beatIdx={beatIdx}
          width={1080}
          height={1920}
          mouthX={charX + (charView === 'side' ? 42 * charFacing : 6)}
          mouthY={charY - 96 * charScale}
          frostIntensity={atmo.frostIntensity}
        />
        {atmo.secondaryParticle && (
          <ParticleSystem
            preset={atmo.secondaryParticle}
            beatIdx={beatIdx}
            width={1080}
            height={1920}
            mouthX={charX + (charView === 'side' ? 42 * charFacing : 6)}
            mouthY={charY - 96 * charScale}
          />
        )}
      </div>

      {/* SAFE-ZONE 9:16 SNOW SURVIVAL HUD */}
      <HudStatus
        timeBadge={scene.timeBadge ?? ''}
        hud={scene.snowHud ?? scene.hud}
        hudMode="snow_survival"
        enabled={options.showHud && !scene.hideHud}
        sceneDurationInFrames={scene.durationInFrames}
      />

      {/* SAFE-ZONE GOLDEN HIGHLIGHT KINETIC SUBTITLES */}
      <KineticSubtitle
        dialogue={isBeatActive ? activeBeat : undefined}
        snowSubtitles={syncedSubtitles}
        enabled={options.showSubtitles}
        variant="snow_9x16"
      />

      {/* AUDIO: CHAPTER GHIBLI BGM */}
      {scene.bgm && (
        <Sequence from={0} durationInFrames={bgmDur}>
          <Audio src={staticFile(`generated/sfx/${scene.bgm}.wav`)} volume={0.18} loop />
        </Sequence>
      )}

      {/* AUDIO: VOICEOVER + WINTER/SURVIVAL SFX */}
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
            const atFrame = Math.max(0, Math.min(scene.durationInFrames - 6, dlg.startFrame + offset));
            return (
              <Sequence
                key={`${idx}_evt_${eIdx}`}
                from={atFrame}
                durationInFrames={Math.max(10, scene.durationInFrames - atFrame)}
              >
                <Audio src={staticFile(`generated/sfx/${evt.file}.wav`)} volume={evt.volume ?? 0.65} />
              </Sequence>
            );
          })}
        </React.Fragment>
      ))}
    </AbsoluteFill>
  );
};

/**
 * Full-Screen Native 1080x1920 Studio Ghibli Composition for "Indonesia Turun Salju 1 Bulan"
 */
export const OneShotSalju9x16: React.FC<StudioOptions> = (options) => {
  const defaultTFrames = timeline.transitionFrames ?? 10;

  return (
    <AbsoluteFill style={{ backgroundColor: '#0F172A', overflow: 'hidden' }}>
      <TransitionSeries>
        {timeline.scenes.map((scene, idx) => {
          const tFrames = scene.transitionFrames ?? defaultTFrames;
          const nextScene = timeline.scenes[idx + 1];
          const nextSceneBgmNull = Boolean(nextScene && nextScene.bgm === null);
          return (
            <React.Fragment key={scene.scene_id ?? scene.id}>
              <TransitionSeries.Sequence durationInFrames={scene.durationInFrames}>
                <SingleSaljuScene
                  scene={scene}
                  options={options}
                  transitionFrames={tFrames}
                  nextSceneBgmNull={nextSceneBgmNull}
                />
              </TransitionSeries.Sequence>
              {idx < timeline.scenes.length - 1 && (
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
