import React from 'react';
import { SceneBgProps } from '../Act1CityScenes';
import { GhibliPaperDefs } from './GhibliPrimitives';
import { LompatLayerProps, renderLompatJawaPart1 } from './LompatJawaPart1';
import { renderLompatJawaPart2 } from './LompatJawaPart2';

const LOMPAT_JAWA_BG_ALIAS: Record<string, string> = {
  town_square_clock_1559_chalk_line_arrow_to_australia: 's01_hook_lompat_jawa',
  ghibli_late_afternoon_sky_cumulus_java_map_silhouette: 's01_hook_lompat_jawa',
  mosque_toa_sound_rings_stopped_toll_road_bakso_cart_phone_countdown: 's02_aba_aba_nasional',
  ghibli_indonesian_city_village_sunset_orange_blue_sky: 's02_aba_aba_nasional',
  asphalt_ground_lined_flipflops_anime_speed_lines_on_jump: 's03_jongkok_lompat',
  ghibli_crowded_square_silhouettes_squatting_towering_clouds: 's03_jongkok_lompat',
  glowing_crowd_dots_lifted_golden_downward_force_arrows_16_8m_tons: 's04_skala_16juta_ton',
  ghibli_aerial_indonesia_emerald_islands_turquoise_sea: 's04_skala_16juta_ton',
  sunny_meadow_friendly_ghibli_kangaroo_coffee_sign_sydney_5km: 's05_halu_kanguru',
  ghibli_pastel_dream_java_surfing_to_australia_opera_house: 's05_halu_kanguru',
  giant_cosmic_scale_earth_5_97e24kg_vs_microscopic_dot_280m_humans_magnifier: 's06_tamparan_massa_bumi',
  painterly_deep_space_navy_purple_soft_stars: 's06_tamparan_massa_bumi',
  wooden_warteg_table_black_coffee_glass_tiny_ripple_rings: 's07_lempeng_sunda_warteg',
  ghibli_geological_cross_section_java_on_solid_sunda_plate: 's07_lempeng_sunda_warteg',
  comic_pain_sparks_red_yellow_dust_puffs_ground: 's08_encok_berjamaah',
  ghibli_town_square_crowd_hunched_holding_backs: 's08_encok_berjamaah',
  sea_of_mismatched_rubber_flipflops_empty_koyo_cabe_rack_massage_queue_999: 's09_sandal_jepit_koyo',
  ghibli_square_and_local_warung_sunset: 's09_sandal_jepit_koyo',
  locked_distance_ruler_1500km_stacking_chat_bubbles_sick_leave_42: 's10_konklusi_izin_sakit',
  ghibli_golden_sunset_map_indonesia_calm_ocean: 's10_konklusi_izin_sakit',
  wooden_hill_fence_warm_breeze: 's11_outro_cta_tetangga',
  ghibli_sunset_hill_three_floating_destination_icons_kangaroo_fuji_eiffel: 's11_outro_cta_tetangga',
};

const LOMPAT_JAWA_CANONICAL_IDS = new Set([
  's01_hook_lompat_jawa',
  's02_aba_aba_nasional',
  's03_jongkok_lompat',
  's04_skala_16juta_ton',
  's05_halu_kanguru',
  's06_tamparan_massa_bumi',
  's07_lempeng_sunda_warteg',
  's08_encok_berjamaah',
  's09_sandal_jepit_koyo',
  's10_konklusi_izin_sakit',
  's11_outro_cta_tetangga',
]);

export function resolveLompatJawaSceneKey(rawType: string): string | null {
  if (LOMPAT_JAWA_CANONICAL_IDS.has(rawType)) return rawType;
  return LOMPAT_JAWA_BG_ALIAS[rawType] ?? null;
}

/**
 * Renders a native 1080x1920 layer ('far' | 'mid' | 'fore') for any of the 11
 * "280 Juta Orang Lompat Barengan Geser Pulau Jawa" A8 Studio Ghibli scenes.
 */
export function renderLompatJawaSceneLayer(
  sceneKey: string,
  layerProps: Omit<LompatLayerProps, 'uid'>
): React.ReactNode | null {
  const canonical = resolveLompatJawaSceneKey(sceneKey);
  if (!canonical) return null;
  const fullProps: LompatLayerProps = {
    ...layerProps,
    uid: `lompat_${canonical}`,
  };
  const body =
    renderLompatJawaPart1(canonical, fullProps) ??
    renderLompatJawaPart2(canonical, fullProps);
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
};

/**
 * Adapter for Background3D (1920x1080 canvas) with uniform scaling so circles stay circular.
 */
export const renderLompatJawaBackground = (
  type: string,
  props: SceneBgProps
): React.ReactNode | null => {
  const canonical = resolveLompatJawaSceneKey(type);
  if (!canonical) return null;
  const rendered = renderLompatJawaSceneLayer(canonical, {
    layer: props.layer,
    frame: props.frame,
    fps: 30,
    durationInFrames: 300,
  });
  if (rendered === null) return null;

  return (
    <g>
      {props.layer === 'far' && (
        <g>
          <radialGradient id={`lompat169_${canonical}_matte`} cx="50%" cy="46%" r="72%">
            <stop offset="0%" stopColor="#1E3A5F" />
            <stop offset="68%" stopColor="#0F172A" />
            <stop offset="100%" stopColor="#070B14" />
          </radialGradient>
          <rect width="1920" height="1080" fill={`url(#lompat169_${canonical}_matte)`} />
        </g>
      )}
      <g transform="translate(592, -110) scale(0.68)">{rendered}</g>
    </g>
  );
};
