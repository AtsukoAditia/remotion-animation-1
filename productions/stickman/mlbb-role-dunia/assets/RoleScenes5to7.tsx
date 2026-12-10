import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { ROLE_B2_PALETTE } from './rolePalette';
import {
  RoleEmblemBadge,
  RoleHandHeading,
  RolePaperBackdrop,
  RoleWoodFloor,
} from './B2RolePaperWorld';
import { PureStickmanRoleB2 } from './PureStickmanRoleB2';
import { RoleSceneProps } from './RoleScenes1to4';

const pop = (frame: number, fps: number, delaySec: number, damping = 13) => {
  const local = Math.max(0, frame - Math.round(delaySec * fps));
  return spring({ frame: local, fps, config: { damping, stiffness: 170 } });
};

/**
 * Scene 5: s05_exp_dan_mid_laner (71.25s -> 88.10s)
 * Split vertical/side composition: Left = stoic EXP Laner holding unbroken stone fortress wall;
 * Right = smart Mid Laner conducting glowing purple inter-region rotation radar waves!
 */
export const Scene05ExpDanMidLaner: React.FC<RoleSceneProps> = ({ isTalking }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  const midFocus = sec >= 10.5; // ~81.75s ("Sementara mid laner...")
  const rockShake = sec >= 5.5 && sec < 9.5 ? Math.sin(frame * 0.9) * 4 : 0;

  return (
    <g>
      <RolePaperBackdrop />

      {/* Left panel: Warm terracotta/sandstone EXP fortress */}
      <rect x="0" y="0" width="540" height="1345" fill={ROLE_B2_PALETTE.pastelCoral} opacity="0.35" />
      {/* Right panel: Pastel lavender Mid Laner radar */}
      <rect x="540" y="0" width="540" height="1345" fill={ROLE_B2_PALETTE.pastelPurple} opacity="0.45" />
      <line x1="540" y1="290" x2="540" y2="1345" stroke={ROLE_B2_PALETTE.inkLine} strokeWidth="3.5" strokeDasharray="10 8" />

      <RoleHandHeading
        x={270}
        y={340}
        line1="EXP LANER"
        line2="BENTENG KOKOH"
        accent={ROLE_B2_PALETTE.accentCoral}
        size={48}
      />
      <RoleHandHeading
        x={810}
        y={340}
        line1="MID LANER"
        line2="RITME & ROTASI"
        accent={ROLE_B2_PALETTE.accentPurple}
        size={48}
      />

      {/* EXP Stone Fortress Wall + Heavy Pressure Arrows */}
      <g transform={`translate(${370 + rockShake}, 820)`}>
        <rect x="-26" y="-220" width="52" height="525" rx="8" fill={ROLE_B2_PALETTE.woodMid} stroke={ROLE_B2_PALETTE.inkLine} strokeWidth="3.5" filter="url(#b2RoleInk)" />
        {[-160, -70, 20, 110, 200].map((by) => (
          <line key={by} x1="-26" y1={by} x2="26" y2={by} stroke={ROLE_B2_PALETTE.inkLine} strokeWidth="2.5" />
        ))}
        {/* Incoming boulders bouncing off wall */}
        <circle cx={105 - (frame % 24) * 2} cy="-120" r="24" fill={ROLE_B2_PALETTE.inkSoft} stroke={ROLE_B2_PALETTE.inkLine} strokeWidth="2.5" opacity="0.7" />
        <circle cx={95 - ((frame + 12) % 24) * 2} cy="25" r="20" fill={ROLE_B2_PALETTE.accentCoral} stroke={ROLE_B2_PALETTE.inkLine} strokeWidth="2.5" opacity="0.75" />
      </g>

      {/* Mid Laner Radio Tower & Purple Rotation Arcs */}
      <g transform="translate(810, 680)" opacity={midFocus ? 1 : 0.65}>
        <circle cx="0" cy="0" r={54 + (frame % 30) * 3} fill="none" stroke={ROLE_B2_PALETTE.accentPurple} strokeWidth="3" opacity={1 - (frame % 30) / 30} />
        <circle cx="-125" cy="-65" r="28" fill={ROLE_B2_PALETTE.pastelGold} stroke={ROLE_B2_PALETTE.inkLine} strokeWidth="2.6" />
        <circle cx="125" cy="-65" r="28" fill={ROLE_B2_PALETTE.pastelEmerald} stroke={ROLE_B2_PALETTE.inkLine} strokeWidth="2.6" />
        <circle cx="0" cy="70" r="32" fill={ROLE_B2_PALETTE.pastelPurple} stroke={ROLE_B2_PALETTE.inkLine} strokeWidth="3" />
        <path d="M -100 -52 Q 0 -10 100 -52 M -100 -44 L 0 42 L 100 -44" fill="none" stroke={ROLE_B2_PALETTE.accentPurple} strokeWidth="3.2" strokeDasharray="7 5" />
      </g>

      {/* MLBB EXP Turret & Mid Wave-Clear Badges */}
      <g transform="translate(135, 625)">
        <rect x="-66" y="-22" width="132" height="44" rx="12" fill={ROLE_B2_PALETTE.paperLight} stroke={ROLE_B2_PALETTE.accentCoral} strokeWidth="2.4" />
        <text x="0" y="6" textAnchor="middle" fontFamily="RoleNoto, sans-serif" fontSize="16" fontWeight="800" fill={ROLE_B2_PALETTE.accentCoral}>
          EXP: 1v1
        </text>
      </g>
      <g transform="translate(810, 865)">
        <rect x="-92" y="-22" width="184" height="44" rx="12" fill={ROLE_B2_PALETTE.paperLight} stroke={ROLE_B2_PALETTE.accentPurple} strokeWidth="2.4" />
        <text x="0" y="6" textAnchor="middle" fontFamily="RoleNoto, sans-serif" fontSize="16" fontWeight="800" fill={ROLE_B2_PALETTE.accentPurple}>
          {midFocus ? 'ROTASI AKTIF! ⚡' : 'CLEAR WAVE'}
        </text>
      </g>

      <RoleWoodFloor y={1345} />

      <PureStickmanRoleB2
        x={205}
        y={1345}
        scale={1.55}
        frame={frame}
        role="exp"
        pose="exp_brace_wall"
        mood="stoic"
        isTalking={isTalking && !midFocus}
      />

      <PureStickmanRoleB2
        x={810}
        y={1345}
        scale={1.55}
        frame={frame + 10}
        role="mid"
        pose="mid_conduct_radar"
        mood="focused"
        isTalking={isTalking && midFocus}
      />
    </g>
  );
};

/**
 * Scene 6: s06_kebanggaan_semua_role (88.10s -> 98.14s)
 * Warm golden pastel sky & world horizon: ALL 5 pure stickman roles stand proudly in formation
 * beneath their 5 glowing emblems ("Nggak ada role nggak berguna!").
 */
export const Scene06KebanggaanSemuaRole: React.FC<RoleSceneProps> = ({ isTalking }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  const badgeRow = pop(frame, fps, 2.2);
  const zoom = interpolate(sec, [0, 10], [1.08, 1.0], { extrapolateRight: 'clamp' });

  const lineup: { x: number; role: 'exp' | 'jungler' | 'mid' | 'roamer' | 'marksman'; label: string }[] = [
    { x: 160, role: 'exp', label: 'EXP' },
    { x: 350, role: 'jungler', label: 'JGL' },
    { x: 540, role: 'roamer', label: 'ROAM' },
    { x: 730, role: 'mid', label: 'MID' },
    { x: 920, role: 'marksman', label: 'MM' },
  ];

  return (
    <g transform={`translate(540, 960) scale(${zoom}) translate(-540, -960)`}>
      <RolePaperBackdrop tint="#FBF4DE" />

      {/* Warm sunlit golden horizon arc */}
      <ellipse cx="540" cy="1345" rx="640" ry="380" fill={ROLE_B2_PALETTE.pastelGold} opacity="0.55" />

      <RoleHandHeading
        x={540}
        y={362}
        line1="5 ROLE = 1 KEBANGGAAN"
        line2="ZERO BEBAN DI DUNIA!"
        accent={ROLE_B2_PALETTE.accentEmerald}
        size={58}
      />

      {/* Row of 5 Glowing Role Emblems */}
      <g opacity={badgeRow} transform={`translate(0, ${interpolate(badgeRow, [0, 1], [-18, 0])})`}>
        {lineup.map((item) => (
          <RoleEmblemBadge key={item.role} x={item.x} y={670} role={item.role} scale={1.1} label={item.label} />
        ))}
      </g>

      {/* Warm ink sparkles */}
      {[210, 420, 660, 870].map((sx, idx) => (
        <g key={sx} transform={`translate(${sx}, ${525 + Math.sin(frame * 0.14 + idx) * 14})`}>
          <path d="M 0 -14 L 4 -4 L 14 0 L 4 4 L 0 14 L -4 4 L -14 0 L -4 -4 Z" fill={ROLE_B2_PALETTE.accentGold} stroke={ROLE_B2_PALETTE.inkLine} strokeWidth="1.8" />
        </g>
      ))}

      {/* MLBB VICTORY! 5-Man Squad Banner */}
      <g transform="translate(540, 895)">
        <rect x="-155" y="-26" width="310" height="52" rx="14" fill={ROLE_B2_PALETTE.pastelGold} stroke={ROLE_B2_PALETTE.accentGold} strokeWidth="2.8" filter="url(#b2RoleInk)" />
        <text x="0" y="8" textAnchor="middle" fontFamily="RoleCaveat, cursive" fontSize="30" fontWeight="700" fill={ROLE_B2_PALETTE.inkLine}>
          ★ VICTORY • 5-MAN SQUAD ★
        </text>
      </g>

      <RoleWoodFloor y={1345} />

      {/* Full 5-Stickman Squad Formation */}
      {lineup.map((item, idx) => (
        <PureStickmanRoleB2
          key={item.role}
          x={item.x}
          y={1345}
          scale={item.role === 'roamer' ? 1.48 : 1.38}
          frame={frame + idx * 9}
          role={item.role}
          pose="squad_arms_crossed"
          mood="proud"
          isTalking={isTalking && item.role === 'roamer'}
        />
      ))}
    </g>
  );
};

/**
 * Scene 7: s07_outro_cta_komen_tag (98.14s -> 105.00s)
 * Clean warm ivory paper outro with friendly narrator pointing at comment & tag-friend card.
 */
export const Scene07OutroCtaKomen: React.FC<RoleSceneProps> = ({ isTalking }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardPop = pop(frame, fps, 1.4);
  const badgePop = pop(frame, fps, 2.8);

  return (
    <g>
      <RolePaperBackdrop />

      <RoleHandHeading
        x={540}
        y={362}
        line1="ROLE ANDALAN LU APA?"
        line2="KOMEN & TAG TEMEN LU!"
        accent={ROLE_B2_PALETTE.accentCoral}
        size={58}
      />

      {/* Comment & Tag Friend CTA Card on Right */}
      <g transform={`translate(690, 820) scale(${interpolate(cardPop, [0, 1], [0.78, 1])})`} opacity={cardPop}>
        <rect x="-245" y="-205" width="490" height="410" rx="24" fill={ROLE_B2_PALETTE.pastelGold} stroke={ROLE_B2_PALETTE.inkLine} strokeWidth="3.5" filter="url(#b2RoleInk)" />
        <text x="0" y="-135" textAnchor="middle" fontFamily="RoleCaveat, cursive" fontSize="42" fontWeight="700" fill={ROLE_B2_PALETTE.inkLine}>
          NEXT KONTEN APA LAGI?
        </text>

        <g opacity={badgePop}>
          <RoleEmblemBadge x={-150} y={-40} role="roamer" scale={0.78} />
          <RoleEmblemBadge x={-75} y={-40} role="jungler" scale={0.78} />
          <RoleEmblemBadge x={0} y={-40} role="marksman" scale={0.78} />
          <RoleEmblemBadge x={75} y={-40} role="exp" scale={0.78} />
          <RoleEmblemBadge x={150} y={-40} role="mid" scale={0.78} />
        </g>

        <rect x="-185" y="45" width="370" height="72" rx="16" fill={ROLE_B2_PALETTE.paperLight} stroke={ROLE_B2_PALETTE.inkLine} strokeWidth="3" />
        <text x="0" y="90" textAnchor="middle" fontFamily="RoleNoto, sans-serif" fontSize="26" fontWeight="800" fill={ROLE_B2_PALETTE.accentCoral}>
          KOMEN &amp; TAG @TEMEN LU!
        </text>
      </g>

      {/* MLBB Interactive INVITE SQUAD +1 Pill */}
      <g transform="translate(690, 1085)">
        <rect x="-135" y="-24" width="270" height="48" rx="14" fill={ROLE_B2_PALETTE.pastelEmerald} stroke={ROLE_B2_PALETTE.accentEmerald} strokeWidth="2.5" filter="url(#b2RoleInk)" />
        <text x="0" y="7" textAnchor="middle" fontFamily="RoleNoto, sans-serif" fontSize="17" fontWeight="800" fill={ROLE_B2_PALETTE.inkLine}>
          + INVITE SQUAD • MABAR!
        </text>
      </g>

      <RoleWoodFloor y={1345} />

      <PureStickmanRoleB2
        x={255}
        y={1345}
        scale={1.85}
        frame={frame}
        role="narrator"
        pose="outro_point_cam"
        mood="happy"
        isTalking={isTalking}
        lookX={0.2}
      />
    </g>
  );
};
