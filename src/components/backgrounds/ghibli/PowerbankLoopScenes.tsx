import React from 'react';
import { interpolate } from 'remotion';
import { PowerbankTelemetrySpec } from '../../../types';
import { SceneBgProps } from '../Act1CityScenes';
import { DualPowerbankRig } from '../../props/DualPowerbankRig';
import {
  GHIBLI_CEL_SHADOW,
  GHIBLI_INK,
  GhibliCumulus,
  GhibliPaperDefs,
} from './GhibliPrimitives';

export interface PowerbankLayerProps {
  layer: 'far' | 'mid' | 'fore';
  frame: number;
  fps: number;
  durationInFrames: number;
  beatProgress: number;
  telemetry?: PowerbankTelemetrySpec;
  uid: string;
}

const POWERBANK_CANONICAL_IDS = new Set([
  's01_hook_kabel_silang',
  's02_alur_ngawur_loop',
  's03_halu_sumber_abadi',
  's04_lcd_glitch_zona_merah',
  's05_tamparan_energi_panas',
  's06_kompak_mati_nol',
  's07_outro_cta_tongkrongan',
]);

const POWERBANK_BG_ALIAS: Record<string, string> = {
  ghibli_warm_afternoon_tabletop_window_desk_lamp: 's01_hook_kabel_silang',
  wooden_desk_coffee_mug_dual_powerbanks_crossed_usbc: 's01_hook_kabel_silang',
  ghibli_tabletop_45deg_angle_glowing_infinity_hologram: 's02_alur_ngawur_loop',
  dual_powerbanks_cyan_gold_flowing_pulses_green_leds: 's02_alur_ngawur_loop',
  ghibli_warm_study_wall_stopped_pln_meter_listrik_gratis: 's03_halu_sumber_abadi',
  multi_usb_hub_5_phones_tablet_mini_fan_powered_by_loop: 's03_halu_sumber_abadi',
  ghibli_tabletop_red_heat_warning_tint_window: 's04_lcd_glitch_zona_merah',
  closeup_glitching_lcd_rising_thermometer_red_heat_haze: 's04_lcd_glitch_zona_merah',
  ghibli_blueprint_amber_tabletop_cutaway_background: 's05_tamparan_energi_panas',
  xray_copper_wire_converter_chip_shrinking_energy_packets_heat_leak: 's05_tamparan_energi_panas',
  ghibli_dimming_dusk_tabletop_cooling_shadow: 's06_kompak_mati_nol',
  dual_powerbanks_blinking_zero_percent_double_blackout_vapor: 's06_kompak_mati_nol',
  ghibli_warm_desk_lamp_evening_calm_room: 's07_outro_cta_tongkrongan',
  dead_powerbanks_smartphone_share_button_grup_tongkrongan: 's07_outro_cta_tongkrongan',
};

export function resolvePowerbankSceneKey(rawType: string): string | null {
  if (POWERBANK_CANONICAL_IDS.has(rawType)) return rawType;
  return POWERBANK_BG_ALIAS[rawType] ?? null;
}

const GhibliDeskLampAndWindow: React.FC<{
  uid: string;
  frame: number;
  dimFactor?: number;
  warmLampOn?: boolean;
}> = ({ uid, frame, dimFactor = 0, warmLampOn = true }) => {
  const cloudDrift = (frame * 0.35) % 820;
  return (
    <g>
      <linearGradient id={`${uid}_wall`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={dimFactor > 0.5 ? '#1E293B' : '#FFFBEB'} />
        <stop offset="72%" stopColor={dimFactor > 0.5 ? '#334155' : '#FEF3C7'} />
        <stop offset="100%" stopColor={dimFactor > 0.5 ? '#0F172A' : '#FDE68A'} />
      </linearGradient>
      <rect width="1080" height="1920" fill={`url(#${uid}_wall)`} />
      {/* Afternoon Sunlit Study Window */}
      <g transform="translate(80, 175)">
        <rect x="0" y="0" width="460" height="540" rx="14" fill="#38BDF8" stroke="#78350F" strokeWidth="14" />
        <rect x="14" y="14" width="432" height="512" fill={dimFactor > 0.5 ? '#334155' : '#BAE6FD'} />
        {dimFactor < 0.7 && (
          <g>
            <circle cx="350" cy="120" r="54" fill="#FEF08A" opacity="0.9" />
            <GhibliCumulus x={-40 + cloudDrift * 0.45} y={195} scale={0.58} tone="day" />
          </g>
        )}
        <line x1="230" y1="14" x2="230" y2="526" stroke="#78350F" strokeWidth="10" />
        <line x1="14" y1="270" x2="446" y2="270" stroke="#78350F" strokeWidth="10" />
      </g>
      {/* Articulated Cozy Study Desk Lamp */}
      <g transform="translate(910, 620)">
        <path d="M 65 440 L 95 160 L -45 -65" stroke="#334155" strokeWidth="18" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <polygon points="-135,-120 35,-120 55,-10 -155,-10" fill="#15803D" stroke={GHIBLI_INK} strokeWidth="6" />
        {warmLampOn && (
          <polygon points="-155,-10 55,-10 190,620 -360,620" fill="#FEF08A" opacity={dimFactor > 0.5 ? 0.14 : 0.28} />
        )}
      </g>
    </g>
  );
};

const WoodenTabletopSurface: React.FC<{ dark?: boolean }> = ({ dark = false }) => (
  <g>
    <rect x="0" y="1140" width="1080" height="780" fill={dark ? '#5C2B0E' : '#B45309'} />
    <line x1="0" y1="1140" x2="1080" y2="1140" stroke={GHIBLI_INK} strokeWidth="6" />
    {[140, 320, 560, 790, 960].map((lx) => (
      <line key={lx} x1={lx} y1="1140" x2={lx - 80} y2="1920" stroke={dark ? '#3F1D0B' : '#78350F'} strokeWidth="4" opacity="0.45" />
    ))}
    {/* Steaming Coffee Mug on Far-Left Tabletop */}
    <g transform="translate(120, 1145)">
      <ellipse cx="0" cy="48" rx="48" ry="12" fill={GHIBLI_CEL_SHADOW} />
      <rect x="-34" y="-26" width="68" height="68" rx="10" fill="#FFFBEB" stroke={GHIBLI_INK} strokeWidth="5" />
      <path d="M 34 -12 Q 56 -12 56 8 Q 56 26 34 26" stroke={GHIBLI_INK} strokeWidth="5" fill="none" />
      <ellipse cx="0" cy="-20" rx="28" ry="8" fill="#78350F" />
    </g>
  </g>
);

const renderS01HookKabelSilang = ({
  layer,
  frame,
  durationInFrames,
  telemetry,
  uid,
}: PowerbankLayerProps) => {
  if (layer === 'far') {
    return <GhibliDeskLampAndWindow uid={uid} frame={frame} />;
  }
  if (layer === 'mid') {
    const plugProg = Math.min(1, frame / 36);
    const cableSpeed = frame >= 36 ? 1 : 0;
    return (
      <g>
        <WoodenTabletopSurface />
        <DualPowerbankRig
          frame={frame}
          durationInFrames={durationInFrames}
          telemetry={telemetry}
          x={540}
          y={1140}
          crossedLoopActive={plugProg >= 0.85}
          cablePulseSpeed={cableSpeed}
        />
      </g>
    );
  }
  return (
    <g opacity="0.42">
      <rect x="0" y="1820" width="1080" height="100" fill="#451A03" />
    </g>
  );
};

const renderS02AlurNgawurLoop = ({
  layer,
  frame,
  durationInFrames,
  telemetry,
  uid,
}: PowerbankLayerProps) => {
  const pulse = 0.65 + 0.35 * Math.sin(frame * 0.18);
  if (layer === 'far') {
    return (
      <g>
        <GhibliDeskLampAndWindow uid={uid} frame={frame} />
        {/* Glowing Cyan & Gold Infinity Hologram */}
        <g transform="translate(540, 560)" opacity={0.75 * pulse}>
          <path
            d="M -180 0 C -180 -120, -25 -120, 0 0 C 25 120, 180 120, 180 0 C 180 -120, 25 -120, 0 0 C -25 120, -180 120, -180 0 Z"
            fill="none"
            stroke="#38BDF8"
            strokeWidth="28"
            strokeLinecap="round"
          />
          <path
            d="M -180 0 C -180 -120, -25 -120, 0 0 C 25 120, 180 120, 180 0 C 180 -120, 25 -120, 0 0 C -25 120, -180 120, -180 0 Z"
            fill="none"
            stroke="#FEF08A"
            strokeWidth="12"
            strokeDasharray="24 18"
            strokeDashoffset={-frame * 5}
            strokeLinecap="round"
          />
        </g>
      </g>
    );
  }
  if (layer === 'mid') {
    return (
      <g>
        <WoodenTabletopSurface />
        <DualPowerbankRig
          frame={frame}
          durationInFrames={durationInFrames}
          telemetry={telemetry}
          x={540}
          y={1145}
          scale={1.06}
          cablePulseSpeed={1.7}
        />
      </g>
    );
  }
  return (
    <g opacity="0.55">
      <circle cx="145" cy="1660" r="14" fill="#38BDF8" />
      <circle cx="935" cy="1710" r="16" fill="#FACC15" />
    </g>
  );
};

const renderS03HaluSumberAbadi = ({
  layer,
  frame,
  durationInFrames,
  telemetry,
  uid,
}: PowerbankLayerProps) => {
  const fanSpin = (frame * 24) % 360;
  if (layer === 'far') {
    return (
      <g>
        <GhibliDeskLampAndWindow uid={uid} frame={frame} />
        {/* Stopped PLN Meter Sticker on Study Wall */}
        <g transform="translate(760, 385)">
          <rect x="-125" y="-110" width="250" height="220" rx="16" fill="#F8FAFC" stroke={GHIBLI_INK} strokeWidth="6" />
          <rect x="-92" y="-58" width="184" height="58" rx="8" fill="#0F172A" />
          <text x="0" y="-20" fill="#4ADE80" fontSize="28" fontWeight="900" textAnchor="middle" fontFamily="monospace">
            0000.0
          </text>
          <rect x="-108" y="22" width="216" height="44" rx="8" fill="#16A34A" stroke={GHIBLI_INK} strokeWidth="3.5" />
          <text x="0" y="51" fill="#FFFFFF" fontSize="19" fontWeight="900" textAnchor="middle">
            LISTRIK GRATIS!
          </text>
        </g>
      </g>
    );
  }
  if (layer === 'mid') {
    return (
      <g>
        <WoodenTabletopSurface />
        {/* Multi-USB Splitter Hub + 5 Connected Phones & Tablet + Mini Desk Fan */}
        <g transform="translate(540, 915)">
          {/* Multi-USB Hub Box */}
          <rect x="-110" y="0" width="220" height="46" rx="10" fill="#1E293B" stroke={GHIBLI_INK} strokeWidth="5" />
          {[-280, -155, -20, 115, 255].map((px, idx) => (
            <g key={px}>
              <path d={`M ${px * 0.25} 0 Q ${px * 0.7} -65 ${px} -145`} stroke="#38BDF8" strokeWidth="6" fill="none" />
              <rect x={px - 28} y="-225" width="56" height="92" rx="10" fill="#0F172A" stroke={GHIBLI_INK} strokeWidth="4" />
              <rect x={px - 22} y="-217" width="44" height="76" rx="6" fill={idx === 2 ? '#FACC15' : '#4ADE80'} />
              <text x={px} y="-175" fill="#0F172A" fontSize="14" fontWeight="900" textAnchor="middle">100%</text>
            </g>
          ))}
          {/* Mini Spinning USB Fan on Right */}
          <g transform="translate(365, -45)">
            <rect x="-8" y="0" width="16" height="65" fill="#475569" stroke={GHIBLI_INK} strokeWidth="3" />
            <circle cx="0" cy="-22" r="54" fill="rgba(224,242,254,0.45)" stroke={GHIBLI_INK} strokeWidth="4" />
            <g transform={`translate(0, -22) rotate(${fanSpin})`}>
              <ellipse cx="0" cy="-22" rx="10" ry="22" fill="#38BDF8" />
              <ellipse cx="0" cy="22" rx="10" ry="22" fill="#38BDF8" />
              <ellipse cx="-22" cy="0" rx="22" ry="10" fill="#0284C7" />
              <ellipse cx="22" cy="0" rx="22" ry="10" fill="#0284C7" />
            </g>
          </g>
        </g>
        <DualPowerbankRig
          frame={frame}
          durationInFrames={durationInFrames}
          telemetry={telemetry}
          x={540}
          y={1210}
          scale={0.84}
          cablePulseSpeed={1.9}
        />
      </g>
    );
  }
  return (
    <g opacity="0.5">
      <circle cx="95" cy="1790" r="32" fill="#FACC15" />
    </g>
  );
};

const renderS04LcdGlitchZonaMerah = ({
  layer,
  frame,
  durationInFrames,
  telemetry,
  uid,
}: PowerbankLayerProps) => {
  if (layer === 'far') {
    return (
      <g>
        <GhibliDeskLampAndWindow uid={uid} frame={frame} />
        <rect width="1080" height="1920" fill="#DC2626" opacity="0.22" />
      </g>
    );
  }
  if (layer === 'mid') {
    return (
      <g>
        <WoodenTabletopSurface />
        <DualPowerbankRig
          frame={frame}
          durationInFrames={durationInFrames}
          telemetry={telemetry}
          x={540}
          y={1115}
          scale={1.18}
          showThermometer
          heatHaze
          cablePulseSpeed={2.2}
        />
      </g>
    );
  }
  return (
    <g opacity="0.5">
      <rect width="1080" height="1920" fill="none" stroke="#EF4444" strokeWidth="75" />
    </g>
  );
};

const renderS05TamparanEnergiPanas = ({
  layer,
  frame,
  durationInFrames,
  telemetry,
  uid,
}: PowerbankLayerProps) => {
  const packetProg = (frame * 0.018) % 1;
  const px = 160 + packetProg * 760;
  const curEnergy =
    packetProg < 0.35
      ? 100
      : packetProg < 0.72
      ? Math.round(interpolate(packetProg, [0.35, 0.72], [100, 75]))
      : Math.round(interpolate(packetProg, [0.72, 1.0], [75, 55]));

  if (layer === 'far') {
    return (
      <g>
        <rect width="1080" height="1920" fill="#FFFBEB" />
        {/* Technical Ghibli Blueprint Grid */}
        <g stroke="#CBD5E1" strokeWidth="2" opacity="0.55">
          {Array.from({ length: 12 }).map((_, i) => (
            <line key={`v${i}`} x1={i * 96} y1="0" x2={i * 96} y2="1920" />
          ))}
          {Array.from({ length: 20 }).map((_, i) => (
            <line key={`h${i}`} x1="0" y1={i * 96} x2="1080" y2={i * 96} />
          ))}
        </g>
        {/* Cutaway Header Tag */}
        <g transform="translate(540, 320)">
          <rect x="-320" y="-44" width="640" height="88" rx="18" fill="#1E293B" stroke={GHIBLI_INK} strokeWidth="5" />
          <text x="0" y="10" fill="#FACC15" fontSize="28" fontWeight="900" textAnchor="middle">
            CUTAWAY KONVERTER & KABEL USB-C
          </text>
        </g>
      </g>
    );
  }

  if (layer === 'mid') {
    return (
      <g>
        <WoodenTabletopSurface />
        {/* Large Cutaway Copper Wire & IC Converter Chip (Top Midframe) */}
        <g transform="translate(540, 790)">
          {/* Outer Jacket Cutaway */}
          <rect x="-450" y="-58" width="900" height="116" rx="26" fill="#334155" stroke={GHIBLI_INK} strokeWidth="6" />
          {/* Inner Shiny Copper Core */}
          <rect x="-430" y="-28" width="860" height="56" rx="14" fill="#EA580C" stroke="#7C2D12" strokeWidth="4" />
          {/* Central IC Buck-Boost Converter Chip */}
          <rect x="-110" y="-92" width="220" height="184" rx="18" fill="#065F46" stroke={GHIBLI_INK} strokeWidth="6" />
          <rect x="-78" y="-62" width="156" height="124" rx="10" fill="#0F172A" />
          <text x="0" y="-10" fill="#38BDF8" fontSize="20" fontWeight="900" textAnchor="middle">IC CONVERTER</text>
          <text x="0" y="24" fill="#EF4444" fontSize="22" fontWeight="900" textAnchor="middle">-25% HEAT</text>

          {/* Moving Shrinking Energy Packet Pill along Copper Wire */}
          <g transform={`translate(${px - 540}, 0)`}>
            <rect x="-56" y="-34" width="112" height="68" rx="16" fill={curEnergy >= 85 ? '#22C55E' : '#F59E0B'} stroke="#FFFFFF" strokeWidth="4" />
            <text x="0" y="9" fill="#0F172A" fontSize="28" fontWeight="900" textAnchor="middle" fontFamily="monospace">
              {curEnergy}%
            </text>
          </g>

          {/* Rising Thermal Red Leak Arrows Escaping Chip & Wire! */}
          {[-180, 0, 180].map((ax, idx) => {
            const lift = ((frame * 2.4 + idx * 20) % 70);
            return (
              <g key={ax} transform={`translate(${ax}, ${-108 - lift})`} opacity={1 - lift / 70}>
                <path d="M 0 36 L 0 -18 M -16 0 L 0 -18 L 16 0" stroke="#EF4444" strokeWidth="8" fill="none" strokeLinecap="round" />
              </g>
            );
          })}
        </g>

        <DualPowerbankRig
          frame={frame}
          durationInFrames={durationInFrames}
          telemetry={telemetry}
          x={540}
          y={1245}
          scale={0.82}
          showThermometer
          heatHaze
        />
      </g>
    );
  }

  return (
    <g opacity="0.38">
      <rect width="1080" height="1920" fill="none" stroke="#F97316" strokeWidth="60" />
    </g>
  );
};

const renderS06KompakMatiNol = ({
  layer,
  frame,
  durationInFrames,
  telemetry,
  uid,
}: PowerbankLayerProps) => {
  return layer === 'far' ? (
    <GhibliDeskLampAndWindow uid={uid} frame={frame} dimFactor={0.85} warmLampOn={false} />
  ) : layer === 'mid' ? (
    <g>
      <WoodenTabletopSurface dark />
      <DualPowerbankRig
        frame={frame}
        durationInFrames={durationInFrames}
        telemetry={telemetry}
        x={540}
        y={1135}
        scale={1.04}
        blinkZeroDead
        crossedLoopActive={false}
      />
    </g>
  ) : (
    <g opacity="0.62">
      <rect width="1080" height="1920" fill="none" stroke="#090D16" strokeWidth="120" />
    </g>
  );
};

const renderS07OutroCtaTongkrongan = ({
  layer,
  frame,
  durationInFrames,
  telemetry,
  uid,
}: PowerbankLayerProps) => {
  const pulseBtn = 0.96 + Math.sin(frame * 0.16) * 0.04;
  if (layer === 'far') {
    return <GhibliDeskLampAndWindow uid={uid} frame={frame} dimFactor={0.55} warmLampOn />;
  }
  if (layer === 'mid') {
    return (
      <g>
        <WoodenTabletopSurface dark />
        <DualPowerbankRig
          frame={frame}
          durationInFrames={durationInFrames}
          telemetry={telemetry}
          x={375}
          y={1195}
          scale={0.78}
          isBlackoutDead
          crossedLoopActive={false}
        />
        {/* Glowing Smartphone on Right Showing Green SHARE -> GRUP TONGKRONGAN */}
        <g transform="translate(805, 1020) rotate(-4)">
          <ellipse cx="0" cy="235" rx="145" ry="26" fill={GHIBLI_CEL_SHADOW} />
          <rect x="-155" y="-235" width="310" height="470" rx="34" fill="#0F172A" stroke="#FEF08A" strokeWidth="6" />
          <rect x="-136" y="-205" width="272" height="410" rx="22" fill="#ECFDF5" />
          <rect x="-112" y="-170" width="224" height="90" rx="14" fill="#FFFBEB" stroke={GHIBLI_INK} strokeWidth="3.5" />
          <text x="0" y="-132" fill="#059669" fontSize="18" fontWeight="900" textAnchor="middle">GRUP TONGKRONGAN</text>
          <text x="0" y="-102" fill="#1E293B" fontSize="16" fontWeight="800" textAnchor="middle">Stop percaya mitos loop! 😂</text>
          <g transform={`translate(0, 62) scale(${pulseBtn})`}>
            <rect x="-108" y="-44" width="216" height="88" rx="22" fill="#16A34A" stroke={GHIBLI_INK} strokeWidth="5" />
            <text x="0" y="11" fill="#FFFFFF" fontSize="30" fontWeight="900" textAnchor="middle">
              SHARE 📲
            </text>
          </g>
        </g>
      </g>
    );
  }
  return (
    <g opacity="0.45">
      <rect width="1080" height="1920" fill="none" stroke="#78350F" strokeWidth="90" />
    </g>
  );
};

export function renderPowerbankLoopSceneLayer(
  sceneKey: string,
  layerProps: Omit<PowerbankLayerProps, 'uid'>
): React.ReactNode | null {
  const canonicalId = resolvePowerbankSceneKey(sceneKey);
  if (!canonicalId) return null;

  const fullProps: PowerbankLayerProps = {
    ...layerProps,
    uid: `pbloop_${canonicalId}_${layerProps.layer}`,
  };

  let node: React.ReactNode = null;
  switch (canonicalId) {
    case 's01_hook_kabel_silang':
      node = renderS01HookKabelSilang(fullProps);
      break;
    case 's02_alur_ngawur_loop':
      node = renderS02AlurNgawurLoop(fullProps);
      break;
    case 's03_halu_sumber_abadi':
      node = renderS03HaluSumberAbadi(fullProps);
      break;
    case 's04_lcd_glitch_zona_merah':
      node = renderS04LcdGlitchZonaMerah(fullProps);
      break;
    case 's05_tamparan_energi_panas':
      node = renderS05TamparanEnergiPanas(fullProps);
      break;
    case 's06_kompak_mati_nol':
      node = renderS06KompakMatiNol(fullProps);
      break;
    case 's07_outro_cta_tongkrongan':
      node = renderS07OutroCtaTongkrongan(fullProps);
      break;
  }

  if (!node) return null;

  if (layerProps.layer === 'far') {
    return (
      <g>
        <GhibliPaperDefs uid={fullProps.uid} />
        {node}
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

  return node;
}

/**
 * Background3D.tsx router adapter (cleanly renders full 1080x1920 scenes in 1920x1080 too).
 */
export const renderPowerbankLoopBackground = (
  type: string,
  props: SceneBgProps & { telemetry?: PowerbankTelemetrySpec; durationInFrames?: number }
): React.ReactNode | null => {
  const canonicalId = resolvePowerbankSceneKey(type);
  if (!canonicalId) return null;

  const layer = props.layer === 'far' || props.layer === 'fore' ? props.layer : 'mid';
  const node = renderPowerbankLoopSceneLayer(canonicalId, {
    layer,
    frame: props.frame,
    fps: 30,
    durationInFrames: props.durationInFrames ?? 240,
    beatProgress: props.beatProgress ?? 0,
    telemetry: props.telemetry,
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
