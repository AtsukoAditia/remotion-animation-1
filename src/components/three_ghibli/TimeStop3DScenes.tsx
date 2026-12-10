import React, { useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import { interpolate, spring } from 'remotion';
import { seededRandom } from '../../utils/prng';
import {
  AditEmotionKey,
  GHIBLI_COLORS,
  getCelGradientMap,
  getGouacheTexture,
} from './GhibliPipelineMaterials';
import { GhibliStickman3D, StickmanPoseKind } from './GhibliStickman3D';

export interface SceneCameraSpec {
  move?: string;
  from?: number;
  to?: number;
  shake?: string;
  target?: string;
  then?: string;
  fx?: string;
  end?: string;
  grade?: string;
}

export interface TimeStopSceneProps {
  sceneId: string;
  mode: 'WITH_CHARACTER' | 'NO_CHARACTER' | string;
  cameraSpec?: SceneCameraSpec;
  characterSpec?: {
    preset?: string;
    emotion?: string;
    gesture?: string;
  } | null;
  frame: number;
  fps: number;
  durationInFrames: number;
  isTalking: boolean;
}

/** Deterministic R3F Camera Controller synchronized to Remotion useCurrentFrame() */
export const CameraController3D: React.FC<{
  sceneId: string;
  cameraSpec?: SceneCameraSpec;
  frame: number;
  fps: number;
  durationInFrames: number;
}> = ({ sceneId, cameraSpec, frame, fps, durationInFrames }) => {
  const { camera } = useThree();
  const move = cameraSpec?.move ?? 'slow_push_in';
  const prog = Math.min(1, Math.max(0, frame / Math.max(1, durationInFrames)));
  const sp = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });

  let camX = Math.sin(frame * 0.03) * 0.03;
  let camY = 0.72 + Math.cos(frame * 0.025) * 0.02;
  let camZ = 4.9;
  let lookX = 0;
  let lookY = 0.62;
  let rotZ = 0;

  if (move === 'smash_zoom_in') {
    const zMul = interpolate(sp, [0, 1], [1.0, 0.86]);
    camZ = 5.9 * zMul;
    camY = 1.05;
    lookY = 0.92;
  } else if (move === 'slow_push_in') {
    camZ = interpolate(prog, [0, 1], [4.9, 3.6]);
    if (cameraSpec?.target === 'telapak_tangan') {
      lookX = interpolate(prog, [0, 1], [0, 0.25]);
      lookY = interpolate(prog, [0, 1], [1.0, 1.1]);
    }
  } else if (move === 'pan_right_to_left_parallax') {
    camX = interpolate(prog, [0, 0.75, 1], [1.35, -0.75, -0.5]);
    camZ = interpolate(prog, [0, 0.75, 1], [4.7, 4.4, 3.4]);
    lookX = camX * 0.45;
  } else if (move === 'side_tracking_fast') {
    camX = interpolate(prog, [0, 1], [-1.1, 1.1]);
    lookX = camX;
    camZ = 4.1;
  } else if (move === 'pov_whip_pan') {
    camX = interpolate(prog, [0, 0.65, 1], [-0.9, 0.3, 0]);
    camZ = interpolate(prog, [0, 0.65, 1], [4.6, 3.9, 3.1]);
  } else if (move === 'triple_cut_whip_pan') {
    const cut = Math.floor(prog * 3);
    camX = (cut - 1) * 0.15 + Math.sin(frame * 0.05) * 0.04;
    camZ = 3.9;
  } else if (move === 'locked_off') {
    camZ = prog > 0.62 ? interpolate(prog, [0.62, 0.85, 1], [4.6, 3.3, 3.3]) : 4.6;
  } else if (move === 'slow_zoom_in') {
    camZ = interpolate(prog, [0, 1], [4.9, 3.7]);
    if (cameraSpec?.end === 'dutch_tilt') {
      rotZ = interpolate(prog, [0.55, 1], [0, -0.09], { extrapolateLeft: 'clamp' });
    }
  } else if (move === 'macro_scroll_hp') {
    camZ = interpolate(prog, [0, 0.4, 0.7, 1], [2.4, 2.4, 5.2, 5.2]);
    camY = interpolate(prog, [0, 0.4, 0.7, 1], [1.1, 1.1, 1.35, 1.35]);
  } else if (move === 'dolly_circular_slow') {
    const ang = interpolate(prog, [0, 1], [-0.4, 0.4]);
    camX = Math.sin(ang) * 4.5;
    camZ = Math.cos(ang) * 4.5;
  } else if (move === 'slow_pull_out_wide_parallax') {
    camZ = interpolate(prog, [0, 1], [3.6, 6.2]);
    camY = interpolate(prog, [0, 1], [1.0, 1.4]);
  } else if (move === 'chase_tracking') {
    if (prog < 0.68) {
      camX = Math.sin(frame * 0.12) * 0.18;
      camZ = 3.8;
    } else {
      // Smash cut static wide on Pak RT shoulders!
      camX = 0;
      camY = 1.2;
      camZ = 4.6;
    }
  } else if (move === 'pull_back_then_hold') {
    camZ = interpolate(prog, [0, 0.6, 1], [3.4, 5.2, 5.2]);
  }

  // Deterministic handheld shake when requested
  if (cameraSpec?.shake === 'handheld') {
    const amp = sceneId === 'S1' && frame < 18 ? 0.12 : 0.035;
    camX += (seededRandom(frame * 3.1 + 11) - 0.5) * amp;
    camY += (seededRandom(frame * 7.3 + 29) - 0.5) * amp;
  }

  camera.position.set(camX, camY, camZ);
  camera.lookAt(lookX, lookY, 0);
  camera.rotation.z = rotZ;

  return null;
};

/** Step 6: Deterministic 3D Particles (frozen droplets, dust motes, moths, fireflies) */
const DeterministicParticles3D: React.FC<{
  sceneId: string;
  frame: number;
}> = ({ sceneId, frame }) => {
  const particles = useMemo(() => {
    const arr = [];
    for (let i = 0; i < 22; i++) {
      arr.push({
        x: (seededRandom(i * 13 + 5) - 0.5) * 5.2,
        y: seededRandom(i * 29 + 17) * 3.4 + 0.1,
        z: seededRandom(i * 41 + 31) * 2.8 - 0.4,
        speed: 0.008 + seededRandom(i * 7 + 3) * 0.015,
        size: 0.025 + seededRandom(i * 19 + 9) * 0.03,
      });
    }
    return arr;
  }, []);

  const isFreeze = sceneId === 'S3' || sceneId === 'S11';
  const isNightGlow = sceneId === 'S10' || sceneId === 'S11' || sceneId === 'S13';
  const color = sceneId === 'S3' ? '#38BDF8' : isNightGlow ? '#FDE047' : '#FFFBEB';

  return (
    <group>
      {particles.map((p, idx) => {
        const yOff = isFreeze ? 0 : Math.sin(frame * p.speed + idx) * 0.28;
        const xOff = isFreeze ? 0 : Math.cos(frame * p.speed * 0.8 + idx) * 0.18;
        return (
          <mesh key={idx} position={[p.x + xOff, p.y + yOff, p.z]}>
            <sphereGeometry args={[p.size, 6, 6]} />
            <meshBasicMaterial color={color} transparent opacity={isNightGlow ? 0.85 : 0.6} />
          </mesh>
        );
      })}
    </group>
  );
};

/** Layer 1 (Far Gouache Sky Dome/Plane + Clouds + Distant Hills) & Layer 3 (Foreground Blur Silhouettes) */
export const TimeStop3DScene: React.FC<TimeStopSceneProps> = ({
  sceneId,
  mode,
  cameraSpec,
  characterSpec,
  frame,
  fps,
  durationInFrames,
  isTalking,
}) => {
  const celMap = useMemo(() => getCelGradientMap(), []);

  const isNight = ['S5', 'S9', 'S10', 'S11', 'S12', 'S13'].includes(sceneId);
  const isInterior = sceneId === 'S2' || sceneId === 'S9';
  const isFreezeFrame = sceneId === 'S3' || sceneId === 'S11';

  const skyTop =
    sceneId === 'S1' || sceneId === 'S7' || sceneId === 'S8'
      ? GHIBLI_COLORS.sunsetSkyTop
      : sceneId === 'S2' || sceneId === 'S4' || sceneId === 'S6'
      ? GHIBLI_COLORS.morningSkyTop
      : sceneId === 'S3'
      ? GHIBLI_COLORS.middaySkyTop
      : sceneId === 'S14'
      ? GHIBLI_COLORS.dawnSkyTop
      : GHIBLI_COLORS.nightSkyTop;

  const skyBot =
    sceneId === 'S1' || sceneId === 'S7' || sceneId === 'S8'
      ? GHIBLI_COLORS.sunsetSkyLow
      : sceneId === 'S2' || sceneId === 'S4' || sceneId === 'S6'
      ? GHIBLI_COLORS.morningSkyLow
      : sceneId === 'S3'
      ? GHIBLI_COLORS.middaySkyLow
      : sceneId === 'S14'
      ? GHIBLI_COLORS.dawnSkyLow
      : GHIBLI_COLORS.nightSkyLow;

  const skyTex = useMemo(
    () => getGouacheTexture(`sky_${sceneId}`, skyTop, skyBot, '#FFFFFF', 0.05),
    [sceneId, skyTop, skyBot]
  );

  const groundTex = useMemo(
    () =>
      getGouacheTexture(
        `ground_${sceneId}`,
        isInterior ? GHIBLI_COLORS.woodLight : sceneId === 'S4' || sceneId === 'S3' ? GHIBLI_COLORS.asphaltGrey : GHIBLI_COLORS.grassGreen,
        isInterior ? GHIBLI_COLORS.woodWarm : isNight ? '#1E293B' : '#365314',
        '#FDE68A',
        0.07
      ),
    [sceneId, isInterior, isNight]
  );

  // Map Adit emotion & pose strictly from scene_id + emotion
  const aditEmotion = (characterSpec?.emotion ?? 'shocked') as AditEmotionKey;
  const aditPose: StickmanPoseKind = useMemo(() => {
    switch (sceneId) {
      case 'S1':
        return 'hands_up_shock';
      case 'S2':
        return 'snap_palm_1000';
      case 'S4':
        return 'run_bag';
      case 'S6':
        return 'lounging_thumbs_up';
      case 'S8':
        return 'pat_then_scratch_neck';
      case 'S10':
        return 'surrender_shiver';
      case 'S11':
        return 'wave_then_drop';
      case 'S12':
        return 'sprint_then_peace';
      case 'S13':
        return 'chin_rest_gaze';
      default:
        return 'idle';
    }
  }, [sceneId]);

  const prog = Math.min(1, frame / Math.max(1, durationInFrames));
  const cloudDrift = isFreezeFrame ? 0 : (frame / fps) * 0.06;

  return (
    <group>
      {/* FAR LAYER (Z = -6 to -3): Painterly Sky & Ghibli Clouds & Distant Village/Hills */}
      <mesh position={[0, 1.8, -6]}>
        <planeGeometry args={[16, 18]} />
        <meshBasicMaterial map={skyTex} />
      </mesh>

      {/* Stars for S11/S13 */}
      {(sceneId === 'S11' || sceneId === 'S13') &&
        Array.from({ length: 18 }).map((_, i) => (
          <mesh
            key={`star_${i}`}
            position={[
              (seededRandom(i * 17 + 1) - 0.5) * 8,
              2.2 + seededRandom(i * 23 + 3) * 3.0,
              -5.4,
            ]}
          >
            <circleGeometry args={[0.045, 8]} />
            <meshBasicMaterial color="#FEF9C3" />
          </mesh>
        ))}

      {/* Billowing Ghibli Cumulus Clouds */}
      {!isInterior && !isNight && (
        <group position={[-1.4 + cloudDrift, 3.0, -4.8]}>
          <mesh position={[0, 0, 0]}>
            <sphereGeometry args={[0.65, 16, 16]} />
            <meshBasicMaterial color="#FFFBEB" />
          </mesh>
          <mesh position={[0.55, -0.08, 0.1]}>
            <sphereGeometry args={[0.52, 16, 16]} />
            <meshBasicMaterial color="#FFFBEB" />
          </mesh>
          <mesh position={[-0.5, -0.1, 0.05]}>
            <sphereGeometry args={[0.48, 16, 16]} />
            <meshBasicMaterial color="#FEF3C7" />
          </mesh>
        </group>
      )}

      {/* Distant Bukit / Mosque Dome / Village Silhouettes */}
      {!isInterior && (
        <group position={[0, 0.4, -4.2]}>
          <mesh position={[-1.6, 0.1, 0]} scale={[2.8, 1.1, 0.5]}>
            <sphereGeometry args={[1, 16, 12]} />
            <meshToonMaterial color={isNight ? '#1E293B' : '#3F6212'} gradientMap={celMap} />
          </mesh>
          <mesh position={[1.5, 0.0, -0.2]} scale={[3.2, 0.9, 0.5]}>
            <sphereGeometry args={[1, 16, 12]} />
            <meshToonMaterial color={isNight ? '#0F172A' : '#4D7C0F'} gradientMap={celMap} />
          </mesh>
          {/* Small mosque dome & minaret silhouette */}
          <mesh position={[1.35, 1.05, -0.1]}>
            <cylinderGeometry args={[0.16, 0.18, 0.75, 10]} />
            <meshToonMaterial color={isNight ? '#334155' : '#D97706'} gradientMap={celMap} />
          </mesh>
          <mesh position={[1.35, 1.5, -0.1]}>
            <sphereGeometry args={[0.19, 12, 12]} />
            <meshToonMaterial color={isNight ? '#475569' : '#FBBF24'} gradientMap={celMap} />
          </mesh>
        </group>
      )}

      {/* MIDGROUND FLOOR */}
      <mesh position={[0, 0, -0.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[14, 10]} />
        <meshToonMaterial map={groundTex} gradientMap={celMap} />
      </mesh>

      {/* SCENE-SPECIFIC ARCHITECTURE, PROPS & NPC CAST (Step 1-4) */}
      {sceneId === 'S1' && (
        <group>
          {/* Warung RT 07 in midground */}
          <group position={[-1.45, 0.75, -1.3]}>
            <mesh>
              <boxGeometry args={[1.4, 1.5, 0.9]} />
              <meshToonMaterial color={GHIBLI_COLORS.woodWarm} gradientMap={celMap} />
            </mesh>
            <mesh position={[0, 0.9, 0.1]} rotation={[0.15, 0, 0]}>
              <boxGeometry args={[1.65, 0.14, 1.2]} />
              <meshToonMaterial color={GHIBLI_COLORS.roofRedClay} gradientMap={celMap} />
            </mesh>
          </group>
          {/* Angry villagers pointing at Adit */}
          {([-1.15, -0.75, 0.75, 1.15] as const).map((nx, idx) => (
            <GhibliStickman3D
              key={nx}
              role={(['warga_a', 'ibu_ibu_sapu', 'pak_rt', 'warga_b'] as const)[idx]}
              emotion="npc_shock"
              pose="point_accuse"
              position={[nx, 0, -0.5 - (idx % 2) * 0.25]}
              rotationY={nx < 0 ? 0.55 : -0.55}
              scale={0.92}
              frame={frame}
              fps={fps}
              durationInFrames={durationInFrames}
              seed={idx + 10}
            />
          ))}
        </group>
      )}

      {sceneId === 'S2' && (
        <group>
          {/* Kamar kos walls, window, digital wall clock showing 10:00 */}
          <mesh position={[0, 1.8, -2.5]}>
            <planeGeometry args={[7, 5]} />
            <meshToonMaterial color={GHIBLI_COLORS.wallCream} gradientMap={celMap} />
          </mesh>
          {/* Bright window */}
          <mesh position={[-1.2, 1.9, -2.4]}>
            <planeGeometry args={[1.3, 1.6]} />
            <meshBasicMaterial color="#BAE6FD" />
          </mesh>
          {/* Digital wall clock */}
          <mesh position={[1.0, 2.2, -2.35]}>
            <boxGeometry args={[0.85, 0.38, 0.08]} />
            <meshBasicMaterial color="#0F172A" />
          </mesh>
          <mesh position={[1.0, 2.2, -2.29]}>
            <planeGeometry args={[0.7, 0.24]} />
            <meshBasicMaterial color="#38BDF8" />
          </mesh>
        </group>
      )}

      {sceneId === 'S3' && (
        <group>
          {/* NO_CHARACTER hero props: frozen floating chicken mid-crossing, motorcycle, spilled coffee */}
          {/* Floating Chicken (mid-air crossing!) */}
          <group position={[-0.25, 0.82, 0.35]} rotation={[0.1, 0.5, 0.12]}>
            <mesh scale={[1.2, 0.9, 0.9]}>
              <sphereGeometry args={[0.24, 14, 14]} />
              <meshToonMaterial color={GHIBLI_COLORS.chickenWhite} gradientMap={celMap} />
            </mesh>
            <mesh position={[0.22, 0.18, 0]}>
              <sphereGeometry args={[0.12, 10, 10]} />
              <meshToonMaterial color={GHIBLI_COLORS.chickenWhite} gradientMap={celMap} />
            </mesh>
            <mesh position={[0.24, 0.31, 0]}>
              <boxGeometry args={[0.08, 0.08, 0.04]} />
              <meshBasicMaterial color={GHIBLI_COLORS.chickenComb} />
            </mesh>
            <mesh position={[0.35, 0.17, 0]} rotation={[0, 0, -Math.PI / 2]}>
              <coneGeometry args={[0.04, 0.1, 6]} />
              <meshBasicMaterial color="#F59E0B" />
            </mesh>
          </group>
          {/* Frozen motorcycle */}
          <group position={[1.1, 0.38, -0.35]} rotation={[0, -0.4, 0.1]}>
            <mesh>
              <boxGeometry args={[0.9, 0.42, 0.32]} />
              <meshToonMaterial color={GHIBLI_COLORS.motorBlue} gradientMap={celMap} />
            </mesh>
            <mesh position={[-0.38, -0.18, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.22, 0.22, 0.12, 16]} />
              <meshBasicMaterial color="#18181B" />
            </mesh>
            <mesh position={[0.38, -0.18, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.22, 0.22, 0.12, 16]} />
              <meshBasicMaterial color="#18181B" />
            </mesh>
          </group>
          {/* Spilled floating coffee cup */}
          <group position={[-1.0, 1.15, 0.25]} rotation={[0.8, 0, 0.6]}>
            <mesh>
              <cylinderGeometry args={[0.11, 0.08, 0.22, 12]} />
              <meshToonMaterial color="#FFFFFF" gradientMap={celMap} />
            </mesh>
          </group>
          {/* Frozen background villagers */}
          <GhibliStickman3D role="warga_c" pose="point_accuse" frozen position={[-1.3, 0, -1.2]} rotationY={0.8} scale={0.88} />
          <GhibliStickman3D role="warga_d" pose="run_bag" frozen position={[0.5, 0, -1.3]} rotationY={-0.6} scale={0.88} />
        </group>
      )}

      {sceneId === 'S4' && (
        <group>
          {/* Frozen traffic jam cars & bikes */}
          {[-1.4, -0.3, 1.1].map((cx, i) => (
            <group key={cx} position={[cx, 0.42, -0.8 - i * 0.2]}>
              <mesh>
                <boxGeometry args={[1.15, 0.52, 0.6]} />
                <meshToonMaterial color={i === 1 ? '#0284C7' : '#DC2626'} gradientMap={celMap} />
              </mesh>
              <mesh position={[0, 0.38, 0]}>
                <boxGeometry args={[0.68, 0.34, 0.56]} />
                <meshToonMaterial color="#E2E8F0" gradientMap={celMap} />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {sceneId === 'S5' && (
        <group>
          {/* NO_CHARACTER: Concert ticket booth & frozen queue */}
          <mesh position={[0, 1.4, -1.0]}>
            <boxGeometry args={[2.1, 2.2, 0.9]} />
            <meshToonMaterial color="#312E81" gradientMap={celMap} />
          </mesh>
          <mesh position={[0, 1.4, -0.53]}>
            <planeGeometry args={[1.3, 1.0]} />
            <meshBasicMaterial color="#93C5FD" transparent opacity={0.55} />
          </mesh>
          <GhibliStickman3D role="warga_a" pose="idle" frozen position={[-0.95, 0, 0.2]} scale={0.9} />
          <GhibliStickman3D role="warga_b" pose="idle" frozen position={[0.95, 0, 0.3]} scale={0.9} />
          {/* Two glowing concert tickets moving toward POV */}
          <mesh position={[0.05, 1.1 + prog * 0.15, 1.2 + prog * 0.6]} rotation={[0.1, -0.2, 0.15]}>
            <boxGeometry args={[0.35, 0.18, 0.02]} />
            <meshBasicMaterial color="#FACC15" />
          </mesh>
        </group>
      )}

      {sceneId === 'S6' && (
        <group>
          {/* Triple-cut VIP Stadium / Sports Car / Bakso Warung */}
          {prog < 0.35 ? (
            <mesh position={[0, 0.4, -0.5]}>
              <boxGeometry args={[2.2, 0.55, 0.8]} />
              <meshToonMaterial color="#15803D" gradientMap={celMap} />
            </mesh>
          ) : prog < 0.7 ? (
            <group position={[0.2, 0.4, -0.4]}>
              <mesh>
                <boxGeometry args={[1.9, 0.5, 0.85]} />
                <meshToonMaterial color={GHIBLI_COLORS.sportCarRed} gradientMap={celMap} />
              </mesh>
            </group>
          ) : (
            <group position={[-0.4, 0.55, -0.6]}>
              <mesh>
                <boxGeometry args={[1.3, 1.0, 0.7]} />
                <meshToonMaterial color={GHIBLI_COLORS.woodWarm} gradientMap={celMap} />
              </mesh>
              <GhibliStickman3D role="tukang_bakso" pose="idle" frozen position={[0.9, -0.55, 0]} scale={0.9} />
            </group>
          )}
        </group>
      )}

      {sceneId === 'S7' && (
        <group>
          {/* NO_CHARACTER: Bu Ijah shocked sitting at warung table as smoking bakso bowl appears */}
          <mesh position={[0, 0.45, 0]}>
            <boxGeometry args={[1.1, 0.08, 0.7]} />
            <meshToonMaterial color={GHIBLI_COLORS.woodLight} gradientMap={celMap} />
          </mesh>
          <mesh position={[0, 0.56, 0.05]}>
            <cylinderGeometry args={[0.16, 0.09, 0.14, 14]} />
            <meshToonMaterial color="#FFFFFF" gradientMap={celMap} />
          </mesh>
          <GhibliStickman3D
            role="bu_ijah"
            emotion="npc_shock"
            pose="sit_shocked"
            position={[0.65, 0, -0.25]}
            rotationY={-0.35}
            scale={0.98}
            frame={frame}
            fps={fps}
            durationInFrames={durationInFrames}
          />
          <GhibliStickman3D role="tukang_bakso" emotion="npc_shock" pose="hands_up_shock" position={[-1.1, 0, -1.2]} scale={0.85} frame={frame} fps={fps} />
        </group>
      )}

      {sceneId === 'S8' && (
        <group>
          {/* Adit front yard: New motor + 2-door fridge + peeking neighbors */}
          <group position={[-0.95, 0.42, -0.15]} rotation={[0, 0.35, 0]}>
            <mesh>
              <boxGeometry args={[0.95, 0.44, 0.35]} />
              <meshToonMaterial color={GHIBLI_COLORS.motorBlue} gradientMap={celMap} />
            </mesh>
          </group>
          <mesh position={[1.0, 0.95, -0.35]}>
            <boxGeometry args={[0.75, 1.8, 0.65]} />
            <meshToonMaterial color={GHIBLI_COLORS.fridgeSilver} gradientMap={celMap} />
          </mesh>
          <GhibliStickman3D role="warga_a" pose="point_accuse" position={[-1.4, 0, -1.4]} scale={0.82} frame={frame} fps={fps} />
          <GhibliStickman3D role="warga_b" pose="point_accuse" position={[1.45, 0, -1.4]} scale={0.82} frame={frame} fps={fps} />
        </group>
      )}

      {sceneId === 'S9' && (
        <group>
          {/* NO_CHARACTER: Close up Phone -> Pull back to Balai RT emergency meeting */}
          {prog < 0.45 ? (
            <group position={[0, 1.15, 0.9]}>
              <mesh>
                <boxGeometry args={[0.85, 1.45, 0.08]} />
                <meshBasicMaterial color="#0F172A" />
              </mesh>
              <mesh position={[0, 0.05, 0.05]}>
                <planeGeometry args={[0.75, 1.25]} />
                <meshBasicMaterial color="#10B981" />
              </mesh>
            </group>
          ) : (
            <group>
              <mesh position={[0, 1.8, -2.0]}>
                <planeGeometry args={[6, 4.5]} />
                <meshToonMaterial color="#E2E8F0" gradientMap={celMap} />
              </mesh>
              <mesh position={[0, 0.65, -0.9]}>
                <boxGeometry args={[1.1, 1.1, 0.6]} />
                <meshToonMaterial color={GHIBLI_COLORS.woodWarm} gradientMap={celMap} />
              </mesh>
              <GhibliStickman3D role="pak_rt" emotion="npc_shock" pose="point_accuse" position={[0, 0.3, -1.0]} scale={0.95} frame={frame} fps={fps} />
              <GhibliStickman3D role="warga_a" pose="hands_up_shock" position={[-1.0, 0, 0.1]} rotationY={0.3} scale={0.9} frame={frame} fps={fps} />
              <GhibliStickman3D role="warga_b" pose="point_accuse" position={[1.0, 0, 0.1]} rotationY={-0.3} scale={0.9} frame={frame} fps={fps} />
            </group>
          )}
        </group>
      )}

      {(sceneId === 'S10' || sceneId === 'S11') && (
        <group>
          {/* Pos ronda surrounded by Ustadz, Dukun, Ibu sapu, Bapak ember */}
          <mesh position={[0, 1.1, -1.6]}>
            <boxGeometry args={[2.6, 2.1, 1.4]} />
            <meshToonMaterial color={GHIBLI_COLORS.woodWarm} gradientMap={celMap} />
          </mesh>
          {/* Glowing Petromaks Lamp */}
          <mesh position={[0, 1.9, -0.7]}>
            <cylinderGeometry args={[0.12, 0.14, 0.28, 10]} />
            <meshBasicMaterial color={GHIBLI_COLORS.petromaksGold} />
          </mesh>
          <GhibliStickman3D role="ustadz" pose="point_accuse" frozen={isFreezeFrame} position={[-0.95, 0, -0.25]} rotationY={0.7} scale={0.94} frame={frame} fps={fps} />
          <GhibliStickman3D role="dukun" pose="hands_up_shock" frozen={isFreezeFrame} position={[0.95, 0, -0.25]} rotationY={-0.7} scale={0.94} frame={frame} fps={fps} />
          <GhibliStickman3D role="ibu_ibu_sapu" pose="hold_broom" frozen={isFreezeFrame} position={[-1.35, 0, 0.4]} rotationY={1.1} scale={0.92} frame={frame} fps={fps} />
          <GhibliStickman3D role="bapak_ember" pose="hold_bucket" frozen={isFreezeFrame} position={[1.35, 0, 0.4]} rotationY={-1.1} scale={0.92} frame={frame} fps={fps} />
        </group>
      )}

      {sceneId === 'S12' && (
        <group>
          {prog < 0.68 ? (
            /* Zinc rooftops chase */
            <group position={[0, -0.2, -0.4]}>
              <mesh position={[0, 0.1, 0]} rotation={[0.25, 0, 0]}>
                <boxGeometry args={[5.5, 0.3, 2.2]} />
                <meshToonMaterial color={GHIBLI_COLORS.roofZincBlue} gradientMap={celMap} />
              </mesh>
            </group>
          ) : (
            /* Pak RT shoulders reveal! */
            <group>
              <GhibliStickman3D role="pak_rt" emotion="npc_shock" pose="hands_up_shock" position={[0, 0, 0]} scale={1.05} frame={frame} fps={fps} />
              <GhibliStickman3D role="warga_a" emotion="npc_shock" pose="point_accuse" position={[-1.05, 0, -0.4]} rotationY={0.5} scale={0.92} frame={frame} fps={fps} />
              <GhibliStickman3D role="warga_b" emotion="npc_shock" pose="point_accuse" position={[1.05, 0, -0.4]} rotationY={-0.5} scale={0.92} frame={frame} fps={fps} />
            </group>
          )}
        </group>
      )}

      {sceneId === 'S13' && (
        <group>
          {/* Quiet night terrace + new motor */}
          <group position={[-1.05, 0.42, -0.35]} rotation={[0, 0.4, 0]}>
            <mesh>
              <boxGeometry args={[0.95, 0.44, 0.35]} />
              <meshToonMaterial color={GHIBLI_COLORS.motorBlue} gradientMap={celMap} />
            </mesh>
          </group>
          <mesh position={[0.9, 1.35, -0.8]}>
            <sphereGeometry args={[0.16, 12, 12]} />
            <meshBasicMaterial color="#FBBF24" />
          </mesh>
        </group>
      )}

      {sceneId === 'S14' && (
        <group>
          {/* NO_CHARACTER: Village roof + voting banner + POV Phone */}
          <mesh position={[0, 1.5, -1.2]}>
            <boxGeometry args={[2.2, 0.65, 0.1]} />
            <meshBasicMaterial color="#FACC15" />
          </mesh>
          <group position={[0, 0.85, 1.1]} rotation={[-0.18, 0, 0]}>
            <mesh>
              <boxGeometry args={[0.8, 1.4, 0.08]} />
              <meshBasicMaterial color="#111827" />
            </mesh>
            <mesh position={[0, 0.05, 0.05]}>
              <planeGeometry args={[0.7, 1.2]} />
              <meshBasicMaterial color="#FEF9C3" />
            </mesh>
          </group>
        </group>
      )}

      {/* HERO CHARACTER mc_adit (ONLY when mode === 'WITH_CHARACTER') */}
      {mode === 'WITH_CHARACTER' && (
        <GhibliStickman3D
          role={sceneId === 'S4' ? 'mc_adit_ojol' : 'mc_adit'}
          emotion={aditEmotion}
          pose={aditPose}
          position={[
            sceneId === 'S4' ? Math.sin(prog * Math.PI * 2) * 0.45 : 0,
            sceneId === 'S12' && prog >= 0.68 ? 1.18 : 0,
            sceneId === 'S12' && prog < 0.68 ? 0.1 : 0.15,
          ]}
          scale={1.06}
          frame={frame}
          fps={fps}
          durationInFrames={durationInFrames}
          isTalking={isTalking}
        />
      )}

      {/* FOREGROUND LAYER (Z = +2.2 to +2.8): framing silhouettes */}
      <mesh position={[-1.95, 0.45, 2.1]}>
        <boxGeometry args={[0.35, 1.2, 0.2]} />
        <meshBasicMaterial color="#0F172A" transparent opacity={0.4} />
      </mesh>
      <mesh position={[1.95, 0.45, 2.1]}>
        <boxGeometry args={[0.35, 1.2, 0.2]} />
        <meshBasicMaterial color="#0F172A" transparent opacity={0.4} />
      </mesh>

      {/* Deterministic Particles */}
      <DeterministicParticles3D sceneId={sceneId} frame={frame} />
    </group>
  );
};
