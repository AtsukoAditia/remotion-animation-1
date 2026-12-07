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
  MlbbRankTier,
} from './B2PaperWorld';
import { PureStickmanB2 } from './PureStickmanB2';

const popIn = (frame: number, fps: number, delaySec: number, damping = 13) => {
  const local = Math.max(0, frame - Math.round(delaySec * fps));
  return spring({ frame: local, fps, config: { damping, stiffness: 170 } });
};

/**
 * Scene 1 (0.00s - 7.60s | 228f): Hook — "Andaikan misalnya jabatan dan lowongan kerja..."
 * Cozy dawn/morning room with window, desk mug, pure stickman checking MLBB rank on phone
 * while hand-drawn arrow links RANK ML -> TEBAL GAJI.
 */
export const Scene01HookCvRank: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  const badgeProg = popIn(frame, fps, 2.5);
  const arrowProg = interpolate(sec, [3.2, 4.3], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const salaryProg = popIn(frame, fps, 5.4);
  const camScale = interpolate(sec, [0, 7.6], [1.0, 1.025], { extrapolateRight: 'clamp' });

  const mood = sec >= 5.5 ? 'happy' : sec >= 2.7 ? 'curious' : 'neutral';
  const lookX = sec >= 4.2 ? 0.65 : sec >= 2.4 ? 0.25 : 0.1;
  const headTilt = sec >= 1.2 && sec < 2.6 ? -8 : 0;

  return (
    <g transform={`translate(540, 960) scale(${camScale}) translate(-540, -960)`}>
      <B2PaperBackdrop />

      {/* Warm morning window on right wall */}
      <g transform="translate(650, 405)">
        <rect x="0" y="0" width="270" height="340" rx="10" fill={B2_PALETTE.slatePale} stroke={B2_PALETTE.inkDark} strokeWidth="3.5" filter="url(#b2HandInk)" />
        <ellipse cx="185" cy="95" rx="46" ry="20" fill={B2_PALETTE.paperLight} opacity="0.85" />
        <ellipse cx="105" cy="145" rx="54" ry="22" fill={B2_PALETTE.paperLight} opacity="0.7" />
        <line x1="135" y1="0" x2="135" y2="340" stroke={B2_PALETTE.inkDark} strokeWidth="3" />
        <line x1="0" y1="170" x2="270" y2="170" stroke={B2_PALETTE.inkDark} strokeWidth="3" />
        <rect x="-12" y="336" width="294" height="18" rx="4" fill={B2_PALETTE.woodMid} stroke={B2_PALETTE.inkDark} strokeWidth="2.8" />
      </g>

      {/* Hand-drawn wall heading */}
      <B2HandHeading x={495} y={245} line1="RANK MOBILE LEGENDS" line2="= GAJI KANTOR?" accentColor={B2_PALETTE.terracotta} size={64} />

      {/* Wooden desk + floor */}
      <B2WoodFloor y={1315} />
      <g transform="translate(560, 1085)">
        <rect x="0" y="0" width="370" height="22" rx="6" fill={B2_PALETTE.woodTable} stroke={B2_PALETTE.inkDark} strokeWidth="3.2" filter="url(#b2HandInk)" />
        <line x1="28" y1="22" x2="28" y2="230" stroke={B2_PALETTE.inkDark} strokeWidth="3.2" />
        <line x1="340" y1="22" x2="340" y2="230" stroke={B2_PALETTE.inkDark} strokeWidth="3.2" />
      </g>
      <B2CoffeeMug x={860} y={1084} scale={0.92} frame={frame} />

      {/* Pure Stickman holding phone */}
      <PureStickmanB2
        x={275}
        y={1315}
        scale={2.02}
        frame={frame}
        pose="stand_hold_phone"
        mood={mood}
        lookX={lookX}
        headTiltDeg={headTilt}
        withPhoneInHand
        phoneScreenMode="mlbb_mythic"
      />

      {/* Floating Rank Card popped from phone */}
      {badgeProg > 0.02 && (
        <g transform={`translate(495, 670) scale(${interpolate(badgeProg, [0, 1], [0.7, 1])})`} opacity={badgeProg}>
          <rect x="-112" y="-88" width="224" height="176" rx="18" fill={B2_PALETTE.paperCard} stroke={B2_PALETTE.inkDark} strokeWidth="3" filter="url(#b2HandInk)" />
          <B2RankBadge x={0} y={-20} tier="immortal" scale={1.25} />
          <text x="0" y="64" textAnchor="middle" fontFamily="B2Caveat, Caveat, cursive" fontSize="34" fontWeight="700" fill={B2_PALETTE.inkDark}>
            POIN RANK
          </text>
        </g>
      )}

      {/* Hand-drawn connector arrow */}
      <B2HandArrow
        d="M 615 670 Q 690 700 726 822"
        tipX={726}
        tipY={822}
        tipAngleDeg={76}
        color={B2_PALETTE.terracotta}
        progress={arrowProg}
      />

      {/* Stacked pastel paycheck & coins on desk */}
      {salaryProg > 0.02 && (
        <g transform={`translate(730, 960) scale(${interpolate(salaryProg, [0, 1], [0.65, 1])})`} opacity={salaryProg}>
          <rect x="-140" y="-120" width="280" height="148" rx="16" fill={B2_PALETTE.sagePale} stroke={B2_PALETTE.inkDark} strokeWidth="3" filter="url(#b2HandInk)" />
          <text x="0" y="-72" textAnchor="middle" fontFamily="B2Caveat, Caveat, cursive" fontSize="31" fontWeight="700" fill={B2_PALETTE.sageDark}>
            LOWONGAN &amp; GAJI
          </text>
          {/* Pastel cash stack */}
          {[0, -14, -28].map((dy, idx) => (
            <g key={dy} transform={`translate(${idx * 3 - 4}, ${dy})`}>
              <rect x="-66" y="-22" width="132" height="44" rx="6" fill={B2_PALETTE.sageMid} stroke={B2_PALETTE.inkDark} strokeWidth="2.5" />
              <circle cx="0" cy="0" r="10" fill={B2_PALETTE.butterPale} stroke={B2_PALETTE.inkDark} strokeWidth="1.8" />
            </g>
          ))}
          <text x="0" y="68" textAnchor="middle" fontFamily="B2Caveat, Caveat, cursive" fontSize="34" fontWeight="700" fill={B2_PALETTE.terracotta}>
            MAKIN TEBAL!
          </text>
        </g>
      )}
    </g>
  );
};

/**
 * Scene 2 (7.60s - 28.90s | 639f): Kasta Lowongan & Tangga Gaji (Full 10-Rank Progression)
 * Clean warm-paper explanatory diagram shot:
 * Job listing header swaps "Pengalaman" -> "Syarat Tier", then 5 ascending career steps build upward
 * (Warrior-Elite -> Master -> Grandmaster -> Epic-Legend -> Mythical/Honor/Glory), leading to Immortal.
 */
export const Scene02PiramidaKastaGaji: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  const swapProgress = interpolate(sec, [3.2, 4.3], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const step1 = popIn(frame, fps, 6.0);  // Warrior/Elite ~ 13.6s global
  const step2 = popIn(frame, fps, 10.1); // Master ~ 17.7s global
  const step3 = popIn(frame, fps, 11.7); // Grandmaster ~ 19.3s global
  const step4 = popIn(frame, fps, 13.7); // Epic-Legend ~ 21.3s global
  const step5 = popIn(frame, fps, 16.2); // Mythical -> Honor -> Glory ~ 23.8s global

  const steps: {
    prog: number;
    y: number;
    tier: MlbbRankTier;
    rank: string;
    job: string;
    salary: string;
    fill: string;
  }[] = [
    { prog: step1, y: 1125, tier: 'warrior', rank: 'Warrior → Elite', job: 'Magang Fotokopi', salary: 'Rp 1,5 jt', fill: B2_PALETTE.peachPale },
    { prog: step2, y: 985, tier: 'master', rank: 'Master', job: 'Staf Admin', salary: 'Rp 4,5 jt', fill: B2_PALETTE.butterPale },
    { prog: step3, y: 845, tier: 'gm', rank: 'Grandmaster', job: 'Supervisor', salary: 'Rp 8,5 jt', fill: B2_PALETTE.slatePale },
    { prog: step4, y: 705, tier: 'epic', rank: 'Epic → Legend', job: 'Manajer Muda', salary: 'Rp 16 jt+', fill: B2_PALETTE.sagePale },
    { prog: step5, y: 565, tier: 'glory', rank: 'Mythical → Honor → Glory', job: 'Kepala Divisi', salary: 'Rp 28 jt+', fill: B2_PALETTE.lavenderPale },
  ];

  return (
    <g>
      <B2PaperBackdrop tint="#F4EFE4" />

      {/* Handwritten site title */}
      <B2HandHeading x={510} y={210} line1="LOWONGAN KERJA . ID" size={56} />

      {/* Job Requirement Swap Banner */}
      <g transform="translate(510, 338)">
        <rect x="-385" y="-64" width="770" height="128" rx="18" fill={B2_PALETTE.paperCard} stroke={B2_PALETTE.inkDark} strokeWidth="3.2" filter="url(#b2HandInk)" />
        <text
          x="-205"
          y="8"
          textAnchor="middle"
          fontFamily="B2NotoSans, sans-serif"
          fontSize="29"
          fontWeight="500"
          fill={B2_PALETTE.inkSoft}
        >
          Pengalaman 2 Thn
        </text>
        {/* Cross out line */}
        {swapProgress > 0.05 && (
          <line
            x1="-333"
            y1="-2"
            x2={interpolate(swapProgress, [0, 1], [-333, -73])}
            y2="-2"
            stroke={B2_PALETTE.crimsonMuted}
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        )}
        <B2HandArrow
          d="M -42 0 L 28 0"
          tipX={28}
          tipY={0}
          tipAngleDeg={0}
          color={B2_PALETTE.terracotta}
          progress={swapProgress}
        />
        <g opacity={swapProgress}>
          <rect x="46" y="-36" width="312" height="72" rx="14" fill={B2_PALETTE.butterPale} stroke={B2_PALETTE.inkDark} strokeWidth="2.6" />
          <text x="202" y="10" textAnchor="middle" fontFamily="B2Caveat, Caveat, cursive" fontSize="34" fontWeight="700" fill={B2_PALETTE.terracotta}>
            SYARAT TIER MLBB!
          </text>
        </g>
      </g>

      {/* Five Ascending Tier-to-Job Cards */}
      {steps.map((s) => (
        <g
          key={s.rank}
          transform={`translate(515, ${s.y}) scale(${interpolate(s.prog, [0, 1], [0.84, 1])})`}
          opacity={s.prog}
        >
          <rect x="-375" y="-56" width="750" height="112" rx="18" fill={s.fill} stroke={B2_PALETTE.inkDark} strokeWidth="3" filter="url(#b2HandInk)" />
          <B2RankBadge x={-305} y={0} tier={s.tier} scale={1.0} />
          <text x="-235" y="-11" fontFamily="B2Caveat, Caveat, cursive" fontSize="31" fontWeight="700" fill={B2_PALETTE.inkMedium}>
            {s.rank}
          </text>
          <text x="-235" y="29" fontFamily="B2NotoSans, sans-serif" fontSize="30" fontWeight="700" fill={B2_PALETTE.inkDark}>
            {s.job}
          </text>
          {/* Salary pill on right */}
          <rect x="172" y="-29" width="174" height="58" rx="14" fill={B2_PALETTE.paperLight} stroke={B2_PALETTE.inkDark} strokeWidth="2.4" />
          <text x="259" y="9" textAnchor="middle" fontFamily="B2Caveat, Caveat, cursive" fontSize="34" fontWeight="700" fill={B2_PALETTE.sageDark}>
            {s.salary}
          </text>
        </g>
      ))}

      {/* Small pure stickman reacting cleanly below the ladder */}
      <PureStickmanB2
        x={225}
        y={1396}
        scale={0.86}
        frame={frame}
        pose={step5 > 0.6 ? 'stand_point_up' : 'stand_idle'}
        mood={step5 > 0.6 ? 'happy' : step1 > 0.5 ? 'curious' : 'neutral'}
        lookX={0.5}
        lookY={-0.6}
      />
      {/* Tiny hand-drawn copy machine beside warrior/intern joke */}
      {step1 > 0.3 && (
        <g transform="translate(760, 1320)" opacity={step1}>
          <rect x="-56" y="-58" width="112" height="58" rx="6" fill={B2_PALETTE.paperCard} stroke={B2_PALETTE.inkDark} strokeWidth="2.6" filter="url(#b2HandInk)" />
          <rect x="-48" y="-74" width="96" height="16" rx="3" fill={B2_PALETTE.woodMid} stroke={B2_PALETTE.inkDark} strokeWidth="2.2" />
          {/* Paper sheet sliding out at 7.8s */}
          {sec >= 7.6 && (
            <rect
              x={interpolate(sec, [7.6, 8.4], [24, 62], { extrapolateRight: 'clamp' })}
              y="-50"
              width="38"
              height="10"
              rx="2"
              fill={B2_PALETTE.paperLight}
              stroke={B2_PALETTE.inkDark}
              strokeWidth="1.8"
            />
          )}
          <text x="0" y="-22" textAnchor="middle" fontFamily="B2Caveat, Caveat, cursive" fontSize="22" fontWeight="700" fill={B2_PALETTE.inkMedium}>
            FOTOKOPI
          </text>
        </g>
      )}
    </g>
  );
};

/**
 * Scene 3 (24.95s - 34.90s | 298f): Interview di Ruang HRD
 * Side-angle muted sage HRD office: potted plant, oak interview desk, applicant nervously
 * handing over smartphone while bespectacled HRD stickman inspects Win Rate & MVP cards.
 */
export const Scene03InterviewHrd: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  const cvDismissed = sec >= 2.3; // ~27.25s ("HRD nggak nanya kelebihan...")
  const phoneHanded = sec >= 5.6; // ~30.55s global
  const cardWR = popIn(frame, fps, 6.8); // win rate hero
  const cardMVP = popIn(frame, fps, 8.0); // jumlah MVP

  return (
    <g>
      <B2PaperBackdrop tint="#E4EBE3" />

      {/* Subtle sage office wall paneling + potted cactus */}
      <rect x="85" y="340" width="220" height="295" rx="8" fill={B2_PALETTE.paperLight} stroke={B2_PALETTE.inkDark} strokeWidth="2.8" filter="url(#b2HandInk)" />
      <text x="195" y="405" textAnchor="middle" fontFamily="B2Caveat, Caveat, cursive" fontSize="34" fontWeight="700" fill={B2_PALETTE.inkMedium}>
        SYARAT KERJA:
      </text>
      <text x="195" y="455" textAnchor="middle" fontFamily="B2Caveat, Caveat, cursive" fontSize="30" fill={B2_PALETTE.sageDark}>
        - Akun ML Aktif
      </text>
      <text x="195" y="498" textAnchor="middle" fontFamily="B2Caveat, Caveat, cursive" fontSize="30" fill={B2_PALETTE.sageDark}>
        - Win Rate Aman
      </text>

      <B2HandHeading x={630} y={245} line1="INTERVIEW" line2="RUANG HRD" accentColor={B2_PALETTE.slateDark} size={62} />

      <B2WoodFloor y={1315} />

      {/* Applicant stickman on left */}
      <PureStickmanB2
        x={235}
        y={1315}
        scale={1.82}
        frame={frame}
        pose={phoneHanded ? 'sit_hand_phone' : 'sit_chair_lean'}
        mood="worried"
        lookX={0.8}
        sweat
        withPhoneInHand={phoneHanded}
        phoneScreenMode="job_app"
      />
      {/* Left chair silhouette */}
      <path d="M 168 1205 L 168 1315 M 168 1205 L 258 1205 M 168 1205 L 160 1075" stroke={B2_PALETTE.inkDark} strokeWidth="5" strokeLinecap="round" fill="none" />

      {/* HRD stickman on right */}
      <PureStickmanB2
        x={795}
        y={1315}
        scale={1.82}
        flipX
        frame={frame}
        role="hrd"
        pose="sit_chair_lean"
        mood={phoneHanded ? 'curious' : 'neutral'}
        lookX={-0.8}
      />
      <path d="M 862 1205 L 862 1315 M 862 1205 L 772 1205 M 862 1205 L 870 1075" stroke={B2_PALETTE.inkDark} strokeWidth="5" strokeLinecap="round" fill="none" />

      {/* Oak Interview Desk centered */}
      <g transform="translate(515, 1110)">
        <rect x="-175" y="0" width="350" height="24" rx="5" fill={B2_PALETTE.woodTable} stroke={B2_PALETTE.inkDark} strokeWidth="3.2" filter="url(#b2HandInk)" />
        <rect x="-148" y="24" width="296" height="182" fill={B2_PALETTE.woodMid} stroke={B2_PALETTE.inkDark} strokeWidth="3" />
        {/* CV folder pushed aside when HRD skips traditional questions */}
        <g
          transform={`translate(${cvDismissed ? interpolate(sec, [2.3, 3.0], [40, 112], { extrapolateRight: 'clamp' }) : 40}, -12) rotate(${cvDismissed ? 12 : 0})`}
        >
          <rect x="0" y="0" width="95" height="12" rx="2" fill={B2_PALETTE.butterPale} stroke={B2_PALETTE.inkDark} strokeWidth="2.2" />
        </g>
      </g>
      {cvDismissed && !phoneHanded && (
        <g transform="translate(765, 895)">
          <rect x="-122" y="-36" width="244" height="72" rx="16" fill={B2_PALETTE.paperCard} stroke={B2_PALETTE.inkDark} strokeWidth="2.6" filter="url(#b2HandInk)" />
          <text x="0" y="9" textAnchor="middle" fontFamily="B2Caveat, Caveat, cursive" fontSize="30" fontWeight="700" fill={B2_PALETTE.terracotta}>
            BUKA PROFIL ML!
          </text>
        </g>
      )}

      {/* Floating HRD Inspection Cards (Win Rate & MVP) */}
      {cardWR > 0.02 && (
        <g transform={`translate(515, 675) scale(${interpolate(cardWR, [0, 1], [0.75, 1])})`} opacity={cardWR}>
          <rect x="-150" y="-64" width="300" height="128" rx="18" fill={B2_PALETTE.paperCard} stroke={B2_PALETTE.inkDark} strokeWidth="3" filter="url(#b2HandInk)" />
          <text x="0" y="-14" textAnchor="middle" fontFamily="B2Caveat, Caveat, cursive" fontSize="34" fontWeight="700" fill={B2_PALETTE.inkMedium}>
            WIN RATE HERO
          </text>
          <text x="0" y="34" textAnchor="middle" fontFamily="B2NotoSans, sans-serif" fontSize="38" fontWeight="700" fill={B2_PALETTE.terracotta}>
            48.2% ??
          </text>
        </g>
      )}
      {cardMVP > 0.02 && (
        <g transform={`translate(585, 835) scale(${interpolate(cardMVP, [0, 1], [0.75, 1])})`} opacity={cardMVP}>
          <rect x="-135" y="-56" width="270" height="112" rx="18" fill={B2_PALETTE.slatePale} stroke={B2_PALETTE.inkDark} strokeWidth="3" filter="url(#b2HandInk)" />
          <text x="0" y="-8" textAnchor="middle" fontFamily="B2Caveat, Caveat, cursive" fontSize="32" fontWeight="700" fill={B2_PALETTE.slateDark}>
            JUMLAH MVP
          </text>
          <text x="0" y="32" textAnchor="middle" fontFamily="B2NotoSans, sans-serif" fontSize="34" fontWeight="700" fill={B2_PALETTE.inkDark}>
            14 Match
          </text>
        </g>
      )}
    </g>
  );
};

/**
 * Scene 4 (34.90s - 46.25s | 341f): Dark System & Stamp DITOLAK
 * Angled top-down desk closeup (new camera angle): giant smartphone displays 8 consecutive
 * KALAH bars, comic pause after "dark system?", then wooden stamp slams "DITOLAK" onto CV!
 */
export const Scene04DarkSystemDitolak: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;

  // 8 defeat rows fill between 2.6s and 4.8s (~37.5s - 39.7s global)
  const visibleRows = Math.min(8, Math.max(0, Math.floor((sec - 2.6) / 0.28)));
  const wrTagPop = popIn(frame, fps, 5.5); // ~40.4s ("dark system?")
  const redCircleProg = interpolate(sec, [7.0, 7.9], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const stampHit = sec >= 9.4; // 34.9 + 9.4 = 44.3s ("dicap ditolak")
  const stampProg = stampHit ? popIn(frame, fps, 9.4, 10) : 0;
  const shakeDecay = stampHit ? Math.max(0, 1 - (sec - 9.4) / 0.28) : 0;
  const shakeX = Math.sin(frame * 2.5) * 8 * shakeDecay;
  const shakeY = Math.cos(frame * 3.1) * 6 * shakeDecay;

  return (
    <g transform={`translate(${shakeX}, ${shakeY})`}>
      {/* Warm oak tabletop surface */}
      <B2PaperBackdrop tint={B2_PALETTE.woodTable} />
      {[420, 680, 940, 1200].map((ly) => (
        <line key={ly} x1="0" y1={ly} x2="1080" y2={ly} stroke={B2_PALETTE.woodMid} strokeWidth="2.5" opacity="0.55" />
      ))}

      <B2HandHeading x={515} y={230} line1="LOSE STREAK x8" line2="TIM DARK SYSTEM" accentColor={B2_PALETTE.crimsonMuted} size={62} />

      {/* Small worried stickman reflection inset in top-left */}
      <g transform="translate(175, 480)">
        <circle cx="0" cy="0" r="88" fill={B2_PALETTE.paperBg} stroke={B2_PALETTE.inkDark} strokeWidth="3" filter="url(#b2HandInk)" />
        <PureStickmanB2
          x={0}
          y={112}
          scale={0.78}
          frame={frame}
          mood={stampHit ? 'shocked' : sec > 1.3 ? 'worried' : 'curious'}
          pose="stand_nervous"
          sweat={sec > 1.3}
          showShadow={false}
        />
      </g>

      {/* Comic 42% WR warning tag during comic pause */}
      {wrTagPop > 0.02 && (
        <g transform={`translate(760, 520) rotate(5) scale(${interpolate(wrTagPop, [0, 1], [0.75, 1])})`} opacity={wrTagPop}>
          <rect x="-148" y="-44" width="296" height="88" rx="14" fill={B2_PALETTE.rosePale} stroke={B2_PALETTE.crimsonMuted} strokeWidth="3" filter="url(#b2HandInk)" />
          <text x="0" y="10" textAnchor="middle" fontFamily="B2Caveat, Caveat, cursive" fontSize="32" fontWeight="700" fill={B2_PALETTE.crimsonMuted}>
            WIN RATE ANJLOK!
          </text>
        </g>
      )}

      {/* Tilted Smartphone showing Match History */}
      <g transform="translate(365, 835) rotate(-5)">
        <rect x="-185" y="-300" width="370" height="600" rx="34" fill={B2_PALETTE.inkDark} filter="url(#b2HandInk)" />
        <rect x="-165" y="-268" width="330" height="536" rx="18" fill={B2_PALETTE.paperLight} />
        <text x="0" y="-220" textAnchor="middle" fontFamily="B2Caveat, Caveat, cursive" fontSize="34" fontWeight="700" fill={B2_PALETTE.inkDark}>
          RIWAYAT MATCH
        </text>
        {Array.from({ length: 8 }).map((_, idx) => {
          const shown = idx < visibleRows;
          const ry = -182 + idx * 54;
          return (
            <g key={idx} opacity={shown ? 1 : 0.14}>
              <rect x="-140" y={ry} width="280" height="42" rx="10" fill={B2_PALETTE.rosePale} stroke={B2_PALETTE.crimsonMuted} strokeWidth="2.2" />
              <text x="-112" y={ry + 28} fontFamily="B2NotoSans, sans-serif" fontSize="22" fontWeight="700" fill={B2_PALETTE.crimsonMuted}>
                KALAH #{idx + 1}
              </text>
              <text x="122" y={ry + 27} textAnchor="end" fontFamily="B2Caveat, Caveat, cursive" fontSize="24" fontWeight="700" fill={B2_PALETTE.inkMedium}>
                0-9-1 (Coklat)
              </text>
            </g>
          );
        })}
        {redCircleProg > 0.02 && (
          <ellipse
            cx="0"
            cy="35"
            rx="156"
            ry="225"
            fill="none"
            stroke={B2_PALETTE.crimsonMuted}
            strokeWidth="5"
            strokeDasharray="1300"
            strokeDashoffset={1300 * (1 - redCircleProg)}
          />
        )}
      </g>

      {/* Resume Document on Right */}
      <g transform="translate(760, 880) rotate(4)">
        <rect x="-165" y="-235" width="330" height="470" rx="8" fill={B2_PALETTE.paperCard} stroke={B2_PALETTE.inkDark} strokeWidth="3" filter="url(#b2HandInk)" />
        <text x="0" y="-175" textAnchor="middle" fontFamily="B2Caveat, Caveat, cursive" fontSize="36" fontWeight="700" fill={B2_PALETTE.inkDark}>
          SURAT LAMARAN
        </text>
        {[-125, -88, -51, -14, 23].map((ly) => (
          <line key={ly} x1="-120" y1={ly} x2="120" y2={ly} stroke={B2_PALETTE.inkFaint} strokeWidth="3.5" strokeLinecap="round" />
        ))}

        {/* Red Stamp DITOLAK */}
        {stampHit && (
          <g transform={`translate(0, 95) rotate(-14) scale(${interpolate(stampProg, [0, 1], [1.45, 1.0])})`} opacity={stampProg}>
            <rect x="-132" y="-48" width="264" height="96" rx="12" fill="rgba(251, 248, 241, 0.92)" stroke={B2_PALETTE.crimsonMuted} strokeWidth="6" />
            <text x="0" y="16" textAnchor="middle" fontFamily="B2NotoSans, sans-serif" fontSize="48" fontWeight="800" fill={B2_PALETTE.crimsonMuted} letterSpacing="2">
              DITOLAK!
            </text>
          </g>
        )}
      </g>

      {/* Wooden Stamp Hand coming down on beat */}
      {stampHit && sec < 10.6 && (
        <g
          transform={`translate(${interpolate(stampProg, [0, 1], [930, 815])}, ${interpolate(stampProg, [0, 1], [540, 875])})`}
          opacity={interpolate(sec, [9.9, 10.6], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}
        >
          <path d="M 110 -180 L 40 -75 L 0 -45" stroke={B2_PALETTE.inkDark} strokeWidth="6" strokeLinecap="round" fill="none" />
          <rect x="-45" y="-56" width="90" height="34" rx="8" fill={B2_PALETTE.woodDark} stroke={B2_PALETTE.inkDark} strokeWidth="3" />
          <rect x="-24" y="-92" width="48" height="38" rx="12" fill={B2_PALETTE.woodMid} stroke={B2_PALETTE.inkDark} strokeWidth="3" />
        </g>
      )}
    </g>
  );
};

/**
 * Scene 5 (46.25s - 59.80s | 406f): Ruang Rapat Direksi Mythical Immortal (100+ & 5000+)
 * High-floor boardroom with pastel city skyline outside tall windows, easel chart
 * showing Mythical Immortal (Min. 100 Poin) -> puluhan juta, then Richest Person (5.000+ Poin)!
 */
export const Scene05RapatDireksi: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const strikeProg = interpolate(frame / fps, [3.1, 4.0], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const immortalPop = popIn(frame, fps, 5.8); // ~52.05s ("rank tertinggi Mythical Immortal")
  const cashPop = popIn(frame, fps, 8.2);     // ~54.45s ("gajinya puluhan juta")
  const richestPop = popIn(frame, fps, 10.2); // ~56.45s ("orang terkaya di dunia... 5000+ poin")
  const cloudShift = (frame * 0.45) % 120;

  return (
    <g>
      <B2PaperBackdrop tint="#ECE7DC" />

      {/* Tall panoramic boardroom windows showing muted pastel city */}
      <g transform="translate(88, 305)">
        <rect x="0" y="0" width="845" height="530" rx="12" fill={B2_PALETTE.slatePale} stroke={B2_PALETTE.inkDark} strokeWidth="3.5" filter="url(#b2HandInk)" />
        {/* Clouds */}
        <ellipse cx={190 + cloudShift} cy="115" rx="75" ry="26" fill={B2_PALETTE.paperLight} opacity="0.82" />
        <ellipse cx={620 - cloudShift * 0.6} cy="155" rx="90" ry="28" fill={B2_PALETTE.paperLight} opacity="0.72" />
        {/* Pastel city skyline silhouettes */}
        {[
          { bx: 35, bw: 95, bh: 210, c: '#B8C9D4' },
          { bx: 150, bw: 110, bh: 270, c: '#C6D4DD' },
          { bx: 280, bw: 85, bh: 190, c: '#AFC2CE' },
          { bx: 530, bw: 120, bh: 255, c: '#C2D0DA' },
          { bx: 675, bw: 115, bh: 225, c: '#B3C5D1' },
        ].map((b, i) => (
          <rect
            key={i}
            x={b.bx}
            y={530 - b.bh}
            width={b.bw}
            height={b.bh}
            fill={b.c}
            stroke={B2_PALETTE.inkMedium}
            strokeWidth="2.2"
          />
        ))}
        {/* Window frames */}
        <line x1="280" y1="0" x2="280" y2="530" stroke={B2_PALETTE.inkDark} strokeWidth="3.2" />
        <line x1="565" y1="0" x2="565" y2="530" stroke={B2_PALETTE.inkDark} strokeWidth="3.2" />
      </g>

      <B2HandHeading x={515} y={225} line1="RUANG RAPAT DIREKSI" size={62} />

      {/* Center Presentation Board */}
      <g transform="translate(515, 485)">
        <rect x="-255" y="-128" width="510" height="256" rx="16" fill={B2_PALETTE.paperCard} stroke={B2_PALETTE.inkDark} strokeWidth="3.2" filter="url(#b2HandInk)" />
        <text x="0" y="-82" textAnchor="middle" fontFamily="B2NotoSans, sans-serif" fontSize="24" fill={B2_PALETTE.inkSoft}>
          Lulusan Kampus Top
        </text>
        {strikeProg > 0.02 && (
          <line
            x1="-145"
            y1="-90"
            x2={interpolate(strikeProg, [0, 1], [-145, 145])}
            y2="-90"
            stroke={B2_PALETTE.crimsonMuted}
            strokeWidth="4"
            strokeLinecap="round"
          />
        )}

        {immortalPop > 0.02 && (
          <g opacity={immortalPop} transform={`scale(${interpolate(immortalPop, [0, 1], [0.8, 1])})`}>
            <B2RankBadge x={-162} y={8} tier="immortal" scale={1.1} />
            <text x="52" y="-4" textAnchor="middle" fontFamily="B2Caveat, Caveat, cursive" fontSize="34" fontWeight="700" fill={B2_PALETTE.terracotta}>
              MYTHICAL IMMORTAL
            </text>
            <text x="52" y="34" textAnchor="middle" fontFamily="B2NotoSans, sans-serif" fontSize="26" fontWeight="700" fill={B2_PALETTE.inkDark}>
              Min. 100 Poin ★
            </text>
          </g>
        )}

        {cashPop > 0.02 && (
          <g opacity={cashPop} transform="translate(0, 88)">
            <rect x="-155" y="-24" width="310" height="48" rx="12" fill={B2_PALETTE.sagePale} stroke={B2_PALETTE.inkDark} strokeWidth="2.4" />
            <text x="0" y="9" textAnchor="middle" fontFamily="B2Caveat, Caveat, cursive" fontSize="32" fontWeight="700" fill={B2_PALETTE.sageDark}>
              GAJI: PULUHAN JUTA!
            </text>
          </g>
        )}
      </g>

      {/* Richest Person in the World (5.000+ Points!) Golden Trophy Card */}
      {richestPop > 0.02 && (
        <g transform={`translate(515, 705) scale(${interpolate(richestPop, [0, 1], [0.72, 1])})`} opacity={richestPop}>
          <rect x="-295" y="-58" width="590" height="116" rx="20" fill={B2_PALETTE.butterPale} stroke={B2_PALETTE.mustard} strokeWidth="4" filter="url(#b2HandInk)" />
          <B2RankBadge x={-218} y={0} tier="immortal" scale={1.04} />
          <text x="45" y="-8" textAnchor="middle" fontFamily="B2Caveat, Caveat, cursive" fontSize="34" fontWeight="700" fill={B2_PALETTE.terracotta}>
            ORANG TERKAYA DI DUNIA
          </text>
          <text x="45" y="32" textAnchor="middle" fontFamily="B2NotoSans, sans-serif" fontSize="30" fontWeight="800" fill={B2_PALETTE.inkDark}>
            5.000+ POIN ★
          </text>
        </g>
      )}

      <B2WoodFloor y={1315} dark />

      {/* Two Crowned Pure Stickman Executives at Conference Table */}
      <PureStickmanB2
        x={275}
        y={1315}
        scale={1.58}
        frame={frame}
        role="boss"
        pose="sit_boss_calm"
        mood="smug"
        lookX={0.5}
      />
      <PureStickmanB2
        x={755}
        y={1315}
        scale={1.58}
        flipX
        frame={frame + 16}
        role="boss"
        pose="sit_boss_calm"
        mood="happy"
        lookX={-0.5}
      />

      {/* Long Executive Oak Table */}
      <g transform="translate(515, 1125)">
        <rect x="-320" y="0" width="640" height="24" rx="6" fill={B2_PALETTE.woodTable} stroke={B2_PALETTE.inkDark} strokeWidth="3.2" filter="url(#b2HandInk)" />
        <rect x="-270" y="24" width="540" height="168" fill={B2_PALETTE.woodMid} stroke={B2_PALETTE.inkDark} strokeWidth="3" />
      </g>
      <B2CoffeeMug x={385} y={1124} scale={0.78} frame={frame} />
      <B2CoffeeMug x={645} y={1124} scale={0.78} frame={frame + 20} />
    </g>
  );
};
