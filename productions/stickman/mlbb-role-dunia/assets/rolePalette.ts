export const ROLE_B2_PALETTE = {
  paperBg: '#FAF5E8',
  paperLight: '#FFFDF7',
  paperWarm: '#F2EBD9',
  inkLine: '#1C2541',
  inkSoft: '#434E6B',
  inkFaint: '#9FA7BA',

  // Storyline accents
  accentGold: '#F4B942',
  accentEmerald: '#2E9E5B',
  accentCoral: '#E64833',
  accentSky: '#4A90E2',
  accentPurple: '#7B61FF',

  // Gentle B2 pastel card fills
  pastelGold: '#FDF1D2',
  pastelEmerald: '#DCF2E4',
  pastelCoral: '#FCE3DF',
  pastelSky: '#E2EFFC',
  pastelPurple: '#ECE7FE',
  woodWarm: '#DFCFAF',
  woodMid: '#C8B28B',
  shadowSoft: 'rgba(28, 37, 65, 0.11)',
} as const;

export type MlbbRoleKind = 'roamer' | 'jungler' | 'marksman' | 'exp' | 'mid' | 'narrator';

export interface RoleSfxCue {
  file: string;
  atSec: number;
  durationSec: number;
  volume: number;
}

export const ROLE_SFX_CUES: RoleSfxCue[] = [
  // Scene 1: s01_hook_sistem_dunia (0.00 -> 20.30)
  { file: 'previews/stickman/mlbb-role-dunia/sfx_pop.wav', atSec: 0.16, durationSec: 0.2, volume: 0.36 },
  { file: 'previews/stickman/mlbb-role-dunia/sfx_ding_gold.wav', atSec: 10.86, durationSec: 0.45, volume: 0.42 },
  { file: 'previews/stickman/mlbb-role-dunia/sfx_whoosh_paper.wav', atSec: 16.94, durationSec: 0.85, volume: 0.34 },

  // Scene 2: s02_roamer_penyelamat_dunia (20.30 -> 39.18)
  { file: 'previews/stickman/mlbb-role-dunia/sfx_whoosh_fast.wav', atSec: 20.45, durationSec: 0.3, volume: 0.3 },
  { file: 'previews/stickman/mlbb-role-dunia/sfx_shield_chime.wav', atSec: 29.46, durationSec: 0.6, volume: 0.42 },
  { file: 'previews/stickman/mlbb-role-dunia/sfx_record_scratch.wav', atSec: 36.02, durationSec: 0.42, volume: 0.28 },

  // Scene 3: s03_jungler_eksekutor_objektif (39.18 -> 54.72)
  { file: 'previews/stickman/mlbb-role-dunia/sfx_whoosh_paper.wav', atSec: 39.32, durationSec: 0.75, volume: 0.32 },
  { file: 'previews/stickman/mlbb-role-dunia/sfx_clock_tick.wav', atSec: 43.2, durationSec: 1.5, volume: 0.34 },
  { file: 'previews/stickman/mlbb-role-dunia/sfx_impact_stamp.wav', atSec: 52.14, durationSec: 0.45, volume: 0.56 },

  // Scene 4: s04_marksman_late_game_stage (54.72 -> 71.25)
  { file: 'previews/stickman/mlbb-role-dunia/sfx_pop.wav', atSec: 54.94, durationSec: 0.2, volume: 0.34 },
  { file: 'previews/stickman/mlbb-role-dunia/sfx_spotlight_swell.wav', atSec: 64.94, durationSec: 1.4, volume: 0.38 },
  { file: 'previews/stickman/mlbb-role-dunia/sfx_cash_ding.wav', atSec: 68.8, durationSec: 0.5, volume: 0.42 },

  // Scene 5: s05_exp_dan_mid_laner (71.25 -> 88.10)
  { file: 'previews/stickman/mlbb-role-dunia/sfx_heavy_block.wav', atSec: 77.26, durationSec: 0.5, volume: 0.48 },
  { file: 'previews/stickman/mlbb-role-dunia/sfx_radar_ping.wav', atSec: 81.78, durationSec: 0.6, volume: 0.38 },

  // Scene 6: s06_kebanggaan_semua_role (88.10 -> 98.14)
  { file: 'previews/stickman/mlbb-role-dunia/sfx_warm_swell.wav', atSec: 88.35, durationSec: 1.3, volume: 0.32 },
  { file: 'previews/stickman/mlbb-role-dunia/sfx_ding_gold.wav', atSec: 93.0, durationSec: 0.45, volume: 0.42 },

  // Scene 7: s07_outro_cta_komen_tag (98.14 -> 105.00)
  { file: 'previews/stickman/mlbb-role-dunia/sfx_pop.wav', atSec: 100.76, durationSec: 0.2, volume: 0.36 },
  { file: 'previews/stickman/mlbb-role-dunia/sfx_ding_soft.wav', atSec: 103.6, durationSec: 0.5, volume: 0.38 },
];
