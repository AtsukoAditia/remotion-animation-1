import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { B2_PALETTE } from './b2Palette';
import {
  B2CoffeeMug,
  B2HandArrow,
  B2HandHeading,
  B2PaperBackdrop,
  B2RankBadge,
  B2WoodFloor,
} from './B2PaperWorld';
import { PureStickmanB2 } from './PureStickmanB2';

const popIn = (frame: number, fps: number, delaySec: number, damping = 13) => {
  const local = Math.max(0, frame - Math.round(delaySec * fps));
  return spring({ frame: local, fps, config: { damping, stiffness: 170 } });
};

/**
 * Scene 6 (57.75s - 69.55s | 354f): Budaya Kantor & Jasa Joki
 * Cozy office pantry with pastel mint espresso bar, 3 pure stickmen huddled intensely
 * around round cafe table playing MLBB ("MABAR MAKAN SIANG"), then cheeky "JASA JOKI" flyer!
 */
export const Scene06BudayaKantorJoki: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  const lunchClockPop = popIn(frame, fps, 1.6); // ~59.35s ("budaya nongkrong")
  const mabarBubble = popIn(frame, fps, 5.6); // ~63.35s global ("mabar satu tim")
  const jokiBoard = popIn(frame, fps, 8.3);   // ~66.05s global ("jasa joki rank")

  return (
    <g>
      <B2PaperBackdrop tint="#EFE9DC" />

      <B2HandHeading x={515} y={230} line1="JAM MAKAN SIANG" line2="MABAR KANTOR" accentColor={B2_PALETTE.sageDark} size={60} />

      {/* Pastel mint espresso & pantry counter in background left */}
      <g transform="translate(115, 520)">
        <rect x="0" y="130" width="240" height="220" rx="8" fill={B2_PALETTE.woodTable} stroke={B2_PALETTE.inkDark} strokeWidth="3" filter="url(#b2HandInk)" />
        {/* Espresso machine */}
        <rect x="35" y="10" width="125" height="120" rx="12" fill={B2_PALETTE.sagePale} stroke={B2_PALETTE.inkDark} strokeWidth="3" filter="url(#b2HandInk)" />
        <rect x="52" y="28" width="90" height="28" rx="6" fill={B2_PALETTE.sageMid} stroke={B2_PALETTE.inkDark} strokeWidth="2.2" />
        <rect x="82" y="96" width="30" height="24" rx="4" fill={B2_PALETTE.paperLight} stroke={B2_PALETTE.inkDark} strokeWidth="2" />
      </g>

      {/* Pantry Corkboard on Right featuring JASA JOKI flyer */}
      <g transform="translate(735, 595)">
        <rect x="-185" y="-145" width="370" height="290" rx="12" fill="#D5BC94" stroke={B2_PALETTE.woodDark} strokeWidth="6" filter="url(#b2HandInk)" />
        {/* Normal sticky note */}
        <rect x="-165" y="-115" width="118" height="86" rx="4" fill={B2_PALETTE.butterPale} stroke={B2_PALETTE.inkDark} strokeWidth="2" />
        <text x="-106" y="-76" textAnchor="middle" fontFamily="B2Caveat, Caveat, cursive" fontSize="22" fontWeight="700" fill={B2_PALETTE.inkDark}>
          MENU KANTIN
        </text>
        <text x="-106" y="-46" textAnchor="middle" fontFamily="B2Caveat, Caveat, cursive" fontSize="20" fill={B2_PALETTE.inkMedium}>
          Kopi Susu 15k
        </text>

        {/* JASA JOKI NAIK GAJI Flyer popping in */}
        {jokiBoard > 0.02 && (
          <g
            transform={`translate(62, 18) rotate(-4) scale(${interpolate(jokiBoard, [0, 1], [0.7, 1])})`}
            opacity={jokiBoard}
          >
            <rect x="-105" y="-102" width="210" height="204" rx="8" fill={B2_PALETTE.peachPale} stroke={B2_PALETTE.terracotta} strokeWidth="3" filter="url(#b2HandInk)" />
            <circle cx="0" cy="-86" r="7" fill={B2_PALETTE.crimsonMuted} stroke={B2_PALETTE.inkDark} strokeWidth="2" />
            <text x="0" y="-46" textAnchor="middle" fontFamily="B2Caveat, Caveat, cursive" fontSize="34" fontWeight="700" fill={B2_PALETTE.crimsonMuted}>
              JASA JOKI
            </text>
            <text x="0" y="-8" textAnchor="middle" fontFamily="B2Caveat, Caveat, cursive" fontSize="30" fontWeight="700" fill={B2_PALETTE.inkDark}>
              AUTO NAIK GAJI!
            </text>
            <line x1="-68" y1="22" x2="68" y2="22" stroke={B2_PALETTE.inkMedium} strokeWidth="2" />
            <text x="0" y="54" textAnchor="middle" fontFamily="B2NotoSans, sans-serif" fontSize="20" fontWeight="600" fill={B2_PALETTE.inkMedium}>
              (Ijazah Palsu v2)
            </text>
          </g>
        )}
      </g>

      <B2WoodFloor y={1315} />

      {/* Three pure stickman coworkers huddled over round cafe table */}
      <PureStickmanB2
        x={235}
        y={1315}
        scale={1.65}
        frame={frame}
        pose="lean_mabar"
        mood={sec > 5.5 ? 'shocked' : 'curious'}
        lookX={0.7}
        sweat={sec > 5.5}
        withPhoneInHand
        phoneScreenMode="mabar"
      />
      <PureStickmanB2
        x={515}
        y={1315}
        scale={1.62}
        frame={frame + 11}
        pose="lean_mabar"
        mood="worried"
        lookX={0}
        withPhoneInHand
        phoneScreenMode="mabar"
      />
      <PureStickmanB2
        x={795}
        y={1315}
        scale={1.65}
        flipX
        frame={frame + 23}
        pose="lean_mabar"
        mood={sec > 5.5 ? 'curious' : 'neutral'}
        lookX={-0.7}
        withPhoneInHand
        phoneScreenMode="mabar"
      />

      {/* Round Cafe Pantry Table */}
      <g transform="translate(515, 1140)">
        <ellipse cx="0" cy="0" rx="225" ry="26" fill={B2_PALETTE.woodTable} stroke={B2_PALETTE.inkDark} strokeWidth="3.2" filter="url(#b2HandInk)" />
        <rect x="-14" y="24" width="28" height="150" fill={B2_PALETTE.woodMid} stroke={B2_PALETTE.inkDark} strokeWidth="3" />
        <ellipse cx="0" cy="174" rx="95" ry="12" fill={B2_PALETTE.woodDark} stroke={B2_PALETTE.inkDark} strokeWidth="2.8" />
      </g>
      <B2CoffeeMug x={450} y={1135} scale={0.7} frame={frame} />
      <B2CoffeeMug x={580} y={1135} scale={0.7} frame={frame + 12} />

      {/* Clock pill popping when lunch break begins */}
      {lunchClockPop > 0.02 && sec < 5.5 && (
        <g transform={`translate(235, 420) scale(${interpolate(lunchClockPop, [0, 1], [0.75, 1])})`} opacity={lunchClockPop}>
          <rect x="-112" y="-34" width="224" height="68" rx="16" fill={B2_PALETTE.butterPale} stroke={B2_PALETTE.inkDark} strokeWidth="2.6" filter="url(#b2HandInk)" />
          <text x="0" y="9" textAnchor="middle" fontFamily="B2Caveat, Caveat, cursive" fontSize="30" fontWeight="700" fill={B2_PALETTE.inkDark}>
            12:00 · ISTIRAHAT
          </text>
        </g>
      )}

      {/* Speech Bubble popping during Mabar beat */}
      {mabarBubble > 0.02 && (
        <g transform={`translate(340, 892) scale(${interpolate(mabarBubble, [0, 1], [0.75, 1])})`} opacity={mabarBubble}>
          <rect x="-200" y="-42" width="400" height="80" rx="20" fill={B2_PALETTE.paperCard} stroke={B2_PALETTE.inkDark} strokeWidth="2.8" filter="url(#b2HandInk)" />
          <text x="0" y="8" textAnchor="middle" fontFamily="B2Caveat, Caveat, cursive" fontSize="30" fontWeight="700" fill={B2_PALETTE.crimsonMuted}>
            JAGA BINTANG! JANGAN AFK!
          </text>
        </g>
      )}
    </g>
  );
};

/**
 * Scene 7 (69.55s - 81.10s | 346f): Mimpi Buruk Reset Season
 * Bedroom morning wall (cool muted slate-blue), alarm clock ringing at 73.75s,
 * wall calendar flipping to "SEASON BARU", stickman bolts upright as Manajer Mythic drops to Epic II!
 */
export const Scene07ResetSeason: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  const dreadPop = popIn(frame, fps, 2.0);  // ~71.55s ("bikin semua pekerja panik")
  const alarmFired = sec >= 4.2; // 69.55 + 4.2 = 73.75s ("reset season")
  const manajerPop = popIn(frame, fps, 6.2); // ~75.75s ("nikmatin gaji manajer")
  const dropProg = popIn(frame, fps, 8.8); // ~78.35s ("pangkat langsung turun balik ke Epic")
  const alarmShake = alarmFired && sec < 5.6 ? Math.sin(frame * 2.1) * 5 : 0;
  const arrowDown = interpolate(sec, [9.2, 10.3], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <g>
      <B2PaperBackdrop tint="#DCE2E8" />

      <B2HandHeading
        x={515}
        y={230}
        line1="TIAP 3 BULAN SEKALI:"
        line2={alarmFired ? 'RESET SEASON!!' : 'MALAM SEBELUMNYA...'}
        accentColor={alarmFired ? B2_PALETTE.crimsonMuted : B2_PALETTE.slateDark}
        size={60}
      />

      {/* Wall Calendar */}
      <g transform="translate(220, 505)">
        <rect x="-85" y="-95" width="170" height="190" rx="10" fill={B2_PALETTE.paperCard} stroke={B2_PALETTE.inkDark} strokeWidth="3" filter="url(#b2HandInk)" />
        <rect x="-85" y="-95" width="170" height="44" rx="10" fill={alarmFired ? B2_PALETTE.crimsonMuted : B2_PALETTE.slateMid} stroke={B2_PALETTE.inkDark} strokeWidth="3" />
        <text x="0" y="-65" textAnchor="middle" fontFamily="B2NotoSans, sans-serif" fontSize="22" fontWeight="700" fill={B2_PALETTE.paperLight}>
          {alarmFired ? 'SEASON BARU' : 'BULAN KE-3'}
        </text>
        <text x="0" y="28" textAnchor="middle" fontFamily="B2Caveat, Caveat, cursive" fontSize="68" fontWeight="700" fill={alarmFired ? B2_PALETTE.crimsonMuted : B2_PALETTE.inkDark}>
          {alarmFired ? '01' : '90'}
        </text>
        <text x="0" y="68" textAnchor="middle" fontFamily="B2Caveat, Caveat, cursive" fontSize="26" fill={B2_PALETTE.inkMedium}>
          {alarmFired ? 'RESET!' : 'Hari Kerja'}
        </text>
      </g>

      {/* Pre-alarm dread cloud while sleeping */}
      {!alarmFired && dreadPop > 0.02 && (
        <g transform={`translate(620, 560) scale(${interpolate(dreadPop, [0, 1], [0.8, 1])})`} opacity={dreadPop}>
          <rect x="-155" y="-48" width="310" height="96" rx="22" fill={B2_PALETTE.paperCard} stroke={B2_PALETTE.inkDark} strokeWidth="2.8" filter="url(#b2HandInk)" />
          <text x="0" y="9" textAnchor="middle" fontFamily="B2Caveat, Caveat, cursive" fontSize="34" fontWeight="700" fill={B2_PALETTE.crimsonMuted}>
            BESOK RESET SEASON?!
          </text>
        </g>
      )}

      {/* Happy Manajer badge briefly before drop */}
      {alarmFired && dropProg <= 0.02 && manajerPop > 0.02 && (
        <g transform={`translate(650, 560) scale(${interpolate(manajerPop, [0, 1], [0.8, 1])})`} opacity={manajerPop}>
          <rect x="-185" y="-70" width="370" height="140" rx="18" fill={B2_PALETTE.sagePale} stroke={B2_PALETTE.inkDark} strokeWidth="3" filter="url(#b2HandInk)" />
          <B2RankBadge x={-105} y={0} tier="mythic" scale={1.1} />
          <text x="54" y="-4" textAnchor="middle" fontFamily="B2Caveat, Caveat, cursive" fontSize="34" fontWeight="700" fill={B2_PALETTE.sageDark}>
            KEMARIN: MANAJER
          </text>
          <text x="54" y="34" textAnchor="middle" fontFamily="B2NotoSans, sans-serif" fontSize="24" fontWeight="700" fill={B2_PALETTE.inkDark}>
            (Mythic 25 ★)
          </text>
        </g>
      )}

      {/* Rank Demotion Card above bed */}
      {dropProg > 0.02 && (
        <g transform={`translate(650, 560) scale(${interpolate(dropProg, [0, 1], [0.8, 1])})`} opacity={dropProg}>
          <rect x="-215" y="-145" width="430" height="290" rx="18" fill={B2_PALETTE.paperCard} stroke={B2_PALETTE.inkDark} strokeWidth="3.2" filter="url(#b2HandInk)" />
          <g opacity="0.45">
            <B2RankBadge x={-125} y={-72} tier="mythic" scale={0.95} />
            <text x="48" y="-76" textAnchor="middle" fontFamily="B2Caveat, Caveat, cursive" fontSize="32" fontWeight="700" fill={B2_PALETTE.inkMedium}>
              Manajer (Mythic)
            </text>
            <line x1="-55" y1="-82" x2="155" y2="-82" stroke={B2_PALETTE.crimsonMuted} strokeWidth="3" />
          </g>
          <B2HandArrow d="M 48 -38 L 48 22" tipX={48} tipY={22} tipAngleDeg={90} color={B2_PALETTE.crimsonMuted} progress={arrowDown} />
          <g transform={`translate(0, ${interpolate(arrowDown, [0, 1], [-14, 0])})`}>
            <B2RankBadge x={-125} y={66} tier="epic" scale={1.15} />
            <text x="52" y="58" textAnchor="middle" fontFamily="B2NotoSans, sans-serif" fontSize="32" fontWeight="700" fill={B2_PALETTE.crimsonMuted}>
              EPIC II !!
            </text>
            <text x="52" y="96" textAnchor="middle" fontFamily="B2Caveat, Caveat, cursive" fontSize="28" fill={B2_PALETTE.inkMedium}>
              Gaji ikut turun...
            </text>
          </g>
        </g>
      )}

      <B2WoodFloor y={1315} />

      {/* Wooden Bed & Blanket */}
      <g transform="translate(465, 1145)">
        {/* Headboard */}
        <rect x="-285" y="-150" width="24" height="320" rx="5" fill={B2_PALETTE.woodMid} stroke={B2_PALETTE.inkDark} strokeWidth="3.2" filter="url(#b2HandInk)" />
        {/* Footboard */}
        <rect x="260" y="-40" width="22" height="210" rx="5" fill={B2_PALETTE.woodMid} stroke={B2_PALETTE.inkDark} strokeWidth="3.2" filter="url(#b2HandInk)" />
        {/* Mattress */}
        <rect x="-261" y="-10" width="521" height="72" rx="6" fill={B2_PALETTE.paperLight} stroke={B2_PALETTE.inkDark} strokeWidth="3" />
        {/* Pillow */}
        <ellipse cx="-185" cy="-24" rx="64" ry="22" fill={B2_PALETTE.ivoryLabel} stroke={B2_PALETTE.inkDark} strokeWidth="2.8" />
        {/* Bed frame */}
        <rect x="-265" y="62" width="530" height="32" rx="4" fill={B2_PALETTE.woodDark} stroke={B2_PALETTE.inkDark} strokeWidth="3" />
      </g>

      {/* Pure Stickman in bed (sleeping then jolting awake) */}
      {!alarmFired ? (
        <g transform="translate(275, 1105)">
          <circle cx="0" cy="-24" r="46" fill={B2_PALETTE.paperLight} stroke={B2_PALETTE.inkDark} strokeWidth="4" filter="url(#b2HandInk)" />
          <path d="M -18 -26 Q -11 -22 -4 -26 M 8 -26 Q 15 -22 22 -26" fill="none" stroke={B2_PALETTE.inkDark} strokeWidth="2.8" strokeLinecap="round" />
          <line x1="-4" y1="-8" x2="6" y2="-8" stroke={B2_PALETTE.inkDark} strokeWidth="2.8" strokeLinecap="round" />
          <text x="58" y={-68 - (frame % 36)} fontFamily="B2Caveat, Caveat, cursive" fontSize="34" fontWeight="700" fill={B2_PALETTE.slateDark} opacity="0.8">
            Zzz...
          </text>
        </g>
      ) : (
        <PureStickmanB2
          x={325}
          y={1162}
          scale={1.5}
          frame={frame}
          pose="sit_bed_wake"
          mood={dropProg > 0.3 ? 'shocked' : 'worried'}
          sweat={dropProg > 0.3}
          showShadow={false}
          withPhoneInHand
          phoneScreenMode="epic_drop"
        />
      )}

      {/* Sage Blanket draped cleanly over lower body */}
      <path
        d="M 355 1118 Q 540 1098 725 1126 L 725 1212 L 348 1212 Z"
        fill={B2_PALETTE.sageMid}
        stroke={B2_PALETTE.inkDark}
        strokeWidth="3.2"
        filter="url(#b2HandInk)"
      />

      {/* Bedside Nightstand + Twin-Bell Alarm Clock */}
      <g transform="translate(865, 1145)">
        <rect x="-65" y="10" width="130" height="160" rx="6" fill={B2_PALETTE.woodTable} stroke={B2_PALETTE.inkDark} strokeWidth="3" filter="url(#b2HandInk)" />
        <g transform={`translate(${alarmShake}, -32)`}>
          <circle cx="-24" cy="-32" r="14" fill={B2_PALETTE.terracotta} stroke={B2_PALETTE.inkDark} strokeWidth="2.5" />
          <circle cx="24" cy="-32" r="14" fill={B2_PALETTE.terracotta} stroke={B2_PALETTE.inkDark} strokeWidth="2.5" />
          <circle cx="0" cy="0" r="34" fill={B2_PALETTE.paperLight} stroke={B2_PALETTE.inkDark} strokeWidth="3.2" />
          <line x1="0" y1="0" x2="0" y2="-18" stroke={B2_PALETTE.inkDark} strokeWidth="2.8" strokeLinecap="round" />
          <line x1="0" y1="0" x2="15" y2="6" stroke={B2_PALETTE.crimsonMuted} strokeWidth="2.8" strokeLinecap="round" />
          {alarmFired && sec < 6.4 && (
            <g stroke={B2_PALETTE.crimsonMuted} strokeWidth="2.6" fill="none" strokeLinecap="round">
              <path d="M -46 -26 Q -58 -8 -46 10" />
              <path d="M 46 -26 Q 58 -8 46 10" />
            </g>
          )}
        </g>
      </g>
    </g>
  );
};

/**
 * Scene 8 (81.10s - 91.55s | 314f): Realita Lucu — Jago Fanny vs Rebahan Cuan
 * Clean warm-paper split comparison diagram (B2 contrast card layout).
 */
export const Scene08PlotTwistRealita: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  const topCard = popIn(frame, fps, 1.5);  // ~82.6s ("kantor penuh orang jago main Fanny")
  const confusedPop = popIn(frame, fps, 3.6); // ~84.7s ("bingung bikin laporan keuangan")
  const botCard = popIn(frame, fps, 5.8);  // ~86.9s ("anak magang rajin kalah gaji sama rebahan")
  const paperSpin = Math.sin(frame * 0.25) * 10;

  return (
    <g>
      <B2PaperBackdrop tint="#F3EDE1" />

      <B2HandHeading x={515} y={225} line1="REALITA KANTOR" line2="JAMAN RANK ML" accentColor={B2_PALETTE.terracotta} size={58} />

      {/* Top Comparison Card: Jago Fanny tapi Bingung Laporan Keuangan */}
      <g transform={`translate(515, 575) scale(${interpolate(topCard, [0, 1], [0.85, 1])})`} opacity={topCard}>
        <rect x="-405" y="-215" width="810" height="430" rx="22" fill={B2_PALETTE.peachPale} stroke={B2_PALETTE.inkDark} strokeWidth="3.2" filter="url(#b2HandInk)" />
        <text x="0" y="-155" textAnchor="middle" fontFamily="B2Caveat, Caveat, cursive" fontSize="38" fontWeight="700" fill={B2_PALETTE.terracotta}>
          PRO PLAYER FANNY ≠ AKUNTAN
        </text>

        {/* Tangled steel cable arcs */}
        <path d="M -290 -70 Q -150 40 -30 -35 Q 110 -120 260 20" fill="none" stroke={B2_PALETTE.slateDark} strokeWidth="3.5" strokeDasharray="8 6" />
        <path d="M -250 110 Q -40 -60 150 65" fill="none" stroke={B2_PALETTE.inkSoft} strokeWidth="3" />

        {/* Flying Excel / Finance sheets */}
        <g transform={`translate(-225, -20) rotate(${-14 + paperSpin})`}>
          <rect x="-60" y="-42" width="120" height="84" rx="6" fill={B2_PALETTE.paperCard} stroke={B2_PALETTE.inkDark} strokeWidth="2.4" />
          <text x="0" y="6" textAnchor="middle" fontFamily="B2NotoSans, sans-serif" fontSize="18" fontWeight="700" fill={B2_PALETTE.crimsonMuted}>
            NERACA ??
          </text>
        </g>
        <g transform={`translate(225, -35) rotate(${14 - paperSpin})`}>
          <rect x="-64" y="-42" width="128" height="84" rx="6" fill={B2_PALETTE.paperCard} stroke={B2_PALETTE.inkDark} strokeWidth="2.4" />
          <text x="0" y="6" textAnchor="middle" fontFamily="B2NotoSans, sans-serif" fontSize="18" fontWeight="700" fill={B2_PALETTE.crimsonMuted}>
            EXCEL ERROR
          </text>
        </g>

        <PureStickmanB2
          x={0}
          y={182}
          scale={1.25}
          frame={frame}
          pose="juggle_panic"
          mood="shocked"
          sweat
        />
        {confusedPop > 0.02 && (
          <g transform={`translate(96, -86) scale(${interpolate(confusedPop, [0, 1], [0.7, 1])})`} opacity={confusedPop}>
            <rect x="-42" y="-26" width="84" height="52" rx="14" fill={B2_PALETTE.paperLight} stroke={B2_PALETTE.inkDark} strokeWidth="2.4" />
            <text x="0" y="9" textAnchor="middle" fontFamily="B2Caveat, Caveat, cursive" fontSize="32" fontWeight="700" fill={B2_PALETTE.crimsonMuted}>
              ???
            </text>
          </g>
        )}
      </g>

      {/* Bottom Comparison Card: Anak Magang Rajin vs Push Rank Sambil Rebahan */}
      <g transform={`translate(515, 1085) scale(${interpolate(botCard, [0, 1], [0.85, 1])})`} opacity={botCard}>
        <rect x="-405" y="-215" width="810" height="430" rx="22" fill={B2_PALETTE.sagePale} stroke={B2_PALETTE.inkDark} strokeWidth="3.2" filter="url(#b2HandInk)" />
        <text x="0" y="-160" textAnchor="middle" fontFamily="B2Caveat, Caveat, cursive" fontSize="38" fontWeight="700" fill={B2_PALETTE.sageDark}>
          LEMBUR RAJIN VS PUSH RANK REBAHAN
        </text>

        {/* Left side: Diligent intern holding folder stack */}
        <PureStickmanB2
          x={-240}
          y={180}
          scale={1.06}
          frame={frame}
          pose="stand_nervous"
          mood="worried"
          lookX={0.8}
          sweat
        />
        <text x="-240" y="-108" textAnchor="middle" fontFamily="B2NotoSans, sans-serif" fontSize="22" fontWeight="700" fill={B2_PALETTE.inkMedium}>
          Rajin · Rp 1,5 jt
        </text>

        {/* Soft mustard beanbag on right */}
        <path
          d="M 20 156 Q 10 76 95 74 Q 190 72 255 126 Q 285 170 215 186 Q 105 194 20 156 Z"
          fill={B2_PALETTE.mustard}
          stroke={B2_PALETTE.inkDark}
          strokeWidth="3.2"
          filter="url(#b2HandInk)"
        />
        <PureStickmanB2
          x={145}
          y={170}
          scale={1.15}
          frame={frame}
          pose="lounge_beanbag"
          mood="smug"
          showShadow={false}
          withPhoneInHand
          phoneScreenMode="mlbb_mythic"
        />
        <text x="165" y="-108" textAnchor="middle" fontFamily="B2NotoSans, sans-serif" fontSize="24" fontWeight="700" fill={B2_PALETTE.sageDark}>
          Rebahan · Rp 25 jt!
        </text>
        {/* Falling pastel coins above beanbag */}
        {[-1, 0, 1].map((ci) => {
          const dropY = ((frame * 2.2 + ci * 22) % 60) - 25;
          return (
            <circle
              key={ci}
              cx={265 + ci * 38}
              cy={-42 + dropY * 0.4}
              r="13"
              fill={B2_PALETTE.butterPale}
              stroke={B2_PALETTE.inkDark}
              strokeWidth="2.4"
            />
          );
        })}
      </g>
    </g>
  );
};

/**
 * Scene 9 (91.55s - 107.00s | 463f): Outro & CTA
 * Clean open warm-paper closing composition: honest work balance icon -> warm stickman
 * standing beside a hand-drawn Rank Podium asking "RANK KAMU SEKARANG?" / "DAPAT JABATAN APA?"
 */
export const Scene09OutroCtaRank: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  const scaleCard = popIn(frame, fps, 1.0);
  const ctaCard = popIn(frame, fps, 5.2); // ~96.75s ("Tapi jujur aja...")
  const arrowProg = interpolate(sec, [6.2, 7.3], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const btnPulse = sec >= 11.7 ? 1 + Math.sin((sec - 11.7) * 5) * 0.04 : 1;

  return (
    <g>
      <B2PaperBackdrop tint="#F3EDE1" />

      <B2HandHeading
        x={515}
        y={230}
        line1="DI DUNIA NYATA:"
        line2="KERJA KERAS > BINTANG"
        accentColor={B2_PALETTE.sageDark}
        size={58}
      />

      {/* Balance card on upper paper */}
      <g transform={`translate(515, 455) scale(${interpolate(scaleCard, [0, 1], [0.85, 1])})`} opacity={scaleCard}>
        <rect x="-320" y="-92" width="640" height="184" rx="20" fill={B2_PALETTE.paperCard} stroke={B2_PALETTE.inkDark} strokeWidth="3" filter="url(#b2HandInk)" />
        {/* Briefcase (Kerja Keras) */}
        <rect x="-235" y="-32" width="96" height="68" rx="10" fill={B2_PALETTE.sageMid} stroke={B2_PALETTE.inkDark} strokeWidth="2.8" />
        <path d="M -205 -32 L -205 -48 L -169 -48 L -169 -32" fill="none" stroke={B2_PALETTE.inkDark} strokeWidth="2.8" />
        <text x="-187" y="64" textAnchor="middle" fontFamily="B2Caveat, Caveat, cursive" fontSize="28" fontWeight="700" fill={B2_PALETTE.sageDark}>
          KERJA NYATA
        </text>

        <text x="0" y="14" textAnchor="middle" fontFamily="B2Caveat, Caveat, cursive" fontSize="54" fontWeight="700" fill={B2_PALETTE.inkDark}>
          &gt;
        </text>

        <B2RankBadge x={182} y={-2} tier="mythic" scale={0.98} />
        <text x="182" y="64" textAnchor="middle" fontFamily="B2Caveat, Caveat, cursive" fontSize="26" fill={B2_PALETTE.inkSoft}>
          Bintang Hape
        </text>
      </g>

      <B2WoodFloor y={1315} />

      {/* Warm friendly pure stickman pointing toward camera / CTA card */}
      <PureStickmanB2
        x={270}
        y={1315}
        scale={2.0}
        frame={frame}
        pose="stand_point_cam"
        mood="happy"
        lookX={0.2}
      />

      {/* Hand-drawn Rank Ladder & Comment Question Card on Right */}
      <g transform={`translate(680, 965) scale(${interpolate(ctaCard, [0, 1], [0.78, 1])})`} opacity={ctaCard}>
        <rect x="-228" y="-235" width="456" height="450" rx="22" fill={B2_PALETTE.butterPale} stroke={B2_PALETTE.inkDark} strokeWidth="3.4" filter="url(#b2HandInk)" />
        <text x="0" y="-168" textAnchor="middle" fontFamily="B2Caveat, Caveat, cursive" fontSize="42" fontWeight="700" fill={B2_PALETTE.inkDark}>
          RANK TERAKHIR KAMU?
        </text>

        {/* Mini visual tier badges row */}
        <B2RankBadge x={-136} y={-78} tier="warrior" scale={0.85} label="Magang" />
        <B2RankBadge x={-8} y={-78} tier="epic" scale={0.85} label="Manajer" />
        <B2RankBadge x={132} y={-78} tier="immortal" scale={0.78} label="Immortal 100+" />

        <line x1="-175" y1="20" x2="175" y2="20" stroke={B2_PALETTE.inkMedium} strokeWidth="2.4" strokeDasharray="6 5" />

        <text x="0" y="80" textAnchor="middle" fontFamily="B2NotoSans, sans-serif" fontSize="34" fontWeight="700" fill={B2_PALETTE.terracotta}>
          DAPAT JABATAN APA?
        </text>
        <g transform={`scale(${btnPulse})`}>
          <rect x="-175" y="114" width="350" height="68" rx="16" fill={B2_PALETTE.paperLight} stroke={B2_PALETTE.inkDark} strokeWidth="2.8" />
          <text x="0" y="158" textAnchor="middle" fontFamily="B2Caveat, Caveat, cursive" fontSize="33" fontWeight="700" fill={B2_PALETTE.inkDark}>
            Tulis di kolom komentar!
          </text>
        </g>
      </g>

      <B2HandArrow
        d="M 425 1030 Q 450 1005 475 995"
        tipX={475}
        tipY={995}
        tipAngleDeg={-18}
        color={B2_PALETTE.terracotta}
        progress={arrowProg}
      />
    </g>
  );
};
