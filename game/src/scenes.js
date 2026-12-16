// scenes.js — the three hand-drawn-from-code pictures and their differences.
// Each scene draws the same place twice: variant 0 is the first photo,
// variant 1 is the photo taken ten minutes later. Every difference is one
// named change in the drawing code, listed in `diffs` with its click circle
// and the little story line shown when a player finds it.

import {
  mulberry, rr, circ, ell, tri, poly, line, skyGrad, glow, stars, moon,
  bulbString, lantern, person, stool, crate, bottle, cat, signBoard,
  awning, tree, building, bunting, gull,
} from './paint.js';

export const PANEL_W = 604;
export const PANEL_H = 560;
const BULBS = ['#ffd76a', '#ff8fa3', '#7fe3c3', '#ffb35c'];

// ---------------------------------------------------------------- warung
function drawWarung(c, v) {
  const after = v === 1;
  skyGrad(c, PANEL_W, PANEL_H, [[0, '#2b1b4d'], [0.42, '#7a2e5e'], [0.68, '#e86a4a'], [0.72, '#f2a65a'], [1, '#33202e']]);
  // low sun + birds + power lines
  glow(c, 424, 332, 120, '#ffb35c', 0.55);
  circ(c, 424, 332, 40, '#ffd9a0');
  gull(c, 120, 84, 0.8, 'rgba(40,20,50,0.8)');
  gull(c, 176, 62, 0.6, 'rgba(40,20,50,0.8)');
  gull(c, 500, 66, 0.7, 'rgba(40,20,50,0.8)');
  line(c, 0, 44, 604, 20, 'rgba(24,14,36,0.65)', 2);
  line(c, 0, 66, 604, 44, 'rgba(24,14,36,0.5)', 2);

  // skyline: houses, a dome and minaret, apartment blocks
  building(c, -6, 238, 86, 150, '#46264e', 11, 0.5);
  c.fillStyle = '#3c2150'; c.fillRect(96, 292, 118, 96);
  c.beginPath(); c.arc(155, 292, 42, Math.PI, 0); c.fillStyle = '#2e6b5e'; c.fill();
  line(c, 155, 250, 155, 228, '#2e6b5e', 4); circ(c, 155, 224, 5, '#ffd76a');
  c.fillStyle = '#3c2150'; c.fillRect(222, 206, 15, 182);
  tri(c, 218, 208, 241, 208, 229, 178, '#2e6b5e');
  circ(c, 229, 236, 4, '#ffd76a');
  building(c, 438, 196, 76, 192, '#4a2b52', 23, 0.55);
  building(c, 514, 225, 96, 163, '#3e2350', 37, 0.55);
  // the upstairs window that goes dark
  c.fillStyle = after ? 'rgba(24,20,44,0.95)' : 'rgba(255,205,110,0.98)';
  c.fillRect(524, 239, 13, 17);
  if (!after) glow(c, 530, 247, 26, '#ffcd6e', 0.35);

  // ground
  c.fillStyle = '#33202e'; c.fillRect(0, 386, PANEL_W, PANEL_H - 386);
  c.strokeStyle = 'rgba(255,190,140,0.13)'; c.lineWidth = 2;
  for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(0, 404 + i * 24); c.lineTo(604, 396 + i * 26); c.stroke(); }
  ell(c, 220, 470, 230, 66, 'rgba(255,170,90,0.13)');
  ell(c, 150, 536, 110, 13, 'rgba(255,150,110,0.20)'); // puddle catching the sign
  ell(c, 470, 542, 90, 10, 'rgba(127,227,195,0.14)');

  tree(c, 600, 486, 1.12);

  // warung stall: back wall, counter, posts, awning, sign
  c.fillStyle = '#5e3428'; c.fillRect(66, 262, 300, 176);
  c.strokeStyle = 'rgba(30,16,12,0.35)'; c.lineWidth = 2;
  for (let x = 86; x < 366; x += 24) { c.beginPath(); c.moveTo(x, 262); c.lineTo(x, 438); c.stroke(); }
  glow(c, 216, 330, 190, '#ffb35c', 0.28);
  // shelf with jars inside
  c.fillStyle = '#7d4630'; c.fillRect(84, 318, 120, 7);
  const jarCols = ['#e86a4a', '#ffd76a', '#7fe3c3', '#ff8fa3', '#f2a65a'];
  jarCols.forEach((col, i) => { rr(c, 92 + i * 23, 292, 17, 26, 4); c.fillStyle = col; c.fill(); });
  // cook behind the counter
  person(c, 168, 396, 0.95, '#2e7d74', { seated: true, skin: '#b97a4e' });
  // steaming pots
  for (const px of [112, 238]) {
    ell(c, px, 362, 26, 9, '#3c3c4c');
    poly(c, [[px - 26, 362], [px + 26, 362], [px + 20, 384], [px - 20, 384]], '#565668');
    c.strokeStyle = 'rgba(255,244,220,0.75)'; c.lineWidth = 3; c.lineCap = 'round';
    for (const dx of [-9, 7]) {
      c.beginPath(); c.moveTo(px + dx, 350);
      c.quadraticCurveTo(px + dx - 7, 336, px + dx + 2, 324);
      c.quadraticCurveTo(px + dx + 9, 314, px + dx, 304); c.stroke();
    }
  }
  // hanging bananas + chillies under the awning
  for (let i = 0; i < 5; i++) ell(c, 292 + (i % 3) * 9 - 8, 282 + Math.floor(i / 3) * 13, 5, 11, '#ffd76a');
  for (let i = 0; i < 6; i++) ell(c, 330, 272 + i * 11, 4, 7, '#e23b3b');
  // bottles on the counter
  bottle(c, 306, 366, 30, '#7a4a21'); bottle(c, 326, 366, 34, '#a83232');
  bottle(c, 346, 366, 28, '#2e7d74'); bottle(c, 288, 366, 26, '#d9a441');
  // counter front
  c.fillStyle = '#7d4630'; c.fillRect(56, 376, 320, 74);
  c.fillStyle = '#a06a3c'; c.fillRect(50, 364, 332, 14);
  c.strokeStyle = 'rgba(40,20,12,0.4)';
  for (let x = 84; x < 376; x += 36) { c.beginPath(); c.moveTo(x, 380); c.lineTo(x, 448); c.stroke(); }
  signBoard(c, 150, 396, 132, 36, 'BUKA 24 JAM', '#274b43', '#ffe9b8', 19);
  // posts + awning + sign
  c.fillStyle = '#4a2c1e'; c.fillRect(60, 236, 10, 216); c.fillRect(360, 236, 10, 216);
  awning(c, 36, 214, 360, 44, ['#2e7d74', '#f4e3c2']);
  c.fillStyle = '#4a2c1e'; c.fillRect(120, 198, 8, 22); c.fillRect(304, 198, 8, 22);
  glow(c, 216, 174, 150, '#ffb35c', 0.30);
  signBoard(c, 92, 144, 252, 58, 'WARUNG SENJA', '#1f4d43', '#ffe9b8', 31);
  // corner lantern: red, then teal
  line(c, 370, 232, 404, 240, '#2a1a20', 4);
  lantern(c, 404, 266, 19, after ? '#2ec4b6' : '#e23b3b');
  // string lights to the tree; one bulb dies
  bulbString(c, 344, 156, 588, 298, 46, 11, BULBS, after ? 6 : -1);
  bulbString(c, 92, 156, -6, 214, 30, 6, BULBS);

  // chalk menu board; the price creeps up
  poly(c, [[418, 338], [478, 338], [486, 452], [410, 452]], '#4a2c1e');
  poly(c, [[426, 348], [470, 348], [477, 442], [419, 442]], '#22352e');
  c.fillStyle = '#f4e9cf'; c.textAlign = 'center';
  c.font = '700 17px Georgia, serif'; c.fillText('MENU', 448, 368);
  c.font = '600 15px Georgia, serif';
  c.fillText('NASI', 448, 392);
  c.fillStyle = after ? '#ffd76a' : '#f4e9cf';
  c.fillText(after ? 'AYAM 18K' : 'AYAM 15K', 448, 414);
  c.fillStyle = '#f4e9cf'; c.fillText('TEH 5K', 448, 436);

  // gas cylinder + stacked stools beside the counter
  rr(c, 384, 404, 26, 48, 9); c.fillStyle = '#2e7d74'; c.fill();
  rr(c, 392, 394, 10, 12, 3); c.fillStyle = '#9aa3ad'; c.fill();
  stool(c, 30, 470, '#2e7d74'); stool(c, 30, 442, '#b5522f');

  // foreground table with two customers; one shirt changes colour
  stool(c, 196, 512); stool(c, 316, 512, '#2e7d74');
  person(c, 196, 500, 1.02, after ? '#8b5cf6' : '#f2b33d', { seated: true, hair: '#1c1216' });
  person(c, 316, 500, 1.02, '#3f9d63', { seated: true, hat: '#274b43' });
  ell(c, 256, 456, 62, 15, '#a06a3c');
  ell(c, 256, 452, 62, 15, '#bd8348');
  line(c, 256, 464, 256, 516, '#6e3a22', 8);
  ell(c, 232, 450, 15, 5, '#f4e9cf'); ell(c, 282, 448, 15, 5, '#f4e9cf');
  circ(c, 232, 448, 8, '#e8dcc0'); circ(c, 282, 446, 8, '#e8dcc0');
  bottle(c, 256, 452, 24, '#a83232');

  // cat on a crate — until it slips away
  crate(c, 50, 482, 74, 56);
  if (!after) cat(c, 88, 484, 0.95);
  else ell(c, 88, 480, 20, 4, 'rgba(0,0,0,0.25)');

  // motorbike; a helmet appears on the seat
  circ(c, 502, 518, 25, '#1c1626'); circ(c, 502, 518, 11, '#8b93a1');
  circ(c, 580, 518, 25, '#1c1626'); circ(c, 580, 518, 11, '#8b93a1');
  poly(c, [[502, 518], [528, 470], [566, 470], [580, 518], [556, 518], [540, 492], [520, 518]], '#2e7d74');
  poly(c, [[496, 478], [548, 478], [542, 464], [506, 464]], '#241a20');
  line(c, 562, 472, 574, 446, '#241a20', 6);
  line(c, 574, 446, 560, 440, '#241a20', 5);
  glow(c, 578, 462, 26, '#ffd76a', 0.5); circ(c, 578, 462, 7, '#ffe9b8');
  if (after) {
    c.beginPath(); c.arc(522, 464, 17, Math.PI, 0); c.fillStyle = '#e86a4a'; c.fill();
    rr(c, 505, 462, 34, 6, 3); c.fillStyle = '#c24e32'; c.fill();
    poly(c, [[528, 452], [540, 458], [528, 462]], 'rgba(30,30,50,0.85)');
  }
  // potted plants framing the foreground
  for (const px of [16, 588]) {
    poly(c, [[px - 16, 560], [px + 16, 560], [px + 11, 526], [px - 11, 526]], '#8a4a2e');
    for (let i = -2; i <= 2; i++) {
      c.beginPath(); c.moveTo(px, 528);
      c.quadraticCurveTo(px + i * 13, 500, px + i * 19, 478 + Math.abs(i) * 9);
      c.strokeStyle = '#2c6b4a'; c.lineWidth = 5; c.lineCap = 'round'; c.stroke();
    }
  }
}

// ---------------------------------------------------------------- pasar malam
function ferrisWheel(c, after) {
  const cx = 428, cy = 232, R = 148;
  line(c, cx, cy, 338, 456, '#4a3a6e', 11);
  line(c, cx, cy, 518, 456, '#4a3a6e', 11);
  line(c, 372, 372, 484, 372, '#4a3a6e', 7);
  const cabinCols = ['#ff8fa3', '#ffd76a', '#2ec4b6', '#f2a65a', '#8b5cf6', '#7fe3c3'];
  // spokes + rims
  for (let i = 0; i < 12; i++) {
    const a = (-90 + i * 30) * Math.PI / 180;
    line(c, cx, cy, cx + Math.cos(a) * R, cy + Math.sin(a) * R, 'rgba(190,170,230,0.75)', 3.5);
  }
  for (const r of [R, R - 44]) {
    c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2);
    c.strokeStyle = '#c9b8ec'; c.lineWidth = 4; c.stroke();
  }
  // rim bulbs
  for (let i = 0; i < 36; i++) {
    const a = i / 36 * Math.PI * 2;
    circ(c, cx + Math.cos(a) * R, cy + Math.sin(a) * R, 3.4, BULBS[i % 4]);
  }
  // cabins
  for (let i = 0; i < 12; i++) {
    const a = (-90 + i * 30) * Math.PI / 180;
    const x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R;
    const col = after && i === 2 ? '#e23b8f' : cabinCols[i % cabinCols.length];
    line(c, x, y, x, y + 12, '#c9b8ec', 3);
    c.beginPath(); c.arc(x, y + 14, 19, Math.PI, 0); c.fillStyle = col; c.fill();
    rr(c, x - 17, y + 14, 34, 26, 5); c.fillStyle = col; c.fill();
    rr(c, x - 11, y + 19, 22, 14, 3); c.fillStyle = 'rgba(255,240,200,0.92)'; c.fill();
  }
  // hub light changes colour
  glow(c, cx, cy, 52, after ? '#2ec4b6' : '#ff8fa3', 0.55);
  circ(c, cx, cy, 19, after ? '#2ec4b6' : '#ff8fa3');
  circ(c, cx, cy, 9, '#fff3d6');
}

function drawPasar(c, v) {
  const after = v === 1;
  skyGrad(c, PANEL_W, PANEL_H, [[0, '#0d1233'], [0.55, '#2c1e5a'], [0.82, '#4a2b63'], [1, '#1d1836']]);
  stars(c, PANEL_W, 330, 71, 110);
  moon(c, 72, 196, 30, after);
  // distant tents
  poly(c, [[-10, 452], [60, 392], [130, 452]], '#241a44');
  poly(c, [[470, 452], [545, 398], [614, 452]], '#241a44');
  ferrisWheel(c, after);
  // neon arch sign
  c.fillStyle = '#241a44'; c.fillRect(178, 84, 9, 74); c.fillRect(414, 84, 9, 74);
  glow(c, 300, 60, 170, '#ff5c8a', 0.32);
  signBoard(c, 166, 34, 268, 52, 'PASAR MALAM', '#2a1440', '#ffb3c8', 31);
  // bunting; one flag turns violet
  bunting(c, -4, 98, 608, 72, 34, 13, ['#ff8fa3', '#ffd76a', '#2ec4b6', '#f4e3c2'], after ? 5 : -1, '#8b5cf6');

  // ground
  c.fillStyle = '#1d1836'; c.fillRect(0, 452, PANEL_W, PANEL_H - 452);
  ell(c, 300, 512, 290, 52, 'rgba(255,150,180,0.10)');
  ell(c, 120, 540, 100, 11, 'rgba(255,215,106,0.13)');
  ell(c, 470, 544, 110, 11, 'rgba(46,196,182,0.13)');

  // left fruit stall under a big umbrella that changes colour
  line(c, 98, 392, 98, 470, '#3a2a20', 6);
  c.beginPath(); c.arc(98, 392, 94, Math.PI, 0);
  c.fillStyle = after ? '#3f9d63' : '#d94f4f'; c.fill();
  c.save();
  c.beginPath(); c.arc(98, 392, 94, Math.PI, 0); c.clip();
  c.fillStyle = 'rgba(255,255,255,0.20)';
  for (let i = 0; i < 4; i++) c.fillRect(20 + i * 44, 296, 20, 96);
  c.restore();
  circ(c, 98, 296, 6, '#ffd76a');
  c.fillStyle = '#5e3428'; c.fillRect(22, 440, 152, 82);
  c.fillStyle = '#8a5a34'; c.fillRect(16, 430, 164, 13);
  const fruit = ['#f28c3c', '#e23b3b', '#ffd76a', '#7ac74f'];
  for (let pile = 0; pile < 4; pile++) {
    for (let i = 0; i < 6; i++) {
      circ(c, 44 + pile * 38 + (i % 3) * 11, 426 - Math.floor(i / 3) * 10, 7, fruit[pile]);
    }
  }
  person(c, 98, 442, 0.82, '#f2b33d', { seated: true });

  // centre game stall with plush prizes and a balloon bunch
  c.fillStyle = '#4a2c4e'; c.fillRect(204, 386, 168, 138);
  awning(c, 196, 350, 184, 38, ['#e23b8f', '#f4e3c2']);
  signBoard(c, 238, 396, 100, 30, 'LEMPAR!', '#2a1440', '#ffe9b8', 18);
  c.fillStyle = '#6e3a5e'; c.fillRect(212, 440, 152, 8);
  for (let i = 0; i < 5; i++) {
    const x = 232 + i * 29, col = BULBS[i % 4];
    circ(c, x - 7, 418, 6, col); circ(c, x + 7, 418, 6, col);
    circ(c, x, 430, 11, col);
    circ(c, x - 3.5, 428, 1.8, '#241a20'); circ(c, x + 3.5, 428, 1.8, '#241a20');
  }
  c.fillStyle = '#7d4630'; c.fillRect(200, 470, 176, 54);
  c.fillStyle = '#a06a3c'; c.fillRect(194, 460, 188, 12);
  for (let i = 0; i < 4; i++) { circ(c, 232 + i * 38, 454, 9, '#f4e3c2'); circ(c, 232 + i * 38, 454, 4.5, '#e23b3b'); }
  // balloons: the top one floats off
  const balloons = [[262, 302, '#ff8fa3'], [338, 304, '#2ec4b6'], [282, 334, '#ffd76a'], [322, 336, '#8b5cf6']];
  if (!after) balloons.push([300, 276, '#e23b3b']);
  for (const [bx, by, col] of balloons) {
    c.beginPath(); c.moveTo(300, 438);
    c.quadraticCurveTo(bx + 8, (by + 438) / 2, bx, by + 24);
    c.strokeStyle = 'rgba(240,230,255,0.65)'; c.lineWidth = 1.6; c.stroke();
    ell(c, bx, by, 21, 25, col);
    ell(c, bx - 7, by - 9, 6, 9, 'rgba(255,255,255,0.45)');
    tri(c, bx - 4, by + 24, bx + 4, by + 24, bx, by + 31, col);
  }
  person(c, 300, 540, 0.9, '#2e7d74', { armUp: true });

  // ticket booth; the sign gains a wrong letter, its lamp dies
  c.fillStyle = '#3a2a5e'; c.fillRect(452, 392, 136, 132);
  poly(c, [[444, 394], [596, 394], [578, 368], [462, 368]], '#e23b8f');
  signBoard(c, 466, 402, 108, 36, after ? 'TIKAT' : 'TIKET', '#1d1836', '#ffd76a', 26);
  rr(c, 484, 452, 72, 52, 6); c.fillStyle = '#171233'; c.fill();
  circ(c, 520, 478, 14, '#c98a5e');
  c.beginPath(); c.arc(520, 474, 14, Math.PI, 0); c.fillStyle = '#241a20'; c.fill();
  rr(c, 484, 492, 72, 12, 4); c.fillStyle = '#8a5a34'; c.fill();
  line(c, 458, 392, 458, 380, '#241a20', 3);
  if (!after) { glow(c, 458, 372, 34, '#ffd76a', 0.6); circ(c, 458, 372, 9, '#ffe9b8'); }
  else circ(c, 458, 372, 9, '#4a4460');
  rr(c, 450, 358, 16, 7, 3); c.fillStyle = '#241a20'; c.fill();

  // string lights between stalls
  bulbString(c, 176, 420, 204, 404, 16, 3, BULBS);
  bulbString(c, 376, 404, 452, 392, 18, 4, BULBS);

  // foreground crowd; one visitor gains a hat
  person(c, 150, 556, 1.06, '#3a4a8c', after ? { hat: '#ffd76a' } : {});
  const crowd = [[36, 574, '#14102a'], [238, 580, '#181233'], [392, 576, '#14102a'], [566, 578, '#181233']];
  for (const [x, y, col] of crowd) {
    circ(c, x, y - 62, 21, col);
    ell(c, x, y - 8, 34, 30, col);
  }
  // a child on shoulders, waving a pinwheel
  circ(c, 392, 470, 12, '#c98a5e');
  rr(c, 380, 480, 24, 30, 8); c.fillStyle = '#e86a4a'; c.fill();
  line(c, 404, 488, 428, 462, '#e86a4a', 7);
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2 + 0.6;
    tri(c, 432, 458, 432 + Math.cos(a) * 17, 458 + Math.sin(a) * 17,
      432 + Math.cos(a + 0.9) * 12, 458 + Math.sin(a + 0.9) * 12, BULBS[i]);
  }
}

// ---------------------------------------------------------------- harbour
function drawHarbour(c, v) {
  const after = v === 1;
  skyGrad(c, PANEL_W, PANEL_H, [[0, '#081a30'], [0.5, '#12324e'], [0.6, '#1b4a63'], [1, '#0a2438']]);
  stars(c, PANEL_W, 300, 97, 120);
  moon(c, 522, 78, 28, false);
  // clouds
  c.fillStyle = 'rgba(20,44,70,0.85)';
  for (const [x, y, s] of [[150, 70, 1], [330, 48, 0.8], [452, 128, 0.7]]) {
    ell(c, x, y, 62 * s, 15 * s, 'rgba(20,44,70,0.85)');
    ell(c, x + 34 * s, y - 9 * s, 40 * s, 13 * s, 'rgba(20,44,70,0.85)');
  }
  // gulls; one flies off
  gull(c, 150, 128, 0.9); gull(c, 330, 92, 0.7); gull(c, 420, 150, 0.8);
  if (!after) gull(c, 252, 108, 1.0);

  // far shore skyline + the last ferry leaving
  const rnd = mulberry(53);
  c.fillStyle = '#0e2a42';
  let sx = 118;
  while (sx < 448) { const w = 22 + rnd() * 30, h = 26 + rnd() * 44; c.fillRect(sx, 332 - h, w, h); sx += w + 4; }
  for (let i = 0; i < 46; i++) {
    c.fillStyle = rnd() < 0.8 ? 'rgba(255,205,110,0.9)' : 'rgba(127,227,195,0.9)';
    c.fillRect(124 + rnd() * 318, 282 + rnd() * 44, 3, 4);
  }
  // ferry silhouette on the horizon
  c.fillStyle = '#0a2036';
  poly(c, [[452, 330], [566, 330], [556, 318], [462, 318]], '#0a2036');
  c.fillRect(478, 302, 58, 17);
  for (let i = 0; i < 7; i++) { c.fillStyle = 'rgba(255,220,150,0.95)'; c.fillRect(484 + i * 8, 307, 4, 5); }
  glow(c, 560, 312, 16, '#ff8fa3', 0.6); circ(c, 560, 312, 3, '#ff8fa3');

  // warehouse on the shore; its window goes dark
  c.fillStyle = '#14334c'; c.fillRect(150, 300, 104, 68);
  poly(c, [[142, 302], [262, 302], [238, 278], [166, 278]], '#0e2a42');
  c.fillStyle = after ? 'rgba(10,26,42,0.95)' : 'rgba(255,205,110,0.98)';
  c.fillRect(192, 320, 20, 24);
  if (!after) glow(c, 202, 332, 30, '#ffcd6e', 0.35);
  rr(c, 164, 326, 16, 42, 3); c.fillStyle = '#0a2036'; c.fill();
  rr(c, 226, 326, 16, 42, 3); c.fillStyle = '#0a2036'; c.fill();

  // lighthouse; its beam switches off
  if (!after) {
    const g = c.createLinearGradient(66, 158, 440, 150);
    g.addColorStop(0, 'rgba(255,230,160,0.5)');
    g.addColorStop(1, 'rgba(255,230,160,0)');
    c.fillStyle = g;
    poly(c, [[70, 150], [448, 92], [448, 196], [70, 168]], g);
  }
  for (let i = 0; i < 5; i++) {
    const y0 = 182 + i * 36, w0 = 21 - i * 1.6;
    poly(c, [[66 - w0, y0], [66 + w0, y0], [66 + w0 + 1.6, y0 + 36], [66 - w0 - 1.6, y0 + 36]],
      i % 2 ? '#e8e2d4' : '#c23b3b');
  }
  c.fillStyle = '#22303e'; c.fillRect(44, 168, 44, 8);
  rr(c, 52, 140, 28, 30, 4); c.fillStyle = '#22303e'; c.fill();
  if (!after) { glow(c, 66, 155, 44, '#ffe6a0', 0.75); circ(c, 66, 155, 10, '#fff3c8'); }
  else circ(c, 66, 155, 10, '#3a4a5a');
  tri(c, 48, 142, 84, 142, 66, 120, '#c23b3b');
  ell(c, 40, 372, 52, 16, '#0e2a42'); ell(c, 92, 378, 40, 13, '#0e2a42');

  // sea
  const sea = c.createLinearGradient(0, 332, 0, 560);
  sea.addColorStop(0, '#17425e'); sea.addColorStop(1, '#081e30');
  c.fillStyle = sea; c.fillRect(0, 332, PANEL_W, PANEL_H - 332);
  const wrnd = mulberry(131);
  for (let i = 0; i < 90; i++) {
    const x = wrnd() * 604, y = 344 + wrnd() * 204, w = 10 + wrnd() * 30;
    c.fillStyle = `rgba(150,210,235,${0.05 + wrnd() * 0.13})`;
    c.fillRect(x, y, w, 2.2);
  }
  // moon glitter column; its brightest streak vanishes
  for (let i = 0; i < 16; i++) {
    const y = 344 + i * 13, w = 14 + (i % 4) * 9;
    if (after && i === 4) continue;
    c.fillStyle = i === 4 ? 'rgba(255,240,190,0.95)' : 'rgba(255,240,190,0.4)';
    c.fillRect(516 - w / 2 + (i % 3 - 1) * 6, y, w, i === 4 ? 5 : 3);
  }

  // big fishing boat
  ell(c, 322, 478, 140, 14, 'rgba(0,0,0,0.35)');
  line(c, 300, 196, 404, 408, 'rgba(220,230,240,0.4)', 1.8);
  line(c, 404, 226, 448, 408, 'rgba(220,230,240,0.4)', 1.8);
  line(c, 300, 196, 212, 408, 'rgba(220,230,240,0.4)', 1.8);
  // net draped on the left of the mast changes colour
  tri(c, 300, 252, 236, 394, 300, 394, after ? 'rgba(242,140,60,0.30)' : 'rgba(46,196,182,0.28)');
  c.strokeStyle = after ? 'rgba(242,140,60,0.85)' : 'rgba(46,196,182,0.8)'; c.lineWidth = 1.6;
  for (let i = 1; i < 6; i++) {
    line(c, 300 - i * 10.6, 252 + i * 23.6, 300, 252 + i * 23.6, c.strokeStyle, 1.4);
    line(c, 300 - i * 10.6, 394, 300, 252 + (6 - i) * 23.6, c.strokeStyle, 1.4);
  }
  // main sail changes colour
  tri(c, 306, 212, 306, 394, 396, 394, after ? '#c2543a' : '#f0e2c4');
  c.strokeStyle = 'rgba(120,90,60,0.5)'; c.lineWidth = 2;
  for (let i = 1; i < 4; i++) line(c, 306, 212 + i * 45, 306 + i * 22, 394, 'rgba(120,90,60,0.45)', 2);
  tri(c, 410, 242, 410, 394, 450, 394, '#e4d4ae');
  // masts, flag, mast lantern
  line(c, 300, 408, 300, 192, '#4a3423', 6);
  line(c, 404, 408, 404, 222, '#4a3423', 5);
  tri(c, 404, 222, 434, 230, 404, 240, after ? '#2ec4b6' : '#ff5c8a');
  if (!after) lantern(c, 300, 180, 13, '#ffb35c');
  // cabin + hull
  rr(c, 238, 366, 84, 44, 5); c.fillStyle = '#7d4630'; c.fill();
  rr(c, 252, 376, 20, 18, 3); c.fillStyle = 'rgba(255,220,150,0.95)'; c.fill();
  rr(c, 284, 376, 20, 18, 3); c.fillStyle = 'rgba(255,220,150,0.95)'; c.fill();
  poly(c, [[196, 408], [452, 408], [428, 458], [224, 458]], '#8a3b2e');
  poly(c, [[196, 408], [452, 408], [446, 424], [202, 424]], '#2e7d74');
  c.fillStyle = '#f4e9cf'; c.font = '800 19px Georgia, serif'; c.textAlign = 'center';
  c.fillText('KM BERKAH', 324, 446);
  person(c, 366, 410, 0.78, '#f2b33d', { hat: '#274b43' });
  crate(c, 214, 382, 30, 26, '#9a6a38');
  circ(c, 440, 398, 8, '#e8e2d4'); // gull on the bow
  tri(c, 447, 396, 456, 399, 447, 402, '#f28c3c');

  // small boat; its name is repainted wrong
  ell(c, 535, 502, 76, 10, 'rgba(0,0,0,0.35)');
  tri(c, 551, 366, 551, 442, 596, 442, '#e4d4ae');
  line(c, 545, 446, 545, 358, '#4a3423', 5);
  tri(c, 545, 358, 568, 364, 545, 372, '#ffd76a');
  poly(c, [[466, 446], [602, 446], [586, 490], [484, 490]], '#2e5e74');
  poly(c, [[466, 446], [602, 446], [598, 458], [470, 458]], '#f2a65a');
  c.fillStyle = '#f4e9cf'; c.font = '800 20px Georgia, serif'; c.textAlign = 'center';
  c.fillText(after ? 'SENJO' : 'SENJA', 534, 480);
  lantern(c, 478, 432, 10, '#ff8fa3');
  person(c, 500, 448, 0.66, '#3f9d63', { seated: true });

  // buoy changes colour
  ell(c, 238, 528, 34, 7, 'rgba(150,210,235,0.25)');
  ell(c, 238, 528, 20, 5, 'rgba(150,210,235,0.3)');
  poly(c, [[222, 528], [254, 528], [246, 492], [230, 492]], after ? '#f2b33d' : '#d94f4f');
  c.fillStyle = '#f4e9cf'; c.fillRect(226, 506, 24, 8);
  glow(c, 238, 486, 22, after ? '#ffd76a' : '#ff8fa3', 0.55);
  circ(c, 238, 486, 6, '#ffe9b8');

  // pier corner with crates; one more crate is stacked
  poly(c, [[0, 506], [196, 492], [214, 560], [0, 560]], '#3a2a20');
  c.strokeStyle = 'rgba(255,210,160,0.16)'; c.lineWidth = 2;
  for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(0, 512 + i * 12); c.lineTo(202, 498 + i * 13); c.stroke(); }
  crate(c, 26, 454, 66, 50);
  crate(c, 98, 466, 56, 40, '#8a5a30');
  if (after) crate(c, 32, 406, 56, 48, '#a8743e');
  // coiled rope + lantern post on the pier
  for (let i = 0; i < 3; i++) {
    c.beginPath(); c.ellipse(172, 500 - i * 5, 20 - i * 4, 7 - i, 0, 0, Math.PI * 2);
    c.strokeStyle = '#c9a86a'; c.lineWidth = 3.5; c.stroke();
  }
  line(c, 186, 492, 186, 420, '#2a1f18', 6);
  lantern(c, 186, 408, 12, '#ffd76a');
}

export const SCENES = [
  {
    id: 'warung', name: 'Warung Senja', place: 'Jakarta, golden hour',
    times: ['18:04', '18:14'], seconds: 150, draw: drawWarung,
    diffs: [
      { id: 'lantern', x: 404, y: 266, r: 32, label: 'The corner lantern turned teal' },
      { id: 'bulb', x: 490, y: 286, r: 27, label: 'One string bulb went out' },
      { id: 'menu', x: 448, y: 410, r: 34, label: 'Nasi ayam quietly went up to 18K' },
      { id: 'cat', x: 88, y: 450, r: 34, label: 'The cat slipped away' },
      { id: 'helmet', x: 522, y: 452, r: 30, label: 'A helmet appeared on the bike' },
      { id: 'shirt', x: 196, y: 438, r: 32, label: 'Her shirt changed colour' },
      { id: 'window', x: 530, y: 247, r: 27, label: 'An upstairs window went dark' },
    ],
  },
  {
    id: 'pasar', name: 'Pasar Malam', place: 'The night fair',
    times: ['19:02', '19:12'], seconds: 180, draw: drawPasar,
    diffs: [
      { id: 'moon', x: 72, y: 196, r: 38, label: 'The moon slipped into a crescent' },
      { id: 'cabin', x: 556, y: 174, r: 34, label: 'One ferris cabin turned pink' },
      { id: 'hub', x: 428, y: 232, r: 30, label: 'The wheel hub light changed colour' },
      { id: 'umbrella', x: 98, y: 356, r: 42, label: 'The fruit umbrella turned green' },
      { id: 'balloon', x: 300, y: 276, r: 32, label: 'The red balloon floated off' },
      { id: 'flag', x: 255, y: 130, r: 29, label: 'One bunting flag turned violet' },
      { id: 'ticket', x: 520, y: 420, r: 34, label: 'The ticket sign gained a wrong letter' },
      { id: 'lamp', x: 458, y: 372, r: 27, label: 'The booth lamp went out' },
      { id: 'hat', x: 150, y: 452, r: 31, label: 'A visitor gained a yellow hat' },
    ],
  },
  {
    id: 'harbour', name: 'Last Ferry Harbour', place: 'Ten minutes to sailing',
    times: ['19:40', '19:50'], seconds: 210, draw: drawHarbour,
    diffs: [
      { id: 'beam', x: 66, y: 155, r: 36, label: 'The lighthouse beam switched off' },
      { id: 'gull', x: 252, y: 108, r: 29, label: 'One gull flew off' },
      { id: 'warehouse', x: 202, y: 332, r: 28, label: 'The warehouse window went dark' },
      { id: 'net', x: 276, y: 332, r: 34, label: 'The fishing net turned orange' },
      { id: 'sail', x: 336, y: 336, r: 38, label: 'The main sail was swapped for a rust-red one' },
      { id: 'mastlamp', x: 300, y: 180, r: 29, label: 'The mast lantern vanished' },
      { id: 'flag', x: 418, y: 231, r: 27, label: 'The stern flag changed colour' },
      { id: 'streak', x: 516, y: 396, r: 30, label: 'The brightest moon streak faded' },
      { id: 'boatname', x: 534, y: 474, r: 34, label: 'The little boat was repainted SENJO' },
      { id: 'buoy', x: 238, y: 508, r: 32, label: 'The buoy turned yellow' },
      { id: 'crate', x: 60, y: 430, r: 36, label: 'One more crate was stacked on the pier' },
    ],
  },
];
