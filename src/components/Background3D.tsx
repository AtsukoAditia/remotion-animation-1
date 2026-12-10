import React from 'react';
import { useCurrentFrame } from 'remotion';
import { PowerbankTelemetrySpec } from '../types';
import { renderAct1Scene } from './backgrounds/Act1CityScenes';
import { renderAct2Scene } from './backgrounds/Act2CollapseScenes';
import { renderAct3Scene } from './backgrounds/Act3SurvivalScenes';
import { renderPart2AdaptScene } from './backgrounds/Part2AdaptScenes';
import { renderPart2CrisisScene } from './backgrounds/Part2CrisisScenes';
import { renderPart3PrimeScene } from './backgrounds/Part3PrimeScenes';
import { renderPart3ElderScene } from './backgrounds/Part3ElderScenes';
import { renderPart4FinaleScene } from './backgrounds/Part4FinaleScenes';
import { renderTimeStopOneShotScene } from './backgrounds/TimeStopOneShotScenes';
import { renderInflationOneShotScene } from './backgrounds/InflationOneShotScenes';
import { renderXRayStoryBackground } from './backgrounds/XRayStoryBackgrounds';
import { renderWapresGhibliBackground } from './backgrounds/WapresGhibliBackgrounds';
import { renderGhibliSeriesBackground } from './backgrounds/ghibli';
import { renderSaljuIndonesiaBackground } from './backgrounds/ghibli/SaljuIndonesiaBackgrounds';
import { renderLompatJawaBackground } from './backgrounds/ghibli/LompatJawaBackgrounds';
import { renderBelokKiriBackground } from './backgrounds/ghibli/BelokKiriBackgrounds';
import { renderPowerbankLoopBackground } from './backgrounds/ghibli/PowerbankLoopScenes';
import { renderKucingBackground } from './backgrounds/cozy/KucingHilangBackgrounds';

interface Background3DProps {
  type: string;
  layer: 'far' | 'mid' | 'fore';
  visualStyle?: string;
  beatIdx?: number;
  beatProgress?: number;
  frozen?: boolean;
  freezeFrame?: number;
  figuransNode?: React.ReactNode;
  telemetry?: PowerbankTelemetrySpec;
  durationInFrames?: number;
}

/**
 * 3-Layer Depth Parallax Environment System (Far 0.32x | Mid 1.0x | Foreground 1.55x)
 * Dispatches across Part 1 (14 scenes), Part 2 (12 scenes), Part 3 (11 scenes), Part 4 Finale (10 scenes),
 * and One-Shot specials (e.g. Time-Stop).
 */
export const Background3D: React.FC<Background3DProps> = ({
  type,
  layer,
  visualStyle,
  beatIdx = 0,
  beatProgress = 0,
  frozen = false,
  freezeFrame = 0,
  figuransNode,
  telemetry,
  durationInFrames,
}) => {
  const rawFrame = useCurrentFrame();
  const frame = frozen ? freezeFrame : rawFrame;
  const props = { layer, frame, beatIdx, beatProgress, frozen, liveFrame: rawFrame };

  const ghibliSeriesBg = renderGhibliSeriesBackground(type, props, visualStyle);
  if (ghibliSeriesBg !== null) return <>{ghibliSeriesBg}</>;

  const saljuBg = renderSaljuIndonesiaBackground(type, props);
  if (saljuBg !== null) return <>{saljuBg}</>;

  const lompatJawaBg = renderLompatJawaBackground(type, props);
  if (lompatJawaBg !== null) return <>{lompatJawaBg}</>;

  const belokKiriBg = renderBelokKiriBackground(type, props);
  if (belokKiriBg !== null) return <>{belokKiriBg}</>;

  const powerbankBg = renderPowerbankLoopBackground(type, {
    ...props,
    telemetry,
    durationInFrames,
  });
  if (powerbankBg !== null) return <>{powerbankBg}</>;

  const kucingBg = renderKucingBackground(type, { ...props, figuransNode });
  if (kucingBg !== null) return <>{kucingBg}</>;

  const wapresGhibliBg = renderWapresGhibliBackground(type, props);
  if (wapresGhibliBg !== null) return <>{wapresGhibliBg}</>;

  const xrayStoryBg = renderXRayStoryBackground(type, props);
  if (xrayStoryBg !== null) return <>{xrayStoryBg}</>;

  const oneShot = renderTimeStopOneShotScene(type, props);
  if (oneShot !== null) return <>{oneShot}</>;

  const inflationOneShot = renderInflationOneShotScene(type, props);
  if (inflationOneShot !== null) return <>{inflationOneShot}</>;

  const act1 = renderAct1Scene(type, props);
  if (act1 !== null) return <>{act1}</>;

  const act2 = renderAct2Scene(type, props);
  if (act2 !== null) return <>{act2}</>;

  const act3 = renderAct3Scene(type, props);
  if (act3 !== null) return <>{act3}</>;

  const part2Adapt = renderPart2AdaptScene(type, props);
  if (part2Adapt !== null) return <>{part2Adapt}</>;

  const part2Crisis = renderPart2CrisisScene(type, props);
  if (part2Crisis !== null) return <>{part2Crisis}</>;

  const part3Prime = renderPart3PrimeScene(type, props);
  if (part3Prime !== null) return <>{part3Prime}</>;

  const part3Elder = renderPart3ElderScene(type, props);
  if (part3Elder !== null) return <>{part3Elder}</>;

  const part4Finale = renderPart4FinaleScene(type, props);
  if (part4Finale !== null) return <>{part4Finale}</>;

  // Safe fallback (tactical blueprint studio)
  return <>{renderAct2Scene('infographic_board', props)}</>;
};
