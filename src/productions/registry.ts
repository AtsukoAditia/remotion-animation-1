import { SkillWordStamp, SubtitleCue } from '../components/SkillReelComposition';

export type SkillMode = 'animation' | 'stickman';

export interface SkillProductionEntry {
  id: string;
  slug: string;
  mode: SkillMode;
  width: number;
  height: number;
  fps: number;
  durationInFrames: number;
  videoPath: string;
  audioPath?: string;
  subtitles?: SubtitleCue[];
  words?: SkillWordStamp[];
}

const STATION_SUBTITLES: SubtitleCue[] = [
  {
    startSec: 0.2,
    endSec: 2.55,
    text: 'Dia menunggu setiap hari di stasiun Shibuya.',
  },
  {
    startSec: 2.6,
    endSec: 4.8,
    text: 'Selama hampir sepuluh tahun.',
  },
];

/**
 * Daftar produksi claude-animation-skills & directing-stickman-videos
 * yang siap di-preview di Remotion Studio (`npm run dev`) sebelum render.
 */
export const SKILL_PRODUCTIONS: SkillProductionEntry[] = [
  {
    id: 'Animation-Hachiko',
    slug: 'hachiko',
    mode: 'animation',
    width: 1080,
    height: 1920,
    fps: 30,
    durationInFrames: 144,
    videoPath: 'previews/animation/hachiko/video.mp4',
    audioPath: 'previews/animation/hachiko/vo.wav',
    subtitles: STATION_SUBTITLES,
  },
  {
    id: 'Animation-AditStation',
    slug: 'adit-station',
    mode: 'animation',
    width: 1080,
    height: 1920,
    fps: 30,
    durationInFrames: 144,
    videoPath: 'previews/animation/adit-station/video.mp4',
    audioPath: 'previews/animation/adit-station/vo.wav',
    subtitles: STATION_SUBTITLES,
  },
];
