import React, { useEffect, useRef } from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import wordsRaw from './generated/hachiko_stickman_words.json';

interface WordTiming {
  word: string;
  start: number;
  end: number;
}

const WORDS: WordTiming[] = (
  (wordsRaw as unknown as Array<
    Partial<WordTiming> & { w?: string; s?: number; e?: number }
  >) ?? []
).map((item) => ({
  word: item.word ?? item.w ?? '',
  start: item.start ?? item.s ?? 0,
  end: item.end ?? item.e ?? 0,
}));

function drawStickman(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, lt: number, pose: 'wave' | 'walk') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = '#221c22';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';

  // Legs
  const swing = pose === 'walk' ? Math.sin(lt * 8) * 28 : 0;
  ctx.beginPath();
  ctx.moveTo(0, -90); ctx.lineTo(-28 + swing, 0);
  ctx.moveTo(0, -90); ctx.lineTo(28 - swing, 0);
  ctx.stroke();

  // Body
  ctx.beginPath();
  ctx.moveTo(0, -90); ctx.lineTo(0, -185);
  ctx.stroke();

  // Arms
  ctx.beginPath();
  ctx.moveTo(0, -165); ctx.lineTo(-42, -120);
  if (pose === 'wave') {
    ctx.moveTo(0, -165); ctx.lineTo(48, -210 + Math.sin(lt * 10) * 18);
  } else {
    ctx.moveTo(0, -165); ctx.lineTo(42, -120 - swing * 0.6);
  }
  ctx.stroke();

  // Head
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, -225, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Eyes & smile
  ctx.fillStyle = '#221c22';
  ctx.beginPath();
  ctx.arc(-14, -230, 5, 0, Math.PI * 2);
  ctx.arc(14, -230, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.lineWidth = 5;
  ctx.arc(0, -218, 14, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  ctx.restore();
}

function drawDog(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, headTurn: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = '#221c22';
  ctx.lineWidth = 8;
  ctx.fillStyle = '#fde68a';
  ctx.beginPath();
  ctx.roundRect(-45, -70, 90, 70, 18);
  ctx.fill();
  ctx.stroke();

  ctx.save();
  ctx.translate(headTurn * 10, -105);
  ctx.beginPath();
  ctx.arc(0, 0, 38, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.moveTo(-28, -24); ctx.lineTo(-18, -56); ctx.lineTo(-4, -32); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(28, -24); ctx.lineTo(18, -56); ctx.lineTo(4, -32); ctx.closePath();
  ctx.fill(); ctx.stroke();

  ctx.fillStyle = '#221c22';
  ctx.beginPath();
  ctx.arc(-12 + headTurn * 6, -4, 5, 0, Math.PI * 2);
  ctx.arc(12 + headTurn * 6, -4, 5, 0, Math.PI * 2);
  ctx.arc(headTurn * 8, 10, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.restore();
}

export const HachikoStickmanShort: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const isWinter = t > 20.3;
    const g = ctx.createLinearGradient(0, 0, 0, 1320);
    g.addColorStop(0, isWinter ? '#64748b' : '#38bdf8');
    g.addColorStop(1, isWinter ? '#cbd5e1' : '#bae6fd');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1080, 1920);

    // Platform
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(0, 1320, 1080, 600);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(0, 1320, 1080, 26);

    // Station sign
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#221c22';
    ctx.lineWidth = 8;
    ctx.fillRect(300, 320, 480, 140);
    ctx.strokeRect(300, 320, 480, 140);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(308, 410, 464, 24);
    ctx.fillStyle = '#221c22';
    ctx.font = 'bold 54px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SHIBUYA', 540, 395);

    if (isWinter) {
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 28; i++) {
        const sx = (i * 137 + t * 60) % 1080;
        const sy = (i * 211 + t * 180) % 1320;
        ctx.beginPath();
        ctx.arc(sx, sy, 6, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (t < 4.2) {
      drawStickman(ctx, 420, 1320, 1.45, t, 'wave');
      drawDog(ctx, 640, 1320, 1.35, Math.sin(t * 2) * 0.3);
    } else if (t < 10.5) {
      const lt = t - 4.2;
      drawStickman(ctx, 420 - lt * 70, 1320, 1.45, lt, 'walk');
      drawDog(ctx, 620, 1320, 1.35, -0.4);
    } else if (t < 18.5) {
      drawDog(ctx, 540, 1320, 1.5, 0.15);
    } else if (t < 22.5) {
      const lt = t - 18.5;
      drawDog(ctx, 540, 1320, 1.45, 0);
      const trainX = 1200 - lt * 950;
      ctx.fillStyle = '#16a34a';
      ctx.strokeStyle = '#221c22';
      ctx.lineWidth = 8;
      ctx.fillRect(trainX, 880, 900, 440);
      ctx.strokeRect(trainX, 880, 900, 440);
    } else {
      drawDog(ctx, 540, 1320, 1.5, Math.sin(t * 1.5) * 0.25);
    }
  }, [t]);

  // 1-2 word caption synced to VO
  const activeIdx = WORDS.findIndex((w) => t >= w.start && t <= w.end + 0.15);
  const captionText =
    activeIdx >= 0
      ? WORDS.slice(activeIdx, activeIdx + 2)
          .map((w) => w.word.toLowerCase().replace(/[.,!?]/g, ''))
          .join(' ')
      : '';

  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <canvas ref={canvasRef} width={1080} height={1920} style={{ width: '100%', height: '100%' }} />
      <Audio src={staticFile('hachiko_stickman_vo.wav')} />
      {captionText && (
        <AbsoluteFill
          style={{
            justifyContent: 'flex-end',
            alignItems: 'center',
            paddingBottom: 260,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              color: '#ffffff',
              fontFamily: 'sans-serif',
              fontSize: 64,
              fontWeight: 900,
              textAlign: 'center',
              textShadow:
                '-4px -4px 0 #221c22, 4px -4px 0 #221c22, -4px 4px 0 #221c22, 4px 4px 0 #221c22, 0 6px 0 #221c22',
            }}
          >
            {captionText}
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
