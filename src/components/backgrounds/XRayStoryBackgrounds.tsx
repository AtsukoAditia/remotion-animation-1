import React from 'react';
import { SceneBgProps } from './Act1CityScenes';

const GhibliCumulusCloud: React.FC<{
  x: number;
  y: number;
  scale?: number;
  warm?: boolean;
}> = ({ x, y, scale = 1, warm = false }) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    <g fill={warm ? '#FDBA74' : '#BFDBFE'} opacity="0.65" transform="translate(8, 16)">
      <circle cx="-75" cy="14" r="46" />
      <circle cx="-18" cy="4" r="64" />
      <circle cx="48" cy="10" r="54" />
      <circle cx="102" cy="22" r="38" />
    </g>
    <g fill={warm ? '#FFFBEB' : '#FFFFFF'}>
      <circle cx="-75" cy="12" r="46" />
      <circle cx="-18" cy="0" r="64" />
      <circle cx="48" cy="8" r="54" />
      <circle cx="102" cy="20" r="38" />
      <ellipse cx="14" cy="36" rx="118" ry="24" />
    </g>
  </g>
);

const StylizedSedan: React.FC<{
  x: number;
  y: number;
  bodyLight: string;
  bodyMid: string;
  bodyDark: string;
  plateText: string;
  facing?: 1 | -1;
}> = ({ x, y, bodyLight, bodyMid, bodyDark, plateText, facing = 1 }) => (
  <g transform={`translate(${x}, ${y}) scale(${facing}, 1)`}>
    {/* Ground contact shadow */}
    <ellipse cx="0" cy="122" rx="235" ry="26" fill="rgba(30, 58, 138, 0.24)" />
    {/* Tires */}
    <circle cx="-132" cy="96" r="40" fill="#1E293B" stroke="#0F172A" strokeWidth="5" />
    <circle cx="-132" cy="96" r="22" fill="#CBD5E1" stroke="#475569" strokeWidth="3" />
    <circle cx="-132" cy="96" r="7" fill="#334155" />
    <circle cx="132" cy="96" r="40" fill="#1E293B" stroke="#0F172A" strokeWidth="5" />
    <circle cx="132" cy="96" r="22" fill="#CBD5E1" stroke="#475569" strokeWidth="3" />
    <circle cx="132" cy="96" r="7" fill="#334155" />

    {/* Cabin & Roof */}
    <path
      d="M -140 16 L -95 -62 Q -78 -80 -44 -80 L 62 -80 Q 94 -80 116 -48 L 154 14 Z"
      fill={bodyLight}
      stroke="#2B2118"
      strokeWidth="4"
    />
    {/* Windshield & Side Windows */}
    <path
      d="M -82 -56 Q -70 -68 -42 -68 L 54 -68 Q 78 -68 98 -42 L 128 8 L -116 8 Z"
      fill="#BAE6FD"
      stroke="#1E293B"
      strokeWidth="3.5"
    />
    <line x1="-10" y1="-68" x2="-18" y2="8" stroke="#1E293B" strokeWidth="6" />
    <polygon points="-76,-58 -40,-58 -68,4 -96,4" fill="#FFFFFF" opacity="0.45" />

    {/* Lower Body & Hood */}
    <path
      d="M -212 18 Q -214 -4 -172 -6 L 176 -4 Q 218 2 222 26 L 222 86 Q 222 98 202 98 L -196 98 Q -214 98 -214 82 Z"
      fill={bodyMid}
      stroke="#2B2118"
      strokeWidth="4.5"
    />
    {/* Hood highlight plane */}
    <path
      d="M -198 6 Q -90 -4 148 4 L 198 22 L -192 22 Z"
      fill={bodyLight}
      opacity="0.72"
    />
    {/* Lower skirt */}
    <rect x="-208" y="68" width="424" height="28" rx="10" fill={bodyDark} opacity="0.88" />

    {/* Headlight & Grille */}
    <rect x="176" y="24" width="38" height="22" rx="7" fill="#FEF08A" stroke="#2B2118" strokeWidth="3" />
    <rect x="-204" y="28" width="24" height="20" rx="6" fill="#F87171" stroke="#2B2118" strokeWidth="3" />
    {/* Door Handle */}
    <rect x="-28" y="28" width="28" height="8" rx="4" fill="#E2E8F0" stroke="#1E293B" strokeWidth="2" />

    {/* License Plate */}
    <g transform={`translate(105, 75) scale(${facing}, 1)`}>
      <rect x="-42" y="-12" width="84" height="22" rx="4" fill="#FFFBEB" stroke="#1E293B" strokeWidth="2.5" />
      <text x="0" y="3" fill="#1E293B" fontSize="12" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
        {plateText}
      </text>
    </g>
  </g>
);

export const renderXRayStoryBackground = (
  type: string,
  props: SceneBgProps
): React.ReactNode | null => {
  const { layer, frame } = props;

  // ---------------- 1. GHIBLI BEDROOM MORNING (Scene 1) ----------------
  if (type === 'ghibli_bedroom_morning') {
    const curtainSway = Math.sin(frame * 0.055) * 14;
    const leafSway = Math.sin(frame * 0.04) * 5;

    if (layer === 'far') {
      return (
        <g>
          <defs>
            <linearGradient id="ghBedWall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFBEB" />
              <stop offset="68%" stopColor="#F5E6D3" />
              <stop offset="100%" stopColor="#EAD5BC" />
            </linearGradient>
            <linearGradient id="ghMorningSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1D6FA5" />
              <stop offset="58%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#E0F2FE" />
            </linearGradient>
            <linearGradient id="ghMorningRay" x1="1" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.48" />
              <stop offset="60%" stopColor="#FEF9C3" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#FEF9C3" stopOpacity="0" />
            </linearGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#ghBedWall)" />
          {/* Warm wood wainscot trim */}
          <rect x="0" y="650" width="1920" height="22" fill="#9A5B25" stroke="#2B2118" strokeWidth="3" />
          <rect x="0" y="672" width="1920" height="150" fill="#EAD5BC" />

          {/* Sunlit Wooden Window (Right) */}
          <g transform="translate(1260, 105)">
            <rect
              x="0"
              y="0"
              width="500"
              height="415"
              rx="16"
              fill="url(#ghMorningSky)"
              stroke="#5C3414"
              strokeWidth="16"
            />
            <circle cx="385" cy="95" r="46" fill="#FEF08A" opacity="0.92" />
            <GhibliCumulusCloud x={145} y={130} scale={0.78} />
            <GhibliCumulusCloud x={350} y={210} scale={0.58} />
            {/* Lush sunlit green tree canopy outside */}
            <g transform={`rotate(${leafSway * 0.25} 120 400)`}>
              <circle cx="85" cy="365" r="82" fill="#15803D" />
              <circle cx="170" cy="350" r="76" fill="#22C55E" />
              <circle cx="255" cy="378" r="68" fill="#86EFAC" />
            </g>
            {/* Window Mullions */}
            <line x1="250" y1="0" x2="250" y2="415" stroke="#5C3414" strokeWidth="11" />
            <line x1="0" y1="205" x2="500" y2="205" stroke="#5C3414" strokeWidth="11" />
            {/* Gentle swaying sheer cream curtains */}
            <path
              d={`M -18 -14 L 122 -14 Q ${104 + curtainSway} 205 ${136 + curtainSway * 1.25} 430 L -18 430 Z`}
              fill="#FFFDF7"
              stroke="#EAD5BC"
              strokeWidth="3"
              opacity="0.86"
            />
            <path
              d={`M 378 -14 L 518 -14 L 518 430 L ${364 + curtainSway * 1.25} 430 Q ${396 + curtainSway} 205 378 -14 Z`}
              fill="#FFFDF7"
              stroke="#EAD5BC"
              strokeWidth="3"
              opacity="0.86"
            />
            {/* Curtain rod */}
            <rect x="-42" y="-26" width="584" height="14" rx="7" fill="#5C3414" />
          </g>

          {/* Diagonal Morning Sunbeams */}
          <polygon points="1260,105 1760,105 1060,1020 340,1020" fill="url(#ghMorningRay)" />
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g>
          {/* Honey Oak Floorboards */}
          <rect x="0" y="810" width="1920" height="270" fill="#B45309" />
          <rect x="0" y="810" width="1920" height="20" fill="#78350F" />
          {[200, 480, 760, 1040, 1320, 1600].map((lx, idx) => (
            <line key={idx} x1={lx} y1="830" x2={lx - 85} y2="1080" stroke="#78350F" strokeWidth="3.5" opacity="0.42" />
          ))}

          {/* Woven Straw Sunburst Rug */}
          <ellipse cx="960" cy="955" rx="410" ry="58" fill="#FEF3C7" stroke="#D97706" strokeWidth="6" />
          <ellipse cx="960" cy="955" rx="335" ry="42" fill="none" stroke="#F59E0B" strokeWidth="4" strokeDasharray="16 10" />

          {/* Framed Ghibli Hill Painting + Shelf (Left Wall) */}
          <g transform="translate(190, 195)">
            <rect x="0" y="0" width="215" height="155" rx="10" fill="#E0F2FE" stroke="#5C3414" strokeWidth="10" />
            <GhibliCumulusCloud x={125} y={50} scale={0.32} />
            <path d="M 8 145 Q 60 88 125 114 T 207 104 L 207 148 L 8 148 Z" fill="#22C55E" />
            <path d="M 8 148 Q 95 112 207 132 L 207 148 Z" fill="#15803D" />

            {/* Floating Book Shelf */}
            <rect x="255" y="128" width="235" height="18" rx="5" fill="#9A5B25" stroke="#2B2118" strokeWidth="3.5" />
            <rect x="275" y="64" width="24" height="64" rx="4" fill="#EF4444" stroke="#2B2118" strokeWidth="2.5" />
            <rect x="303" y="74" width="20" height="54" rx="4" fill="#FACC15" stroke="#2B2118" strokeWidth="2.5" />
            <rect x="328" y="58" width="24" height="70" rx="4" fill="#38BDF8" stroke="#2B2118" strokeWidth="2.5" />
            {/* Potted Plant */}
            <polygon points="405,86 455,86 446,128 414,128" fill="#D97706" stroke="#2B2118" strokeWidth="3" />
            <ellipse cx="418" cy="68" rx="15" ry="24" transform="rotate(-24 418 68)" fill="#15803D" />
            <ellipse cx="442" cy="66" rx="15" ry="24" transform="rotate(24 442 66)" fill="#22C55E" />
          </g>

          {/* Cozy Bed on Left */}
          <g transform="translate(80, 560)">
            <rect x="0" y="0" width="38" height="295" rx="10" fill="#9A5B25" stroke="#2B2118" strokeWidth="4" />
            <rect x="26" y="95" width="440" height="175" rx="18" fill="#38BDF8" stroke="#2B2118" strokeWidth="4.5" />
            <path d="M 30 140 Q 225 118 462 145 L 462 252 Q 462 268 442 268 L 30 268 Z" fill="#0284C7" opacity="0.45" />
            {/* Fluffy Cream Pillow */}
            <ellipse cx="115" cy="98" rx="76" ry="28" fill="#FFFBEB" stroke="#CBD5E1" strokeWidth="4" />
            <rect x="26" y="252" width="440" height="24" rx="6" fill="#9A5B25" stroke="#2B2118" strokeWidth="4" />
          </g>

          {/* Warm Wooden Nightstand & Alarm Clock (Right of Bed) */}
          <g transform="translate(1320, 625)">
            <rect x="0" y="30" width="185" height="190" rx="10" fill="#9A5B25" stroke="#2B2118" strokeWidth="4" />
            <rect x="18" y="54" width="149" height="62" rx="6" fill="#B45309" stroke="#2B2118" strokeWidth="3" />
            <circle cx="92" cy="85" r="7" fill="#FEF08A" />
            <rect x="18" y="132" width="149" height="68" rx="6" fill="#B45309" stroke="#2B2118" strokeWidth="3" />
            <circle cx="92" cy="166" r="7" fill="#FEF08A" />
            {/* Desk Lamp */}
            <rect x="110" y="18" width="46" height="12" rx="4" fill="#475569" />
            <line x1="133" y1="18" x2="133" y2="-28" stroke="#475569" strokeWidth="7" />
            <polygon points="104,-26 162,-26 148,-64 118,-64" fill="#FEF08A" stroke="#D97706" strokeWidth="3" />
          </g>
        </g>
      );
    }

    return (
      <g opacity="0.72">
        <path d="M -20 960 Q 120 880 180 1080 L -20 1080 Z" fill="#15803D" />
        <path d="M 1940 940 Q 1790 870 1740 1080 L 1940 1080 Z" fill="#15803D" />
      </g>
    );
  }

  // ---------------- 2. GHIBLI TOY & DURIAN STALL (Scene 2) ----------------
  if (type === 'ghibli_toy_durian_stall') {
    const cloudDrift = (frame * 0.25) % 180;

    if (layer === 'far') {
      return (
        <g>
          <defs>
            <linearGradient id="ghStallSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1D6FA5" />
              <stop offset="55%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#E0F2FE" />
            </linearGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#ghStallSky)" />
          <GhibliCumulusCloud x={280 + cloudDrift * 0.4} y={145} scale={1.15} />
          <GhibliCumulusCloud x={1480 - cloudDrift * 0.3} y={175} scale={1.0} />
          {/* Distant Terracotta Neighborhood Rooftops & Trees */}
          <path d="M 0 650 Q 380 560 880 630 T 1920 605 L 1920 820 L 0 820 Z" fill="#86EFAC" />
          <path d="M 0 695 Q 480 620 1040 680 T 1920 660 L 1920 830 L 0 830 Z" fill="#22C55E" />
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g>
          {/* Warm Sunlit Pavement */}
          <rect x="0" y="760" width="1920" height="320" fill="#EAD5BC" />
          <rect x="0" y="760" width="1920" height="18" fill="#CBD5E1" />

          {/* LEFT: Cheerful Hobby & Blind Box Shop ("TOKO HOKI") */}
          <g transform="translate(80, 195)">
            <rect x="0" y="60" width="600" height="505" rx="14" fill="#FFFBEB" stroke="#2B2118" strokeWidth="5" />
            {/* Striped Pastel Awning */}
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
              <rect
                key={i}
                x={-12 + i * 78}
                y="24"
                width="78"
                height="62"
                rx="8"
                fill={i % 2 === 0 ? '#F59E0B' : '#FFFDF7'}
                stroke="#2B2118"
                strokeWidth="3.5"
              />
            ))}
            {/* Signboard */}
            <rect x="135" y="-26" width="330" height="58" rx="12" fill="#0284C7" stroke="#2B2118" strokeWidth="4" />
            <text x="300" y="13" fill="#FEF08A" fontSize="30" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
              TOKO HOKI · GACHA
            </text>
            {/* Colorful Blind Box Display Shelves */}
            <rect x="36" y="120" width="528" height="360" rx="10" fill="#E0F2FE" stroke="#94A3B8" strokeWidth="4" />
            {[185, 295, 405].map((sy, rIdx) => (
              <g key={rIdx}>
                <rect x="46" y={sy} width="508" height="14" rx="4" fill="#9A5B25" />
                {[0, 1, 2, 3, 4, 5].map((bIdx) => {
                  const colors = ['#EF4444', '#FACC15', '#38BDF8', '#22C55E', '#F472B6', '#A855F7'];
                  const col = colors[(rIdx * 2 + bIdx) % colors.length];
                  return (
                    <g key={bIdx} transform={`translate(${74 + bIdx * 80}, ${sy - 56})`}>
                      <rect x="0" y="0" width="56" height="56" rx="8" fill={col} stroke="#2B2118" strokeWidth="3" />
                      <text x="28" y="38" fill="#FFFFFF" fontSize="26" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
                        ?
                      </text>
                    </g>
                  );
                })}
              </g>
            ))}
          </g>

          {/* RIGHT: Sunlit Roadside Durian Stall ("DUREN SUPER") */}
          <g transform="translate(1285, 225)">
            {/* Timber Frame & Green-Cream Canopy */}
            <rect x="35" y="95" width="22" height="440" fill="#9A5B25" stroke="#2B2118" strokeWidth="3.5" />
            <rect x="515" y="95" width="22" height="440" fill="#9A5B25" stroke="#2B2118" strokeWidth="3.5" />
            {[0, 1, 2, 3, 4, 5, 6].map((i) => (
              <rect
                key={i}
                x={-8 + i * 84}
                y="24"
                width="84"
                height="78"
                rx="10"
                fill={i % 2 === 0 ? '#15803D' : '#FFFBEB'}
                stroke="#2B2118"
                strokeWidth="3.5"
              />
            ))}
            {/* Handwritten Stall Sign */}
            <rect x="130" y="122" width="310" height="58" rx="10" fill="#1E293B" stroke="#F59E0B" strokeWidth="4" />
            <text x="285" y="160" fill="#FEF08A" fontSize="28" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
              DUREN JATOHAN 👑
            </text>
            {/* Wooden Stall Counter & Heaped Golden-Green Durians */}
            <rect x="20" y="355" width="530" height="180" rx="12" fill="#9A5B25" stroke="#2B2118" strokeWidth="4.5" />
            <rect x="38" y="375" width="494" height="24" rx="6" fill="#D97706" />
            {[95, 175, 255, 335, 415, 480].map((dx, idx) => (
              <g key={idx} transform={`translate(${dx}, ${335 - (idx % 2) * 14})`}>
                <ellipse cx="0" cy="0" rx="34" ry="29" fill={idx % 2 === 0 ? '#84CC16' : '#65A30D'} stroke="#2B2118" strokeWidth="3" />
                <polygon points="-24,-14 -16,-32 -6,-18" fill="#65A30D" />
                <polygon points="-4,-20 4,-36 14,-20" fill="#A3E635" />
                <polygon points="14,-16 24,-30 28,-10" fill="#65A30D" />
                <path d="M -20 4 L -8 -6 L 4 6 L 16 -6 L 24 4" stroke="#365314" strokeWidth="2.5" fill="none" />
              </g>
            ))}
          </g>
        </g>
      );
    }

    return (
      <g opacity="0.82">
        <circle cx="80" cy="995" r="76" fill="#15803D" />
        <circle cx="155" cy="1025" r="56" fill="#22C55E" />
        <circle cx="1840" cy="1005" r="74" fill="#15803D" />
        <circle cx="1765" cy="1035" r="52" fill="#22C55E" />
      </g>
    );
  }

  // ---------------- 3. GHIBLI USED CAR SHOWROOM (Scene 3) ----------------
  if (type === 'ghibli_used_car_showroom') {
    const flagSway = Math.sin(frame * 0.08) * 6;
    const cloudDrift = (frame * 0.22) % 240;

    if (layer === 'far') {
      return (
        <g>
          <defs>
            <linearGradient id="ghCarSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1D6FA5" />
              <stop offset="58%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#E0F2FE" />
            </linearGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#ghCarSky)" />
          <GhibliCumulusCloud x={320 + cloudDrift * 0.4} y={165} scale={1.35} />
          <GhibliCumulusCloud x={1460 - cloudDrift * 0.35} y={145} scale={1.2} />
          {/* Rolling Distant Ghibli Green Hills */}
          <path d="M 0 660 Q 440 535 960 615 T 1920 570 L 1920 790 L 0 790 Z" fill="#86EFAC" />
          <path d="M 0 705 Q 520 620 1080 680 T 1920 645 L 1920 800 L 0 800 Z" fill="#22C55E" />
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g>
          {/* Showroom Office Kiosk (Center Back) */}
          <g transform="translate(650, 385)">
            <rect x="0" y="40" width="620" height="295" rx="14" fill="#F5E6D3" stroke="#2B2118" strokeWidth="4.5" />
            <polygon points="-24,46 644,46 610,-22 10,-22" fill="#D97706" stroke="#2B2118" strokeWidth="4.5" />
            <rect x="115" y="-58" width="390" height="58" rx="12" fill="#1E293B" stroke="#FACC15" strokeWidth="4" />
            <text x="310" y="-20" fill="#FACC15" fontSize="26" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
              SHOWROOM MOBIL BEKAS
            </text>
            {/* Big Sunlit Glass Showroom Windows */}
            <rect x="44" y="84" width="240" height="190" rx="8" fill="#BAE6FD" stroke="#2B2118" strokeWidth="4" />
            <rect x="336" y="84" width="240" height="190" rx="8" fill="#BAE6FD" stroke="#2B2118" strokeWidth="4" />
          </g>

          {/* Festive Colorful Triangle Bunting Flags */}
          <path d="M 0 215 Q 480 285 960 225 T 1920 210" stroke="#2B2118" strokeWidth="4" fill="none" />
          {Array.from({ length: 18 }).map((_, i) => {
            const bx = 65 + i * 105;
            const by = 228 + Math.sin((i / 18) * Math.PI * 2) * 28;
            const flagColors = ['#EF4444', '#FACC15', '#38BDF8', '#22C55E'];
            return (
              <polygon
                key={i}
                points={`${bx - 22},${by} ${bx + 22},${by} ${bx + flagSway},${by + 54}`}
                fill={flagColors[i % flagColors.length]}
                stroke="#2B2118"
                strokeWidth="2.5"
              />
            );
          })}

          {/* Clean Sunlit Showroom Concrete Lot */}
          <rect x="0" y="720" width="1920" height="360" fill="#E2E8F0" />
          <rect x="0" y="720" width="1920" height="14" fill="#94A3B8" />
          <line x1="260" y1="885" x2="640" y2="885" stroke="#FACC15" strokeWidth="8" />
          <line x1="1280" y1="885" x2="1660" y2="885" stroke="#FACC15" strokeWidth="8" />

          {/* LEFT CAR (Zonk Cracked Engine Car) — Hood centered around (430, 745) */}
          <StylizedSedan
            x={370}
            y={730}
            bodyLight="#FCA5A5"
            bodyMid="#EF4444"
            bodyDark="#B91C1C"
            plateText="MURAH!"
            facing={1}
          />

          {/* RIGHT CAR (Healthy Mint Engine Car) — Hood centered around (1490, 745) */}
          <StylizedSedan
            x={1550}
            y={730}
            bodyLight="#BAE6FD"
            bodyMid="#0EA5E9"
            bodyDark="#0369A1"
            plateText="MANTAP"
            facing={-1}
          />
        </g>
      );
    }

    return (
      <g opacity="0.75">
        <circle cx="55" cy="990" r="78" fill="#15803D" />
        <circle cx="1865" cy="990" r="78" fill="#15803D" />
      </g>
    );
  }

  // ---------------- 4. GHIBLI AUCTION WAREHOUSE (Scene 4) ----------------
  if (type === 'ghibli_auction_warehouse') {
    if (layer === 'far') {
      return (
        <g>
          <defs>
            <linearGradient id="ghWareWall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#EAD5BC" />
              <stop offset="100%" stopColor="#C8A986" />
            </linearGradient>
            <linearGradient id="ghWareBeam" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.46" />
              <stop offset="100%" stopColor="#FEF9C3" stopOpacity="0" />
            </linearGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#ghWareWall)" />
          {/* Steel Roof Trusses & High Clerestory Windows */}
          <rect x="0" y="0" width="1920" height="110" fill="#5C3414" />
          {[240, 720, 1200, 1620].map((wx, idx) => (
            <g key={idx} transform={`translate(${wx}, 135)`}>
              <rect x="0" y="0" width="220" height="115" rx="6" fill="#BAE6FD" stroke="#5C3414" strokeWidth="8" />
              <line x1="110" y1="0" x2="110" y2="115" stroke="#5C3414" strokeWidth="6" />
            </g>
          ))}
          {/* Diagonal Sunbeams from Clerestory Vents */}
          <polygon points="1200,135 1420,135 1780,960 1180,960" fill="url(#ghWareBeam)" />
          <polygon points="240,135 460,135 840,960 320,960" fill="url(#ghWareBeam)" opacity="0.65" />
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g>
          {/* Warm Timber Warehouse Floor */}
          <rect x="0" y="765" width="1920" height="315" fill="#9A5B25" />
          <rect x="0" y="765" width="1920" height="18" fill="#5C3414" />

          {/* Exposed Wall Water Pipe on Back Right Wall (aligned with XRayOverlay x~1570, y~430) */}
          <g transform="translate(1390, 320)">
            <path
              d="M 0 0 L 0 110 L 340 110 L 340 240"
              stroke="#64748B"
              strokeWidth="28"
              fill="none"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            <path
              d="M 0 0 L 0 110 L 340 110 L 340 240"
              stroke="#94A3B8"
              strokeWidth="12"
              fill="none"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            <rect x="165" y="90" width="26" height="40" rx="4" fill="#475569" stroke="#1E293B" strokeWidth="3" />
          </g>

          {/* Auction Banner & Stacked Cardboard / Wooden Lots */}
          <rect x="760" y="255" width="430" height="68" rx="12" fill="#B91C1C" stroke="#2B2118" strokeWidth="4.5" />
          <text x="975" y="300" fill="#FEF08A" fontSize="30" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
            LELANG GUDANG · LOT #88
          </text>

          {/* Left Stacked Crates */}
          <g transform="translate(115, 535)">
            <rect x="0" y="95" width="260" height="190" rx="8" fill="#D97706" stroke="#5C3414" strokeWidth="5" />
            <line x1="0" y1="95" x2="260" y2="285" stroke="#5C3414" strokeWidth="4" opacity="0.55" />
            <rect x="45" y="-35" width="175" height="130" rx="8" fill="#F5E6D3" stroke="#9A5B25" strokeWidth="4.5" />
            <text x="132" y="38" fill="#5C3414" fontSize="22" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
              LOT #07
            </text>
          </g>

          {/* Right Wooden Crate Pedestal + Vintage Leather Suitcase (at x~1340, y~785) */}
          <g transform="translate(1195, 765)">
            <rect x="0" y="40" width="290" height="125" rx="8" fill="#9A5B25" stroke="#2B2118" strokeWidth="4.5" />
            <rect x="20" y="56" width="250" height="22" rx="4" fill="#B45309" />
            {/* Weathered Vintage Leather Suitcase (center at x=1340, y=735) */}
            <g transform="translate(30, -90)">
              <rect x="0" y="0" width="230" height="132" rx="14" fill="#7C2D12" stroke="#2B2118" strokeWidth="5" />
              <rect x="46" y="0" width="22" height="132" fill="#D97706" stroke="#2B2118" strokeWidth="3" />
              <rect x="162" y="0" width="22" height="132" fill="#D97706" stroke="#2B2118" strokeWidth="3" />
              <path d="M 88 0 L 88 -22 Q 115 -34 142 -22 L 142 0" stroke="#451A03" strokeWidth="10" fill="none" />
              <rect x="49" y="54" width="16" height="22" rx="3" fill="#FACC15" stroke="#2B2118" strokeWidth="2.5" />
              <rect x="165" y="54" width="16" height="22" rx="3" fill="#FACC15" stroke="#2B2118" strokeWidth="2.5" />
            </g>
          </g>
        </g>
      );
    }

    return (
      <g opacity="0.78">
        <rect x="-20" y="885" width="190" height="210" rx="8" fill="#5C3414" />
        <rect x="1750" y="885" width="190" height="210" rx="8" fill="#5C3414" />
      </g>
    );
  }

  // ---------------- 5. GHIBLI MODERN CAFE (Scene 5) ----------------
  if (type === 'ghibli_modern_cafe') {
    if (layer === 'far') {
      return (
        <g>
          <defs>
            <linearGradient id="ghCafeWall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFBEB" />
              <stop offset="100%" stopColor="#F5E6D3" />
            </linearGradient>
            <linearGradient id="ghCafeGlass" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#E0F2FE" />
            </linearGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#ghCafeWall)" />
          {/* Tall Sunlit Cafe Glass Windows */}
          <g transform="translate(360, 85)">
            <rect x="0" y="0" width="1200" height="585" rx="16" fill="url(#ghCafeGlass)" stroke="#5C3414" strokeWidth="16" />
            <GhibliCumulusCloud x={290} y={130} scale={0.95} />
            <GhibliCumulusCloud x={910} y={115} scale={0.85} />
            {/* Lush Green Trees Outside */}
            <circle cx="195" cy="480" r="145" fill="#15803D" />
            <circle cx="330" cy="450" r="130" fill="#22C55E" />
            <circle cx="965" cy="485" r="145" fill="#15803D" />
            <circle cx="1095" cy="460" r="120" fill="#22C55E" />
            <line x1="400" y1="0" x2="400" y2="585" stroke="#5C3414" strokeWidth="14" />
            <line x1="800" y1="0" x2="800" y2="585" stroke="#5C3414" strokeWidth="14" />
          </g>
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g>
          {/* Cafe Floor & Warm Pendant Lights */}
          <rect x="0" y="790" width="1920" height="290" fill="#D6B896" />
          {[560, 960, 1360].map((lx, idx) => (
            <g key={idx} transform={`translate(${lx}, 0)`}>
              <line x1="0" y1="0" x2="0" y2="120" stroke="#2B2118" strokeWidth="5" />
              <path d="M -38 155 Q 0 112 38 155 Z" fill="#F59E0B" stroke="#2B2118" strokeWidth="4" />
              <circle cx="0" cy="160" r="12" fill="#FEF08A" />
            </g>
          ))}

          {/* Lush Indoor Monstera Plants (Left & Right Corners) */}
          {[145, 1775].map((px, idx) => (
            <g key={idx} transform={`translate(${px}, 680)`}>
              <polygon points="-42,40 42,40 32,125 -32,125" fill="#D97706" stroke="#2B2118" strokeWidth="4" />
              <ellipse cx="-24" cy="-12" rx="28" ry="52" transform="rotate(-24 -24 -12)" fill="#15803D" />
              <ellipse cx="24" cy="-18" rx="28" ry="54" transform="rotate(24 24 -18)" fill="#22C55E" />
              <ellipse cx="0" cy="-42" rx="24" ry="48" fill="#86EFAC" />
            </g>
          ))}

          {/* Cozy Wooden Cafe Negotiation Table Between MC (620) and Partner (1300) */}
          <g transform="translate(960, 825)">
            <rect x="-255" y="0" width="510" height="32" rx="10" fill="#9A5B25" stroke="#2B2118" strokeWidth="4.5" />
            <rect x="-220" y="32" width="440" height="18" fill="#5C3414" />
            <rect x="-200" y="50" width="28" height="205" fill="#5C3414" />
            <rect x="172" y="50" width="28" height="205" fill="#5C3414" />
            {/* Coffee Cups */}
            <rect x="-135" y="-26" width="34" height="26" rx="5" fill="#FFFDF7" stroke="#2B2118" strokeWidth="3" />
            <rect x="98" y="-26" width="34" height="26" rx="5" fill="#FFFDF7" stroke="#2B2118" strokeWidth="3" />
          </g>
        </g>
      );
    }

    return (
      <g opacity="0.72">
        <ellipse cx="60" cy="950" rx="70" ry="120" fill="#15803D" />
        <ellipse cx="1860" cy="950" rx="70" ry="120" fill="#15803D" />
      </g>
    );
  }

  // ---------------- 6. GHIBLI WARM DINING ROOM (Scene 7) ----------------
  if (type === 'ghibli_warm_dining_room') {
    const glowPulse = 0.88 + 0.12 * Math.sin(frame * 0.08);

    if (layer === 'far') {
      return (
        <g>
          <defs>
            <linearGradient id="ghDinWall" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3B2316" />
              <stop offset="62%" stopColor="#5C3414" />
              <stop offset="100%" stopColor="#2B1810" />
            </linearGradient>
            <radialGradient id="ghDinLampPool" cx="50%" cy="40%" r="55%">
              <stop offset="0%" stopColor="#FEF08A" stopOpacity={0.38 * glowPulse} />
              <stop offset="55%" stopColor="#F59E0B" stopOpacity={0.14 * glowPulse} />
              <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#ghDinWall)" />
          {/* Twilight Window Outside */}
          <g transform="translate(155, 165)">
            <rect x="0" y="0" width="290" height="325" rx="12" fill="#1E293B" stroke="#2B2118" strokeWidth="12" />
            <circle cx="220" cy="70" r="24" fill="#FEF9C3" opacity="0.88" />
            <line x1="145" y1="0" x2="145" y2="325" stroke="#2B2118" strokeWidth="9" />
            <line x1="0" y1="162" x2="290" y2="162" stroke="#2B2118" strokeWidth="9" />
          </g>
          <rect width="1920" height="1080" fill="url(#ghDinLampPool)" />
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g>
          {/* Warm Dining Floor */}
          <rect x="0" y="810" width="1920" height="270" fill="#452818" />

          {/* Hanging Intimate Warm Dining Pendant */}
          <g transform="translate(960, 0)">
            <line x1="0" y1="0" x2="0" y2="195" stroke="#1E1715" strokeWidth="6" />
            <path d="M -88 265 Q 0 185 88 265 Z" fill="#D97706" stroke="#2B2118" strokeWidth="5" />
            <circle cx="0" cy="272" r="22" fill="#FEF08A" opacity={glowPulse} />
          </g>

          {/* Family Photo Frame on Center-Back Wall */}
          <g transform="translate(885, 365)">
            <rect x="0" y="0" width="150" height="115" rx="8" fill="#FEF3C7" stroke="#2B2118" strokeWidth="7" />
            <circle cx="52" cy="48" r="16" fill="#0284C7" />
            <circle cx="96" cy="52" r="15" fill="#F59E0B" />
            <path d="M 30 98 Q 52 72 74 98 M 74 98 Q 96 74 118 98" fill="#1E293B" />
          </g>

          {/* Cozy Family Dining Table Between Adit (700) and Dodi (1240) */}
          <g transform="translate(970, 820)">
            <rect x="-250" y="0" width="500" height="30" rx="10" fill="#9A5B25" stroke="#2B2118" strokeWidth="4.5" />
            <rect x="-215" y="30" width="430" height="18" fill="#5C3414" />
            <rect x="-195" y="48" width="28" height="212" fill="#5C3414" />
            <rect x="167" y="48" width="28" height="212" fill="#5C3414" />
            {/* Warm Rice Bowls & Soup Pot */}
            <path d="M -145 -20 L -95 -20 Q -98 0 -120 0 Q -142 0 -145 -20 Z" fill="#FFFDF7" stroke="#2B2118" strokeWidth="3" />
            <path d="M 95 -20 L 145 -20 Q 142 0 120 0 Q 98 0 95 -20 Z" fill="#FFFDF7" stroke="#2B2118" strokeWidth="3" />
            <ellipse cx="0" cy="-14" rx="52" ry="18" fill="#F59E0B" stroke="#2B2118" strokeWidth="3.5" />
          </g>
        </g>
      );
    }

    return (
      <g opacity="0.55">
        <rect x="0" y="0" width="1920" height="1080" fill="none" stroke="#090D16" strokeWidth="32" />
      </g>
    );
  }

  // ---------------- 7. GHIBLI SUNSET HILL (Scene 8) ----------------
  if (type === 'ghibli_sunset_hill') {
    const grassSway = Math.sin(frame * 0.08) * 10;
    const walkStep = Math.sin(frame * 0.09) * 6;
    const walkerShift = (frame * 0.65) % 90;

    if (layer === 'far') {
      return (
        <g>
          <defs>
            <linearGradient id="ghSunsetSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1E40AF" />
              <stop offset="38%" stopColor="#F472B6" />
              <stop offset="72%" stopColor="#FB923C" />
              <stop offset="100%" stopColor="#FDE047" />
            </linearGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#ghSunsetSky)" />
          {/* Luminous Golden Setting Sun */}
          <circle cx="960" cy="640" r="145" fill="#FEF08A" opacity="0.88" />
          <circle cx="960" cy="640" r="215" fill="#FDBA74" opacity="0.28" />
          {/* Golden-Lit Cumulus Clouds */}
          <GhibliCumulusCloud x={340} y={240} scale={1.15} warm />
          <GhibliCumulusCloud x={1480} y={210} scale={1.25} warm />
        </g>
      );
    }

    if (layer === 'mid') {
      return (
        <g>
          {/* Distant Sunlit Coastal Horizon */}
          <path d="M 0 700 Q 480 655 960 690 T 1920 675 L 1920 1080 L 0 1080 Z" fill="#15803D" />
          <path d="M 0 755 Q 520 710 1040 748 T 1920 725 L 1920 1080 L 0 1080 Z" fill="#22C55E" />

          {/* Winding Golden Sunlit Park Promenade & Healthy Happy Silhouettes Walking */}
          <path d="M 160 835 Q 960 765 1780 830 L 1780 875 Q 960 805 160 878 Z" fill="#FDE68A" opacity="0.82" />
          {/* Distant Healthy People Walking Together */}
          {[
            { bx: 310 + walkerShift * 0.5, by: 790, s: 0.72 },
            { bx: 365 + walkerShift * 0.5, by: 796, s: 0.65 },
            { bx: 1470 - walkerShift * 0.45, by: 788, s: 0.7 },
          ].map((p, idx) => (
            <g key={idx} transform={`translate(${p.bx}, ${p.by}) scale(${p.s})`}>
              <circle cx="0" cy="-42" r="12" fill="#2B2118" />
              <rect x="-10" y="-28" width="20" height="36" rx="8" fill="#2B2118" />
              <line x1="-5" y1="6" x2={-8 + walkStep} y2="34" stroke="#2B2118" strokeWidth="7" strokeLinecap="round" />
              <line x1="5" y1="6" x2={8 - walkStep} y2="34" stroke="#2B2118" strokeWidth="7" strokeLinecap="round" />
            </g>
          ))}

          {/* Wooden Balcony / Hilltop Fence Railing */}
          <rect x="0" y="885" width="1920" height="18" rx="6" fill="#9A5B25" stroke="#2B2118" strokeWidth="3.5" />
          {[180, 480, 780, 1140, 1440, 1740].map((px) => (
            <rect key={px} x={px} y="885" width="24" height="195" fill="#78350F" stroke="#2B2118" strokeWidth="3.5" />
          ))}

          {/* Foreground Sunlit Grass Hilltop */}
          <path d="M 0 945 Q 480 905 960 940 T 1920 925 L 1920 1080 L 0 1080 Z" fill="#15803D" />
        </g>
      );
    }

    return (
      <g opacity="0.85">
        {/* Wind-Swept Golden Grass Blades */}
        {[85, 165, 245, 1665, 1745, 1835].map((gx, idx) => (
          <path
            key={idx}
            d={`M ${gx} 1080 Q ${gx + grassSway} 990 ${gx + grassSway * 1.4} 935`}
            stroke="#86EFAC"
            strokeWidth="8"
            fill="none"
            strokeLinecap="round"
          />
        ))}
      </g>
    );
  }

  return null;
};
