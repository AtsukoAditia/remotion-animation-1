import React from 'react';
import {
  AbsoluteFill,
  Audio,
  OffthreadVideo,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { z } from 'zod';

export interface SubtitleCue {
  startSec: number;
  endSec: number;
  text: string;
}

export interface SkillWordStamp {
  w: string;
  s: number;
  e: number;
}

export const skillReelSchema = z.object({
  showSubtitles: z.boolean(),
});

export interface SkillReelCompositionProps {
  videoPath: string;
  audioPath?: string;
  subtitles?: SubtitleCue[];
  words?: SkillWordStamp[];
  showSubtitles?: boolean;
}

function groupWordsToCues(words: SkillWordStamp[], maxWordsPerCue = 6): SubtitleCue[] {
  const cues: SubtitleCue[] = [];
  for (let i = 0; i < words.length; i += maxWordsPerCue) {
    const slice = words.slice(i, i + maxWordsPerCue);
    if (slice.length === 0) continue;
    cues.push({
      startSec: slice[0].s,
      endSec: slice[slice.length - 1].e,
      text: slice.map((item) => item.w).join(' '),
    });
  }
  return cues;
}

export const SkillReelComposition: React.FC<SkillReelCompositionProps> = ({
  videoPath,
  audioPath,
  subtitles,
  words,
  showSubtitles = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentSec = frame / fps;

  const resolvedCues = React.useMemo(() => {
    if (subtitles && subtitles.length > 0) return subtitles;
    if (words && words.length > 0) return groupWordsToCues(words);
    return [];
  }, [subtitles, words]);

  const activeCue = showSubtitles
    ? resolvedCues.find((cue) => currentSec >= cue.startSec && currentSec <= cue.endSec)
    : undefined;

  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <OffthreadVideo src={staticFile(videoPath)} />
      {audioPath && <Audio src={staticFile(audioPath)} />}
      {activeCue && (
        <AbsoluteFill
          style={{
            justifyContent: 'flex-end',
            alignItems: 'center',
            paddingBottom: 160,
            paddingLeft: 64,
            paddingRight: 64,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              backgroundColor: 'rgba(0, 0, 0, 0.72)',
              color: '#FFE047',
              fontFamily: 'sans-serif',
              fontSize: 44,
              fontWeight: 800,
              textAlign: 'center',
              padding: '16px 28px',
              borderRadius: 14,
              lineHeight: 1.3,
              textShadow: '0 3px 10px rgba(0, 0, 0, 0.9)',
            }}
          >
            {activeCue.text}
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
