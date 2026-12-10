import { SkillWordStamp, SubtitleCue } from '../components/SkillReelComposition';
import pulauNegaraWords from '../../productions/stickman/pulau-negara/audio/vo.words.json';
import mlbbRankGajiWords from '../../productions/stickman/mlbb-rank-gaji/audio/vo.words.json';
import mlbbRoleDuniaWords from '../../productions/stickman/mlbb-role-dunia/audio/words.json';

export type SkillMode = 'animation' | 'stickman';
export type SkillRenderMode = 'video' | 'native';

export interface SkillProductionEntry {
  id: string;
  slug: string;
  mode: SkillMode;
  renderMode?: SkillRenderMode;
  width: number;
  height: number;
  fps: number;
  durationInFrames: number;
  videoPath?: string;
  audioPath?: string;
  wordsPath?: string;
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
    renderMode: 'video',
    width: 1080,
    height: 1920,
    fps: 30,
    durationInFrames: 144,
    videoPath: 'previews/animation/adit-station/video.mp4',
    audioPath: 'previews/animation/adit-station/vo.wav',
    subtitles: STATION_SUBTITLES,
  },
  {
    id: 'Stickman-PulauNegara',
    slug: 'pulau-negara',
    mode: 'stickman',
    renderMode: 'native',
    width: 1080,
    height: 1920,
    fps: 30,
    durationInFrames: 2505,
    audioPath: 'previews/stickman/pulau-negara/vo.wav',
    wordsPath: 'previews/stickman/pulau-negara/vo.words.json',
    words: pulauNegaraWords as SkillWordStamp[],
  },
  {
    id: 'Stickman-MlbbRankGaji',
    slug: 'mlbb-rank-gaji',
    mode: 'stickman',
    renderMode: 'native',
    width: 1080,
    height: 1920,
    fps: 30,
    durationInFrames: 3435,
    audioPath: 'previews/stickman/mlbb-rank-gaji/vo.wav',
    wordsPath: 'previews/stickman/mlbb-rank-gaji/vo.words.json',
    words: mlbbRankGajiWords as SkillWordStamp[],
  },
  {
    id: 'Stickman-MlbbRoleDunia',
    slug: 'mlbb-role-dunia',
    mode: 'stickman',
    renderMode: 'native',
    width: 1080,
    height: 1920,
    fps: 30,
    durationInFrames: 3150,
    audioPath: 'previews/stickman/mlbb-role-dunia/elevenlabs_vo.mp3',
    wordsPath: 'previews/stickman/mlbb-role-dunia/words.json',
    words: mlbbRoleDuniaWords as SkillWordStamp[],
  },
];
