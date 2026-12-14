import React from 'react';
import {
  AbsoluteFill,
  Audio,
  OffthreadVideo,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { z } from 'zod';
import wordsRaw from '../../productions/animation/jalan-berlubang/audio/vo.words.json';
import {
  Scene01DryRoadJedugg,
  Scene02RainyMuddyRoad,
  Scene04IndonesianFactors,
  Scene05OutroSummary,
} from '../../productions/animation/jalan-berlubang/scenes/IndonesianRoadScenes';
import { SkillWordStamp } from './SkillReelComposition';

export const jalanBerlubangSchema = z.object({
  showSubtitles: z.boolean(),
});

export type JalanBerlubangProps = z.infer<typeof jalanBerlubangSchema>;

interface WordWithLine extends SkillWordStamp {
  line?: number;
}

const WORDS = wordsRaw as WordWithLine[];

interface WordGroup {
  startSec: number;
  endSec: number;
  words: WordWithLine[];
}

function buildSubtitleGroups(words: WordWithLine[]): WordGroup[] {
  const groups: WordGroup[] = [];
  let i = 0;
  while (i < words.length) {
    const chunk: WordWithLine[] = [];
    const currentLine = words[i].line;
    while (i < words.length && chunk.length < 4 && words[i].line === currentLine) {
      chunk.push(words[i]);
      i++;
    }
    if (chunk.length > 0) {
      groups.push({
        startSec: chunk[0].s,
        endSec: chunk[chunk.length - 1].e,
        words: chunk,
      });
    }
  }
  return groups;
}

const SUBTITLE_GROUPS = buildSubtitleGroups(WORDS);

const WordSyncedSubtitles: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = (frame + 0.3) / fps;

  const activeGroup =
    SUBTITLE_GROUPS.find((g) => sec >= g.startSec && sec <= g.endSec + 0.14) ??
    undefined;

  if (!activeGroup) return null;

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 240,
        left: 64,
        right: 64,
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        alignItems: 'center',
        gap: '10px 18px',
        pointerEvents: 'none',
        zIndex: 50,
      }}
    >
      {activeGroup.words.map((item, idx) => {
        const isCurrent = sec >= item.s && sec <= item.e + 0.06;
        const isSpoken = sec >= item.s;
        return (
          <span
            key={`${item.s}_${idx}`}
            style={{
              fontFamily: "Impact, 'Arial Black', Inter, sans-serif",
              fontSize: 48,
              fontWeight: 900,
              letterSpacing: '0.02em',
              textTransform: 'uppercase',
              color: isCurrent ? '#FACC15' : isSpoken ? '#FFFFFF' : '#E2E8F0',
              transform: isCurrent ? 'scale(1.08)' : 'scale(1)',
              WebkitTextStroke: '3px #0F172A',
              paintOrder: 'stroke fill',
              textShadow: '0 6px 18px rgba(0, 0, 0, 0.92)',
              display: 'inline-block',
            }}
          >
            {item.w}
          </span>
        );
      })}
    </div>
  );
};

export const JalanBerlubangReel: React.FC<JalanBerlubangProps> = ({
  showSubtitles = true,
}) => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#0A0B0D' }}>
      {/* Main Indonesian Voiceover from Google AI Studio WAV (82.43s) */}
      <Audio src={staticFile('previews/animation/jalan-berlubang/vo.wav')} volume={1.0} />

      {/* Subtle Tension BGM ducked under VO */}
      <Sequence from={0} durationInFrames={765}>
        <Audio src={staticFile('generated/sfx/bgm_chill.wav')} volume={0.09} loop />
      </Sequence>
      <Sequence from={765} durationInFrames={1485}>
        <Audio src={staticFile('generated/sfx/bgm_10min_ch3_tension.wav')} volume={0.11} loop />
      </Sequence>
      <Sequence from={2250} durationInFrames={270}>
        <Audio src={staticFile('generated/sfx/bgm_chill.wav')} volume={0.09} loop />
      </Sequence>

      {/* Scene 1: Jalan Raya Kering + Mobil Kena Lubang (*JEDUGG* at frame 119 / 3.97s) */}
      <Sequence from={0} durationInFrames={318}>
        <Scene01DryRoadJedugg />
      </Sequence>
      <Sequence from={118} durationInFrames={45}>
        <Audio src={staticFile('previews/animation/jalan-berlubang/jedugg_pothole.wav')} volume={1.0} />
      </Sequence>
      <Sequence from={119} durationInFrames={30}>
        <Audio src={staticFile('generated/sfx/sub_thud.wav')} volume={0.68} />
      </Sequence>
      <Sequence from={120} durationInFrames={36}>
        <Audio src={staticFile('generated/sfx/massive_thud_echo.wav')} volume={0.38} />
      </Sequence>

      {/* Scene 2: Musim Hujan, Jalan Becek, Genangan & Tambalan Retak (10.60s -> 25.50s) */}
      <Sequence from={318} durationInFrames={447}>
        <Scene02RainyMuddyRoad />
      </Sequence>
      <Sequence from={318} durationInFrames={447}>
        <Audio src={staticFile('generated/sfx/rain_ambient.wav')} volume={0.22} loop />
      </Sequence>
      <Sequence from={402} durationInFrames={45}>
        <Audio src={staticFile('previews/animation/jalan-berlubang/puddle_splash.wav')} volume={0.65} />
      </Sequence>
      <Sequence from={515} durationInFrames={30}>
        <Audio src={staticFile('generated/sfx/roof_crash_muted.wav')} volume={0.42} />
      </Sequence>
      <Sequence from={558} durationInFrames={45}>
        <Audio src={staticFile('previews/animation/jalan-berlubang/puddle_splash.wav')} volume={0.58} />
      </Sequence>

      {/* Scene 3: 3D Exploded View /breakdown (25.50s -> 63.10s) */}
      <Sequence from={758} durationInFrames={36}>
        <Audio src={staticFile('generated/sfx/whoosh_bright_reveal.wav')} volume={0.55} />
      </Sequence>
      <Sequence from={765} durationInFrames={1128}>
        <AbsoluteFill>
          <OffthreadVideo src={staticFile('previews/animation/jalan-berlubang/video.mp4')} />
          <div
            style={{
              position: 'absolute',
              top: 295,
              left: 105,
              padding: '8px 18px',
              borderRadius: 999,
              backgroundColor: 'rgba(56, 189, 248, 0.14)',
              border: '1.5px solid rgba(56, 189, 248, 0.5)',
              color: '#7DD3FC',
              fontFamily: 'monospace',
              fontSize: 18,
              fontWeight: 700,
              letterSpacing: '0.12em',
            }}
          >
            3D STRUKTUR JALAN · 6 LAPISAN
          </div>
        </AbsoluteFill>
      </Sequence>
      {[921, 1065, 1152, 1302, 1470, 1623].map((f) => (
        <Sequence key={f} from={f} durationInFrames={24}>
          <Audio src={staticFile('generated/sfx/whoosh_soft.wav')} volume={0.34} />
        </Sequence>
      ))}
      <Sequence from={1710} durationInFrames={65}>
        <Audio src={staticFile('generated/sfx/concrete_collapse.wav')} volume={0.32} />
      </Sequence>

      {/* Scene 4: 3 Faktor Pemicu di Indonesia (63.10s -> 75.00s) */}
      <Sequence from={1890} durationInFrames={30}>
        <Audio src={staticFile('generated/sfx/whoosh_transition.wav')} volume={0.52} />
      </Sequence>
      <Sequence from={1893} durationInFrames={357}>
        <Scene04IndonesianFactors />
      </Sequence>
      {[1986, 2049, 2115].map((f) => (
        <Sequence key={f} from={f} durationInFrames={20}>
          <Audio src={staticFile('generated/sfx/whoosh_hand.wav')} volume={0.45} />
        </Sequence>
      ))}

      {/* Scene 5: Penutup / Kesimpulan (75.00s -> 84.00s) */}
      <Sequence from={2250} durationInFrames={270}>
        <Scene05OutroSummary />
      </Sequence>
      <Sequence from={2250} durationInFrames={270}>
        <Audio src={staticFile('generated/sfx/rain_ambient_soft.wav')} volume={0.20} loop />
      </Sequence>

      {/* Word-synced Indonesian Subtitles */}
      {showSubtitles && <WordSyncedSubtitles />}
    </AbsoluteFill>
  );
};
