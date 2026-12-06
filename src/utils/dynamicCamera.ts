import { Easing, interpolate } from 'remotion';
import { CameraSpec } from '../types';

export interface ResolvedCameraTransform {
  zoom: number;
  camX: number;
  camY: number;
  tiltDeg: number;
}

/**
 * Evaluates cinematic 2D/3D camera motion (zoom, pan, tilt, and handheld tremor)
 * from either classic CameraSpec fields or Story V3 camera presets.
 */
export function computeDynamicCamera(
  cam: CameraSpec | undefined,
  frame: number,
  durationInFrames: number
): ResolvedCameraTransform {
  const safeDur = Math.max(1, durationInFrames);
  const progress = Math.min(1, Math.max(0, frame / safeDur));

  const zFrom = cam?.zoomFrom ?? cam?.zoom_from ?? 1;
  const zTo = cam?.zoomTo ?? cam?.zoom_to ?? zFrom;
  const pxFrom = cam?.panXFrom ?? cam?.pan_x?.[0] ?? 0;
  const pxTo = cam?.panXTo ?? cam?.pan_x?.[1] ?? pxFrom;
  const pyFrom = cam?.panYFrom ?? cam?.pan_y?.[0] ?? 0;
  const pyTo = cam?.panYTo ?? cam?.pan_y?.[1] ?? pyFrom;
  const camType = cam?.type ?? 'linear';
  const shakeScale = cam?.handheld_shake ?? (cam?.shake ? 0.45 : 0.12);

  let eased = progress;
  let tiltDeg = 0;

  if (camType === 'snap_zoom_in' || camType === 'snap_pan_zoom_in') {
    eased = interpolate(progress, [0, 0.28, 1], [0, 0.84, 1], {
      easing: Easing.out(Easing.cubic),
    });
  } else if (camType === 'fast_tracking_pan_smash_stop') {
    eased = interpolate(progress, [0, 0.62, 1], [0, 0.96, 1], {
      easing: Easing.out(Easing.exp),
    });
    const smashImpact = progress >= 0.58 && progress <= 0.72 ? Math.sin(frame * 2.6) * 1.1 : 0;
    tiltDeg = smashImpact;
  } else if (camType === 'low_angle_tilt_up_impact' || camType === 'upward_tilt_impact_shake') {
    eased = interpolate(progress, [0, 0.7, 1], [0, 0.82, 1], {
      easing: Easing.inOut(Easing.ease),
    });
    tiltDeg = interpolate(progress, [0, 0.72, 1], [-1.2, 0.9, 0]);
  } else if (camType === 'quick_zoom_in_on_blackout') {
    eased = progress < 0.24
      ? progress * 0.6
      : interpolate(progress, [0.24, 0.42, 1], [0.14, 0.86, 1], {
          easing: Easing.out(Easing.cubic),
        });
  } else if (camType === 'dramatic_tilt_down_shake' || camType === 'continuous_downward_tilt') {
    eased = interpolate(progress, [0, 0.38, 1], [0, 0.66, 1], {
      easing: Easing.inOut(Easing.quad),
    });
    tiltDeg = camType === 'dramatic_tilt_down_shake' ? Math.sin(progress * Math.PI) * 1.4 : 0;
  } else if (camType === 'sweeping_upward_pan') {
    eased = Easing.out(Easing.cubic)(progress);
  } else if (camType === 'steady_pull_out' || camType === 'gentle_pull_out') {
    eased = Easing.out(Easing.quad)(progress);
  } else if (
    camType === 'smooth_horizontal_drift' ||
    camType === 'slow_lateral_pan_push_in' ||
    camType === 'ultra_slow_intimate_push_in'
  ) {
    eased = Easing.inOut(Easing.sin)(progress);
  } else if (camType === 'low_angle_tracking_shake') {
    eased = Easing.inOut(Easing.quad)(progress);
    tiltDeg = Math.sin(frame * 0.14) * 0.45;
  } else {
    eased = Easing.inOut(Easing.ease)(progress);
  }

  const zoom = interpolate(eased, [0, 1], [zFrom, zTo]);
  const panX = interpolate(eased, [0, 1], [pxFrom, pxTo]);
  const panY = interpolate(eased, [0, 1], [pyFrom, pyTo]);

  // Organic handheld float + micro tremor scaled by handheld_shake (0..1)
  const breathX = Math.sin(frame * 0.045) * (3.2 + shakeScale * 8.0);
  const breathY = Math.cos(frame * 0.038) * (2.4 + shakeScale * 6.5);
  const microX = shakeScale > 0.22 ? Math.sin(frame * 1.9) * shakeScale * 7.5 : 0;
  const microY = shakeScale > 0.22 ? Math.cos(frame * 2.3) * shakeScale * 6.0 : 0;

  return {
    zoom,
    camX: panX + breathX + microX,
    camY: panY + breathY + microY,
    tiltDeg,
  };
}
