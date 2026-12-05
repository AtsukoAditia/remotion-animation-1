import React from 'react';
import { interpolate, spring } from 'remotion';
import { SceneBgProps } from './Act1CityScenes';
import {
  GHIBLI_CEL_SHADOW,
  GHIBLI_INK,
  GhibliCumulus,
  GhibliForegroundFraming,
  GhibliPaperDefs,
  GhibliSkyBackdrop,
  renderGouachePaperWash,
} from './ghibli/GhibliPrimitives';

const PREFIX = 'wp_bg';

const FloatingLeafSet: React.FC<{ frame: number }> = ({ frame }) => (
  <g pointerEvents="none">
    {[0, 1, 2, 3, 4].map((idx) => {
      const lx = ((frame * (3.6 + idx * 0.7) + idx * 380) % 2100) - 90;
      const ly = 190 + idx * 145 + Math.sin(frame * 0.08 + idx * 1.4) * 42;
      const rot = frame * (2.2 + idx * 0.5) + idx * 45;
      return (
        <g key={idx} transform={`translate(${lx}, ${ly}) rotate(${rot})`} opacity={0.82}>
          <path
            d="M -18 0 Q 0 -14 20 0 Q 0 14 -18 0 Z"
            fill={idx % 2 === 0 ? '#4ADE80' : '#22C55E'}
            stroke="#166534"
            strokeWidth="2"
          />
          <line x1="-14" y1="0" x2="14" y2="0" stroke="#DCFCE7" strokeWidth="1.5" />
        </g>
      );
    })}
  </g>
);

const buildKosEveningCall = ({ layer, frame, beatIdx = 0, beatProgress = 0 }: SceneBgProps) => {
  const uid = `${PREFIX}_kos`;
  if (layer === 'far') {
    return (
      <g>
        <GhibliPaperDefs uid={uid} />
        <GhibliSkyBackdrop uid={uid} frame={frame} tone="sunset" godRays={true} />
        {/* Warm dusk rooftops outside the kos window */}
        <path d="M 0 650 L 340 590 L 680 635 L 1060 580 L 1460 620 L 1920 570 L 1920 1080 L 0 1080 Z" fill="#C2410C" opacity="0.32" />
        <path d="M 0 740 L 420 690 L 900 730 L 1380 680 L 1920 725 L 1920 1080 L 0 1080 Z" fill="#7C2D12" opacity="0.36" />
        {renderGouachePaperWash(uid)}
      </g>
    );
  }

  if (layer === 'mid') {
    const vibX = beatIdx === 0 ? Math.sin(frame * 1.8) * 3.5 : Math.sin(frame * 0.5) * 1.0;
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
    const stampScale = interpolate(stampProg, [0, 1], [2.4, 1]);

    return (
      <g>
        {/* Warm Ghibli kos room interior walls + sunlit window frame */}
        <rect x="0" y="0" width="440" height="1080" fill="#FDE68A" opacity="0.92" />
        <rect x="1480" y="0" width="440" height="1080" fill="#FDE68A" opacity="0.92" />
        <rect x="0" y="0" width="1920" height="125" fill="#F59E0B" opacity="0.88" />
        <rect x="0" y="760" width="1920" height="320" fill="#FEF3C7" />
        {/* Window wood casing & center mullion */}
        <rect x="430" y="115" width="1060" height="655" fill="none" stroke="#78350F" strokeWidth="18" rx="6" />
        <line x1="960" y1="115" x2="960" y2="770" stroke="#78350F" strokeWidth="12" />
        <line x1="430" y1="450" x2="1490" y2="450" stroke="#78350F" strokeWidth="10" />
        {/* Cool cel shadow cast under window */}
        <polygon points="440,770 1480,770 1620,1080 300,1080" fill="#FDE047" opacity="0.16" />

        {/* Bookshelf & warm lamp left */}
        <rect x="95" y="250" width="260" height="470" rx="10" fill="#92400E" stroke={GHIBLI_INK} strokeWidth="4" />
        <rect x="115" y="375" width="220" height="16" fill="#78350F" />
        <rect x="115" y="515" width="220" height="16" fill="#78350F" />
        {[0, 1, 2, 3, 4].map((b) => (
          <rect
            key={b}
            x={130 + b * 36}
            y={290 + (b % 2) * 14}
            width="28"
            height={85 - (b % 2) * 14}
            rx="4"
            fill={['#EF4444', '#3B82F6', '#10B981', '#F59E0B', '#6366F1'][b]}
            stroke={GHIBLI_INK}
            strokeWidth="2.5"
          />
        ))}
        {/* Poster on right wall */}
        <rect x="1555" y="240" width="240" height="290" rx="10" fill="#FFFBEB" stroke={GHIBLI_INK} strokeWidth="4" />
        <rect x="1575" y="265" width="200" height="130" rx="6" fill="#38BDF8" />
        <circle cx="1675" cy="330" r="34" fill="#FACC15" />
        <rect x="1585" y="420" width="180" height="14" rx="5" fill="#94A3B8" />
        <rect x="1585" y="450" width="130" height="14" rx="5" fill="#CBD5E1" />

        {/* Wooden kos study desk spanning lower mid */}
        <rect x="120" y="790" width="1680" height="65" rx="12" fill="#B45309" stroke={GHIBLI_INK} strokeWidth="5" />
        <rect x="150" y="855" width="1620" height="225" fill="#92400E" stroke={GHIBLI_INK} strokeWidth="4" />
        <rect x="150" y="855" width="1620" height="22" fill={GHIBLI_CEL_SHADOW} />

        {/* Vibrating Coffee Cup on Left Side of Desk */}
        <g transform={`translate(${355 + vibX * 1.4}, ${770 + vibY})`}>
          <ellipse cx="0" cy="24" rx="64" ry="12" fill={GHIBLI_CEL_SHADOW} />
          <ellipse cx="0" cy="18" rx="54" ry="11" fill="#FFFBEB" stroke={GHIBLI_INK} strokeWidth="3.5" />
          {/* Coffee ripples */}
          <path d="M -32 -40 Q 0 -30 32 -40 L 26 12 Q 0 20 -26 12 Z" fill="#FFFFFF" stroke={GHIBLI_INK} strokeWidth="3.5" />
          <path d="M 30 -32 Q 52 -30 52 -12 Q 52 4 28 2" fill="none" stroke={GHIBLI_INK} strokeWidth="5" />
          <ellipse cx="0" cy="-40" rx="30" ry="7" fill="#78350F" />
          <ellipse
            cx="0"
            cy="-40"
            rx={16 + (frame % 12)}
            ry={3 + (frame % 12) * 0.25}
            fill="none"
            stroke="#FDE68A"
            strokeWidth="2"
            opacity={0.75 - ((frame % 12) / 14)}
          />
          {/* Steam wisps */}
          <path
            d={`M -12 -54 Q ${-22 + Math.sin(frame * 0.14) * 8} -82 -8 -108`}
            fill="none"
            stroke="#FFFBEB"
            strokeWidth="4"
            strokeLinecap="round"
            opacity="0.7"
          />
          <path
            d={`M 10 -56 Q ${22 + Math.cos(frame * 0.12) * 8} -88 8 -118`}
            fill="none"
            stroke="#FFFBEB"
            strokeWidth="4"
            strokeLinecap="round"
            opacity="0.6"
          />
        </g>

        {/* Glowing Hologram Phone Call UI (Right Desk Area, clear of Adit at x=960) */}
        <g transform={`translate(${1460 + vibX}, ${500 + vibY})`}>
          {/* Vibration rings */}
          <rect
            x="-178"
            y="-148"
            width="356"
            height="270"
            rx="28"
            fill="none"
            stroke="#38BDF8"
            strokeWidth="4"
            opacity={ringPulse * 0.55}
            transform={`scale(${1 + 0.04 * Math.sin(frame * 0.24)})`}
          />
          <rect
            x="-166"
            y="-136"
            width="332"
            height="246"
            rx="24"
            fill="rgba(15, 23, 42, 0.88)"
            stroke="#38BDF8"
            strokeWidth="4.5"
          />
          <rect x="-148" y="-118" width="296" height="44" rx="12" fill="rgba(56, 189, 248, 0.2)" />
          <text
            x="0"
            y="-89"
            fill="#7DD3FC"
            fontSize="20"
            fontWeight="900"
            textAnchor="middle"
            fontFamily="sans-serif"
            letterSpacing="1.2"
          >
            PANGGILAN MASUK
          </text>
          {/* Garuda / Crest circle */}
          <circle cx="0" cy="-22" r="36" fill="#FACC15" stroke="#FEF08A" strokeWidth="4" />
          <text x="0" y="-12" fill="#0F172A" fontSize="22" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
            RI 1
          </text>
          <text
            x="0"
            y="42"
            fill="#FFFFFF"
            fontSize="23"
            fontWeight="900"
            textAnchor="middle"
            fontFamily="sans-serif"
          >
            ISTANA NEGARA
          </text>
          <text
            x="0"
            y="72"
            fill="#4ADE80"
            fontSize="19"
            fontWeight="900"
            textAnchor="middle"
            fontFamily="sans-serif"
            opacity={0.55 + 0.45 * Math.sin(frame * 0.22)}
          >
            ● MEMANGGIL...
          </text>

          {/* Beat 2 Red Stamp: DITOLAK HUKUM */}
          {beatIdx >= 1 && (
            <g
              transform={`translate(0, -10) rotate(-11) scale(${stampScale})`}
              opacity={Math.min(1, stampProg * 1.4)}
            >
              <rect
                x="-182"
                y="-54"
                width="364"
                height="108"
                rx="14"
                fill="rgba(185, 28, 28, 0.94)"
                stroke="#FECACA"
                strokeWidth="6"
              />
              <rect
                x="-170"
                y="-42"
                width="340"
                height="84"
                rx="9"
                fill="none"
                stroke="#FCA5A5"
                strokeWidth="3"
                strokeDasharray="10 6"
              />
              <text
                x="0"
                y="12"
                fill="#FFFFFF"
                fontSize="34"
                fontWeight="900"
                textAnchor="middle"
                fontFamily="sans-serif"
                letterSpacing="1.6"
              >
                DITOLAK HUKUM
              </text>
            </g>
          )}
        </g>
      </g>
    );
  }

  return <GhibliForegroundFraming frame={frame} variant="curtain" />;
};

const buildArchiveUudDesk = ({ layer, frame, beatIdx = 0, beatProgress = 0 }: SceneBgProps) => {
  const uid = `${PREFIX}_uud`;
  if (layer === 'far') {
    return (
      <g>
        <GhibliPaperDefs uid={uid} />
        <GhibliSkyBackdrop uid={uid} frame={frame} tone="day" godRays={true} />
        {/* Majestic MPR/DPR Dome Silhouette in the distance outside library window */}
        <g transform="translate(960, 470)">
          <path d="M -290 150 Q 0 -175 290 150 Z" fill="#1E3A8A" opacity="0.28" />
          <path d="M -180 150 Q 0 -95 180 150 Z" fill="#3B82F6" opacity="0.22" />
          <rect x="-340" y="140" width="680" height="120" rx="10" fill="#1E3A8A" opacity="0.24" />
        </g>
        {renderGouachePaperWash(uid)}
      </g>
    );
  }

  if (layer === 'mid') {
    const pageLift = Math.sin(frame * 0.14) * 14;
    const flowReveal1 = beatIdx === 0 ? interpolate(beatProgress, [0.1, 0.65], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : 1;
    const flowReveal2 = beatIdx >= 1 ? interpolate(beatProgress, [0.05, 0.45], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : 0;
    const flowReveal3 = beatIdx >= 1 ? interpolate(beatProgress, [0.35, 0.85], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : 0;

    return (
      <g>
        {/* Warm sunlit wood archive library wall + arched sunlit window */}
        <path d="M 0 0 L 1920 0 L 1920 1080 L 0 1080 Z" fill="#FEF3C7" opacity="0.72" />
        {/* Cut-out arched window view frame */}
        <path
          d="M 520 620 L 520 260 A 440 240 0 0 1 1400 260 L 1400 620 Z"
          fill="none"
          stroke="#78350F"
          strokeWidth="22"
        />
        <rect x="0" y="0" width="520" height="650" fill="#D97706" opacity="0.28" />
        <rect x="1400" y="0" width="520" height="650" fill="#D97706" opacity="0.28" />
        {/* Bookshelves left & right */}
        {[80, 1520].map((bx, side) => (
          <g key={side} transform={`translate(${bx}, 140)`}>
            <rect x="0" y="0" width="320" height="510" rx="10" fill="#92400E" stroke={GHIBLI_INK} strokeWidth="4" />
            {[125, 255, 385].map((sy, rIdx) => (
              <g key={rIdx}>
                <rect x="18" y={sy} width="284" height="14" fill="#78350F" />
                {[0, 1, 2, 3, 4, 5].map((bk) => (
                  <rect
                    key={bk}
                    x={26 + bk * 44}
                    y={sy - 82 + ((bk + rIdx) % 3) * 8}
                    width="34"
                    height={82 - ((bk + rIdx) % 3) * 8}
                    rx="4"
                    fill={['#B91C1C', '#1D4ED8', '#047857', '#B45309', '#4338CA', '#7C2D12'][(bk + rIdx) % 6]}
                    stroke={GHIBLI_INK}
                    strokeWidth="2.5"
                  />
                ))}
              </g>
            ))}
          </g>
        ))}

        {/* Golden Sunlit Mahogany Desk */}
        <rect x="0" y="620" width="1920" height="460" fill="#B45309" stroke={GHIBLI_INK} strokeWidth="5" />
        <rect x="0" y="620" width="1920" height="28" fill="#D97706" />
        <polygon points="560,620 1360,620 1640,1080 280,1080" fill="#FEF08A" opacity="0.22" />

        {/* Open Thick Constitutional Law Book: UUD 1945 · PASAL 8 */}
        <g transform="translate(960, 795)">
          <ellipse cx="0" cy="78" rx="440" ry="44" fill={GHIBLI_CEL_SHADOW} />
          {/* Hard leather cover */}
          <rect x="-405" y="-115" width="810" height="190" rx="14" fill="#7F1D1D" stroke={GHIBLI_INK} strokeWidth="5" />
          {/* Left Page */}
          <path d="M -385 -100 Q -190 -122 0 -92 L 0 58 Q -190 40 -385 58 Z" fill="#FFFBEB" stroke={GHIBLI_INK} strokeWidth="3.5" />
          {/* Right Page */}
          <path d="M 0 -92 Q 190 -122 385 -100 L 385 58 Q 190 40 0 58 Z" fill="#FEF3C7" stroke={GHIBLI_INK} strokeWidth="3.5" />
          {/* Gently fluttering turning page */}
          <path
            d={`M 0 -92 Q 150 ${-135 - Math.abs(pageLift)} 310 ${-108 - pageLift * 0.4} L 310 42 Q 150 32 0 58 Z`}
            fill="#FFFFFF"
            stroke="#94A3B8"
            strokeWidth="2.5"
            opacity="0.88"
          />
          {/* Left page title */}
          <text x="-195" y="-56" fill="#991B1B" fontSize="34" fontWeight="900" textAnchor="middle" fontFamily="serif">
            UUD 1945
          </text>
          <text x="-195" y="-16" fill="#1E293B" fontSize="27" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
            PASAL 8 AYAT (2)
          </text>
          <line x1="-320" y1="8" x2="-70" y2="8" stroke="#D97706" strokeWidth="4" />
          <text x="-195" y="34" fill="#475569" fontSize="18" fontWeight="800" textAnchor="middle" fontFamily="sans-serif">
            MEKANISME KEKOSONGAN WAPRES
          </text>
          {/* Right page lines */}
          {[-56, -28, 0, 28].map((ly, idx) => (
            <rect key={idx} x="52" y={ly} width={idx === 3 ? 210 : 280} height="12" rx="4" fill="#CBD5E1" />
          ))}
        </g>

        {/* Animated Constitutional Flow Hologram above the book */}
        <g transform="translate(960, 415)">
          {/* Node 1: PRESIDEN */}
          <g transform={`translate(-460, 0) scale(${0.8 + 0.2 * flowReveal1})`} opacity={flowReveal1}>
            <rect x="-155" y="-58" width="310" height="116" rx="20" fill="#FFFBEB" stroke="#D97706" strokeWidth="5" />
            <text x="0" y="-10" fill="#92400E" fontSize="20" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
              LANGKAH 1
            </text>
            <text x="0" y="28" fill="#0F172A" fontSize="32" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
              PRESIDEN
            </text>
          </g>

          {/* Arrow 1 -> 2 */}
          <g opacity={flowReveal2}>
            <line x1="-295" y1="0" x2="-175" y2="0" stroke="#FACC15" strokeWidth="8" strokeLinecap="round" />
            <polygon points="-175,-16 -140,0 -175,16" fill="#FACC15" />
          </g>

          {/* Node 2: 2 CALON */}
          <g transform={`translate(0, 0) scale(${0.8 + 0.2 * flowReveal2})`} opacity={flowReveal2}>
            <rect x="-140" y="-58" width="280" height="116" rx="20" fill="#FEF2F2" stroke="#DC2626" strokeWidth="5" />
            <text x="0" y="-10" fill="#991B1B" fontSize="20" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
              USULAN WAJIB
            </text>
            <text x="0" y="28" fill="#DC2626" fontSize="33" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
              2 CALON
            </text>
          </g>

          {/* Arrow 2 -> 3 */}
          <g opacity={flowReveal3}>
            <line x1="150" y1="0" x2="255" y2="0" stroke="#FACC15" strokeWidth="8" strokeLinecap="round" />
            <polygon points="255,-16 290,0 255,16" fill="#FACC15" />
          </g>

          {/* Node 3: SIDANG MPR */}
          <g transform={`translate(475, 0) scale(${0.8 + 0.2 * flowReveal3})`} opacity={flowReveal3}>
            <rect x="-175" y="-66" width="350" height="132" rx="20" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="5" />
            <text x="0" y="-20" fill="#1E40AF" fontSize="20" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
              PENENTU AKHIR
            </text>
            <text x="0" y="16" fill="#0F172A" fontSize="30" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
              SIDANG MPR
            </text>
            <text x="0" y="48" fill="#D97706" fontSize="21" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
              MAX 60 HARI
            </text>
          </g>
        </g>
      </g>
    );
  }

  return <GhibliForegroundFraming frame={frame} variant="foliage" />;
};

const buildPalaceAgeGate = ({ layer, frame, beatIdx = 0 }: SceneBgProps) => {
  const uid = `${PREFIX}_age`;
  if (layer === 'far') {
    return (
      <g>
        <GhibliPaperDefs uid={uid} />
        <GhibliSkyBackdrop uid={uid} frame={frame} tone="day" godRays={true} />
        {/* Lush green Monas/Merdeka park tree line */}
        <path
          d="M 0 670 Q 240 570 480 650 Q 740 550 980 640 Q 1260 560 1560 650 Q 1740 580 1920 645 L 1920 1080 L 0 1080 Z"
          fill="#15803D"
          opacity="0.65"
        />
        {renderGouachePaperWash(uid)}
      </g>
    );
  }

  if (layer === 'mid') {
    const alarmFlash = 0.65 + 0.35 * Math.abs(Math.sin(frame * 0.22));
    return (
      <g>
        {/* Istana Merdeka white classical palace facade */}
        <g transform="translate(960, 420)">
          <rect x="-460" y="30" width="920" height="260" fill="#FFFDF9" stroke={GHIBLI_INK} strokeWidth="4" />
          <polygon points="-290,30 0,-75 290,30" fill="#FFFBEB" stroke={GHIBLI_INK} strokeWidth="4" />
          <circle cx="0" cy="-18" r="26" fill="#FACC15" stroke={GHIBLI_INK} strokeWidth="3" />
          {/* Columns */}
          {[-230, -140, -50, 50, 140, 230].map((cx) => (
            <rect key={cx} x={cx - 14} y="30" width="28" height="255" fill="#F1F5F9" stroke="#64748B" strokeWidth="2.5" />
          ))}
        </g>

        {/* Sunlit courtyard ground */}
        <rect x="0" y="700" width="1920" height="380" fill="#E2E8F0" />
        <rect x="0" y="700" width="1920" height="24" fill="#CBD5E1" />
        {/* White palace iron fence left & right */}
        <rect x="0" y="545" width="440" height="170" fill="#F8FAFC" stroke={GHIBLI_INK} strokeWidth="4" />
        <rect x="1480" y="545" width="440" height="170" fill="#F8FAFC" stroke={GHIBLI_INK} strokeWidth="4" />
        {[80, 170, 260, 350, 1570, 1660, 1750, 1840].map((px) => (
          <rect key={px} x={px} y="505" width="22" height="210" rx="4" fill="#FFFFFF" stroke={GHIBLI_INK} strokeWidth="3" />
        ))}

        {/* Red-Gold Constitutional Barrier Gate across entrance */}
        <g transform="translate(960, 570)">
          {/* Gate Pillars */}
          <rect x="-540" y="-120" width="64" height="270" rx="8" fill="#FFFBEB" stroke={GHIBLI_INK} strokeWidth="4.5" />
          <rect x="476" y="-120" width="64" height="270" rx="8" fill="#FFFBEB" stroke={GHIBLI_INK} strokeWidth="4.5" />
          {/* Barrier Boom Pole */}
          <rect x="-480" y="-18" width="960" height="32" rx="10" fill="#DC2626" stroke={GHIBLI_INK} strokeWidth="4" />
          {[-420, -280, -140, 0, 140, 280, 420].map((sx) => (
            <polygon
              key={sx}
              points={`${sx},-16 ${sx + 56},-16 ${sx + 32},12 ${sx - 24},12`}
              fill="#FACC15"
            />
          ))}
          {/* Sign hanging on barrier */}
          <g transform="translate(185, -108)">
            <rect x="-215" y="-42" width="430" height="84" rx="16" fill="#991B1B" stroke="#FACC15" strokeWidth="5" />
            <text
              x="0"
              y="11"
              fill="#FFFFFF"
              fontSize="31"
              fontWeight="900"
              textAnchor="middle"
              fontFamily="sans-serif"
              letterSpacing="1.1"
            >
              MINIMAL 40 TAHUN
            </text>
          </g>
          {/* Flashing red beacon on pillar */}
          <circle cx="-508" cy="-136" r="20" fill="#EF4444" stroke={GHIBLI_INK} strokeWidth="3.5" opacity={alarmFlash} />
        </g>

        {/* Big Floating Rejection Card on Right (clear of Adit at x=860) */}
        <g transform="translate(1485, 365)">
          <rect
            x="-210"
            y="-98"
            width="420"
            height="196"
            rx="24"
            fill="#FFFBEB"
            stroke="#DC2626"
            strokeWidth="6"
          />
          <rect x="-190" y="-78" width="380" height="44" rx="10" fill="#0284C7" />
          <text x="0" y="-49" fill="#FFFFFF" fontSize="21" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
            VERIFIKASI KTP CALON
          </text>
          <text x="0" y="22" fill="#0F172A" fontSize="42" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
            USIA: 25 TH
          </text>
          <text
            x="0"
            y="68"
            fill="#DC2626"
            fontSize="24"
            fontWeight="900"
            textAnchor="middle"
            fontFamily="sans-serif"
          >
            {beatIdx >= 1 ? '✖ OTOMATIS GUGUR' : '⚠ SYARAT TIDAK CUKUP'}
          </text>
        </g>
      </g>
    );
  }

  return <GhibliForegroundFraming frame={frame} variant="foliage" />;
};

const buildMentengRi2Convoy = ({ layer, frame, beatProgress = 0 }: SceneBgProps) => {
  const uid = `${PREFIX}_menteng`;
  if (layer === 'far') {
    return (
      <g>
        <GhibliPaperDefs uid={uid} />
        <GhibliSkyBackdrop uid={uid} frame={frame} tone="day" godRays={true} />
        {/* Warm colonial heritage villa rooflines & distant Menteng park */}
        <path d="M 0 600 L 1920 600 L 1920 1080 L 0 1080 Z" fill="#BBF7D0" />
        <g transform="translate(120, 420)">
          <rect x="0" y="65" width="420" height="170" fill="#FFFBEB" stroke={GHIBLI_INK} strokeWidth="3.5" />
          <polygon points="-25,70 210,-15 445,70" fill="#C2410C" stroke={GHIBLI_INK} strokeWidth="3.5" />
          <rect x="160" y="135" width="100" height="100" fill="#92400E" />
        </g>
        <g transform="translate(1290, 405)">
          <rect x="0" y="65" width="470" height="185" fill="#FEF3C7" stroke={GHIBLI_INK} strokeWidth="3.5" />
          <polygon points="-25,70 235,-25 495,70" fill="#B45309" stroke={GHIBLI_INK} strokeWidth="3.5" />
          <rect x="70" y="110" width="75" height="75" fill="#BAE6FD" stroke={GHIBLI_INK} strokeWidth="3" />
          <rect x="195" y="110" width="75" height="75" fill="#BAE6FD" stroke={GHIBLI_INK} strokeWidth="3" />
          <rect x="320" y="110" width="75" height="75" fill="#BAE6FD" stroke={GHIBLI_INK} strokeWidth="3" />
        </g>
        {renderGouachePaperWash(uid)}
      </g>
    );
  }

  if (layer === 'mid') {
    const glide = interpolate(beatProgress, [0, 1], [-120, 110]);
    const beaconFlash = Math.sin(frame * 0.45) > 0;
    const flagWave = Math.sin(frame * 0.35) * 6;
    const wheelSpin = (frame * 18) % 360;

    return (
      <g>
        {/* Lush Menteng tree trunks & canopies framing the boulevard */}
        {[170, 560, 1380, 1770].map((tx, idx) => (
          <g key={idx}>
            <rect x={tx - 24} y="320" width="48" height="390" fill="#78350F" stroke={GHIBLI_INK} strokeWidth="3.5" />
            <circle cx={tx} cy="295" r="145" fill="#16A34A" opacity="0.92" />
            <circle cx={tx - 65} cy="330" r="95" fill="#22C55E" opacity="0.9" />
            <circle cx={tx + 65} cy="335" r="102" fill="#15803D" opacity="0.88" />
          </g>
        ))}

        {/* Boulevard Road & Sunlit Sidewalk */}
        <rect x="0" y="675" width="1920" height="58" fill="#E2E8F0" stroke={GHIBLI_INK} strokeWidth="3.5" />
        <rect x="0" y="730" width="1920" height="350" fill="#334155" />
        <rect x="0" y="730" width="1920" height="16" fill="#475569" />
        {/* Moving dashed road lane markings */}
        {[-1, 0, 1, 2, 3, 4, 5].map((idx) => {
          const mx = ((idx * 340 - (frame * 14) % 340) + 1920) % 2100 - 150;
          return <rect key={idx} x={mx} y="895" width="160" height="14" rx="6" fill="#FACC15" opacity="0.9" />;
        })}

        {/* Paspampres Grup B Motorcycle Outrider (Leading on Right) */}
        <g transform={`translate(${1465 + glide * 1.15}, 810)`}>
          <ellipse cx="0" cy="112" rx="125" ry="18" fill={GHIBLI_CEL_SHADOW} />
          {/* Wheels */}
          <circle cx="-68" cy="84" r="34" fill="#0F172A" stroke="#CBD5E1" strokeWidth="5" />
          <circle cx="68" cy="84" r="34" fill="#0F172A" stroke="#CBD5E1" strokeWidth="5" />
          {/* White escort fairing */}
          <path d="M -85 45 L 40 20 L 92 65 L -72 82 Z" fill="#F8FAFC" stroke={GHIBLI_INK} strokeWidth="3.5" />
          <rect x="20" y="16" width="52" height="14" rx="4" fill="#1D4ED8" />
          {/* Escort Rider */}
          <rect x="-18" y="-36" width="38" height="68" rx="12" fill="#1E293B" stroke={GHIBLI_INK} strokeWidth="3" />
          <circle cx="4" cy="-58" r="22" fill="#FFFFFF" stroke={GHIBLI_INK} strokeWidth="3" />
          <rect x="8" y="-66" width="18" height="14" rx="4" fill="#0F172A" />
          {/* Flashing blue-red escort beacon */}
          <circle cx="-58" cy="12" r="14" fill={beaconFlash ? '#38BDF8' : '#EF4444'} />
          <circle
            cx="-58"
            cy="12"
            r="26"
            fill={beaconFlash ? 'rgba(56,189,248,0.38)' : 'rgba(239,68,68,0.38)'}
          />
          <rect x="-98" y="-110" width="196" height="36" rx="10" fill="rgba(15,23,42,0.88)" stroke="#38BDF8" strokeWidth="2.5" />
          <text x="0" y="-86" fill="#7DD3FC" fontSize="15" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
            PASPAMPRES GRUP B
          </text>
        </g>

        {/* Flagship Black Sedan "RI 2" */}
        <g transform={`translate(${790 + glide}, 785)`}>
          <ellipse cx="0" cy="145" rx="355" ry="30" fill={GHIBLI_CEL_SHADOW} />
          {/* Official Flag on Front Right Hood Fender */}
          <line x1="255" y1="6" x2="255" y2="-76" stroke="#CBD5E1" strokeWidth="5" />
          <path d={`M 255 -74 Q 290 ${-80 + flagWave} 324 -70 L 324 -44 Q 290 -52 255 -44 Z`} fill="#DC2626" stroke={GHIBLI_INK} strokeWidth="2" />
          <path d={`M 255 -44 Q 290 ${-52 + flagWave * 0.7} 324 -44 L 324 -22 Q 290 -28 255 -22 Z`} fill="#FFFFFF" stroke={GHIBLI_INK} strokeWidth="2" />

          {/* Sedan Cabin & Body */}
          <path
            d="M -215 16 L -145 -86 Q -115 -108 -58 -108 L 88 -108 Q 140 -108 175 -62 L 222 14 Z"
            fill="#1E293B"
            stroke={GHIBLI_INK}
            strokeWidth="5"
          />
          <path
            d="M -130 -78 Q -105 -94 -55 -94 L 82 -94 Q 124 -94 152 -54 L 188 8 L -185 8 Z"
            fill="#BAE6FD"
            opacity="0.88"
            stroke="#0F172A"
            strokeWidth="4"
          />
          <path
            d="M -330 22 Q -335 -4 -265 -8 L 270 -4 Q 332 4 338 36 L 338 106 Q 338 122 308 122 L -305 122 Q -332 122 -332 98 Z"
            fill="#0F172A"
            stroke={GHIBLI_INK}
            strokeWidth="5"
          />
          <path d="M -300 8 Q -110 -6 225 6 L 295 26 L -290 26 Z" fill="#334155" opacity="0.85" />
          {/* Headlights */}
          <ellipse cx="316" cy="46" rx="18" ry="12" fill="#FEF08A" />
          {/* Spinning Wheels */}
          {[-195, 195].map((wx) => (
            <g key={wx} transform={`translate(${wx}, 115)`}>
              <circle cx="0" cy="0" r="52" fill="#020617" stroke="#475569" strokeWidth="5" />
              <circle cx="0" cy="0" r="30" fill="#E2E8F0" stroke="#64748B" strokeWidth="3.5" />
              <g transform={`rotate(${wheelSpin})`}>
                <line x1="-24" y1="0" x2="24" y2="0" stroke="#475569" strokeWidth="4" />
                <line x1="0" y1="-24" x2="0" y2="24" stroke="#475569" strokeWidth="4" />
              </g>
            </g>
          ))}

          {/* Highlighted License Plate: RI 2 */}
          <g transform="translate(0, 56)">
            <rect x="-112" y="-32" width="224" height="64" rx="10" fill="#DC2626" stroke="#FACC15" strokeWidth="5" />
            <text
              x="0"
              y="14"
              fill="#FEF08A"
              fontSize="40"
              fontWeight="900"
              textAnchor="middle"
              fontFamily="sans-serif"
              letterSpacing="3"
            >
              RI 2
            </text>
          </g>
        </g>

        {/* Facility Highlight Callout Card at Upper-Left/Center */}
        <g transform="translate(470, 290)">
          <rect
            x="-255"
            y="-85"
            width="510"
            height="170"
            rx="22"
            fill="rgba(255, 251, 235, 0.94)"
            stroke="#D97706"
            strokeWidth="5"
          />
          <text x="0" y="-32" fill="#B45309" fontSize="22" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
            FASILITAS RESMI NEGARA
          </text>
          <text x="0" y="10" fill="#0F172A" fontSize="28" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
            RUMAH DINAS MENTENG
          </text>
          <text x="0" y="50" fill="#15803D" fontSize="22" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
            GAJI + TUNJANGAN + KAWALAN 24 JAM
          </text>
        </g>
      </g>
    );
  }

  return (
    <g>
      <GhibliForegroundFraming frame={frame} variant="foliage" />
      <FloatingLeafSet frame={frame} />
    </g>
  );
};

const buildPecelLeleSecurity = ({ layer, frame, beatIdx = 0 }: SceneBgProps) => {
  const uid = `${PREFIX}_pecel`;
  if (layer === 'far') {
    return (
      <g>
        <GhibliPaperDefs uid={uid} />
        <GhibliSkyBackdrop uid={uid} frame={frame} tone="sunset" godRays={false} />
        {/* Twilight city silhouettes */}
        <rect x="0" y="540" width="1920" height="540" fill="#1E1B4B" opacity="0.52" />
        <path
          d="M 0 610 L 180 610 L 180 490 L 340 490 L 340 610 L 580 610 L 580 430 L 760 430 L 760 610 L 1180 610 L 1180 460 L 1380 460 L 1380 610 L 1640 610 L 1640 520 L 1920 520 L 1920 1080 L 0 1080 Z"
          fill="#0F172A"
          opacity="0.7"
        />
        {renderGouachePaperWash(uid)}
      </g>
    );
  }

  if (layer === 'mid') {
    const scanSweepX = Math.sin(frame * 0.14) * 95;
    const bubbleBob = Math.sin(frame * 0.1) * 10;
    const flashAlpha =
      beatIdx >= 1 ? Math.max(0, Math.sin(frame * 0.42)) * 0.25 : 0;

    return (
      <g>
        {/* Warm asphalt street floor */}
        <rect x="0" y="720" width="1920" height="360" fill="#334155" />
        <rect x="0" y="720" width="1920" height="18" fill="#1E293B" />

        {/* Classic Orange-Red Pecel Lele Street Tent */}
        <g transform="translate(960, 415)">
          {/* Tent Roof */}
          <polygon points="-700,-185 700,-185 780,-65 -780,-65" fill="#EA580C" stroke={GHIBLI_INK} strokeWidth="5" />
          {/* Painted Canvas Banner */}
          <rect x="-680" y="-65" width="1360" height="365" fill="#FFFBEB" stroke={GHIBLI_INK} strokeWidth="5" />
          <rect x="-660" y="-45" width="1320" height="125" rx="10" fill="#DC2626" />
          <text
            x="0"
            y="18"
            fill="#FEF08A"
            fontSize="60"
            fontWeight="900"
            textAnchor="middle"
            fontFamily="sans-serif"
            letterSpacing="3"
          >
            PECEL LELE · LAMONGAN
          </text>
          <text x="0" y="56" fill="#FFFFFF" fontSize="24" fontWeight="800" textAnchor="middle" fontFamily="sans-serif">
            STERILISASI RUTE PASPAMPRES AKTIF
          </text>
          {/* Hanging warm bulb */}
          <line x1="-380" y1="-185" x2="-380" y2="-110" stroke="#0F172A" strokeWidth="4" />
          <circle cx="-380" cy="-98" r="18" fill="#FEF08A" />
          <circle cx="-380" cy="-98" r="56" fill="#FACC15" opacity="0.22" />
        </g>

        {/* Wooden dining table on right side with Pecel Lele Plate + Cyan Food Scanner */}
        <g transform="translate(1365, 765)">
          <rect x="-250" y="-12" width="500" height="28" rx="8" fill="#92400E" stroke={GHIBLI_INK} strokeWidth="4" />
          <rect x="-215" y="16" width="28" height="210" fill="#78350F" stroke={GHIBLI_INK} strokeWidth="3.5" />
          <rect x="187" y="16" width="28" height="210" fill="#78350F" stroke={GHIBLI_INK} strokeWidth="3.5" />
          {/* Plate & Pecel Lele */}
          <ellipse cx="0" cy="-18" rx="115" ry="20" fill="#FFFFFF" stroke={GHIBLI_INK} strokeWidth="3.5" />
          <ellipse cx="-18" cy="-24" rx="48" ry="14" fill="#B45309" />
          <circle cx="48" cy="-22" r="16" fill="#EF4444" />
          <circle cx="24" cy="-26" r="18" fill="#22C55E" />

          {/* Cyan Food Safety Scanner Beam */}
          <g transform={`translate(${scanSweepX}, -105)`}>
            <rect x="-72" y="-85" width="144" height="36" rx="10" fill="#0F172A" stroke="#38BDF8" strokeWidth="3.5" />
            <text x="0" y="-61" fill="#38BDF8" fontSize="16" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
              FOOD TEST
            </text>
            <polygon points="-24,-49 24,-49 62,88 -62,88" fill="#38BDF8" opacity="0.28" />
            <line x1="-62" y1="88" x2="62" y2="88" stroke="#7DD3FC" strokeWidth="4" />
          </g>
        </g>

        {/* Yellow Paspampres Caution Tape framing foreground edge of tent */}
        <g transform="translate(0, 885) rotate(-2)">
          <rect x="-40" y="0" width="2000" height="44" fill="#FACC15" stroke={GHIBLI_INK} strokeWidth="4" />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((idx) => (
            <text
              key={idx}
              x={95 + idx * 255}
              y="30"
              fill="#0F172A"
              fontSize="21"
              fontWeight="900"
              fontFamily="sans-serif"
            >
              ⚠ AREA STERIL
            </text>
          ))}
        </g>

        {/* Floating Social Media Bubble: JEJAK DIGITAL 2016 */}
        <g transform={`translate(390, ${410 + bubbleBob})`}>
          <rect
            x="-210"
            y="-92"
            width="420"
            height="168"
            rx="24"
            fill="rgba(255, 255, 255, 0.96)"
            stroke="#EF4444"
            strokeWidth="5"
          />
          <polygon points="-30,76 10,76 -15,108" fill="rgba(255,255,255,0.96)" stroke="#EF4444" strokeWidth="4" />
          <rect x="-184" y="-72" width="368" height="36" rx="10" fill="#DC2626" />
          <text x="0" y="-47" fill="#FFFFFF" fontSize="18" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
            🔍 ARSIP PUBLIK DITEMUKAN
          </text>
          <text x="0" y="4" fill="#0F172A" fontSize="30" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
            JEJAK DIGITAL 2016
          </text>
          <text x="0" y="44" fill="#64748B" fontSize="19" fontWeight="800" textAnchor="middle" fontFamily="sans-serif">
            STATUS ALAY SMP · VIRAL 1 NEGARA
          </text>
        </g>

        {flashAlpha > 0.02 && (
          <rect x="0" y="0" width="1920" height="1080" fill="#FFFFFF" opacity={flashAlpha} />
        )}
      </g>
    );
  }

  return <GhibliForegroundFraming frame={frame} variant="railing" />;
};

const buildSituationRoomMap = ({ layer, frame, beatProgress = 0 }: SceneBgProps) => {
  const uid = `${PREFIX}_sitroom`;
  if (layer === 'far') {
    return (
      <g>
        <GhibliPaperDefs uid={uid} />
        <GhibliSkyBackdrop uid={uid} frame={frame} tone="overcast" godRays={true} />
        <rect x="0" y="0" width="1920" height="1080" fill="#1E293B" opacity="0.62" />
        {/* Subtle warm wood wall paneling behind command center */}
        <rect x="0" y="640" width="1920" height="440" fill="#451A03" opacity="0.58" />
        {renderGouachePaperWash(uid)}
      </g>
    );
  }

  if (layer === 'mid') {
    // Transition from Gunting Pita (0..0.32) -> Crack/Split (0.32..0.46) -> Red Briefcase Siaga 1 Detik (0.46..1)
    const ribbonOpacity = interpolate(beatProgress, [0.3, 0.44], [1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    const ribbonSplit = interpolate(beatProgress, [0.24, 0.44], [0, 95], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    const caseSpring = spring({
      frame: Math.max(0, Math.round((beatProgress - 0.36) * 65)),
      fps: 30,
      config: { damping: 12, stiffness: 185 },
    });
    const radarRadius = 85 + ((frame * 3.2) % 160);
    const radarAlpha = Math.max(0, 1 - (radarRadius - 85) / 160);

    return (
      <g>
        {/* Warm Situation Room Command Wall */}
        <rect x="210" y="130" width="1500" height="470" rx="18" fill="#0F172A" stroke="#D97706" strokeWidth="8" />
        <rect x="235" y="155" width="1450" height="420" rx="12" fill="#1E293B" />
        {/* Tactical Header */}
        <text
          x="960"
          y="214"
          fill="#FACC15"
          fontSize="26"
          fontWeight="900"
          textAnchor="middle"
          fontFamily="sans-serif"
          letterSpacing="3"
        >
          PUSAT KOMANDO DARURAT · REPUBLIK INDONESIA
        </text>
        {/* Stylized glowing Kepulauan Nusantara map */}
        <g transform="translate(960, 395)" fill="#38BDF8" stroke="#BAE6FD" strokeWidth="3">
          {/* Sumatra */}
          <path d="M -520 -80 L -430 -115 L -330 20 L -385 75 L -500 -25 Z" opacity="0.86" />
          {/* Java */}
          <path d="M -310 92 L -95 98 L -85 134 L -315 128 Z" opacity="0.92" />
          {/* Kalimantan */}
          <path d="M -215 -105 L -65 -120 L -45 20 L -215 35 Z" opacity="0.88" />
          {/* Sulawesi */}
          <path d="M 35 -95 L 145 -85 L 105 -15 L 130 55 L 40 30 L 60 -20 Z" opacity="0.88" />
          {/* Bali / Nusa Tenggara */}
          <path d="M -55 112 L 155 118 L 155 138 L -55 134 Z" opacity="0.82" />
          {/* Papua */}
          <path d="M 285 -65 L 495 -25 L 520 82 L 365 88 L 285 20 Z" opacity="0.9" />
          {/* Radar pulse centered over Jakarta */}
          <circle cx="-250" cy="108" r="10" fill="#EF4444" />
          <circle
            cx="-250"
            cy="108"
            r={radarRadius * 0.55}
            fill="none"
            stroke="#EF4444"
            strokeWidth="3.5"
            opacity={radarAlpha}
          />
        </g>

        {/* Mahogany Situation Table */}
        <polygon points="180,665 1740,665 1900,1080 20,1080" fill="#78350F" stroke={GHIBLI_INK} strokeWidth="6" />
        <polygon points="290,700 1630,700 1760,1020 160,1020" fill="#0F172A" stroke="#D97706" strokeWidth="4" />
        {/* Warm glow reflection */}
        <ellipse cx="960" cy="835" rx="520" ry="95" fill="#F59E0B" opacity="0.16" />

        {/* Phase A: Ceremonial Ribbon & Scissors cracking */}
        {ribbonOpacity > 0.02 && (
          <g transform="translate(960, 825)" opacity={ribbonOpacity}>
            <path d={`M -340 -14 L ${-12 - ribbonSplit} -14 L ${-22 - ribbonSplit} 22 L -340 22 Z`} fill="#DC2626" stroke="#FEF08A" strokeWidth="3" />
            <path d={`M ${12 + ribbonSplit} -14 L 340 -14 L 340 22 L ${22 + ribbonSplit} 22 Z`} fill="#DC2626" stroke="#FEF08A" strokeWidth="3" />
            <text x="0" y="64" fill="#CBD5E1" fontSize="22" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
              MITOS: &quot;CUMA GUNTING PITA&quot;
            </text>
          </g>
        )}

        {/* Phase B: Red Protocol Briefcase (SIAGA 1 DETIK · PANGLIMA TERTINGGI) */}
        {beatProgress >= 0.34 && (
          <g transform={`translate(960, 820) scale(${0.7 + 0.3 * caseSpring})`} opacity={Math.min(1, caseSpring * 1.3)}>
            {/* Crimson glowing aura */}
            <ellipse cx="0" cy="18" rx="330" ry="74" fill="#EF4444" opacity="0.28" />
            {/* Briefcase handle */}
            <path d="M -54 -96 L -54 -128 Q 0 -142 54 -128 L 54 -96" fill="none" stroke="#94A3B8" strokeWidth="14" strokeLinecap="round" />
            {/* Briefcase body */}
            <rect x="-255" y="-96" width="510" height="205" rx="22" fill="#B91C1C" stroke="#FEF08A" strokeWidth="6" />
            <rect x="-235" y="-76" width="470" height="165" rx="14" fill="#991B1B" />
            {/* Silver clasps */}
            <rect x="-155" y="-102" width="38" height="22" rx="4" fill="#E2E8F0" stroke="#0F172A" strokeWidth="2.5" />
            <rect x="117" y="-102" width="38" height="22" rx="4" fill="#E2E8F0" stroke="#0F172A" strokeWidth="2.5" />
            {/* Labels */}
            <text
              x="0"
              y="-14"
              fill="#FEF08A"
              fontSize="36"
              fontWeight="900"
              textAnchor="middle"
              fontFamily="sans-serif"
              letterSpacing="1.6"
            >
              SIAGA 1 DETIK
            </text>
            <text
              x="0"
              y="32"
              fill="#FFFFFF"
              fontSize="26"
              fontWeight="900"
              textAnchor="middle"
              fontFamily="sans-serif"
              letterSpacing="1.2"
            >
              PANGLIMA TERTINGGI
            </text>
          </g>
        )}
      </g>
    );
  }

  return <GhibliForegroundFraming frame={frame} variant="railing" />;
};

const buildMonasSunsetBalcony = ({ layer, frame, beatIdx = 0 }: SceneBgProps) => {
  const uid = `${PREFIX}_monas`;
  if (layer === 'far') {
    return (
      <g>
        <GhibliPaperDefs uid={uid} />
        <GhibliSkyBackdrop uid={uid} frame={frame} tone="sunset" godRays={true} />
        <GhibliCumulus x={310 + Math.sin(frame * 0.02) * 18} y={240} scale={0.95} tone="sunset" />
        {/* Jakarta Skyline & Iconic Monas Silhouette */}
        <g transform="translate(960, 620)">
          <rect x="-960" y="95" width="1920" height="365" fill="#7C2D12" opacity="0.48" />
          {[-760, -610, -470, -290, 260, 440, 610, 790].map((bx, idx) => (
            <rect
              key={idx}
              x={bx}
              y={-35 - (idx % 3) * 42}
              width={92 + (idx % 2) * 28}
              height={165 + (idx % 3) * 42}
              fill="#9A3412"
              opacity="0.52"
            />
          ))}
          {/* Monas Tower */}
          <rect x="-105" y="45" width="210" height="60" fill="#7C2D12" opacity="0.72" />
          <polygon points="-24,45 -10,-285 10,-285 24,45" fill="#9A3412" opacity="0.78" />
          <rect x="-46" y="18" width="92" height="28" fill="#7C2D12" opacity="0.78" />
          {/* Golden Flame of Monas */}
          <path d="M 0 -335 Q 20 -308 12 -285 L -12 -285 Q -20 -308 0 -335 Z" fill="#FACC15" />
          <circle cx="0" cy="-308" r="32" fill="#FEF08A" opacity="0.35" />
        </g>
        {renderGouachePaperWash(uid)}
      </g>
    );
  }

  if (layer === 'mid') {
    const acceptPulse = 1 + Math.sin(frame * 0.16) * 0.035;
    const rejectPulse = 1 + Math.cos(frame * 0.16) * 0.035;

    return (
      <g>
        {/* Warm limestone balcony terrace */}
        <rect x="0" y="750" width="1920" height="330" fill="#FDE68A" stroke={GHIBLI_INK} strokeWidth="5" />
        <rect x="0" y="750" width="1920" height="24" fill="#F59E0B" />
        {/* Balcony stone balustrade */}
        <rect x="0" y="690" width="1920" height="26" fill="#FFFBEB" stroke={GHIBLI_INK} strokeWidth="4" />
        {[120, 320, 520, 720, 1200, 1400, 1600, 1800].map((px) => (
          <rect key={px} x={px - 14} y="716" width="28" height="44" fill="#FEF3C7" stroke={GHIBLI_INK} strokeWidth="3" />
        ))}

        {/* Interactive Choice Button Left: TERIMA (RI 2) */}
        <g transform={`translate(375, 445) scale(${beatIdx >= 1 ? acceptPulse : 1})`}>
          <rect
            x="-230"
            y="-78"
            width="460"
            height="156"
            rx="34"
            fill="rgba(6, 95, 70, 0.94)"
            stroke="#4ADE80"
            strokeWidth="6"
          />
          <circle cx="-155" cy="0" r="34" fill="#22C55E" stroke="#FFFFFF" strokeWidth="3" />
          <path d="M -170 -2 L -159 11 L -138 -13" fill="none" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" />
          <text
            x="45"
            y="-6"
            fill="#FFFFFF"
            fontSize="36"
            fontWeight="900"
            textAnchor="middle"
            fontFamily="sans-serif"
          >
            TERIMA (RI 2)
          </text>
          <text x="45" y="34" fill="#A7F3D0" fontSize="20" fontWeight="800" textAnchor="middle" fontFamily="sans-serif">
            FASILITAS + KUASA PENUH
          </text>
        </g>

        {/* Interactive Choice Button Right: REJECT */}
        <g transform={`translate(1545, 445) scale(${beatIdx >= 1 ? rejectPulse : 1})`}>
          <rect
            x="-220"
            y="-78"
            width="440"
            height="156"
            rx="34"
            fill="rgba(127, 29, 29, 0.94)"
            stroke="#F87171"
            strokeWidth="6"
          />
          <circle cx="-145" cy="0" r="34" fill="#EF4444" stroke="#FFFFFF" strokeWidth="3" />
          <line x1="-159" y1="-14" x2="-131" y2="14" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" />
          <line x1="-131" y1="-14" x2="-159" y2="14" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" />
          <text
            x="38"
            y="-6"
            fill="#FFFFFF"
            fontSize="38"
            fontWeight="900"
            textAnchor="middle"
            fontFamily="sans-serif"
          >
            REJECT
          </text>
          <text x="38" y="34" fill="#FECACA" fontSize="20" fontWeight="800" textAnchor="middle" fontFamily="sans-serif">
            JAGA PRIVASI &amp; KETENANGAN
          </text>
        </g>
      </g>
    );
  }

  return (
    <g>
      <GhibliForegroundFraming frame={frame} variant="railing" />
      <FloatingLeafSet frame={frame} />
    </g>
  );
};

export const renderWapresGhibliBackground = (
  type: string,
  props: SceneBgProps
): React.ReactNode | null => {
  switch (type) {
    case 'ghibli_kos_evening_call':
      return buildKosEveningCall(props);
    case 'ghibli_archive_uud_desk':
      return buildArchiveUudDesk(props);
    case 'ghibli_palace_age_gate':
      return buildPalaceAgeGate(props);
    case 'ghibli_menteng_ri2_convoy':
      return buildMentengRi2Convoy(props);
    case 'ghibli_pecel_lele_security':
      return buildPecelLeleSecurity(props);
    case 'ghibli_situation_room_map':
      return buildSituationRoomMap(props);
    case 'ghibli_monas_sunset_balcony':
      return buildMonasSunsetBalcony(props);
    default:
      return null;
  }
};
