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
import wordsRaw from '../../productions/animation/saldo-10miliar/audio/vo.words.json';
import {
  Scene01TransferAndImpulsive,
  Scene02DepreciationInflation,
  Scene04FourWiseSteps,
  Scene05Conclusion,
} from '../../productions/animation/saldo-10miliar/scenes/Saldo10MScenes';
import { SkillWordStamp } from './SkillReelComposition';

export const saldo10MiliarSchema = z.object({
  showSubtitles: z.boolean(),
});

export type Saldo10MiliarProps = z.infer<typeof saldo10MiliarSchema>;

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
              color: isCurrent ? '#4ADE80' : isSpoken ? '#FFFFFF' : '#E2E8F0',
              transform: isCurrent ? 'scale(1.08)' : 'scale(1)',
              WebkitTextStroke: '3px #06090F',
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

export const Saldo10MiliarReel: React.FC<Saldo10MiliarProps> = ({
  showSubtitles = true,
}) => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#06090F' }}>
      {/* Main VO (95.70s) */}
      <Audio src={staticFile('previews/animation/saldo-10miliar/vo.wav')} volume={1.0} />

      {/* Subtle BGM */}
      <Sequence from={0} durationInFrames={438}>
        <Audio src={staticFile('generated/sfx/bgm_chill.wav')} volume={0.09} loop />
      </Sequence>
      <Sequence from={438} durationInFrames={546}>
        <Audio src={staticFile('generated/sfx/bgm_10min_ch3_tension.wav')} volume={0.10} loop />
      </Sequence>
      <Sequence from={984} durationInFrames={1926}>
        <Audio src={staticFile('generated/sfx/cozy_golden_hour_piano_resolve.wav')} volume={0.09} loop />
      </Sequence>

      {/* Scene 1: Transfer 10 Miliar + Checkout & Mobil Sport Impulsif (0.00s -> 14.60s) */}
      <Sequence from={0} durationInFrames={438}>
        <Scene01TransferAndImpulsive />
      </Sequence>
      <Sequence from={92} durationInFrames={36}>
        <Audio src={staticFile('generated/sfx/chat_notif_repeat.wav')} volume={0.75} />
      </Sequence>
      <Sequence from={110} durationInFrames={30}>
        <Audio src={staticFile('generated/sfx/cash_ding.wav')} volume={0.65} />
      </Sequence>
      <Sequence from={224} durationInFrames={30}>
        <Audio src={staticFile('generated/sfx/cash_ding.wav')} volume={0.60} />
      </Sequence>
      <Sequence from={322} durationInFrames={45}>
        <Audio src={staticFile('generated/sfx/tire_skid_ice.wav')} volume={0.42} />
      </Sequence>

      {/* Scene 2: Rem Mendadak -> Depresiasi & Inflasi (14.60s -> 32.80s) */}
      <Sequence from={438} durationInFrames={546}>
        <Scene02DepreciationInflation />
      </Sequence>
      <Sequence from={440} durationInFrames={24}>
        <Audio src={staticFile('generated/sfx/gavel_hit.wav')} volume={0.55} />
      </Sequence>
      <Sequence from={585} durationInFrames={45}>
        <Audio src={staticFile('generated/sfx/battery_drain_descending.wav')} volume={0.45} />
      </Sequence>

      {/* Scene 3: /graph Compounding Growth (32.80s -> 51.80s) */}
      <Sequence from={980} durationInFrames={36}>
        <Audio src={staticFile('generated/sfx/whoosh_bright_reveal.wav')} volume={0.55} />
      </Sequence>
      <Sequence from={984} durationInFrames={570}>
        <AbsoluteFill>
          <OffthreadVideo src={staticFile('previews/animation/saldo-10miliar/video.mp4')} />
          <div
            style={{
              position: 'absolute',
              top: 235,
              left: 118,
              padding: '8px 18px',
              borderRadius: 999,
              backgroundColor: 'rgba(74, 222, 128, 0.14)',
              border: '1.5px solid rgba(74, 222, 128, 0.55)',
              color: '#86EFAC',
              fontFamily: 'monospace',
              fontSize: 18,
              fontWeight: 700,
              letterSpacing: '0.12em',
            }}
          >
            SIMULASI COMPOUNDING · 10 TAHUN
          </div>
        </AbsoluteFill>
      </Sequence>
      <Sequence from={1460} durationInFrames={36}>
        <Audio src={staticFile('generated/sfx/chime_happy.wav')} volume={0.55} />
      </Sequence>

      {/* Scene 4: 4 Langkah Bijak (51.80s -> 87.60s) */}
      <Sequence from={1550} durationInFrames={30}>
        <Audio src={staticFile('generated/sfx/whoosh_transition.wav')} volume={0.50} />
      </Sequence>
      <Sequence from={1554} durationInFrames={1074}>
        <Scene04FourWiseSteps />
      </Sequence>
      {[1722, 1926, 2169, 2418].map((f) => (
        <Sequence key={f} from={f} durationInFrames={20}>
          <Audio src={staticFile('generated/sfx/whoosh_hand.wav')} volume={0.45} />
        </Sequence>
      ))}

      {/* Scene 5: Penutup (87.60s -> 97.00s) */}
      <Sequence from={2628} durationInFrames={282}>
        <Scene05Conclusion />
      </Sequence>

      {/* Word-synced Indonesian Subtitles */}
      {showSubtitles && <WordSyncedSubtitles />}
    </AbsoluteFill>
  );
};
