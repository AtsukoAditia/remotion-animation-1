import React from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { DialogueItem, SnowSubtitleCue, WordStamp } from '../types';

interface Props {
  dialogue?: DialogueItem;
  snowSubtitles?: SnowSubtitleCue[];
  enabled?: boolean;
  variant?: 'default' | 'snow_9x16' | 'cozy_9x16';
}

function buildHighlightSet(highlights: string[]): string[] {
  return highlights
    .flatMap((phrase) =>
      phrase
        .toUpperCase()
        .split(/\s+/)
        .map((t) => t.replace(/[^A-Z0-9°%-]/g, ''))
        .filter(Boolean)
    );
}

/**
 * Kinetic Karaoke Subtitles (3-5 words per chunk)
 * Supports legacy WordStamp karaoke and SnowSubtitleCue uppercase highlight cues
 * in a bottom-safe zone without bulky dark boxes.
 */
export const KineticSubtitle: React.FC<Props> = ({
  dialogue,
  snowSubtitles,
  enabled = true,
  variant = 'default',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (!enabled) return null;

  // Mode 2: Snow / Cozy 9:16 Timed Highlight Subtitles (frame-exact word-synced switching)
  if (snowSubtitles && snowSubtitles.length > 0) {
    // Mid-frame sample avoids 1-frame boundary jitter on start_sec / end_sec
    const sceneLocalSec = (frame + 0.35) / fps;
    // Pick exact active cue FIRST so expired cues NEVER linger over the next cue
    const activeCue =
      snowSubtitles.find(
        (c) => sceneLocalSec >= c.start_sec && sceneLocalSec <= c.end_sec
      ) ??
      [...snowSubtitles]
        .reverse()
        .find((c) => sceneLocalSec >= c.start_sec && sceneLocalSec <= c.end_sec + 0.14) ??
      (dialogue &&
      sceneLocalSec >= snowSubtitles[0].start_sec * 0.45 &&
      sceneLocalSec < snowSubtitles[0].start_sec
        ? snowSubtitles[0]
        : undefined);
    if (!activeCue) return null;

    const cueStartFrame = Math.floor(activeCue.start_sec * fps);
    const rawWordsUpper = activeCue.text.toUpperCase().trim().split(/\s+/);
    const isVertical9x16 = variant === 'snow_9x16' || variant === 'cozy_9x16';

    // Keep 3-5 words max per screen if a cue contains more than 5 words
    let displayWords = rawWordsUpper;
    let chunkOffset = 0;
    let effectiveCueStartFrame = cueStartFrame;
    if (isVertical9x16 && rawWordsUpper.length > 5) {
      const numChunks = Math.ceil(rawWordsUpper.length / 4);
      const chunkLen = Math.ceil(rawWordsUpper.length / numChunks);
      const dur = Math.max(0.15, activeCue.end_sec - activeCue.start_sec);
      const relProgress = Math.max(
        0,
        Math.min(0.999, (sceneLocalSec - activeCue.start_sec) / dur)
      );
      const subIdx = Math.min(numChunks - 1, Math.floor(relProgress * numChunks));
      chunkOffset = subIdx * chunkLen;
      displayWords = rawWordsUpper.slice(chunkOffset, chunkOffset + chunkLen);
      effectiveCueStartFrame = Math.floor(
        (activeCue.start_sec + (subIdx / numChunks) * dur) * fps
      );
    }

    const cuePop = spring({
      frame: Math.max(0, frame - effectiveCueStartFrame),
      fps,
      config: { damping: 14, stiffness: 250 },
    });

    const wordsUpper = displayWords;
    const highlightTokens = buildHighlightSet(activeCue.highlight || []);
    const highlightPhrases = (activeCue.highlight || []).map((p) => p.toUpperCase());
    const isCozy = variant === 'cozy_9x16';
    const splitAt = wordsUpper.length > 2 ? Math.ceil(wordsUpper.length / 2) : wordsUpper.length;
    const lines = isVertical9x16
      ? [wordsUpper.slice(0, splitAt), wordsUpper.slice(splitAt)].filter((ln) => ln.length > 0)
      : [wordsUpper];

    return (
      <div
        style={{
          position: 'absolute',
          bottom: isVertical9x16 ? 285 : 42,
          left: 48,
          right: 88,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: isVertical9x16 ? 14 : 8,
          transform: `scale(${0.92 + 0.08 * cuePop})`,
          transformOrigin: 'center center',
          fontFamily: "Impact, 'Arial Black', Inter, sans-serif",
          pointerEvents: 'none',
          zIndex: 45,
        }}
      >
        {lines.map((lineWords, lineIdx) => (
          <div
            key={`${effectiveCueStartFrame}_ln_${lineIdx}`}
            style={{
              display: 'flex',
              flexWrap: 'nowrap',
              justifyContent: 'center',
              alignItems: 'center',
              columnGap: isVertical9x16 ? 20 : 22,
            }}
          >
            {lineWords.map((rawWord, idx) => {
              const globalWordIdx = chunkOffset + (lineIdx === 0 ? idx : splitAt + idx);
              const wordTiming = activeCue.words?.[globalWordIdx];
              const isSpokenNow = Boolean(
                wordTiming &&
                  sceneLocalSec >= wordTiming.startSec - 0.015 &&
                  sceneLocalSec <= wordTiming.endSec + 0.035
              );
              const cleanToken = rawWord.replace(/[^A-Z0-9°%-]/g, '');
              const isHighlighted =
                highlightTokens.includes(cleanToken) ||
                highlightPhrases.some((ph) => cleanToken.length >= 2 && ph.includes(cleanToken));
              const pulseScale = isHighlighted
                ? isSpokenNow
                  ? 1.11
                  : 1.06 + 0.02 * cuePop
                : isSpokenNow
                ? 1.06
                : 1;
              const strokeColor = isCozy ? '#1C1917' : '#090D16';

              return (
                <span
                  key={`${cueStartFrame}_${lineIdx}_${idx}`}
                  style={{
                    fontSize: isVertical9x16 ? 48 : 54,
                    fontWeight: 900,
                    lineHeight: 1.2,
                    letterSpacing: 0.8,
                    color: isHighlighted ? '#FACC15' : '#FFFFFF',
                    transform:
                      pulseScale !== 1
                        ? `translateY(${isSpokenNow ? -3 : -1.5}px) scale(${pulseScale})`
                        : 'scale(1)',
                    display: 'inline-block',
                    whiteSpace: 'nowrap',
                    WebkitTextStroke: isVertical9x16 ? `8px ${strokeColor}` : `10px ${strokeColor}`,
                    paintOrder: 'stroke fill',
                    textShadow: isHighlighted
                      ? '0 6px 18px rgba(28, 25, 23, 0.92), 0 0 18px rgba(250, 204, 21, 0.52)'
                      : '0 6px 14px rgba(28, 25, 23, 0.88)',
                  }}
                >
                  {rawWord}
                </span>
              );
            })}
          </div>
        ))}
      </div>
    );
  }

  // Legacy WordStamp Karaoke Mode (untouched behavior for older stories)
  if (!dialogue || !dialogue.words || dialogue.words.length === 0) return null;

  const localSec = (frame - dialogue.startFrame) / fps;
  if (localSec < 0 || localSec > dialogue.durationSec + 0.15) return null;

  const CHUNK_SIZE = 3;
  const chunks: WordStamp[][] = [];
  for (let i = 0; i < dialogue.words.length; i += CHUNK_SIZE) {
    chunks.push(dialogue.words.slice(i, i + CHUNK_SIZE));
  }

  let activeChunkIdx = -1;
  for (let i = 0; i < chunks.length; i++) {
    if (localSec >= chunks[i][0].startSec - 0.02) {
      activeChunkIdx = i;
    }
  }
  if (activeChunkIdx === -1) {
    activeChunkIdx = 0;
  }

  const activeChunk = chunks[activeChunkIdx];
  const chunkStartFrame = Math.floor(activeChunk[0].startSec * fps) + dialogue.startFrame;
  const chunkPop = spring({
    frame: Math.max(0, frame - chunkStartFrame),
    fps,
    config: { damping: 14, stiffness: 260 },
  });

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 42,
        left: '50%',
        transform: `translateX(-50%) scale(${0.93 + 0.07 * chunkPop})`,
        display: 'inline-flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 18,
        maxWidth: 1520,
        padding: '12px 30px',
        borderRadius: 22,
        backgroundColor: 'rgba(9, 13, 22, 0.56)',
        border: '1.5px solid rgba(255, 255, 255, 0.14)',
        boxShadow: '0 12px 32px rgba(0, 0, 0, 0.45)',
        fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif',
        pointerEvents: 'none',
      }}
    >
      {activeChunk.map((w, idx) => {
        const nextWord = activeChunk[idx + 1];
        const wordEnd = nextWord ? Math.min(w.endSec + 0.015, nextWord.startSec) : w.endSec + 0.04;
        const isCurrent = localSec >= w.startSec - 0.015 && localSec < wordEnd;
        const isUpcoming = localSec < w.startSec - 0.015;
        return (
          <span
            key={idx}
            style={{
              fontSize: 56,
              fontWeight: 900,
              color: isCurrent
                ? '#FACC15'
                : isUpcoming
                ? 'rgba(241, 245, 249, 0.78)'
                : '#FFFFFF',
              transform: isCurrent ? 'scale(1.14) translateY(-3px)' : 'scale(1)',
              padding: '0 4px',
              transition: 'none',
              WebkitTextStroke: '6px #090D16',
              paintOrder: 'stroke fill',
              textShadow: isCurrent
                ? '0 8px 26px rgba(250, 204, 21, 0.6), 0 4px 10px rgba(0,0,0,0.95)'
                : '0 6px 18px rgba(0,0,0,0.92)',
              letterSpacing: 0.4,
            }}
          >
            {w.text}
          </span>
        );
      })}
    </div>
  );
};
