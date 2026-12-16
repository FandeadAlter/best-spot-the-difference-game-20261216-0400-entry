// main.js — game state, rendering loop, input, and the rules of the hunt.
// Two photos of the same place, taken ten minutes apart. Click every change
// before the last ferry leaves: 7 at the warung, 9 at the night fair,
// 11 at the harbour. Hold SPACE to blink-compare, H for a hint.

import { SCENES, PANEL_W, PANEL_H } from './scenes.js';
import {
  VIEW_W, VIEW_H, PANEL_X, PANEL_Y, HINT_BTN,
  drawBackdrop, drawTopBar, drawPanelFrame, drawPanelChips, drawBottomBar, drawToast, drawCard,
} from './hud.js';
import { rr, circ, mulberry } from './paint.js';
import {
  unlockAudio, toggleMute, isMuted, playFind, playWrong, playHint,
  playBlink, playTick, playClear, playWin, playLose,
} from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const s = {
  mode: 'title', // title | playing | clear | timeup | win
  sceneIndex: 0,
  scene: SCENES[0],
  found: new Set(),
  foundAt: new Map(),
  hints: 3,
  hintsUsed: 0,
  timeLeft: SCENES[0].seconds,
  score: 0,
  sceneScore: 0,
  streak: 0,
  totalFound: 0,
  clicks: 0,
  wrong: 0,
  blinking: false,
  mouse: { x: -100, y: -100 },
  hintMark: null,
  wrongMarks: [],
  particles: [],
  floaters: [],
  toast: null,
  cardBtn: null,
  now: 0,
  frozen: false,
  lastTickSecond: -1,
};

// ---- pre-rendered photos (2x for a crisp magnifier) ----
const photoCache = new Map();
function photo(sceneIndex, variant) {
  const key = `${sceneIndex}:${variant}`;
  if (!photoCache.has(key)) {
    const img = document.createElement('canvas');
    img.width = PANEL_W * 2;
    img.height = PANEL_H * 2;
    const c = img.getContext('2d');
    c.scale(2, 2);
    SCENES[sceneIndex].draw(c, variant);
    photoCache.set(key, img);
  }
  return photoCache.get(key);
}

function toast(text, kind = 'good') {
  s.toast = { text, kind, until: s.now + 2600 };
}

function loadScene(index, keepScore = true) {
  s.sceneIndex = index;
  s.scene = SCENES[index];
  s.found = new Set();
  s.foundAt = new Map();
  s.hints = 3;
  s.timeLeft = s.scene.seconds;
  s.streak = 0;
  s.sceneScore = 0;
  s.hintMark = null;
  s.wrongMarks = [];
  s.blinking = false;
  s.lastTickSecond = -1;
  if (!keepScore) { s.score = 0; s.totalFound = 0; s.clicks = 0; s.wrong = 0; s.hintsUsed = 0; }
}

function startGame() {
  loadScene(0, false);
  s.mode = 'playing';
  toast('Seven changes at the warung — the ferry will not wait');
}

function burst(cx, cy, colors) {
  for (let i = 0; i < 22; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 0.05 + Math.random() * 0.16;
    s.particles.push({
      x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 0.05,
      born: s.now, life: 620 + Math.random() * 380,
      color: colors[i % colors.length], r: 2.4 + Math.random() * 3.2,
    });
  }
}

function findDiff(diff, panel) {
  s.found.add(diff.id);
  s.foundAt.set(diff.id, s.now);
  s.totalFound++;
  s.streak++;
  const points = 100 + (s.streak - 1) * 25;
  s.score += points;
  s.sceneScore += points;
  playFind(s.streak);
  toast(`✓ ${diff.label}  +${points}`);
  for (let p = 0; p < 2; p++) {
    burst(PANEL_X[p] + diff.x, PANEL_Y + diff.y, ['#7fe3c3', '#ffd76a', '#ff8fa3', '#fff7e6']);
  }
  s.floaters.push({ x: PANEL_X[panel] + diff.x, y: PANEL_Y + diff.y - diff.r, text: `+${points}`, born: s.now });
  if (s.hintMark && s.hintMark.id === diff.id) s.hintMark = null;
  if (s.found.size === s.scene.diffs.length) {
    const bonus = Math.ceil(s.timeLeft) * 5;
    s.score += bonus;
    s.sceneScore += bonus;
    if (s.sceneIndex === SCENES.length - 1) {
      s.mode = 'win';
      playWin();
    } else {
      s.mode = 'clear';
      playClear();
    }
    s.clearBonus = bonus;
  }
}

function wrongClick(panel, x, y) {
  s.wrong++;
  s.streak = 0;
  s.timeLeft = Math.max(0, s.timeLeft - 5);
  s.wrongMarks.push({ panel, x, y, born: s.now });
  playWrong();
  toast('✗ Nothing changed there — 5 seconds gone', 'bad');
}

function useHint() {
  if (s.mode !== 'playing') return;
  const remaining = s.scene.diffs.filter((d) => !s.found.has(d.id));
  if (!remaining.length) return;
  if (s.hints <= 0) { toast('No hints left in this scene', 'bad'); return; }
  s.hints--;
  s.hintsUsed++;
  s.timeLeft = Math.max(0, s.timeLeft - 10);
  const pick = remaining[Math.floor(Math.random() * remaining.length)];
  s.hintMark = { id: pick.id, until: s.now + 3000 };
  playHint();
  toast('A ring marks one change — 10 seconds for the favour');
}

function panelAt(mx, my) {
  for (let p = 0; p < 2; p++) {
    if (mx >= PANEL_X[p] && mx <= PANEL_X[p] + PANEL_W && my >= PANEL_Y && my <= PANEL_Y + PANEL_H) {
      return { panel: p, x: mx - PANEL_X[p], y: my - PANEL_Y };
    }
  }
  return null;
}

function judgeClick(mx, my) {
  const hit = panelAt(mx, my);
  if (!hit) return;
  s.clicks++;
  let best = null, bestDist = Infinity;
  for (const d of s.scene.diffs) {
    const dist = Math.hypot(d.x - hit.x, d.y - hit.y);
    if (dist <= d.r && dist < bestDist) { best = d; bestDist = dist; }
  }
  if (best && !s.found.has(best.id)) findDiff(best, hit.panel);
  else if (best) toast('Already found — keep hunting');
  else wrongClick(hit.panel, hit.x, hit.y);
}

// ---- drawing the photos and everything on them ----
function drawMarkers(c) {
  for (const d of s.scene.diffs) {
    if (!s.found.has(d.id)) continue;
    const age = Math.min(1, (s.now - (s.foundAt.get(d.id) || 0)) / 320);
    const pop = 1 + 0.55 * (1 - age) * (1 - age);
    const r = d.r * 0.8 * pop;
    for (let p = 0; p < 2; p++) {
      const cx = PANEL_X[p] + d.x, cy = PANEL_Y + d.y;
      c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2);
      c.strokeStyle = 'rgba(255,247,230,0.95)'; c.lineWidth = 5.5; c.stroke();
      c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2);
      c.strokeStyle = '#35d99a'; c.lineWidth = 3.2; c.stroke();
      const bx = cx + r * 0.72, by = cy - r * 0.72;
      circ(c, bx, by, 11, '#35d99a');
      c.strokeStyle = '#0b2a20'; c.lineWidth = 3; c.lineCap = 'round'; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(bx - 5, by); c.lineTo(bx - 1.5, by + 4); c.lineTo(bx + 5.5, by - 4); c.stroke();
    }
  }
}

function drawHintRing(c) {
  if (!s.hintMark || s.now > s.hintMark.until) return;
  const d = s.scene.diffs.find((x) => x.id === s.hintMark.id);
  if (!d || s.found.has(d.id)) return;
  const pulse = 1 + 0.16 * Math.sin(s.now / 130);
  for (let p = 0; p < 2; p++) {
    const cx = PANEL_X[p] + d.x, cy = PANEL_Y + d.y;
    c.save();
    c.setLineDash([10, 8]);
    c.lineDashOffset = -s.now / 28;
    c.beginPath(); c.arc(cx, cy, d.r * 1.25 * pulse, 0, Math.PI * 2);
    c.strokeStyle = '#ffd76a'; c.lineWidth = 4; c.stroke();
    c.restore();
  }
}

function drawWrongMarks(c) {
  s.wrongMarks = s.wrongMarks.filter((m) => s.now - m.born < 900);
  for (const m of s.wrongMarks) {
    const cx = PANEL_X[m.panel] + m.x, cy = PANEL_Y + m.y;
    const age = (s.now - m.born) / 900;
    c.save();
    c.globalAlpha = 1 - age;
    c.strokeStyle = '#ff5c7a'; c.lineWidth = 6; c.lineCap = 'round';
    const r = 15 + age * 7;
    c.beginPath();
    c.moveTo(cx - r, cy - r); c.lineTo(cx + r, cy + r);
    c.moveTo(cx + r, cy - r); c.lineTo(cx - r, cy + r);
    c.stroke();
    c.fillStyle = '#ff8fa3';
    c.font = '900 19px Verdana, sans-serif';
    c.textAlign = 'center';
    c.fillText('−5s', cx, cy - r - 12 - age * 16);
    c.restore();
  }
}

function drawSparkles(c) {
  // identical twinkles on both photos, so they can never fake a difference
  const rnd = mulberry(400 + s.sceneIndex);
  const pts = [];
  for (let i = 0; i < 26; i++) pts.push([rnd() * PANEL_W, rnd() * 280, rnd() * 6.28]);
  for (let p = 0; p < 2; p++) {
    for (const [x, y, ph] of pts) {
      const a = 0.10 + 0.22 * Math.abs(Math.sin(s.now / 700 + ph));
      c.save(); c.globalAlpha = a;
      circ(c, PANEL_X[p] + x, PANEL_Y + y, 2, '#fff3d6');
      c.restore();
    }
  }
}

function drawLens(c) {
  if (s.mode !== 'playing') return;
  const hit = panelAt(s.mouse.x, s.mouse.y);
  if (!hit) return;
  const R = 84, zoom = 1.9;
  const variant = hit.panel === 1 && s.blinking ? 0 : hit.panel;
  const img = photo(s.sceneIndex, variant);
  const sw = (2 * R) / zoom;
  const sxRaw = hit.x - R / zoom, syRaw = hit.y - R / zoom;
  const sx = Math.max(0, Math.min(PANEL_W - sw, sxRaw));
  const sy = Math.max(0, Math.min(PANEL_H - sw, syRaw));
  const dx = s.mouse.x - R + (sx - sxRaw) * zoom;
  const dy = s.mouse.y - R + (sy - syRaw) * zoom;
  c.save();
  c.beginPath(); c.arc(s.mouse.x, s.mouse.y, R, 0, Math.PI * 2); c.clip();
  c.fillStyle = '#120a24'; c.fillRect(s.mouse.x - R, s.mouse.y - R, 2 * R, 2 * R);
  c.drawImage(img, sx * 2, sy * 2, sw * 2, sw * 2, dx, dy, 2 * R, 2 * R);
  // found markers, magnified with the photo
  for (const d of s.scene.diffs) {
    if (!s.found.has(d.id)) continue;
    const cx = s.mouse.x + (d.x - hit.x) * zoom;
    const cy = s.mouse.y + (d.y - hit.y) * zoom;
    if (Math.hypot(cx - s.mouse.x, cy - s.mouse.y) > R + d.r) continue;
    c.beginPath(); c.arc(cx, cy, d.r * 0.8 * zoom, 0, Math.PI * 2);
    c.strokeStyle = 'rgba(255,247,230,0.95)'; c.lineWidth = 6; c.stroke();
    c.beginPath(); c.arc(cx, cy, d.r * 0.8 * zoom, 0, Math.PI * 2);
    c.strokeStyle = '#35d99a'; c.lineWidth = 3.6; c.stroke();
  }
  // glass sheen
  const sheen = c.createLinearGradient(s.mouse.x - R, s.mouse.y - R, s.mouse.x + R, s.mouse.y + R);
  sheen.addColorStop(0, 'rgba(255,255,255,0.16)');
  sheen.addColorStop(0.45, 'rgba(255,255,255,0)');
  c.fillStyle = sheen;
  c.fillRect(s.mouse.x - R, s.mouse.y - R, 2 * R, 2 * R);
  c.restore();
  // brass rim + handle
  c.beginPath(); c.arc(s.mouse.x, s.mouse.y, R, 0, Math.PI * 2);
  c.strokeStyle = '#d9a441'; c.lineWidth = 7; c.stroke();
  c.beginPath(); c.arc(s.mouse.x, s.mouse.y, R + 5, 0, Math.PI * 2);
  c.strokeStyle = 'rgba(90,58,18,0.9)'; c.lineWidth = 2.5; c.stroke();
  const hx = s.mouse.x + R * 0.72, hy = s.mouse.y + R * 0.72;
  c.beginPath(); c.moveTo(hx, hy); c.lineTo(hx + 34, hy + 34);
  c.strokeStyle = '#8a5a2b'; c.lineWidth = 13; c.lineCap = 'round'; c.stroke();
  circ(c, s.mouse.x, s.mouse.y, 3, 'rgba(255,247,230,0.9)');
  rr(c, s.mouse.x - 26, s.mouse.y + R - 12, 52, 22, 11);
  c.fillStyle = 'rgba(18,10,30,0.85)'; c.fill();
  c.fillStyle = '#ffe9b8';
  c.font = '800 13px Verdana, sans-serif';
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText('×1.9', s.mouse.x, s.mouse.y + R - 0.5);
}

function drawParticles(c, dt) {
  s.particles = s.particles.filter((p) => s.now - p.born < p.life);
  for (const p of s.particles) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 0.00022 * dt;
    const age = (s.now - p.born) / p.life;
    c.save(); c.globalAlpha = 1 - age;
    circ(c, p.x, p.y, p.r * (1 - age * 0.5), p.color);
    c.restore();
  }
  s.floaters = s.floaters.filter((f) => s.now - f.born < 1100);
  for (const f of s.floaters) {
    const age = (s.now - f.born) / 1100;
    c.save(); c.globalAlpha = 1 - age;
    c.fillStyle = '#ffd76a';
    c.font = '900 24px Verdana, sans-serif';
    c.textAlign = 'center';
    c.fillText(f.text, f.x, f.y - age * 44);
    c.restore();
  }
}

function grade() {
  if (s.wrong === 0 && s.hintsUsed === 0) return 'S — eagle eyes, no help needed';
  if (s.wrong <= 3 && s.hintsUsed <= 2) return 'A — sharp-eyed traveller';
  if (s.wrong <= 7) return 'B — made the ferry with room to spare';
  return 'C — aboard, but only just';
}

function drawOverlay(c) {
  s.cardBtn = null;
  if (s.mode === 'title') {
    s.cardBtn = drawCard(c, 'Warung Senja', [
      'Two photos of the same evening, taken ten minutes apart.',
      '27 things changed across three scenes. Find them all',
      'before the last ferry leaves.',
      '',
      'Click a change in either photo · wrong click −5s',
      'Hold SPACE to blink-compare · H for a hint (−10s)',
      'Your mouse carries a magnifier. M mutes.',
    ], 'START THE HUNT  ⏎');
  } else if (s.mode === 'clear') {
    const next = SCENES[s.sceneIndex + 1];
    s.cardBtn = drawCard(c, `${s.scene.name} — clear!`, [
      `Every change found. Time bonus +${s.clearBonus}.`,
      `Score so far: ${s.score} · ${s.totalFound} of 27 changes.`,
      '',
      `Next: ${next.name} — ${next.diffs.length} changes,`,
      `${next.place.toLowerCase()}. The ferry is boarding…`,
    ], `TO ${next.name.toUpperCase()}  ⏎`);
  } else if (s.mode === 'timeup') {
    const left = s.scene.diffs.length - s.found.size;
    s.cardBtn = drawCard(c, 'The ferry horn sounds…', [
      `Time is up at ${s.scene.name} with ${left} change${left === 1 ? '' : 's'} unfound.`,
      'The evening keeps its secrets — this time.',
      '',
      `Score: ${s.score} · found ${s.totalFound} of 27 so far.`,
    ], 'TRY THIS SCENE AGAIN  ⏎');
  } else if (s.mode === 'win') {
    const acc = s.clicks ? Math.round(((s.clicks - s.wrong) / s.clicks) * 100) : 100;
    s.cardBtn = drawCard(c, 'You caught the last ferry!', [
      'All 27 changes found, from warung to harbour.',
      '',
      `Final score: ${s.score} · accuracy ${acc}%`,
      `Wrong clicks: ${s.wrong} · hints used: ${s.hintsUsed}`,
      `Grade: ${grade()}`,
    ], 'PLAY AGAIN  ⏎');
  }
}

let lastFrame = performance.now();
function frame(nowMs) {
  const dt = Math.min(50, nowMs - lastFrame);
  lastFrame = nowMs;
  s.now = nowMs;
  if (s.mode === 'playing' && !s.frozen) {
    s.timeLeft -= dt / 1000;
    const whole = Math.ceil(s.timeLeft);
    if (whole <= 10 && whole > 0 && whole !== s.lastTickSecond) {
      s.lastTickSecond = whole;
      playTick();
    }
    if (s.timeLeft <= 0) {
      s.timeLeft = 0;
      s.mode = 'timeup';
      s.blinking = false;
      playLose();
    }
  }
  const c = ctx;
  drawBackdrop(c, nowMs);
  drawPanelFrame(c);
  // photos
  for (let p = 0; p < 2; p++) {
    const variant = p === 1 && s.blinking ? 0 : p;
    c.drawImage(photo(s.sceneIndex, variant), PANEL_X[p], PANEL_Y, PANEL_W, PANEL_H);
  }
  drawSparkles(c);
  drawMarkers(c);
  drawHintRing(c);
  drawWrongMarks(c);
  drawPanelChips(c, s);
  drawTopBar(c, s);
  drawBottomBar(c, s);
  drawLens(c);
  drawParticles(c, dt);
  drawToast(c, s);
  drawOverlay(c);
  requestAnimationFrame(frame);
}

// ---- input ----
function toGame(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - rect.left) * (VIEW_W / rect.width),
    y: (e.clientY - rect.top) * (VIEW_H / rect.height),
  };
}

canvas.addEventListener('mousemove', (e) => { s.mouse = toGame(e); });
canvas.addEventListener('mouseleave', () => { s.mouse = { x: -100, y: -100 }; });

function advance() {
  unlockAudio();
  if (s.mode === 'title') startGame();
  else if (s.mode === 'clear') { loadScene(s.sceneIndex + 1); s.mode = 'playing'; toast(`${s.scene.diffs.length} changes here — keep moving`); }
  else if (s.mode === 'timeup') {
    s.score -= s.sceneScore;
    s.totalFound -= s.found.size;
    loadScene(s.sceneIndex);
    s.mode = 'playing';
  } else if (s.mode === 'win') startGame();
}

canvas.addEventListener('mousedown', (e) => {
  unlockAudio();
  const m = toGame(e);
  s.mouse = m;
  if (s.mode !== 'playing') {
    const b = s.cardBtn;
    if (b && m.x >= b.x && m.x <= b.x + b.w && m.y >= b.y && m.y <= b.y + b.h) advance();
    return;
  }
  if (m.x >= HINT_BTN.x && m.x <= HINT_BTN.x + HINT_BTN.w && m.y >= HINT_BTN.y && m.y <= HINT_BTN.y + HINT_BTN.h) {
    useHint();
    return;
  }
  judgeClick(m.x, m.y);
});

window.addEventListener('keydown', (e) => {
  unlockAudio();
  if (e.code === 'Space') {
    e.preventDefault();
    if (s.mode === 'playing' && !s.blinking) { s.blinking = true; playBlink(); }
  } else if (e.code === 'Enter') {
    if (s.mode !== 'playing') advance();
  } else if (e.code === 'KeyH') {
    useHint();
  } else if (e.code === 'KeyM') {
    toast(toggleMute() ? 'Sound off' : 'Sound on');
  } else if (e.code === 'KeyR' && s.mode === 'playing') {
    s.score -= s.sceneScore;
    s.totalFound -= s.found.size;
    loadScene(s.sceneIndex);
    toast('Scene restarted — fresh eyes');
  }
});
window.addEventListener('keyup', (e) => {
  if (e.code === 'Space') s.blinking = false;
});

// ---- staged screenshots (?shot=…) and a small test hook ----
function stageShot(name) {
  const shots = {
    cover: { scene: 0, found: ['cat', 'shirt', 'window'], time: 112, score: 1450, total: 3, streak: 3, hints: 3, mouse: [1086, 410], toast: '✓ The cat slipped away  +150' },
    pasar: { scene: 1, found: ['moon', 'umbrella', 'balloon', 'flag'], time: 96, score: 3200, total: 11, streak: 2, hints: 3, mouse: [452, 336], hint: 'cabin', toast: '✓ The red balloon floated off  +125' },
    harbour: { scene: 2, found: ['beam', 'gull', 'net', 'mastlamp', 'flag', 'streak'], time: 78, score: 5100, total: 22, streak: 4, hints: 2, mouse: [988, 440], toast: '✓ The lighthouse beam switched off  +175' },
    finale: { scene: 2, found: ['beam', 'gull', 'warehouse', 'net', 'sail', 'mastlamp', 'flag', 'streak', 'crate'], time: 18, score: 6800, total: 25, streak: 6, hints: 1, mouse: [558, 578], hint: 'buoy', toast: 'Two changes stand between you and the ferry' },
  };
  const cfg = shots[name];
  if (!cfg) return;
  loadScene(cfg.scene, false);
  s.mode = 'playing';
  s.frozen = true;
  s.timeLeft = cfg.time;
  s.score = cfg.score;
  s.totalFound = cfg.total;
  s.streak = cfg.streak;
  s.hints = cfg.hints;
  s.mouse = { x: cfg.mouse[0], y: cfg.mouse[1] };
  for (const id of cfg.found) { s.found.add(id); s.foundAt.set(id, -10000); }
  if (cfg.hint) s.hintMark = { id: cfg.hint, until: Infinity };
  if (cfg.toast) s.toast = { text: cfg.toast, kind: 'good', until: Infinity, fixed: true };
}

const params = new URLSearchParams(location.search);
if (params.has('shot')) stageShot(params.get('shot'));
else if (params.has('play')) { loadScene(0, false); s.mode = 'playing'; }

window.__warung = {
  state: s,
  scenes: SCENES,
  panelOrigin: (p) => ({ x: PANEL_X[p], y: PANEL_Y }),
  left: () => s.scene.diffs.length - s.found.size,
};

requestAnimationFrame(frame);
