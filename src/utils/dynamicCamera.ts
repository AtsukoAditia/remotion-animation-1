import { Easing, interpolate, spring } from 'remotion';
import { CameraSpec, SnowSubtitleCue } from '../types';

export interface ResolvedCameraTransform {
  zoom: number;
  camX: number;
  camY: number;
  tiltDeg: number;
}

export interface KeywordImpactResult {
  extraZoom: number;
  extraShakeX: number;
  extraShakeY: number;
}

/**
 * Adds a punchy 8-frame +0.06 spring micro-zoom and gentle tremor whenever
 * an active subtitle screen contains a high-impact trigger phrase (e.g. "BELOK KIRI").
 */
export function computeKeywordImpactZoom(
  subtitles: SnowSubtitleCue[] | undefined,
  frame: number,
  fps: number,
  keyword = 'BELOK KIRI'
): KeywordImpactResult {
  if (!subtitles || subtitles.length === 0) {
    return { extraZoom: 0, extraShakeX: 0, extraShakeY: 0 };
  }
  const sec = (frame + 0.35) / fps;
  const activeCue = subtitles.find((c) => sec >= c.start_sec && sec <= c.end_sec);
  if (!activeCue || !activeCue.text.toUpperCase().includes(keyword.toUpperCase())) {
    return { extraZoom: 0, extraShakeX: 0, extraShakeY: 0 };
  }
  const cueStartFrame = Math.floor(activeCue.start_sec * fps);
  const localF = Math.max(0, frame - cueStartFrame);
  const punch = spring({
    frame: Math.min(localF, 8),
    fps,
    config: { damping: 11, stiffness: 260 },
  });
  const decay = Math.max(0, 1 - localF / 18);
  return {
    extraZoom: 0.06 * punch,
    extraShakeX: Math.sin(frame * 2.4) * 3.5 * decay,
    extraShakeY: Math.cos(frame * 2.9) * 2.8 * decay,
  };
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
  } else if (camType === 'spring_punch_in') {
    eased = interpolate(progress, [0, 0.22, 1], [0, 0.78, 1], {
      easing: Easing.out(Easing.cubic),
    });
  } else if (camType === 'sweeping_pan_push_in') {
    eased = Easing.inOut(Easing.cubic)(progress);
  } else if (camType === 'tighten_then_upward_whip') {
    eased =
      progress < 0.7
        ? interpolate(progress, [0, 0.7], [0, 0.25], { easing: Easing.inOut(Easing.ease) })
        : interpolate(progress, [0.7, 0.85, 1], [0.25, 0.94, 1], {
            easing: Easing.out(Easing.exp),
          });
  } else if (camType === 'aerial_drop_impact') {
    eased =
      progress < 0.72
        ? interpolate(progress, [0, 0.72], [0, 0.35], { easing: Easing.inOut(Easing.sin) })
        : interpolate(progress, [0.72, 0.84, 1], [0.35, 0.96, 1], {
            easing: Easing.out(Easing.cubic),
          });
    if (progress >= 0.75 && progress <= 0.88) {
      tiltDeg = Math.sin(frame * 2.8) * 1.1;
    }
  } else if (camType === 'playful_lateral_pan' || camType === 'slow_pull_out') {
    eased = Easing.inOut(Easing.sin)(progress);
  } else if (camType === 'smash_cut_slow_zoom') {
    eased =
      progress < 0.08
        ? interpolate(progress, [0, 0.08], [0, 0.36], { easing: Easing.out(Easing.quad) })
        : interpolate(progress, [0.08, 1], [0.36, 1], { easing: Easing.linear });
  } else if (camType === 'continuous_tilt_down_vibrate') {
    eased = interpolate(progress, [0, 0.74, 1], [0, 0.88, 1], {
      easing: Easing.inOut(Easing.quad),
    });
    if (progress >= 0.68 && progress <= 0.86) {
      tiltDeg = Math.sin(frame * 2.1) * 0.55;
    }
  } else if (camType === 'quick_zoom_in_comedy_shake') {
    eased = interpolate(progress, [0, 0.35, 1], [0, 0.82, 1], {
      easing: Easing.out(Easing.cubic),
    });
    if (progress >= 0.34 && progress <= 0.58) {
      tiltDeg = Math.sin(frame * 2.9) * 1.4;
    }
  } else if (camType === 'whip_pan_to_zoom') {
    eased = interpolate(progress, [0, 0.38, 1], [0, 0.84, 1], {
      easing: Easing.out(Easing.exp),
    });
  } else if (camType === 'calm_to_smash_zoom') {
    if (progress < 0.68) {
      eased = interpolate(progress, [0, 0.68], [0, 0.16], {
        easing: Easing.inOut(Easing.sin),
      });
    } else {
      eased = interpolate(progress, [0.68, 0.78, 1], [0.16, 0.96, 1], {
        easing: Easing.out(Easing.exp),
      });
      if (progress <= 0.86) {
        const decay = Math.max(0, 1 - (progress - 0.68) / 0.18);
        tiltDeg = Math.sin(frame * 3.1) * 1.6 * decay;
      }
    }
  } else if (camType === 'closeup_to_snap_zoom_panic') {
    eased =
      progress < 0.38
        ? interpolate(progress, [0, 0.38], [0, 0.32], { easing: Easing.inOut(Easing.ease) })
        : interpolate(progress, [0.38, 0.5, 1], [0.32, 0.94, 1], {
            easing: Easing.out(Easing.cubic),
          });
  } else if (camType === 'gate_slam_wide_parallax_pan') {
    eased = Easing.inOut(Easing.cubic)(progress);
    if (progress <= 0.14) {
      tiltDeg = Math.sin(frame * 2.8) * 1.1 * (1 - progress / 0.14);
    }
  } else if (camType === 'upbeat_lateral_tracking') {
    eased = Easing.inOut(Easing.sin)(progress);
    tiltDeg = Math.sin(frame * 0.25) * 0.45;
  } else if (camType === 'low_angle_tracking_impact_shake') {
    eased = Easing.inOut(Easing.quad)(progress);
    tiltDeg = Math.sin(frame * 0.85) * 0.55;
  } else if (camType === 'dolly_through_glass_to_closeup') {
    eased = interpolate(progress, [0, 0.45, 1], [0, 0.55, 1], {
      easing: Easing.inOut(Easing.cubic),
    });
  } else if (camType === 'whip_pan_and_salto_arc') {
    eased = interpolate(progress, [0, 0.22, 1], [0, 0.68, 1], {
      easing: Easing.out(Easing.cubic),
    });
  } else if (camType === 'continuous_pan_restaurant_to_pinjol') {
    eased = Easing.inOut(Easing.sin)(progress);
  } else if (camType === 'medium_push_in_chat_bubble') {
    eased = Easing.out(Easing.quad)(progress);
  } else if (camType === 'closeup_button_to_pull_out') {
    eased = interpolate(progress, [0, 0.38, 1], [0, 0.2, 1], {
      easing: Easing.out(Easing.cubic),
    });
  } else if (camType === 'crane_up_joyful_leap') {
    eased = Easing.out(Easing.sin)(progress);
  } else if (camType === 'tremor_closeup_to_turn') {
    eased = Easing.inOut(Easing.quad)(progress);
    tiltDeg = Math.sin(frame * 1.6) * 0.5;
  } else if (camType === 'epic_pullback_then_deadpan_snap') {
    if (progress < 0.45) {
      eased = interpolate(progress, [0, 0.45], [0, 1], {
        easing: Easing.inOut(Easing.cubic),
      });
    } else {
      // Snap back crisp tight toward deadpan face at ~0.46 (108.5s Vine Boom) and lock still
      eased = interpolate(progress, [0.45, 0.5, 1], [1, 0.18, 0.12], {
        easing: Easing.out(Easing.exp),
      });
    }
  } else if (camType === 'snap_zoom_on_keyword') {
    eased = interpolate(progress, [0, 0.28, 0.65, 1], [0, 0.32, 0.92, 1], {
      easing: Easing.out(Easing.cubic),
    });
  } else if (camType === 'clockwise_orbit_to_mural' || camType === 'wide_comedic_pan') {
    eased = Easing.inOut(Easing.sin)(progress);
  } else if (camType === 'slow_comedic_push_in') {
    eased = Easing.out(Easing.quad)(progress);
  } else if (camType === 'shaky_whip_pan_tension') {
    eased = interpolate(progress, [0, 0.45, 0.68, 1], [0, 0.38, 0.88, 1], {
      easing: Easing.inOut(Easing.cubic),
    });
    if (progress >= 0.4 && progress <= 0.85) {
      tiltDeg = Math.sin(frame * 1.8) * 1.15;
    }
  } else if (camType === 'crash_zoom_impact_shake') {
    eased =
      progress < 0.3
        ? interpolate(progress, [0, 0.3], [0, 0.14], { easing: Easing.inOut(Easing.sin) })
        : interpolate(progress, [0.3, 0.44, 1], [0.14, 0.96, 1], {
            easing: Easing.out(Easing.exp),
          });
    if (progress >= 0.31 && progress <= 0.52) {
      tiltDeg = Math.sin(frame * 3.1) * 1.8;
    }
  } else if (camType === 'bounce_then_globe_zoom_out') {
    eased =
      progress < 0.35
        ? interpolate(progress, [0, 0.22, 0.35], [0, 0.12, 0.05], {
            easing: Easing.out(Easing.cubic),
          })
        : interpolate(progress, [0.35, 1], [0.05, 1], {
            easing: Easing.inOut(Easing.cubic),
          });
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
