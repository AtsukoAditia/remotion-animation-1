import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { GHIBLI_PALETTE } from './ghibliPalette';

export interface WordEntry {
  w: string;
  s: number;
  e: number;
  line?: number;
}

interface SemanticCue {
  startSec: number;
  endSec: number;
  words: WordEntry[];
}

const PAUSE_BREAK_SEC = 0.14;
const MAX_WORDS_PER_CUE = 5;

function endsWithPunctuation(word: string): boolean {
  return /[.,!?;:]$/.test(word.trim());
}

function endsWithHardStop(word: string): boolean {
  return /[.!?:]$/.test(word.trim());
}

export function buildSemanticCues(words: WordEntry[]): SemanticCue[] {
  const cues: SemanticCue[] = [];
  let bucket: WordEntry[] = [];

  const flush = (nextStart?: number) => {
    if (bucket.length === 0) return;
    const rawEnd = bucket[bucket.length - 1].e;
    const heldEnd = nextStart !== undefined ? Math.min(rawEnd + 0.16, nextStart - 0.01) : rawEnd + 0.25;
    cues.push({
      startSec: bucket[0].s,
      endSec: Math.max(rawEnd, heldEnd),
      words: bucket,
    });
    bucket = [];
  };

  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const prev = bucket[bucket.length - 1];
    if (prev) {
      const gap = w.s - prev.e;
      const lineChanged = w.line !== undefined && prev.line !== undefined && w.line !== prev.line;
      const hitLimit = bucket.length >= MAX_WORDS_PER_CUE;
      const prevPunct = endsWithPunctuation(prev.w);
      const prevHard = endsWithHardStop(prev.w);
      if (lineChanged || prevHard || gap >= PAUSE_BREAK_SEC || (prevPunct && bucket.length >= 2) || hitLimit) {
        flush(w.s);
      }
    }
    bucket.push(w);
  }
  flush();
  return cues;
}

interface GhibliTitleProps {
  lines: [string, string];
  visible?: boolean;
}

export const GhibliTitleBadge: React.FC<GhibliTitleProps> = ({ lines, visible = true }) => {
  if (!visible) return null;

  return (
    <div
      style={{
        position: 'absolute',
        top: 170,
        left: 68,
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'stretch',
        gap: 16,
        pointerEvents: 'none',
        zIndex: 40,
      }}
    >
      <div
        style={{
          width: 7,
          borderRadius: 4,
          backgroundColor: '#FFFFFF',
          boxShadow: '0 2px 10px rgba(15, 23, 42, 0.65)',
        }}
      />
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 2 }}>
        <div
          style={{
            color: '#FFFFFF',
            fontFamily: "'Arial Narrow', Impact, Inter, sans-serif",
            fontSize: 31,
            fontWeight: 800,
            letterSpacing: 1.5,
            lineHeight: 1.08,
            WebkitTextStroke: '5px #0F172A',
            paintOrder: 'stroke fill',
            textShadow: '0 3px 10px rgba(15, 23, 42, 0.72)',
          }}
        >
          {lines[0].toUpperCase()}
        </div>
        <div
          style={{
            color: '#FFFFFF',
            fontFamily: "Impact, 'Arial Black', Inter, sans-serif",
            fontSize: 45,
            fontWeight: 900,
            letterSpacing: 0.7,
            lineHeight: 1.05,
            WebkitTextStroke: '6px #0F172A',
            paintOrder: 'stroke fill',
            textShadow: '0 4px 12px rgba(15, 23, 42, 0.78)',
          }}
        >
          {lines[1].toUpperCase()}
        </div>
      </div>
    </div>
  );
};

interface GhibliKineticCaptionsProps {
  words: WordEntry[];
  enabled?: boolean;
}

/**
 * Daylight-legible cream-white & warm-gold kinetic subtitles with deep navy-ink outline
 * positioned cleanly inside the 9:16 TikTok/Reels/Shorts safe zone.
 */
export const GhibliKineticCaptions: React.FC<GhibliKineticCaptionsProps> = ({
  words,
  enabled = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const cues = React.useMemo(() => buildSemanticCues(words), [words]);
  if (!enabled || cues.length === 0) return null;

  const activeCue = cues.find((cue) => t >= cue.startSec && t <= cue.endSec);
  if (!activeCue) return null;

  const cueStartFrame = Math.floor(activeCue.startSec * fps);
  const ageFrames = Math.max(0, frame - cueStartFrame);
  const popScale =
    ageFrames === 0 ? 0.92 : ageFrames === 1 ? 1.04 : ageFrames === 2 ? 1.01 : 1.0;

  let activeWordIdx = -1;
  for (let i = 0; i < activeCue.words.length; i++) {
    if (t >= activeCue.words[i].s - 0.015) {
      activeWordIdx = i;
    }
  }

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 395,
        left: 72,
        right: 112,
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        alignItems: 'center',
        columnGap: 18,
        rowGap: 6,
        transform: `scale(${popScale})`,
        transformOrigin: 'center center',
        pointerEvents: 'none',
        zIndex: 45,
      }}
    >
      {activeCue.words.map((item, idx) => {
        const isCurrent = idx === activeWordIdx;
        const cleanWord = item.w.toUpperCase();
        return (
          <span
            key={`${cueStartFrame}_${idx}`}
            style={{
              fontFamily: "Impact, 'Arial Black', Inter, sans-serif",
              fontSize: 63,
              fontWeight: 900,
              lineHeight: 1.12,
              letterSpacing: 0.6,
              color: isCurrent ? GHIBLI_PALETTE.captionGold : GHIBLI_PALETTE.captionWhite,
              WebkitTextStroke: `12px ${GHIBLI_PALETTE.captionOutline}`,
              paintOrder: 'stroke fill',
              textShadow: isCurrent
                ? '0 6px 14px rgba(15, 23, 42, 0.92), 0 0 18px rgba(250, 204, 21, 0.5)'
                : '0 6px 14px rgba(15, 23, 42, 0.9)',
              transform: isCurrent ? 'translateY(-3px) scale(1.06)' : 'translateY(0) scale(1)',
              display: 'inline-block',
            }}
          >
            {cleanWord}
          </span>
        );
      })}
    </div>
  );
};
