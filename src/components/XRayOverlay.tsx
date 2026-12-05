import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { CharacterView, XRayEffectSpec } from '../types';

export interface ResolvedXRayActor {
  presetId: string;
  x: number;
  y: number;
  scale: number;
  view: CharacterView;
  facing: 1 | -1;
  xrayEyes?: boolean;
}

interface XRayOverlayProps {
  effect?: XRayEffectSpec;
  actors: ResolvedXRayActor[];
  liveSuspicion?: number;
  layerMode: 'world' | 'screen';
}

const getEyePositions = (actor: ResolvedXRayActor): Array<{ cx: number; cy: number }> => {
  if (actor.view === 'front') {
    return [
      { cx: actor.x - 29 * actor.scale, cy: actor.y - 96 * actor.scale },
      { cx: actor.x + 29 * actor.scale, cy: actor.y - 96 * actor.scale },
    ];
  }
  if (actor.view === 'side') {
    return [
      {
        cx: actor.x + 32 * actor.facing * actor.scale,
        cy: actor.y - 98 * actor.scale,
      },
    ];
  }
  return [];
};

const getChestPosition = (actor: ResolvedXRayActor): { cx: number; cy: number } => ({
  cx: actor.x + (actor.view === 'side' ? 8 * actor.facing * actor.scale : 0),
  cy: actor.y + 38 * actor.scale,
});

export const XRayOverlay: React.FC<XRayOverlayProps> = ({
  effect,
  actors,
  liveSuspicion = 0,
  layerMode,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (!effect) return null;

  const mode = effect.mode;
  const activeFrom = effect.activeFromFrame ?? 0;
  const pulseColor = effect.pulseColor ?? '#38BDF8';
  const accentColor = effect.accentColor ?? '#FACC15';

  // Screen-space widgets (Scene 6 CCTV Alert Cooldown)
  if (layerMode === 'screen') {
    if (mode !== 'cctv_alert_cooldown') return null;
    if (frame < activeFrom) return null;

    const isAlert = liveSuspicion > 15;
    const blink = isAlert ? 0.45 + 0.55 * Math.abs(Math.sin(frame * 0.34)) : 1;
    const statusColor = isAlert ? pulseColor : accentColor;
    const pop = spring({ frame: Math.max(0, frame - activeFrom), fps, config: { damping: 14, stiffness: 170 } });

    return (
      <div
        style={{
          position: 'absolute',
          top: 112,
          right: 42,
          transform: `scale(${pop})`,
          transformOrigin: 'top right',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          padding: '10px 18px',
          borderRadius: 14,
          backgroundColor: isAlert ? 'rgba(69, 10, 10, 0.88)' : 'rgba(6, 78, 59, 0.88)',
          border: `2.5px solid ${statusColor}`,
          boxShadow: isAlert
            ? '0 10px 26px rgba(239, 68, 68, 0.42)'
            : '0 10px 26px rgba(74, 222, 128, 0.35)',
          fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif',
          pointerEvents: 'none',
        }}
      >
        <svg width="38" height="34" viewBox="0 0 38 34">
          {/* CCTV Bracket & Body */}
          <line x1="4" y1="6" x2="4" y2="28" stroke="#E2E8F0" strokeWidth="3" strokeLinecap="round" />
          <line x1="4" y1="16" x2="12" y2="16" stroke="#E2E8F0" strokeWidth="3" />
          <g transform={`rotate(${isAlert ? Math.sin(frame * 0.14) * 8 : -10} 14 14)`}>
            <rect x="10" y="7" width="22" height="13" rx="3" fill="#F8FAFC" stroke="#0F172A" strokeWidth="2" />
            <circle cx="30" cy="13.5" r="3" fill={statusColor} opacity={blink} />
          </g>
          {/* Recording / Safe Indicator Dot */}
          <circle cx="31" cy="5" r="3.5" fill={statusColor} opacity={blink} />
        </svg>
        <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.15 }}>
          <span
            style={{
              fontSize: 13,
              fontWeight: 900,
              letterSpacing: 1.1,
              color: isAlert ? '#FCA5A5' : '#86EFAC',
            }}
          >
            {isAlert ? 'CCTV ALERT · DETEKSI' : 'CCTV AMAN · LOW PROFILE'}
          </span>
          <span style={{ fontSize: 18, fontWeight: 900, color: '#FFFFFF' }}>
            {isAlert ? `RESIKO ${Math.round(liveSuspicion)}%` : `AMAN (${Math.round(liveSuspicion)}%) ✓`}
          </span>
        </div>
      </div>
    );
  }

  // World-space overlays (1920x1080 SVG synchronized with camera pan/zoom)
  if (frame < activeFrom) return null;

  const mcActor = actors.find((a) => a.presetId === 'mc_adit') ?? actors[0];
  const dodiActor = actors.find((a) => a.presetId === 'npc_dodi');
  const partnerActor = actors.find((a) => a.presetId === 'npc_rekan_bisnis');

  // ---------------- 1. EYE PULSE + SHATTER 18+ PANEL ----------------
  if (mode === 'eye_pulse_shatter_18plus') {
    const eyes = mcActor ? getEyePositions(mcActor) : [{ cx: 931, cy: 664 }, { cx: 989, cy: 664 }];
    const localF = frame - activeFrom;
    const pulseWave = (localF % 24) / 24;
    const shatterAt = effect.shatterTriggerFrame ?? 38;
    const isShattered = frame >= shatterAt;
    const panelX = (mcActor?.x ?? 960) + 270;
    const panelY = (mcActor?.y ?? 760) - 135;
    const shakePre =
      !isShattered && frame >= shatterAt - 12 ? Math.sin(frame * 2.8) * 5 : 0;

    const shardParticles = Array.from({ length: 18 }).map((_, i) => {
      const angle = (i / 18) * Math.PI * 2 + (i % 3) * 0.25;
      const speed = 12 + (i % 5) * 4.2;
      const dt = Math.max(0, frame - shatterAt);
      const px = Math.cos(angle) * speed * dt;
      const py = Math.sin(angle) * speed * dt + 0.45 * dt * dt;
      const rot = dt * (i % 2 === 0 ? 14 : -16);
      const op = interpolate(dt, [0, 22, 34], [1, 0.9, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
      const isCoin = i % 2 === 0;
      return { px, py, rot, op, isCoin, idx: i };
    });

    return (
      <g pointerEvents="none">
        {/* Cyan-Gold Concentric Eye Rings */}
        {eyes.map((eye, idx) => (
          <g key={idx} transform={`translate(${eye.cx}, ${eye.cy})`}>
            <circle
              cx="0"
              cy="0"
              r={18 + pulseWave * 28}
              fill="none"
              stroke={pulseColor}
              strokeWidth="3.5"
              opacity={1 - pulseWave}
            />
            <circle
              cx="0"
              cy="0"
              r={15 + Math.sin(localF * 0.32) * 3}
              fill="none"
              stroke={accentColor}
              strokeWidth="2.5"
              strokeDasharray="8 6"
              transform={`rotate(${localF * 5})`}
            />
            <line
              x1="-32"
              y1="0"
              x2="32"
              y2="0"
              stroke={pulseColor}
              strokeWidth="2.2"
              opacity="0.72"
            />
          </g>
        ))}

        {/* Frosted Blurred 18+ Panel Right of Head -> Shatters into Gold Coins */}
        <g transform={`translate(${panelX + shakePre}, ${panelY})`}>
          {!isShattered ? (
            <g>
              <rect
                x="-118"
                y="-82"
                width="236"
                height="164"
                rx="22"
                fill="rgba(244, 63, 94, 0.24)"
                stroke="#FDA4AF"
                strokeWidth="4"
              />
              <rect x="-92" y="-54" width="184" height="22" rx="11" fill="rgba(255,255,255,0.35)" />
              <rect x="-78" y="34" width="156" height="18" rx="9" fill="rgba(255,255,255,0.28)" />
              <rect x="-56" y="-26" width="112" height="52" rx="14" fill="#DC2626" stroke="#FEF08A" strokeWidth="3" />
              <text
                x="0"
                y="11"
                fill="#FFFFFF"
                fontSize="36"
                fontWeight="900"
                textAnchor="middle"
                fontFamily="sans-serif"
              >
                18+
              </text>
              <text
                x="0"
                y="-64"
                fill="#FFE4E6"
                fontSize="16"
                fontWeight="900"
                textAnchor="middle"
                fontFamily="sans-serif"
              >
                OTAK KOTOR
              </text>
            </g>
          ) : (
            <g>
              {/* Burst Shock Ring */}
              <circle
                cx="0"
                cy="0"
                r={24 + (frame - shatterAt) * 14}
                fill="none"
                stroke={accentColor}
                strokeWidth="5"
                opacity={Math.max(0, 1 - (frame - shatterAt) / 18)}
              />
              {shardParticles.map((p) => (
                <g
                  key={p.idx}
                  transform={`translate(${p.px}, ${p.py}) rotate(${p.rot})`}
                  opacity={p.op}
                >
                  {p.isCoin ? (
                    <>
                      <circle cx="0" cy="0" r="16" fill="#FACC15" stroke="#B45309" strokeWidth="3" />
                      <text
                        x="0"
                        y="5"
                        fill="#78350F"
                        fontSize="13"
                        fontWeight="900"
                        textAnchor="middle"
                        fontFamily="sans-serif"
                      >
                        Rp
                      </text>
                    </>
                  ) : (
                    <polygon
                      points="-12,-8 12,-4 4,14 -10,8"
                      fill={p.idx % 4 === 1 ? '#FDA4AF' : '#BAE6FD'}
                      stroke="#FFFFFF"
                      strokeWidth="2"
                    />
                  )}
                </g>
              ))}
            </g>
          )}
        </g>
      </g>
    );
  }

  // ---------------- 2. SCAN BLIND BOX GOLD ----------------
  if (mode === 'scan_blindbox_gold') {
    const localF = frame - activeFrom;
    const scanX = interpolate(localF, [0, 38], [820, 1185], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.ease),
    });
    const scanDone = localF >= 34;
    const box3Reveal = interpolate(localF, [28, 44], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    const boxes = [
      { cx: 885, label: 'COMMON', isSecret: false, color: '#F87171' },
      { cx: 1000, label: 'COMMON', isSecret: false, color: '#60A5FA' },
      { cx: 1115, label: 'SECRET', isSecret: true, color: '#A855F7' },
    ];

    return (
      <g pointerEvents="none">
        {/* Counter Display Pedestal between Adit (760) & Dodi (1240) */}
        <rect
          x="820"
          y="726"
          width="360"
          height="24"
          rx="8"
          fill="#9A5B25"
          stroke="#2B2118"
          strokeWidth="3.5"
        />

        {boxes.map((b, idx) => {
          const revealed = scanX >= b.cx - 12;
          const isGold = b.isSecret && revealed;
          const bob = isGold ? Math.sin(frame * 0.16) * 4 : 0;
          return (
            <g key={idx} transform={`translate(${b.cx}, 675)`}>
              {/* Outer Cardboard Box (becomes translucent X-ray when scanned) */}
              <rect
                x="-38"
                y="-42"
                width="76"
                height="86"
                rx="10"
                fill={isGold ? 'rgba(56, 189, 248, 0.22)' : b.color}
                stroke={isGold ? pulseColor : '#2B2118'}
                strokeWidth={isGold ? 4 : 3.5}
                opacity={isGold ? 1 - box3Reveal * 0.3 : revealed ? 0.45 : 0.96}
              />
              {!revealed ? (
                <text
                  x="0"
                  y="12"
                  fill="#FFFFFF"
                  fontSize="36"
                  fontWeight="900"
                  textAnchor="middle"
                  fontFamily="sans-serif"
                >
                  ?
                </text>
              ) : b.isSecret ? (
                /* Glowing Golden Secret Rare Mascot Silhouette Inside Box 3! */
                <g transform={`translate(0, ${bob})`}>
                  <circle cx="0" cy="-6" r="30" fill={accentColor} opacity={0.28 * box3Reveal} />
                  {/* Crown & Chibi Figure Silhouette */}
                  <polygon points="-12,-24 -6,-36 0,-26 6,-36 12,-24" fill="#FEF08A" stroke="#D97706" strokeWidth="2" />
                  <circle cx="0" cy="-12" r="13" fill="#FACC15" stroke="#FEF08A" strokeWidth="2" />
                  <path d="M -14 4 Q 0 -2 14 4 L 18 28 L -18 28 Z" fill="#F59E0B" stroke="#FEF08A" strokeWidth="2" />
                </g>
              ) : (
                /* Plain Grey Common Silhouette */
                <g opacity="0.65">
                  <circle cx="0" cy="-10" r="11" fill="#94A3B8" />
                  <rect x="-12" y="4" width="24" height="22" rx="6" fill="#64748B" />
                </g>
              )}
            </g>
          );
        })}

        {/* Cyan X-Ray Sweeping Scan Beam */}
        {!scanDone && (
          <g>
            <line
              x1={scanX}
              y1="615"
              x2={scanX}
              y2="740"
              stroke={pulseColor}
              strokeWidth="6"
            />
            <rect x={scanX - 18} y="615" width="36" height="125" fill={pulseColor} opacity="0.24" />
          </g>
        )}

        {/* Badge Above Box 3 */}
        {box3Reveal > 0.25 && (
          <g transform={`translate(1115, ${595 - box3Reveal * 10}) scale(${Math.min(1, box3Reveal * 1.1)})`}>
            <rect
              x="-126"
              y="-24"
              width="252"
              height="40"
              rx="12"
              fill="#0F172A"
              stroke={accentColor}
              strokeWidth="3"
            />
            <text
              x="0"
              y="3"
              fill="#FACC15"
              fontSize="17"
              fontWeight="900"
              textAnchor="middle"
              fontFamily="sans-serif"
            >
              {effect.targetLabel ?? 'SECRET RARE · Rp4,5 JT'}
            </text>
          </g>
        )}
      </g>
    );
  }

  // ---------------- 3. SCAN CAR ENGINES ----------------
  if (mode === 'scan_car_engines') {
    const localF = frame - activeFrom;
    const reveal = interpolate(localF, [0, 22], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    const scanSweep = (localF % 40) / 40;
    const eyeCenter = mcActor ? getEyePositions(mcActor)[0] : { cx: 960, cy: 678 };
    const leftHood = { cx: 452, cy: 745 };
    const rightHood = { cx: 1468, cy: 745 };

    return (
      <g pointerEvents="none" opacity={reveal}>
        {/* Subtle Cyan Sightlines from MC Eyes to Car Hoods */}
        <line
          x1={eyeCenter.cx - 24}
          y1={eyeCenter.cy}
          x2={leftHood.cx}
          y2={leftHood.cy}
          stroke={pulseColor}
          strokeWidth="2.5"
          strokeDasharray="10 8"
          opacity="0.55"
        />
        <line
          x1={eyeCenter.cx + 24}
          y1={eyeCenter.cy}
          x2={rightHood.cx}
          y2={rightHood.cy}
          stroke={pulseColor}
          strokeWidth="2.5"
          strokeDasharray="10 8"
          opacity="0.55"
        />

        {/* LEFT CAR CUTAWAY: Cracked Red Engine + Smoke + ZONK! */}
        <g transform={`translate(${leftHood.cx}, ${leftHood.cy})`}>
          <rect
            x="-94"
            y="-48"
            width="188"
            height="96"
            rx="14"
            fill="rgba(15, 23, 42, 0.86)"
            stroke="#EF4444"
            strokeWidth="4"
          />
          {/* Cracked Engine Block */}
          <rect x="-56" y="-26" width="112" height="54" rx="8" fill="#991B1B" stroke="#FCA5A5" strokeWidth="2.5" />
          <rect x="-40" y="-36" width="24" height="12" rx="3" fill="#DC2626" />
          <rect x="16" y="-36" width="24" height="12" rx="3" fill="#DC2626" />
          {/* Jagged Fault Cracks */}
          <polyline
            points="-22,-24 -6,-4 -18,12 4,26"
            stroke="#FEF08A"
            strokeWidth="3.5"
            fill="none"
            strokeLinecap="round"
          />
          <polyline
            points="22,-18 10,2 28,18"
            stroke="#FCA5A5"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
          />
          {/* Rising Engine Smoke Puffs */}
          {[0, 1, 2].map((s) => {
            const p = ((frame + s * 14) % 42) / 42;
            return (
              <circle
                key={s}
                cx={-18 + s * 18}
                cy={-34 - p * 48}
                r={10 + p * 12}
                fill="#94A3B8"
                opacity={(1 - p) * 0.72}
              />
            );
          })}
          {/* Red Tag */}
          <g transform="translate(0, -82)">
            <rect x="-126" y="-20" width="252" height="38" rx="10" fill="#DC2626" stroke="#FEF08A" strokeWidth="2.5" />
            <text
              x="0"
              y="5"
              fill="#FFFFFF"
              fontSize="17"
              fontWeight="900"
              textAnchor="middle"
              fontFamily="sans-serif"
            >
              {effect.leftCarTag ?? 'MESIN RETAK · ZONK!'}
            </text>
          </g>
        </g>

        {/* RIGHT CAR CUTAWAY: Healthy Glowing Cyan Engine + SEHAT 100% */}
        <g transform={`translate(${rightHood.cx}, ${rightHood.cy})`}>
          <rect
            x="-94"
            y="-48"
            width="188"
            height="96"
            rx="14"
            fill="rgba(15, 23, 42, 0.86)"
            stroke={pulseColor}
            strokeWidth="4"
          />
          {/* Pristine Cyan Engine Block */}
          <rect x="-56" y="-26" width="112" height="54" rx="8" fill="#0284C7" stroke="#BAE6FD" strokeWidth="2.5" />
          <rect x="-40" y="-36" width="24" height="12" rx="3" fill="#38BDF8" />
          <rect x="16" y="-36" width="24" height="12" rx="3" fill="#38BDF8" />
          {/* Smooth Spinning Gear Indicator */}
          <circle cx="0" cy="2" r="16" fill="#0F172A" stroke="#4ADE80" strokeWidth="3.5" />
          <polyline
            points="-7,2 -2,8 9,-5"
            stroke="#4ADE80"
            strokeWidth="4"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Horizontal Scan Bar Inside Window */}
          <line
            x1="-86"
            y1={-40 + scanSweep * 80}
            x2="86"
            y2={-40 + scanSweep * 80}
            stroke="#7DD3FC"
            strokeWidth="3"
            opacity="0.7"
          />
          {/* Green-Cyan Healthy Tag */}
          <g transform="translate(0, -82)">
            <rect x="-126" y="-20" width="252" height="38" rx="10" fill="#0F172A" stroke="#4ADE80" strokeWidth="3" />
            <text
              x="0"
              y="5"
              fill="#4ADE80"
              fontSize="17"
              fontWeight="900"
              textAnchor="middle"
              fontFamily="sans-serif"
            >
              {effect.rightCarTag ?? 'MESIN SEHAT 100%'}
            </text>
          </g>
        </g>
      </g>
    );
  }

  // ---------------- 4. SCAN SUITCASE GOLD AND PIPE ----------------
  if (mode === 'scan_suitcase_gold_and_pipe') {
    const localF = frame - activeFrom;
    const reveal = interpolate(localF, [0, 22], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    const sparkleScale = 0.8 + 0.25 * Math.sin(frame * 0.25);
    const dropOffset = (frame * 3.2) % 36;
    const suitcasePos = { cx: 1340, cy: 742 };
    const pipePos = { cx: 1568, cy: 430 };

    return (
      <g pointerEvents="none" opacity={reveal}>
        {/* X-Ray Cutaway Over Vintage Suitcase (1340, 742) */}
        <g transform={`translate(${suitcasePos.cx}, ${suitcasePos.cy})`}>
          {/* Glowing Cyan Wireframe Shell */}
          <rect
            x="-122"
            y="-72"
            width="244"
            height="144"
            rx="16"
            fill="rgba(15, 23, 42, 0.82)"
            stroke={pulseColor}
            strokeWidth="4.5"
            strokeDasharray="12 6"
          />
          {/* Stacked 24K Gold Bars */}
          <g transform="translate(-32, 16)">
            <polygon points="-58,18 -44,-10 38,-10 52,18" fill="#FACC15" stroke="#B45309" strokeWidth="3" />
            <polygon points="-46,-10 -32,-34 42,-34 52,-10" fill="#FDE047" stroke="#D97706" strokeWidth="2.5" />
            <text x="0" y="9" fill="#78350F" fontSize="12" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
              GOLD 999.9
            </text>
          </g>
          {/* Classic Luxury Pocket Watch */}
          <g transform="translate(66, 0)">
            <circle cx="0" cy="0" r="28" fill="#F59E0B" stroke="#FEF08A" strokeWidth="3.5" />
            <circle cx="0" cy="0" r="20" fill="#FFFBEB" />
            <line x1="0" y1="0" x2="0" y2="-12" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
            <line x1="0" y1="0" x2="10" y2="5" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
          </g>
          {/* Sparkles */}
          <g transform={`translate(-75, -36) scale(${sparkleScale})`} stroke="#FEF08A" strokeWidth="3.5" strokeLinecap="round">
            <line x1="-10" y1="0" x2="10" y2="0" />
            <line x1="0" y1="-10" x2="0" y2="10" />
          </g>
          {/* Target Badge */}
          <g transform="translate(0, -104)">
            <rect x="-164" y="-20" width="328" height="38" rx="10" fill="#0F172A" stroke={accentColor} strokeWidth="3" />
            <text
              x="0"
              y="5"
              fill="#FACC15"
              fontSize="16"
              fontWeight="900"
              textAnchor="middle"
              fontFamily="sans-serif"
            >
              {effect.targetLabel ?? 'EMAS BATANGAN + JAM KLASIK'}
            </text>
          </g>
        </g>

        {/* Wall Pipe Leak X-Ray Indicator (1568, 430) */}
        <g transform={`translate(${pipePos.cx}, ${pipePos.cy})`}>
          <circle
            cx="0"
            cy="0"
            r="46"
            fill="rgba(127, 29, 29, 0.55)"
            stroke="#EF4444"
            strokeWidth="3.5"
            strokeDasharray="8 5"
          />
          {/* Water Droplet Dripping */}
          <path
            d={`M 0 ${12 + dropOffset} Q 10 ${28 + dropOffset} 0 ${36 + dropOffset} Q -10 ${28 + dropOffset} 0 ${12 + dropOffset} Z`}
            fill="#38BDF8"
            opacity={1 - dropOffset / 36}
          />
          <rect x="-78" y="-76" width="156" height="30" rx="8" fill="#DC2626" stroke="#FEF08A" strokeWidth="2" />
          <text
            x="0"
            y="-56"
            fill="#FFFFFF"
            fontSize="14"
            fontWeight="900"
            textAnchor="middle"
            fontFamily="sans-serif"
          >
            PIPA BOCOR!
          </text>
        </g>
      </g>
    );
  }

  // ---------------- 5. SCAN HEARTBEAT LIE (138 BPM) ----------------
  if (mode === 'scan_heartbeat_lie') {
    const localF = frame - activeFrom;
    const reveal = interpolate(localF, [0, 14], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    const target = partnerActor ?? actors[actors.length - 1];
    const chest = target ? getChestPosition(target) : { cx: 1300, cy: 805 };
    const bpm = effect.bpmValue ?? 138;
    const beatCycle = ((localF / fps) * (bpm / 60)) % 1;
    const heartPulse =
      1 +
      0.22 * Math.exp(-Math.pow((beatCycle - 0.15) / 0.08, 2)) +
      0.14 * Math.exp(-Math.pow((beatCycle - 0.34) / 0.07, 2));

    // Cold sweat drops near partner head
    const headX = target ? target.x - 36 : 1264;
    const headY = target ? target.y - 102 : 668;
    const sweatShift = (frame % 24) * 0.8;

    return (
      <g pointerEvents="none" opacity={reveal}>
        {/* Cold Sweat Beads */}
        <path
          d={`M ${headX} ${headY + sweatShift} Q ${headX + 8} ${headY + 12 + sweatShift} ${headX} ${headY + 18 + sweatShift} Q ${headX - 8} ${headY + 12 + sweatShift} ${headX} ${headY + sweatShift} Z`}
          fill="#38BDF8"
          opacity={0.9 - (frame % 24) / 28}
        />

        {/* Circular X-Ray Chest Lens on Business Partner */}
        <g transform={`translate(${chest.cx}, ${chest.cy})`}>
          <circle
            cx="0"
            cy="0"
            r="74"
            fill="rgba(15, 23, 42, 0.88)"
            stroke="#EF4444"
            strokeWidth="4.5"
          />
          <circle
            cx="0"
            cy="0"
            r="84"
            fill="none"
            stroke="#38BDF8"
            strokeWidth="2.5"
            strokeDasharray="14 8"
            transform={`rotate(${localF * 3})`}
          />
          {/* Stylized Glowing Red Heart Beating Fast */}
          <g transform={`scale(${heartPulse})`}>
            <path
              d="M 0 24 C -28 6 -36 -18 -18 -26 C -6 -30 0 -18 0 -14 C 0 -18 6 -30 18 -26 C 36 -18 28 6 0 24 Z"
              fill="#EF4444"
              stroke="#FCA5A5"
              strokeWidth="2.5"
            />
          </g>
        </g>

        {/* Mini EKG Telemetry Box Above Partner Chest */}
        <g transform={`translate(${chest.cx + 10}, ${chest.cy - 135})`}>
          <rect
            x="-145"
            y="-44"
            width="290"
            height="82"
            rx="14"
            fill="rgba(15, 23, 42, 0.92)"
            stroke="#EF4444"
            strokeWidth="3.5"
          />
          {/* Scrolling Mini ECG Waveform */}
          <polyline
            points="-128,4 -96,4 -86,-6 -76,4 -56,4 -48,-24 -38,20 -28,-8 -18,4 16,4 26,-6 36,4 56,4 64,-24 74,20 84,-8 94,4 128,4"
            stroke="#4ADE80"
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            transform={`translate(${((frame * 3) % 44) - 22}, -10)`}
            opacity="0.88"
          />
          <rect x="-126" y="8" width="252" height="24" rx="6" fill="#DC2626" />
          <text
            x="0"
            y="25"
            fill="#FFFFFF"
            fontSize="15"
            fontWeight="900"
            textAnchor="middle"
            fontFamily="sans-serif"
          >
            {effect.targetLabel ?? `${bpm} BPM · BOHONG!`}
          </text>
        </g>
      </g>
    );
  }

  // ---------------- 7. ACCIDENTAL LUNG SHADOW (CLEAN & EMOTIONAL) ----------------
  if (mode === 'accidental_lung_shadow') {
    const localF = frame - activeFrom;
    // Brief involuntary X-ray blink flicker over frames 0..16, then steady soft reveal
    const flicker =
      localF < 16
        ? localF % 6 < 3
          ? 0.25
          : 0.92
        : interpolate(localF, [16, 28], [0.78, 0.96], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });
    const target = dodiActor ?? actors[actors.length - 1];
    const chest = target ? getChestPosition(target) : { cx: 1240, cy: 805 };
    const shadowPulse = 0.88 + 0.16 * Math.sin(frame * 0.14);

    return (
      <g pointerEvents="none" opacity={flicker}>
        {/* Clean Minimalist Chest X-Ray Lens on Dodi */}
        <g transform={`translate(${chest.cx}, ${chest.cy})`}>
          <circle
            cx="0"
            cy="0"
            r="72"
            fill="rgba(15, 23, 42, 0.84)"
            stroke="#94A3B8"
            strokeWidth="3.5"
          />
          {/* Stylized Non-Gore Clean Lungs Silhouette */}
          <path
            d="M -6 -26 C -26 -24 -40 -2 -38 24 C -36 36 -16 36 -8 28 L -6 -26 Z"
            fill="rgba(148, 163, 184, 0.38)"
            stroke="#CBD5E1"
            strokeWidth="2.2"
          />
          <path
            d="M 6 -26 C 26 -24 40 -2 38 24 C 36 36 16 36 8 28 L 6 -26 Z"
            fill="rgba(148, 163, 184, 0.38)"
            stroke="#CBD5E1"
            strokeWidth="2.2"
          />
          {/* Small Slow-Pulsing Dark Spot + Delicate Thin Warning Ring */}
          <circle cx="-21" cy="6" r={7.5 * shadowPulse} fill="#0F172A" />
          <circle
            cx="-21"
            cy="6"
            r={13 + Math.sin(frame * 0.14) * 3}
            fill="none"
            stroke={accentColor}
            strokeWidth="2.4"
            opacity="0.88"
          />
        </g>

        {/* Subtle Leader Line + Clean Warning Label */}
        <line
          x1={chest.cx + 42}
          y1={chest.cy - 54}
          x2={chest.cx + 92}
          y2={chest.cy - 102}
          stroke="#94A3B8"
          strokeWidth="2.5"
          strokeDasharray="6 4"
        />
        <g transform={`translate(${chest.cx + 115}, ${chest.cy - 122})`}>
          <rect
            x="-138"
            y="-20"
            width="276"
            height="38"
            rx="10"
            fill="rgba(15, 23, 42, 0.9)"
            stroke={accentColor}
            strokeWidth="2.5"
          />
          <text
            x="0"
            y="5"
            fill="#FCA5A5"
            fontSize="14.5"
            fontWeight="900"
            textAnchor="middle"
            fontFamily="sans-serif"
          >
            {effect.targetLabel ?? 'BAYANGAN ANEH TERDETEKSI'}
          </text>
        </g>
      </g>
    );
  }

  // ---------------- 8. EYE FADE NORMAL ----------------
  if (mode === 'eye_fade_normal') {
    const fadeOut = interpolate(frame, [activeFrom, activeFrom + 36], [0.88, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    if (fadeOut <= 0.01 || !mcActor) return null;
    const eyes = getEyePositions(mcActor);
    return (
      <g pointerEvents="none" opacity={fadeOut}>
        {eyes.map((eye, idx) => (
          <g key={idx} transform={`translate(${eye.cx}, ${eye.cy})`}>
            <circle cx="0" cy="0" r={16 + frame * 0.5} fill="none" stroke={pulseColor} strokeWidth="3" />
            <circle cx="0" cy="0" r="10" fill={accentColor} opacity="0.45" />
          </g>
        ))}
      </g>
    );
  }

  return null;
};
