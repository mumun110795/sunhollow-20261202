// Pressure labels, the pattern the winning dossiers share: a named threat,
// what it intends, and the counter that stops it — every word computed from
// live state, drawn as a dark plaque with a gold head and a leader line to
// the thing it names.

export function measurePlaque(ctx, head, line) {
  ctx.font = '700 13px Georgia, serif';
  const w1 = ctx.measureText(head).width;
  ctx.font = '12.5px Georgia, serif';
  const w2 = ctx.measureText(line).width;
  return { w: Math.max(w1, w2) + 22, h: 40 };
}

export function drawPlaque(ctx, x, y, head, line, anchor) {
  const { w, h } = measurePlaque(ctx, head, line);
  if (anchor) {
    ctx.strokeStyle = 'rgba(40, 28, 14, 0.55)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(anchor.x, anchor.y);
    ctx.lineTo(x + w / 2, y + h);
    ctx.stroke();
    ctx.fillStyle = '#3a2a18';
    ctx.beginPath(); ctx.arc(anchor.x, anchor.y, 2.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.save();
  ctx.shadowColor = 'rgba(30, 20, 8, 0.4)';
  ctx.shadowBlur = 7;
  ctx.shadowOffsetY = 2;
  ctx.fillStyle = 'rgba(43, 32, 18, 0.92)';
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(242, 179, 61, 0.65)';
  ctx.lineWidth = 1.2;
  roundRect(ctx, x, y, w, h, 8);
  ctx.stroke();
  ctx.fillStyle = '#f2b33d';
  ctx.font = '700 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(head, x + 11, y + 17);
  ctx.fillStyle = '#fdf6e0';
  ctx.font = '12.5px Georgia, serif';
  ctx.fillText(line, x + 11, y + 33);
  return { w, h };
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r);
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h);
  ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}

/** The computed banner under the top bar: the whole farm in one true line. */
export function drawBanner(ctx, text) {
  ctx.font = '700 14.5px Georgia, serif';
  const w = ctx.measureText(text).width + 36;
  const x = (1280 - w) / 2;
  ctx.save();
  ctx.shadowColor = 'rgba(30, 20, 8, 0.35)';
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 2;
  ctx.fillStyle = 'rgba(43, 32, 18, 0.9)';
  roundRect(ctx, x, 64, w, 30, 9);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#ffe9a8';
  ctx.textAlign = 'center';
  ctx.fillText(text, 640, 84);
  ctx.textAlign = 'left';
}
