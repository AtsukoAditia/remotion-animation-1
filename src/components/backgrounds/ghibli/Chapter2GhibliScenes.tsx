import React from 'react';
import {
  GHIBLI_CEL_SHADOW,
  GHIBLI_INK,
  GhibliBuilderProps,
  GhibliForegroundFraming,
  GhibliPaperDefs,
  GhibliSkyBackdrop,
  GhibliWomanSilhouette,
  renderGouachePaperWash,
} from './GhibliPrimitives';

export const renderChapter2GhibliScene = (
  type: string,
  props: GhibliBuilderProps
): React.ReactNode | null => {
  const { layer, frame, uid } = props;
  const flicker = 0.85 + 0.15 * Math.sin(frame / 4);
  const breeze = Math.sin(frame / 18) * 7;

  // 6. ghibli_penthouse_day (Penthouse cerah dengan pilar megah & langit biru)
  if (type === 'ghibli_penthouse_day') {
    if (layer === 'far') {
      return (
        <g>
          <GhibliPaperDefs uid={uid} />
          <GhibliSkyBackdrop uid={uid} frame={frame} tone="day" godRays />
          {renderGouachePaperWash(uid)}
        </g>
      );
    }
    if (layer === 'mid') {
      return (
        <g>
          {/* Bright marble terrace & pillars */}
          <rect x="0" y="750" width="1920" height="330" fill="#FFFBEB" stroke={GHIBLI_INK} strokeWidth="3" />
          <ellipse cx="960" cy="835" rx="480" ry="32" fill={GHIBLI_CEL_SHADOW} />
          {[140, 1660].map((px) => (
            <g key={px}>
              <rect x={px} y="60" width="110" height="720" fill="#F8FAFC" stroke={GHIBLI_INK} strokeWidth="4" />
              <rect x={px - 18} y="45" width="146" height="42" rx="8" fill="#FDE68A" stroke={GHIBLI_INK} strokeWidth="3" />
            </g>
          ))}
          <rect x="250" y="670" width="1410" height="80" fill="#F1F5F9" stroke={GHIBLI_INK} strokeWidth="3" />
        </g>
      );
    }
    return <GhibliForegroundFraming frame={frame} variant="foliage" />;
  }

  // 7. ghibli_skyline_lounge (Rooftop lounge senja + eksekutif wanita membawa kunci vila)
  if (type === 'ghibli_skyline_lounge') {
    if (layer === 'far') {
      return (
        <g>
          <GhibliPaperDefs uid={uid} />
          <GhibliSkyBackdrop uid={uid} frame={frame} tone="sunset" godRays />
          <g fill="#64748B" opacity="0.68">
            {[80, 290, 520, 760, 1080, 1340, 1590].map((bx, i) => (
              <rect key={bx} x={bx} y={480 - (i % 3) * 60} width="160" height="450" rx="6" />
            ))}
          </g>
          {renderGouachePaperWash(uid)}
        </g>
      );
    }
    if (layer === 'mid') {
      return (
        <g>
          <rect x="0" y="740" width="1920" height="340" fill="#92400E" />
          <rect x="0" y="740" width="1920" height="22" fill="#FDE68A" stroke={GHIBLI_INK} strokeWidth="3" />
          <GhibliWomanSilhouette
            x={420}
            y={565}
            scale={1.15}
            topColor="#B45309"
            skirtColor="#1E293B"
          />
          <GhibliWomanSilhouette
            x={1480}
            y={565}
            scale={1.15}
            topColor="#F59E0B"
            skirtColor="#1E293B"
            facing={-1}
          />
          {/* Sleek lounge table with golden villa key card */}
          <g transform="translate(1220, 660)">
            <rect x="-75" y="0" width="150" height="18" rx="6" fill="#FFFBEB" stroke={GHIBLI_INK} strokeWidth="3" />
            <rect x="-12" y="18" width="24" height="82" fill="#78350F" />
            <rect x="-26" y="-14" width="52" height="14" rx="4" fill="#FACC15" stroke={GHIBLI_INK} strokeWidth="2" />
          </g>
        </g>
      );
    }
    return <GhibliForegroundFraming frame={frame} variant="railing" />;
  }

  // 8. ghibli_candlelit_lounge (Lounge hangat berlampu lilin bergoyang halus, tetap terang terbaca)
  if (type === 'ghibli_candlelit_lounge') {
    if (layer === 'far') {
      return (
        <g>
          <GhibliPaperDefs uid={uid} />
          <rect width="1920" height="1080" fill="#3B2314" />
          {/* Warm glowing arched windows overlooking golden dusk */}
          {[320, 960, 1600].map((ax) => (
            <g key={ax}>
              <path
                d={`M ${ax - 170} 580 L ${ax - 170} 260 A 170 170 0 0 1 ${ax + 170} 260 L ${ax + 170} 580 Z`}
                fill={`url(#${uid}_sky_sunset)`}
                stroke="#FDE68A"
                strokeWidth="8"
              />
            </g>
          ))}
          {renderGouachePaperWash(uid)}
        </g>
      );
    }
    if (layer === 'mid') {
      return (
        <g>
          <rect x="0" y="745" width="1920" height="335" fill="#78350F" />
          <ellipse cx="960" cy="830" rx="580" ry="42" fill={GHIBLI_CEL_SHADOW} />
          <GhibliWomanSilhouette x={360} y={580} scale={1.12} topColor="#F59E0B" skirtColor="#1E293B" />
          <GhibliWomanSilhouette x={1520} y={580} scale={1.12} topColor="#FB7185" skirtColor="#1E293B" facing={-1} />
          {/* Warm flickering Ghibli candles on side tables */}
          {[560, 1340].map((cx, i) => (
            <g key={cx} transform={`translate(${cx}, 640)`}>
              <rect x="-34" y="34" width="68" height="110" rx="8" fill="#451A03" stroke={GHIBLI_INK} strokeWidth="3" />
              <rect x="-10" y="-8" width="20" height="42" rx="4" fill="#FFFBEB" stroke={GHIBLI_INK} strokeWidth="2.5" />
              <circle cx="0" cy="-22" r={44 * flicker} fill="#FACC15" opacity={0.28 * flicker} />
              <ellipse
                cx={Math.sin(frame / 10 + i) * 2}
                cy="-20"
                rx="7"
                ry="12"
                fill="#FDE047"
              />
            </g>
          ))}
        </g>
      );
    }
    return <GhibliForegroundFraming frame={frame} variant="curtain" />;
  }

  // 9. ghibli_infographic_board (Papan catatan gouache Ghibli untuk jadwal harian)
  if (type === 'ghibli_infographic_board') {
    if (layer === 'far') {
      return (
        <g>
          <GhibliPaperDefs uid={uid} />
          <GhibliSkyBackdrop uid={uid} frame={frame} tone="day" godRays />
          <rect x="0" y="0" width="1920" height="1080" fill="#FFFBEB" opacity="0.82" />
          {/* Soft sunlit window leaf shadows */}
          <g fill="#86EFAC" opacity="0.22" transform={`translate(${breeze}, 0)`}>
            <ellipse cx="260" cy="240" rx="180" ry="60" transform="rotate(-18 260 240)" />
            <ellipse cx="1640" cy="290" rx="190" ry="64" transform="rotate(16 1640 290)" />
          </g>
          {renderGouachePaperWash(uid)}
        </g>
      );
    }
    if (layer === 'mid') {
      return (
        <g>
          {/* Warm wooden notebook desk edge */}
          <rect x="0" y="870" width="1920" height="210" fill="#D9B38C" stroke={GHIBLI_INK} strokeWidth="4" />
          <rect x="120" y="88" width="1680" height="790" rx="28" fill="#FFFDF7" stroke="#92400E" strokeWidth="8" />
        </g>
      );
    }
    return <GhibliForegroundFraming frame={frame} variant="foliage" />;
  }

  // 10. ghibli_city_chase (Jalanan kota sore cerah + efek gerak cepat + kerumunan)
  if (type === 'ghibli_city_chase') {
    const roadShift = (frame * 16) % 240;
    if (layer === 'far') {
      return (
        <g>
          <GhibliPaperDefs uid={uid} />
          <GhibliSkyBackdrop uid={uid} frame={frame} tone="sunset" godRays />
          {/* Pastel Ghibli shops */}
          {[0, 320, 640, 960, 1280, 1600].map((sx, i) => (
            <g key={sx} transform={`translate(${sx}, 280)`}>
              <rect
                x="14"
                y="40"
                width="290"
                height="430"
                rx="10"
                fill={['#FDE68A', '#BAE6FD', '#FECDD3', '#DCFCE7'][i % 4]}
                stroke={GHIBLI_INK}
                strokeWidth="4"
              />
              <rect x="34" y="210" width="250" height="140" rx="8" fill="#FFFBEB" stroke={GHIBLI_INK} strokeWidth="3" />
            </g>
          ))}
          {renderGouachePaperWash(uid)}
        </g>
      );
    }
    if (layer === 'mid') {
      return (
        <g>
          <rect x="0" y="730" width="1920" height="350" fill="#64748B" />
          {/* Animated road dashes */}
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((idx) => (
            <rect
              key={idx}
              x={idx * 240 - roadShift}
              y="885"
              width="120"
              height="16"
              rx="6"
              fill="#FEF08A"
            />
          ))}
          {/* Chasing crowd silhouettes behind */}
          {[260, 410, 560, 1390, 1540].map((cx, i) => (
            <GhibliWomanSilhouette
              key={cx}
              x={cx}
              y={585}
              scale={0.86}
              topColor={['#38BDF8', '#F472B6', '#FACC15', '#FB923C', '#22C55E'][i]}
              facing={cx < 960 ? 1 : -1}
            />
          ))}
          {/* Dynamic speed-breeze streaks */}
          <g stroke="#FFFFFF" strokeWidth="4" opacity="0.45" strokeLinecap="round">
            <line x1="120" y1="260" x2="360" y2="260" />
            <line x1="1520" y1="320" x2="1810" y2="320" />
            <line x1="180" y1="640" x2="430" y2="640" />
          </g>
        </g>
      );
    }
    return <GhibliForegroundFraming frame={frame} variant="foliage" />;
  }

  return null;
};
