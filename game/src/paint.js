// paint.js — small canvas brushes shared by every scene.
// All scenes are drawn from code (no images), so the "before" and "after"
// pictures can differ by exactly the listed changes and nothing else.

export function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
}

export function circ(c, x, y, r, fill) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}

export function ell(c, x, y, rx, ry, fill) {
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}

export function tri(c, x1, y1, x2, y2, x3, y3, fill) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3); c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
}

export function poly(c, pts, fill) {
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
}

export function line(c, x1, y1, x2, y2, stroke, w = 2) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = 'round'; c.stroke();
}

export function skyGrad(c, w, h, stops) {
  const g = c.createLinearGradient(0, 0, 0, h);
  for (const [at, col] of stops) g.addColorStop(at, col);
  c.fillStyle = g; c.fillRect(0, 0, w, h);
}

export function glow(c, x, y, r, color, alpha = 0.55) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  c.save(); c.globalAlpha = alpha; c.fillStyle = g;
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); c.restore();
}

export function stars(c, w, h, seed, n = 90, alpha = 0.9) {
  const rnd = mulberry(seed);
  for (let i = 0; i < n; i++) {
    const x = rnd() * w, y = rnd() * h, r = 0.7 + rnd() * 1.6;
    c.save(); c.globalAlpha = alpha * (0.35 + rnd() * 0.65);
    circ(c, x, y, r, '#fff6d8'); c.restore();
  }
}

export function moon(c, x, y, r, crescent = false) {
  glow(c, x, y, r * 2.6, '#ffeeb8', 0.35);
  circ(c, x, y, r, '#f7e8b8');
  circ(c, x - r * 0.35, y - r * 0.2, r * 0.16, '#e8d49a');
  circ(c, x + r * 0.3, y + r * 0.35, r * 0.12, '#e8d49a');
  if (crescent) {
    // shadow disc in sky colour is painted by the caller via a clip trick:
    c.save();
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.clip();
    circ(c, x + r * 0.55, y - r * 0.25, r * 0.92, 'rgba(16,20,52,0.96)');
    c.restore();
  }
}

// A sagging string of bulbs between two points. skip = index left dark/absent.
export function bulbString(c, x1, y1, x2, y2, sag, n, colors, skip = -1) {
  c.beginPath();
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    const x = x1 + (x2 - x1) * t;
    const y = y1 + (y2 - y1) * t + sag * 4 * t * (1 - t);
    i === 0 ? c.moveTo(x, y) : c.lineTo(x, y);
  }
  c.strokeStyle = 'rgba(20,12,24,0.85)'; c.lineWidth = 2; c.stroke();
  for (let i = 0; i < n; i++) {
    if (i === skip) continue;
    const t = n === 1 ? 0.5 : i / (n - 1);
    const x = x1 + (x2 - x1) * t;
    const y = y1 + (y2 - y1) * t + sag * 4 * t * (1 - t);
    const col = colors[i % colors.length];
    glow(c, x, y + 7, 17, col, 0.5);
    line(c, x, y, x, y + 5, '#1c1220', 2);
    circ(c, x, y + 9, 5, col);
    circ(c, x - 1.5, y + 7, 1.6, 'rgba(255,255,255,0.85)');
  }
}

export function lantern(c, x, y, r, color) {
  glow(c, x, y, r * 3.1, color, 0.5);
  line(c, x, y - r - 14, x, y - r, '#1c1220', 2);
  ell(c, x, y, r * 0.82, r, color);
  c.save();
  c.strokeStyle = 'rgba(60,16,16,0.45)'; c.lineWidth = 1.6;
  for (const f of [-0.5, 0, 0.5]) {
    c.beginPath(); c.ellipse(x, y, Math.abs(f) * r * 1.5 + 2, r, 0, 0, Math.PI * 2); c.stroke();
  }
  c.restore();
  rr(c, x - r * 0.42, y - r - 4, r * 0.84, 6, 2); c.fillStyle = '#8a5a2b'; c.fill();
  rr(c, x - r * 0.42, y + r - 2, r * 0.84, 6, 2); c.fillStyle = '#8a5a2b'; c.fill();
  line(c, x, y + r + 4, x, y + r + 16, '#d9a441', 2.5);
  circ(c, x, y + r + 18, 3, '#d9a441');
}

// Simple storybook person: head, torso, legs. s = overall height scale (~1 = 92px).
export function person(c, x, y, s, shirt, opts = {}) {
  const skin = opts.skin || '#c98a5e';
  const pants = opts.pants || '#2e2a44';
  const h = 92 * s;
  // legs
  if (!opts.seated) {
    line(c, x - 7 * s, y - h * 0.42, x - 9 * s, y, pants, 9 * s);
    line(c, x + 7 * s, y - h * 0.42, x + 10 * s, y, pants, 9 * s);
  }
  // torso
  rr(c, x - 15 * s, y - h * 0.82, 30 * s, h * 0.46, 10 * s);
  c.fillStyle = shirt; c.fill();
  // arms
  const armY = opts.armUp ? y - h * 0.95 : y - h * 0.45;
  line(c, x - 14 * s, y - h * 0.76, x - 24 * s, armY, shirt, 8 * s);
  line(c, x + 14 * s, y - h * 0.76, x + 24 * s, opts.armUp ? y - h * 0.45 : armY, shirt, 8 * s);
  circ(c, x - 24 * s, armY, 4.5 * s, skin);
  // head + hair
  circ(c, x, y - h * 0.93, 13 * s, skin);
  c.beginPath(); c.arc(x, y - h * 0.96, 13 * s, Math.PI * 1.02, Math.PI * 1.98);
  c.fillStyle = opts.hair || '#241a20'; c.fill();
  if (opts.hat) {
    ell(c, x, y - h * 1.0, 19 * s, 5 * s, opts.hat);
    rr(c, x - 11 * s, y - h * 1.13, 22 * s, 13 * s, 5 * s);
    c.fillStyle = opts.hat; c.fill();
  }
}

export function stool(c, x, y, color = '#b5522f') {
  rr(c, x - 17, y - 34, 34, 8, 3); c.fillStyle = color; c.fill();
  line(c, x - 12, y - 26, x - 14, y, '#6e3a22', 5);
  line(c, x + 12, y - 26, x + 14, y, '#6e3a22', 5);
}

export function crate(c, x, y, w, h, tone = '#9a6a38') {
  rr(c, x, y, w, h, 3); c.fillStyle = tone; c.fill();
  c.strokeStyle = 'rgba(70,42,18,0.8)'; c.lineWidth = 2.5;
  c.strokeRect(x + 3, y + 3, w - 6, h - 6);
  line(c, x + 3, y + 3, x + w - 3, y + h - 3, 'rgba(70,42,18,0.55)', 2.5);
  line(c, x + w - 3, y + 3, x + 3, y + h - 3, 'rgba(70,42,18,0.55)', 2.5);
}

export function bottle(c, x, y, h, color) {
  rr(c, x - 5, y - h, 10, h, 3); c.fillStyle = color; c.fill();
  rr(c, x - 2.5, y - h - 8, 5, 9, 2); c.fillStyle = color; c.fill();
  rr(c, x - 5, y - h * 0.55, 10, h * 0.3, 1); c.fillStyle = 'rgba(255,246,220,0.9)'; c.fill();
}

export function cat(c, x, y, s = 1, fur = '#3a3040') {
  // sitting cat, y = ground line
  ell(c, x, y - 16 * s, 15 * s, 17 * s, fur);
  circ(c, x, y - 40 * s, 11 * s, fur);
  tri(c, x - 10 * s, y - 47 * s, x - 4 * s, y - 47 * s, x - 9 * s, y - 58 * s, fur);
  tri(c, x + 4 * s, y - 47 * s, x + 10 * s, y - 47 * s, x + 9 * s, y - 58 * s, fur);
  // tail curling round
  c.beginPath();
  c.moveTo(x + 13 * s, y - 4 * s);
  c.quadraticCurveTo(x + 30 * s, y - 2 * s, x + 26 * s, y - 20 * s);
  c.strokeStyle = fur; c.lineWidth = 6 * s; c.lineCap = 'round'; c.stroke();
  circ(c, x - 4 * s, y - 41 * s, 1.8 * s, '#ffd76a');
  circ(c, x + 4 * s, y - 41 * s, 1.8 * s, '#ffd76a');
}

export function signBoard(c, x, y, w, h, text, bg, fg, fontPx = 30) {
  rr(c, x, y, w, h, 10); c.fillStyle = bg; c.fill();
  c.strokeStyle = 'rgba(255,214,140,0.75)'; c.lineWidth = 2.5;
  rr(c, x + 5, y + 5, w - 10, h - 10, 7); c.stroke();
  c.fillStyle = fg;
  c.font = `800 ${fontPx}px Georgia, 'Times New Roman', serif`;
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(text, x + w / 2, y + h / 2 + 1);
}

export function awning(c, x, y, w, h, colors) {
  const n = 9, sw = w / n;
  for (let i = 0; i < n; i++) {
    poly(c, [
      [x + i * sw, y], [x + (i + 1) * sw, y],
      [x + (i + 1) * sw + 14, y + h], [x + i * sw + 14, y + h],
    ], colors[i % colors.length]);
  }
  // scalloped front edge
  for (let i = 0; i < n; i++) {
    const cx = x + i * sw + 14 + sw / 2;
    c.beginPath(); c.arc(cx, y + h, sw / 2, 0, Math.PI);
    c.fillStyle = colors[i % colors.length]; c.fill();
  }
}

export function tree(c, x, y, s, leaf = '#1f4d3a', leaf2 = '#2c6b4a') {
  line(c, x, y, x - 6 * s, y - 90 * s, '#3a2630', 13 * s);
  line(c, x - 4 * s, y - 60 * s, x - 42 * s, y - 110 * s, '#3a2630', 7 * s);
  line(c, x - 5 * s, y - 74 * s, x + 34 * s, y - 122 * s, '#3a2630', 7 * s);
  const blobs = [[0, -140, 52], [-44, -112, 38], [42, -118, 40], [-16, -168, 40], [24, -160, 36]];
  blobs.forEach(([dx, dy, r], i) => circ(c, x + dx * s, y + dy * s, r * s, i % 2 ? leaf2 : leaf));
}

export function building(c, x, y, w, h, tone, seed, litRatio = 0.55, darkWindow = null) {
  c.fillStyle = tone; c.fillRect(x, y, w, h);
  const rnd = mulberry(seed);
  const cols = Math.max(2, Math.floor(w / 26));
  const rows = Math.max(3, Math.floor(h / 34));
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      const wx = x + 10 + i * ((w - 16) / cols);
      const wy = y + 14 + j * ((h - 22) / rows);
      const lit = rnd() < litRatio;
      const isDark = darkWindow && Math.abs(wx + 7 - darkWindow[0]) < 14 && Math.abs(wy + 9 - darkWindow[1]) < 16;
      c.fillStyle = lit && !isDark ? 'rgba(255,205,110,0.95)' : 'rgba(24,20,44,0.9)';
      c.fillRect(wx, wy, 13, 17);
    }
  }
}

export function bunting(c, x1, y1, x2, y2, sag, n, colors, changedIndex = -1, changedColor = '#ffffff') {
  c.beginPath();
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    const x = x1 + (x2 - x1) * t;
    const y = y1 + (y2 - y1) * t + sag * 4 * t * (1 - t);
    i === 0 ? c.moveTo(x, y) : c.lineTo(x, y);
  }
  c.strokeStyle = 'rgba(16,12,30,0.9)'; c.lineWidth = 2; c.stroke();
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const x = x1 + (x2 - x1) * t;
    const y = y1 + (y2 - y1) * t + sag * 4 * t * (1 - t);
    const col = i === changedIndex ? changedColor : colors[i % colors.length];
    tri(c, x - 11, y, x + 11, y, x, y + 26, col);
  }
}

export function gull(c, x, y, s, stroke = 'rgba(240,244,255,0.9)') {
  c.beginPath();
  c.moveTo(x - 14 * s, y);
  c.quadraticCurveTo(x - 6 * s, y - 8 * s, x, y);
  c.quadraticCurveTo(x + 6 * s, y - 8 * s, x + 14 * s, y);
  c.strokeStyle = stroke; c.lineWidth = 2.4 * s; c.lineCap = 'round'; c.stroke();
}
