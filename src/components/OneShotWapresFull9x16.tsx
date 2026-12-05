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
import timelineRaw from '../generated/timeline_oneshot_wapres.json';
import { StudioOptions } from '../MainVideo';
import { isWapresHud, SceneItem, TimelineData } from '../types';
import { GhibliKineticCaptions, GhibliTitleBadge, WordEntry } from './pulauNegara/GhibliCaptions';
import { WapresFullNativeScene } from './wapresFull9x16/WapresFullScenes';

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

const SingleWapresFullScene: React.FC<{
  scene: SceneItem;
  transitionFrames: number;
  nextSceneBgmNull: boolean;
  uidPrefix: string;
}> = ({ scene, transitionFrames, nextSceneBgmNull, uidPrefix }) => {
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

  const bgmDur = nextSceneBgmNull
    ? Math.max(1, scene.durationInFrames - transitionFrames)
    : scene.durationInFrames;

  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <WapresFullNativeScene
        scene={scene}
        isTalking={isTalking}
        talkFrame={beatLocalFrame}
        beatIdx={beatIdx}
        beatProgress={beatProgress}
        uidPrefix={uidPrefix}
      />

      {/* BGM */}
      {scene.bgm && (
        <Sequence from={0} durationInFrames={bgmDur}>
          <Audio src={staticFile(`generated/sfx/${scene.bgm}.wav`)} volume={0.18} loop />
        </Sequence>
      )}

      {/* VO + SFX */}
      {scene.dialogues.map((dlg, idx) => (
        <Sequence key={idx} from={dlg.startFrame} durationInFrames={dlg.durationInFrames}>
          {dlg.audioFile ? (
            <Audio src={staticFile(dlg.audioFile)} volume={dlg.audioVolume ?? 1.0} />
          ) : null}
          {dlg.sfx ? (
            <Audio
              src={staticFile(`generated/sfx/${dlg.sfx}.wav`)}
              volume={dlg.sfxVolume ?? 0.5}
            />
          ) : null}
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

/**
 * Native 1080x1920 Full-Screen Studio Ghibli Composition for OneShot Wapres
 * Matched to Stickman-PulauNegara format: zero black bars, minimal informative HUD,
 * and daylight Ghibli kinetic captions.
 */
export const OneShotWapresFull9x16: React.FC<StudioOptions> = (options) => {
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

  const wapresHud = activeScene && isWapresHud(activeScene.hud) ? activeScene.hud : null;
  const livePrivacy = wapresHud
    ? Math.round(
        interpolate(
          sceneLocalFrame,
          [
            Math.round(activeScene.durationInFrames * 0.14),
            Math.max(
              Math.round(activeScene.durationInFrames * 0.14) + 1,
              Math.round(activeScene.durationInFrames * 0.84)
            ),
          ],
          [wapresHud.privacy, wapresHud.privacyEnd ?? wapresHud.privacy],
          { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
        )
      )
    : 100;
  const privacyColor =
    livePrivacy > 50 ? '#4ADE80' : livePrivacy >= 20 ? '#FACC15' : '#EF4444';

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
                <SingleWapresFullScene
                  scene={scene}
                  transitionFrames={tFrames}
                  nextSceneBgmNull={nextSceneBgmNull}
                  uidPrefix="wp_full_"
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

      {/* Top-left minimal Ghibli title badge */}
      <GhibliTitleBadge
        lines={[activeScene?.timeBadge ?? 'JADI WAPRES?', '@andaikanmisalnya']}
        visible={true}
      />

      {/* Top-right compact Wapres status pill */}
      {options.showHud && wapresHud && (
        <div
          style={{
            position: 'absolute',
            top: 46,
            right: 40,
            background: 'rgba(15, 23, 42, 0.82)',
            border: '2px solid rgba(254, 240, 138, 0.65)',
            borderRadius: 16,
            padding: '10px 18px',
            color: '#F8FAFC',
            fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif',
            fontSize: 18,
            fontWeight: 900,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-end',
            gap: 4,
            boxShadow: '0 8px 24px rgba(15, 23, 42, 0.35)',
          }}
        >
          <span style={{ color: '#FACC15', letterSpacing: 0.6 }}>{wapresHud.status}</span>
          <span style={{ fontSize: 15 }}>
            PRIVASI:{' '}
            <b style={{ color: privacyColor }}>{livePrivacy}%</b>
          </span>
        </div>
      )}

      {/* Daylight Ghibli Kinetic Captions */}
      {options.showSubtitles && <GhibliKineticCaptions words={ALL_WORDS} />}
    </AbsoluteFill>
  );
};
