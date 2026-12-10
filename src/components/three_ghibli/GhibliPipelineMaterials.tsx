import React from 'react';
import * as THREE from 'three';

/**
 * 6-Step A8 Studio Ghibli Procedural Material & Lighting System
 * Step 1: Uncolored base geometry specs
 * Step 2: Flat cel base color palette (one clean color per object/role)
 * Step 3: Procedural CanvasTexture grain, sky, wood, asphalt, and flat ivory inked faces
 * Step 4: 2-band NearestFilter MeshToonMaterial cel shading + cool blue-violet cast shadows
 * Step 5: Theme-adaptive lighting per scene (golden hour, morning, neon, balai cold, petromaks, stars, dawn)
 * Step 6: Atmospheric fog, glow sprites & camera post-fx configuration
 */

export const GHIBLI_COLORS = {
  // Step 2: Flat Cel Colors per object/character
  ivoryHead: '#F9F2DF',
  inkBlack: '#1C1917',
  aditHoodie: '#D6CECE',
  aditPants: '#454348',
  aditSneakers: '#F5F5F5',
  castShadowBlue: '#1E3A8A',

  // NPC costume palette
  pakRtBatik: '#B45309',
  pakRtKopiah: '#18181B',
  ustadzKoko: '#F8FAFC',
  ustadzSarung: '#047857',
  dukunSurjan: '#312E81',
  dukunBlangkon: '#78350F',
  buIjahDaster: '#0D9488',
  ibuBaju: '#EA580C',
  wargaShirtA: '#3B82F6',
  wargaShirtB: '#EC4899',
  wargaShirtC: '#10B981',
  wargaShirtD: '#8B5CF6',

  // Environment flat gouache colors
  sunsetSkyTop: '#4C1D95',
  sunsetSkyMid: '#EA580C',
  sunsetSkyLow: '#FDE68A',
  morningSkyTop: '#38BDF8',
  morningSkyLow: '#FEF9C3',
  middaySkyTop: '#0284C7',
  middaySkyLow: '#BAE6FD',
  nightSkyTop: '#090D16',
  nightSkyLow: '#1E3A8A',
  dawnSkyTop: '#7C3AED',
  dawnSkyLow: '#F9A8D4',

  grassGreen: '#4D7C0F',
  grassSunlit: '#84CC16',
  woodWarm: '#92400E',
  woodLight: '#D97706',
  asphaltGrey: '#475569',
  wallCream: '#FEF3C7',
  roofRedClay: '#991B1B',
  roofZincBlue: '#64748B',
  chickenWhite: '#FFFBEB',
  chickenComb: '#EF4444',
  sportCarRed: '#DC2626',
  fridgeSilver: '#CBD5E1',
  motorBlue: '#2563EB',
  petromaksGold: '#FACC15',
  freezeCyan: '#38BDF8',
} as const;

const textureCache = new Map<string, THREE.CanvasTexture>();
let cachedCelMap: THREE.DataTexture | null = null;

/** Step 4: Crisp 2-band cel gradient map (NearestFilter, zero plastic gloss) */
export function getCelGradientMap(): THREE.DataTexture {
  if (cachedCelMap) return cachedCelMap;
  const data = new Uint8Array([
    155, 155, 168, 255, // Cool-shaded cel step
    255, 255, 255, 255, // Sunlit cel step
  ]);
  const tex = new THREE.DataTexture(data, 2, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  cachedCelMap = tex;
  return tex;
}

function getOrCreateCanvasTexture(
  key: string,
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void
): THREE.CanvasTexture {
  const existing = textureCache.get(key);
  if (existing) return existing;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    draw(ctx, width, height);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/** Step 3: Procedural hand-painted gouache texture for backdrops, wood, asphalt, hills */
export function getGouacheTexture(
  key: string,
  topColor: string,
  bottomColor: string,
  speckleColor: string,
  grainAlpha = 0.08
): THREE.CanvasTexture {
  return getOrCreateCanvasTexture(
    `gouache_${key}_${topColor}_${bottomColor}`,
    512,
    512,
    (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, topColor);
      grad.addColorStop(1, bottomColor);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Dry-brush gouache horizontal & diagonal painterly dabs (deterministic)
      ctx.fillStyle = speckleColor;
      ctx.globalAlpha = grainAlpha;
      for (let i = 0; i < 420; i++) {
        const s1 = Math.abs(Math.sin(i * 19.31 + key.length * 7.1));
        const s2 = Math.abs(Math.cos(i * 31.73 + 3.7));
        const x = s1 * w;
        const y = s2 * h;
        const rw = 16 + (i % 44);
        const rh = 3 + (i % 7);
        ctx.fillRect(x - rw / 2, y - rh / 2, rw, rh);
      }
      ctx.globalAlpha = 1;
    }
  );
}

export type AditEmotionKey =
  | 'shocked'
  | 'bingung_lalu_takjub'
  | 'semangat_nyengir'
  | 'puas_senyum_lebar'
  | 'songong_lalu_gugup'
  | 'keringat_dingin_kikuk'
  | 'lega_lalu_sendu'
  | 'panik_lalu_cengengesan'
  | 'senyum_getir_mata_redup'
  | 'npc_neutral'
  | 'npc_shock';

/**
 * Step 3: Flat unshaded pale-ivory circle head with ONLY:
 * - fine near-black outline
 * - two tiny black dot eyes
 * - one short expressive ink mouth stroke
 * - plain blank cheeks (per A8 style spec)
 */
export function getA8FaceTexture(emotion: AditEmotionKey, mouthOpen = false): THREE.CanvasTexture {
  const mFlag = mouthOpen ? 'open' : 'closed';
  return getOrCreateCanvasTexture(`a8_face_${emotion}_${mFlag}`, 256, 256, (ctx, w, h) => {
    ctx.fillStyle = GHIBLI_COLORS.ivoryHead;
    ctx.fillRect(0, 0, w, h);

    const eyeY = h * 0.45;
    const lx = w * 0.37;
    const rx = w * 0.63;

    ctx.fillStyle = GHIBLI_COLORS.inkBlack;
    ctx.strokeStyle = GHIBLI_COLORS.inkBlack;
    ctx.lineCap = 'round';
    ctx.lineWidth = 6;

    // Eyes: two tiny black dots (wider on shock, calm/squint on smug/sad)
    if (emotion === 'shocked' || emotion === 'panik_lalu_cengengesan' || emotion === 'npc_shock') {
      ctx.beginPath();
      ctx.arc(lx, eyeY, 10, 0, Math.PI * 2);
      ctx.arc(rx, eyeY, 10, 0, Math.PI * 2);
      ctx.fill();
    } else if (emotion === 'puas_senyum_lebar' || emotion === 'semangat_nyengir') {
      ctx.beginPath();
      ctx.arc(lx, eyeY, 8.5, 0, Math.PI * 2);
      ctx.arc(rx, eyeY, 8.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(lx, eyeY, 8, 0, Math.PI * 2);
      ctx.arc(rx, eyeY, 8, 0, Math.PI * 2);
      ctx.fill();
    }

    // One short expressive mouth stroke (no blush, no cheek circles, no nose, no ears)
    const my = h * 0.61;
    ctx.beginPath();
    if (mouthOpen) {
      ctx.ellipse(w * 0.5, my + 2, 13, 10, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (emotion === 'shocked' || emotion === 'npc_shock') {
      ctx.ellipse(w * 0.5, my + 2, 11, 14, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (
      emotion === 'puas_senyum_lebar' ||
      emotion === 'semangat_nyengir' ||
      emotion === 'bingung_lalu_takjub'
    ) {
      ctx.arc(w * 0.5, my - 4, 16, 0.2, Math.PI - 0.2);
      ctx.stroke();
    } else if (emotion === 'lega_lalu_sendu' || emotion === 'senyum_getir_mata_redup') {
      ctx.moveTo(w * 0.43, my + 4);
      ctx.quadraticCurveTo(w * 0.5, my - 2, w * 0.57, my + 3);
      ctx.stroke();
    } else if (emotion === 'songong_lalu_gugup' || emotion === 'keringat_dingin_kikuk' || emotion === 'panik_lalu_cengengesan') {
      ctx.moveTo(w * 0.42, my + 2);
      ctx.quadraticCurveTo(w * 0.46, my - 4, w * 0.5, my + 2);
      ctx.quadraticCurveTo(w * 0.54, my + 8, w * 0.58, my + 2);
      ctx.stroke();
    } else {
      ctx.moveTo(w * 0.43, my);
      ctx.lineTo(w * 0.57, my);
      ctx.stroke();
    }
  });
}

export type SceneLightingTheme =
  | 'golden_hour'
  | 'morning_fresh'
  | 'midday_crisp'
  | 'city_heat'
  | 'concert_neon'
  | 'vip_warm'
  | 'warung_afternoon'
  | 'balai_cold_neon'
  | 'pos_ronda_petromaks'
  | 'midnight_freeze_stars'
  | 'rooftop_night_flash'
  | 'terrace_night'
  | 'dawn_pink_gold';

export function getLightingConfig(sceneId: string): {
  theme: SceneLightingTheme;
  ambientColor: string;
  ambientIntensity: number;
  dirColor: string;
  dirIntensity: number;
  dirPos: [number, number, number];
  pointColor?: string;
  pointIntensity?: number;
  pointPos?: [number, number, number];
  fogColor: string;
} {
  switch (sceneId) {
    case 'S1':
      return {
        theme: 'golden_hour',
        ambientColor: '#FDE68A',
        ambientIntensity: 0.9,
        dirColor: '#F97316',
        dirIntensity: 1.35,
        dirPos: [-4, 5, 4],
        fogColor: '#FED7AA',
      };
    case 'S2':
      return {
        theme: 'morning_fresh',
        ambientColor: '#FEF9C3',
        ambientIntensity: 0.95,
        dirColor: '#FDE047',
        dirIntensity: 1.25,
        dirPos: [3, 5, 4],
        pointColor: '#38BDF8',
        pointIntensity: 1.1,
        pointPos: [0, 0.4, 1],
        fogColor: '#FEF3C7',
      };
    case 'S3':
      return {
        theme: 'midday_crisp',
        ambientColor: '#E0F2FE',
        ambientIntensity: 1.05,
        dirColor: '#FFFBEB',
        dirIntensity: 1.2,
        dirPos: [2, 7, 5],
        fogColor: '#BAE6FD',
      };
    case 'S4':
      return {
        theme: 'city_heat',
        ambientColor: '#FEF08A',
        ambientIntensity: 0.95,
        dirColor: '#FBBF24',
        dirIntensity: 1.3,
        dirPos: [-2, 6, 4],
        fogColor: '#FDE68A',
      };
    case 'S5':
      return {
        theme: 'concert_neon',
        ambientColor: '#C084FC',
        ambientIntensity: 0.72,
        dirColor: '#F472B6',
        dirIntensity: 1.15,
        dirPos: [0, 5, 4],
        pointColor: '#FACC15',
        pointIntensity: 1.3,
        pointPos: [0, 0.2, 2],
        fogColor: '#311042',
      };
    case 'S6':
      return {
        theme: 'vip_warm',
        ambientColor: '#FEF3C7',
        ambientIntensity: 0.95,
        dirColor: '#F59E0B',
        dirIntensity: 1.2,
        dirPos: [4, 5, 5],
        fogColor: '#FDE68A',
      };
    case 'S7':
    case 'S8':
      return {
        theme: 'warung_afternoon',
        ambientColor: '#FED7AA',
        ambientIntensity: 0.9,
        dirColor: '#FB923C',
        dirIntensity: 1.25,
        dirPos: [-4, 4, 4],
        fogColor: '#FFEDD5',
      };
    case 'S9':
      return {
        theme: 'balai_cold_neon',
        ambientColor: '#93C5FD',
        ambientIntensity: 0.75,
        dirColor: '#E0F2FE',
        dirIntensity: 1.2,
        dirPos: [0, 6, 3],
        fogColor: '#0F172A',
      };
    case 'S10':
      return {
        theme: 'pos_ronda_petromaks',
        ambientColor: '#334155',
        ambientIntensity: 0.6,
        dirColor: '#64748B',
        dirIntensity: 0.55,
        dirPos: [0, 6, 3],
        pointColor: '#FACC15',
        pointIntensity: 2.2,
        pointPos: [0, 1.3, 1.4],
        fogColor: '#1E293B',
      };
    case 'S11':
      return {
        theme: 'midnight_freeze_stars',
        ambientColor: '#3B82F6',
        ambientIntensity: 0.58,
        dirColor: '#93C5FD',
        dirIntensity: 0.75,
        dirPos: [-3, 6, 4],
        pointColor: '#FDE047',
        pointIntensity: 1.4,
        pointPos: [1.1, 1.2, 1.0],
        fogColor: '#0B132B',
      };
    case 'S12':
      return {
        theme: 'rooftop_night_flash',
        ambientColor: '#475569',
        ambientIntensity: 0.7,
        dirColor: '#93C5FD',
        dirIntensity: 0.9,
        dirPos: [2, 6, 4],
        fogColor: '#172554',
      };
    case 'S13':
      return {
        theme: 'terrace_night',
        ambientColor: '#1E3A8A',
        ambientIntensity: 0.62,
        dirColor: '#60A5FA',
        dirIntensity: 0.65,
        dirPos: [-2, 5, 4],
        pointColor: '#F59E0B',
        pointIntensity: 1.6,
        pointPos: [0.5, 1.4, 1.1],
        fogColor: '#0F172A',
      };
    case 'S14':
    default:
      return {
        theme: 'dawn_pink_gold',
        ambientColor: '#F9A8D4',
        ambientIntensity: 0.92,
        dirColor: '#FDE68A',
        dirIntensity: 1.2,
        dirPos: [0, 4, 5],
        fogColor: '#FBCFE8',
      };
  }
}

/** Step 5: Per-scene atmospheric lighting component for R3F ThreeCanvas */
export const GhibliSceneLighting: React.FC<{ sceneId: string; flashBoost?: number }> = ({
  sceneId,
  flashBoost = 0,
}) => {
  const cfg = getLightingConfig(sceneId);
  return (
    <>
      <ambientLight color={cfg.ambientColor} intensity={cfg.ambientIntensity + flashBoost} />
      <directionalLight
        color={cfg.dirColor}
        intensity={cfg.dirIntensity + flashBoost * 1.5}
        position={cfg.dirPos}
      />
      {cfg.pointColor && cfg.pointPos && (
        <pointLight
          color={cfg.pointColor}
          intensity={(cfg.pointIntensity ?? 1.0) + flashBoost}
          position={cfg.pointPos}
          distance={9}
        />
      )}
    </>
  );
};
