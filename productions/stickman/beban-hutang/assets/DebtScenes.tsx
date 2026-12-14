import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  RoleHandHeading,
  RolePaperBackdrop,
  RoleWoodFloor,
} from '../../mlbb-role-dunia/assets/B2RolePaperWorld';
import { ROLE_B2_PALETTE } from '../../mlbb-role-dunia/assets/rolePalette';
import { DebtStickmanB2 } from './DebtStickmanB2';

export interface DebtSceneProps {
  isTalking: boolean;
}

export const DebtScene01Hook: React.FC<DebtSceneProps> = ({ isTalking }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;
  const debtKg = Math.round(interpolate(sec, [1.5, 9.0], [5, 65], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));

  return (
    <g>
      <RolePaperBackdrop />
      <RoleHandHeading
        x={540}
        y={360}
        line1="KALAU HUTANG JADI BEBAN FISIK"
        line2="NEMPEL DI LEHER!"
        accent={ROLE_B2_PALETTE.accentCoral}
        size={54}
      />
      <g transform="translate(540, 620)">
        <rect x="-210" y="-54" width="420" height="108" rx="18" fill={ROLE_B2_PALETTE.paperLight} stroke={ROLE_B2_PALETTE.inkLine} strokeWidth="3" filter="url(#b2RoleInk)" />
        <text x="0" y="-8" textAnchor="middle" fontFamily="RoleCaveat, cursive" fontSize="34" fontWeight="700" fill={ROLE_B2_PALETTE.inkLine}>
          KALUNG HUTANG TERLIHAT JELAS
        </text>
        <text x="0" y="30" textAnchor="middle" fontFamily="RoleNoto, sans-serif" fontSize="22" fontWeight="800" fill={ROLE_B2_PALETTE.accentCoral}>
          BERAT SAAT INI: {debtKg} KG
        </text>
      </g>
      <RoleWoodFloor y={1345} />
      <DebtStickmanB2 x={540} y={1345} frame={frame} debtKg={debtKg} isTalking={isTalking} mood={debtKg > 40 ? 'strained' : 'shock'} />
    </g>
  );
};

export const DebtScene02KecilVsBesar: React.FC<DebtSceneProps> = ({ isTalking }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;
  const focusHeavy = sec >= 8.5;

  return (
    <g>
      <RolePaperBackdrop />
      <rect x="0" y="0" width="540" height="1345" fill={ROLE_B2_PALETTE.pastelEmerald} opacity="0.3" />
      <rect x="540" y="0" width="540" height="1345" fill={ROLE_B2_PALETTE.pastelCoral} opacity="0.3" />
      <line x1="540" y1="290" x2="540" y2="1345" stroke={ROLE_B2_PALETTE.inkLine} strokeWidth="3" strokeDasharray="10 8" />

      <RoleHandHeading x={270} y={360} line1="CICILAN RECEH" line2="KERIKIL (2 KG)" accent={ROLE_B2_PALETTE.accentEmerald} size={46} />
      <RoleHandHeading x={810} y={360} line1="GALI LUBANG" line2="GALON BESI (80 KG)" accent={ROLE_B2_PALETTE.accentCoral} size={46} />

      <RoleWoodFloor y={1345} />
      <DebtStickmanB2 x={270} y={1345} scale={1.58} frame={frame} debtKg={2} isTalking={isTalking && !focusHeavy} mood="happy" />
      <DebtStickmanB2 x={810} y={1345} scale={1.58} frame={frame + 8} debtKg={80} isTalking={isTalking && focusHeavy} mood="strained" />
    </g>
  );
};

export const DebtScene03EfekSosial: React.FC<DebtSceneProps> = ({ isTalking }) => {
  const frame = useCurrentFrame();
  return (
    <g>
      <RolePaperBackdrop tint="#FBF5E4" />
      <RoleHandHeading
        x={540}
        y={360}
        line1="NGGAK BISA LAGI PAMER MEWAH"
        line2="LEHER KETARIK 100 KG!"
        accent={ROLE_B2_PALETTE.accentCoral}
        size={52}
      />
      <g transform="translate(540, 635)">
        <rect x="-200" y="-44" width="400" height="88" rx="16" fill={ROLE_B2_PALETTE.pastelGold} stroke={ROLE_B2_PALETTE.inkLine} strokeWidth="2.8" filter="url(#b2RoleInk)" />
        <text x="0" y="10" textAnchor="middle" fontFamily="RoleCaveat, cursive" fontSize="34" fontWeight="700" fill={ROLE_B2_PALETTE.inkLine}>
          NONGKRONG • KANTOR • SOSIAL
        </text>
      </g>
      <RoleWoodFloor y={1345} />
      <DebtStickmanB2 x={540} y={1345} frame={frame} debtKg={100} isTalking={isTalking} mood="strained" />
    </g>
  );
};

export const DebtScene04TekananMimpi: React.FC<DebtSceneProps> = ({ isTalking }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;
  const debtKg = Math.round(interpolate(sec, [0, 10], [60, 110], { extrapolateRight: 'clamp' }));

  return (
    <g>
      <RolePaperBackdrop tint="#F7EFE2" />
      <RoleHandHeading
        x={540}
        y={360}
        line1="MAU KEJAR MIMPI?"
        line2="KETARIK CICILAN SENDIRI"
        accent={ROLE_B2_PALETTE.accentCoral}
        size={54}
      />
      <g transform="translate(830, 620)">
        <circle cx="0" cy="0" r="68" fill={ROLE_B2_PALETTE.pastelGold} stroke={ROLE_B2_PALETTE.accentGold} strokeWidth="3" />
        <text x="0" y="8" textAnchor="middle" fontFamily="RoleCaveat, cursive" fontSize="34" fontWeight="700" fill={ROLE_B2_PALETTE.inkLine}>
          MIMPI ★
        </text>
      </g>
      <RoleWoodFloor y={1345} />
      <DebtStickmanB2 x={420} y={1345} frame={frame} debtKg={debtKg} isTalking={isTalking} mood="strained" />
    </g>
  );
};

export const DebtScene05PelunasanLega: React.FC<DebtSceneProps> = ({ isTalking }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;
  const debtKg = sec >= 8.5 ? 0 : Math.max(0, Math.round(interpolate(sec, [0, 8.2], [75, 5])));

  return (
    <g>
      <RolePaperBackdrop tint={debtKg === 0 ? '#EEF7F0' : '#FAF5E8'} />
      <RoleHandHeading
        x={540}
        y={360}
        line1={debtKg === 0 ? 'KALUNG LEPAS!' : 'CICIL & LUNASIN SATU PER SATU'}
        line2={debtKg === 0 ? 'BERNAPAS LEGA LAGI ★' : 'BEBAN PELAN-PELAN RONTOK'}
        accent={ROLE_B2_PALETTE.accentEmerald}
        size={52}
      />
      <RoleWoodFloor y={1345} />
      <DebtStickmanB2 x={540} y={1345} frame={frame} debtKg={debtKg} isTalking={isTalking} mood={debtKg === 0 ? 'relieved' : 'happy'} />
    </g>
  );
};

export const DebtScene06OutroCta: React.FC<DebtSceneProps> = ({ isTalking }) => {
  const frame = useCurrentFrame();
  return (
    <g>
      <RolePaperBackdrop />
      <RoleHandHeading
        x={540}
        y={360}
        line1="SIAPA TEMEN LU YANG"
        line2="LEHERNYA PALING BERAT?"
        accent={ROLE_B2_PALETTE.accentCoral}
        size={54}
      />
      <g transform="translate(685, 760)">
        <rect x="-240" y="-110" width="480" height="220" rx="20" fill={ROLE_B2_PALETTE.pastelGold} stroke={ROLE_B2_PALETTE.inkLine} strokeWidth="3.5" filter="url(#b2RoleInk)" />
        <text x="0" y="-25" textAnchor="middle" fontFamily="RoleCaveat, cursive" fontSize="42" fontWeight="700" fill={ROLE_B2_PALETTE.inkLine}>
          KOMEN &amp; TAG ORANGNYA!
        </text>
        <rect x="-185" y="18" width="370" height="58" rx="14" fill={ROLE_B2_PALETTE.paperLight} stroke={ROLE_B2_PALETTE.accentCoral} strokeWidth="2.8" />
        <text x="0" y="55" textAnchor="middle" fontFamily="RoleNoto, sans-serif" fontSize="24" fontWeight="800" fill={ROLE_B2_PALETTE.accentCoral}>
          @TEMEN_YANG_BANYAK_CICILAN
        </text>
      </g>
      <RoleWoodFloor y={1345} />
      <DebtStickmanB2 x={255} y={1345} frame={frame} debtKg={0} isTalking={isTalking} mood="happy" />
    </g>
  );
};
