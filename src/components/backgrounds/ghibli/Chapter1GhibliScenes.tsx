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

export const renderChapter1GhibliScene = (
  type: string,
  props: GhibliBuilderProps
): React.ReactNode | null => {
  const { layer, frame, uid } = props;
  const sway = Math.sin(frame / 20) * 6;

  // 1. ghibli_sunlit_room (Kamar gamer cerah, monitor DEFEAT, jendela ke jalanan cerah)
  if (type === 'ghibli_sunlit_room') {
    if (layer === 'far') {
      return (
        <g>
          <GhibliPaperDefs uid={uid} />
          <GhibliSkyBackdrop uid={uid} frame={frame} tone="day" godRays />
          {/* Warm cream bedroom walls framing sunlit window */}
          <path
            d="M 0 0 L 1920 0 L 1920 1080 L 0 1080 Z M 1180 110 L 1760 110 L 1760 540 L 1180 540 Z"
            fill="#F5E6D3"
            fillRule="evenodd"
          />
          <rect x="0" y="680" width="1920" height="400" fill="#E6D1B8" />
          {/* Window frame & empty sunlit street outside */}
          <rect x="1180" y="455" width="580" height="85" fill="#BBF7D0" opacity="0.65" />
          <rect x="1180" y="110" width="580" height="430" fill="none" stroke="#78350F" strokeWidth="14" rx="8" />
          <line x1="1470" y1="110" x2="1470" y2="540" stroke="#78350F" strokeWidth="8" />
          <line x1="1180" y1="325" x2="1760" y2="325" stroke="#78350F" strokeWidth="8" />
          {renderGouachePaperWash(uid)}
        </g>
      );
    }
    if (layer === 'mid') {
      return (
        <g>
          {/* Wooden floor & cool cel shadow */}
          <rect x="0" y="760" width="1920" height="320" fill="#D9B38C" />
          <line x1="0" y1="760" x2="1920" y2="760" stroke={GHIBLI_INK} strokeWidth="4" />
          <ellipse cx="960" cy="840" rx="520" ry="38" fill={GHIBLI_CEL_SHADOW} />
          {/* Gamer Desk & Monitor DEFEAT */}
          <g transform="translate(260, 460)">
            <rect x="0" y="155" width="460" height="28" rx="6" fill="#92400E" stroke={GHIBLI_INK} strokeWidth="4" />
            <rect x="30" y="183" width="26" height="175" fill="#78350F" />
            <rect x="404" y="183" width="26" height="175" fill="#78350F" />
            {/* Monitor */}
            <rect x="90" y="-10" width="280" height="150" rx="12" fill="#1E293B" stroke={GHIBLI_INK} strokeWidth="5" />
            <rect x="104" y="4" width="252" height="122" rx="6" fill="#450A0A" />
            <text x="230" y="76" fill="#EF4444" fontSize="42" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
              DEFEAT
            </text>
            <rect x="205" y="140" width="50" height="18" fill="#334155" />
          </g>
          {/* Unmade bed on right */}
          <g transform="translate(1320, 620)">
            <rect x="0" y="40" width="440" height="140" rx="16" fill="#E2E8F0" stroke={GHIBLI_INK} strokeWidth="4" />
            <path d="M 10 46 Q 180 18 420 52 L 420 155 L 10 155 Z" fill="#60A5FA" stroke={GHIBLI_INK} strokeWidth="3.5" />
            <rect x="28" y="18" width="110" height="44" rx="16" fill="#FFFBEB" stroke={GHIBLI_INK} strokeWidth="3" />
          </g>
        </g>
      );
    }
    return <GhibliForegroundFraming frame={frame} variant="curtain" />;
  }

  // 2. ghibli_convenience_store (Minimarket cerah + rak snack + kasir wanita)
  if (type === 'ghibli_convenience_store') {
    if (layer === 'far') {
      return (
        <g>
          <GhibliPaperDefs uid={uid} />
          <GhibliSkyBackdrop uid={uid} frame={frame} tone="day" godRays />
          {/* Storefront glass + upper warm ceiling */}
          <rect x="0" y="0" width="1920" height="150" fill="#FFFBEB" />
          <rect x="0" y="150" width="1920" height="20" fill="#0284C7" />
          <rect x="0" y="540" width="1920" height="540" fill="#F1F5F9" />
          {/* Sunny street visible outside glass */}
          <rect x="0" y="485" width="1920" height="75" fill="#94A3B8" opacity="0.65" />
          {renderGouachePaperWash(uid)}
        </g>
      );
    }
    if (layer === 'mid') {
      return (
        <g>
          <rect x="0" y="760" width="1920" height="320" fill="#E2E8F0" />
          <line x1="0" y1="760" x2="1920" y2="760" stroke={GHIBLI_INK} strokeWidth="3" />
          {/* Stocked Snack Aisles Left */}
          <g transform="translate(80, 320)">
            <rect x="0" y="0" width="380" height="440" rx="10" fill="#F8FAFC" stroke={GHIBLI_INK} strokeWidth="4" />
            {[75, 175, 275, 365].map((ry) => (
              <g key={ry}>
                <line x1="14" y1={ry} x2="366" y2={ry} stroke="#475569" strokeWidth="7" />
                {[30, 105, 180, 255, 315].map((bx, i) => (
                  <rect
                    key={bx}
                    x={bx}
                    y={ry - 48}
                    width="44"
                    height="44"
                    rx="6"
                    fill={['#EF4444', '#FACC15', '#38BDF8', '#22C55E', '#FB923C'][i % 5]}
                    stroke={GHIBLI_INK}
                    strokeWidth="2.5"
                  />
                ))}
              </g>
            ))}
          </g>
          {/* Cashier Woman & Checkout Counter Right */}
          <GhibliWomanSilhouette
            x={1480}
            y={530}
            scale={1.32}
            topColor="#0EA5E9"
            skirtColor="#1E293B"
            facing={-1}
          />
          <g transform="translate(1280, 610)">
            <rect x="0" y="0" width="520" height="175" rx="12" fill="#FFFBEB" stroke={GHIBLI_INK} strokeWidth="4" />
            <rect x="0" y="0" width="520" height="28" rx="6" fill="#0284C7" />
            <rect x="75" y="-58" width="94" height="58" rx="8" fill="#1E293B" stroke={GHIBLI_INK} strokeWidth="3" />
            <rect x="83" y="-50" width="78" height="38" rx="4" fill="#BAE6FD" />
          </g>
        </g>
      );
    }
    return <GhibliForegroundFraming frame={frame} variant="foliage" />;
  }

  // 3. ghibli_luxury_mall (Atrium kaca + god rays + puluhan wanita di lobi)
  if (type === 'ghibli_luxury_mall') {
    if (layer === 'far') {
      return (
        <g>
          <GhibliPaperDefs uid={uid} />
          <GhibliSkyBackdrop uid={uid} frame={frame} tone="day" godRays />
          {/* Glass skylight grid */}
          <g stroke="rgba(255,255,255,0.45)" strokeWidth="5">
            <line x1="0" y1="180" x2="1920" y2="180" />
            <line x1="380" y1="0" x2="120" y2="540" />
            <line x1="960" y1="0" x2="960" y2="540" />
            <line x1="1540" y1="0" x2="1800" y2="540" />
          </g>
          {/* Upper mezzanine balcony */}
          <rect x="0" y="420" width="1920" height="90" fill="#FFFBEB" stroke={GHIBLI_INK} strokeWidth="3" />
          <rect x="0" y="510" width="1920" height="570" fill="#FEF3C7" />
          {renderGouachePaperWash(uid)}
        </g>
      );
    }
    if (layer === 'mid') {
      return (
        <g>
          <rect x="0" y="750" width="1920" height="330" fill="#FDE68A" opacity="0.65" />
          <ellipse cx="960" cy="820" rx="640" ry="44" fill={GHIBLI_CEL_SHADOW} />
          {/* Admiring women silhouettes in atrium */}
          <GhibliWomanSilhouette x={340} y={590} scale={0.95} topColor="#F472B6" skirtColor="#334155" />
          <GhibliWomanSilhouette x={510} y={580} scale={0.92} topColor="#38BDF8" skirtColor="#1E293B" />
          <GhibliWomanSilhouette x={1380} y={585} scale={0.95} topColor="#FB923C" skirtColor="#334155" facing={-1} />
          <GhibliWomanSilhouette x={1560} y={595} scale={0.98} topColor="#A855F7" skirtColor="#1E293B" facing={-1} />
          {/* Stacked luxury gaming boxes next to Raka */}
          <g transform="translate(650, 640)">
            <rect x="0" y="30" width="110" height="110" rx="10" fill="#38BDF8" stroke={GHIBLI_INK} strokeWidth="4" />
            <rect x="18" y="-38" width="90" height="68" rx="8" fill="#FACC15" stroke={GHIBLI_INK} strokeWidth="4" />
            <text x="55" y="92" fill="#0F172A" fontSize="18" fontWeight="900" textAnchor="middle">
              CONSOLE
            </text>
          </g>
        </g>
      );
    }
    return <GhibliForegroundFraming frame={frame} variant="foliage" />;
  }

  // 4. ghibli_sunset_apartment (Sofa apartemen sore hangat + wanita kasual)
  if (type === 'ghibli_sunset_apartment') {
    if (layer === 'far') {
      return (
        <g>
          <GhibliPaperDefs uid={uid} />
          <GhibliSkyBackdrop uid={uid} frame={frame} tone="sunset" godRays />
          <path
            d="M 0 0 L 1920 0 L 1920 1080 L 0 1080 Z M 220 130 L 1160 130 L 1160 590 L 220 590 Z"
            fill="#FDE6C4"
            fillRule="evenodd"
          />
          <rect x="220" y="130" width="940" height="460" fill="none" stroke="#78350F" strokeWidth="14" rx="10" />
          <line x1="690" y1="130" x2="690" y2="590" stroke="#78350F" strokeWidth="10" />
          {renderGouachePaperWash(uid)}
        </g>
      );
    }
    if (layer === 'mid') {
      return (
        <g>
          <rect x="0" y="750" width="1920" height="330" fill="#D4A373" />
          {/* Warm plush sofa */}
          <g transform="translate(520, 560)">
            <rect x="0" y="0" width="880" height="220" rx="34" fill="#B45309" stroke={GHIBLI_INK} strokeWidth="4" />
            <rect x="34" y="92" width="812" height="100" rx="22" fill="#F59E0B" stroke={GHIBLI_INK} strokeWidth="3" />
          </g>
          {/* Smiling casual woman nearby (PG-13 warm conversation) */}
          <GhibliWomanSilhouette
            x={1240}
            y={590}
            scale={1.15}
            topColor="#F97316"
            skirtColor="#334155"
            facing={-1}
          />
          {/* Indoor potted plant swaying */}
          <g transform={`translate(1680, 580) rotate(${sway * 0.25})`}>
            <ellipse cx="0" cy="-25" rx="64" ry="82" fill="#16A34A" stroke={GHIBLI_INK} strokeWidth="3" />
            <polygon points="-40,55 40,55 28,175 -28,175" fill="#9A3412" stroke={GHIBLI_INK} strokeWidth="3" />
          </g>
        </g>
      );
    }
    return <GhibliForegroundFraming frame={frame} variant="curtain" />;
  }

  // 5. ghibli_penthouse_balcony (Balkon tinggi menghadap kerumunan di bawah)
  if (type === 'ghibli_penthouse_balcony') {
    if (layer === 'far') {
      return (
        <g>
          <GhibliPaperDefs uid={uid} />
          <GhibliSkyBackdrop uid={uid} frame={frame} tone="sunset" godRays />
          {/* Distant city skyline */}
          <g fill="#475569" opacity="0.72">
            {[60, 240, 450, 680, 920, 1180, 1430, 1660].map((bx, i) => (
              <rect
                key={bx}
                x={bx}
                y={460 - (i % 3) * 75}
                width={150 + (i % 2) * 35}
                height={520}
                rx="6"
              />
            ))}
          </g>
          {renderGouachePaperWash(uid)}
        </g>
      );
    }
    if (layer === 'mid') {
      return (
        <g>
          {/* Plaza below with small admiring crowd */}
          <rect x="0" y="720" width="1920" height="360" fill="#CBD5E1" />
          <g transform="translate(0, 640)">
            {[280, 420, 560, 740, 1180, 1340, 1490, 1650].map((cx, i) => (
              <GhibliWomanSilhouette
                key={cx}
                x={cx}
                y={40}
                scale={0.55}
                topColor={['#F472B6', '#38BDF8', '#FACC15', '#A855F7'][i % 4]}
                facing={cx > 960 ? -1 : 1}
              />
            ))}
          </g>
          {/* High balcony marble railing */}
          <rect x="0" y="790" width="1920" height="290" fill="#FFFBEB" stroke={GHIBLI_INK} strokeWidth="4" />
          <rect x="0" y="790" width="1920" height="28" fill="#FDE68A" stroke={GHIBLI_INK} strokeWidth="3" />
        </g>
      );
    }
    return <GhibliForegroundFraming frame={frame} variant="railing" />;
  }

  return null;
};
