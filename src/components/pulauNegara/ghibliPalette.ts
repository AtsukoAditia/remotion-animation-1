export const GHIBLI_PALETTE = {
  // Skies & Clouds
  skyCobalt: '#1D6FA5',
  skyAzure: '#38BDF8',
  skyPale: '#E0F2FE',
  cloudWhite: '#FFFFFF',
  cloudCream: '#FFFBEB',
  cloudShadow: '#BFDBFE',

  // Ocean & Beach
  seaTurquoise: '#06B6D4',
  seaMid: '#0284C7',
  seaDeep: '#0369A1',
  seaFoam: '#E0F2FE',
  sandLight: '#FEF3C7',
  sandMid: '#FDE68A',
  sandWarm: '#F59E0B',

  // Lush Foliage & Sunlit Architecture
  leafDeep: '#15803D',
  leafMid: '#22C55E',
  leafBright: '#86EFAC',
  plasterCream: '#F5E6D3',
  plasterWarm: '#EAD5BC',
  terracotta: '#D97706',
  timberWarm: '#9A5B25',
  timberDark: '#5C3414',

  // Sunset Climax (Luminous Golden-Orange Ghibli Twilight)
  sunsetCobalt: '#1E40AF',
  sunsetRose: '#F472B6',
  sunsetOrange: '#FB923C',
  sunsetGold: '#FDE047',

  // Ink, Crisp Cast Shadows & Accents
  inkDark: '#1E293B',
  inkWarm: '#2B2118',
  castShadowCool: 'rgba(30, 58, 138, 0.22)',
  stampCrimson: '#DC2626',
  vermilionBorder: '#EA580C',
  captionWhite: '#FFFDF7',
  captionGold: '#FACC15',
  captionOutline: '#0F172A',
} as const;

export interface GhibliSceneTiming {
  id: string;
  label: string;
  startSec: number;
  endSec: number;
  startFrame: number;
  durationInFrames: number;
}

export const FPS = 30;
export const TOTAL_DURATION_SEC = 83.5;
export const TOTAL_FRAMES = 2505; // 83.5 * 30

export const GHIBLI_SCENES: GhibliSceneTiming[] = [
  {
    id: '01_hook_godaan_pulau',
    label: 'SUNLIT DAYDREAM VS REALITY',
    startSec: 0.0,
    endSec: 5.45,
    startFrame: 0,
    durationInFrames: 164,
  },
  {
    id: '02_surga_pulau_tropis',
    label: 'SURGA PULAU TROPIS',
    startSec: 5.45,
    endSec: 12.55,
    startFrame: 164,
    durationInFrames: 213,
  },
  {
    id: '03_peta_agraria_ri',
    label: 'PETA AGRARIA RI',
    startSec: 12.55,
    endSec: 28.75,
    startFrame: 377,
    durationInFrames: 486,
  },
  {
    id: '04_aturan_montevideo',
    label: 'KONVENSI MONTEVIDEO 1933',
    startSec: 28.75,
    endSec: 42.55,
    startFrame: 863,
    durationInFrames: 414,
  },
  {
    id: '05_paspor_ditolak',
    label: 'KONTER IMIGRASI · DITOLAK',
    startSec: 42.55,
    endSec: 50.85,
    startFrame: 1277,
    durationInFrames: 249,
  },
  {
    id: '06_kerajaan_sealand',
    label: 'KERAJAAN SEALAND · 1967',
    startSec: 50.85,
    endSec: 62.2,
    startFrame: 1526,
    durationInFrames: 340,
  },
  {
    id: '07_klimaks_patroli_senja',
    label: 'PATROLI SENJA · PASAL MAKAR',
    startSec: 62.2,
    endSec: 73.15,
    startFrame: 1866,
    durationInFrames: 329,
  },
  {
    id: '08_outro_cta_ghibli',
    label: 'ATURAN PERTAMA LU?',
    startSec: 73.15,
    endSec: 83.5,
    startFrame: 2195,
    durationInFrames: 310,
  },
];
