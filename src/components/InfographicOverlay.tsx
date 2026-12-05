import React from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { InfographicSpec } from '../types';

const renderSurvivalIcon = (kind: 'good' | 'bad', index: number, text = '') => {
  const lower = text.toLowerCase();

  // X-Ray Vision Golden Rules Icons (Scene 6)
  if (lower.includes('70%') || lower.includes('100%')) {
    const isGreedy = lower.includes('100%');
    return (
      <svg width="40" height="40" viewBox="0 0 40 40">
        <circle cx="20" cy="20" r="14" fill={isGreedy ? '#991B1B' : '#14532D'} stroke={isGreedy ? '#FCA5A5' : '#4ADE80'} strokeWidth="2.5" />
        <text x="20" y="24" fill="#FFFFFF" fontSize="10" fontWeight="900" textAnchor="middle">
          {isGreedy ? '100%' : '70%'}
        </text>
      </svg>
    );
  }
  if (lower.includes('rugi') || lower.includes('low profile') || lower.includes('santai')) {
    return (
      <svg width="40" height="40" viewBox="0 0 40 40">
        <path d="M 20 6 L 32 11 V 21 C 32 28 26 33 20 35 C 14 33 8 28 8 21 V 11 Z" fill="#0284C7" stroke="#BAE6FD" strokeWidth="2.5" />
        <polyline points="14,20 18,24 27,15" stroke="#FFFFFF" strokeWidth="3.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (lower.includes('aset fisik') || lower.includes('mobil')) {
    return (
      <svg width="40" height="40" viewBox="0 0 40 40">
        <rect x="6" y="17" width="28" height="12" rx="4" fill="#38BDF8" stroke="#E0F2FE" strokeWidth="2" />
        <path d="M 11 17 L 15 10 L 25 10 L 29 17 Z" fill="#BAE6FD" />
        <circle cx="12" cy="29" r="3.5" fill="#0F172A" stroke="#F8FAFC" strokeWidth="1.5" />
        <circle cx="28" cy="29" r="3.5" fill="#0F172A" stroke="#F8FAFC" strokeWidth="1.5" />
      </svg>
    );
  }
  if (lower.includes('kasino') || lower.includes('poker')) {
    return (
      <svg width="40" height="40" viewBox="0 0 40 40">
        <rect x="9" y="8" width="22" height="24" rx="4" fill="#F8FAFC" stroke="#EF4444" strokeWidth="2.5" />
        <text x="20" y="25" fill="#DC2626" fontSize="14" fontWeight="900" textAnchor="middle">
          ♠
        </text>
        <line x1="9" y1="31" x2="31" y2="9" stroke="#EF4444" strokeWidth="3.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (lower.includes('pamer') || lower.includes('sosmed')) {
    return (
      <svg width="40" height="40" viewBox="0 0 40 40">
        <rect x="12" y="6" width="16" height="28" rx="4" fill="#1E293B" stroke="#FCA5A5" strokeWidth="2.5" />
        <circle cx="20" cy="18" r="4" fill="#FACC15" />
        <line x1="8" y1="30" x2="32" y2="10" stroke="#EF4444" strokeWidth="3.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (lower.includes('jasa') || lower.includes('tebak')) {
    return (
      <svg width="40" height="40" viewBox="0 0 40 40">
        <circle cx="20" cy="20" r="13" fill="#7F1D1D" stroke="#FCA5A5" strokeWidth="2.5" />
        <text x="20" y="25" fill="#FEF08A" fontSize="16" fontWeight="900" textAnchor="middle">
          ?
        </text>
        <line x1="9" y1="31" x2="31" y2="9" stroke="#EF4444" strokeWidth="3.5" strokeLinecap="round" />
      </svg>
    );
  }

  // Hyperinflation Economic Infographic Icons
  if (lower.includes('beras') || lower.includes('pangan')) {
    return (
      <svg width="40" height="40" viewBox="0 0 40 40">
        <rect x="8" y="8" width="24" height="26" rx="5" fill="#FEF3C7" stroke="#D97706" strokeWidth="2.5" />
        <text x="20" y="24" fill="#92400E" fontSize="6.5" fontWeight="900" textAnchor="middle">
          BERAS
        </text>
      </svg>
    );
  }
  if (lower.includes('pabrik') || lower.includes('berhenti')) {
    return (
      <svg width="40" height="40" viewBox="0 0 40 40">
        <path d="M 6 33 L 6 18 L 15 23 L 15 17 L 25 23 L 25 14 L 34 14 L 34 33 Z" fill="#64748B" stroke="#E2E8F0" strokeWidth="2" />
        <rect x="27" y="7" width="5" height="7" fill="#94A3B8" />
        <line x1="9" y1="31" x2="31" y2="9" stroke="#FACC15" strokeWidth="3.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (lower.includes('pasokan') || lower.includes('langka')) {
    return (
      <svg width="40" height="40" viewBox="0 0 40 40">
        <rect x="8" y="12" width="24" height="20" rx="4" fill="#1E293B" stroke="#FBBF24" strokeWidth="2.5" strokeDasharray="4 3" />
        <path d="M 20 17 L 20 27 M 15 23 L 20 28 L 25 23" stroke="#F87171" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (lower.includes('10 miliar') || lower.includes('pegang')) {
    return (
      <svg width="40" height="40" viewBox="0 0 40 40">
        <rect x="6" y="15" width="24" height="14" rx="3" fill="#FCA5A5" stroke="#991B1B" strokeWidth="2" />
        <rect x="10" y="10" width="24" height="14" rx="3" fill="#EF4444" stroke="#FEF08A" strokeWidth="2" />
        <text x="22" y="20" fill="#FEF08A" fontSize="8" fontWeight="900" textAnchor="middle">
          10M
        </text>
      </svg>
    );
  }
  if (lower.includes('1000x') || lower.includes('naikkan harga')) {
    return (
      <svg width="40" height="40" viewBox="0 0 40 40">
        <polyline points="7,30 16,22 22,25 32,9" stroke="#EF4444" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <polyline points="24,9 32,9 32,17" stroke="#EF4444" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (lower.includes('rupiah') || lower.includes('= nol')) {
    return (
      <svg width="40" height="40" viewBox="0 0 40 40">
        <rect x="6" y="12" width="28" height="16" rx="3" fill="#94A3B8" stroke="#E2E8F0" strokeWidth="2" />
        <text x="20" y="23" fill="#1E293B" fontSize="9.5" fontWeight="900" textAnchor="middle">
          Rp0
        </text>
        <line x1="9" y1="30" x2="31" y2="10" stroke="#EF4444" strokeWidth="3.5" strokeLinecap="round" />
      </svg>
    );
  }

  // Time-Stop Physics vs Anime Icons
  if (lower.includes('melihat') || lower.includes('cahaya') || lower.includes('buta')) {
    const isBlocked = lower.includes('buta') || lower.includes('berhenti');
    return (
      <svg width="40" height="40" viewBox="0 0 40 40">
        <path d="M 6 20 Q 20 8 34 20 Q 20 32 6 20 Z" fill="#E0F2FE" stroke={isBlocked ? '#FCA5A5' : '#4ADE80'} strokeWidth="2.5" />
        <circle cx="20" cy="20" r="5.5" fill={isBlocked ? '#991B1B' : '#0284C7'} />
        <circle cx="18" cy="18" r="2" fill="#FFFFFF" />
        {isBlocked && <line x1="9" y1="31" x2="31" y2="9" stroke="#EF4444" strokeWidth="3.5" strokeLinecap="round" />}
      </svg>
    );
  }
  if (lower.includes('udara') || lower.includes('molekul') || lower.includes('sesak')) {
    const isStuck = lower.includes('beku') || lower.includes('sesak');
    return (
      <svg width="40" height="40" viewBox="0 0 40 40">
        <circle cx="15" cy="21" r="7" fill={isStuck ? '#94A3B8' : '#38BDF8'} stroke="#FFFFFF" strokeWidth="2" />
        <circle cx="26" cy="17" r="6" fill={isStuck ? '#64748B' : '#7DD3FC'} stroke="#FFFFFF" strokeWidth="2" />
        <circle cx="24" cy="27" r="4.5" fill={isStuck ? '#475569' : '#BAE6FD'} stroke="#FFFFFF" strokeWidth="1.5" />
        {isStuck && <line x1="9" y1="31" x2="31" y2="9" stroke="#EF4444" strokeWidth="3.5" strokeLinecap="round" />}
      </svg>
    );
  }
  if (lower.includes('benda') || lower.includes('digeser')) {
    return (
      <svg width="40" height="40" viewBox="0 0 40 40">
        <rect x="8" y="12" width="16" height="16" rx="3" fill="#4ADE80" stroke="#BBF7D0" strokeWidth="2" />
        <path d="M 26 20 L 34 20 M 30 15 L 35 20 L 30 25" stroke="#FEF08A" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (lower.includes('suhu') || lower.includes('nol')) {
    return (
      <svg width="40" height="40" viewBox="0 0 40 40">
        <rect x="16" y="6" width="8" height="22" rx="4" fill="#1E293B" stroke="#93C5FD" strokeWidth="2" />
        <circle cx="20" cy="29" r="7" fill="#38BDF8" stroke="#E0F2FE" strokeWidth="2" />
        <line x1="20" y1="16" x2="20" y2="28" stroke="#E0F2FE" strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  }

  // Part 3 SLEP Medical Infographic Icons
  if (lower.includes('tablet') || lower.includes('kapsul') || lower.includes('antibiotik')) {
    return (
      <svg width="40" height="40" viewBox="0 0 40 40">
        <g transform="rotate(-32 20 20)">
          <rect x="9" y="13" width="22" height="14" rx="7" fill="#FFFFFF" stroke="#4ADE80" strokeWidth="2.5" />
          <path d="M 20 13 L 24 13 Q 31 13 31 20 Q 31 27 24 27 L 20 27 Z" fill="#22C55E" />
        </g>
      </svg>
    );
  }
  if (lower.includes('sejuk') || lower.includes('gelap')) {
    return (
      <svg width="40" height="40" viewBox="0 0 40 40">
        <rect x="8" y="10" width="24" height="22" rx="4" fill="#1E293B" stroke="#38BDF8" strokeWidth="2.5" />
        <path d="M 14 10 L 14 6 L 26 6 L 26 10" stroke="#94A3B8" strokeWidth="2.5" fill="none" />
        <circle cx="20" cy="21" r="5" fill="#38BDF8" />
      </svg>
    );
  }
  if (lower.includes('potensi') || lower.includes('efektif')) {
    return (
      <svg width="40" height="40" viewBox="0 0 40 40">
        <path d="M 20 6 L 32 11 V 21 C 32 28 26 33 20 35 C 14 33 8 28 8 21 V 11 Z" fill="#16A34A" stroke="#BBF7D0" strokeWidth="2.5" />
        <polyline points="14,20 18,24 27,15" stroke="#FFFFFF" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (lower.includes('nyawa') || lower.includes('infeksi')) {
    return (
      <svg width="40" height="40" viewBox="0 0 40 40">
        <rect x="16" y="7" width="8" height="26" rx="2" fill="#4ADE80" />
        <rect x="7" y="16" width="26" height="8" rx="2" fill="#4ADE80" />
      </svg>
    );
  }
  if (lower.includes('cair') || lower.includes('sirup')) {
    return (
      <svg width="40" height="40" viewBox="0 0 40 40">
        <rect x="16" y="6" width="8" height="6" rx="2" fill="#CBD5E1" />
        <rect x="12" y="12" width="16" height="22" rx="4" fill="#991B1B" stroke="#FCA5A5" strokeWidth="2.5" />
        <path d="M 14 23 Q 20 20 26 23 L 26 32 L 14 32 Z" fill="#EF4444" />
      </svg>
    );
  }
  if (lower.includes('insulin') || lower.includes('suhu dingin')) {
    return (
      <svg width="40" height="40" viewBox="0 0 40 40">
        <line x1="10" y1="30" x2="28" y2="12" stroke="#E2E8F0" strokeWidth="5" strokeLinecap="round" />
        <line x1="28" y1="12" x2="34" y2="6" stroke="#94A3B8" strokeWidth="2.5" />
        <line x1="8" y1="24" x2="16" y2="32" stroke="#F87171" strokeWidth="3.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (lower.includes('tetrasiklin') || lower.includes('toksik')) {
    return (
      <svg width="40" height="40" viewBox="0 0 40 40">
        <polygon points="20,6 34,32 6,32" fill="#DC2626" stroke="#FECACA" strokeWidth="2.5" />
        <line x1="20" y1="15" x2="20" y2="23" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
        <circle cx="20" cy="27.5" r="2" fill="#FFFFFF" />
      </svg>
    );
  }

  // Part 2 Health & Mental Routine Icons
  if (lower.includes('sikat gigi')) {
    return (
      <svg width="40" height="40" viewBox="0 0 40 40">
        <line x1="8" y1="30" x2="29" y2="11" stroke="#38BDF8" strokeWidth="5" strokeLinecap="round" />
        <rect x="22" y="7" width="11" height="7" rx="2" transform="rotate(-42 27 10)" fill="#FFFFFF" />
        <circle cx="30" cy="8" r="3" fill="#BAE6FD" />
      </svg>
    );
  }
  if (lower.includes('beban') || lower.includes('kardio')) {
    return (
      <svg width="40" height="40" viewBox="0 0 40 40">
        <line x1="9" y1="20" x2="31" y2="20" stroke="#CBD5E1" strokeWidth="4.5" />
        <rect x="5" y="11" width="7" height="18" rx="2" fill="#4ADE80" />
        <rect x="28" y="11" width="7" height="18" rx="2" fill="#4ADE80" />
      </svg>
    );
  }
  if (lower.includes('matahari') || lower.includes('tidur')) {
    return (
      <svg width="40" height="40" viewBox="0 0 40 40">
        <circle cx="20" cy="20" r="9" fill="#FACC15" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
          <line
            key={a}
            x1={20 + Math.cos((a * Math.PI) / 180) * 12}
            y1={20 + Math.sin((a * Math.PI) / 180) * 12}
            x2={20 + Math.cos((a * Math.PI) / 180) * 16}
            y2={20 + Math.sin((a * Math.PI) / 180) * 16}
            stroke="#FEF08A"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        ))}
      </svg>
    );
  }
  if (lower.includes('jurnal')) {
    return (
      <svg width="40" height="40" viewBox="0 0 40 40">
        <rect x="9" y="7" width="22" height="26" rx="4" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="2.5" />
        <line x1="14" y1="15" x2="26" y2="15" stroke="#78350F" strokeWidth="2.5" />
        <line x1="14" y1="21" x2="26" y2="21" stroke="#78350F" strokeWidth="2.5" />
        <line x1="14" y1="27" x2="22" y2="27" stroke="#78350F" strokeWidth="2.5" />
      </svg>
    );
  }
  if (lower.includes('gigi') || lower.includes('gusi')) {
    return (
      <svg width="40" height="40" viewBox="0 0 40 40">
        <path
          d="M 12 10 Q 20 14 28 10 Q 33 16 29 28 L 25 34 Q 20 26 15 34 L 11 28 Q 7 16 12 10 Z"
          fill="#F8FAFC"
          stroke="#FCA5A5"
          strokeWidth="2"
        />
        <circle cx="22" cy="18" r="4.5" fill="#DC2626" />
      </svg>
    );
  }
  if (lower.includes('depresi') || lower.includes('rutinitas')) {
    return (
      <svg width="40" height="40" viewBox="0 0 40 40">
        <ellipse cx="20" cy="19" rx="13" ry="9" fill="#64748B" stroke="#FCA5A5" strokeWidth="2" />
        <polyline points="17,22 14,31 20,27 18,35" stroke="#FACC15" strokeWidth="2.5" fill="none" />
      </svg>
    );
  }
  if (lower.includes('cedera')) {
    return (
      <svg width="40" height="40" viewBox="0 0 40 40">
        <rect x="8" y="14" width="24" height="12" rx="4" transform="rotate(-25 20 20)" fill="#FEE2E2" stroke="#EF4444" strokeWidth="2.5" />
        <rect x="17" y="15" width="6" height="10" fill="#DC2626" />
      </svg>
    );
  }

  if (kind === 'good') {
    if (index === 0) {
      // Golden Honey Jar
      return (
        <svg width="40" height="40" viewBox="0 0 40 40">
          <rect x="11" y="5" width="18" height="6" rx="2" fill="#92400E" />
          <rect x="8" y="11" width="24" height="24" rx="7" fill="#F59E0B" stroke="#FEF08A" strokeWidth="2.5" />
          <path d="M 10 18 Q 20 22 30 18" stroke="#FEF08A" strokeWidth="3" fill="none" />
        </svg>
      );
    }
    if (index === 1) {
      // Salt & Dry Sugar Crystals
      return (
        <svg width="40" height="40" viewBox="0 0 40 40">
          <rect x="12" y="12" width="16" height="22" rx="4" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="2.5" />
          <rect x="14" y="6" width="12" height="6" rx="2" fill="#CBD5E1" />
          <circle cx="17" cy="21" r="2" fill="#64748B" />
          <circle cx="23" cy="25" r="2" fill="#64748B" />
        </svg>
      );
    }
    if (index === 2) {
      // Vacuum Rice Sack
      return (
        <svg width="40" height="40" viewBox="0 0 40 40">
          <rect x="8" y="8" width="24" height="26" rx="5" fill="#FEF3C7" stroke="#D97706" strokeWidth="2.5" />
          <text x="20" y="24" fill="#92400E" fontSize="6.5" fontWeight="900" textAnchor="middle">
            BERAS
          </text>
        </svg>
      );
    }
    // Canned Sardines
    return (
      <svg width="40" height="40" viewBox="0 0 40 40">
        <rect x="10" y="9" width="20" height="25" rx="4" fill="#DC2626" stroke="#CBD5E1" strokeWidth="2.5" />
        <ellipse cx="20" cy="9" rx="10" ry="3.5" fill="#E2E8F0" />
        <rect x="13" y="17" width="14" height="8" rx="2" fill="#FEF08A" />
      </svg>
    );
  }

  // Bad items (meat/milk, fresh produce, bread, tap water)
  if (index === 0) {
    return (
      <svg width="40" height="40" viewBox="0 0 40 40">
        <ellipse cx="20" cy="22" rx="13" ry="10" fill="#EF4444" stroke="#FCA5A5" strokeWidth="2.5" />
        <circle cx="14" cy="20" r="3.5" fill="#FFFFFF" />
        <path d="M 14 10 Q 17 5 20 10" stroke="#A3E635" strokeWidth="2.5" fill="none" />
      </svg>
    );
  }
  if (index === 1) {
    return (
      <svg width="40" height="40" viewBox="0 0 40 40">
        <circle cx="20" cy="23" r="11" fill="#F97316" stroke="#FED7AA" strokeWidth="2.5" />
        <path d="M 20 12 Q 25 6 29 9" stroke="#4ADE80" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      </svg>
    );
  }
  if (index === 2) {
    return (
      <svg width="40" height="40" viewBox="0 0 40 40">
        <path d="M 9 19 Q 9 9 20 9 Q 31 9 31 19 L 29 33 L 11 33 Z" fill="#D97706" stroke="#FDE68A" strokeWidth="2.5" />
      </svg>
    );
  }
  return (
    <svg width="40" height="40" viewBox="0 0 40 40">
      <path d="M 20 7 Q 31 21 20 33 Q 9 21 20 7 Z" fill="#38BDF8" stroke="#BAE6FD" strokeWidth="2.5" />
      <line x1="11" y1="11" x2="29" y2="29" stroke="#EF4444" strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  );
};

export const InfographicOverlay: React.FC<{
  spec: InfographicSpec;
  beatIdx?: number;
  beatStartFrame?: number;
}> = ({ spec, beatIdx = 0, beatStartFrame = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titlePop = spring({ frame: frame - 4, fps, config: { damping: 14 } });
  const bannerPop = spring({ frame: frame - 12, fps, config: { damping: 14 } });
  const cardsPop = spring({
    frame: Math.max(0, frame - 20),
    fps,
    config: { damping: 13 },
  });

  const getItemPulse = (idx: number, isGood: boolean) => {
    if (!isGood || beatIdx < 1) return 1;
    const localF = frame - beatStartFrame - idx * 20;
    if (localF < 0 || localF > 26) return 1;
    return 1 + Math.sin((localF / 26) * Math.PI) * 0.08;
  };

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'flex-start',
        padding: '108px 80px 180px 260px',
        fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          fontSize: 38,
          fontWeight: 900,
          color: '#FACC15',
          marginBottom: 14,
          letterSpacing: 1.2,
          textAlign: 'center',
          transform: `scale(${titlePop})`,
          textShadow: '0 6px 24px rgba(250,204,21,0.35)',
        }}
      >
        {spec.title}
      </div>

      {spec.ruleBanner && (
        <div
          style={{
            backgroundColor: 'rgba(14, 165, 233, 0.22)',
            border: '2px solid #38BDF8',
            borderRadius: 14,
            padding: '10px 26px',
            marginBottom: 22,
            color: '#E0F2FE',
            fontSize: 22,
            fontWeight: 900,
            letterSpacing: 0.6,
            textAlign: 'center',
            transform: `scale(${bannerPop})`,
          }}
        >
          {spec.ruleBanner}
        </div>
      )}

      <div
        style={{
          display: 'flex',
          gap: 32,
          width: '100%',
          maxWidth: 1420,
          transform: `scale(${cardsPop})`,
        }}
      >
        <div
          style={{
            flex: 1,
            background: 'linear-gradient(155deg, rgba(20,83,45,0.92), rgba(5,46,22,0.92))',
            border: '4px solid #4ADE80',
            borderRadius: 24,
            padding: '26px 30px',
            boxShadow: '0 24px 55px rgba(0,0,0,0.5)',
          }}
        >
          <div style={{ fontSize: 28, fontWeight: 900, color: '#86EFAC', marginBottom: 18 }}>
            ✓ {spec.goodTitle}
          </div>
          {spec.goodItems.map((item, idx) => {
            const itemPop = spring({
              frame: Math.max(0, frame - (26 + idx * 8)),
              fps,
              config: { damping: 13, stiffness: 180 },
            });
            const pulse = getItemPulse(idx, true);
            return (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  fontSize: 25,
                  fontWeight: 800,
                  color: pulse > 1.02 ? '#FEF08A' : '#FFFFFF',
                  marginBottom: 14,
                  opacity: itemPop,
                  transform: `translateX(${(1 - itemPop) * -28}px) scale(${pulse})`,
                  transformOrigin: 'left center',
                }}
              >
                {renderSurvivalIcon('good', idx, item)}
                <span>{item}</span>
              </div>
            );
          })}
        </div>

        <div
          style={{
            flex: 1,
            background: 'linear-gradient(155deg, rgba(127,29,29,0.92), rgba(69,10,10,0.92))',
            border: '4px solid #F87171',
            borderRadius: 24,
            padding: '26px 30px',
            boxShadow: '0 24px 55px rgba(0,0,0,0.5)',
          }}
        >
          <div style={{ fontSize: 28, fontWeight: 900, color: '#FCA5A5', marginBottom: 18 }}>
            ✕ {spec.badTitle}
          </div>
          {spec.badItems.map((item, idx) => {
            const itemPop = spring({
              frame: Math.max(0, frame - (32 + idx * 8)),
              fps,
              config: { damping: 13, stiffness: 180 },
            });
            return (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  fontSize: 25,
                  fontWeight: 800,
                  color: '#FFFFFF',
                  marginBottom: 14,
                  opacity: itemPop,
                  transform: `translateX(${(1 - itemPop) * 28}px)`,
                }}
              >
                {renderSurvivalIcon('bad', idx, item)}
                <span>{item}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
