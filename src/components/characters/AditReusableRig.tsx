import React from 'react';
import charactersRaw from '../../../story/characters.json';
import {
  ActorState,
  CharacterAgeStage,
  CharacterAppearance,
  CharacterPose,
} from '../../types';
import { Character3D } from '../Character3D';

const characters = charactersRaw as unknown as Record<string, CharacterAppearance>;

export type GlobalCharacterId =
  | 'mc_adit'
  | 'mc_raka'
  | 'npc_dodi'
  | 'mc_elder'
  | 'npc_kasir'
  | 'npc_bima'
  | 'npc_rekan_bisnis'
  | 'npc_woman_casual'
  | 'npc_woman_exec'
  | 'npc_woman_village';

export type CharacterArtStyle = 'ghibli_cel' | '3d_wannabe' | 'neutral';

export type CharacterLightingPreset =
  | 'sunlit_left'
  | 'sunlit_right'
  | 'top_warm'
  | 'sunset_rim'
  | 'neutral';

export interface AditReusableRigProps {
  characterId?: GlobalCharacterId;
  appearance?: CharacterAppearance;
  actor: ActorState;
  artStyle?: CharacterArtStyle;
  lightingPreset?: CharacterLightingPreset;
  uid?: string;
  isTalking?: boolean;
  talkFrame?: number;
  beatIdx?: number;
  beatProgress?: number;
  prevPose?: CharacterPose;
  poseBlend?: number;
  prevAgeStage?: CharacterAgeStage;
  ageBlend?: number;
  frozen?: boolean;
  freezeFrame?: number;
  rimColor?: string;
  showGroundShadow?: boolean;
  auraFoot?: boolean;
  sunglasses?: boolean;
}

function parseHex(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function mixHex(hexA: string, hexB: string, t: number): string {
  const k = Math.max(0, Math.min(1, t));
  const [r1, g1, b1] = parseHex(hexA);
  const [r2, g2, b2] = parseHex(hexB);
  const r = Math.round(r1 + (r2 - r1) * k);
  const g = Math.round(g1 + (g2 - g1) * k);
  const b = Math.round(b1 + (b2 - b1) * k);
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

/**
 * Adapts any CharacterShowcase preset (default: mc_adit) into clean,
 * bright flat cel-animation swatches for A8 Studio Ghibli scenes without
 * any dark/plum color casts.
 */
export function toGhibliCelAppearance(
  base: CharacterAppearance,
  isSunset = false
): CharacterAppearance {
  const warmSun = isSunset ? '#FDBA74' : '#FFFBEB';
  const coolCelShadow = isSunset ? '#7C2D12' : '#475569';
  const preserveSuit =
    base.defaultOutfit === 'business_suit' ||
    base.id === 'npc_rekan_bisnis' ||
    base.id === 'mc_raka' ||
    base.gender === 'female';
  return {
    ...base,
    skinLight: mixHex(base.skinLight, '#FFF3E0', 0.22),
    skinMid: mixHex(base.skinMid, warmSun, 0.14),
    skinShadow: mixHex(base.skinShadow, '#D99B7E', 0.35),
    blush: mixHex(base.blush, '#FB7185', 0.18),
    hairBase: mixHex(base.hairBase, '#2B2118', 0.38),
    hairHighlight: mixHex(base.hairHighlight, '#574C45', 0.25),
    hoodieLight: preserveSuit
      ? base.hoodieLight
      : mixHex(base.hoodieLight, warmSun, 0.38),
    hoodieMid: preserveSuit
      ? base.hoodieMid
      : mixHex(base.hoodieMid, '#E2DDD5', 0.32),
    hoodieShadow: preserveSuit
      ? base.hoodieShadow
      : mixHex(base.hoodieShadow, '#94A3B8', 0.28),
    drawstringColor: '#FFFDF7',
    pantsLight: preserveSuit ? base.pantsLight : mixHex(base.pantsLight, '#475569', 0.25),
    pantsMid: preserveSuit ? base.pantsMid : mixHex(base.pantsMid, '#334155', 0.22),
    pantsShadow: preserveSuit ? base.pantsShadow : mixHex(base.pantsShadow, coolCelShadow, 0.28),
    cuffColor: preserveSuit ? base.cuffColor : mixHex(base.cuffColor, '#F8FAFC', 0.45),
    shoeColor: preserveSuit ? base.shoeColor : mixHex(base.shoeColor, '#D6D3CD', 0.35),
    soleColor: preserveSuit ? base.soleColor : '#FFFDF9',
  };
}

/**
 * Global Reusable Rig for Adit (mc_adit) and supporting CharacterShowcase cast.
 * Supports `ghibli_cel` (thin warm ink outline + crisp sunlit rim + cel shadows),
 * `3d_wannabe` (regular series shading), and `neutral` (clean turnaround reference).
 */
export const AditReusableRig: React.FC<AditReusableRigProps> = ({
  characterId = 'mc_adit',
  appearance,
  actor,
  artStyle = 'ghibli_cel',
  lightingPreset = 'sunlit_right',
  uid = 'adit_global',
  isTalking = false,
  talkFrame = 0,
  beatIdx = 0,
  beatProgress = 0,
  prevPose,
  poseBlend = 1,
  prevAgeStage,
  ageBlend = 1,
  frozen = false,
  freezeFrame = 0,
  rimColor,
  showGroundShadow = true,
  auraFoot = false,
  sunglasses = false,
}) => {
  const baseAppearance = appearance ?? characters[characterId] ?? characters.mc_adit;
  const isSunset = lightingPreset === 'sunset_rim';

  const resolvedAppearance = React.useMemo(() => {
    if (artStyle === 'ghibli_cel') {
      return toGhibliCelAppearance(baseAppearance, isSunset);
    }
    return baseAppearance;
  }, [baseAppearance, artStyle, isSunset]);

  if (artStyle === '3d_wannabe') {
    return (
      <Character3D
        appearance={resolvedAppearance}
        actor={actor}
        prevPose={prevPose}
        poseBlend={poseBlend}
        prevAgeStage={prevAgeStage}
        ageBlend={ageBlend}
        isTalking={isTalking}
        talkFrame={talkFrame}
        beatIdx={beatIdx}
        beatProgress={beatProgress}
        rimColor={rimColor ?? '#FFFFFF'}
        uid={uid}
        frozen={frozen}
        freezeFrame={freezeFrame}
        hideGroundShadow={!showGroundShadow}
        auraFoot={auraFoot}
        sunglasses={sunglasses}
      />
    );
  }

  const filterId = `rig_${artStyle}_${uid}`;
  const isNeutral = artStyle === 'neutral' || lightingPreset === 'neutral';
  const inkColor = isNeutral ? '#334155' : '#2B2118';
  const resolvedRim =
    rimColor ?? (isSunset ? '#FED7AA' : isNeutral ? '#FFFFFF' : '#FEF08A');

  const dx =
    lightingPreset === 'sunlit_left'
      ? 2.8
      : lightingPreset === 'sunlit_right' || lightingPreset === 'sunset_rim'
      ? -2.8
      : 0;
  const dy = lightingPreset === 'top_warm' ? 2.8 : 1.0;

  const scale = actor.scale ?? 1;
  const shouldDrawCastShadow =
    showGroundShadow &&
    actor.pose !== 'wake_shock_bed' &&
    actor.pose !== 'relax_luxury' &&
    actor.pose !== 'write_journal' &&
    actor.pose !== 'peaceful_chair' &&
    actor.pose !== 'seal_steel_box';

  const shadowY =
    actor.y +
    (actor.pose === 'ride_bike' ? 330 : 352) * scale;

  return (
    <g>
      <defs>
        <filter id={filterId} x="-15%" y="-15%" width="130%" height="130%">
          {/* Clean hand-inked 2D cel outline */}
          <feMorphology in="SourceAlpha" operator="dilate" radius={isNeutral ? 1.5 : 2.1} result="dilated" />
          <feFlood floodColor={inkColor} floodOpacity={isNeutral ? 0.72 : 0.9} result="inkFlood" />
          <feComposite in="inkFlood" in2="dilated" operator="in" result="inkOutline" />

          {isNeutral ? (
            <feMerge>
              <feMergeNode in="inkOutline" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          ) : (
            <>
              {/* Sunlit rim edge along directional light side */}
              <feOffset in="SourceAlpha" dx={dx} dy={dy} result="rimShift" />
              <feComposite in="SourceAlpha" in2="rimShift" operator="out" result="rimMask" />
              <feFlood floodColor={resolvedRim} floodOpacity={isSunset ? 0.85 : 0.78} result="rimFlood" />
              <feComposite in="rimFlood" in2="rimMask" operator="in" result="sunlitRim" />

              {/* Crisp cool blue-violet shadow wash on opposite side */}
              <feOffset in="SourceAlpha" dx={-dx * 2.4} dy={-2} result="shadowShift" />
              <feComposite in="SourceAlpha" in2="shadowShift" operator="out" result="shadowMask" />
              <feFlood
                floodColor={isSunset ? '#7C2D12' : '#1E3A8A'}
                floodOpacity={isSunset ? 0.2 : 0.16}
                result="celShadeFlood"
              />
              <feComposite in="celShadeFlood" in2="shadowMask" operator="in" result="celShade" />

              <feMerge>
                <feMergeNode in="inkOutline" />
                <feMergeNode in="SourceGraphic" />
                <feMergeNode in="celShade" />
                <feMergeNode in="sunlitRim" />
              </feMerge>
            </>
          )}
        </filter>
      </defs>

      {/* Cool blue-violet Ghibli ground shadow (separate so it is never outlined) */}
      {shouldDrawCastShadow && (
        <ellipse
          cx={actor.x}
          cy={shadowY}
          rx={78 * scale}
          ry={17 * scale}
          fill={isNeutral ? 'rgba(15, 23, 42, 0.20)' : 'rgba(30, 58, 138, 0.22)'}
          pointerEvents="none"
        />
      )}

      <g filter={`url(#${filterId})`}>
        <Character3D
          appearance={resolvedAppearance}
          actor={actor}
          prevPose={prevPose}
          poseBlend={poseBlend}
          prevAgeStage={prevAgeStage}
          ageBlend={ageBlend}
          isTalking={isTalking}
          talkFrame={talkFrame}
          beatIdx={beatIdx}
          beatProgress={beatProgress}
          rimColor={resolvedRim}
          uid={uid}
          frozen={frozen}
          freezeFrame={freezeFrame}
          hideGroundShadow={true}
          auraFoot={auraFoot}
          sunglasses={sunglasses}
        />
      </g>
    </g>
  );
};
