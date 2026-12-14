// Hand-drawn canvas fish: each species keeps its own silhouette, pattern and colours.
export function drawFish(ctx, s, x, y, len, dir = 1, t = 0, alpha = 1) {
  const h = len * (s.pattern === 'long' ? 0.2 : s.pattern === 'crown' ? 0.26 : 0.27);
  const wag = Math.sin(t * 7 + x * 0.02) * len * 0.05;
  ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1); ctx.globalAlpha = alpha;
  // tail
  ctx.fillStyle = s.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.42, 0); ctx.lineTo(-len * 0.62, -h * 0.75 + wag);
  ctx.lineTo(-len * 0.56, 0); ctx.lineTo(-len * 0.62, h * 0.75 + wag);
  ctx.closePath(); ctx.fill();
  // body
  const grad = ctx.createLinearGradient(0, -h, 0, h);
  grad.addColorStop(0, s.body); grad.addColorStop(1, s.fin);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-len * 0.45, 0);
  ctx.quadraticCurveTo(-len * 0.1, -h, len * 0.3, -h * 0.55);
  ctx.quadraticCurveTo(len * 0.52, -h * 0.15, len * 0.52, 0);
  ctx.quadraticCurveTo(len * 0.52, h * 0.2, len * 0.28, h * 0.6);
  ctx.quadraticCurveTo(-len * 0.1, h, -len * 0.45, 0);
  ctx.fill();
  ctx.save(); ctx.clip();
  // patterns
  if (s.pattern === 'stripes') {
    ctx.fillStyle = 'rgba(70,45,20,0.55)';
    for (let i = 0; i < 5; i++) ctx.fillRect(-len * 0.3 + i * len * 0.16, -h, len * 0.07, h * 2);
  } else if (s.pattern === 'spots') {
    ctx.fillStyle = 'rgba(60,25,20,0.6)';
    for (let i = 0; i < 14; i++) { ctx.beginPath(); ctx.arc(-len * 0.35 + (i % 7) * len * 0.13, -h * 0.5 + Math.floor(i / 7) * h * 0.8, len * 0.022, 0, 7); ctx.fill(); }
  } else if (s.pattern === 'aurora') {
    const bands = ['rgba(127,224,195,0.75)', 'rgba(255,140,200,0.55)', 'rgba(140,190,255,0.7)'];
    bands.forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(0, -h * 0.45 + i * h * 0.45, len * 0.5, h * 0.2, -0.12, 0, 7); ctx.fill(); });
  } else if (s.pattern === 'glass') {
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath(); ctx.ellipse(len * 0.05, -h * 0.25, len * 0.34, h * 0.3, 0, 0, 7); ctx.fill();
  } else if (s.pattern === 'crown') {
    ctx.fillStyle = 'rgba(255,210,110,0.9)';
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(-len * 0.25 + i * len * 0.17, -h * 0.55, len * 0.026, 0, 7); ctx.fill(); }
    ctx.strokeStyle = 'rgba(40,30,60,0.7)'; ctx.lineWidth = Math.max(2, len * 0.02);
    ctx.beginPath(); ctx.moveTo(len * 0.45, h * 0.25); ctx.quadraticCurveTo(len * 0.6, h * 0.7, len * 0.5, h); ctx.stroke();
  } else if (s.pattern === 'long') {
    ctx.fillStyle = 'rgba(240,245,220,0.65)';
    for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.ellipse(-len * 0.38 + i * len * 0.11, (i % 2 ? -1 : 1) * h * 0.3, len * 0.026, h * 0.16, 0, 0, 7); ctx.fill(); }
  }
  ctx.restore();
  // dorsal fin, over the patterned body
  ctx.fillStyle = s.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.15, -h * 0.72); ctx.quadraticCurveTo(len * 0.05, -h * 1.35, len * 0.22, -h * 0.6);
  ctx.quadraticCurveTo(0, -h * 0.45, -len * 0.15, -h * 0.72); ctx.fill();
  // eye and gill
  ctx.fillStyle = '#10202e'; ctx.beginPath(); ctx.arc(len * 0.36, -h * 0.18, Math.max(2, len * 0.026), 0, 7); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(len * 0.375, -h * 0.24, Math.max(1, len * 0.014), 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(16,32,46,0.45)'; ctx.lineWidth = Math.max(1.5, len * 0.014);
  ctx.beginPath(); ctx.arc(len * 0.24, 0, h * 0.62, -1.1, 1.1); ctx.stroke();
  ctx.restore();
}
