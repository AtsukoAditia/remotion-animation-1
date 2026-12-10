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

export interface RoleSceneProps {
  isTalking: boolean;
}

const pop = (frame: number, fps: number, delaySec: number, damping = 13) => {
  const local = Math.max(0, frame - Math.round(delaySec * fps));
  return spring({ frame: local, fps, config: { damping, stiffness: 170 } });
};

/**
 * Scene 1: s01_hook_sistem_dunia (0.00s -> 20.30s)
 * Defeat screen doodle -> Office cubicles morphing into hand-drawn world globe gears
 * with 5 floating role badges & glowing Roamer highlight at ~10.8s.
 */
export const Scene01HookSistemDunia: React.FC<RoleSceneProps> = ({ isTalking }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  const mapPop = pop(frame, fps, 3.3);
  const roamerGlow = pop(frame, fps, 10.6);
  const gearRot = frame * 0.6;
  const badgesPop = pop(frame, fps, 14.5);

  return (
    <g>
      <RolePaperBackdrop />

      {/* Subtle Land of Dawn 3-Lane Minimap Sketch behind Globe */}
      <g transform="translate(540, 560)" opacity="0.22">
        <rect x="-235" y="-175" width="470" height="350" rx="28" fill="none" stroke={ROLE_B2_PALETTE.inkSoft} strokeWidth="2.5" strokeDasharray="10 8" />
        <path d="M -205 145 L -205 -145 L 205 -145" fill="none" stroke={ROLE_B2_PALETTE.accentCoral} strokeWidth="4" strokeDasharray="8 6" />
        <path d="M -205 145 L 205 -145" fill="none" stroke={ROLE_B2_PALETTE.accentPurple} strokeWidth="4" strokeDasharray="8 6" />
        <path d="M -205 145 L 205 145 L 205 -145" fill="none" stroke={ROLE_B2_PALETTE.accentGold} strokeWidth="4" strokeDasharray="8 6" />
        <circle cx="-185" cy="125" r="14" fill={ROLE_B2_PALETTE.accentSky} />
        <circle cx="185" cy="-125" r="14" fill={ROLE_B2_PALETTE.accentCoral} />
      </g>

      {/* Hand-drawn World Globe with spinning pastel gears */}
      <g transform={`translate(540, 560) scale(${interpolate(mapPop, [0, 1], [0.78, 1])})`} opacity={0.3 + mapPop * 0.7}>
        {/* Rotating hand-drawn gear behind globe */}
        <g transform={`rotate(${gearRot})`} opacity="0.45">
          <circle cx="0" cy="0" r="195" fill="none" stroke={ROLE_B2_PALETTE.accentGold} strokeWidth="14" strokeDasharray="24 22" />
        </g>
        <circle cx="0" cy="0" r="158" fill={ROLE_B2_PALETTE.pastelSky} stroke={ROLE_B2_PALETTE.inkLine} strokeWidth="3.5" filter="url(#b2RoleInk)" />
        {/* Pastel continents */}
        <path d="M -95 -45 Q -40 -95 15 -50 Q 45 -10 -15 25 Q -75 30 -95 -45 Z" fill={ROLE_B2_PALETTE.pastelEmerald} stroke={ROLE_B2_PALETTE.inkLine} strokeWidth="2.4" />
        <path d="M 35 -60 Q 105 -55 115 10 Q 95 65 40 40 Q 25 -10 35 -60 Z" fill={ROLE_B2_PALETTE.pastelGold} stroke={ROLE_B2_PALETTE.inkLine} strokeWidth="2.4" />
        <ellipse cx="0" cy="0" rx="158" ry="52" fill="none" stroke={ROLE_B2_PALETTE.inkSoft} strokeWidth="2" strokeDasharray="8 6" />
        <line x1="0" y1="-158" x2="0" y2="158" stroke={ROLE_B2_PALETTE.inkSoft} strokeWidth="2" strokeDasharray="8 6" />
      </g>

      {/* Cracked Defeat tablet doodle on left (early hook) */}
      <g transform="translate(215, 470) rotate(-8)" opacity={sec < 5.0 ? 1 : 0.45}>
        <rect x="-78" y="-56" width="156" height="112" rx="14" fill={ROLE_B2_PALETTE.pastelCoral} stroke={ROLE_B2_PALETTE.accentCoral} strokeWidth="3" filter="url(#b2RoleInk)" />
        <text x="0" y="6" textAnchor="middle" fontFamily="RoleNoto, sans-serif" fontSize="26" fontWeight="800" fill={ROLE_B2_PALETTE.accentCoral}>
          DEFEAT!
        </text>
      </g>

      {/* Office Cubicle Desk silhouette on right */}
      <g transform="translate(835, 470) rotate(5)" opacity={mapPop}>
        <rect x="-105" y="-56" width="210" height="112" rx="14" fill={ROLE_B2_PALETTE.paperLight} stroke={ROLE_B2_PALETTE.inkLine} strokeWidth="3" filter="url(#b2RoleInk)" />
        <text x="0" y="-10" textAnchor="middle" fontFamily="RoleCaveat, cursive" fontSize="24" fontWeight="700" fill={ROLE_B2_PALETTE.inkLine}>
          KANTOR → DUNIA
        </text>
        <text x="0" y="24" textAnchor="middle" fontFamily="RoleNoto, sans-serif" fontSize="20" fontWeight="700" fill={ROLE_B2_PALETTE.accentSky}>
          BAGI DIVISI
        </text>
      </g>

      {/* 5 Floating Role Badges orbiting cleanly above stickman */}
      {badgesPop > 0.02 && (
        <g opacity={badgesPop}>
          <RoleEmblemBadge x={190} y={760} role="exp" scale={0.92} />
          <RoleEmblemBadge x={355} y={805} role="jungler" scale={0.92} />
          <RoleEmblemBadge x={725} y={805} role="mid" scale={0.92} />
          <RoleEmblemBadge x={890} y={760} role="marksman" scale={0.92} />
        </g>
      )}
      {roamerGlow > 0.02 && (
        <g transform={`translate(540, 790) scale(${interpolate(roamerGlow, [0, 1], [0.6, 1.0])})`} opacity={roamerGlow}>
          <RoleEmblemBadge x={0} y={0} role="roamer" scale={1.0} label="PALING DICARI!" />
        </g>
      )}

      <RoleWoodFloor y={1345} />

      <PureStickmanRoleB2
        x={540}
        y={1345}
        scale={1.68}
        frame={frame}
        role="narrator"
        pose={sec > 9.5 ? 'hold_map_point' : 'stand_idle'}
        mood={sec > 9.5 ? 'smirk' : 'shock'}
        isTalking={isTalking}
        lookX={sec > 10 ? 0.25 : -0.2}
      />
    </g>
  );
};

/**
 * Scene 2: s02_roamer_penyelamat_dunia (20.30s -> 39.18s)
 * Roamer dashes between office HR desks & global diplomat crisis radar with glowing shield,
 * then comic dark-fog "BUTA MAP" panel when Roamer is missing (~36.0s global / 15.7s local).
 */
export const Scene02RoamerPenyelamat: React.FC<RoleSceneProps> = ({ isTalking }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  const isGlobal = sec >= 7.5; // ~27.8s global ("Di level negara dan dunia?")
  const isNoRoamer = sec >= 15.6; // ~35.9s global ("Tanpa roamer, tim auto buta map")
  const shieldPop = pop(frame, fps, 8.8);
  const fogPop = pop(frame, fps, 15.6);

  return (
    <g>
      <RolePaperBackdrop tint={isNoRoamer ? '#EDE8DF' : '#EFF7F1'} />

      <RoleHandHeading
        x={540}
        y={362}
        line1={isNoRoamer ? 'TANPA ROAMER:' : isGlobal ? 'DI SKALA DUNIA:' : 'DI KANTOR:'}
        line2={isNoRoamer ? 'AUTO BUTA MAP!' : isGlobal ? 'DIPLOMAT & KRISIS' : 'HR & SUPPORT TIM'}
        accent={isNoRoamer ? ROLE_B2_PALETTE.accentCoral : ROLE_B2_PALETTE.accentEmerald}
        size={58}
      />

      {/* Center Minimap Radar & Office-to-UN Briefcase visual */}
      <g transform="translate(540, 675)">
        <rect x="-320" y="-175" width="640" height="350" rx="24" fill={isNoRoamer ? '#D7D8DF' : ROLE_B2_PALETTE.paperLight} stroke={ROLE_B2_PALETTE.inkLine} strokeWidth="3.5" filter="url(#b2RoleInk)" />

        {isNoRoamer ? (
          <g opacity={fogPop}>
            {/* Dark Fog of War doodles */}
            <circle cx="-130" cy="-20" r="78" fill="#8C93A6" opacity="0.55" />
            <circle cx="110" cy="25" r="90" fill="#7D8498" opacity="0.6" />
            <text x="0" y="-10" textAnchor="middle" fontFamily="RoleCaveat, cursive" fontSize="54" fontWeight="700" fill={ROLE_B2_PALETTE.accentCoral}>
              MAP GELAP TOTAL!
            </text>
            <text x="0" y="50" textAnchor="middle" fontFamily="RoleNoto, sans-serif" fontSize="28" fontWeight="700" fill={ROLE_B2_PALETTE.inkLine}>
              Tim panik &amp; berantakan
            </text>
          </g>
        ) : (
          <g>
            {/* Glowing Emerald Minimap Radar circles */}
            <circle cx="0" cy="0" r={80 + (frame % 36) * 2.2} fill="none" stroke={ROLE_B2_PALETTE.accentEmerald} strokeWidth="2.5" opacity={1 - (frame % 36) / 36} />
            <circle cx="-170" cy="10" r="68" fill={ROLE_B2_PALETTE.pastelSky} stroke={ROLE_B2_PALETTE.inkLine} strokeWidth="2.6" />
            <text x="-170" y="18" textAnchor="middle" fontFamily="RoleCaveat, cursive" fontSize="28" fontWeight="700" fill={ROLE_B2_PALETTE.inkLine}>
              HR Divisi
            </text>
            <circle cx="170" cy="10" r="68" fill={ROLE_B2_PALETTE.pastelGold} stroke={ROLE_B2_PALETTE.inkLine} strokeWidth="2.6" />
            <text x="170" y="18" textAnchor="middle" fontFamily="RoleCaveat, cursive" fontSize="28" fontWeight="700" fill={ROLE_B2_PALETTE.inkLine}>
              Diplomat
            </text>
            {shieldPop > 0.02 && (
              <g transform={`scale(${interpolate(shieldPop, [0, 1], [0.7, 1.1])})`}>
                <RoleEmblemBadge x={0} y={0} role="roamer" scale={1.2} />
              </g>
            )}
          </g>
        )}
      </g>

      {/* MLBB Mini-Map Radar + Ping Ripples (Scene 2) */}
      <g transform="translate(185, 1080)" opacity={isNoRoamer ? 0.35 : 0.95}>
        <rect x="-85" y="-85" width="170" height="170" rx="20" fill={ROLE_B2_PALETTE.paperLight} stroke={ROLE_B2_PALETTE.inkLine} strokeWidth="3" filter="url(#b2RoleInk)" />
        <path d="M -60 60 L -60 -60 L 60 -60 M -60 60 L 60 -60 M -60 60 L 60 60 L 60 -60" fill="none" stroke={ROLE_B2_PALETTE.inkSoft} strokeWidth="2.2" strokeDasharray="5 4" />
        <circle cx={Math.sin(sec * 1.8) * 32} cy={Math.cos(sec * 1.5) * 32} r={10 + (frame % 24) * 1.1} fill="none" stroke={ROLE_B2_PALETTE.accentEmerald} strokeWidth="2.5" opacity={1 - (frame % 24) / 24} />
        <circle cx={Math.sin(sec * 1.8) * 32} cy={Math.cos(sec * 1.5) * 32} r="9" fill={ROLE_B2_PALETTE.accentEmerald} stroke={ROLE_B2_PALETTE.inkLine} strokeWidth="2" />
        <text x="0" y="110" textAnchor="middle" fontFamily="RoleNoto, sans-serif" fontSize="18" fontWeight="800" fill={ROLE_B2_PALETTE.accentEmerald}>
          {isNoRoamer ? 'NO VISION!' : 'VISION +100%'}
        </text>
      </g>

      {/* Floating ASSIST +1 chip */}
      {!isNoRoamer && (
        <g transform={`translate(885, ${1020 + Math.sin(sec * 3) * 8})`}>
          <rect x="-72" y="-26" width="144" height="52" rx="14" fill={ROLE_B2_PALETTE.pastelEmerald} stroke={ROLE_B2_PALETTE.accentEmerald} strokeWidth="2.5" filter="url(#b2RoleInk)" />
          <text x="0" y="8" textAnchor="middle" fontFamily="RoleCaveat, cursive" fontSize="28" fontWeight="700" fill={ROLE_B2_PALETTE.inkLine}>
            ASSIST +1 ★
          </text>
        </g>
      )}

      <RoleWoodFloor y={1345} />

      <PureStickmanRoleB2
        x={isNoRoamer ? 540 : interpolate(Math.sin(sec * 1.4), [-1, 1], [380, 680])}
        y={1345}
        scale={1.85}
        frame={frame}
        role="roamer"
        pose={isNoRoamer ? 'stand_idle' : 'roam_raise_shield'}
        mood={isNoRoamer ? 'shock' : 'confident'}
        isTalking={isTalking}
        lookX={isNoRoamer ? 0 : 0.4}
      />
    </g>
  );
};

/**
 * Scene 3: s03_jungler_eksekutor_objektif (39.18s -> 54.72s)
 * Jungler PM holding countdown stopwatch (00:01) and slamming golden Retribution lightning stamp
 * on global objective before rival hand grabs it!
 */
export const Scene03JunglerEksekutor: React.FC<RoleSceneProps> = ({ isTalking }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  const stampSlam = sec >= 12.8; // ~51.98s ("arah kemenangan")
  const stampProg = pop(frame, fps, 12.8, 10);
  const rivalReach = interpolate(sec, [4.5, 9.0], [980, 740], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const shake = stampSlam ? Math.max(0, 1 - (sec - 12.8) / 0.3) * Math.sin(frame * 2.4) * 7 : 0;

  return (
    <g transform={`translate(${shake}, 0)`}>
      <RolePaperBackdrop tint="#FBF5E4" />

      <RoleHandHeading
        x={540}
        y={362}
        line1="JUNGLER = PROJECT MANAGER"
        line2={stampSlam ? 'TARGET SECURED!' : 'DEADLINE & OBJEKTIF'}
        accent={ROLE_B2_PALETTE.accentGold}
        size={56}
      />

      {/* Giant Countdown Stopwatch on Left */}
      <g transform="translate(270, 675)">
        <rect x="-18" y="-128" width="36" height="24" rx="4" fill={ROLE_B2_PALETTE.accentGold} stroke={ROLE_B2_PALETTE.inkLine} strokeWidth="3" />
        <circle cx="0" cy="0" r="102" fill={ROLE_B2_PALETTE.paperLight} stroke={ROLE_B2_PALETTE.inkLine} strokeWidth="3.5" filter="url(#b2RoleInk)" />
        <text x="0" y="14" textAnchor="middle" fontFamily="RoleNoto, sans-serif" fontSize="38" fontWeight="800" fill={stampSlam ? ROLE_B2_PALETTE.accentEmerald : ROLE_B2_PALETTE.accentCoral}>
          {stampSlam ? '00:00' : '00:01'}
        </text>
        <text x="0" y="54" textAnchor="middle" fontFamily="RoleCaveat, cursive" fontSize="26" fontWeight="700" fill={ROLE_B2_PALETTE.inkSoft}>
          RETRIBUTION!
        </text>
      </g>

      {/* Project Objective Target Board on Right */}
      <g transform="translate(690, 690)">
        <rect x="-185" y="-140" width="370" height="280" rx="20" fill={ROLE_B2_PALETTE.paperLight} stroke={ROLE_B2_PALETTE.inkLine} strokeWidth="3.5" filter="url(#b2RoleInk)" />
        <text x="0" y="-82" textAnchor="middle" fontFamily="RoleCaveat, cursive" fontSize="36" fontWeight="700" fill={ROLE_B2_PALETTE.inkLine}>
          OBJEKTIF BESAR
        </text>
        <line x1="-130" y1="-48" x2="130" y2="-48" stroke={ROLE_B2_PALETTE.inkFaint} strokeWidth="3" />
        <text x="0" y="0" textAnchor="middle" fontFamily="RoleNoto, sans-serif" fontSize="24" fontWeight="700" fill={ROLE_B2_PALETTE.inkSoft}>
          Deadline Q4 / Global Deal
        </text>

        {stampSlam && (
          <g transform={`translate(0, 68) rotate(-8) scale(${interpolate(stampProg, [0, 1], [1.4, 1.0])})`} opacity={stampProg}>
            <rect x="-142" y="-36" width="284" height="72" rx="12" fill={ROLE_B2_PALETTE.pastelGold} stroke={ROLE_B2_PALETTE.accentGold} strokeWidth="4.5" />
            <text x="0" y="10" textAnchor="middle" fontFamily="RoleNoto, sans-serif" fontSize="30" fontWeight="800" fill={ROLE_B2_PALETTE.inkLine}>
              SECURED! ⚡
            </text>
          </g>
        )}
      </g>

      {/* Rival hand blocked before grabbing */}
      {!stampSlam && (
        <g transform={`translate(${rivalReach}, 700)`} opacity="0.65">
          <path d="M 140 0 L 20 0 M 36 -16 L 16 0 L 36 16" stroke={ROLE_B2_PALETTE.accentCoral} strokeWidth="5" strokeLinecap="round" fill="none" />
        </g>
      )}

      {/* MLBB Lord / Turtle Pit HP Bar & Buff Orbs */}
      <g transform="translate(860, 1045)">
        <rect x="-110" y="-42" width="220" height="84" rx="14" fill={ROLE_B2_PALETTE.paperLight} stroke={ROLE_B2_PALETTE.inkLine} strokeWidth="2.8" filter="url(#b2RoleInk)" />
        <text x="0" y="-12" textAnchor="middle" fontFamily="RoleNoto, sans-serif" fontSize="18" fontWeight="800" fill={ROLE_B2_PALETTE.inkLine}>
          {stampSlam ? 'LORD SLAIN! ⚡' : 'LORD HP'}
        </text>
        <rect x="-86" y="4" width="172" height="18" rx="9" fill="#E6DFCE" stroke={ROLE_B2_PALETTE.inkLine} strokeWidth="2" />
        <rect x="-84" y="6" width={stampSlam ? 0 : Math.max(18, 168 * (1 - Math.min(1, sec / 13)))} height="14" rx="7" fill={ROLE_B2_PALETTE.accentCoral} />
      </g>
      <g transform={`translate(175, ${1040 + Math.sin(sec * 2.5) * 8})`}>
        <circle cx="0" cy="0" r="28" fill={ROLE_B2_PALETTE.pastelPurple} stroke={ROLE_B2_PALETTE.accentPurple} strokeWidth="2.5" />
        <text x="0" y="6" textAnchor="middle" fontFamily="RoleNoto, sans-serif" fontSize="15" fontWeight="800" fill={ROLE_B2_PALETTE.accentPurple}>
          BUFF
        </text>
      </g>

      <RoleWoodFloor y={1345} />

      <PureStickmanRoleB2
        x={480}
        y={1345}
        scale={1.85}
        frame={frame}
        role="jungler"
        pose="jungler_slam_stamp"
        mood="focused"
        isTalking={isTalking}
        lookX={0.4}
      />
    </g>
  );
};

/**
 * Scene 4: s04_marksman_late_game_stage (54.72s -> 71.25s)
 * Calm early-game research desk protected by Roamer silhouette -> morphs into
 * dramatic golden late-game spotlight stage on the world platform!
 */
export const Scene04MarksmanSpotlight: React.FC<RoleSceneProps> = ({ isTalking }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  const lateGame = sec >= 10.2; // ~64.92s ("Tapi begitu masuk fase akhir...")
  const spotProg = pop(frame, fps, 10.2);

  return (
    <g>
      <RolePaperBackdrop tint={lateGame ? '#FDF5E1' : '#EEF2F8'} />

      <RoleHandHeading
        x={540}
        y={362}
        line1={lateGame ? 'FASE AKHIR (LATE GAME):' : 'FASE AWAL (EARLY):'}
        line2={lateGame ? 'PENENTU PANGGUNG DUNIA!' : 'RISET & BUTUH KAWALAN'}
        accent={lateGame ? ROLE_B2_PALETTE.accentCoral : ROLE_B2_PALETTE.accentSky}
        size={56}
      />

      {/* Golden Stage Spotlight Cone when Late Game hits */}
      {lateGame && (
        <polygon
          points="540,390 220,1345 860,1345"
          fill={ROLE_B2_PALETTE.accentGold}
          opacity={0.18 * spotProg}
        />
      )}

      {/* Early Research Blueprint Card vs Late Crosshair Trophy Card */}
      <g transform="translate(540, 675)">
        <rect
          x="-320"
          y="-165"
          width="640"
          height="330"
          rx="22"
          fill={lateGame ? ROLE_B2_PALETTE.pastelGold : ROLE_B2_PALETTE.paperLight}
          stroke={ROLE_B2_PALETTE.inkLine}
          strokeWidth="3.5"
          filter="url(#b2RoleInk)"
        />
        {!lateGame ? (
          <g>
            <text x="0" y="-85" textAnchor="middle" fontFamily="RoleCaveat, cursive" fontSize="42" fontWeight="700" fill={ROLE_B2_PALETTE.accentSky}>
              TIM RISET &amp; NEGOSIASI
            </text>
            {/* Scaling power progress bar */}
            <rect x="-220" y="-18" width="440" height="44" rx="14" fill={ROLE_B2_PALETTE.paperWarm} stroke={ROLE_B2_PALETTE.inkLine} strokeWidth="2.8" />
            <rect
              x="-214"
              y="-12"
              width={interpolate(sec, [0, 10], [60, 320], { extrapolateRight: 'clamp' })}
              height="32"
              rx="10"
              fill={ROLE_B2_PALETTE.accentSky}
            />
            <text x="0" y="78" textAnchor="middle" fontFamily="RoleNoto, sans-serif" fontSize="26" fontWeight="700" fill={ROLE_B2_PALETTE.inkSoft}>
              Pelan-pelan nyusun kekuatan...
            </text>
          </g>
        ) : (
          <g transform={`scale(${interpolate(spotProg, [0, 1], [0.78, 1])})`} opacity={spotProg}>
            <RoleEmblemBadge x={-198} y={0} role="marksman" scale={1.15} />
            <text x="72" y="-22" textAnchor="middle" fontFamily="RoleCaveat, cursive" fontSize="44" fontWeight="700" fill={ROLE_B2_PALETTE.accentCoral}>
              LATE GAME MVP!
            </text>
            <text x="72" y="34" textAnchor="middle" fontFamily="RoleNoto, sans-serif" fontSize="25" fontWeight="800" fill={ROLE_B2_PALETTE.inkLine}>
              DAMAGE PENENTU DUNIA ★
            </text>
          </g>
        )}
      </g>

      {/* MLBB 6-Slot Item Build Bar (Early 2/6 -> Late 6/6 Full Item!) */}
      <g transform="translate(540, 915)">
        <rect x="-240" y="-32" width="480" height="64" rx="14" fill={ROLE_B2_PALETTE.paperLight} stroke={ROLE_B2_PALETTE.inkLine} strokeWidth="2.5" filter="url(#b2RoleInk)" />
        {[0, 1, 2, 3, 4, 5].map((slot) => {
          const filled = lateGame ? true : slot < Math.min(3, 1 + Math.floor(sec / 4));
          const sx = -195 + slot * 78;
          return (
            <g key={slot} transform={`translate(${sx}, 0)`}>
              <circle cx="0" cy="0" r="20" fill={filled ? ROLE_B2_PALETTE.pastelGold : '#ECE6D6'} stroke={filled ? ROLE_B2_PALETTE.accentGold : ROLE_B2_PALETTE.inkSoft} strokeWidth="2.4" />
              {filled && (
                <text x="0" y="5" textAnchor="middle" fontFamily="RoleNoto, sans-serif" fontSize="14" fontWeight="800" fill={ROLE_B2_PALETTE.inkLine}>
                  ★
                </text>
              )}
            </g>
          );
        })}
      </g>
      {lateGame && (
        <g transform={`translate(855, ${1070 + Math.sin(sec * 4) * 7}) rotate(6)`}>
          <rect x="-78" y="-26" width="156" height="52" rx="14" fill={ROLE_B2_PALETTE.pastelCoral} stroke={ROLE_B2_PALETTE.accentCoral} strokeWidth="2.5" filter="url(#b2RoleInk)" />
          <text x="0" y="8" textAnchor="middle" fontFamily="RoleCaveat, cursive" fontSize="28" fontWeight="700" fill={ROLE_B2_PALETTE.accentCoral}>
            SAVAGE! 🔥
          </text>
        </g>
      )}

      <RoleWoodFloor y={1345} />

      {/* Protecting Roamer faint silhouette in early phase */}
      {!lateGame && (
        <g opacity="0.38">
          <PureStickmanRoleB2
            x={260}
            y={1345}
            scale={1.5}
            frame={frame}
            role="roamer"
            pose="roam_raise_shield"
            mood="confident"
          />
        </g>
      )}

      <PureStickmanRoleB2
        x={lateGame ? 540 : 620}
        y={1345}
        scale={1.85}
        frame={frame}
        role="marksman"
        pose={lateGame ? 'mm_aim_spotlight' : 'mm_take_notes'}
        mood={lateGame ? 'smirk' : 'calm'}
        isTalking={isTalking}
        lookX={lateGame ? 0 : -0.3}
      />
    </g>
  );
};
