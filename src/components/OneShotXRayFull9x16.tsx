import React from 'react';
import {
  AbsoluteFill,
  Audio,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { TransitionSeries, linearTiming } from '@remotion/transitions';
import { fade } from '@remotion/transitions/fade';
import timelineRaw from '../generated/timeline_oneshot_tembus_pandang.json';
import { StudioOptions } from '../MainVideo';
import { isXRayCuanHud, SceneItem, TimelineData } from '../types';
import { computeXRaySuspicion } from './HudStatus';
import { GhibliKineticCaptions, GhibliTitleBadge, WordEntry } from './pulauNegara/GhibliCaptions';
import { XRayFullNativeScene } from './xrayFull9x16/XRayFullScenes';

const timeline = timelineRaw as unknown as TimelineData;

function buildAbsoluteWords(tl: TimelineData): WordEntry[] {
  const result: WordEntry[] = [];
  const fps = tl.fps || 30;
  const defaultTFrames = tl.transitionFrames ?? 10;
  let sceneStartFrame = 0;
  let lineCounter = 0;

  for (let sIdx = 0; sIdx < tl.scenes.length; sIdx++) {
    const scene = tl.scenes[sIdx];
    const tFrames = scene.transitionFrames ?? defaultTFrames;

    for (const dlg of scene.dialogues) {
      const lineStartSec = (sceneStartFrame + dlg.startFrame) / fps;
      for (const w of dlg.words) {
        result.push({
          w: w.text,
          s: lineStartSec + w.startSec,
          e: lineStartSec + w.endSec,
          line: lineCounter,
        });
      }
      lineCounter += 1;
    }

    sceneStartFrame += scene.durationInFrames - (sIdx < tl.scenes.length - 1 ? tFrames : 0);
  }

  return result;
}

const ALL_WORDS = buildAbsoluteWords(timeline);

const SingleFullScene: React.FC<{
  scene: SceneItem;
  transitionFrames: number;
  nextSceneBgmNull: boolean;
  enableLighting: boolean;
  uidPrefix: string;
}> = ({ scene, transitionFrames, nextSceneBgmNull, enableLighting, uidPrefix }) => {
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
  const beatLocalFrame = Math.max(0, frame - activeBeat.startFrame);
  const beatLocalSec = (frame - activeBeat.startFrame) / fps;
  const beatProgress = Math.min(1, beatLocalFrame / Math.max(1, activeBeat.durationInFrames));
  const isTalking =
    isBeatActive &&
    activeBeat.words.some(
      (w) => beatLocalSec >= w.startSec - 0.02 && beatLocalSec <= w.endSec + 0.025
    );

  const liveSuspicion = isXRayCuanHud(scene.hud)
    ? computeXRaySuspicion(scene.hud, frame, scene.durationInFrames)
    : 0;

  const bgmDur = nextSceneBgmNull
    ? Math.max(1, scene.durationInFrames - transitionFrames)
    : scene.durationInFrames;

  return (
    <AbsoluteFill>
      <XRayFullNativeScene
        scene={scene}
        isTalking={isTalking}
        talkFrame={beatLocalFrame}
        beatIdx={beatIdx}
        beatProgress={beatProgress}
        liveSuspicion={liveSuspicion}
        enableLighting={enableLighting}
        uidPrefix={uidPrefix}
      />

      {scene.bgm && (
        <Sequence from={0} durationInFrames={bgmDur}>
          <Audio src={staticFile(`generated/sfx/${scene.bgm}.wav`)} volume={0.16} loop />
        </Sequence>
      )}

      {scene.dialogues.map((dlg, idx) => (
        <Sequence key={idx} from={dlg.startFrame} durationInFrames={dlg.durationInFrames}>
          {dlg.audioFile ? (
            <Audio src={staticFile(dlg.audioFile)} volume={dlg.audioVolume ?? 1.0} />
          ) : null}
          {dlg.sfx ? (
            <Audio
              src={staticFile(`generated/sfx/${dlg.sfx}.wav`)}
              volume={dlg.sfxVolume ?? 0.42}
            />
          ) : null}
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

/**
 * Native 1080x1920 Full-Screen Studio Ghibli + X-Ray Vision Composition
 * Matched to Stickman-PulauNegara format: zero black bars, native 9:16 composition
 * per scene, minimal informative text, and daylight Ghibli captions.
 */
export const OneShotXRayFull9x16: React.FC<StudioOptions> = (options) => {
  const frame = useCurrentFrame();
  const defaultTFrames = timeline.transitionFrames ?? 10;

  let cursor = 0;
  let activeScene = timeline.scenes[0];
  let sceneLocalFrame = 0;
  for (let i = 0; i < timeline.scenes.length; i++) {
    const sc = timeline.scenes[i];
    const tFrames = sc.transitionFrames ?? defaultTFrames;
    const netEnd = cursor + sc.durationInFrames - (i < timeline.scenes.length - 1 ? tFrames : 0);
    if (frame < netEnd || i === timeline.scenes.length - 1) {
      activeScene = sc;
      sceneLocalFrame = Math.max(0, frame - cursor);
      break;
    }
    cursor = netEnd;
  }

  const xrayHud = activeScene && isXRayCuanHud(activeScene.hud) ? activeScene.hud : null;
  const suspicion = xrayHud
    ? computeXRaySuspicion(xrayHud, sceneLocalFrame, activeScene.durationInFrames)
    : 0;
  const suspicionColor =
    suspicion <= 10 ? '#4ADE80' : suspicion <= 40 ? '#FACC15' : '#EF4444';

  return (
    <AbsoluteFill style={{ backgroundColor: '#1D6FA5', overflow: 'hidden' }}>
      <TransitionSeries>
        {timeline.scenes.map((scene, idx) => {
          const tFrames = scene.transitionFrames ?? defaultTFrames;
          const nextScene = timeline.scenes[idx + 1];
          const nextSceneBgmNull = Boolean(nextScene && nextScene.bgm === null);
          return (
            <React.Fragment key={scene.id}>
              <TransitionSeries.Sequence durationInFrames={scene.durationInFrames}>
                <SingleFullScene
                  scene={scene}
                  transitionFrames={tFrames}
                  nextSceneBgmNull={nextSceneBgmNull}
                  enableLighting={options.enableLighting}
                  uidPrefix={`xray_full_${idx}_`}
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

      {/* Soft Sunlit Warm Edge Framing (matches Stickman-PulauNegara) */}
      {options.enableLighting && (
        <AbsoluteFill
          style={{
            background:
              'radial-gradient(ellipse at 50% 44%, rgba(255, 251, 235, 0) 60%, rgba(15, 23, 42, 0.16) 100%)',
            pointerEvents: 'none',
            zIndex: 30,
          }}
        />
      )}

      {/* Persistent Upper-Left Pure-White Outlined Title */}
      <GhibliTitleBadge
        lines={['MATA TEMBUS PANDANG?', 'CARA KAYA DIAM-DIAM!']}
        visible={true}
      />

      {/* Minimal Compact Cuan / Suspicion Pill */}
      {options.showHud && xrayHud && (
        <div
          style={{
            position: 'absolute',
            top: 96,
            right: 54,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '8px 16px',
            borderRadius: 999,
            backgroundColor: 'rgba(15, 23, 42, 0.72)',
            border: '2px solid rgba(56, 189, 248, 0.48)',
            color: '#F8FAFC',
            fontSize: 20,
            fontWeight: 900,
            fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif',
            pointerEvents: 'none',
            zIndex: 42,
          }}
        >
          <span style={{ color: '#FACC15' }}>{xrayHud.cuan}</span>
          <span style={{ opacity: 0.35 }}>|</span>
          <span style={{ color: suspicionColor }}>{suspicion}%</span>
        </div>
      )}

      {/* High-Legibility Daylight Subtitles inside 9:16 Safe Zone */}
      <GhibliKineticCaptions words={ALL_WORDS} enabled={options.showSubtitles} />
    </AbsoluteFill>
  );
};
