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

export const renderChapter4GhibliScene = (
  type: string,
  props: GhibliBuilderProps
): React.ReactNode | null => {
  const { layer, frame, uid } = props;
  const grassSway = Math.sin(frame / 16) * 8;
  const leafSway = Math.sin(frame / 22) * 5;

  // 16. ghibli_hill_cabin (Kabin kayu di bukit berkabut pagi)
  if (type === 'ghibli_hill_cabin') {
    if (layer === 'far') {
      return (
        <g>
          <GhibliPaperDefs uid={uid} />
          <GhibliSkyBackdrop uid={uid} frame={frame} tone="day" godRays />
          {/* Rolling emerald hills */}
          <path d="M 0 640 Q 480 510 980 610 T 1920 560 L 1920 1080 L 0 1080 Z" fill="#86EFAC" />
          <path d="M 0 700 Q 640 620 1320 690 T 1920 670 L 1920 1080 L 0 1080 Z" fill="#22C55E" />
          {renderGouachePaperWash(uid)}
        </g>
      );
    }
    if (layer === 'mid') {
      return (
        <g>
          <rect x="0" y="760" width="1920" height="320" fill="#4D7C0F" />
          {/* Cozy wooden hillside cabin */}
          <g transform="translate(1220, 410)">
            <polygon points="-20,110 260,-30 540,110" fill="#9A3412" stroke={GHIBLI_INK} strokeWidth="5" />
            <rect x="30" y="110" width="460" height="250" rx="6" fill="#D97706" stroke={GHIBLI_INK} strokeWidth="5" />
            <rect x="105" y="185" width="90" height="175" rx="6" fill="#78350F" stroke={GHIBLI_INK} strokeWidth="4" />
            <rect x="275" y="175" width="120" height="90" rx="8" fill="#FEF08A" stroke={GHIBLI_INK} strokeWidth="4" />
          </g>
          {/* Potted morning plants */}
          <g transform={`translate(460, 710) rotate(${leafSway * 0.3})`}>
            <ellipse cx="0" cy="-20" rx="52" ry="64" fill="#16A34A" stroke={GHIBLI_INK} strokeWidth="3" />
            <rect x="-30" y="34" width="60" height="54" rx="8" fill="#92400E" stroke={GHIBLI_INK} strokeWidth="3" />
          </g>
        </g>
      );
    }
    return <GhibliForegroundFraming frame={frame} variant="foliage" />;
  }

  // 17. ghibli_meadow_porch (Beranda rumput hijau berangin + radio tua)
  if (type === 'ghibli_meadow_porch') {
    if (layer === 'far') {
      return (
        <g>
          <GhibliPaperDefs uid={uid} />
          <GhibliSkyBackdrop uid={uid} frame={frame} tone="day" godRays />
          <path d="M 0 650 Q 560 560 1200 630 T 1920 600 L 1920 1080 L 0 1080 Z" fill="#4ADE80" />
          {renderGouachePaperWash(uid)}
        </g>
      );
    }
    if (layer === 'mid') {
      return (
        <g>
          {/* Breezy meadow blades */}
          <g stroke="#15803D" strokeWidth="5" strokeLinecap="round">
            {[160, 320, 540, 1280, 1460, 1680].map((gx, i) => (
              <path
                key={gx}
                d={`M ${gx} 780 Q ${gx + grassSway} 730 ${gx + grassSway * 1.4} 700`}
                fill="none"
                opacity={0.75 - (i % 2) * 0.2}
              />
            ))}
          </g>
          {/* Wooden porch floor + side table with vintage radio */}
          <rect x="0" y="760" width="1920" height="320" fill="#B45309" stroke={GHIBLI_INK} strokeWidth="4" />
          <g transform="translate(1380, 620)">
            <rect x="-70" y="45" width="160" height="110" rx="8" fill="#78350F" stroke={GHIBLI_INK} strokeWidth="4" />
            {/* Vintage Radio */}
            <rect x="-44" y="-12" width="108" height="58" rx="10" fill="#92400E" stroke={GHIBLI_INK} strokeWidth="3.5" />
            <rect x="-32" y="0" width="52" height="32" rx="4" fill="#FEF3C7" />
            <circle cx="38" cy="16" r="10" fill="#FACC15" stroke={GHIBLI_INK} strokeWidth="2" />
          </g>
        </g>
      );
    }
    return <GhibliForegroundFraming frame={frame} variant="foliage" />;
  }

  // 18. ghibli_village_bench (Bangku kayu bawah pohon rindang + wanita desa ramah)
  if (type === 'ghibli_village_bench') {
    if (layer === 'far') {
      return (
        <g>
          <GhibliPaperDefs uid={uid} />
          <GhibliSkyBackdrop uid={uid} frame={frame} tone="day" godRays />
          <path d="M 0 680 Q 960 610 1920 680 L 1920 1080 L 0 1080 Z" fill="#86EFAC" />
          {/* Village library cottage far right */}
          <g transform="translate(1480, 480)">
            <polygon points="0,80 150,0 300,80" fill="#B45309" stroke={GHIBLI_INK} strokeWidth="3.5" />
            <rect x="25" y="80" width="250" height="150" fill="#FFFBEB" stroke={GHIBLI_INK} strokeWidth="3.5" />
          </g>
          {renderGouachePaperWash(uid)}
        </g>
      );
    }
    if (layer === 'mid') {
      return (
        <g>
          <rect x="0" y="760" width="1920" height="320" fill="#65A30D" />
          {/* Large swaying Ghibli oak tree */}
          <g transform="translate(540, 260)">
            <rect x="-42" y="140" width="84" height="380" rx="18" fill="#78350F" stroke={GHIBLI_INK} strokeWidth="4" />
            <g transform={`translate(${leafSway * 0.6}, 0)`}>
              <circle cx="-110" cy="80" r="155" fill="#16A34A" />
              <circle cx="95" cy="70" r="145" fill="#22C55E" />
              <circle cx="0" cy="-20" r="170" fill="#4ADE80" />
            </g>
          </g>
          {/* Wooden park bench */}
          <g transform="translate(720, 645)">
            <rect x="0" y="0" width="520" height="62" rx="10" fill="#92400E" stroke={GHIBLI_INK} strokeWidth="4" />
            <rect x="-12" y="62" width="544" height="28" rx="8" fill="#B45309" stroke={GHIBLI_INK} strokeWidth="4" />
            <rect x="24" y="90" width="24" height="56" fill="#451A03" />
            <rect x="472" y="90" width="24" height="56" fill="#451A03" />
          </g>
          {/* Friendly village woman chatting on right side of bench */}
          <GhibliWomanSilhouette
            x={1160}
            y={575}
            scale={1.14}
            topColor="#FEF3C7"
            skirtColor="#4D7C0F"
            facing={-1}
          />
        </g>
      );
    }
    return <GhibliForegroundFraming frame={frame} variant="foliage" />;
  }

  // 19. ghibli_golden_valley (Beranda menghadap lembah golden hour + cangkir teh)
  if (type === 'ghibli_golden_valley') {
    if (layer === 'far') {
      return (
        <g>
          <GhibliPaperDefs uid={uid} />
          <GhibliSkyBackdrop uid={uid} frame={frame} tone="sunset" godRays />
          <path d="M 0 610 Q 520 490 1040 620 T 1920 580 L 1920 1080 L 0 1080 Z" fill="#65A30D" opacity="0.85" />
          <path d="M 0 690 Q 640 590 1320 680 T 1920 650 L 1920 1080 L 0 1080 Z" fill="#4D7C0F" />
          {renderGouachePaperWash(uid)}
        </g>
      );
    }
    if (layer === 'mid') {
      return (
        <g>
          <rect x="0" y="775" width="1920" height="305" fill="#92400E" stroke={GHIBLI_INK} strokeWidth="4" />
          <ellipse cx="960" cy="835" rx="460" ry="30" fill={GHIBLI_CEL_SHADOW} />
          {/* Village partner standing warmly beside Raka */}
          <GhibliWomanSilhouette
            x={1120}
            y={585}
            scale={1.16}
            topColor="#FEF3C7"
            skirtColor="#4D7C0F"
            facing={-1}
          />
        </g>
      );
    }
    return <GhibliForegroundFraming frame={frame} variant="foliage" />;
  }

  // 20. ghibli_sunset_ridge (Lembah senja luas + kabin jauh + ruang bersih watermark @andaikanmisalnya)
  if (type === 'ghibli_sunset_ridge') {
    if (layer === 'far') {
      return (
        <g>
          <GhibliPaperDefs uid={uid} />
          <GhibliSkyBackdrop uid={uid} frame={frame} tone="sunset" godRays />
          <path d="M 0 640 Q 460 520 960 630 T 1920 590 L 1920 1080 L 0 1080 Z" fill="#65A30D" />
          {renderGouachePaperWash(uid)}
        </g>
      );
    }
    if (layer === 'mid') {
      return (
        <g>
          <path d="M 0 740 Q 640 690 1280 740 T 1920 730 L 1920 1080 L 0 1080 Z" fill="#3F6212" stroke={GHIBLI_INK} strokeWidth="3" />
          {/* Warm distant cabin */}
          <g transform="translate(260, 565) scale(0.75)">
            <polygon points="0,80 180,0 360,80" fill="#9A3412" stroke={GHIBLI_INK} strokeWidth="4" />
            <rect x="30" y="80" width="300" height="170" fill="#D97706" stroke={GHIBLI_INK} strokeWidth="4" />
            <rect x="135" y="130" width="80" height="60" rx="6" fill="#FEF08A" />
          </g>
        </g>
      );
    }
    return <GhibliForegroundFraming frame={frame} variant="foliage" />;
  }

  return null;
};
