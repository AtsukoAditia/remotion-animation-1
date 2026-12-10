import React from 'react';
import {
  AbsoluteFill,
  Audio,
  continueRender,
  delayRender,
  interpolate,
  Sequence,
  Series,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { z } from 'zod';
import timelineRaw from '../../productions/stickman/mlbb-role-dunia/timeline.json';
import wordsRaw from '../../productions/stickman/mlbb-role-dunia/audio/words.json';
import storylineRaw from '../../productions/stickman/mlbb-role-dunia/storyline.json';
import {
  ROLE_B2_PALETTE,
  ROLE_SFX_CUES,
} from '../../productions/stickman/mlbb-role-dunia/assets/rolePalette';
import {
  RoleB2SvgDefs,
  RoleHudSafeOverlay,
  RoleIvoryCaptions,
  RoleSubtitleCue,
} from '../../productions/stickman/mlbb-role-dunia/assets/B2RolePaperWorld';
import {
  RoleSceneProps,
  Scene01HookSistemDunia,
  Scene02RoamerPenyelamat,
  Scene03JunglerEksekutor,
  Scene04MarksmanSpotlight,
} from '../../productions/stickman/mlbb-role-dunia/assets/RoleScenes1to4';
import {
  Scene05ExpDanMidLaner,
  Scene06KebanggaanSemuaRole,
  Scene07OutroCtaKomen,
} from '../../productions/stickman/mlbb-role-dunia/assets/RoleScenes5to7';

interface WordTiming {
  w: string;
  s: number;
  e: number;
  sceneId: string;
}

const TIMELINE = timelineRaw as {
  fps: number;
  totalDurationSec: number;
  totalDurationInFrames: number;
  scenes: {
    sceneId: string;
    startSec: number;
    endSec: number;
    durationSec: number;
    startFrame: number;
    durationInFrames: number;
  }[];
  subtitles: RoleSubtitleCue[];
};

const STORYLINE = storylineRaw as {
  scenes: {
    scene_id: string;
    hud: {
      top_left: string;
      top_right: string;
      status_level?: 'gold' | 'emerald' | 'normal';
      floating_card?: {
        enabled: boolean;
        appear_at_sec: number;
        label: string;
        tone?: 'gold' | 'danger';
      };
    };
  }[];
};

const WORDS = wordsRaw as WordTiming[];

export const stickmanMlbbRoleDuniaSchema = z.object({
  showSubtitles: z.boolean(),
  showHud: z.boolean(),
  enablePaperGrain: z.boolean(),
});

export type StickmanMlbbRoleDuniaProps = z.infer<typeof stickmanMlbbRoleDuniaSchema>;

const RoleSoftCutVeil: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const inOpacity = interpolate(frame, [0, 3], [0.22, 0], { extrapolateRight: 'clamp' });
  const outOpacity = interpolate(
    frame,
    [Math.max(0, durationInFrames - 3), durationInFrames],
    [0, 0.22],
    { extrapolateLeft: 'clamp' }
  );
  const veil = Math.max(inOpacity, outOpacity);
  if (veil <= 0.01) return null;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: ROLE_B2_PALETTE.paperBg,
        opacity: veil,
        pointerEvents: 'none',
      }}
    />
  );
};

export const StickmanMlbbRoleDunia: React.FC<StickmanMlbbRoleDuniaProps> = ({
  showSubtitles = true,
  showHud = true,
  enablePaperGrain = true,
}) => {
  const frame = useCurrentFrame();
  const fps = TIMELINE.fps;
  const totalFrames = TIMELINE.totalDurationInFrames;
  const currentSec = frame / fps;

  const [fontHandle] = React.useState(() =>
    typeof window !== 'undefined' && 'FontFace' in window ? delayRender('Loading B2 Role fonts') : null
  );

  React.useEffect(() => {
    if (fontHandle === null) return;
    let cancelled = false;
    const caveat = new FontFace(
      'RoleCaveat',
      `url(${staticFile('previews/stickman/mlbb-role-dunia/Caveat.ttf')})`,
      { weight: '400 700' }
    );
    const noto = new FontFace(
      'RoleNoto',
      `url(${staticFile('previews/stickman/mlbb-role-dunia/NotoSans.ttf')})`,
      { weight: '400 800' }
    );
    Promise.all([caveat.load(), noto.load()])
      .then((loaded) => {
        if (!cancelled) {
          const fontSet = document.fonts as unknown as { add?: (face: FontFace) => void };
          loaded.forEach((f) => fontSet.add?.(f));
        }
      })
      .catch(() => undefined)
      .finally(() => continueRender(fontHandle));
    return () => {
      cancelled = true;
    };
  }, [fontHandle]);

  const isTalking = WORDS.some((w) => currentSec >= w.s - 0.02 && currentSec <= w.e + 0.02);

  // BGM ducks softly during VO speech AND drops extra low during whispered "Lucunya, di dunia ini..." (88.10 -> 90.25s)
  const baseBgm = interpolate(
    frame,
    [0, 20, totalFrames - 60, totalFrames],
    [0.04, 0.12, 0.12, 0.005],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  const voiceDuck = isTalking ? 0.65 : 1.0;
  const whisperDuck =
    currentSec >= 88.0 && currentSec <= 90.4
      ? interpolate(currentSec, [88.0, 88.35, 90.05, 90.4], [1.0, 0.18, 0.18, 1.0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 1.0;

  const activeSceneIdx = Math.max(
    0,
    TIMELINE.scenes.findIndex((s) => currentSec >= s.startSec && currentSec < s.endSec)
  );
  const activeSceneTl = TIMELINE.scenes[activeSceneIdx] ?? TIMELINE.scenes[TIMELINE.scenes.length - 1];
  const activeSceneStory = STORYLINE.scenes.find((s) => s.scene_id === activeSceneTl.sceneId);
  const sceneLocalSec = Math.max(0, currentSec - activeSceneTl.startSec);

  const sceneComponents: React.FC<RoleSceneProps>[] = [
    Scene01HookSistemDunia,
    Scene02RoamerPenyelamat,
    Scene03JunglerEksekutor,
    Scene04MarksmanSpotlight,
    Scene05ExpDanMidLaner,
    Scene06KebanggaanSemuaRole,
    Scene07OutroCtaKomen,
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: ROLE_B2_PALETTE.paperBg }}>
      <Series>
        {TIMELINE.scenes.map((sc, idx) => {
          const SceneComp = sceneComponents[idx];
          return (
            <Series.Sequence key={sc.sceneId} durationInFrames={sc.durationInFrames}>
              <AbsoluteFill>
                <svg width="1080" height="1920" viewBox="0 0 1080 1920">
                  <RoleB2SvgDefs />
                  <SceneComp isTalking={isTalking} />
                </svg>
                <RoleSoftCutVeil />
              </AbsoluteFill>
            </Series.Sequence>
          );
        })}
      </Series>

      {enablePaperGrain && (
        <AbsoluteFill
          style={{
            background:
              'radial-gradient(ellipse at 50% 45%, rgba(250, 245, 232, 0) 64%, rgba(28, 37, 65, 0.08) 100%)',
            pointerEvents: 'none',
            zIndex: 35,
          }}
        />
      )}

      {/* Mobile Safe-Zone HUD */}
      {showHud && activeSceneStory?.hud && (
        <RoleHudSafeOverlay
          topLeft={activeSceneStory.hud.top_left}
          topRight={activeSceneStory.hud.top_right}
          statusLevel={activeSceneStory.hud.status_level ?? 'gold'}
          floatingLabel={activeSceneStory.hud.floating_card?.label}
          floatingTone={activeSceneStory.hud.floating_card?.tone ?? 'gold'}
          showFloating={
            Boolean(activeSceneStory.hud.floating_card?.enabled) &&
            sceneLocalSec >= (activeSceneStory.hud.floating_card?.appear_at_sec ?? 0)
          }
        />
      )}

      {/* B2 Ivory Paper-Label Captions with Live Word-by-Word Sync */}
      <RoleIvoryCaptions
        cues={TIMELINE.subtitles}
        currentSec={currentSec}
        words={WORDS}
        enabled={showSubtitles}
      />

      {/* Master Audio (Zero-Regenerate ElevenLabs MP3) + Ducked B2 BGM + SFX */}
      <Audio src={staticFile('previews/stickman/mlbb-role-dunia/elevenlabs_vo.mp3')} volume={1.0} />
      <Audio
        src={staticFile('previews/stickman/mlbb-role-dunia/bgm_easy_lemon.wav')}
        volume={baseBgm * voiceDuck * whisperDuck}
      />

      {ROLE_SFX_CUES.map((cue, idx) => (
        <Sequence
          key={`${cue.file}_${idx}`}
          from={Math.round(cue.atSec * fps)}
          durationInFrames={Math.max(15, Math.round(cue.durationSec * fps))}
        >
          <Audio src={staticFile(cue.file)} volume={cue.volume} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
