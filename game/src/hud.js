// hud.js — the frame around the two photos: title, the big LEFT counter,
// the ferry timer bar, score, hint button, found pips and toast messages.

import { rr, circ } from './paint.js';

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const PANEL_X = [24, 652];
export const PANEL_Y = 104;
export const HINT_BTN = { x: 1128, y: 18, w: 128, h: 52 };

const INK = '#f7ead2';
const DIM = '#c9b8d9';

export function drawBackdrop(c, t) {
  const g = c.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, '#1d1233');
  g.addColorStop(0.6, '#2a1845');
  g.addColorStop(1, '#170e2a');
  c.fillStyle = g;
  c.fillRect(0, 0, VIEW_W, VIEW_H);
  // faint stars in the frame itself
  for (let i = 0; i < 46; i++) {
    const x = (i * 173 + 41) % VIEW_W;
    const y = (i * 97 + 13) % 96;
    c.save();
    c.globalAlpha = 0.25 + 0.35 * Math.abs(Math.sin(t / 900 + i));
    circ(c, x, y, 1.5, '#ffe9b8');
    c.restore();
  }
}

export function drawTopBar(c, s) {
  c.textBaseline = 'middle';
  // title block
  c.textAlign = 'left';
  c.fillStyle = INK;
  c.font = '800 34px Georgia, serif';
  c.fillText('WARUNG SENJA', 26, 34);
  c.fillStyle = '#ffb35c';
  c.font = '700 15px Verdana, sans-serif';
  c.fillText('SPOT 27 CHANGES BEFORE THE LAST FERRY', 27, 64);

  // scene chip
  rr(c, 470, 18, 196, 52, 12);
  c.fillStyle = 'rgba(255,233,184,0.10)'; c.fill();
  c.strokeStyle = 'rgba(255,233,184,0.35)'; c.lineWidth = 1.6; c.stroke();
  c.textAlign = 'center';
  c.fillStyle = DIM;
  c.font = '700 12px Verdana, sans-serif';
  c.fillText(`SCENE ${s.sceneIndex + 1} OF 3 · ${s.scene.diffs.length} CHANGES`, 568, 33);
  c.fillStyle = INK;
  c.font = '800 20px Georgia, serif';
  c.fillText(s.scene.name, 568, 55);

  // the big remaining counter — the number the whole game hangs on
  const left = s.scene.diffs.length - s.found.size;
  const pulse = 1 + 0.05 * Math.sin(s.now / 240) * (left <= 2 && s.mode === 'playing' ? 1 : 0.25);
  rr(c, 682, 10, 196, 68, 16);
  c.fillStyle = left === 0 ? '#2e7d5b' : '#e86a4a'; c.fill();
  c.strokeStyle = 'rgba(255,243,214,0.8)'; c.lineWidth = 2.5; c.stroke();
  c.save();
  c.translate(780, 44); c.scale(pulse, pulse);
  c.textAlign = 'center';
  c.fillStyle = '#fff7e6';
  c.font = '900 44px Verdana, sans-serif';
  c.fillText(left === 0 ? 'DONE!' : `${left} LEFT`, 0, 2);
  c.restore();

  // ferry timer
  const frac = Math.max(0, s.timeLeft / s.scene.seconds);
  c.textAlign = 'left';
  c.fillStyle = s.timeLeft <= 20 ? '#ff8fa3' : INK;
  c.font = '900 30px Verdana, sans-serif';
  const mm = Math.floor(Math.max(0, s.timeLeft) / 60);
  const ss = Math.floor(Math.max(0, s.timeLeft) % 60);
  c.fillText(`${mm}:${String(ss).padStart(2, '0')}`, 896, 34);
  c.fillStyle = DIM;
  c.font = '700 11px Verdana, sans-serif';
  c.fillText('TO THE LAST FERRY', 897, 58);
  rr(c, 896, 66, 214, 9, 4);
  c.fillStyle = 'rgba(255,255,255,0.14)'; c.fill();
  rr(c, 896, 66, Math.max(9, 214 * frac), 9, 4);
  c.fillStyle = s.timeLeft <= 20 ? '#ff5c7a' : '#ffb35c'; c.fill();

  // hint button
  const b = HINT_BTN;
  rr(c, b.x, b.y, b.w, b.h, 12);
  c.fillStyle = s.hints > 0 ? 'rgba(46,196,182,0.22)' : 'rgba(255,255,255,0.06)'; c.fill();
  c.strokeStyle = s.hints > 0 ? '#2ec4b6' : 'rgba(255,255,255,0.25)'; c.lineWidth = 2; c.stroke();
  c.textAlign = 'center';
  c.fillStyle = s.hints > 0 ? '#a7f3ea' : DIM;
  c.font = '900 19px Verdana, sans-serif';
  c.fillText(`HINT ×${s.hints}`, b.x + b.w / 2, b.y + 20);
  c.font = '700 11px Verdana, sans-serif';
  c.fillText('press H · −10s', b.x + b.w / 2, b.y + 40);
}

export function drawPanelFrame(c) {
  // photo-paper frame; drawn before the photos themselves
  for (let i = 0; i < 2; i++) {
    const x = PANEL_X[i];
    rr(c, x - 7, PANEL_Y - 7, 618, 574, 14);
    c.fillStyle = '#f7ead2'; c.fill();
    c.strokeStyle = 'rgba(90,50,20,0.45)'; c.lineWidth = 2; c.stroke();
  }
}

export function drawPanelChips(c, s) {
  for (let i = 0; i < 2; i++) {
    const x = PANEL_X[i];
    // time chip on the photo
    const label = i === 0 ? `${s.scene.times[0]} · BEFORE` : `${s.scene.times[1]} · 10 MIN LATER`;
    c.font = '800 15px Verdana, sans-serif';
    const w = c.measureText(label).width + 26;
    rr(c, x + 12, PANEL_Y + 12, w, 30, 15);
    c.fillStyle = 'rgba(18,10,30,0.78)'; c.fill();
    c.strokeStyle = 'rgba(255,233,184,0.55)'; c.lineWidth = 1.6; c.stroke();
    c.textAlign = 'left'; c.textBaseline = 'middle';
    c.fillStyle = '#ffe9b8';
    c.fillText(label, x + 25, PANEL_Y + 28);
  }
  if (s.blinking) {
    rr(c, PANEL_X[1] + 356, PANEL_Y + 12, 236, 30, 15);
    c.fillStyle = 'rgba(46,196,182,0.92)'; c.fill();
    c.textAlign = 'center';
    c.fillStyle = '#0b2a28';
    c.font = '900 15px Verdana, sans-serif';
    c.fillText('BLINK! RELEASE SPACE', PANEL_X[1] + 474, PANEL_Y + 28);
  }
}

export function drawBottomBar(c, s) {
  c.textBaseline = 'middle';
  c.textAlign = 'left';
  c.fillStyle = DIM;
  c.font = '700 15px Verdana, sans-serif';
  c.fillText('Click a change in either photo · hold SPACE to blink · wrong click −5s', 26, 694);
  // score + streak, right side
  c.textAlign = 'right';
  c.fillStyle = INK;
  c.font = '900 20px Verdana, sans-serif';
  c.fillText(`SCORE ${s.score}`, 1254, 686);
  c.fillStyle = s.streak >= 3 ? '#ffd76a' : DIM;
  c.font = '700 13px Verdana, sans-serif';
  c.fillText(s.streak >= 2 ? `STREAK ×${s.streak} · found ${s.totalFound}/27` : `found ${s.totalFound}/27`, 1254, 706);
  // found pips for this scene, centre
  const n = s.scene.diffs.length;
  const x0 = 920 - (n - 1) * 13;
  for (let i = 0; i < n; i++) {
    circ(c, x0 + i * 26, 694, 8, i < s.found.size ? '#7fe3c3' : 'rgba(255,255,255,0.16)');
    if (i < s.found.size) {
      c.strokeStyle = '#123b32'; c.lineWidth = 2.4; c.lineCap = 'round';
      c.beginPath();
      c.moveTo(x0 + i * 26 - 3.5, 694); c.lineTo(x0 + i * 26 - 1, 697); c.lineTo(x0 + i * 26 + 4, 690.5);
      c.stroke();
    }
  }
}

export function drawToast(c, s) {
  if (!s.toast || s.now > s.toast.until) return;
  const age = s.toast.fixed ? 0.5 : 1 - (s.toast.until - s.now) / 2600;
  const alpha = age < 0.12 ? age / 0.12 : age > 0.8 ? (1 - age) / 0.2 : 1;
  c.save();
  c.globalAlpha = Math.max(0, Math.min(1, alpha));
  c.font = '800 21px Georgia, serif';
  const w = c.measureText(s.toast.text).width + 44;
  const x = 640 - w / 2, y = 612;
  rr(c, x, y, w, 42, 21);
  c.fillStyle = s.toast.kind === 'bad' ? 'rgba(120,26,40,0.94)' : 'rgba(18,58,48,0.94)';
  c.fill();
  c.strokeStyle = s.toast.kind === 'bad' ? '#ff8fa3' : '#7fe3c3';
  c.lineWidth = 2; c.stroke();
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = '#fff7e6';
  c.fillText(s.toast.text, 640, y + 22);
  c.restore();
}

export function drawCard(c, title, lines, button) {
  c.fillStyle = 'rgba(12,7,26,0.62)';
  c.fillRect(0, 0, VIEW_W, VIEW_H);
  const w = 640, h = 300 + lines.length * 30;
  const x = 640 - w / 2, y = 360 - h / 2;
  rr(c, x, y, w, h, 22);
  c.fillStyle = '#241540'; c.fill();
  c.strokeStyle = '#ffb35c'; c.lineWidth = 3; c.stroke();
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = '#ffe9b8';
  c.font = '800 42px Georgia, serif';
  c.fillText(title, 640, y + 58);
  c.fillStyle = INK;
  c.font = '600 20px Verdana, sans-serif';
  lines.forEach((ln, i) => c.fillText(ln, 640, y + 116 + i * 30));
  const bw = 300, bx = 640 - bw / 2, by = y + h - 82;
  rr(c, bx, by, bw, 56, 16);
  c.fillStyle = '#e86a4a'; c.fill();
  c.strokeStyle = 'rgba(255,243,214,0.85)'; c.lineWidth = 2.5; c.stroke();
  c.fillStyle = '#fff7e6';
  c.font = '900 22px Verdana, sans-serif';
  c.fillText(button, 640, by + 29);
  return { x: bx, y: by, w: bw, h: 56 };
}
