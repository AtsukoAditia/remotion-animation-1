import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import charactersRaw from '../../../story/characters.json';
import { CharacterAppearance, SceneItem } from '../../types';
import { AditReusableRig, GlobalCharacterId } from '../characters/AditReusableRig';

const characters = charactersRaw as unknown as Record<string, CharacterAppearance>;

const GhibliCloud9x16: React.FC<{
  x: number;
  y: number;
  scale?: number;
  warm?: boolean;
}> = ({ x, y, scale = 1, warm = false }) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    <g fill={warm ? '#FDBA74' : '#BFDBFE'} opacity="0.65" transform="translate(6, 14)">
      <circle cx="-68" cy="12" r="42" />
      <circle cx="-14" cy="2" r="58" />
      <circle cx="44" cy="8" r="48" />
      <circle cx="92" cy="18" r="34" />
    </g>
    <g fill={warm ? '#FFFBEB' : '#FFFFFF'}>
      <circle cx="-68" cy="10" r="42" />
      <circle cx="-14" cy="0" r="58" />
      <circle cx="44" cy="6" r="48" />
      <circle cx="92" cy="16" r="34" />
      <ellipse cx="14" cy="32" rx="108" ry="22" />
    </g>
  </g>
);

const Sedan9x16: React.FC<{
  x: number;
  y: number;
  scale?: number;
  bodyLight: string;
  bodyMid: string;
  bodyDark: string;
  plateText: string;
  facing?: 1 | -1;
}> = ({ x, y, scale = 0.72, bodyLight, bodyMid, bodyDark, plateText, facing = 1 }) => (
  <g transform={`translate(${x}, ${y}) scale(${facing * scale}, ${scale})`}>
    <ellipse cx="0" cy="122" rx="225" ry="24" fill="rgba(30, 58, 138, 0.24)" />
    <circle cx="-128" cy="96" r="38" fill="#1E293B" stroke="#0F172A" strokeWidth="5" />
    <circle cx="-128" cy="96" r="20" fill="#CBD5E1" stroke="#475569" strokeWidth="3" />
    <circle cx="128" cy="96" r="38" fill="#1E293B" stroke="#0F172A" strokeWidth="5" />
    <circle cx="128" cy="96" r="20" fill="#CBD5E1" stroke="#475569" strokeWidth="3" />
    <path
      d="M -135 16 L -90 -60 Q -74 -76 -40 -76 L 60 -76 Q 90 -76 112 -46 L 148 14 Z"
      fill={bodyLight}
      stroke="#2B2118"
      strokeWidth="4"
    />
    <path
      d="M -78 -54 Q -66 -66 -38 -66 L 52 -66 Q 74 -66 94 -40 L 122 8 L -110 8 Z"
      fill="#BAE6FD"
      stroke="#1E293B"
      strokeWidth="3.5"
    />
    <path
      d="M -204 18 Q -206 -4 -166 -6 L 170 -4 Q 210 2 214 26 L 214 86 Q 214 96 196 96 L -190 96 Q -206 96 -206 82 Z"
      fill={bodyMid}
      stroke="#2B2118"
      strokeWidth="4.5"
    />
    <rect x="-200" y="66" width="408" height="28" rx="10" fill={bodyDark} opacity="0.88" />
    <rect x="170" y="24" width="36" height="20" rx="6" fill="#FEF08A" stroke="#2B2118" strokeWidth="3" />
    <g transform={`translate(102, 74) scale(${facing}, 1)`}>
      <rect x="-40" y="-12" width="80" height="22" rx="4" fill="#FFFBEB" stroke="#1E293B" strokeWidth="2.5" />
      <text x="0" y="4" fill="#1E293B" fontSize="13" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
        {plateText}
      </text>
    </g>
  </g>
);

export const XRayFullNativeScene: React.FC<{
  scene: SceneItem;
  isTalking: boolean;
  talkFrame: number;
  beatIdx: number;
  beatProgress: number;
  liveSuspicion: number;
  enableLighting: boolean;
  uidPrefix: string;
}> = ({
  scene,
  isTalking,
  talkFrame,
  beatIdx,
  beatProgress,
  liveSuspicion,
  enableLighting,
  uidPrefix,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cam = scene.camera;
  const sceneProg = Math.min(1, frame / Math.max(1, scene.durationInFrames));
  const zoom = cam
    ? interpolate(sceneProg, [0, 1], [cam.zoomFrom ?? cam.zoom_from ?? 1, cam.zoomTo ?? cam.zoom_to ?? 1], {
        easing: Easing.inOut(Easing.ease),
      })
    : 1;
  const panX = cam
    ? interpolate(
        sceneProg,
        [0, 1],
        [(cam.panXFrom ?? cam.pan_x?.[0] ?? 0) * 0.6, (cam.panXTo ?? cam.pan_x?.[1] ?? 0) * 0.6]
      )
    : 0;
  const breathX = Math.sin(frame * 0.045) * 3.5;
  const breathY = Math.cos(frame * 0.038) * 2.5;
  const shakeFade = cam?.shake ? Math.max(0, 1 - frame / 28) : 0;
  const shakeX = cam?.shake ? Math.sin(frame * 2.5) * 6 * shakeFade : 0;
  const shakeY = cam?.shake ? Math.cos(frame * 2.9) * 5 * shakeFade : 0;

  const camTransform = `translate(${540 + panX + breathX + shakeX}, ${960 + breathY + shakeY}) scale(${zoom}) translate(-540, -960)`;

  // ---------------- SCENE 1: GHIBLI BEDROOM MORNING ----------------
  if (scene.id === 'scene_01_hook_kondisikan') {
    const curtainSway = Math.sin(frame * 0.06) * 14;
    const shatterAt = scene.xrayEffect?.shatterTriggerFrame ?? 38;
    const isShattered = frame >= shatterAt;
    const shakePre = !isShattered && frame >= shatterAt - 12 ? Math.sin(frame * 2.8) * 5 : 0;
    const activeFrom = scene.xrayEffect?.activeFromFrame ?? 6;
    const pulseWave = ((frame - activeFrom) % 24) / 24;
    const badgePop = isShattered
      ? spring({ frame: Math.max(0, frame - shatterAt), fps, config: { damping: 12, stiffness: 200 } })
      : 0;

    return (
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <defs>
          <linearGradient id="xf_s1_wall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFBEB" />
            <stop offset="65%" stopColor="#F5E6D3" />
            <stop offset="100%" stopColor="#EAD5BC" />
          </linearGradient>
          <linearGradient id="xf_s1_sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1D6FA5" />
            <stop offset="58%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#E0F2FE" />
          </linearGradient>
        </defs>
        <rect width="1080" height="1920" fill="url(#xf_s1_wall)" />
        <g transform={camTransform}>
          {/* Wainscot + Sunlit Window */}
          <rect x="0" y="1035" width="1080" height="18" fill="#9A5B25" stroke="#2B2118" strokeWidth="3" />
          <rect x="0" y="1053" width="1080" height="220" fill="#EAD5BC" />
          <g transform="translate(520, 325)">
            <rect x="0" y="0" width="465" height="515" rx="18" fill="url(#xf_s1_sky)" stroke="#5C3414" strokeWidth="14" />
            <circle cx="360" cy="105" r="46" fill="#FEF08A" opacity="0.92" />
            <GhibliCloud9x16 x={150} y={165} scale={0.72} />
            <circle cx="115" cy="460" r="88" fill="#15803D" />
            <circle cx="215" cy="445" r="78" fill="#22C55E" />
            <line x1="232" y1="0" x2="232" y2="515" stroke="#5C3414" strokeWidth="10" />
            <line x1="0" y1="255" x2="465" y2="255" stroke="#5C3414" strokeWidth="10" />
            <path
              d={`M -14 -12 L 105 -12 Q ${92 + curtainSway} 250 ${118 + curtainSway * 1.2} 525 L -14 525 Z`}
              fill="#FFFDF7"
              stroke="#EAD5BC"
              strokeWidth="3"
              opacity="0.86"
            />
            <path
              d={`M 360 -12 L 479 -12 L 479 525 L ${346 + curtainSway * 1.2} 525 Q ${372 + curtainSway} 250 360 -12 Z`}
              fill="#FFFDF7"
              stroke="#EAD5BC"
              strokeWidth="3"
              opacity="0.86"
            />
          </g>
          {enableLighting && (
            <polygon points="520,325 985,325 560,1360 40,1360" fill="#FEF08A" opacity="0.24" />
          )}

          {/* Honey Oak Floor & Straw Rug */}
          <rect x="0" y="1265" width="1080" height="655" fill="#B45309" />
          <rect x="0" y="1265" width="1080" height="18" fill="#78350F" />
          <ellipse cx="540" cy="1405" rx="370" ry="52" fill="#FEF3C7" stroke="#D97706" strokeWidth="6" />

          {/* Cozy Bed on Left */}
          <g transform="translate(30, 960)">
            <rect x="0" y="0" width="32" height="310" rx="9" fill="#9A5B25" stroke="#2B2118" strokeWidth="4" />
            <rect x="24" y="105" width="305" height="185" rx="16" fill="#38BDF8" stroke="#2B2118" strokeWidth="4" />
            <ellipse cx="94" cy="108" rx="58" ry="24" fill="#FFFBEB" stroke="#CBD5E1" strokeWidth="3.5" />
          </g>

          {/* MC Adit (x: 410, y: 1005, scale: 1.12) */}
          <AditReusableRig
            characterId="mc_adit"
            artStyle="ghibli_cel"
            lightingPreset="sunlit_right"
            actor={{
              characterId: 'mc_adit',
              view: 'front',
              facing: 1,
              x: 410,
              y: 1005,
              scale: 1.12,
              mood: 'smirk',
              pose: 'swipe_reject',
              xrayEyes: true,
            }}
            isTalking={isTalking}
            talkFrame={talkFrame}
            beatIdx={beatIdx}
            beatProgress={beatProgress}
            uid={`${uidPrefix}s1_mc`}
          />

          {/* Eye Cyan-Gold Rings */}
          {frame >= activeFrom &&
            [
              { cx: 410 - 29 * 1.12, cy: 1005 - 96 * 1.12 },
              { cx: 410 + 29 * 1.12, cy: 1005 - 96 * 1.12 },
            ].map((eye, idx) => (
              <g key={idx} transform={`translate(${eye.cx}, ${eye.cy})`}>
                <circle cx="0" cy="0" r={16 + pulseWave * 28} fill="none" stroke="#38BDF8" strokeWidth="3.5" opacity={1 - pulseWave} />
                <circle cx="0" cy="0" r={15} fill="none" stroke="#FACC15" strokeWidth="2.5" strokeDasharray="8 6" transform={`rotate(${frame * 5})`} />
              </g>
            ))}

          {/* 18+ Frosted Panel -> Shatters into Gold Coins */}
          <g transform={`translate(${760 + shakePre}, 855)`}>
            {!isShattered ? (
              <g>
                <rect x="-112" y="-78" width="224" height="156" rx="22" fill="rgba(244, 63, 94, 0.28)" stroke="#FDA4AF" strokeWidth="4" />
                <rect x="-54" y="-26" width="108" height="52" rx="14" fill="#DC2626" stroke="#FEF08A" strokeWidth="3" />
                <text x="0" y="11" fill="#FFFFFF" fontSize="34" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
                  18+
                </text>
                <text x="0" y="-44" fill="#FFF1F2" fontSize="16" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
                  OTAK KOTOR
                </text>
              </g>
            ) : (
              <g>
                <circle cx="0" cy="0" r={22 + (frame - shatterAt) * 14} fill="none" stroke="#FACC15" strokeWidth="5" opacity={Math.max(0, 1 - (frame - shatterAt) / 18)} />
                {Array.from({ length: 16 }).map((_, i) => {
                  const dt = Math.max(0, frame - shatterAt);
                  const ang = (i / 16) * Math.PI * 2;
                  const sp = 11 + (i % 4) * 4;
                  const px = Math.cos(ang) * sp * dt;
                  const py = Math.sin(ang) * sp * dt + 0.42 * dt * dt;
                  const op = interpolate(dt, [0, 22, 34], [1, 0.9, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
                  return (
                    <g key={i} transform={`translate(${px}, ${py}) rotate(${dt * 12})`} opacity={op}>
                      <circle cx="0" cy="0" r="16" fill="#FACC15" stroke="#B45309" strokeWidth="3" />
                      <text x="0" y="5" fill="#78350F" fontSize="13" fontWeight="900" textAnchor="middle">
                        Rp
                      </text>
                    </g>
                  );
                })}
              </g>
            )}
          </g>

          {/* Compact Informative Pill */}
          {isShattered && (
            <g transform={`translate(540, 620) scale(${badgePop})`}>
              <rect x="-185" y="-28" width="370" height="52" rx="999" fill="#F59E0B" stroke="#FEF08A" strokeWidth="3.5" />
              <text x="0" y="6" fill="#111827" fontSize="22" fontWeight="900" textAnchor="middle" fontFamily="Inter, sans-serif">
                KAYA DIAM-DIAM!
              </text>
            </g>
          )}
        </g>
      </svg>
    );
  }

  // ---------------- SCENE 2: GHIBLI TOY & DURIAN STALL ----------------
  if (scene.id === 'scene_02_cuan_receh') {
    const cloudDrift = (frame * 0.25) % 140;
    const localF = Math.max(0, frame - 15);
    const scanX = interpolate(localF, [0, 38], [350, 730], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.ease),
    });
    const scanDone = localF >= 34;
    const box3Reveal = interpolate(localF, [28, 44], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    const boxes = [
      { cx: 420, color: '#F87171', isSecret: false },
      { cx: 540, color: '#60A5FA', isSecret: false },
      { cx: 660, color: '#A855F7', isSecret: true },
    ];

    return (
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <defs>
          <linearGradient id="xf_s2_sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1D6FA5" />
            <stop offset="56%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#E0F2FE" />
          </linearGradient>
        </defs>
        <rect width="1080" height="1920" fill="url(#xf_s2_sky)" />
        <g transform={camTransform}>
          <GhibliCloud9x16 x={220 + cloudDrift * 0.35} y={320} scale={0.95} />
          <GhibliCloud9x16 x={830 - cloudDrift * 0.3} y={295} scale={0.85} />
          <path d="M 0 845 Q 260 760 540 820 T 1080 795 L 1080 1200 L 0 1200 Z" fill="#86EFAC" />
          <rect x="0" y="1210" width="1080" height="710" fill="#EAD5BC" />

          {/* Left: Toy Shop TOKO HOKI */}
          <g transform="translate(36, 470)">
            <rect x="0" y="60" width="465" height="680" rx="14" fill="#FFFBEB" stroke="#2B2118" strokeWidth="5" />
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <rect key={i} x={-6 + i * 79} y="20" width="79" height="58" rx="8" fill={i % 2 === 0 ? '#F59E0B' : '#FFFDF7'} stroke="#2B2118" strokeWidth="3.5" />
            ))}
            <rect x="75" y="-26" width="315" height="52" rx="12" fill="#0284C7" stroke="#2B2118" strokeWidth="4" />
            <text x="232" y="10" fill="#FEF08A" fontSize="26" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
              TOKO HOKI
            </text>
            {[170, 285].map((sy, rIdx) => (
              <g key={rIdx}>
                <rect x="30" y={sy} width="405" height="14" rx="4" fill="#9A5B25" />
                {[0, 1, 2, 3, 4].map((bIdx) => (
                  <rect key={bIdx} x={48 + bIdx * 76} y={sy - 52} width="52" height="52" rx="8" fill={['#EF4444', '#FACC15', '#38BDF8', '#22C55E', '#A855F7'][(rIdx + bIdx) % 5]} stroke="#2B2118" strokeWidth="3" />
                ))}
              </g>
            ))}
          </g>

          {/* Right: Durian Stall */}
          <g transform="translate(575, 500)">
            <rect x="26" y="85" width="20" height="625" fill="#9A5B25" stroke="#2B2118" strokeWidth="3.5" />
            <rect x="420" y="85" width="20" height="625" fill="#9A5B25" stroke="#2B2118" strokeWidth="3.5" />
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <rect key={i} x={-6 + i * 79} y="16" width="79" height="68" rx="10" fill={i % 2 === 0 ? '#15803D' : '#FFFBEB'} stroke="#2B2118" strokeWidth="3.5" />
            ))}
            <rect x="85" y="108" width="295" height="50" rx="10" fill="#1E293B" stroke="#F59E0B" strokeWidth="4" />
            <text x="232" y="142" fill="#FEF08A" fontSize="24" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
              DUREN SUPER
            </text>
            <rect x="12" y="455" width="440" height="255" rx="12" fill="#9A5B25" stroke="#2B2118" strokeWidth="4.5" />
            {[75, 165, 255, 345, 405].map((dx, idx) => (
              <ellipse key={idx} cx={dx} cy={432 - (idx % 2) * 12} rx="32" ry="26" fill={idx % 2 === 0 ? '#84CC16' : '#65A30D'} stroke="#2B2118" strokeWidth="3" />
            ))}
          </g>

          {/* Characters */}
          <AditReusableRig
            characterId="mc_adit"
            artStyle="ghibli_cel"
            lightingPreset="sunlit_right"
            actor={{ characterId: 'mc_adit', view: 'side', facing: 1, x: 205, y: 1035, scale: 1.0, mood: 'smirk', pose: 'hold_box', xrayEyes: true }}
            isTalking={isTalking}
            talkFrame={talkFrame}
            beatIdx={beatIdx}
            beatProgress={beatProgress}
            uid={`${uidPrefix}s2_mc`}
          />
          <AditReusableRig
            characterId="npc_dodi"
            artStyle="ghibli_cel"
            lightingPreset="sunlit_right"
            actor={{ characterId: 'npc_dodi', view: 'side', facing: -1, x: 875, y: 1040, scale: 1.0, mood: 'shock', pose: 'idle' }}
            isTalking={false}
            talkFrame={talkFrame}
            uid={`${uidPrefix}s2_dodi`}
          />

          {/* 3 Blind Boxes Pedestal Centered at (540, 1110) */}
          <rect x="350" y="1148" width="380" height="24" rx="8" fill="#9A5B25" stroke="#2B2118" strokeWidth="3.5" />
          {boxes.map((b, idx) => {
            const revealed = frame >= 15 && scanX >= b.cx - 12;
            const isGold = b.isSecret && revealed;
            return (
              <g key={idx} transform={`translate(${b.cx}, 1098)`}>
                <rect
                  x="-38"
                  y="-42"
                  width="76"
                  height="86"
                  rx="10"
                  fill={isGold ? 'rgba(56, 189, 248, 0.25)' : b.color}
                  stroke={isGold ? '#38BDF8' : '#2B2118'}
                  strokeWidth={isGold ? 4 : 3.5}
                  opacity={isGold ? 1 - box3Reveal * 0.28 : revealed ? 0.45 : 0.96}
                />
                {!revealed ? (
                  <text x="0" y="12" fill="#FFFFFF" fontSize="34" fontWeight="900" textAnchor="middle">
                    ?
                  </text>
                ) : b.isSecret ? (
                  <g transform={`translate(0, ${Math.sin(frame * 0.16) * 4})`}>
                    <polygon points="-12,-24 -6,-36 0,-26 6,-36 12,-24" fill="#FEF08A" stroke="#D97706" strokeWidth="2" />
                    <circle cx="0" cy="-12" r="13" fill="#FACC15" stroke="#FEF08A" strokeWidth="2" />
                    <path d="M -14 4 Q 0 -2 14 4 L 18 28 L -18 28 Z" fill="#F59E0B" stroke="#FEF08A" strokeWidth="2" />
                  </g>
                ) : (
                  <circle cx="0" cy="0" r="12" fill="#94A3B8" opacity="0.7" />
                )}
              </g>
            );
          })}
          {frame >= 15 && !scanDone && (
            <g>
              <line x1={scanX} y1="1038" x2={scanX} y2="1162" stroke="#38BDF8" strokeWidth="6" />
              <rect x={scanX - 18} y="1038" width="36" height="124" fill="#38BDF8" opacity="0.24" />
            </g>
          )}
          {box3Reveal > 0.25 && (
            <g transform={`translate(645, ${1005 - box3Reveal * 10}) scale(${Math.min(1, box3Reveal * 1.1)})`}>
              <rect x="-140" y="-22" width="280" height="42" rx="12" fill="#0F172A" stroke="#FACC15" strokeWidth="3" />
              <text x="0" y="5" fill="#FACC15" fontSize="18" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
                SECRET RARE · Rp4,5 JT
              </text>
            </g>
          )}
        </g>
      </svg>
    );
  }

  // ---------------- SCENE 3: GHIBLI USED CAR SHOWROOM ----------------
  if (scene.id === 'scene_03_mobil_bekas') {
    const flagSway = Math.sin(frame * 0.08) * 6;
    const reveal = interpolate(Math.max(0, frame - 12), [0, 22], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    const leftHood = { cx: 285, cy: 1120 };
    const rightHood = { cx: 795, cy: 1120 };

    return (
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <defs>
          <linearGradient id="xf_s3_sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1D6FA5" />
            <stop offset="56%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#E0F2FE" />
          </linearGradient>
        </defs>
        <rect width="1080" height="1920" fill="url(#xf_s3_sky)" />
        <g transform={camTransform}>
          <GhibliCloud9x16 x={220} y={325} scale={1.1} />
          <GhibliCloud9x16 x={820} y={295} scale={1.0} />
          <path d="M 0 855 Q 270 740 540 810 T 1080 770 L 1080 1040 L 0 1040 Z" fill="#86EFAC" />
          <path d="M 0 905 Q 320 825 640 885 T 1080 855 L 1080 1040 L 0 1040 Z" fill="#22C55E" />

          {/* Showroom Kiosk */}
          <g transform="translate(220, 565)">
            <rect x="0" y="45" width="640" height="295" rx="14" fill="#F5E6D3" stroke="#2B2118" strokeWidth="4.5" />
            <polygon points="-24,52 664,52 630,-16 10,-16" fill="#D97706" stroke="#2B2118" strokeWidth="4.5" />
            <rect x="115" y="-52" width="410" height="54" rx="12" fill="#1E293B" stroke="#FACC15" strokeWidth="4" />
            <text x="320" y="-16" fill="#FACC15" fontSize="24" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
              SHOWROOM MOBIL BEKAS
            </text>
            <rect x="48" y="88" width="245" height="185" rx="8" fill="#BAE6FD" stroke="#2B2118" strokeWidth="4" />
            <rect x="348" y="88" width="245" height="185" rx="8" fill="#BAE6FD" stroke="#2B2118" strokeWidth="4" />
          </g>

          {/* Festive Bunting Flags */}
          <path d="M 0 420 Q 540 485 1080 420" stroke="#2B2118" strokeWidth="4" fill="none" />
          {Array.from({ length: 11 }).map((_, i) => {
            const bx = 50 + i * 98;
            const by = 432 + Math.sin((i / 10) * Math.PI) * 28;
            return (
              <polygon
                key={i}
                points={`${bx - 20},${by} ${bx + 20},${by} ${bx + flagSway},${by + 48}`}
                fill={['#EF4444', '#FACC15', '#38BDF8', '#22C55E'][i % 4]}
                stroke="#2B2118"
                strokeWidth="2.5"
              />
            );
          })}

          {/* Concrete Lot */}
          <rect x="0" y="1020" width="1080" height="900" fill="#E2E8F0" />
          <rect x="0" y="1020" width="1080" height="14" fill="#94A3B8" />

          {/* Two Cars Framed inside 1080px */}
          <Sedan9x16 x={225} y={1135} scale={0.72} bodyLight="#FCA5A5" bodyMid="#EF4444" bodyDark="#B91C1C" plateText="MURAH!" facing={1} />
          <Sedan9x16 x={855} y={1135} scale={0.72} bodyLight="#BAE6FD" bodyMid="#0EA5E9" bodyDark="#0369A1" plateText="MANTAP" facing={-1} />

          {/* MC Adit Center */}
          <AditReusableRig
            characterId="mc_adit"
            artStyle="ghibli_cel"
            lightingPreset="sunlit_right"
            actor={{ characterId: 'mc_adit', view: 'front', facing: 1, x: 540, y: 970, scale: 0.96, mood: 'smirk', pose: 'arms_crossed', xrayEyes: true }}
            isTalking={isTalking}
            talkFrame={talkFrame}
            beatIdx={beatIdx}
            beatProgress={beatProgress}
            uid={`${uidPrefix}s3_mc`}
          />

          {/* X-Ray Cutaways Over Both Car Hoods */}
          {frame >= 12 && (
            <g opacity={reveal}>
              <line x1={516} y1={878} x2={leftHood.cx} y2={leftHood.cy} stroke="#38BDF8" strokeWidth="2.5" strokeDasharray="10 8" opacity="0.6" />
              <line x1={564} y1={878} x2={rightHood.cx} y2={rightHood.cy} stroke="#38BDF8" strokeWidth="2.5" strokeDasharray="10 8" opacity="0.6" />

              {/* Left Car Cracked Engine */}
              <g transform={`translate(${leftHood.cx}, ${leftHood.cy})`}>
                <rect x="-86" y="-44" width="172" height="88" rx="14" fill="rgba(15,23,42,0.88)" stroke="#EF4444" strokeWidth="4" />
                <rect x="-48" y="-22" width="96" height="44" rx="8" fill="#991B1B" stroke="#FCA5A5" strokeWidth="2.5" />
                <polyline points="-18,-20 -4,-2 -14,10 6,22" stroke="#FEF08A" strokeWidth="3.5" fill="none" strokeLinecap="round" />
                <g transform="translate(0, -76)">
                  <rect x="-112" y="-18" width="224" height="36" rx="10" fill="#DC2626" stroke="#FEF08A" strokeWidth="2.5" />
                  <text x="0" y="6" fill="#FFFFFF" fontSize="16" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
                    MESIN RETAK · ZONK!
                  </text>
                </g>
              </g>

              {/* Right Car Healthy Engine */}
              <g transform={`translate(${rightHood.cx}, ${rightHood.cy})`}>
                <rect x="-86" y="-44" width="172" height="88" rx="14" fill="rgba(15,23,42,0.88)" stroke="#38BDF8" strokeWidth="4" />
                <rect x="-48" y="-22" width="96" height="44" rx="8" fill="#0284C7" stroke="#BAE6FD" strokeWidth="2.5" />
                <circle cx="0" cy="0" r="15" fill="#0F172A" stroke="#4ADE80" strokeWidth="3.5" />
                <polyline points="-7,0 -2,6 8,-5" stroke="#4ADE80" strokeWidth="4" fill="none" strokeLinecap="round" />
                <g transform="translate(0, -76)">
                  <rect x="-112" y="-18" width="224" height="36" rx="10" fill="#0F172A" stroke="#4ADE80" strokeWidth="3" />
                  <text x="0" y="6" fill="#4ADE80" fontSize="16" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
                    MESIN SEHAT 100%
                  </text>
                </g>
              </g>
            </g>
          )}
        </g>
      </svg>
    );
  }

  // ---------------- SCENE 4: GHIBLI AUCTION WAREHOUSE ----------------
  if (scene.id === 'scene_04_lelang_koper') {
    const reveal = interpolate(Math.max(0, frame - 14), [0, 22], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    const dropOffset = (frame * 3.2) % 36;

    return (
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <defs>
          <linearGradient id="xf_s4_wall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#EAD5BC" />
            <stop offset="100%" stopColor="#C8A986" />
          </linearGradient>
          <linearGradient id="xf_s4_beam" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.46" />
            <stop offset="100%" stopColor="#FEF9C3" stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect width="1080" height="1920" fill="url(#xf_s4_wall)" />
        <g transform={camTransform}>
          {/* High Clerestory Windows & Sunbeams */}
          <rect x="0" y="0" width="1080" height="270" fill="#5C3414" />
          {[140, 620].map((wx, idx) => (
            <g key={idx} transform={`translate(${wx}, 305)`}>
              <rect x="0" y="0" width="260" height="125" rx="8" fill="#BAE6FD" stroke="#5C3414" strokeWidth="8" />
              <line x1="130" y1="0" x2="130" y2="125" stroke="#5C3414" strokeWidth="6" />
            </g>
          ))}
          <polygon points="620,305 880,305 1080,1260 540,1260" fill="url(#xf_s4_beam)" />

          {/* Timber Floor */}
          <rect x="0" y="1215" width="1080" height="705" fill="#9A5B25" />
          <rect x="0" y="1215" width="1080" height="18" fill="#5C3414" />

          {/* Exposed Wall Water Pipe */}
          <g transform="translate(650, 480)">
            <path d="M 0 0 L 0 95 L 330 95 L 330 220" stroke="#64748B" strokeWidth="24" fill="none" strokeLinejoin="round" strokeLinecap="round" />
            <path d="M 0 0 L 0 95 L 330 95 L 330 220" stroke="#94A3B8" strokeWidth="10" fill="none" strokeLinejoin="round" strokeLinecap="round" />
          </g>

          {/* Auction Banner */}
          <rect x="330" y="455" width="420" height="58" rx="12" fill="#B91C1C" stroke="#2B2118" strokeWidth="4" />
          <text x="540" y="493" fill="#FEF08A" fontSize="26" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
            LELANG GUDANG · LOT #88
          </text>

          {/* Wooden Pedestal + Vintage Leather Suitcase */}
          <g transform="translate(645, 1100)">
            <rect x="0" y="40" width="280" height="125" rx="8" fill="#9A5B25" stroke="#2B2118" strokeWidth="4.5" />
            <g transform="translate(25, -88)">
              <rect x="0" y="0" width="230" height="132" rx="14" fill="#7C2D12" stroke="#2B2118" strokeWidth="5" />
              <rect x="46" y="0" width="22" height="132" fill="#D97706" stroke="#2B2118" strokeWidth="3" />
              <rect x="162" y="0" width="22" height="132" fill="#D97706" stroke="#2B2118" strokeWidth="3" />
            </g>
          </g>

          {/* MC Adit Raising Paddle */}
          <AditReusableRig
            characterId="mc_adit"
            artStyle="ghibli_cel"
            lightingPreset="sunlit_right"
            actor={{ characterId: 'mc_adit', view: 'side', facing: 1, x: 280, y: 1030, scale: 1.05, mood: 'smirk', pose: 'raise_paddle', xrayEyes: true }}
            isTalking={isTalking}
            talkFrame={talkFrame}
            beatIdx={beatIdx}
            beatProgress={beatProgress}
            uid={`${uidPrefix}s4_mc`}
          />

          {/* X-Ray Suitcase Gold + Pipe Leak */}
          {frame >= 14 && (
            <g opacity={reveal}>
              <g transform="translate(785, 1078)">
                <rect x="-122" y="-72" width="244" height="144" rx="16" fill="rgba(15,23,42,0.84)" stroke="#38BDF8" strokeWidth="4.5" strokeDasharray="12 6" />
                <polygon points="-86,32 -72,4 8,4 22,32" fill="#FACC15" stroke="#B45309" strokeWidth="3" />
                <polygon points="-74,4 -60,-20 12,-20 22,4" fill="#FDE047" stroke="#D97706" strokeWidth="2.5" />
                <circle cx="64" cy="4" r="26" fill="#F59E0B" stroke="#FEF08A" strokeWidth="3.5" />
                <circle cx="64" cy="4" r="18" fill="#FFFBEB" />
                <g transform="translate(0, -104)">
                  <rect x="-152" y="-20" width="304" height="38" rx="10" fill="#0F172A" stroke="#FACC15" strokeWidth="3" />
                  <text x="0" y="5" fill="#FACC15" fontSize="16" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
                    EMAS + JAM KLASIK
                  </text>
                </g>
              </g>

              <g transform="translate(815, 575)">
                <circle cx="0" cy="0" r="42" fill="rgba(127,29,29,0.55)" stroke="#EF4444" strokeWidth="3.5" strokeDasharray="8 5" />
                <path d={`M 0 ${10 + dropOffset} Q 10 ${26 + dropOffset} 0 ${34 + dropOffset} Q -10 ${26 + dropOffset} 0 ${10 + dropOffset} Z`} fill="#38BDF8" opacity={1 - dropOffset / 36} />
                <rect x="-74" y="-72" width="148" height="30" rx="8" fill="#DC2626" stroke="#FEF08A" strokeWidth="2" />
                <text x="0" y="-52" fill="#FFFFFF" fontSize="14" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
                  PIPA BOCOR!
                </text>
              </g>
            </g>
          )}
        </g>
      </svg>
    );
  }

  // ---------------- SCENE 5: GHIBLI MODERN CAFE (HEARTBEAT LIE) ----------------
  if (scene.id === 'scene_05_detektor_bohong') {
    const localF = Math.max(0, frame - 18);
    const reveal = interpolate(localF, [0, 14], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    const beatCycle = ((localF / fps) * (138 / 60)) % 1;
    const heartPulse =
      1 +
      0.22 * Math.exp(-Math.pow((beatCycle - 0.15) / 0.08, 2)) +
      0.14 * Math.exp(-Math.pow((beatCycle - 0.34) / 0.07, 2));

    return (
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <defs>
          <linearGradient id="xf_s5_wall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFBEB" />
            <stop offset="100%" stopColor="#F5E6D3" />
          </linearGradient>
          <linearGradient id="xf_s5_glass" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#E0F2FE" />
          </linearGradient>
        </defs>
        <rect width="1080" height="1920" fill="url(#xf_s5_wall)" />
        <g transform={camTransform}>
          {/* Tall Sunlit Cafe Glass Windows */}
          <g transform="translate(80, 325)">
            <rect x="0" y="0" width="920" height="585" rx="16" fill="url(#xf_s5_glass)" stroke="#5C3414" strokeWidth="14" />
            <GhibliCloud9x16 x={260} y={130} scale={0.85} />
            <GhibliCloud9x16 x={720} y={115} scale={0.75} />
            <circle cx="170" cy="490" r="120" fill="#15803D" />
            <circle cx="780" cy="495" r="125" fill="#22C55E" />
            <line x1="460" y1="0" x2="460" y2="585" stroke="#5C3414" strokeWidth="12" />
          </g>

          <rect x="0" y="1215" width="1080" height="705" fill="#D6B896" />

          {/* Cafe Wooden Table */}
          <g transform="translate(540, 1110)">
            <rect x="-250" y="0" width="500" height="30" rx="10" fill="#9A5B25" stroke="#2B2118" strokeWidth="4.5" />
            <rect x="-190" y="30" width="26" height="205" fill="#5C3414" />
            <rect x="164" y="30" width="26" height="205" fill="#5C3414" />
            <rect x="-135" y="-26" width="34" height="26" rx="5" fill="#FFFDF7" stroke="#2B2118" strokeWidth="3" />
            <rect x="95" y="-26" width="34" height="26" rx="5" fill="#FFFDF7" stroke="#2B2118" strokeWidth="3" />
          </g>

          {/* Characters */}
          <AditReusableRig
            characterId="mc_adit"
            artStyle="ghibli_cel"
            lightingPreset="sunlit_right"
            actor={{ characterId: 'mc_adit', view: 'side', facing: 1, x: 225, y: 1030, scale: 1.02, mood: 'smirk', pose: 'push_folder', xrayEyes: true }}
            isTalking={isTalking}
            talkFrame={talkFrame}
            beatIdx={beatIdx}
            beatProgress={beatProgress}
            uid={`${uidPrefix}s5_mc`}
          />
          <AditReusableRig
            characterId="npc_rekan_bisnis"
            appearance={characters.npc_rekan_bisnis}
            artStyle="ghibli_cel"
            lightingPreset="sunlit_right"
            actor={{
              characterId: 'npc_rekan_bisnis',
              view: 'side',
              facing: -1,
              x: 840,
              y: 1030,
              scale: 1.02,
              mood: 'worried',
              pose: 'offer_contract',
              outfit: 'business_suit',
              shirt: '#1E293B',
            }}
            isTalking={false}
            talkFrame={talkFrame}
            uid={`${uidPrefix}s5_partner`}
          />

          {/* Heartbeat X-Ray Lens + Live ECG */}
          {frame >= 18 && (
            <g opacity={reveal}>
              <g transform="translate(830, 1072)">
                <circle cx="0" cy="0" r="68" fill="rgba(15,23,42,0.88)" stroke="#EF4444" strokeWidth="4.5" />
                <circle cx="0" cy="0" r="78" fill="none" stroke="#38BDF8" strokeWidth="2.5" strokeDasharray="14 8" transform={`rotate(${localF * 3})`} />
                <g transform={`scale(${heartPulse})`}>
                  <path d="M 0 22 C -26 5 -34 -16 -16 -24 C -5 -28 0 -16 0 -12 C 0 -16 5 -28 16 -24 C 34 -16 26 5 0 22 Z" fill="#EF4444" stroke="#FCA5A5" strokeWidth="2.5" />
                </g>
              </g>
              <g transform="translate(760, 815)">
                <rect x="-135" y="-42" width="270" height="78" rx="14" fill="rgba(15,23,42,0.92)" stroke="#EF4444" strokeWidth="3.5" />
                <polyline
                  points="-118,4 -88,4 -78,-6 -68,4 -50,4 -42,-22 -32,18 -22,-8 -12,4 18,4 28,-6 38,4 58,4 66,-22 76,18 86,-8 96,4 118,4"
                  stroke="#4ADE80"
                  strokeWidth="3"
                  fill="none"
                  transform={`translate(${((frame * 3) % 44) - 22}, -10)`}
                />
                <rect x="-116" y="8" width="232" height="24" rx="6" fill="#DC2626" />
                <text x="0" y="25" fill="#FFFFFF" fontSize="15" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
                  138 BPM · BOHONG!
                </text>
              </g>
            </g>
          )}
        </g>
      </svg>
    );
  }

  // ---------------- SCENE 6: VERTICAL INFOGRAPHIC GOLDEN RULES ----------------
  if (scene.id === 'scene_06_aturan_emas') {
    const isAlert = liveSuspicion > 15;
    const blink = isAlert ? 0.45 + 0.55 * Math.abs(Math.sin(frame * 0.34)) : 1;
    const gridShift = (frame * 0.45) % 64;
    const spec = scene.infographic;

    return (
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <defs>
          <radialGradient id="xf_s6_bg" cx="50%" cy="40%" r="75%">
            <stop offset="0%" stopColor="#1E293B" />
            <stop offset="100%" stopColor="#020617" />
          </radialGradient>
          <pattern id="xf_s6_grid" width="64" height="64" patternUnits="userSpaceOnUse">
            <path d="M 64 0 L 0 0 0 64" fill="none" stroke="rgba(56,189,248,0.14)" strokeWidth="2" />
          </pattern>
        </defs>
        <rect width="1080" height="1920" fill="url(#xf_s6_bg)" />
        <g transform={`translate(${gridShift}, ${gridShift * 0.5})`}>
          <rect x="-64" y="-64" width="1208" height="2048" fill="url(#xf_s6_grid)" />
        </g>

        {/* CCTV Status Pill */}
        <g transform="translate(835, 310)">
          <rect x="-185" y="-28" width="370" height="56" rx="14" fill={isAlert ? 'rgba(69,10,10,0.9)' : 'rgba(6,78,59,0.9)'} stroke={isAlert ? '#EF4444' : '#4ADE80'} strokeWidth="3" />
          <circle cx="-150" cy="0" r="9" fill={isAlert ? '#EF4444' : '#4ADE80'} opacity={blink} />
          <text x="10" y="6" fill="#FFFFFF" fontSize="20" fontWeight="900" textAnchor="middle" fontFamily="Inter, sans-serif">
            {isAlert ? `CCTV ALERT · ${Math.round(liveSuspicion)}%` : `CCTV AMAN · ${Math.round(liveSuspicion)}% ✓`}
          </text>
        </g>

        {/* Stacked Vertical Cards Fitted Inside 1080x1920 Safe Zone */}
        {spec && (
          <g transform="translate(540, 385)">
            {/* Green Card: AMAN SEUMUR HIDUP */}
            <rect x="-460" y="0" width="920" height="310" rx="22" fill="rgba(20, 83, 45, 0.92)" stroke="#4ADE80" strokeWidth="4" />
            <text x="-420" y="50" fill="#86EFAC" fontSize="28" fontWeight="900" fontFamily="Inter, sans-serif">
              ✓ {spec.goodTitle}
            </text>
            {spec.goodItems.map((item, idx) => (
              <text key={idx} x="-400" y={102 + idx * 52} fill="#FFFFFF" fontSize="26" fontWeight="800" fontFamily="Inter, sans-serif">
                • {item}
              </text>
            ))}

            {/* Red Card: AUTO DICIDUK */}
            <rect x="-460" y="340" width="920" height="310" rx="22" fill="rgba(127, 29, 29, 0.92)" stroke="#F87171" strokeWidth="4" />
            <text x="-420" y="390" fill="#FCA5A5" fontSize="28" fontWeight="900" fontFamily="Inter, sans-serif">
              ✕ {spec.badTitle}
            </text>
            {spec.badItems.map((item, idx) => (
              <text key={idx} x="-400" y={442 + idx * 52} fill="#FFFFFF" fontSize="26" fontWeight="800" fontFamily="Inter, sans-serif">
                • {item}
              </text>
            ))}
          </g>
        )}

        {/* Mini Adit Pointing at Board */}
        <AditReusableRig
          characterId="mc_adit"
          artStyle="ghibli_cel"
          lightingPreset="sunlit_right"
          actor={{ characterId: 'mc_adit', view: 'side', facing: 1, x: 185, y: 1210, scale: 0.72, mood: 'worried', pose: 'point_board' }}
          isTalking={isTalking}
          talkFrame={talkFrame}
          beatIdx={beatIdx}
          beatProgress={beatProgress}
          uid={`${uidPrefix}s6_mc`}
        />
      </svg>
    );
  }

  // ---------------- SCENE 7: GHIBLI WARM DINING ROOM (PLOT TWIST) ----------------
  if (scene.id === 'scene_07_dilema_moral') {
    const glowPulse = 0.88 + 0.12 * Math.sin(frame * 0.08);
    const localF = Math.max(0, frame - 22);
    const flicker = localF < 16 ? (localF % 6 < 3 ? 0.25 : 0.92) : 0.96;

    return (
      <svg width="1080" height="1920" viewBox="0 0 1080 1920">
        <defs>
          <linearGradient id="xf_s7_wall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3B2316" />
            <stop offset="65%" stopColor="#5C3414" />
            <stop offset="100%" stopColor="#2B1810" />
          </linearGradient>
          <radialGradient id="xf_s7_lamp" cx="50%" cy="42%" r="55%">
            <stop offset="0%" stopColor="#FEF08A" stopOpacity={0.36 * glowPulse} />
            <stop offset="55%" stopColor="#F59E0B" stopOpacity={0.14 * glowPulse} />
            <stop offset="100%" stopColor="#0F172A" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="1080" height="1920" fill="url(#xf_s7_wall)" />
        <g transform={camTransform}>
          {/* Evening Window & Warm Lamp */}
          <g transform="translate(80, 385)">
            <rect x="0" y="0" width="240" height="285" rx="12" fill="#1E293B" stroke="#2B2118" strokeWidth="10" />
            <circle cx="180" cy="65" r="20" fill="#FEF9C3" opacity="0.88" />
            <line x1="120" y1="0" x2="120" y2="285" stroke="#2B2118" strokeWidth="8" />
            <line x1="0" y1="142" x2="240" y2="142" stroke="#2B2118" strokeWidth="8" />
          </g>
          <rect width="1080" height="1920" fill="url(#xf_s7_lamp)" />
          <g transform="translate(540, 220)">
            <line x1="0" y1="0" x2="0" y2="195" stroke="#1E1715" strokeWidth="6" />
            <path d="M -82 260 Q 0 180 82 260 Z" fill="#D97706" stroke="#2B2118" strokeWidth="5" />
            <circle cx="0" cy="268" r="20" fill="#FEF08A" opacity={glowPulse} />
          </g>

          <rect x="0" y="1220" width="1080" height="700" fill="#452818" />

          {/* Dining Table */}
          <g transform="translate(540, 1110)">
            <rect x="-250" y="0" width="500" height="30" rx="10" fill="#9A5B25" stroke="#2B2118" strokeWidth="4.5" />
            <rect x="-190" y="30" width="26" height="210" fill="#5C3414" />
            <rect x="164" y="30" width="26" height="210" fill="#5C3414" />
            <path d="M -145 -20 L -95 -20 Q -98 0 -120 0 Q -142 0 -145 -20 Z" fill="#FFFDF7" stroke="#2B2118" strokeWidth="3" />
            <path d="M 95 -20 L 145 -20 Q 142 0 120 0 Q 98 0 95 -20 Z" fill="#FFFDF7" stroke="#2B2118" strokeWidth="3" />
            <ellipse cx="0" cy="-14" rx="48" ry="16" fill="#F59E0B" stroke="#2B2118" strokeWidth="3.5" />
          </g>

          {/* Characters */}
          <AditReusableRig
            characterId="mc_adit"
            artStyle="ghibli_cel"
            lightingPreset="top_warm"
            actor={{ characterId: 'mc_adit', view: 'side', facing: 1, x: 250, y: 1030, scale: 1.02, mood: 'shock', pose: 'freeze_spoon', xrayEyes: true }}
            isTalking={isTalking}
            talkFrame={talkFrame}
            beatIdx={beatIdx}
            beatProgress={beatProgress}
            uid={`${uidPrefix}s7_mc`}
          />
          <AditReusableRig
            characterId="npc_dodi"
            artStyle="ghibli_cel"
            lightingPreset="top_warm"
            actor={{ characterId: 'npc_dodi', view: 'side', facing: -1, x: 820, y: 1030, scale: 1.02, mood: 'happy', pose: 'eating' }}
            isTalking={false}
            talkFrame={talkFrame}
            uid={`${uidPrefix}s7_dodi`}
          />

          {/* Accidental Clean Lung Shadow X-Ray */}
          {frame >= 22 && (
            <g opacity={flicker}>
              <g transform="translate(812, 1068)">
                <circle cx="0" cy="0" r="68" fill="rgba(15,23,42,0.84)" stroke="#94A3B8" strokeWidth="3.5" />
                <path d="M -6 -24 C -24 -22 -36 -2 -34 22 C -32 34 -14 34 -8 26 L -6 -24 Z" fill="rgba(148,163,184,0.38)" stroke="#CBD5E1" strokeWidth="2" />
                <path d="M 6 -24 C 24 -22 36 -2 34 22 C 32 34 14 34 8 26 L 6 -24 Z" fill="rgba(148,163,184,0.38)" stroke="#CBD5E1" strokeWidth="2" />
                <circle cx="-19" cy="6" r={7 * (0.88 + 0.16 * Math.sin(frame * 0.14))} fill="#0F172A" />
                <circle cx="-19" cy="6" r={12 + Math.sin(frame * 0.14) * 3} fill="none" stroke="#EF4444" strokeWidth="2.4" />
              </g>
              <g transform="translate(760, 845)">
                <rect x="-126" y="-20" width="252" height="38" rx="10" fill="rgba(15,23,42,0.9)" stroke="#EF4444" strokeWidth="2.5" />
                <text x="0" y="5" fill="#FCA5A5" fontSize="15" fontWeight="900" textAnchor="middle" fontFamily="sans-serif">
                  BAYANGAN ANEH TERDETEKSI
                </text>
              </g>
            </g>
          )}
        </g>
      </svg>
    );
  }

  // ---------------- SCENE 8: GHIBLI SUNSET HILL (ENDING CTA) ----------------
  const grassSway = Math.sin(frame * 0.08) * 10;
  const walkerShift = (frame * 0.65) % 90;
  const eyeFade = interpolate(frame, [0, 36], [0.85, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920">
      <defs>
        <linearGradient id="xf_s8_sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1E40AF" />
          <stop offset="38%" stopColor="#F472B6" />
          <stop offset="72%" stopColor="#FB923C" />
          <stop offset="100%" stopColor="#FDE047" />
        </linearGradient>
      </defs>
      <rect width="1080" height="1920" fill="url(#xf_s8_sky)" />
      <g transform={camTransform}>
        <circle cx="540" cy="790" r="145" fill="#FEF08A" opacity="0.88" />
        <GhibliCloud9x16 x={230} y={420} scale={0.9} warm />
        <GhibliCloud9x16 x={830} y={370} scale={0.95} warm />

        <path d="M 0 920 Q 270 865 540 905 T 1080 885 L 1080 1920 L 0 1920 Z" fill="#15803D" />
        <path d="M 0 1015 Q 290 955 560 1005 T 1080 975 L 1080 1920 L 0 1920 Z" fill="#22C55E" />

        {/* Sunlit Park Path & Distant Healthy Walkers */}
        <path d="M 40 1125 Q 540 1055 1040 1118 L 1040 1165 Q 540 1095 40 1170 Z" fill="#FDE68A" opacity="0.82" />
        {[
          { bx: 150 + walkerShift * 0.5, by: 1085, s: 0.7 },
          { bx: 880 - walkerShift * 0.45, by: 1082, s: 0.68 },
        ].map((p, idx) => (
          <g key={idx} transform={`translate(${p.bx}, ${p.by}) scale(${p.s})`}>
            <circle cx="0" cy="-42" r="12" fill="#2B2118" />
            <rect x="-10" y="-28" width="20" height="36" rx="8" fill="#2B2118" />
            <line x1="-5" y1="6" x2={-8 + Math.sin(frame * 0.09) * 6} y2="34" stroke="#2B2118" strokeWidth="7" strokeLinecap="round" />
            <line x1="5" y1="6" x2={8 - Math.sin(frame * 0.09) * 6} y2="34" stroke="#2B2118" strokeWidth="7" strokeLinecap="round" />
          </g>
        ))}

        {/* Hilltop Wooden Railing */}
        <rect x="0" y="1215" width="1080" height="18" rx="6" fill="#9A5B25" stroke="#2B2118" strokeWidth="3.5" />
        {[140, 400, 680, 940].map((px) => (
          <rect key={px} x={px} y="1215" width="22" height="225" fill="#78350F" stroke="#2B2118" strokeWidth="3.5" />
        ))}
        <path d="M 0 1325 Q 270 1280 540 1318 T 1080 1300 L 1080 1920 L 0 1920 Z" fill="#15803D" />

        {/* MC Adit Pointing to Camera */}
        <AditReusableRig
          characterId="mc_adit"
          artStyle="ghibli_cel"
          lightingPreset="sunset_rim"
          actor={{ characterId: 'mc_adit', view: 'front', facing: 1, x: 540, y: 1015, scale: 1.12, mood: 'happy', pose: 'point_camera', xrayEyes: false }}
          isTalking={isTalking}
          talkFrame={talkFrame}
          beatIdx={beatIdx}
          beatProgress={beatProgress}
          uid={`${uidPrefix}s8_mc`}
        />

        {/* Residual Eye Shimmer Fading to Normal */}
        {eyeFade > 0.01 &&
          [540 - 29 * 1.12, 540 + 29 * 1.12].map((ex, idx) => (
            <circle key={idx} cx={ex} cy={1015 - 96 * 1.12} r={14 + frame * 0.45} fill="none" stroke="#38BDF8" strokeWidth="3" opacity={eyeFade} />
          ))}

        {/* Compact CTA Pill */}
        <g transform="translate(540, 645)">
          <rect x="-220" y="-26" width="440" height="52" rx="999" fill="#F59E0B" stroke="#FEF08A" strokeWidth="3.5" />
          <text x="0" y="7" fill="#111827" fontSize="22" fontWeight="900" textAnchor="middle" fontFamily="Inter, sans-serif">
            CARI CUAN DI MANA? KOMEN 👇
          </text>
        </g>

        {/* Wind-Swept Grass Foreground */}
        {[80, 175, 905, 995].map((gx, idx) => (
          <path key={idx} d={`M ${gx} 1920 Q ${gx + grassSway} 1740 ${gx + grassSway * 1.4} 1650`} stroke="#86EFAC" strokeWidth="8" fill="none" strokeLinecap="round" />
        ))}
      </g>
    </svg>
  );
};
