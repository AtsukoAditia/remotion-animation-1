import React from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { DialogueItem, WordStamp } from '../types';

interface Props {
  dialogue?: DialogueItem;
  enabled?: boolean;
}

/**
 * Kinetic Karaoke Subtitles (3-4 words per chunk)
 * Never blocks the character's torso; active spoken word pops in vibrant gold.
 */
export const KineticSubtitle: React.FC<Props> = ({ dialogue, enabled = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (!enabled || !dialogue || !dialogue.words || dialogue.words.length === 0) return null;

  const localSec = (frame - dialogue.startFrame) / fps;
  if (localSec < 0 || localSec > dialogue.durationSec + 0.15) return null;

  // Group words into clean 4-word chunks
  const CHUNK_SIZE = 4;
  const chunks: WordStamp[][] = [];
  for (let i = 0; i < dialogue.words.length; i += CHUNK_SIZE) {
    chunks.push(dialogue.words.slice(i, i + CHUNK_SIZE));
  }

  // Find the exact active chunk without holding the previous chunk past the next chunk's start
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
        bottom: 44,
        left: '50%',
        transform: `translateX(-50%) scale(${0.92 + 0.08 * chunkPop})`,
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: 20,
        width: '92%',
        maxWidth: 1580,
        padding: '10px 28px',
        fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif',
        pointerEvents: 'none',
      }}
    >
      {activeChunk.map((w, idx) => {
        const nextWord = activeChunk[idx + 1];
        const wordEnd = nextWord ? Math.min(w.endSec + 0.015, nextWord.startSec) : w.endSec + 0.04;
        const isCurrent = localSec >= w.startSec - 0.015 && localSec < wordEnd;
        return (
          <span
            key={idx}
            style={{
              fontSize: 54,
              fontWeight: 900,
              color: isCurrent ? '#FACC15' : '#FFFFFF',
              transform: isCurrent ? 'scale(1.12) translateY(-4px)' : 'scale(1)',
              padding: '0 4px',
              transition: 'none',
              WebkitTextStroke: '6px #090D16',
              paintOrder: 'stroke fill',
              textShadow: isCurrent
                ? '0 8px 26px rgba(250, 204, 21, 0.55), 0 4px 10px rgba(0,0,0,0.95)'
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
