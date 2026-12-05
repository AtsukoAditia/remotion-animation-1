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

export const renderChapter3GhibliScene = (
  type: string,
  props: GhibliBuilderProps
): React.ReactNode | null => {
  const { layer, frame, uid } = props;

  // 11. ghibli_dim_penthouse (Tumpukan kotak kado di sofa, cahaya sore mendung biru-lavender)
  if (type === 'ghibli_dim_penthouse') {
    if (layer === 'far') {
      return (
        <g>
          <GhibliPaperDefs uid={uid} />
          <GhibliSkyBackdrop uid={uid} frame={frame} tone="overcast" godRays={false} />
          <path
            d="M 0 0 L 1920 0 L 1920 1080 L 0 1080 Z M 300 110 L 1620 110 L 1620 560 L 300 560 Z"
            fill="#CBD5E1"
            fillRule="evenodd"
          />
          <rect x="300" y="110" width="1320" height="450" fill="none" stroke="#334155" strokeWidth="14" rx="8" />
          {renderGouachePaperWash(uid)}
        </g>
      );
    }
    if (layer === 'mid') {
      return (
        <g>
          <rect x="0" y="745" width="1920" height="335" fill="#94A3B8" />
          <ellipse cx="960" cy="830" rx="580" ry="40" fill={GHIBLI_CEL_SHADOW} />
          {/* Luxury sofa */}
          <rect x="460" y="575" width="1000" height="210" rx="30" fill="#475569" stroke={GHIBLI_INK} strokeWidth="4" />
          {/* Unopened piles of gift boxes */}
          {[
            [260, 620, 120, 120, '#F59E0B', '#DC2626'],
            [390, 650, 100, 95, '#38BDF8', '#FACC15'],
            [1440, 610, 130, 130, '#A855F7', '#FDE047'],
            [1580, 655, 110, 95, '#EC4899', '#FFFBEB'],
          ].map(([gx, gy, gw, gh, fill, ribbon], idx) => (
            <g key={idx} transform={`translate(${gx}, ${gy})`}>
              <rect x="0" y="0" width={Number(gw)} height={Number(gh)} rx="10" fill={String(fill)} stroke={GHIBLI_INK} strokeWidth="3.5" />
              <rect x={Number(gw) / 2 - 10} y="0" width="20" height={Number(gh)} fill={String(ribbon)} />
              <rect x="0" y={Number(gh) / 2 - 10} width={Number(gw)} height="20" fill={String(ribbon)} />
            </g>
          ))}
        </g>
      );
    }
    return <GhibliForegroundFraming frame={frame} variant="curtain" />;
  }

  // 12. ghibli_crowded_hall (Ruangan ramai + monitor gaming berdebu di sudut)
  if (type === 'ghibli_crowded_hall') {
    if (layer === 'far') {
      return (
        <g>
          <GhibliPaperDefs uid={uid} />
          <rect width="1920" height="1080" fill="#E2E8F0" />
          <rect x="0" y="0" width="1920" height="180" fill="#CBD5E1" />
          {renderGouachePaperWash(uid)}
        </g>
      );
    }
    if (layer === 'mid') {
      return (
        <g>
          <rect x="0" y="745" width="1920" height="335" fill="#CBD5E1" />
          {/* Dusty unplugged gaming monitor neglected in left corner */}
          <g transform="translate(110, 495)" opacity="0.88">
            <rect x="0" y="130" width="250" height="22" rx="5" fill="#64748B" stroke={GHIBLI_INK} strokeWidth="3" />
            <rect x="35" y="0" width="180" height="120" rx="8" fill="#1E293B" stroke={GHIBLI_INK} strokeWidth="4" />
            <rect x="46" y="10" width="158" height="98" rx="4" fill="#0F172A" />
            <text x="125" y="65" fill="#64748B" fontSize="16" fontWeight="900" textAnchor="middle">
              OFFLINE
            </text>
          </g>
          {/* Crowd surrounding Raka */}
          <GhibliWomanSilhouette x={490} y={585} scale={1.04} topColor="#F472B6" />
          <GhibliWomanSilhouette x={645} y={595} scale={0.98} topColor="#38BDF8" />
          <GhibliWomanSilhouette x={1275} y={595} scale={0.98} topColor="#FACC15" facing={-1} />
          <GhibliWomanSilhouette x={1445} y={585} scale={1.04} topColor="#A855F7" facing={-1} />
          <GhibliWomanSilhouette x={1620} y={590} scale={1.02} topColor="#22C55E" facing={-1} />
        </g>
      );
    }
    return <GhibliForegroundFraming frame={frame} variant="foliage" />;
  }

  // 13. ghibli_rainy_window (Tetesan hujan animasi di kaca jendela, siluet kota mendung)
  if (type === 'ghibli_rainy_window') {
    if (layer === 'far') {
      return (
        <g>
          <GhibliPaperDefs uid={uid} />
          <GhibliSkyBackdrop uid={uid} frame={frame} tone="overcast" godRays={false} />
          {/* Distant misty skyline */}
          <g fill="#475569" opacity="0.55">
            {[160, 420, 720, 1020, 1340, 1620].map((bx, i) => (
              <rect key={bx} x={bx} y={420 - (i % 2) * 70} width="190" height="500" rx="6" />
            ))}
          </g>
          {/* Animated rain streaks outside */}
          <g stroke="#E0F2FE" strokeWidth="3" opacity="0.55" strokeLinecap="round">
            {Array.from({ length: 18 }).map((_, idx) => {
              const rx = 120 + idx * 100;
              const ry = ((frame * 18 + idx * 110) % 1080);
              return <line key={idx} x1={rx} y1={ry} x2={rx - 22} y2={ry + 68} />;
            })}
          </g>
          {renderGouachePaperWash(uid)}
        </g>
      );
    }
    if (layer === 'mid') {
      return (
        <g>
          {/* Apartment interior wall framing tall rainy window */}
          <path
            d="M 0 0 L 1920 0 L 1920 1080 L 0 1080 Z M 260 95 L 1660 95 L 1660 660 L 260 660 Z"
            fill="#334155"
            fillRule="evenodd"
            opacity="0.88"
          />
          <rect x="260" y="95" width="1400" height="565" fill="none" stroke="#1E293B" strokeWidth="16" />
          <line x1="960" y1="95" x2="960" y2="660" stroke="#1E293B" strokeWidth="12" />
          <rect x="0" y="750" width="1920" height="330" fill="#1E293B" />
        </g>
      );
    }
    return <GhibliForegroundFraming frame={frame} variant="rain_glass" />;
  }

  // 14. ghibli_estate_gates (Antrean mobil di gerbang bertuliskan ASET NEGARA DILINDUNGI)
  if (type === 'ghibli_estate_gates') {
    if (layer === 'far') {
      return (
        <g>
          <GhibliPaperDefs uid={uid} />
          <GhibliSkyBackdrop uid={uid} frame={frame} tone="overcast" godRays={false} />
          <path d="M 0 580 Q 480 480 960 560 T 1920 540 L 1920 1080 L 0 1080 Z" fill="#4D7C0F" opacity="0.7" />
          {renderGouachePaperWash(uid)}
        </g>
      );
    }
    if (layer === 'mid') {
      return (
        <g>
          <rect x="0" y="720" width="1920" height="360" fill="#64748B" />
          {/* Long queue of stylized cars */}
          {[220, 520, 1410, 1690].map((cx, i) => (
            <g key={cx} transform={`translate(${cx}, 695) scale(0.75)`}>
              <rect x="-110" y="-22" width="220" height="58" rx="14" fill={['#38BDF8', '#F8FAFC', '#F472B6', '#FACC15'][i]} stroke={GHIBLI_INK} strokeWidth="4" />
              <rect x="-65" y="-58" width="130" height="42" rx="12" fill="#BAE6FD" stroke={GHIBLI_INK} strokeWidth="3.5" />
              <circle cx="-64" cy="36" r="22" fill="#0F172A" />
              <circle cx="64" cy="36" r="22" fill="#0F172A" />
            </g>
          ))}
          {/* Iron Estate Gate + Banner */}
          <rect x="520" y="250" width="38" height="490" fill="#334155" stroke={GHIBLI_INK} strokeWidth="4" />
          <rect x="1362" y="250" width="38" height="490" fill="#334155" stroke={GHIBLI_INK} strokeWidth="4" />
          <rect x="490" y="185" width="940" height="78" rx="12" fill="#7F1D1D" stroke="#FACC15" strokeWidth="4" />
          <text x="960" y="236" fill="#FEF08A" fontSize="34" fontWeight="900" textAnchor="middle" letterSpacing="2">
            ASET NEGARA DILINDUNGI
          </text>
        </g>
      );
    }
    return <GhibliForegroundFraming frame={frame} variant="railing" />;
  }

  // 15. ghibli_night_escape (Lorong darurat biru malam Ghibli yang tetap jelas)
  if (type === 'ghibli_night_escape') {
    if (layer === 'far') {
      return (
        <g>
          <GhibliPaperDefs uid={uid} />
          <GhibliSkyBackdrop uid={uid} frame={frame} tone="night" godRays={false} />
          {/* Night hallway walls */}
          <rect x="0" y="0" width="480" height="1080" fill="#1E293B" />
          <rect x="1440" y="0" width="480" height="1080" fill="#1E293B" />
          {renderGouachePaperWash(uid)}
        </g>
      );
    }
    if (layer === 'mid') {
      return (
        <g>
          <rect x="0" y="755" width="1920" height="325" fill="#334155" />
          {/* Emergency exit door slightly ajar with moonlight beam */}
          <polygon points="1180,260 1440,260 1440,755 1180,755" fill="#0F172A" stroke="#64748B" strokeWidth="6" />
          <polygon points="1180,755 1440,755 1620,1080 960,1080" fill="#BAE6FD" opacity="0.22" />
          {/* Glowing Green EXIT sign */}
          <rect x="1220" y="175" width="180" height="54" rx="8" fill="#14532D" stroke="#4ADE80" strokeWidth="4" />
          <text x="1310" y="212" fill="#86EFAC" fontSize="28" fontWeight="900" textAnchor="middle" letterSpacing="2">
            EXIT
          </text>
        </g>
      );
    }
    return <GhibliForegroundFraming frame={frame} variant="foliage" />;
  }

  return null;
};
