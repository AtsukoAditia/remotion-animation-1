import React from 'react';
import charactersRaw from '../../../../story/characters.json';
import {
  ActorState,
  CharacterAppearance,
  CharacterSpec,
  SceneItem,
} from '../../../types';
import {
  AditReusableRig,
  CharacterArtStyle,
  CharacterLightingPreset,
  GlobalCharacterId,
} from '../../characters/AditReusableRig';

const characters = charactersRaw as unknown as Record<string, CharacterAppearance>;

function resolveSceneLighting(sceneId: string): {
  lightingPreset: CharacterLightingPreset;
  rimColor: string;
} {
  switch (sceneId) {
    case 's02_minimarket_warteg_sepi':
      return { lightingPreset: 'sunlit_left', rimColor: '#FEF3C7' };
    case 's03_petshop_kolaps_digital':
    case 's05_ledakan_tikus_pasar':
      return { lightingPreset: 'top_warm', rimColor: '#FDE68A' };
    case 's07_wabah_kota_hujan':
      return { lightingPreset: 'neutral', rimColor: '#94A3B8' };
    case 's09_paradoks_racun_kimia':
      return { lightingPreset: 'neutral', rimColor: '#5EEAD4' };
    default:
      return { lightingPreset: 'sunlit_left', rimColor: '#FEF08A' };
  }
}

/**
 * Renders subtle non-protagonist background figurans (everyday Indonesian locals)
 * using the global reusable AditReusableRig without spotlighting any main character.
 */
export const KucingFiguransLayer: React.FC<{
  scene: SceneItem;
  frame: number;
  fps: number;
  beatIdx: number;
  artStyle?: CharacterArtStyle;
  uidPrefix?: string;
}> = ({
  scene,
  frame,
  fps,
  beatIdx,
  artStyle = 'ghibli_cel',
  uidPrefix = 'kucing_fig',
}) => {
  const figurans: CharacterSpec[] = scene.figurans ?? [];
  if (figurans.length === 0) return null;

  const sceneKey = scene.scene_id ?? scene.id;
  const { lightingPreset, rimColor } = resolveSceneLighting(sceneKey);
  const progress = Math.min(1, frame / Math.max(1, scene.durationInFrames));
  const talkFrame = Math.floor(frame % (fps * 2));

  return (
    <g>
      {figurans.map((spec, idx) => {
        const app = characters[spec.presetId] ?? characters.npc_dodi;
        const facing: 1 | -1 = spec.facing === 'left' || spec.facing === -1 ? -1 : 1;
        const view =
          spec.view ??
          (spec.facing === 'left' || spec.facing === 'right' ? 'side' : 'front');
        const actor: ActorState = {
          characterId: spec.presetId,
          artStyle: spec.artStyle ?? artStyle,
          view,
          facing,
          x: spec.x,
          y: spec.y,
          moveToX: spec.moveToX,
          moveToY: spec.moveToY,
          scale: spec.scale ?? 0.65,
          mood: spec.mood,
          pose: spec.pose,
          outfit: spec.outfit ?? app.defaultOutfit,
          glasses: app.glasses,
          mouthOpenScale: 0,
        };

        return (
          <AditReusableRig
            key={`${sceneKey}_fig_${idx}_${spec.presetId}`}
            characterId={spec.presetId as GlobalCharacterId}
            appearance={app}
            actor={actor}
            artStyle={spec.artStyle ?? artStyle}
            lightingPreset={lightingPreset}
            isTalking={false}
            talkFrame={talkFrame}
            beatIdx={beatIdx}
            beatProgress={progress}
            rimColor={rimColor}
            showGroundShadow={sceneKey !== 's03_petshop_kolaps_digital'}
            uid={`${uidPrefix}_${sceneKey}_${idx}`}
          />
        );
      })}
    </g>
  );
};
