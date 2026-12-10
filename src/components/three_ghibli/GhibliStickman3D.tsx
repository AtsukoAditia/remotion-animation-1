import React, { useMemo } from 'react';
import * as THREE from 'three';
import {
  AditEmotionKey,
  GHIBLI_COLORS,
  getA8FaceTexture,
  getCelGradientMap,
  getGouacheTexture,
} from './GhibliPipelineMaterials';

export type StickmanRole =
  | 'mc_adit'
  | 'mc_adit_ojol'
  | 'pak_rt'
  | 'ustadz'
  | 'dukun'
  | 'bu_ijah'
  | 'ibu_ibu_sapu'
  | 'bapak_ember'
  | 'tukang_bakso'
  | 'warga_a'
  | 'warga_b'
  | 'warga_c'
  | 'warga_d';

export type StickmanPoseKind =
  | 'idle'
  | 'hands_up_shock'
  | 'snap_palm_1000'
  | 'run_bag'
  | 'lounging_thumbs_up'
  | 'pat_then_scratch_neck'
  | 'surrender_shiver'
  | 'wave_then_drop'
  | 'sprint_then_peace'
  | 'chin_rest_gaze'
  | 'point_accuse'
  | 'sit_shocked'
  | 'hold_broom'
  | 'hold_bucket'
  | 'crowd_freeze';

interface LimbProps {
  start: [number, number, number];
  end: [number, number, number];
  radius?: number;
  color?: string;
}

/** Step 1+2+4: Thin hand-inked stick limb connecting exact joints cleanly */
const InkLimb: React.FC<LimbProps> = ({
  start,
  end,
  radius = 0.032,
  color = GHIBLI_COLORS.inkBlack,
}) => {
  const dx = end[0] - start[0];
  const dy = end[1] - start[1];
  const dz = end[2] - start[2];
  const len = Math.max(0.01, Math.hypot(dx, dy, dz));
  const midX = (start[0] + end[0]) * 0.5;
  const midY = (start[1] + end[1]) * 0.5;
  const midZ = (start[2] + end[2]) * 0.5;

  // Quaternion angle from +Y to direction vector
  const yaw = Math.atan2(dx, dz);
  const horiz = Math.hypot(dx, dz);
  const pitchX = Math.atan2(horiz, dy);

  return (
    <group position={[midX, midY, midZ]} rotation={[0, yaw, 0]}>
      <mesh rotation={[pitchX, 0, 0]}>
        <cylinderGeometry args={[radius, radius, len, 10]} />
        <meshBasicMaterial color={color} />
      </mesh>
    </group>
  );
};

export interface GhibliStickman3DProps {
  role?: StickmanRole;
  emotion?: AditEmotionKey;
  pose?: StickmanPoseKind;
  position?: [number, number, number];
  rotationY?: number;
  scale?: number;
  frame?: number;
  fps?: number;
  durationInFrames?: number;
  isTalking?: boolean;
  frozen?: boolean;
  seed?: number;
  showGroundShadow?: boolean;
}

export const GhibliStickman3D: React.FC<GhibliStickman3DProps> = ({
  role = 'mc_adit',
  emotion = 'npc_neutral',
  pose = 'idle',
  position = [0, 0, 0],
  rotationY = 0,
  scale = 1,
  frame = 0,
  fps = 30,
  durationInFrames = 120,
  isTalking = false,
  frozen = false,
  seed = 1,
  showGroundShadow = true,
}) => {
  const celMap = useMemo(() => getCelGradientMap(), []);

  // Mouth toggle when actively talking (deterministic 6Hz pattern)
  const mouthOpen = !frozen && isTalking && Math.sin(frame * 0.65 + seed) > -0.1;
  const faceTex = useMemo(() => getA8FaceTexture(emotion, mouthOpen), [emotion, mouthOpen]);

  const roleStyle = useMemo(() => {
    switch (role) {
      case 'mc_adit_ojol':
        return { tunic: '#15803D', pants: GHIBLI_COLORS.aditPants, hat: 'helmet', prop: 'padang_bag' };
      case 'pak_rt':
        return { tunic: GHIBLI_COLORS.pakRtBatik, pants: '#1F2937', hat: 'kopiah', prop: 'none' };
      case 'ustadz':
        return { tunic: GHIBLI_COLORS.ustadzKoko, pants: GHIBLI_COLORS.ustadzSarung, hat: 'peci', prop: 'none' };
      case 'dukun':
        return { tunic: GHIBLI_COLORS.dukunSurjan, pants: '#1C1917', hat: 'blangkon', prop: 'dupa' };
      case 'bu_ijah':
        return { tunic: GHIBLI_COLORS.buIjahDaster, pants: '#115E59', hat: 'none', prop: 'none' };
      case 'ibu_ibu_sapu':
        return { tunic: GHIBLI_COLORS.ibuBaju, pants: '#374151', hat: 'none', prop: 'sapu' };
      case 'bapak_ember':
        return { tunic: '#16A34A', pants: '#334155', hat: 'none', prop: 'ember' };
      case 'tukang_bakso':
        return { tunic: '#2563EB', pants: '#1E293B', hat: 'topi', prop: 'none' };
      case 'warga_a':
        return { tunic: GHIBLI_COLORS.wargaShirtA, pants: '#334155', hat: 'none', prop: 'none' };
      case 'warga_b':
        return { tunic: GHIBLI_COLORS.wargaShirtB, pants: '#334155', hat: 'none', prop: 'none' };
      case 'warga_c':
        return { tunic: GHIBLI_COLORS.wargaShirtC, pants: '#334155', hat: 'none', prop: 'none' };
      case 'warga_d':
        return { tunic: GHIBLI_COLORS.wargaShirtD, pants: '#334155', hat: 'none', prop: 'none' };
      case 'mc_adit':
      default:
        return { tunic: GHIBLI_COLORS.aditHoodie, pants: GHIBLI_COLORS.aditPants, hat: 'none', prop: 'none' };
    }
  }, [role]);

  const clothTex = useMemo(
    () => getGouacheTexture(`cloth_${role}`, roleStyle.tunic, roleStyle.tunic, '#FFFFFF', 0.06),
    [role, roleStyle.tunic]
  );

  // Deterministic animation phase (frozen = fixed angle!)
  const t = frozen ? 0 : frame / fps;
  const prog = frozen ? 0 : Math.min(1, frame / Math.max(1, durationInFrames));
  const breathe = frozen ? 0 : Math.sin(t * 2.8 + seed) * 0.025;

  // Joint coordinates (origin at feet y=0, hip y=0.62, shoulder y=1.18, head center y=1.52)
  const hipY = 0.62 + (pose === 'sit_shocked' ? -0.22 : pose === 'lounging_thumbs_up' ? -0.18 : breathe);
  const shoulderY = hipY + 0.56;
  const headY = shoulderY + 0.34;

  // Left/right arms & legs derived strictly from pose + frame
  let lArm: [number, number, number] = [-0.26, hipY + 0.08, 0.04];
  let rArm: [number, number, number] = [0.26, hipY + 0.08, 0.04];
  let lFoot: [number, number, number] = [-0.14, 0.03, 0];
  let rFoot: [number, number, number] = [0.14, 0.03, 0];
  let headTiltZ = 0;

  if (pose === 'hands_up_shock') {
    const wave = frozen ? 0 : Math.sin(t * 9) * 0.06;
    lArm = [-0.34, shoulderY + 0.28 + wave, 0.14];
    rArm = [0.34, shoulderY + 0.28 - wave, 0.14];
    headTiltZ = 0.06;
  } else if (pose === 'snap_palm_1000') {
    const snapProg = Math.min(1, prog * 1.8);
    lArm = [-0.24, hipY + 0.05, 0.05];
    rArm = [0.28, shoulderY + 0.05 + snapProg * 0.18, 0.28];
  } else if (pose === 'run_bag' || pose === 'sprint_then_peace') {
    const isPeacePhase = pose === 'sprint_then_peace' && prog > 0.68;
    if (isPeacePhase) {
      lArm = [-0.24, hipY + 0.04, 0.04];
      rArm = [0.26, shoulderY + 0.24, 0.18];
      lFoot = [-0.13, 0.03, 0.08];
      rFoot = [0.13, 0.03, -0.05];
      headTiltZ = -0.08;
    } else {
      const stride = frozen ? 0.65 : Math.sin(t * 14 + seed) * 0.26;
      lArm = [-0.28, shoulderY - 0.18, stride];
      rArm = [0.28, shoulderY + 0.12, -stride];
      lFoot = [-0.13, 0.06 + Math.max(0, stride * 0.35), -stride * 0.9];
      rFoot = [0.13, 0.06 + Math.max(0, -stride * 0.35), stride * 0.9];
    }
  } else if (pose === 'lounging_thumbs_up') {
    lArm = [-0.32, shoulderY - 0.06, 0.12];
    rArm = [0.32, shoulderY + 0.22, 0.2];
    lFoot = [-0.18, 0.06, 0.28];
    rFoot = [0.18, 0.06, 0.28];
  } else if (pose === 'pat_then_scratch_neck') {
    if (prog < 0.45) {
      rArm = [0.36, hipY + 0.14, 0.22];
    } else {
      rArm = [0.16, headY - 0.08, -0.05];
      headTiltZ = 0.08;
    }
  } else if (pose === 'surrender_shiver') {
    const sh = frozen ? 0 : Math.sin(t * 26) * 0.025;
    lArm = [-0.3 + sh, shoulderY + 0.24, 0.15];
    rArm = [0.3 - sh, shoulderY + 0.24, 0.15];
  } else if (pose === 'wave_then_drop') {
    if (prog < 0.52) {
      const w = Math.sin(t * 7) * 0.14;
      rArm = [0.36 + w, shoulderY + 0.32, 0.12];
    } else {
      rArm = [0.22, hipY + 0.04, 0.03];
      headTiltZ = -0.12;
    }
  } else if (pose === 'chin_rest_gaze') {
    rArm = [0.1, headY - 0.22, 0.2];
    headTiltZ = -0.09;
  } else if (pose === 'point_accuse' || pose === 'crowd_freeze') {
    rArm = [0.12, shoulderY + 0.04, 0.48];
    lArm = [-0.25, hipY + 0.08, 0.05];
  } else if (pose === 'hold_broom') {
    rArm = [0.22, shoulderY - 0.08, 0.28];
    lArm = [-0.18, shoulderY - 0.22, 0.24];
  } else if (pose === 'hold_bucket') {
    rArm = [0.26, shoulderY - 0.12, 0.26];
    lArm = [-0.26, shoulderY - 0.12, 0.26];
  } else if (pose === 'sit_shocked') {
    lArm = [-0.28, shoulderY + 0.1, 0.12];
    rArm = [0.28, shoulderY + 0.1, 0.12];
    lFoot = [-0.16, 0.04, 0.32];
    rFoot = [0.16, 0.04, 0.32];
  }

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={[scale, scale, scale]}>
      {/* Step 4: Hard-edged cool blue-violet ground cast shadow */}
      {showGroundShadow && (
        <mesh position={[0.04, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.32, 20]} />
          <meshBasicMaterial color={GHIBLI_COLORS.castShadowBlue} transparent opacity={0.26} />
        </mesh>
      )}

      {/* Step 1 + 2 + 4: Thin ink torso + Y-hip + arms branching cleanly from shoulder point */}
      <InkLimb start={[0, shoulderY, 0]} end={[0, headY - 0.21, 0]} radius={0.032} />
      <InkLimb start={[0, hipY, 0]} end={[0, shoulderY, 0]} radius={0.035} />
      {/* Both arms branch seamlessly from shoulder center [0, shoulderY, 0] */}
      <InkLimb start={[0, shoulderY - 0.02, 0]} end={lArm} radius={0.03} />
      <InkLimb start={[0, shoulderY - 0.02, 0]} end={rArm} radius={0.03} />
      {/* Both legs branch seamlessly from Y-hip [0, hipY, 0] */}
      <InkLimb start={[0, hipY, 0]} end={lFoot} radius={0.032} />
      <InkLimb start={[0, hipY, 0]} end={rFoot} radius={0.032} />

      {/* Compact costume tunic/hoodie (leaves neck & hip visible!) */}
      <mesh position={[0, hipY + 0.28, 0]}>
        <cylinderGeometry args={[0.13, 0.16, 0.38, 12]} />
        <meshToonMaterial map={clothTex} gradientMap={celMap} />
      </mesh>
      {/* Tiny simple hands & narrow shoes */}
      <mesh position={lArm}>
        <sphereGeometry args={[0.042, 8, 8]} />
        <meshBasicMaterial color={GHIBLI_COLORS.ivoryHead} />
      </mesh>
      <mesh position={rArm}>
        <sphereGeometry args={[0.042, 8, 8]} />
        <meshBasicMaterial color={GHIBLI_COLORS.ivoryHead} />
      </mesh>
      <mesh position={lFoot} scale={[1.1, 0.7, 1.5]}>
        <sphereGeometry args={[0.055, 8, 8]} />
        <meshToonMaterial color={role === 'mc_adit' ? GHIBLI_COLORS.aditSneakers : '#1F2937'} gradientMap={celMap} />
      </mesh>
      <mesh position={rFoot} scale={[1.1, 0.7, 1.5]}>
        <sphereGeometry args={[0.055, 8, 8]} />
        <meshToonMaterial color={role === 'mc_adit' ? GHIBLI_COLORS.aditSneakers : '#1F2937'} gradientMap={celMap} />
      </mesh>

      {/* Head group: Pale Ivory circle head + fine BackSide ink outline + clear 2-dot eyes & 1 mouth stroke */}
      <group position={[0, headY, 0]} rotation={[0, 0, headTiltZ]}>
        {/* Outer fine near-black ink outline (THREE.BackSide only so front stays pure ivory!) */}
        <mesh scale={[1.07, 1.07, 1.07]}>
          <sphereGeometry args={[0.225, 24, 24]} />
          <meshBasicMaterial color={GHIBLI_COLORS.inkBlack} side={THREE.BackSide} />
        </mesh>
        {/* Flat unshaded pale ivory head sphere */}
        <mesh>
          <sphereGeometry args={[0.222, 24, 24]} />
          <meshBasicMaterial color={GHIBLI_COLORS.ivoryHead} />
        </mesh>
        {/* Flat unshaded ink eyes & mouth clearly in front of ivory sphere */}
        <mesh position={[0, 0, 0.226]}>
          <circleGeometry args={[0.17, 24]} />
          <meshBasicMaterial map={faceTex} />
        </mesh>

        {/* Adit subtle black hair tuft OR NPC hats */}
        {role === 'mc_adit' && (
          <mesh position={[0, 0.19, 0.04]} rotation={[0.2, 0, 0.15]}>
            <coneGeometry args={[0.1, 0.14, 7]} />
            <meshBasicMaterial color={GHIBLI_COLORS.inkBlack} />
          </mesh>
        )}
        {roleStyle.hat === 'helmet' && (
          <mesh position={[0, 0.06, 0]}>
            <sphereGeometry args={[0.245, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
            <meshToonMaterial color="#16A34A" gradientMap={celMap} />
          </mesh>
        )}
        {(roleStyle.hat === 'kopiah' || roleStyle.hat === 'peci') && (
          <mesh position={[0, 0.19, 0]}>
            <cylinderGeometry args={[0.17, 0.18, 0.13, 14]} />
            <meshBasicMaterial color="#111827" />
          </mesh>
        )}
        {roleStyle.hat === 'blangkon' && (
          <mesh position={[0, 0.16, -0.02]}>
            <sphereGeometry args={[0.21, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.45]} />
            <meshToonMaterial color={GHIBLI_COLORS.dukunBlangkon} gradientMap={celMap} />
          </mesh>
        )}
        {roleStyle.hat === 'topi' && (
          <mesh position={[0, 0.19, 0.05]} rotation={[0.2, 0, 0]}>
            <cylinderGeometry args={[0.18, 0.22, 0.08, 12]} />
            <meshToonMaterial color="#1E40AF" gradientMap={celMap} />
          </mesh>
        )}
      </group>

      {/* Character-specific held props */}
      {pose === 'snap_palm_1000' && (
        <mesh position={[rArm[0], rArm[1] + 0.1, rArm[2]]}>
          <sphereGeometry args={[0.09, 10, 10]} />
          <meshBasicMaterial color="#38BDF8" transparent opacity={0.8} />
        </mesh>
      )}
      {roleStyle.prop === 'padang_bag' && (
        <mesh position={[lArm[0], lArm[1] - 0.1, lArm[2]]}>
          <boxGeometry args={[0.16, 0.16, 0.14]} />
          <meshToonMaterial color="#F59E0B" gradientMap={celMap} />
        </mesh>
      )}
      {roleStyle.prop === 'sapu' && (
        <group position={[rArm[0], rArm[1] - 0.15, rArm[2] + 0.08]} rotation={[0.2, 0, -0.25]}>
          <mesh position={[0, 0.15, 0]}>
            <cylinderGeometry args={[0.02, 0.02, 1.0, 8]} />
            <meshToonMaterial color={GHIBLI_COLORS.woodLight} gradientMap={celMap} />
          </mesh>
          <mesh position={[0, -0.35, 0]}>
            <coneGeometry args={[0.12, 0.26, 8]} />
            <meshToonMaterial color="#CA8A04" gradientMap={celMap} />
          </mesh>
        </group>
      )}
      {roleStyle.prop === 'ember' && (
        <mesh position={[0, shoulderY - 0.18, 0.34]}>
          <cylinderGeometry args={[0.15, 0.11, 0.24, 12]} />
          <meshToonMaterial color="#0284C7" gradientMap={celMap} />
        </mesh>
      )}
      {roleStyle.prop === 'dupa' && (
        <mesh position={[rArm[0], rArm[1] + 0.08, rArm[2]]} rotation={[0.3, 0, 0]}>
          <cylinderGeometry args={[0.015, 0.015, 0.28, 6]} />
          <meshBasicMaterial color="#EF4444" />
        </mesh>
      )}
    </group>
  );
};
