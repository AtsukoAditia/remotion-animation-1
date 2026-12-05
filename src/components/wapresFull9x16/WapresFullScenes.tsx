import React from 'react';
import { interpolate, spring, useCurrentFrame } from 'remotion';
import { SceneItem } from '../../types';
import { AditReusableRig } from '../characters/AditReusableRig';
import {
  GHIBLI_CEL_SHADOW,
  GHIBLI_INK,
  GhibliCumulus,
  GhibliPaperDefs,
  renderGouachePaperWash,
} from '../backgrounds/ghibli/GhibliPrimitives';

interface WapresFullSceneProps {
  scene: SceneItem;
  isTalking: boolean;
  talkFrame: number;
  beatIdx: number;
  beatProgress: number;
  uidPrefix: string;
}

const Sky9x16: React.FC<{
  uid: string;
  frame: number;
  tone: 'day' | 'sunset' | 'overcast';
  godRays?: boolean;
}> = ({ uid, frame, tone, godRays = true }) => {
  const driftA = ((frame * 0.6) % 1500) - 220;
  const driftB = ((frame * 0.38 + 600) % 1500) - 220;
  const rayPulse = 0.72 + 0.28 * Math.sin(frame / 28);

  return (
    <g>
      <rect width="1080" height="1920" fill={`url(#${uid}_sky_${tone})`} />
      {tone === 'sunset' && (
        <circle cx="820" cy="460" r="125" fill="#FEF08A" opacity="0.82" />
      )}
      {tone === 'day' && (
        <circle cx="840" cy="240" r="90" fill="#FEF9C3" opacity="0.88" />
      )}
      <GhibliCumulus x={driftA} y={240} scale={1.05} tone={tone} />
      <GhibliCumulus x={driftB} y={400} scale={0.78} tone={tone} />
      {godRays && (
        <g opacity={rayPulse}>
          <polygon points="720,0 1020,0 640,1920 220,1920" fill={`url(#${uid}_godray)`} />
          <polygon points="920,0 1080,0 940,1920 680,1920" fill={`url(#${uid}_godray)`} />
        </g>
      )}
    </g>
  );
};

export const WapresFullNativeScene: React.FC<WapresFullSceneProps> = ({
  scene,
  isTalking,
  talkFrame,
  beatIdx,
  beatProgress,
  uidPrefix,
}) => {
  const frame = useCurrentFrame();
  const uid = `${uidPrefix}${scene.id}`;

  const cam = scene.camera;
  const zoom = cam
    ? interpolate(frame, [0, Math.max(1, scene.durationInFrames)], [cam.zoomFrom ?? cam.zoom_from ?? 1, cam.zoomTo ?? cam.zoom_to ?? 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 1.03;

  const charSpec =
    scene.character && 'presetId' in scene.character ? scene.character : null;

  const renderSceneContent = () => {
    switch (scene.background) {
      case 'ghibli_kos_evening_call': {
        const vibX = beatIdx === 0 ? Math.sin(frame * 1.8) * 3.5 : 0;
        const vibY = beatIdx === 0 ? Math.cos(frame * 2.3) * 2.2 : 0;
        const ringPulse = 0.45 + 0.55 * Math.abs(Math.sin(frame * 0.2));
        const stampProg =
          beatIdx >= 1
            ? spring({
                frame: Math.round(beatProgress * 32),
                fps: 30,
                config: { damping: 10, stiffness: 260 },
              })
            : 0;
        const stampScale = interpolate(stampProg, [0, 1], [2.2, 1]);

        return (
          <g>
            <Sky9x16 uid={uid} frame={frame} tone="sunset" godRays={true} />
            {/* Dusk rooftops outside window */}
            <path
              d="M 0 820 L 220 760 L 520 805 L 800 755 L 1080 795 L 1080 1200 L 0 1200 Z"
              fill="#9A3412"
              opacity="0.45"
            />
            {/* Kos room walls around window */}
            <rect x="0" y="0" width="120" height="1920" fill="#FDE68A" opacity="0.92" />
            <rect x="960" y="0" width="120" height="1920" fill="#FDE68A" opacity="0.92" />
            <rect x="0" y="0" width="1080" height="230" fill="#F59E0B" opacity="0.88" />
            <rect x="0" y="1020" width="1080" height="900" fill="#FEF3C7" />
            <rect x="115" y="225" width="850" height="800" fill="none" stroke="#78350F" strokeWidth="16" rx="8" />
            <line x1="540" y1="225" x2="540" y2="1025" stroke="#78350F" strokeWidth="10" />

            {/* Kos Desk */}
            <rect x="0" y="1320" width="1080" height="60" fill="#B45309" stroke={GHIBLI_INK} strokeWidth="5" />
            <rect x="0" y="1380" width="1080" height="540" fill="#92400E" />

            {/* Vibrating Coffee Cup */}
            <g transform={`translate(${210 + vibX * 1.4}, ${1295 + vibY})`}>
              <ellipse cx="0" cy="24" rx="58" ry="12" fill={GHIBLI_CEL_SHADOW} />
              <ellipse cx="0" cy="18" rx="48" ry="10" fill="#FFFBEB" stroke={GHIBLI_INK} strokeWidth="3.5" />
              <path d="M -28 -36 Q 0 -26 28 -36 L 22 12 Q 0 18 -22 12 Z" fill="#FFFFFF" stroke={GHIBLI_INK} strokeWidth="3.5" />
              <ellipse cx="0" cy="-36" rx="26" ry="6" fill="#78350F" />
            </g>

            {/* Hologram Phone Call UI centered in upper zone (y=490) */}
            <g transform={`translate(${540 + vibX}, ${490 + vibY})`}>
              <rect
                x="-230"
                y="-145"
                width="460"
                height="290"
                rx="28"
                fill="none"
                stroke="#38BDF8"
                strokeWidth="4"
                opacity={ringPulse * 0.55}
              />
              <rect
                x="-215"
                y="-130"
                width="430"
                height="260"
                rx="24"
                fill="rgba(15, 23, 42, 0.90)"
                stroke="#38BDF8"
                strokeWidth="5"
              />
              <text x="0" y="-82" fill="#7DD3FC" fontSize="22" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
                PANGGILAN MASUK
              </text>
              <circle cx="0" cy="-22" r="36" fill="#FACC15" stroke="#FEF08A" strokeWidth="4" />
              <text x="0" y="-12" fill="#0F172A" fontSize="22" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
                RI 1
              </text>
              <text x="0" y="48" fill="#FFFFFF" fontSize="28" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
                ISTANA NEGARA
              </text>
              <text
                x="0"
                y="86"
                fill="#4ADE80"
                fontSize="22"
                fontWeight="900"
                textAnchor="middle"
                fontFamily="sans-serif"
                opacity={0.55 + 0.45 * Math.sin(frame * 0.22)}
              >
                ● MEMANGGIL...
              </text>

              {beatIdx >= 1 && (
                <g transform={`translate(0, 0) rotate(-10) scale(${stampScale})`} opacity={Math.min(1, stampProg * 1.4)}>
                  <rect x="-210" y="-58" width="420" height="116" rx="16" fill="rgba(185, 28, 28, 0.95)" stroke="#FECACA" strokeWidth="6" />
                  <text x="0" y="14" fill="#FFFFFF" fontSize="38" fontWeight="900" textAnchor="middle" fontFamily="sans-serif" letterSpacing="1.6">
                    DITOLAK HUKUM
                  </text>
                </g>
              )}
            </g>
          </g>
        );
      }

      case 'ghibli_archive_uud_desk': {
        const pageLift = Math.sin(frame * 0.14) * 14;
        const r1 = beatIdx === 0 ? interpolate(beatProgress, [0.1, 0.65], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : 1;
        const r2 = beatIdx >= 1 ? interpolate(beatProgress, [0.05, 0.45], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : 0;
        const r3 = beatIdx >= 1 ? interpolate(beatProgress, [0.35, 0.85], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : 0;

        return (
          <g>
            <Sky9x16 uid={uid} frame={frame} tone="day" godRays={true} />
            {/* MPR Dome Silhouette */}
            <g transform="translate(540, 480)">
              <path d="M -250 140 Q 0 -150 250 140 Z" fill="#1E3A8A" opacity="0.28" />
              <rect x="-290" y="130" width="580" height="100" rx="8" fill="#1E3A8A" opacity="0.22" />
            </g>
            {/* Sunlit Desk */}
            <rect x="0" y="980" width="1080" height="940" fill="#B45309" stroke={GHIBLI_INK} strokeWidth="5" />
            <rect x="0" y="980" width="1080" height="32" fill="#D97706" />

            {/* Vertical Constitutional Flow Diagram (x=540, y=310..760) */}
            <g transform="translate(540, 320)">
              <g opacity={r1} transform={`scale(${0.85 + 0.15 * r1})`}>
                <rect x="-210" y="-52" width="420" height="104" rx="20" fill="#FFFBEB" stroke="#D97706" strokeWidth="5" />
                <text x="0" y="-10" fill="#92400E" fontSize="20" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">LANGKAH 1</text>
                <text x="0" y="28" fill="#0F172A" fontSize="34" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">PRESIDEN</text>
              </g>
              <g opacity={r2}>
                <line x1="0" y1="62" x2="0" y2="112" stroke="#FACC15" strokeWidth="8" strokeLinecap="round" />
                <polygon points="-16,112 0,142 16,112" fill="#FACC15" />
                <g transform="translate(0, 205)">
                  <rect x="-210" y="-52" width="420" height="104" rx="20" fill="#FEF2F2" stroke="#DC2626" strokeWidth="5" />
                  <text x="0" y="-10" fill="#991B1B" fontSize="20" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">USULAN WAJIB</text>
                  <text x="0" y="28" fill="#DC2626" fontSize="34" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">2 CALON</text>
                </g>
              </g>
              <g opacity={r3}>
                <line x1="0" y1="268" x2="0" y2="318" stroke="#FACC15" strokeWidth="8" strokeLinecap="round" />
                <polygon points="-16,318 0,348 16,318" fill="#FACC15" />
                <g transform="translate(0, 420)">
                  <rect x="-240" y="-62" width="480" height="124" rx="22" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="5" />
                  <text x="0" y="-18" fill="#1E40AF" fontSize="20" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">PENENTU AKHIR</text>
                  <text x="0" y="18" fill="#0F172A" fontSize="32" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">SIDANG MPR</text>
                  <text x="0" y="48" fill="#D97706" fontSize="22" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">MAX 60 HARI</text>
                </g>
              </g>
            </g>

            {/* Open Law Book UUD 1945 · PASAL 8 */}
            <g transform="translate(540, 1140)">
              <ellipse cx="0" cy="80" rx="400" ry="42" fill={GHIBLI_CEL_SHADOW} />
              <rect x="-370" y="-105" width="740" height="180" rx="14" fill="#7F1D1D" stroke={GHIBLI_INK} strokeWidth="5" />
              <path d="M -350 -90 Q -175 -110 0 -82 L 0 56 Q -175 38 -350 56 Z" fill="#FFFBEB" stroke={GHIBLI_INK} strokeWidth="3.5" />
              <path d="M 0 -82 Q 175 -110 350 -90 L 350 56 Q 175 38 0 56 Z" fill="#FEF3C7" stroke={GHIBLI_INK} strokeWidth="3.5" />
              <path
                d={`M 0 -82 Q 130 ${-120 - Math.abs(pageLift)} 280 ${-98 - pageLift * 0.4} L 280 40 Q 130 30 0 56 Z`}
                fill="#FFFFFF"
                stroke="#94A3B8"
                strokeWidth="2.5"
                opacity="0.88"
              />
              <text x="-175" y="-44" fill="#991B1B" fontSize="34" fontWeight="900" textAnchor="middle" fontFamily="serif">UUD 1945</text>
              <text x="-175" y="-4" fill="#1E293B" fontSize="26" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">PASAL 8 AYAT (2)</text>
              {[-44, -18, 8, 34].map((ly, idx) => (
                <rect key={idx} x="48" y={ly} width={idx === 3 ? 190 : 250} height="12" rx="4" fill="#CBD5E1" />
              ))}
            </g>
          </g>
        );
      }

      case 'ghibli_palace_age_gate': {
        const alarmFlash = 0.65 + 0.35 * Math.abs(Math.sin(frame * 0.22));
        return (
          <g>
            <Sky9x16 uid={uid} frame={frame} tone="day" godRays={true} />
            <path d="M 0 760 Q 270 670 540 740 Q 810 660 1080 740 L 1080 1920 L 0 1920 Z" fill="#15803D" opacity="0.6" />
            {/* Istana Merdeka Facade */}
            <g transform="translate(540, 560)">
              <rect x="-390" y="20" width="780" height="230" fill="#FFFDF9" stroke={GHIBLI_INK} strokeWidth="4" />
              <polygon points="-240,20 0,-75 240,20" fill="#FFFBEB" stroke={GHIBLI_INK} strokeWidth="4" />
              <circle cx="0" cy="-20" r="24" fill="#FACC15" stroke={GHIBLI_INK} strokeWidth="3" />
              {[-180, -90, 0, 90, 180].map((cx) => (
                <rect key={cx} x={cx - 12} y="20" width="24" height="225" fill="#F1F5F9" stroke="#64748B" strokeWidth="2.5" />
              ))}
            </g>
            {/* Courtyard */}
            <rect x="0" y="810" width="1080" height="1110" fill="#E2E8F0" />

            {/* Red-Gold Barrier Gate */}
            <g transform="translate(540, 740)">
              <rect x="-440" y="-16" width="880" height="30" rx="10" fill="#DC2626" stroke={GHIBLI_INK} strokeWidth="4" />
              {[-360, -240, -120, 0, 120, 240, 360].map((sx) => (
                <polygon key={sx} points={`${sx},-14 ${sx + 48},-14 ${sx + 26},12 ${sx - 22},12`} fill="#FACC15" />
              ))}
              <rect x="-220" y="-110" width="440" height="82" rx="18" fill="#991B1B" stroke="#FACC15" strokeWidth="5" />
              <text x="0" y="-58" fill="#FFFFFF" fontSize="31" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
                MINIMAL 40 TAHUN
              </text>
              <circle cx="-410" cy="-40" r="18" fill="#EF4444" stroke={GHIBLI_INK} strokeWidth="3" opacity={alarmFlash} />
            </g>

            {/* Age Rejection Card centered at y=410 */}
            <g transform="translate(540, 385)">
              <rect x="-230" y="-88" width="460" height="176" rx="24" fill="#FFFBEB" stroke="#DC2626" strokeWidth="6" />
              <rect x="-210" y="-68" width="420" height="40" rx="10" fill="#0284C7" />
              <text x="0" y="-42" fill="#FFFFFF" fontSize="20" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
                VERIFIKASI KTP CALON
              </text>
              <text x="0" y="22" fill="#0F172A" fontSize="42" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
                USIA: 25 TH
              </text>
              <text x="0" y="66" fill="#DC2626" fontSize="24" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
                {beatIdx >= 1 ? '✖ OTOMATIS GUGUR' : '⚠ SYARAT TIDAK CUKUP'}
              </text>
            </g>
          </g>
        );
      }

      case 'ghibli_menteng_ri2_convoy': {
        const glide = interpolate(beatProgress, [0, 1], [-80, 80]);
        const beaconFlash = Math.sin(frame * 0.45) > 0;
        const flagWave = Math.sin(frame * 0.35) * 6;
        const wheelSpin = (frame * 18) % 360;

        return (
          <g>
            <Sky9x16 uid={uid} frame={frame} tone="day" godRays={true} />
            {/* Menteng trees */}
            <rect x="0" y="760" width="1080" height="160" fill="#BBF7D0" />
            {[120, 960].map((tx, idx) => (
              <g key={idx}>
                <rect x={tx - 24} y="460" width="48" height="380" fill="#78350F" stroke={GHIBLI_INK} strokeWidth="3.5" />
                <circle cx={tx} cy="420" r="145" fill="#16A34A" opacity="0.92" />
                <circle cx={tx + (idx === 0 ? 60 : -60)} cy="460" r="105" fill="#22C55E" opacity="0.9" />
              </g>
            ))}

            {/* Boulevard Road */}
            <rect x="0" y="840" width="1080" height="52" fill="#E2E8F0" stroke={GHIBLI_INK} strokeWidth="3.5" />
            <rect x="0" y="892" width="1080" height="1028" fill="#334155" />
            {[-1, 0, 1, 2, 3].map((idx) => {
              const mx = ((idx * 320 - (frame * 14) % 320) + 1280) % 1280 - 140;
              return <rect key={idx} x={mx} y="1140" width="150" height="14" rx="6" fill="#FACC15" opacity="0.9" />;
            })}

            {/* Facility Highlight Card at Upper Center */}
            <g transform="translate(540, 390)">
              <rect x="-295" y="-92" width="590" height="184" rx="24" fill="rgba(255, 251, 235, 0.95)" stroke="#D97706" strokeWidth="5" />
              <text x="0" y="-36" fill="#B45309" fontSize="24" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
                FASILITAS RESMI NEGARA
              </text>
              <text x="0" y="10" fill="#0F172A" fontSize="32" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
                RUMAH DINAS MENTENG
              </text>
              <text x="0" y="54" fill="#15803D" fontSize="23" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
                GAJI + TUNJANGAN + KAWALAN 24 JAM
              </text>
            </g>

            {/* Paspampres Escort Motorcycle */}
            <g transform={`translate(${790 + glide * 1.1}, 890)`}>
              <ellipse cx="0" cy="110" rx="115" ry="18" fill={GHIBLI_CEL_SHADOW} />
              <circle cx="-62" cy="82" r="32" fill="#0F172A" stroke="#CBD5E1" strokeWidth="5" />
              <circle cx="62" cy="82" r="32" fill="#0F172A" stroke="#CBD5E1" strokeWidth="5" />
              <path d="M -80 42 L 38 18 L 88 62 L -68 78 Z" fill="#F8FAFC" stroke={GHIBLI_INK} strokeWidth="3.5" />
              <rect x="-18" y="-34" width="36" height="64" rx="12" fill="#1E293B" stroke={GHIBLI_INK} strokeWidth="3" />
              <circle cx="4" cy="-56" r="20" fill="#FFFFFF" stroke={GHIBLI_INK} strokeWidth="3" />
              <circle cx="-54" cy="12" r="14" fill={beaconFlash ? '#38BDF8' : '#EF4444'} />
              <rect x="-105" y="-108" width="210" height="36" rx="10" fill="rgba(15,23,42,0.88)" stroke="#38BDF8" strokeWidth="2.5" />
              <text x="0" y="-84" fill="#7DD3FC" fontSize="16" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
                PASPAMPRES GRUP B
              </text>
            </g>

            {/* Flagship Sedan RI 2 */}
            <g transform={`translate(${480 + glide}, 1140)`}>
              <ellipse cx="0" cy="145" rx="340" ry="30" fill={GHIBLI_CEL_SHADOW} />
              <line x1="245" y1="6" x2="245" y2="-74" stroke="#CBD5E1" strokeWidth="5" />
              <path d={`M 245 -72 Q 280 ${-78 + flagWave} 312 -68 L 312 -42 Q 280 -50 245 -42 Z`} fill="#DC2626" stroke={GHIBLI_INK} strokeWidth="2" />
              <path d={`M 245 -42 Q 280 ${-50 + flagWave * 0.7} 312 -42 L 312 -20 Q 280 -26 245 -20 Z`} fill="#FFFFFF" stroke={GHIBLI_INK} strokeWidth="2" />
              <path d="M -210 16 L -140 -84 Q -110 -106 -54 -106 L 86 -106 Q 138 -106 172 -60 L 218 14 Z" fill="#1E293B" stroke={GHIBLI_INK} strokeWidth="5" />
              <path d="M -126 -76 Q -100 -92 -52 -92 L 80 -92 Q 120 -92 148 -52 L 184 8 L -180 8 Z" fill="#BAE6FD" opacity="0.88" stroke="#0F172A" strokeWidth="4" />
              <path d="M -320 22 Q -325 -4 -255 -8 L 260 -4 Q 322 4 328 36 L 328 106 Q 328 122 298 122 L -295 122 Q -322 122 -322 98 Z" fill="#0F172A" stroke={GHIBLI_INK} strokeWidth="5" />
              {[-185, 185].map((wx) => (
                <g key={wx} transform={`translate(${wx}, 115)`}>
                  <circle cx="0" cy="0" r="50" fill="#020617" stroke="#475569" strokeWidth="5" />
                  <circle cx="0" cy="0" r="28" fill="#E2E8F0" stroke="#64748B" strokeWidth="3.5" />
                  <g transform={`rotate(${wheelSpin})`}>
                    <line x1="-22" y1="0" x2="22" y2="0" stroke="#475569" strokeWidth="4" />
                    <line x1="0" y1="-22" x2="0" y2="22" stroke="#475569" strokeWidth="4" />
                  </g>
                </g>
              ))}
              <g transform="translate(0, 56)">
                <rect x="-112" y="-32" width="224" height="64" rx="10" fill="#DC2626" stroke="#FACC15" strokeWidth="5" />
                <text x="0" y="14" fill="#FEF08A" fontSize="40" fontWeight="900" textAnchor="middle" fontFamily="sans-serif" letterSpacing="3">
                  RI 2
                </text>
              </g>
            </g>
          </g>
        );
      }

      case 'ghibli_pecel_lele_security': {
        const scanSweepX = Math.sin(frame * 0.14) * 70;
        const bubbleBob = Math.sin(frame * 0.1) * 8;
        const flashAlpha = beatIdx >= 1 ? Math.max(0, Math.sin(frame * 0.42)) * 0.22 : 0;

        return (
          <g>
            <Sky9x16 uid={uid} frame={frame} tone="sunset" godRays={false} />
            <rect x="0" y="820" width="1080" height="1100" fill="#1E1B4B" opacity="0.55" />
            <rect x="0" y="1140" width="1080" height="780" fill="#334155" />

            {/* Pecel Lele Tent */}
            <g transform="translate(540, 380)">
              <polygon points="-480,-120 480,-120 530,-20 -530,-20" fill="#EA580C" stroke={GHIBLI_INK} strokeWidth="5" />
              <rect x="-465" y="-20" width="930" height="210" fill="#FFFBEB" stroke={GHIBLI_INK} strokeWidth="5" />
              <rect x="-445" y="0" width="890" height="105" rx="10" fill="#DC2626" />
              <text x="0" y="55" fill="#FEF08A" fontSize="46" fontWeight="900" textAnchor="middle" fontFamily="sans-serif" letterSpacing="2">
                PECEL LELE · LAMONGAN
              </text>
              <text x="0" y="92" fill="#FFFFFF" fontSize="20" fontWeight="800" textAnchor="middle" fontFamily="sans-serif">
                STERILISASI RUTE PASPAMPRES AKTIF
              </text>
            </g>

            {/* Floating Digital Footprint Bubble */}
            <g transform={`translate(540, ${675 + bubbleBob})`}>
              <rect x="-250" y="-82" width="500" height="164" rx="24" fill="rgba(255,255,255,0.96)" stroke="#EF4444" strokeWidth="5" />
              <rect x="-220" y="-64" width="440" height="36" rx="10" fill="#DC2626" />
              <text x="0" y="-40" fill="#FFFFFF" fontSize="18" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
                🔍 ARSIP PUBLIK DITEMUKAN
              </text>
              <text x="0" y="14" fill="#0F172A" fontSize="32" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
                JEJAK DIGITAL 2016
              </text>
              <text x="0" y="52" fill="#64748B" fontSize="19" fontWeight="800" textAnchor="middle" fontFamily="sans-serif">
                STATUS ALAY SMP · VIRAL 1 NEGARA
              </text>
            </g>

            {/* Table + Cyan Food Safety Scanner on Right */}
            <g transform="translate(820, 1260)">
              <rect x="-185" y="-12" width="370" height="26" rx="8" fill="#92400E" stroke={GHIBLI_INK} strokeWidth="4" />
              <ellipse cx="0" cy="-18" rx="90" ry="18" fill="#FFFFFF" stroke={GHIBLI_INK} strokeWidth="3.5" />
              <ellipse cx="-16" cy="-24" rx="40" ry="12" fill="#B45309" />
              <g transform={`translate(${scanSweepX}, -100)`}>
                <rect x="-66" y="-80" width="132" height="34" rx="10" fill="#0F172A" stroke="#38BDF8" strokeWidth="3.5" />
                <text x="0" y="-57" fill="#38BDF8" fontSize="15" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
                  FOOD TEST
                </text>
                <polygon points="-22,-46 22,-46 56,82 -56,82" fill="#38BDF8" opacity="0.28" />
              </g>
            </g>

            {/* Yellow Caution Tape */}
            <g transform="translate(0, 1410) rotate(-1.5)">
              <rect x="-30" y="0" width="1140" height="42" fill="#FACC15" stroke={GHIBLI_INK} strokeWidth="4" />
              {[0, 1, 2, 3].map((idx) => (
                <text key={idx} x={85 + idx * 270} y="28" fill="#0F172A" fontSize="21" fontWeight="900" fontFamily="sans-serif">
                  ⚠ AREA STERIL
                </text>
              ))}
            </g>

            {flashAlpha > 0.02 && <rect width="1080" height="1920" fill="#FFFFFF" opacity={flashAlpha} />}
          </g>
        );
      }

      case 'ghibli_situation_room_map': {
        const ribbonOpacity = interpolate(beatProgress, [0.3, 0.44], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
        const ribbonSplit = interpolate(beatProgress, [0.24, 0.44], [0, 85], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
        const caseSpring = spring({
          frame: Math.max(0, Math.round((beatProgress - 0.36) * 65)),
          fps: 30,
          config: { damping: 12, stiffness: 185 },
        });
        const radarRadius = 60 + ((frame * 3.0) % 130);
        const radarAlpha = Math.max(0, 1 - (radarRadius - 60) / 130);

        return (
          <g>
            <Sky9x16 uid={uid} frame={frame} tone="overcast" godRays={true} />
            <rect width="1080" height="1920" fill="#0F172A" opacity="0.65" />

            {/* Command Map Screen */}
            <rect x="65" y="250" width="950" height="450" rx="22" fill="#0F172A" stroke="#D97706" strokeWidth="7" />
            <text x="540" y="315" fill="#FACC15" fontSize="23" fontWeight="900" textAnchor="middle" fontFamily="sans-serif" letterSpacing="2">
              PUSAT KOMANDO DARURAT RI
            </text>
            <g transform="translate(540, 495) scale(0.84)" fill="#38BDF8" stroke="#BAE6FD" strokeWidth="3">
              <path d="M -520 -80 L -430 -115 L -330 20 L -385 75 L -500 -25 Z" opacity="0.86" />
              <path d="M -310 92 L -95 98 L -85 134 L -315 128 Z" opacity="0.92" />
              <path d="M -215 -105 L -65 -120 L -45 20 L -215 35 Z" opacity="0.88" />
              <path d="M 35 -95 L 145 -85 L 105 -15 L 130 55 L 40 30 L 60 -20 Z" opacity="0.88" />
              <path d="M 285 -65 L 495 -25 L 520 82 L 365 88 L 285 20 Z" opacity="0.9" />
              <circle cx="-250" cy="108" r="10" fill="#EF4444" />
              <circle cx="-250" cy="108" r={radarRadius * 0.55} fill="none" stroke="#EF4444" strokeWidth="3.5" opacity={radarAlpha} />
            </g>

            {/* Mahogany Command Table */}
            <polygon points="40,780 1040,780 1080,1920 0,1920" fill="#78350F" stroke={GHIBLI_INK} strokeWidth="6" />
            <polygon points="100,820 980,820 1040,1420 40,1420" fill="#0F172A" stroke="#D97706" strokeWidth="4" />

            {ribbonOpacity > 0.02 && (
              <g transform="translate(540, 1080)" opacity={ribbonOpacity}>
                <path d={`M -300 -14 L ${-12 - ribbonSplit} -14 L ${-22 - ribbonSplit} 22 L -300 22 Z`} fill="#DC2626" stroke="#FEF08A" strokeWidth="3" />
                <path d={`M ${12 + ribbonSplit} -14 L 300 -14 L 300 22 L ${22 + ribbonSplit} 22 Z`} fill="#DC2626" stroke="#FEF08A" strokeWidth="3" />
                <text x="0" y="64" fill="#CBD5E1" fontSize="24" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
                  MITOS: &quot;CUMA GUNTING PITA&quot;
                </text>
              </g>
            )}

            {beatProgress >= 0.34 && (
              <g transform={`translate(540, 1080) scale(${0.75 + 0.25 * caseSpring})`} opacity={Math.min(1, caseSpring * 1.3)}>
                <ellipse cx="0" cy="20" rx="310" ry="68" fill="#EF4444" opacity="0.28" />
                <path d="M -54 -96 L -54 -128 Q 0 -142 54 -128 L 54 -96" fill="none" stroke="#94A3B8" strokeWidth="14" strokeLinecap="round" />
                <rect x="-255" y="-96" width="510" height="205" rx="22" fill="#B91C1C" stroke="#FEF08A" strokeWidth="6" />
                <text x="0" y="-12" fill="#FEF08A" fontSize="36" fontWeight="900" textAnchor="middle" fontFamily="sans-serif" letterSpacing="1.6">
                  SIAGA 1 DETIK
                </text>
                <text x="0" y="34" fill="#FFFFFF" fontSize="26" fontWeight="900" textAnchor="middle" fontFamily="sans-serif" letterSpacing="1.2">
                  PANGLIMA TERTINGGI
                </text>
              </g>
            )}
          </g>
        );
      }

      case 'ghibli_monas_sunset_balcony':
      default: {
        const acceptPulse = 1 + Math.sin(frame * 0.16) * 0.035;
        const rejectPulse = 1 + Math.cos(frame * 0.16) * 0.035;
        return (
          <g>
            <Sky9x16 uid={uid} frame={frame} tone="sunset" godRays={true} />
            {/* Monas & Jakarta Skyline */}
            <g transform="translate(540, 820)">
              <rect x="-540" y="95" width="1080" height="400" fill="#7C2D12" opacity="0.48" />
              <rect x="-95" y="45" width="190" height="55" fill="#7C2D12" opacity="0.72" />
              <polygon points="-22,45 -9,-265 9,-265 22,45" fill="#9A3412" opacity="0.78" />
              <path d="M 0 -312 Q 18 -286 10 -265 L -10 -265 Q -18 -286 0 -312 Z" fill="#FACC15" />
            </g>
            {/* Balcony Terrace */}
            <rect x="0" y="1320" width="1080" height="600" fill="#FDE68A" stroke={GHIBLI_INK} strokeWidth="5" />
            <rect x="0" y="1265" width="1080" height="24" fill="#FFFBEB" stroke={GHIBLI_INK} strokeWidth="4" />

            {/* Side-by-side Choice Buttons above character */}
            <g transform={`translate(285, 480) scale(${beatIdx >= 1 ? acceptPulse : 1})`}>
              <rect x="-205" y="-76" width="410" height="152" rx="30" fill="rgba(6, 95, 70, 0.94)" stroke="#4ADE80" strokeWidth="6" />
              <text x="0" y="-8" fill="#FFFFFF" fontSize="34" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
                TERIMA (RI 2)
              </text>
              <text x="0" y="34" fill="#A7F3D0" fontSize="19" fontWeight="800" textAnchor="middle" fontFamily="sans-serif">
                FASILITAS + KUASA
              </text>
            </g>

            <g transform={`translate(795, 480) scale(${beatIdx >= 1 ? rejectPulse : 1})`}>
              <rect x="-205" y="-76" width="410" height="152" rx="30" fill="rgba(127, 29, 29, 0.94)" stroke="#F87171" strokeWidth="6" />
              <text x="0" y="-8" fill="#FFFFFF" fontSize="36" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
                REJECT
              </text>
              <text x="0" y="34" fill="#FECACA" fontSize="19" fontWeight="800" textAnchor="middle" fontFamily="sans-serif">
                JAGA PRIVASI
              </text>
            </g>
          </g>
        );
      }
    }
  };

  return (
    <svg
      width="1080"
      height="1920"
      viewBox="0 0 1080 1920"
      style={{
        position: 'absolute',
        inset: 0,
        transform: `scale(${zoom})`,
        transformOrigin: 'center center',
      }}
    >
      <GhibliPaperDefs uid={uid} />
      {renderSceneContent()}
      {renderGouachePaperWash(uid)}

      {charSpec && (
        <AditReusableRig
          characterId="mc_adit"
          artStyle="ghibli_cel"
          lightingPreset={
            scene.background === 'ghibli_kos_evening_call' ||
            scene.background === 'ghibli_monas_sunset_balcony'
              ? 'sunset_rim'
              : scene.background === 'ghibli_pecel_lele_security'
              ? 'top_warm'
              : 'sunlit_right'
          }
          actor={{
            characterId: charSpec.presetId,
            artStyle: 'ghibli_cel',
            view: charSpec.view ?? 'front',
            facing: charSpec.facing === 'left' || charSpec.facing === -1 ? -1 : 1,
            x: scene.background === 'ghibli_pecel_lele_security' ? 380 : 540,
            y: 1120,
            scale: 1.38,
            mood: charSpec.mood,
            pose: charSpec.pose,
          }}
          isTalking={isTalking}
          talkFrame={talkFrame}
          beatIdx={beatIdx}
          beatProgress={beatProgress}
          uid={`${uid}_char`}
        />
      )}
    </svg>
  );
};
