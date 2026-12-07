export const B2_PALETTE = {
  // Warm textured paper & surfaces (never cold #FFF or #000)
  paperBg: '#F2ECE0',
  paperWarm: '#EAE1D0',
  paperLight: '#FAF7F0',
  paperCard: '#FBF8F1',
  ivoryLabel: '#F7F3E9',
  ivoryBorder: '#DDD4C3',

  // Hand-drawn charcoal ink contours
  inkDark: '#2F2A25',
  inkMedium: '#4E463E',
  inkSoft: '#756B60',
  inkFaint: '#B8AD9B',

  // Warm wood desks, floors & props
  woodLight: '#D9C6A5',
  woodMid: '#C5AD86',
  woodDark: '#6D543F',
  woodTable: '#DFCFAF',

  // Muted pastel / earthy B2 accents
  sageDark: '#5D7D67',
  sageMid: '#85A38E',
  sagePale: '#D9E5DB',
  slateDark: '#4D6170',
  slateMid: '#6E8596',
  slatePale: '#D4E0E8',
  terracotta: '#C46845',
  peachPale: '#F2D6C4',
  mustard: '#CFA14B',
  butterPale: '#F4E5B8',
  plum: '#7D6A8F',
  lavenderPale: '#DFD7E8',
  crimsonMuted: '#B8524A',
  rosePale: '#F1CEC9',

  // Night / early morning wall accent
  nightWall: '#253044',

  // Soft warm ground shadow
  shadowWarm: 'rgba(47, 42, 37, 0.12)',
} as const;

export const MLBB_FPS = 30;
export const MLBB_TOTAL_SEC = 114.5;
export const MLBB_TOTAL_FRAMES = 3435; // 114.5 * 30

export interface B2SceneSpec {
  id: string;
  heading: string;
  startSec: number;
  endSec: number;
  startFrame: number;
  durationInFrames: number;
}

export const MLBB_SCENES: B2SceneSpec[] = [
  {
    id: '01_hook_cv_rank',
    heading: 'GAJI SESUAI RANK?',
    startSec: 0.0,
    endSec: 7.9,
    startFrame: 0,
    durationInFrames: 237,
  },
  {
    id: '02_piramida_kasta_gaji',
    heading: 'LOWONGAN KERJA . ID',
    startSec: 7.9,
    endSec: 29.4,
    startFrame: 237,
    durationInFrames: 645,
  },
  {
    id: '03_interview_hrd_epical',
    heading: 'INTERVIEW HRD',
    startSec: 29.4,
    endSec: 38.55,
    startFrame: 882,
    durationInFrames: 275,
  },
  {
    id: '04_dark_system_ditolak',
    heading: 'TIM DARK SYSTEM',
    startSec: 38.55,
    endSec: 49.75,
    startFrame: 1157,
    durationInFrames: 336,
  },
  {
    id: '05_rapat_direksi_immortal',
    heading: 'RUANG DIREKSI',
    startSec: 49.75,
    endSec: 64.45,
    startFrame: 1493,
    durationInFrames: 441,
  },
  {
    id: '06_budaya_kantor_joki',
    heading: 'MABAR MAKAN SIANG',
    startSec: 64.45,
    endSec: 76.4,
    startFrame: 1934,
    durationInFrames: 358,
  },
  {
    id: '07_reset_season_panik',
    heading: 'RESET SEASON!',
    startSec: 76.4,
    endSec: 89.25,
    startFrame: 2292,
    durationInFrames: 386,
  },
  {
    id: '08_plot_twist_realita',
    heading: 'SKILL VS LAPORAN',
    startSec: 89.25,
    endSec: 100.3,
    startFrame: 2678,
    durationInFrames: 331,
  },
  {
    id: '09_outro_cta_rank',
    heading: 'RANK KAMU APA?',
    startSec: 100.3,
    endSec: 114.5,
    startFrame: 3009,
    durationInFrames: 426,
  },
];

export interface B2SfxCue {
  file: string;
  atSec: number;
  durationSec: number;
  volume: number;
}

export const MLBB_SFX_CUES: B2SfxCue[] = [
  { file: 'previews/stickman/mlbb-rank-gaji/sfx_click_2.wav', atSec: 2.7, durationSec: 0.2, volume: 0.36 },
  { file: 'previews/stickman/mlbb-rank-gaji/sfx_money_2.wav', atSec: 5.63, durationSec: 0.35, volume: 0.46 },
  { file: 'previews/stickman/mlbb-rank-gaji/sfx_paper_1.wav', atSec: 8.95, durationSec: 0.85, volume: 0.35 },
  { file: 'previews/stickman/mlbb-rank-gaji/sfx_click_1.wav', atSec: 13.75, durationSec: 0.2, volume: 0.38 },
  { file: 'previews/stickman/mlbb-rank-gaji/sfx_click_3.wav', atSec: 17.81, durationSec: 0.2, volume: 0.38 },
  { file: 'previews/stickman/mlbb-rank-gaji/sfx_click_1.wav', atSec: 19.34, durationSec: 0.2, volume: 0.38 },
  { file: 'previews/stickman/mlbb-rank-gaji/sfx_click_3.wav', atSec: 21.35, durationSec: 0.2, volume: 0.38 },
  { file: 'previews/stickman/mlbb-rank-gaji/sfx_confirm_1.wav', atSec: 23.88, durationSec: 0.35, volume: 0.42 },
  { file: 'previews/stickman/mlbb-rank-gaji/sfx_paper_3.wav', atSec: 29.55, durationSec: 0.75, volume: 0.34 },
  { file: 'previews/stickman/mlbb-rank-gaji/sfx_phone.wav', atSec: 34.78, durationSec: 0.85, volume: 0.28 },
  { file: 'previews/stickman/mlbb-rank-gaji/sfx_error.wav', atSec: 42.38, durationSec: 0.25, volume: 0.38 },
  { file: 'previews/stickman/mlbb-rank-gaji/sfx_record_scratch.wav', atSec: 44.45, durationSec: 0.45, volume: 0.26 },
  { file: 'previews/stickman/mlbb-rank-gaji/sfx_stamp_thud.wav', atSec: 48.32, durationSec: 0.45, volume: 0.65 },
  { file: 'previews/stickman/mlbb-rank-gaji/sfx_swish_1.wav', atSec: 50.4, durationSec: 0.25, volume: 0.22 },
  { file: 'previews/stickman/mlbb-rank-gaji/sfx_confirm_2.wav', atSec: 56.35, durationSec: 0.45, volume: 0.36 },
  { file: 'previews/stickman/mlbb-rank-gaji/sfx_money_1.wav', atSec: 58.55, durationSec: 0.8, volume: 0.42 },
  { file: 'previews/stickman/mlbb-rank-gaji/sfx_confirm_1.wav', atSec: 62.32, durationSec: 0.45, volume: 0.42 },
  { file: 'previews/stickman/mlbb-rank-gaji/sfx_click_2.wav', atSec: 69.5, durationSec: 0.2, volume: 0.35 },
  { file: 'previews/stickman/mlbb-rank-gaji/sfx_paper_4.wav', atSec: 72.6, durationSec: 0.8, volume: 0.38 },
  { file: 'previews/stickman/mlbb-rank-gaji/sfx_alarm_ring.wav', atSec: 79.8, durationSec: 1.15, volume: 0.42 },
  { file: 'previews/stickman/mlbb-rank-gaji/sfx_slide_down.wav', atSec: 85.4, durationSec: 1.1, volume: 0.26 },
  { file: 'previews/stickman/mlbb-rank-gaji/sfx_swish_2.wav', atSec: 90.25, durationSec: 0.3, volume: 0.28 },
  { file: 'previews/stickman/mlbb-rank-gaji/sfx_money_2.wav', atSec: 95.4, durationSec: 0.35, volume: 0.42 },
  { file: 'previews/stickman/mlbb-rank-gaji/sfx_paper_2.wav', atSec: 98.15, durationSec: 0.85, volume: 0.32 },
  { file: 'previews/stickman/mlbb-rank-gaji/sfx_confirm_3.wav', atSec: 109.4, durationSec: 0.5, volume: 0.38 },
];
