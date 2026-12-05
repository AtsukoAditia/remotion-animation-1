import React from 'react';
import { SceneBgProps } from '../Act1CityScenes';
import { GhibliPaperDefs, renderGouachePaperWash } from './GhibliPrimitives';
import { renderSaljuChapter1to2, SaljuLayerProps } from './SaljuChapters1to2';
import { renderSaljuChapter3to4 } from './SaljuChapters3to4';

const SALJU_BG_ALIAS: Record<string, string> = {
  indonesian_living_room_open_window_cracking_ceiling: 's01_hook_atap_ambruk',
  ghibli_jakarta_snow_sky_pale_overcast: 's01_hook_atap_ambruk',
  indonesian_street_snow_covered_scooters_bakso_cart_thermometer: 's02_jakarta_putih',
  ghibli_monas_skyline_snowstorm_clouds: 's02_jakarta_putih',
  house_porch_frozen_laundry_wilted_tropical_pots: 's03_konten_hipotermia',
  ghibli_pastel_alley_houses_neighbors_filming_snow: 's03_konten_hipotermia',
  indonesian_suburban_house_bending_light_steel_roof_40cm_wet_snow: 's04_atap_baja_ringan',
  ghibli_heavy_storm_grey_blue_sky: 's04_atap_baja_ringan',
  glossy_black_ice_highway_skidding_motorbikes_hazard_cars: 's05_tol_lumpuh_black_ice',
  ghibli_elevated_jakarta_toll_foggy_towers: 's05_tol_lumpuh_black_ice',
  dark_living_room_flickering_candle_stacked_blankets_thermos: 's06_blackout_pln',
  ghibli_snowy_night_neighborhood_sparking_pln_transformer: 's06_blackout_pln',
  frozen_collapsed_rice_stalks_transition_empty_market_rice_bins: 's07_gagal_panen_pangan',
  ghibli_frozen_rice_terraces_white_volcano_mist: 's07_gagal_panen_pangan',
  kitchen_sink_frozen_faucet_cutaway_bursting_shallow_pvc_pipe: 's08_pipa_air_pecah',
  ghibli_frosted_indonesian_kitchen_tile_wall: 's08_pipa_air_pecah',
  dim_closed_room_makeshift_clay_fire_stove_melting_snow_pot_rising_smoke: 's09_minus_12_asap',
  ghibli_freezing_night_dense_houses_smoke_from_vents: 's09_minus_12_asap',
  rapid_snowmelt_rushing_brown_flash_flood_indonesian_city_bridge: 's10_plot_twist_banjir_bandang',
  ghibli_breaking_clouds_blazing_equatorial_sun: 's10_plot_twist_banjir_bandang',
  second_floor_balcony_survival_backpack_water_gallon_canned_food_table: 's11_outro_cta_survival',
  ghibli_warm_golden_hour_sky_towering_cumulus_clouds: 's11_outro_cta_survival',
};

export function resolveSaljuSceneKey(rawType: string): string | null {
  if (
    rawType.startsWith('s0') ||
    rawType === 's10_plot_twist_banjir_bandang' ||
    rawType === 's11_outro_cta_survival'
  ) {
    return rawType;
  }
  return SALJU_BG_ALIAS[rawType] ?? null;
}

/**
 * Renders a native 1080x1920 layer ('far' | 'mid' | 'fore') for any of the 11
 * "Indonesia Turun Salju 1 Bulan" scenes with A8 Studio Ghibli gouache paper wash.
 */
export function renderSaljuSceneLayer(
  sceneKey: string,
  layerProps: Omit<SaljuLayerProps, 'uid'>
): React.ReactNode | null {
  const canonical = resolveSaljuSceneKey(sceneKey);
  if (!canonical) return null;
  const fullProps: SaljuLayerProps = {
    ...layerProps,
    uid: `salju_${canonical}`,
  };
  const body =
    renderSaljuChapter1to2(canonical, fullProps) ??
    renderSaljuChapter3to4(canonical, fullProps);
  if (body === null) return null;

  return (
    <g>
      {layerProps.layer === 'far' && <GhibliPaperDefs uid={fullProps.uid} />}
      {body}
      {layerProps.layer === 'far' && renderGouachePaperWash(fullProps.uid)}
    </g>
  );
}

/**
 * Adapter for Background3D (1920x1080 canvas) so generic previews or
 * Master16x9 can display any Salju scene cleanly without distortion.
 */
export const renderSaljuIndonesiaBackground = (
  type: string,
  props: SceneBgProps
): React.ReactNode | null => {
  const canonical = resolveSaljuSceneKey(type);
  if (!canonical) return null;
  const rendered = renderSaljuSceneLayer(canonical, {
    layer: props.layer,
    frame: props.frame,
    fps: 30,
    durationInFrames: 300,
  });
  if (rendered === null) return null;

  return (
    <g transform="translate(420, 0) scale(1, 0.5625)">
      {rendered}
    </g>
  );
};
