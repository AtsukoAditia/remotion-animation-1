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
import subtitlesRaw from '../../productions/stickman/mlbb-rank-gaji/audio/subtitles.json';
import {
  B2_PALETTE,
  MLBB_FPS,
  MLBB_SCENES,
  MLBB_SFX_CUES,
  MLBB_TOTAL_FRAMES,
} from '../../productions/stickman/mlbb-rank-gaji/assets/b2Palette';
import {
  B2IvoryCaptions,
  B2SubtitleCue,
  B2SvgDefs,
} from '../../productions/stickman/mlbb-rank-gaji/assets/B2PaperWorld';
import {
  Scene01HookCvRank,
  Scene02PiramidaKastaGaji,
  Scene03InterviewHrd,
  Scene04DarkSystemDitolak,
  Scene05RapatDireksi,
} from '../../productions/stickman/mlbb-rank-gaji/assets/MlbbScenes1to5';
import {
  Scene06BudayaKantorJoki,
  Scene07ResetSeason,
  Scene08PlotTwistRealita,
  Scene09OutroCtaRank,
} from '../../productions/stickman/mlbb-rank-gaji/assets/MlbbScenes6to9';

const CUES = subtitlesRaw as B2SubtitleCue[];

export const stickmanMlbbRankGajiSchema = z.object({
  showSubtitles: z.boolean(),
  enablePaperGrain: z.boolean(),
});

export type StickmanMlbbRankGajiProps = z.infer<typeof stickmanMlbbRankGajiSchema>;

const B2FontStyles: React.FC = () => (
  <style>
    {`
      @font-face {
        font-family: 'B2Caveat';
        src: url('${staticFile('previews/stickman/mlbb-rank-gaji/Caveat.ttf')}') format('truetype');
        font-weight: 400 700;
        font-style: normal;
        font-display: block;
      }
      @font-face {
        font-family: 'B2NotoSans';
        src: url('${staticFile('previews/stickman/mlbb-rank-gaji/NotoSans.ttf')}') format('truetype');
        font-weight: 400 700;
        font-style: normal;
        font-display: block;
      }
    `}
  </style>
);

const B2SoftPaperCutVeil: React.FC = () => {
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
        backgroundColor: B2_PALETTE.paperBg,
        opacity: veil,
        pointerEvents: 'none',
      }}
    />
  );
};

export const StickmanMlbbRankGaji: React.FC<StickmanMlbbRankGajiProps> = ({
  showSubtitles = true,
  enablePaperGrain = true,
}) => {
  const frame = useCurrentFrame();
  const currentSec = frame / MLBB_FPS;
  const [fontHandle] = React.useState(() =>
    typeof window !== 'undefined' && 'FontFace' in window ? delayRender('Loading B2 fonts') : null
  );

  React.useEffect(() => {
    if (fontHandle === null) return;
    let cancelled = false;
    const caveat = new FontFace(
      'B2Caveat',
      `url(${staticFile('previews/stickman/mlbb-rank-gaji/Caveat.ttf')})`,
      { weight: '400 700' }
    );
    const noto = new FontFace(
      'B2NotoSans',
      `url(${staticFile('previews/stickman/mlbb-rank-gaji/NotoSans.ttf')})`,
      { weight: '400 700' }
    );
    Promise.all([caveat.load(), noto.load()])
      .then((loaded) => {
        if (!cancelled) {
          const fontSet = document.fonts as unknown as { add?: (face: FontFace) => void };
          loaded.forEach((f) => fontSet.add?.(f));
        }
      })
      .catch(() => undefined)
      .finally(() => {
        continueRender(fontHandle);
      });
    return () => {
      cancelled = true;
    };
  }, [fontHandle]);

  // Voiceover-friendly music bed with gentle duck during "dark system / ditolak" comic pause
  const baseBgm = interpolate(
    frame,
    [0, 24, MLBB_TOTAL_FRAMES - 75, MLBB_TOTAL_FRAMES],
    [0.03, 0.11, 0.11, 0.005],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );
  const comicDuck =
    currentSec >= 44.0 && currentSec <= 49.2
      ? interpolate(currentSec, [44.0, 44.4, 48.5, 49.2], [1.0, 0.35, 0.35, 1.0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 1.0;

  const sceneComponents: React.FC[] = [
    Scene01HookCvRank,
    Scene02PiramidaKastaGaji,
    Scene03InterviewHrd,
    Scene04DarkSystemDitolak,
    Scene05RapatDireksi,
    Scene06BudayaKantorJoki,
    Scene07ResetSeason,
    Scene08PlotTwistRealita,
    Scene09OutroCtaRank,
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: B2_PALETTE.paperBg }}>
      <B2FontStyles />

      {/* 9-Scene B2-Colorful Hand-Drawn Portrait Sequence */}
      <Series>
        {MLBB_SCENES.map((sceneSpec, idx) => {
          const SceneComp = sceneComponents[idx];
          return (
            <Series.Sequence key={sceneSpec.id} durationInFrames={sceneSpec.durationInFrames}>
              <AbsoluteFill>
                <svg width="1080" height="1920" viewBox="0 0 1080 1920">
                  <B2SvgDefs />
                  <SceneComp />
                </svg>
                <B2SoftPaperCutVeil />
              </AbsoluteFill>
            </Series.Sequence>
          );
        })}
      </Series>

      {/* Subtle Warm Vignette Keeping Paper Center Bright */}
      {enablePaperGrain && (
        <AbsoluteFill
          style={{
            background:
              'radial-gradient(ellipse at 50% 45%, rgba(242, 236, 224, 0) 64%, rgba(47, 42, 37, 0.08) 100%)',
            pointerEvents: 'none',
            zIndex: 35,
          }}
        />
      )}

      {/* B2 Portrait Compact Ivory Paper-Label Captions */}
      <B2IvoryCaptions cues={CUES} currentSec={currentSec} enabled={showSubtitles} />

      {/* Master Audio Stems: Indonesian VO + Warm Room Air + Easy Lemon B2 Bed + Action SFX */}
      <Audio src={staticFile('previews/stickman/mlbb-rank-gaji/vo.wav')} volume={1.0} />
      <Audio src={staticFile('previews/stickman/mlbb-rank-gaji/ambience_room_warm.wav')} volume={0.18} />
      <Audio src={staticFile('previews/stickman/mlbb-rank-gaji/bgm_easy_lemon.wav')} volume={baseBgm * comicDuck} />

      {MLBB_SFX_CUES.map((cue, idx) => (
        <Sequence
          key={`${cue.file}_${idx}`}
          from={Math.round(cue.atSec * MLBB_FPS)}
          durationInFrames={Math.max(15, Math.round(cue.durationSec * MLBB_FPS))}
        >
          <Audio src={staticFile(cue.file)} volume={cue.volume} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
