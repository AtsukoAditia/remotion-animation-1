import React from 'react';
import { SceneBgProps } from '../Act1CityScenes';
import { GhibliPaperDefs } from '../ghibli/GhibliPrimitives';
import { CozyLayerProps, renderKucingPart1 } from './KucingHilangPart1';
import { renderKucingPart2 } from './KucingHilangPart2';

const KUCING_BG_ALIAS: Record<string, string> = {
  parked_scooter_warm_seat_empty_cat_collar_dark_drain_glowing_eyes: 's01_hook_600juta_kucing',
  cozy_indonesian_alley_morning_pastel_houses_golden_sky: 's01_hook_600juta_kucing',
  empty_minimarket_doormat_warteg_wooden_bench_untouched_blue_cat_bowl: 's02_minimarket_warteg_sepi',
  cozy_indonesian_shophouses_morning_trees_slanted_sunlight: 's02_minimarket_warteg_sepi',
  wooden_counter_closed_sign_glowing_smartphone_breaking_news_chart: 's03_petshop_kolaps_digital',
  cozy_petshop_wooden_shelves_dusty_litter_sacks_canned_food: 's03_petshop_kolaps_digital',
  stacked_grain_and_rice_sacks_wooden_pallets_sunbeam_10000_years_stamp: 's04_sejarah_10ribu_tahun',
  storybook_ancient_egypt_granary_mural_fading_to_modern_rice_warehouse: 's04_sejarah_10ribu_tahun',
  gnawed_vegetable_sacks_wooden_crates_floor_footprints_scurrying_rat_silhouettes: 's05_ledakan_tikus_pasar',
  indonesian_traditional_market_aisle_tarps_hanging_warm_bulbs_dusk: 's05_ledakan_tikus_pasar',
  chewed_electrical_and_fiber_cables_sparking_blue_orange_smoke: 's06_gudang_beras_korsleting',
  warehouse_leaking_rice_sacks_transition_wooden_house_ceiling_beams: 's06_gudang_beras_korsleting',
  rain_puddle_reflecting_yellow_leptospirosis_warning_sign_empty_rat_traps: 's07_wabah_kota_hujan',
  dense_indonesian_alley_rainy_twilight_hazy_yellow_streetlamps: 's07_wabah_kota_hujan',
  lush_city_park_banyan_branches_flocks_colorful_wild_birds_basking_lizard: 's08_plot_twist_burung_selamat',
  breaking_rain_clouds_radiant_blue_sky_golden_morning_sun: 's08_plot_twist_burung_selamat',
  chemical_sprayer_tanks_skull_bait_boxes_murky_toxic_runoff_stream: 's09_paradoks_racun_kimia',
  bright_bird_sky_top_fading_to_grey_city_drainage_below: 's09_paradoks_racun_kimia',
  warm_wooden_windowsill_single_cat_bell_collar_faint_pawprint_dust: 's10_konklusi_penjaga_peradaban',
  cozy_golden_hour_sunset_over_indonesian_rooftops_pink_orange_clouds: 's10_konklusi_penjaga_peradaban',
  wooden_terrace_table_ceramic_cat_bowl_left_glowing_bird_feather_right: 's11_outro_debat_cta',
  warm_terrace_sunset_soft_glowing_garden_lanterns: 's11_outro_debat_cta',
};

export function resolveKucingSceneKey(rawType: string): string | null {
  if (rawType in KUCING_BG_ALIAS) return KUCING_BG_ALIAS[rawType];
  if (rawType.startsWith('s0') || rawType.startsWith('s1')) {
    return rawType;
  }
  return null;
}

/**
 * Renders a native 1080x1920 layer ('far' | 'mid' | 'fore') for any of the 11
 * "Semua Kucing Hilang" A4: Cozy Storytelling scenes with full-height gouache grain
 * and optional depth-sorted background extras (`figuransNode`).
 */
export function renderKucingSceneLayer(
  sceneKey: string,
  layerProps: Omit<CozyLayerProps, 'uid'>
): React.ReactNode | null {
  const canonical = resolveKucingSceneKey(sceneKey);
  if (!canonical) return null;
  const fullProps: CozyLayerProps = {
    ...layerProps,
    uid: `kucing_${canonical}`,
  };
  const body =
    renderKucingPart1(canonical, fullProps) ??
    renderKucingPart2(canonical, fullProps);
  if (body === null) return null;

  return (
    <g>
      {layerProps.layer === 'far' && <GhibliPaperDefs uid={fullProps.uid} />}
      {body}
      {layerProps.layer === 'far' && (
        <rect
          width="1080"
          height="1920"
          fill="transparent"
          filter={`url(#${fullProps.uid}_paper)`}
          opacity="0.92"
        />
      )}
    </g>
  );
}

/**
 * Adapter for Background3D (1920x1080 canvas) using uniform scaling (zero vertical squash).
 */
export const renderKucingBackground = (
  type: string,
  props: SceneBgProps & { figuransNode?: React.ReactNode }
): React.ReactNode | null => {
  const canonical = resolveKucingSceneKey(type);
  if (!canonical) return null;
  const rendered = renderKucingSceneLayer(canonical, {
    layer: props.layer,
    frame: props.frame,
    fps: 30,
    durationInFrames: 300,
    figuransNode: props.figuransNode,
  });
  if (rendered === null) return null;

  // Center uniformly inside a warm storybook backdrop without vertical squash distortion
  return (
    <g>
      {props.layer === 'far' && (
        <g>
          <radialGradient id={`kucing169_${canonical}_matte`} cx="50%" cy="46%" r="72%">
            <stop offset="0%" stopColor="#44403C" />
            <stop offset="65%" stopColor="#292524" />
            <stop offset="100%" stopColor="#1C1917" />
          </radialGradient>
          <rect width="1920" height="1080" fill={`url(#kucing169_${canonical}_matte)`} />
        </g>
      )}
      <g transform="translate(592, -110) scale(0.68)">{rendered}</g>
    </g>
  );
};
