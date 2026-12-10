import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import timelineRaw from '../generated/timeline_berhentiin_waktu_10menit.json';
import { CharacterMood, CharacterPose } from '../types';
import {
  AditReusableRig,
  CharacterLightingPreset,
} from './characters/AditReusableRig';
import { BerhentiinWaktuGhibliLayer } from './backgrounds/ghibli/BerhentiinWaktuGhibliScenes';
import { KineticSubtitle } from './KineticSubtitle';
import { ParticleSystem } from './ParticleSystem';
import { SceneCameraSpec } from './three_ghibli/TimeStop3DScenes';

export interface BerhentiinSceneItem {
  id: string;
  scene_id: string;
  chapter: number;
  mode: string;
  startFrame: number;
  endFrame: number;
  durationInFrames: number;
  voOffsetSec: number;
  audioDurationSec: number;
  hud: {
    left: string;
    right: string;
    center: string | null;
  };
  camera: SceneCameraSpec;
  props: string[];
  character: {
    preset?: string;
    emotion?: string;
    gesture?: string;
  } | null;
  npcs: string[];
  subtitles: {
    start_sec: number;
    end_sec: number;
    text: string;
    highlight: string[];
  }[];
  words: {
    text: string;
    startSec: number;
    endSec: number;
  }[];
  bgmFile: string;
  sfxEvents: {
    file: string;
    startFrame: number;
    volume: number;
  }[];
}

const timeline = timelineRaw as {
  fps: number;
  width: number;
  height: number;
  voMasterFile: string;
  totalDurationInFrames: number;
  scenes: BerhentiinSceneItem[];
};

function mapMood(sceneId: string): CharacterMood {
  switch (sceneId) {
    case 'S1':
      return 'shock';
    case 'S2':
      return 'smirk';
    case 'S4':
    case 'S6':
      return 'happy';
    case 'S8':
      return 'worried';
    case 'S10':
    case 'S12':
      return 'panic';
    case 'S11':
    case 'S13':
      return 'worried';
    default:
      return 'neutral';
  }
}

function mapPose(sceneId: string): CharacterPose {
  switch (sceneId) {
    case 'S4':
    case 'S12':
      return 'walk';
    case 'S6':
      return 'thumbs_up';
    case 'S11':
      return 'wave';
    default:
      return 'idle';
  }
}

function mapLighting(sceneId: string): CharacterLightingPreset {
  if (sceneId === 'S1' || sceneId === 'S7' || sceneId === 'S8') return 'sunset_rim';
  if (sceneId === 'S2' || sceneId === 'S4' || sceneId === 'S6') return 'sunlit_left';
  if (sceneId === 'S10' || sceneId === 'S13') return 'top_warm';
  return 'neutral';
}

const SceneRenderLayer: React.FC<{ scene: BerhentiinSceneItem }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();

  const localSec = frame / fps;
  const isTalking = scene.words.some(
    (w) => localSec >= w.startSec - 0.04 && localSec <= w.endSec + 0.04
  );

  const prog = frame / Math.max(1, scene.durationInFrames);
  const sp = spring({ frame, fps, config: { damping: 14, stiffness: 140 } });

  // Deterministic camera parallax transforms
  let zoom = 1.0;
  let panX = Math.sin(frame * 0.03) * 6;
  let panY = Math.cos(frame * 0.025) * 4;
  if (scene.camera.move === 'smash_zoom_in') {
    zoom = interpolate(sp, [0, 1], [1.0, 1.09]);
  } else if (scene.camera.move === 'slow_push_in' || scene.camera.move === 'slow_zoom_in') {
    zoom = interpolate(prog, [0, 1], [1.0, 1.12]);
  } else if (scene.camera.move === 'pan_right_to_left_parallax') {
    panX = interpolate(prog, [0, 1], [70, -70]);
  } else if (scene.camera.move === 'side_tracking_fast') {
    panX = interpolate(prog, [0, 1], [-80, 80]);
  }

  const hudSpring = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 180 },
  });

  const uiScale = width / 1080;

  return (
    <AbsoluteFill style={{ backgroundColor: '#090D16', overflow: 'hidden' }}>
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: 1080,
          height: 1920,
          transform: `scale(${uiScale})`,
          transformOrigin: 'top left',
        }}
      >
        {/* LAYER 1: FAR PARALLAX (0.32x) */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            transform: `translate(${panX * 0.32}px, ${panY * 0.32}px) scale(${1 + (zoom - 1) * 0.55})`,
            transformOrigin: 'center center',
          }}
        >
          <svg width="1080" height="1920" viewBox="0 0 1080 1920">
            <BerhentiinWaktuGhibliLayer
              sceneId={scene.scene_id}
              layer="far"
              frame={frame}
              fps={fps}
              durationInFrames={scene.durationInFrames}
            />
          </svg>
        </div>

        {/* LAYER 2: MIDGROUND + MC_ADIT (1.0x) */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            transform: `translate(${panX}px, ${panY}px) scale(${zoom})`,
            transformOrigin: 'center center',
          }}
        >
          <svg width="1080" height="1920" viewBox="0 0 1080 1920">
            <BerhentiinWaktuGhibliLayer
              sceneId={scene.scene_id}
              layer="mid"
              frame={frame}
              fps={fps}
              durationInFrames={scene.durationInFrames}
            />
          </svg>

          {scene.mode === 'WITH_CHARACTER' && (
            <svg
              width="1080"
              height="1920"
              viewBox="0 0 1080 1920"
              style={{
                position: 'absolute',
                inset: 0,
                pointerEvents: 'none',
              }}
            >
              <AditReusableRig
                characterId="mc_adit"
                artStyle="ghibli_cel"
                lightingPreset={mapLighting(scene.scene_id)}
                isTalking={isTalking}
                talkFrame={frame}
                beatIdx={0}
                beatProgress={prog}
                actor={{
                  view: 'front',
                  facing: 1,
                  mood: mapMood(scene.scene_id),
                  pose: mapPose(scene.scene_id),
                  x: 540 + (scene.scene_id === 'S4' ? Math.sin(prog * Math.PI * 2) * 120 : 0),
                  y: scene.scene_id === 'S12' && prog >= 0.68 ? 1050 : 1235,
                  scale: 1.38,
                  lookX: 0,
                  lookY: 0,
                }}
              />
            </svg>
          )}
        </div>

        {/* LAYER 3: FOREGROUND PARALLAX (1.55x + soft blur) */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            transform: `translate(${panX * 1.55}px, ${panY * 1.35}px) scale(${1 + (zoom - 1) * 1.25})`,
            transformOrigin: 'center center',
            filter: 'blur(2.5px)',
            pointerEvents: 'none',
          }}
        >
          <svg width="1080" height="1920" viewBox="0 0 1080 1920">
            <BerhentiinWaktuGhibliLayer
              sceneId={scene.scene_id}
              layer="fore"
              frame={frame}
              fps={fps}
              durationInFrames={scene.durationInFrames}
            />
          </svg>
        </div>

        {/* PARTICLES */}
        <ParticleSystem
          preset={
            scene.scene_id === 'S3' || scene.scene_id === 'S11'
              ? 'sparkles'
              : scene.scene_id === 'S10' || scene.scene_id === 'S13'
              ? 'fireflies'
              : 'dust'
          }
          beatIdx={0}
          width={1080}
          height={1920}
        />

        {/* VIGNETTE */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            background:
              scene.scene_id === 'S3' || scene.scene_id === 'S11'
                ? 'radial-gradient(circle at center, transparent 58%, rgba(56,189,248,0.22) 100%)'
                : 'radial-gradient(circle at center, transparent 60%, rgba(9,13,22,0.42) 100%)',
          }}
        />

        {/* TOP SAFE ZONE HUD */}
        <div
          style={{
            position: 'absolute',
            top: 144,
            left: 90,
            right: 90,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 16,
          }}
        >
          <div
            style={{
              backgroundColor: 'rgba(15, 23, 42, 0.8)',
              border: '2px solid rgba(254, 243, 199, 0.45)',
              borderRadius: 999,
              padding: '10px 22px',
              color: '#FEF3C7',
              fontFamily: 'system-ui, -apple-system, sans-serif',
              fontSize: 24,
              fontWeight: 800,
              letterSpacing: 0.6,
            }}
          >
            {scene.hud.left}
          </div>
          <div
            style={{
              backgroundColor: scene.hud.right.includes('⚠')
                ? 'rgba(185, 28, 28, 0.88)'
                : 'rgba(30, 58, 138, 0.85)',
              border: '2px solid rgba(250, 204, 21, 0.75)',
              borderRadius: 999,
              padding: '10px 24px',
              color: '#FACC15',
              fontFamily: 'system-ui, -apple-system, sans-serif',
              fontSize: 26,
              fontWeight: 900,
            }}
          >
            {scene.hud.right}
          </div>
        </div>

        {/* CENTER INFO CARD */}
        {scene.hud.center && (
          <div
            style={{
              position: 'absolute',
              top: 220,
              left: 90,
              right: 90,
              display: 'flex',
              justifyContent: 'center',
              transform: `scale(${0.86 + hudSpring * 0.14})`,
              opacity: hudSpring,
            }}
          >
            <div
              style={{
                backgroundColor: 'rgba(255, 251, 235, 0.94)',
                border: '3px solid #1C1917',
                borderRadius: 18,
                padding: '10px 28px',
                color: '#1C1917',
                fontFamily: 'system-ui, -apple-system, sans-serif',
                fontSize: 28,
                fontWeight: 900,
                boxShadow: '0 8px 0 rgba(30, 58, 138, 0.28)',
              }}
            >
              {scene.hud.center}
            </div>
          </div>
        )}

        {/* KARAOKE SUBTITLES */}
        <KineticSubtitle
          snowSubtitles={scene.subtitles}
          enabled
          variant="snow_9x16"
        />
      </div>

      {/* CHAPTER BGM */}
      <Audio src={staticFile(scene.bgmFile)} volume={0.14} loop />

      {/* LAYERED SFX */}
      {scene.sfxEvents.map((sfx, idx) => (
        <Sequence key={`${sfx.file}_${idx}`} from={sfx.startFrame} durationInFrames={60}>
          <Audio src={staticFile(sfx.file)} volume={sfx.volume} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export const OneShotBerhentiinWaktu: React.FC<{ maxScenes?: number }> = ({
  maxScenes,
}) => {
  const scenesToRender = maxScenes
    ? timeline.scenes.slice(0, maxScenes)
    : timeline.scenes;

  return (
    <AbsoluteFill style={{ backgroundColor: '#090D16' }}>
      {scenesToRender.map((scene) => (
        <Sequence
          key={scene.scene_id}
          from={scene.startFrame}
          durationInFrames={scene.durationInFrames}
        >
          <SceneRenderLayer scene={scene} />
        </Sequence>
      ))}

      {/* CONTINUOUS UNBROKEN MASTER VOICEOVER TRACK */}
      <Audio src={staticFile(timeline.voMasterFile)} volume={1.0} />
    </AbsoluteFill>
  );
};

export const OneShotBerhentiinWaktuPreviewC1: React.FC = () => (
  <OneShotBerhentiinWaktu maxScenes={3} />
);
