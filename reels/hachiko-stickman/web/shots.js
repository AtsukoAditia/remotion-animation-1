// Hachiko stick-figure reel (26.7s)
function drawStationBg(ctx, t, isWinter) {
  const skyTop = isWinter ? '#64748b' : '#38bdf8';
  const skyBot = isWinter ? '#cbd5e1' : '#bae6fd';
  const g = ctx.createLinearGradient(0, 0, 0, 1300);
  g.addColorStop(0, skyTop);
  g.addColorStop(1, skyBot);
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
      const sx = ((i * 137 + t * 60) % 1080);
      const sy = ((i * 211 + t * 180) % 1320);
      ctx.beginPath();
      ctx.arc(sx, sy, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawDog(ctx, x, y, scale, headTurn) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = '#221c22';
  ctx.lineWidth = 8;
  ctx.fillStyle = '#fde68a';
  // Body
  ctx.beginPath();
  ctx.roundRect(-45, -70, 90, 70, 18);
  ctx.fill();
  ctx.stroke();
  // Head
  ctx.save();
  ctx.translate(headTurn * 10, -105);
  ctx.beginPath();
  ctx.arc(0, 0, 38, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Ears
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.moveTo(-28, -24); ctx.lineTo(-18, -56); ctx.lineTo(-4, -32); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(28, -24); ctx.lineTo(18, -56); ctx.lineTo(4, -32); ctx.closePath();
  ctx.fill(); ctx.stroke();
  // Eyes & nose
  ctx.fillStyle = '#221c22';
  ctx.beginPath();
  ctx.arc(-12 + headTurn * 6, -4, 5, 0, Math.PI * 2);
  ctx.arc(12 + headTurn * 6, -4, 5, 0, Math.PI * 2);
  ctx.arc(headTurn * 8, 10, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.restore();
}

SHOTS.push({
  start: 0, end: 4.2, tr: 'whip',
  draw(ctx, lt, t) {
    drawStationBg(ctx, t, false);
    drawStick(ctx, { x: 420, y: 1320, scale: 1.5, pose: 'wave', mood: 'happy' }, lt);
    drawDog(ctx, 640, 1320, 1.35, Math.sin(t * 2) * 0.3);
  }
});

SHOTS.push({
  start: 4.2, end: 10.5, tr: 'whip',
  draw(ctx, lt, t) {
    drawStationBg(ctx, t, false);
    const walkX = 420 - lt * 70;
    drawStick(ctx, { x: walkX, y: 1320, scale: 1.45, pose: 'walk', mood: 'neutral' }, lt);
    drawDog(ctx, 620, 1320, 1.35, -0.4);
  }
});

SHOTS.push({
  start: 10.5, end: 15.5, tr: 'cut',
  draw(ctx, lt, t) {
    drawStationBg(ctx, t, false);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
    ctx.fillRect(0, 0, 1080, 1920);
    drawDog(ctx, 540, 1320, 1.45, 0);
  }
});

SHOTS.push({
  start: 15.5, end: 18.5, tr: 'whip',
  draw(ctx, lt, t) {
    drawStationBg(ctx, t, false);
    drawDog(ctx, 540, 1320, 1.55, 0.2);
  }
});

SHOTS.push({
  start: 18.5, end: 22.5, tr: 'whip',
  draw(ctx, lt, t) {
    const isWinter = lt > 1.8;
    drawStationBg(ctx, t, isWinter);
    drawDog(ctx, 540, 1320, 1.45, 0);
    // Passing train
    const trainX = 1200 - lt * 950;
    ctx.fillStyle = '#16a34a';
    ctx.strokeStyle = '#221c22';
    ctx.lineWidth = 8;
    ctx.fillRect(trainX, 880, 900, 440);
    ctx.strokeRect(trainX, 880, 900, 440);
  }
});

SHOTS.push({
  start: 22.5, end: 26.8, tr: 'cut',
  draw(ctx, lt, t) {
    drawStationBg(ctx, t, true);
    drawDog(ctx, 540, 1320, 1.5, Math.sin(lt * 1.5) * 0.25);
  }
});
