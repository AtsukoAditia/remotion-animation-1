import React from 'react';
import { useCurrentFrame } from 'remotion';
import { renderAct1Scene } from './backgrounds/Act1CityScenes';
import { renderAct2Scene } from './backgrounds/Act2CollapseScenes';
import { renderAct3Scene } from './backgrounds/Act3SurvivalScenes';
import { renderPart2AdaptScene } from './backgrounds/Part2AdaptScenes';
import { renderPart2CrisisScene } from './backgrounds/Part2CrisisScenes';
import { renderPart3PrimeScene } from './backgrounds/Part3PrimeScenes';
import { renderPart3ElderScene } from './backgrounds/Part3ElderScenes';
import { renderPart4FinaleScene } from './backgrounds/Part4FinaleScenes';

interface Background3DProps {
  type: string;
  layer: 'far' | 'mid' | 'fore';
  beatIdx?: number;
  beatProgress?: number;
}

/**
 * 3-Layer Depth Parallax Environment System (Far 0.32x | Mid 1.0x | Foreground 1.55x)
 * Dispatches across Part 1 (14 scenes), Part 2 (12 scenes), Part 3 (11 scenes), and Part 4 Finale (10 scenes)
 * Indonesian-localized 3D-wannabe cinematic environments with ambient motion & beat-reactive states.
 */
export const Background3D: React.FC<Background3DProps> = ({
  type,
  layer,
  beatIdx = 0,
  beatProgress = 0,
}) => {
  const frame = useCurrentFrame();
  const props = { layer, frame, beatIdx, beatProgress };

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
