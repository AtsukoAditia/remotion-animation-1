import React from 'react';
import { SceneBgProps } from '../Act1CityScenes';
import { GhibliPaperDefs } from './GhibliPrimitives';
import { BelokLayerProps, renderBelokKiriPart1 } from './BelokKiriPart1';
import { renderBelokKiriPart2 } from './BelokKiriPart2';

const BELOK_KIRI_CANONICAL_IDS = new Set([
  's01_hook_belok_kiri_mitos',
  's02_dunia_right_only_lore',
  's03_kontrakan_bocor_aura_minus',
  's04_gang_buntu_motor_ngebut',
  's05_klimaks_kaki_gacor_aura',
  's06_alphard_muter_muter',
  's07_aura_farming_sepatu_soldout',
  's08_twist_kanan_terkunci_muter_benua',
  's09_outro_cta_jalur_kiri',
]);

const BELOK_KIRI_BG_ALIAS: Record<string, string> = {
  cracking_blue_right_turn_sign_purple_gold_foot_aura_glow: 's01_hook_belok_kiri_mitos',
  ghibli_city_crossroads_afternoon_right_only_signs_everywhere: 's01_hook_belok_kiri_mitos',
  cars_bikes_looping_right_three_times_transition_golden_ancient_mural_left_god: 's02_dunia_right_only_lore',
  ghibli_topdown_flyover_traffic_spiraling_right_270_deg: 's02_dunia_right_only_lore',
  wooden_table_leftover_instant_noodle_broth_empty_wallet_long_receipt_phone_0mb: 's03_kontrakan_bocor_aura_minus',
  ghibli_cramped_damp_rented_room_leaking_ceiling_bucket: 's03_kontrakan_bocor_aura_minus',
  oncoming_speeding_ojol_motorbike_bright_headlight_right_wall_mentok_sign: 's04_gang_buntu_motor_ngebut',
  ghibli_narrow_jakarta_alley_sunset_brick_wall_right_forbidden_lane_left: 's04_gang_buntu_motor_ngebut',
  neon_90_degree_left_angle_asphalt_frozen_ojol_shocked_bystanders: 's05_klimaks_kaki_gacor_aura',
  ghibli_alley_frozen_time_anime_speed_lines_purple_gold_shockwave: 's05_klimaks_kaki_gacor_aura',
  three_glossy_black_alphards_looping_right_three_times_tire_smoke_sirens: 's06_alphard_muter_muter',
  ghibli_morning_street_outside_cramped_kontrakan_red_carpet: 's06_alphard_muter_muter',
  crowd_holding_glowing_phones_floating_text_aura_kaki_gacor: 's07_aura_farming_sepatu_soldout',
  ghibli_bundaran_hi_crossroads_giant_billboard_left_turn_shoes_sold_out_10m: 's07_aura_farming_sepatu_soldout',
  red_invisible_barrier_right_locked_purple_path_circling_entire_continent: 's08_twist_kanan_terkunci_muter_benua',
  ghibli_luxury_house_gate_on_right_zoom_out_to_world_map_left_loop: 's08_twist_kanan_terkunci_muter_benua',
  warm_breeze_grass_purple_gold_foot_sparkle: 's09_outro_cta_jalur_kiri',
  ghibli_golden_sunset_hill_glowing_left_turn_arrow_sign: 's09_outro_cta_jalur_kiri',
};

export function resolveBelokKiriSceneKey(rawType: string): string | null {
  if (BELOK_KIRI_CANONICAL_IDS.has(rawType)) return rawType;
  return BELOK_KIRI_BG_ALIAS[rawType] ?? null;
}

/**
 * Renders an individual 3-layer parallax slice (1080x1920 native 9:16 coordinate space)
 * for any of the 9 scenes in "Dewa Belok Kiri" (A8 Ghibli x Brain Rot Aura FX).
 */
export function renderBelokKiriSceneLayer(
  sceneKey: string,
  layerProps: Omit<BelokLayerProps, 'uid'>
): React.ReactNode | null {
  const canonicalId = resolveBelokKiriSceneKey(sceneKey);
  if (!canonicalId) return null;

  const fullProps: BelokLayerProps = {
    ...layerProps,
    uid: `belok_${canonicalId}_${layerProps.layer}`,
  };
  const partNode =
    renderBelokKiriPart1(canonicalId, fullProps) ??
    renderBelokKiriPart2(canonicalId, fullProps);
  if (!partNode) return null;

  if (layerProps.layer === 'far') {
    return (
      <g>
        <GhibliPaperDefs uid={fullProps.uid} />
        {partNode}
        <rect
          width="1080"
          height="1920"
          fill="transparent"
          filter={`url(#${fullProps.uid}_paper)`}
          opacity="0.92"
        />
      </g>
    );
  }
  return partNode;
}

/**
 * MainVideo.tsx (1920x1080) router adapter for "Dewa Belok Kiri".
 * Safely returns null for all unrelated stories (zero regression).
 */
export const renderBelokKiriBackground = (
  type: string,
  props: SceneBgProps
): React.ReactNode | null => {
  const canonicalId = resolveBelokKiriSceneKey(type);
  if (!canonicalId) return null;

  const layer = props.layer === 'far' || props.layer === 'fore' ? props.layer : 'mid';
  const node = renderBelokKiriSceneLayer(canonicalId, {
    layer,
    frame: props.frame,
    fps: 30,
    durationInFrames: 270,
  });
  if (!node) return null;

  return (
    <g>
      {layer === 'far' && <rect width="1920" height="1080" fill="#0F172A" />}
      <g transform="translate(960, 540) scale(0.68) translate(-540, -960)">
        {node}
      </g>
    </g>
  );
};
