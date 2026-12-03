import React from 'react';
import {
  AbsoluteFill,
  Audio,
  interpolate,
  Sequence,
  Series,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { z } from 'zod';
import wordsRaw from '../../productions/stickman/pulau-negara/audio/words_new.json';
import { GhibliKineticCaptions, GhibliTitleBadge, WordEntry } from './pulauNegara/GhibliCaptions';
import {
  FPS,
  GHIBLI_PALETTE,
  GHIBLI_SCENES,
  TOTAL_FRAMES,
} from './pulauNegara/ghibliPalette';
import {
  AgrariaGouacheMapScene,
  HookStudyScene,
  MontevideoChartScene,
  TropicalParadiseScene,
} from './pulauNegara/PulauNegaraScenes1to4';
import {
  ImmigrationCounterScene,
  OutroGhibliScene,
  SealandCoastalScene,
  SunsetPatrolScene,
} from './pulauNegara/PulauNegaraScenes5to8';

const WORDS = wordsRaw as WordEntry[];

export const stickmanPulauNegaraSchema = z.object({
  showSubtitles: z.boolean(),
  showTitle: z.boolean(),
  enableLighting: z.boolean(),
});

export type StickmanPulauNegaraProps = z.infer<typeof stickmanPulauNegaraSchema>;

interface SfxCue {
  file: string;
  atSec: number;
  durationSec: number;
  volume: number;
}

const GHIBLI_SFX_CUES: SfxCue[] = [
  { file: 'generated/sfx/pop.wav', atSec: 1.3, durationSec: 0.2, volume: 0.42 },
  { file: 'previews/stickman/pulau-negara/sfx_paper_stamp.wav', atSec: 3.68, durationSec: 0.55, volume: 0.7 },
  { file: 'generated/sfx/whoosh.wav', atSec: 5.45, durationSec: 0.48, volume: 0.34 },
  { file: 'previews/stickman/pulau-negara/sfx_ocean_breeze.wav', atSec: 5.5, durationSec: 4.2, volume: 0.48 },
  { file: 'previews/stickman/pulau-negara/sfx_flag_plant.wav', atSec: 8.95, durationSec: 0.65, volume: 0.62 },
  { file: 'generated/sfx/whoosh.wav', atSec: 12.55, durationSec: 0.48, volume: 0.32 },
  { file: 'previews/stickman/pulau-negara/sfx_paper_stamp.wav', atSec: 21.47, durationSec: 0.55, volume: 0.64 },
  { file: 'generated/sfx/switch_click.wav', atSec: 24.0, durationSec: 0.4, volume: 0.45 },
  { file: 'generated/sfx/whoosh.wav', atSec: 28.75, durationSec: 0.48, volume: 0.32 },
  { file: 'generated/sfx/ding.wav', atSec: 36.8, durationSec: 0.7, volume: 0.45 },
  { file: 'generated/sfx/ding.wav', atSec: 37.55, durationSec: 0.7, volume: 0.45 },
  { file: 'generated/sfx/ding.wav', atSec: 38.35, durationSec: 0.7, volume: 0.45 },
  { file: 'previews/stickman/pulau-negara/sfx_paper_flutter.wav', atSec: 40.45, durationSec: 1.4, volume: 0.64 },
  { file: 'generated/sfx/whoosh.wav', atSec: 42.55, durationSec: 0.48, volume: 0.32 },
  { file: 'previews/stickman/pulau-negara/sfx_paper_stamp.wav', atSec: 44.5, durationSec: 0.55, volume: 0.72 },
  { file: 'previews/stickman/pulau-negara/sfx_ocean_breeze.wav', atSec: 50.85, durationSec: 4.2, volume: 0.5 },
  { file: 'generated/sfx/birds_forest.wav', atSec: 52.2, durationSec: 3.0, volume: 0.28 },
  { file: 'generated/sfx/whoosh.wav', atSec: 62.2, durationSec: 0.48, volume: 0.34 },
  { file: 'previews/stickman/pulau-negara/sfx_harbor_horn.wav', atSec: 67.1, durationSec: 2.5, volume: 0.58 },
  { file: 'generated/sfx/whoosh.wav', atSec: 73.15, durationSec: 0.48, volume: 0.3 },
  { file: 'generated/sfx/wind_chime_peaceful.wav', atSec: 73.4, durationSec: 3.5, volume: 0.32 },
  { file: 'generated/sfx/ding.wav', atSec: 78.2, durationSec: 0.7, volume: 0.28 },
];

const GhibliSceneCutTransition: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const inOpacity = interpolate(frame, [0, 3], [0.28, 0], { extrapolateRight: 'clamp' });
  const outOpacity = interpolate(
    frame,
    [Math.max(0, durationInFrames - 3), durationInFrames],
    [0, 0.28],
    { extrapolateLeft: 'clamp' }
  );
  const veil = Math.max(inOpacity, outOpacity);
  if (veil <= 0.01) return null;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#FFFBEB',
        opacity: veil,
        pointerEvents: 'none',
      }}
    />
  );
};

export const StickmanPulauNegara: React.FC<StickmanPulauNegaraProps> = ({
  showSubtitles = true,
  showTitle = true,
  enableLighting = true,
}) => {
  const frame = useCurrentFrame();

  // Bright coastal Ghibli underscore gently fades in & out cleanly
  const bgmVolume = interpolate(frame, [0, 20, TOTAL_FRAMES - 65, TOTAL_FRAMES], [0.06, 0.22, 0.22, 0.01], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const sceneComponents = [
    HookStudyScene,
    TropicalParadiseScene,
    AgrariaGouacheMapScene,
    MontevideoChartScene,
    ImmigrationCounterScene,
    SealandCoastalScene,
    SunsetPatrolScene,
    OutroGhibliScene,
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: GHIBLI_PALETTE.skyCobalt }}>
      {/* Visual 8-Scene A8 Studio Ghibli Sequence */}
      <Series>
        {GHIBLI_SCENES.map((sceneSpec, idx) => {
          const SceneComp = sceneComponents[idx];
          return (
            <Series.Sequence key={sceneSpec.id} durationInFrames={sceneSpec.durationInFrames}>
              <AbsoluteFill>
                <SceneComp enableLighting={enableLighting} />
                <GhibliSceneCutTransition />
              </AbsoluteFill>
            </Series.Sequence>
          );
        })}
      </Series>

      {/* Soft Sunlit Warm Edge Framing (never darkens scene) */}
      {enableLighting && (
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
        lines={['BELI 1 PULAU KOSONG', 'BIKIN NEGARA SENDIRI?']}
        visible={showTitle}
      />

      {/* High-Legibility Daylight Subtitles inside 9:16 Safe Zone */}
      <GhibliKineticCaptions words={WORDS} enabled={showSubtitles} />

      {/* Master Audio Timeline: VO + Sunny Coastal Ghibli BGM + Adventure SFX */}
      <Audio src={staticFile('previews/stickman/pulau-negara/vo.wav')} volume={1.0} />
      <Audio src={staticFile('previews/stickman/pulau-negara/ghibli_coastal_bgm.wav')} volume={bgmVolume} />

      {GHIBLI_SFX_CUES.map((cue, idx) => (
        <Sequence
          key={`${cue.file}_${idx}`}
          from={Math.round(cue.atSec * FPS)}
          durationInFrames={Math.max(15, Math.round(cue.durationSec * FPS))}
        >
          <Audio src={staticFile(cue.file)} volume={cue.volume} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
