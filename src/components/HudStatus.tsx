import React from 'react';
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import {
  AnyHudState,
  HudMode,
  HudState,
  InflationHudSpec,
  isSnowHud,
  isWapresHud,
  isXRayCuanHud,
  WapresHudState,
  XRayCuanHudState,
} from '../types';

export const computeXRaySuspicion = (
  hud: XRayCuanHudState,
  frame: number,
  sceneDurationInFrames = 300
): number => {
  if (hud.suspicionEnd === undefined) return Math.round(hud.suspicion);
  const startF = Math.round(sceneDurationInFrames * 0.14);
  const endF = Math.max(startF + 1, Math.round(sceneDurationInFrames * 0.84));
  return Math.round(
    interpolate(frame, [startF, endF], [hud.suspicion, hud.suspicionEnd], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.inOut(Easing.ease),
    })
  );
};

interface Props {
  timeBadge: string;
  hud: AnyHudState;
  prevHud?: AnyHudState;
  hudMode?: HudMode;
  inflationHud?: InflationHudSpec;
  isTimeFrozen?: boolean;
  enabled?: boolean;
  beatProgress?: number;
  sceneDurationInFrames?: number;
}

const LAST_MAN_MILESTONES = [10, 50, 80, 100] as const;

export const HudStatus: React.FC<Props> = ({
  timeBadge,
  hud: rawHud,
  prevHud: rawPrevHud,
  hudMode = 'survival',
  inflationHud,
  isTimeFrozen = false,
  enabled = true,
  beatProgress = 0,
  sceneDurationInFrames = 300,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (!enabled) return null;

  const isCozyMode = hudMode === 'cozy_ecosystem';
  const isJumpPhysicsMode = hudMode === 'jump_physics';
  const isAuraLeftTurnMode = hudMode === 'aura_leftturn';
  const isDebtPhysicalMode = hudMode === 'debt_physical';
  const isPowerbankLoopMode = hudMode === 'powerbank_loop';
  const isCompactTopPillHud =
    isCozyMode ||
    isJumpPhysicsMode ||
    isAuraLeftTurnMode ||
    isDebtPhysicalMode ||
    isPowerbankLoopMode;
  const isSnowMode = !isCompactTopPillHud && (hudMode === 'snow_survival' || isSnowHud(rawHud));
  const snowHud = isSnowHud(rawHud) ? rawHud : null;

  const isWapresMode = !isCompactTopPillHud && !isSnowMode && (hudMode === 'wapres_status' || isWapresHud(rawHud));
  const wapresHud: WapresHudState | null = isWapresHud(rawHud) ? rawHud : null;

  const isXRayCuanMode = !isCompactTopPillHud && !isSnowMode && !isWapresMode && (hudMode === 'xray_cuan' || isXRayCuanHud(rawHud));
  const xrayHud: XRayCuanHudState | null = isXRayCuanHud(rawHud) ? rawHud : null;
  const xraySuspicion = xrayHud
    ? computeXRaySuspicion(xrayHud, frame, sceneDurationInFrames)
    : 0;
  const xraySuspicionColor =
    xraySuspicion <= 10 ? '#4ADE80' : xraySuspicion <= 40 ? '#FACC15' : '#EF4444';

  const hud: HudState =
    isXRayCuanHud(rawHud) || isWapresHud(rawHud) || isSnowHud(rawHud)
      ? { age: 25, phys: 100, mental: 100, power: true }
      : rawHud;
  const prevHud: HudState | undefined =
    rawPrevHud && !isXRayCuanHud(rawPrevHud) && !isWapresHud(rawPrevHud) && !isSnowHud(rawPrevHud)
      ? rawPrevHud
      : undefined;

  const pop = spring({ frame, fps, config: { damping: 13, stiffness: 190 } });
  const isLastManMode =
    !isCompactTopPillHud && !isSnowMode && !isWapresMode && !isXRayCuanMode && (hudMode === 'last_man' || hud.mode === 'last_man');
  const isTimeStopMode = !isCompactTopPillHud && !isSnowMode && !isWapresMode && !isXRayCuanMode && !isLastManMode && (hudMode === 'timestop' || hud.mode === 'timestop');
  const isInflationMode = !isCompactTopPillHud && !isSnowMode && !isWapresMode && !isXRayCuanMode && !isLastManMode && (hudMode === 'inflation' || hud.mode === 'inflation');
  const infStatus = inflationHud?.status ?? 'normal';
  const infSaldo = inflationHud?.saldo ?? 'Rp10.000.000.000';
  const infNoodlePrice = inflationHud?.noodlePrice ?? 'Rp3.500';
  const infWarnPulse =
    isInflationMode && infStatus === 'warning'
      ? 0.72 + 0.28 * Math.abs(Math.sin(frame * 0.18))
      : 1;
  const infHyperShakeX =
    isInflationMode && infStatus === 'hyper' ? Math.sin(frame * 2.1) * 2.6 : 0;
  const infHyperShakeY =
    isInflationMode && infStatus === 'hyper' ? Math.cos(frame * 2.5) * 1.9 : 0;

  const resolvedTimeStatus =
    hud.statusText ?? (isTimeFrozen ? 'FROZEN' : 'NORMAL');
  const isFrozenStatus = resolvedTimeStatus === 'FROZEN';
  const resolvedQuota = hud.quotaText ?? (isFrozenStatus ? '0/1' : '1/1');
  const isQuotaReady = resolvedQuota.startsWith('1/');
  const frozenPulse = isFrozenStatus
    ? 0.62 + 0.38 * Math.abs(Math.sin(frame * 0.16))
    : 1;

  const isZeroMode = hud.mode === 'population_zero';
  const isFadeToZero = hud.mode === 'fade_to_zero';
  const suppressAlert = Boolean(
    isXRayCuanMode || isTimeStopMode || isInflationMode || hud.calmMode || isZeroMode || isFadeToZero
  );

  const isMentalCritical = !suppressAlert && hud.mental <= 50;
  const isPhysCritical = !suppressAlert && hud.phys <= 65;
  const mentalBlinkOpacity = isMentalCritical
    ? 0.35 + 0.65 * Math.abs(Math.sin(frame * 0.36))
    : 1;
  const pillBorder =
    isXRayCuanMode
      ? xraySuspicion > 40
        ? `2px solid rgba(239, 68, 68, ${0.6 + 0.36 * Math.abs(Math.sin(frame * 0.3))})`
        : xraySuspicion > 10
        ? '2px solid rgba(250, 204, 21, 0.58)'
        : '2px solid rgba(74, 222, 128, 0.52)'
      : isInflationMode && infStatus === 'hyper'
      ? `2px solid rgba(239, 68, 68, ${0.62 + 0.36 * Math.abs(Math.sin(frame * 0.35))})`
      : isInflationMode && infStatus === 'warning'
      ? `2px solid rgba(251, 146, 60, ${0.48 + 0.42 * Math.abs(Math.sin(frame * 0.18))})`
      : isInflationMode && infStatus === 'barter'
      ? '2px solid rgba(156, 163, 175, 0.45)'
      : isInflationMode
      ? '2px solid rgba(74, 222, 128, 0.48)'
      : isTimeStopMode && isFrozenStatus
      ? `2px solid rgba(56, 189, 248, ${0.55 + 0.35 * Math.abs(Math.sin(frame * 0.14))})`
      : isMentalCritical || isPhysCritical
      ? `2px solid rgba(248, 113, 113, ${0.45 + 0.45 * Math.abs(Math.sin(frame * 0.3))})`
      : isZeroMode || isFadeToZero
      ? '2px solid rgba(251, 191, 36, 0.38)'
      : '2px solid rgba(255,255,255,0.18)';

  const survivalOpacity = isFadeToZero
    ? interpolate(beatProgress, [0.06, 0.44], [1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : isZeroMode
    ? 0
    : 1;

  const zeroPopOpacity = isFadeToZero
    ? interpolate(beatProgress, [0.46, 0.84], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : isZeroMode
    ? 1
    : 0;

  if (isCompactTopPillHud && snowHud) {
    const badgeAccent =
      snowHud.status_level === 'gold'
        ? '#FBBF24'
        : snowHud.status_level === 'danger'
        ? '#EF4444'
        : snowHud.status_level === 'warning'
        ? '#F59E0B'
        : '#38BDF8';
    const isDanger = snowHud.status_level === 'danger';
    const dangerPulse = isDanger ? 0.65 + 0.35 * Math.abs(Math.sin(frame * 0.22)) : 1;

    const isAuraNeon = isAuraLeftTurnMode && snowHud.status_level === 'gold';
    const pillGlassBg = isAuraNeon
      ? 'linear-gradient(135deg, rgba(88, 28, 135, 0.88), rgba(146, 64, 14, 0.84))'
      : isJumpPhysicsMode || isAuraLeftTurnMode || isDebtPhysicalMode || isPowerbankLoopMode
      ? 'linear-gradient(135deg, rgba(15, 23, 42, 0.80), rgba(30, 58, 138, 0.72))'
      : 'linear-gradient(135deg, rgba(41, 31, 24, 0.78), rgba(28, 25, 23, 0.76))';
    const pillGlassBorder = isAuraNeon
      ? 'rgba(216, 180, 254, 0.82)'
      : isJumpPhysicsMode || isAuraLeftTurnMode || isDebtPhysicalMode || isPowerbankLoopMode
      ? 'rgba(254, 240, 138, 0.42)'
      : 'rgba(255, 251, 235, 0.35)';

    const fCard = snowHud.floating_card;
    const appearFrame = fCard?.enabled ? Math.round((fCard.appear_at_sec ?? 0) * fps) : 999999;
    const showFloatingCard = Boolean(fCard?.enabled && frame >= appearFrame);
    const fCardPop = showFloatingCard
      ? spring({
          frame: Math.max(0, frame - appearFrame),
          fps,
          config: { damping: 12, stiffness: 205 },
        })
      : 0;
    const fCardTone = fCard?.tone ?? snowHud.status_level;
    const fCardBg =
      fCardTone === 'danger'
        ? 'linear-gradient(135deg, rgba(153, 27, 27, 0.92), rgba(69, 10, 10, 0.92))'
        : fCardTone === 'gold'
        ? isAuraLeftTurnMode
          ? 'linear-gradient(135deg, rgba(126, 34, 206, 0.94), rgba(180, 83, 9, 0.94))'
          : isJumpPhysicsMode || isDebtPhysicalMode || isPowerbankLoopMode
          ? 'linear-gradient(135deg, rgba(217, 119, 6, 0.94), rgba(146, 64, 14, 0.94))'
          : 'linear-gradient(135deg, rgba(180, 83, 9, 0.92), rgba(120, 53, 15, 0.92))'
        : fCardTone === 'normal'
        ? 'linear-gradient(135deg, rgba(30, 58, 138, 0.90), rgba(15, 23, 42, 0.92))'
        : 'linear-gradient(135deg, rgba(217, 119, 6, 0.90), rgba(146, 64, 14, 0.90))';
    const fCardBorder =
      fCardTone === 'danger'
        ? '#FCA5A5'
        : fCardTone === 'gold'
        ? isAuraLeftTurnMode
          ? '#E9D5FF'
          : '#FEF08A'
        : fCardTone === 'normal'
        ? '#7DD3FC'
        : '#FDE68A';

    const leftTurnPct = snowHud.left_turn_pct ?? 0;
    const rawAuraStr = snowHud.aura_value ?? '-9999';
    const isAuraActive = rawAuraStr === '∞' || rawAuraStr.startsWith('+');
    const auraDisplay =
      rawAuraStr === '+999999' ? '+999K' : rawAuraStr;

    return (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif',
          zIndex: 40,
        }}
      >
        {/* Top-Left Context Pill */}
        <div
          style={{
            position: 'absolute',
            top: 48,
            left: 32,
            maxWidth: '49%',
            padding: '10px 18px',
            borderRadius: 16,
            background: pillGlassBg,
            backdropFilter: 'blur(10px)',
            border: `2px solid ${pillGlassBorder}`,
            color: '#FFFBEB',
            fontSize: 18,
            fontWeight: 800,
            letterSpacing: 0.6,
            boxShadow: '0 8px 22px rgba(28, 25, 23, 0.30)',
            transform: `scale(${pop})`,
            transformOrigin: 'top left',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {snowHud.top_left}
        </div>

        {/* Top-Right Dynamic Status Pill (or Dual Belok Kiri + Aura Meter) */}
        {isAuraLeftTurnMode ? (
          <div
            style={{
              position: 'absolute',
              top: 48,
              right: 32,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              transform: `scale(${pop})`,
              transformOrigin: 'top right',
            }}
          >
            <div
              style={{
                padding: '9px 14px',
                borderRadius: 14,
                background:
                  leftTurnPct > 0
                    ? 'linear-gradient(135deg, rgba(21, 128, 61, 0.88), rgba(15, 23, 42, 0.84))'
                    : 'linear-gradient(135deg, rgba(30, 41, 59, 0.84), rgba(15, 23, 42, 0.86))',
                backdropFilter: 'blur(10px)',
                border: `2px solid ${leftTurnPct > 0 ? '#4ADE80' : 'rgba(148, 163, 184, 0.42)'}`,
                color: leftTurnPct > 0 ? '#86EFAC' : '#CBD5E1',
                fontSize: 16,
                fontWeight: 900,
                letterSpacing: 0.5,
                whiteSpace: 'nowrap',
              }}
            >
              BELOK KIRI: {leftTurnPct}%
            </div>
            <div
              style={{
                padding: '9px 15px',
                borderRadius: 14,
                background: isAuraActive
                  ? 'linear-gradient(135deg, rgba(126, 34, 206, 0.94), rgba(180, 83, 9, 0.88))'
                  : 'linear-gradient(135deg, rgba(69, 10, 10, 0.86), rgba(28, 25, 23, 0.86))',
                backdropFilter: 'blur(10px)',
                border: `2px solid ${isAuraActive ? '#E879F9' : 'rgba(248, 113, 113, 0.52)'}`,
                boxShadow: isAuraActive
                  ? '0 0 22px rgba(168, 85, 247, 0.65), 0 0 10px rgba(250, 204, 21, 0.5)'
                  : '0 6px 18px rgba(0, 0, 0, 0.35)',
                color: isAuraActive ? '#FEF08A' : '#FCA5A5',
                fontSize: 16,
                fontWeight: 900,
                letterSpacing: 0.6,
                whiteSpace: 'nowrap',
              }}
            >
              AURA: {auraDisplay}
            </div>
          </div>
        ) : (
          <div
            style={{
              position: 'absolute',
              top: 48,
              right: 32,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              padding: '10px 18px',
              borderRadius: 16,
              background: isDanger
                ? 'linear-gradient(135deg, rgba(69, 10, 10, 0.84), rgba(28, 25, 23, 0.82))'
                : pillGlassBg,
              backdropFilter: 'blur(10px)',
              border: `2px solid ${pillGlassBorder}`,
              boxShadow: isDanger
                ? `0 8px 24px rgba(239, 68, 68, ${0.38 * dangerPulse})`
                : '0 8px 22px rgba(28, 25, 23, 0.30)',
              opacity: isDanger ? 0.88 + 0.12 * dangerPulse : 1,
              transform: `scale(${pop})`,
              transformOrigin: 'top right',
            }}
          >
            <span
              style={{
                width: 11,
                height: 11,
                borderRadius: 999,
                backgroundColor: badgeAccent,
                boxShadow: `0 0 10px ${badgeAccent}`,
              }}
            />
            <span
              style={{
                color: badgeAccent,
                fontSize: 18,
                fontWeight: 900,
                letterSpacing: 0.6,
              }}
            >
              {snowHud.top_right}
            </span>
          </div>
        )}

        {/* Top-Center Floating Storybook Info Card */}
        {showFloatingCard && fCard?.label && (
          <div
            style={{
              position: 'absolute',
              top: 126,
              left: '50%',
              transform: `translateX(-50%) scale(${0.86 + 0.14 * fCardPop})`,
              background: fCardBg,
              border: `2.5px solid ${fCardBorder}`,
              color: '#FFFBEB',
              padding: '10px 26px',
              borderRadius: 999,
              fontSize: 23,
              fontWeight: 900,
              letterSpacing: 0.9,
              whiteSpace: 'nowrap',
              boxShadow: '0 10px 28px rgba(28, 25, 23, 0.40)',
            }}
          >
            {fCard.label}
          </div>
        )}
      </div>
    );
  }

  if (isSnowMode && snowHud) {
    const tempMatch = snowHud.top_right.match(/([+-]?\d+)\s*°?C/i);
    const parsedTemp =
      snowHud.temp_c !== undefined
        ? snowHud.temp_c
        : tempMatch
        ? parseInt(tempMatch[1], 10)
        : snowHud.status_level === 'gold'
        ? 26
        : -4;
    const isHeat = parsedTemp >= 20;
    const thermoColor =
      snowHud.status_level === 'gold'
        ? '#FBBF24'
        : snowHud.status_level === 'danger'
        ? '#EF4444'
        : snowHud.status_level === 'warning'
        ? '#F59E0B'
        : '#38BDF8';
    const isDanger = snowHud.status_level === 'danger';
    const dangerPulse = isDanger ? 0.65 + 0.35 * Math.abs(Math.sin(frame * 0.24)) : 1;
    const mercuryRatio = Math.max(0.18, Math.min(0.95, (parsedTemp + 15) / 50));

    const fCard = snowHud.floating_card;
    const appearFrame = fCard?.enabled ? Math.round((fCard.appear_at_sec ?? 0) * fps) : 999999;
    const showFloatingCard = Boolean(fCard?.enabled && frame >= appearFrame);
    const fCardPop = showFloatingCard
      ? spring({
          frame: Math.max(0, frame - appearFrame),
          fps,
          config: { damping: 12, stiffness: 210 },
        })
      : 0;
    const fCardTone = fCard?.tone ?? snowHud.status_level;
    const fCardBg =
      fCardTone === 'danger'
        ? 'linear-gradient(135deg, rgba(185, 28, 28, 0.94), rgba(127, 29, 29, 0.94))'
        : fCardTone === 'gold'
        ? 'linear-gradient(135deg, rgba(217, 119, 6, 0.95), rgba(146, 64, 14, 0.95))'
        : 'linear-gradient(135deg, rgba(217, 119, 6, 0.92), rgba(180, 83, 9, 0.92))';
    const fCardBorder =
      fCardTone === 'danger'
        ? '#FCA5A5'
        : fCardTone === 'gold'
        ? '#FEF08A'
        : '#FDE68A';

    return (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif',
          zIndex: 40,
        }}
      >
        {/* Top-Left Context Badge (Safe Zone 9:16) */}
        <div
          style={{
            position: 'absolute',
            top: 48,
            left: 32,
            maxWidth: '52%',
            padding: '10px 18px',
            borderRadius: 14,
            background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.84), rgba(30, 41, 59, 0.80))',
            backdropFilter: 'blur(10px)',
            border: '2px solid rgba(224, 242, 254, 0.45)',
            color: '#F8FAFC',
            fontSize: 19,
            fontWeight: 900,
            letterSpacing: 0.7,
            boxShadow: '0 8px 24px rgba(15, 23, 42, 0.36)',
            transform: `scale(${pop})`,
            transformOrigin: 'top left',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {snowHud.top_left}
        </div>

        {/* Top-Right Thermometer Status Pill (Safe Zone 9:16) */}
        <div
          style={{
            position: 'absolute',
            top: 48,
            right: 32,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            padding: '9px 18px',
            borderRadius: 14,
            background: isDanger
              ? 'linear-gradient(135deg, rgba(69, 10, 10, 0.88), rgba(15, 23, 42, 0.88))'
              : 'linear-gradient(135deg, rgba(15, 23, 42, 0.84), rgba(30, 41, 59, 0.84))',
            backdropFilter: 'blur(10px)',
            border: `2px solid ${thermoColor}`,
            boxShadow: isDanger
              ? `0 8px 26px rgba(239, 68, 68, ${0.42 * dangerPulse})`
              : '0 8px 24px rgba(15, 23, 42, 0.36)',
            opacity: isDanger ? 0.88 + 0.12 * dangerPulse : 1,
            transform: `scale(${pop})`,
            transformOrigin: 'top right',
          }}
        >
          {/* SVG Thermometer Icon */}
          <svg width="20" height="30" viewBox="0 0 20 30">
            <rect
              x="7"
              y="2"
              width="6"
              height="18"
              rx="3"
              fill="rgba(255,255,255,0.16)"
              stroke="#E2E8F0"
              strokeWidth="1.5"
            />
            <rect
              x="8.5"
              y={20 - 15 * mercuryRatio}
              width="3"
              height={15 * mercuryRatio}
              rx="1.5"
              fill={thermoColor}
            />
            <circle cx="10" cy="23" r="5.5" fill={thermoColor} stroke="#F8FAFC" strokeWidth="1.4" />
            {!isHeat && (
              <circle cx="15" cy="6" r="2" fill="#BAE6FD" opacity="0.85" />
            )}
          </svg>
          <span
            style={{
              color: thermoColor,
              fontSize: 20,
              fontWeight: 900,
              letterSpacing: 0.7,
              textShadow: isDanger ? '0 0 12px rgba(239, 68, 68, 0.5)' : undefined,
            }}
          >
            {snowHud.top_right}
          </span>
        </div>

        {/* Optional Floating Info Card (Top-Center Safe Zone) */}
        {showFloatingCard && fCard?.label && (
          <div
            style={{
              position: 'absolute',
              top: 126,
              left: '50%',
              transform: `translateX(-50%) scale(${0.86 + 0.14 * fCardPop})`,
              background: fCardBg,
              border: `3px solid ${fCardBorder}`,
              color: '#FFFFFF',
              padding: '10px 26px',
              borderRadius: 999,
              fontSize: 24,
              fontWeight: 900,
              letterSpacing: 1.0,
              whiteSpace: 'nowrap',
              boxShadow:
                fCardTone === 'danger'
                  ? '0 10px 30px rgba(220, 38, 38, 0.55)'
                  : '0 10px 28px rgba(245, 158, 11, 0.42)',
            }}
          >
            {fCard.label}
          </div>
        )}
      </div>
    );
  }

  if (isWapresMode && wapresHud) {
    const startP = Math.max(0, Math.min(100, wapresHud.privacy));
    const endP =
      wapresHud.privacyEnd !== undefined
        ? Math.max(0, Math.min(100, wapresHud.privacyEnd))
        : startP;
    const livePrivacy = Math.round(
      interpolate(
        frame,
        [
          Math.round(sceneDurationInFrames * 0.14),
          Math.max(Math.round(sceneDurationInFrames * 0.14) + 1, Math.round(sceneDurationInFrames * 0.84)),
        ],
        [startP, endP],
        {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.inOut(Easing.ease),
        }
      )
    );
    const isPrivacyZero = livePrivacy <= 0;
    const privacyBlink = isPrivacyZero
      ? 0.45 + 0.55 * Math.abs(Math.sin(frame * 0.28))
      : 1;
    const privacyColor =
      livePrivacy > 50 ? '#4ADE80' : livePrivacy >= 20 ? '#FACC15' : '#EF4444';
    const levelAccent =
      wapresHud.level === 'danger'
        ? '#F87171'
        : wapresHud.level === 'warning'
        ? '#FBBF24'
        : wapresHud.level === 'gold'
        ? '#FACC15'
        : '#38BDF8';
    const cardBorder =
      wapresHud.level === 'danger' || isPrivacyZero
        ? `2px solid rgba(248, 113, 113, ${0.55 + 0.4 * Math.abs(Math.sin(frame * 0.26))})`
        : wapresHud.level === 'gold'
        ? '2px solid rgba(250, 204, 21, 0.75)'
        : wapresHud.level === 'warning'
        ? '2px solid rgba(251, 191, 36, 0.65)'
        : '2px solid rgba(254, 243, 199, 0.48)';

    return (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif',
        }}
      >
        {/* Top-Left Time Badge */}
        <div
          style={{
            position: 'absolute',
            top: 32,
            left: 42,
            background:
              wapresHud.level === 'danger'
                ? 'linear-gradient(135deg, #DC2626 0%, #991B1B 100%)'
                : wapresHud.level === 'gold'
                ? 'linear-gradient(135deg, #D97706 0%, #92400E 100%)'
                : 'linear-gradient(135deg, #1E3A8A 0%, #0F172A 100%)',
            border: '2px solid rgba(254, 240, 138, 0.72)',
            color: '#FFFBEB',
            padding: '10px 24px',
            borderRadius: 14,
            fontSize: 25,
            fontWeight: 900,
            letterSpacing: 1.1,
            boxShadow: '0 10px 26px rgba(15, 23, 42, 0.42)',
            transform: `scale(${pop})`,
          }}
        >
          {timeBadge}
        </div>

        {/* Top-Right Status + Animated Privacy Bar */}
        <div
          style={{
            position: 'absolute',
            top: 32,
            right: 42,
            minWidth: 370,
            padding: '12px 22px',
            borderRadius: 16,
            background:
              isPrivacyZero || wapresHud.level === 'danger'
                ? 'linear-gradient(155deg, rgba(69, 10, 10, 0.88) 0%, rgba(15, 23, 42, 0.90) 100%)'
                : 'linear-gradient(155deg, rgba(15, 23, 42, 0.86) 0%, rgba(30, 41, 59, 0.88) 100%)',
            backdropFilter: 'blur(10px)',
            border: cardBorder,
            boxShadow: '0 10px 28px rgba(15, 23, 42, 0.42)',
            color: '#F8FAFC',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 14,
              fontSize: 20,
              fontWeight: 900,
            }}
          >
            <span style={{ color: '#CBD5E1', letterSpacing: 0.7 }}>STATUS:</span>
            <span style={{ color: levelAccent, letterSpacing: 0.8 }}>{wapresHud.status}</span>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              opacity: privacyBlink,
            }}
          >
            <span
              style={{
                fontSize: 15,
                fontWeight: 800,
                letterSpacing: 0.8,
                color: '#E2E8F0',
                minWidth: 74,
              }}
            >
              PRIVASI:
            </span>
            <div
              style={{
                flex: 1,
                height: 11,
                borderRadius: 999,
                backgroundColor: 'rgba(255, 255, 255, 0.16)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${livePrivacy}%`,
                  height: '100%',
                  borderRadius: 999,
                  backgroundColor: privacyColor,
                  boxShadow: `0 0 12px ${privacyColor}`,
                }}
              />
            </div>
            <span
              style={{
                minWidth: 52,
                textAlign: 'right',
                fontSize: 18,
                fontWeight: 900,
                color: privacyColor,
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {livePrivacy}%
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (isLastManMode) {
    const targetWomen = Math.max(0, hud.womenCount ?? 0);
    const startWomen = Math.max(0, prevHud?.womenCount ?? targetWomen);
    const rollDuration = Math.min(36, Math.max(18, Math.round(sceneDurationInFrames * 0.25)));
    const rollingWomen = Math.round(
      interpolate(frame, [4, 4 + rollDuration], [startWomen, targetWomen], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.out(Easing.cubic),
      })
    );

    const crossedMilestone = LAST_MAN_MILESTONES.find(
      (m) => targetWomen >= m && (startWomen < m || (targetWomen === m && frame < 55))
    );
    const milestoneHitFrame =
      crossedMilestone !== undefined && targetWomen > startWomen
        ? Math.round(
            interpolate(
              crossedMilestone,
              [startWomen, targetWomen],
              [4, 4 + rollDuration],
              { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
            )
          )
        : 4;
    const milestoneSpring =
      crossedMilestone !== undefined
        ? spring({
            frame: Math.max(0, frame - milestoneHitFrame),
            fps,
            config: { damping: 10, stiffness: 220 },
          })
        : 0;
    const milestonePopScale =
      crossedMilestone !== undefined
        ? 1 + Math.sin(Math.min(1, milestoneSpring) * Math.PI) * 0.24
        : 1;
    const isMilestoneBadge = targetWomen >= 100 || LAST_MAN_MILESTONES.includes(targetWomen as 10 | 50 | 80 | 100);

    const targetConfidence = Math.max(0, Math.min(100, hud.confidence ?? hud.mental ?? 50));
    const startConfidence = Math.max(
      0,
      Math.min(100, prevHud?.confidence ?? prevHud?.mental ?? targetConfidence)
    );
    const liveConfidence = Math.round(
      interpolate(frame, [0, rollDuration], [startConfidence, targetConfidence], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.out(Easing.ease),
      })
    );

    const targetStamina = Math.max(0, Math.min(100, hud.stamina ?? hud.phys ?? 100));
    const startStamina = Math.max(
      0,
      Math.min(100, prevHud?.stamina ?? prevHud?.phys ?? targetStamina)
    );
    const liveStamina = Math.round(
      interpolate(frame, [0, rollDuration], [startStamina, targetStamina], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.out(Easing.ease),
      })
    );

    const isStaminaCritical = liveStamina < 30;
    const isStaminaWarning = liveStamina >= 30 && liveStamina < 50;
    const staminaPulse = isStaminaCritical
      ? 0.55 + 0.45 * Math.abs(Math.sin(frame * 0.22))
      : 1;
    const staminaBarGradient = isStaminaCritical
      ? 'linear-gradient(90deg, #DC2626 0%, #F87171 100%)'
      : isStaminaWarning
      ? 'linear-gradient(90deg, #EA580C 0%, #FBBF24 100%)'
      : 'linear-gradient(90deg, #16A34A 0%, #A3E635 100%)';

    const resolvedStatusLabel =
      hud.statusLabel ?? (targetWomen >= 100 ? 'STATUS: BEBAS' : 'POPULASI PRIA: 1');
    const isFreeStatus =
      resolvedStatusLabel.toUpperCase().includes('BEBAS') || targetWomen >= 100;

    return (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif',
        }}
      >
        {/* Panel Kiri Atas: Status Dunia & Time Badge (Warm Ghibli Glass Card) */}
        <div
          style={{
            position: 'absolute',
            top: 32,
            left: 42,
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
            transform: `scale(${pop})`,
            transformOrigin: 'top left',
          }}
        >
          {/* Badge Atas: Status Populasi / Kebebasan */}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              padding: '8px 20px',
              borderRadius: 14,
              background: isFreeStatus
                ? 'linear-gradient(135deg, rgba(20, 83, 45, 0.88) 0%, rgba(22, 101, 52, 0.84) 100%)'
                : 'linear-gradient(135deg, rgba(41, 31, 24, 0.86) 0%, rgba(28, 25, 23, 0.84) 100%)',
              backdropFilter: 'blur(10px)',
              border: isFreeStatus
                ? '2px solid rgba(134, 239, 172, 0.78)'
                : '2px solid rgba(254, 240, 138, 0.65)',
              color: isFreeStatus ? '#DCFCE7' : '#FEF08A',
              fontSize: 21,
              fontWeight: 900,
              letterSpacing: 1.1,
              boxShadow: '0 8px 24px rgba(24, 18, 14, 0.34)',
            }}
          >
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: 999,
                backgroundColor: isFreeStatus ? '#4ADE80' : '#FACC15',
                boxShadow: isFreeStatus
                  ? '0 0 10px rgba(74, 222, 128, 0.85)'
                  : '0 0 10px rgba(250, 204, 21, 0.85)',
              }}
            />
            <span>{resolvedStatusLabel}</span>
          </div>

          {/* Badge Bawah: Waktu & Hari/Tahun */}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              padding: '8px 20px',
              borderRadius: 12,
              background: 'rgba(255, 251, 235, 0.90)',
              backdropFilter: 'blur(8px)',
              border: '2px solid rgba(120, 53, 15, 0.35)',
              color: '#2B2118',
              fontSize: 23,
              fontWeight: 900,
              letterSpacing: 0.9,
              boxShadow: '0 8px 22px rgba(24, 18, 14, 0.25)',
            }}
          >
            {timeBadge}
          </div>
        </div>

        {/* Panel Kanan Atas: Tracker Eskalasi Wanita + Bar PD & Stamina */}
        <div
          style={{
            position: 'absolute',
            top: 32,
            right: 42,
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
            minWidth: 330,
            padding: '12px 20px',
            borderRadius: 18,
            background: isStaminaCritical
              ? 'linear-gradient(155deg, rgba(69, 10, 10, 0.88) 0%, rgba(28, 25, 23, 0.88) 100%)'
              : 'linear-gradient(155deg, rgba(35, 29, 25, 0.82) 0%, rgba(23, 21, 20, 0.84) 100%)',
            backdropFilter: 'blur(12px)',
            border: isStaminaCritical
              ? `2px solid rgba(248, 113, 113, ${0.45 + 0.45 * Math.abs(Math.sin(frame * 0.22))})`
              : isMilestoneBadge
              ? '2px solid rgba(250, 204, 21, 0.72)'
              : '2px solid rgba(254, 243, 199, 0.34)',
            boxShadow: isStaminaCritical
              ? '0 10px 28px rgba(220, 38, 38, 0.38)'
              : '0 10px 28px rgba(24, 18, 14, 0.36)',
            color: '#FFFBEB',
          }}
        >
          {/* Milestone Counter: WANITA */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 16,
              paddingBottom: 6,
              borderBottom: '1.5px solid rgba(254, 243, 199, 0.16)',
            }}
          >
            <span
              style={{
                fontSize: 18,
                fontWeight: 800,
                letterSpacing: 1.1,
                color: '#FDE68A',
              }}
            >
              WANITA
            </span>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                transform: `scale(${milestonePopScale})`,
                transformOrigin: 'right center',
              }}
            >
              <span
                style={{
                  fontSize: 28,
                  fontWeight: 900,
                  color: rollingWomen >= 100 ? '#FACC15' : '#FFFFFF',
                  textShadow:
                    rollingWomen >= 100
                      ? '0 0 14px rgba(250, 204, 21, 0.6)'
                      : '0 2px 8px rgba(0, 0, 0, 0.5)',
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {rollingWomen}
              </span>
              {rollingWomen >= 100 && (
                <span
                  style={{
                    padding: '2px 9px',
                    borderRadius: 999,
                    background: 'linear-gradient(135deg, #FACC15 0%, #D97706 100%)',
                    color: '#1C1917',
                    fontSize: 13,
                    fontWeight: 900,
                    letterSpacing: 0.6,
                    boxShadow: '0 2px 10px rgba(250, 204, 21, 0.45)',
                  }}
                >
                  100+
                </span>
              )}
            </div>
          </div>

          {/* Bar Kepercayaan Diri (PD) */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span
              style={{
                width: 78,
                fontSize: 14,
                fontWeight: 800,
                letterSpacing: 0.8,
                color: '#E0F2FE',
              }}
            >
              PD
            </span>
            <div
              style={{
                flex: 1,
                height: 10,
                borderRadius: 999,
                backgroundColor: 'rgba(255, 255, 255, 0.14)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${liveConfidence}%`,
                  height: '100%',
                  borderRadius: 999,
                  background: 'linear-gradient(90deg, #38BDF8 0%, #FACC15 100%)',
                }}
              />
            </div>
            <span
              style={{
                width: 48,
                textAlign: 'right',
                fontSize: 15,
                fontWeight: 900,
                color: '#FDE68A',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {liveConfidence}%
            </span>
          </div>

          {/* Bar Stamina */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              opacity: staminaPulse,
            }}
          >
            <span
              style={{
                width: 78,
                fontSize: 14,
                fontWeight: 800,
                letterSpacing: 0.8,
                color: isStaminaCritical ? '#FCA5A5' : '#DCFCE7',
              }}
            >
              STAMINA
            </span>
            <div
              style={{
                flex: 1,
                height: 10,
                borderRadius: 999,
                backgroundColor: 'rgba(255, 255, 255, 0.14)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${liveStamina}%`,
                  height: '100%',
                  borderRadius: 999,
                  background: staminaBarGradient,
                }}
              />
            </div>
            <span
              style={{
                width: 48,
                textAlign: 'right',
                fontSize: 15,
                fontWeight: 900,
                color: isStaminaCritical
                  ? '#FCA5A5'
                  : isStaminaWarning
                  ? '#FDBA74'
                  : '#86EFAC',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {liveStamina}%
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif',
      }}
    >
      {/* Top-Left Time Badge */}
      <div
        style={{
          position: 'absolute',
          top: 34,
          left: 42,
          background: 'linear-gradient(135deg, #EF4444 0%, #B91C1C 100%)',
          border: '2px solid rgba(255,255,255,0.28)',
          color: '#FFFFFF',
          padding: '12px 26px',
          borderRadius: 14,
          fontSize: 28,
          fontWeight: 900,
          letterSpacing: 1.2,
          boxShadow: '0 10px 28px rgba(0,0,0,0.45)',
          transform: `scale(${pop})`,
        }}
      >
        {timeBadge}
      </div>

      {/* Top-Right Glassmorphic Survival / Time-Stop / Inflation HUD */}
      <div
        style={{
          position: 'absolute',
          top: 34,
          right: 42,
          display: 'grid',
          alignItems: 'center',
          backgroundColor:
            isXRayCuanMode && xraySuspicion > 40
              ? 'rgba(69, 10, 10, 0.88)'
              : isInflationMode && infStatus === 'hyper'
              ? 'rgba(69, 10, 10, 0.88)'
              : isInflationMode && infStatus === 'barter'
              ? 'rgba(31, 41, 55, 0.88)'
              : 'rgba(15, 23, 42, 0.82)',
          border: pillBorder,
          padding: '12px 22px',
          borderRadius: 16,
          color: '#F8FAFC',
          fontSize: isInflationMode ? 20 : 21,
          fontWeight: 800,
          transform: `translate(${infHyperShakeX}px, ${infHyperShakeY}px)`,
          boxShadow:
            isXRayCuanMode && xraySuspicion > 40
              ? '0 10px 30px rgba(239,68,68,0.48)'
              : isInflationMode && infStatus === 'hyper'
              ? '0 10px 30px rgba(239,68,68,0.52)'
              : isInflationMode && infStatus === 'warning'
              ? '0 10px 28px rgba(245,158,11,0.34)'
              : isTimeStopMode && isFrozenStatus
              ? '0 10px 30px rgba(56,189,248,0.35)'
              : isMentalCritical || isPhysCritical
              ? '0 10px 28px rgba(220,38,38,0.42)'
              : '0 10px 28px rgba(0,0,0,0.45)',
        }}
      >
        {isXRayCuanMode && xrayHud ? (
          <div
            style={{
              gridArea: '1 / 1',
              display: 'flex',
              alignItems: 'center',
              gap: 14,
            }}
          >
            <span>
              CUAN: <b style={{ color: '#FACC15' }}>{xrayHud.cuan}</b>
            </span>
            <span style={{ opacity: 0.35 }}>|</span>
            <span>
              KECURIGAAN:{' '}
              <b
                style={{
                  color: xraySuspicionColor,
                  textShadow:
                    xraySuspicion > 40 ? '0 0 12px rgba(239,68,68,0.72)' : undefined,
                }}
              >
                {xraySuspicion}%
              </b>
            </span>
          </div>
        ) : isInflationMode ? (
          <div
            style={{
              gridArea: '1 / 1',
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              opacity: infWarnPulse,
            }}
          >
            <span style={{ color: infStatus === 'barter' ? '#9CA3AF' : '#E2E8F0' }}>
              SALDO:{' '}
              <b
                style={{
                  color:
                    infStatus === 'barter'
                      ? '#9CA3AF'
                      : infStatus === 'hyper'
                      ? '#FCA5A5'
                      : infStatus === 'warning'
                      ? '#FBBF24'
                      : '#FACC15',
                  textDecoration: infStatus === 'barter' ? 'line-through' : 'none',
                  textDecorationThickness: infStatus === 'barter' ? '3px' : undefined,
                  textDecorationColor: infStatus === 'barter' ? '#EF4444' : undefined,
                }}
              >
                {infSaldo}
              </b>
            </span>
            <span style={{ opacity: 0.35 }}>|</span>
            <span style={{ color: infStatus === 'barter' ? '#9CA3AF' : '#E2E8F0' }}>
              1 MIE INSTAN:{' '}
              <b
                style={{
                  color:
                    infStatus === 'hyper'
                      ? '#EF4444'
                      : infStatus === 'warning'
                      ? '#FB923C'
                      : infStatus === 'barter'
                      ? '#9CA3AF'
                      : '#4ADE80',
                  textShadow:
                    infStatus === 'hyper' ? '0 0 14px rgba(239,68,68,0.75)' : undefined,
                }}
              >
                {infNoodlePrice}
              </b>
            </span>
          </div>
        ) : isTimeStopMode ? (
          <div
            style={{
              gridArea: '1 / 1',
              display: 'flex',
              alignItems: 'center',
              gap: 14,
            }}
          >
            <span>
              STATUS:{' '}
              <b
                style={{
                  color: isFrozenStatus ? '#38BDF8' : '#E2E8F0',
                  opacity: frozenPulse,
                }}
              >
                {resolvedTimeStatus}
              </b>
            </span>
            <span style={{ opacity: 0.3 }}>|</span>
            <span>
              JATAH:{' '}
              <b style={{ color: isQuotaReady ? '#4ADE80' : '#EF4444' }}>
                {resolvedQuota}
              </b>
            </span>
            <span style={{ opacity: 0.3 }}>|</span>
            <span>
              UMUR BIOLOGIS:{' '}
              <b style={{ color: hud.age >= 28 ? '#FACC15' : '#38BDF8' }}>
                {hud.ageText ?? `${hud.age} TH`}
              </b>
            </span>
          </div>
        ) : (
          <>
            {survivalOpacity > 0.01 && (
              <div
                style={{
                  gridArea: '1 / 1',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 16,
                  opacity: survivalOpacity,
                }}
              >
                <span>
                  UMUR <b style={{ color: '#38BDF8' }}>{hud.ageText ?? `${hud.age}TH`}</b>
                </span>
                <span style={{ opacity: 0.3 }}>|</span>
                <span>
                  FISIK{' '}
                  <b
                    style={{
                      color: hud.phys > 75 ? '#4ADE80' : hud.calmMode ? '#FACC15' : '#EF4444',
                    }}
                  >
                    {hud.phys}%
                  </b>
                </span>
                <span style={{ opacity: 0.3 }}>|</span>
                <span style={{ opacity: mentalBlinkOpacity }}>
                  MENTAL{' '}
                  <b style={{ color: hud.mental > 75 ? '#FACC15' : '#EF4444' }}>{hud.mental}%</b>
                </span>
                <span style={{ opacity: 0.3 }}>|</span>
                <span>
                  LISTRIK{' '}
                  <b style={{ color: hud.power ? '#4ADE80' : '#EF4444' }}>
                    {hud.power ? 'ON' : 'OFF'}
                  </b>
                </span>
              </div>
            )}

            {zeroPopOpacity > 0.01 && (
              <div
                style={{
                  gridArea: '1 / 1',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 12,
                  opacity: zeroPopOpacity,
                  letterSpacing: 1.2,
                }}
              >
                <span
                  style={{
                    width: 11,
                    height: 11,
                    borderRadius: 999,
                    backgroundColor: '#F59E0B',
                    boxShadow: '0 0 12px rgba(245, 158, 11, 0.8)',
                  }}
                />
                <span>
                  POPULASI: <b style={{ color: '#FACC15' }}>0 ORANG</b>
                </span>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
