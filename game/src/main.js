// Twinlight — Spot the Difference.
// Two near-identical procedural pictures side by side. Click a difference on
// either picture to mark it on both. Find all seven before the lantern timer
// runs out; wrong clicks cost time, hints are limited, combos pay more.

import { SCENES, paintScene } from './scenes.js';
import {
  playFound, playWrong, playHint, playClick, playWin, playLose, playTick, playSceneStart,
  setMuted, isMuted,
} from './audio.js';

const W = 1280;
const H = 480;
const PANEL_W = 560;
const PANEL_H = 340;
const PANEL_Y = 112;
const LEFT_X = 40;
const RIGHT_X = W - 40 - PANEL_W;
const SCENE_TIME = 180;
const WRONG_TIME_PENALTY = 5;
const WRONG_SCORE_PENALTY = 50;

const canvas = document.getElementById('game');
const g = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const shotMode = params.get('shot');

const state = {
  mode: 'title', // title | play | clear | over
  sceneIndex: 0,
  found: new Set(),
  hints: 3,
  hintIndex: -1,
  hintUntil: 0,
  score: 0,
  combo: 0,
  bestCombo: 0,
  mistakes: 0,
  timeLeft: SCENE_TIME,
  totalTime: 0,
  won: false,
  flash: null, // {x, y, panel, ok, until}
  message: '',
  messageUntil: 0,
  lastTickSecond: -1,
  startedAt: 0,
};

function scene() {
  return SCENES[state.sceneIndex];
}

function remaining() {
  return scene().diffs.length - state.found.size;
}

function startGame() {
  state.sceneIndex = 0;
  state.score = 0;
  state.combo = 0;
  state.bestCombo = 0;
  state.mistakes = 0;
  state.totalTime = 0;
  state.won = false;
  startScene();
}

function startScene() {
  state.mode = 'play';
  state.found = new Set();
  state.hints = 3;
  state.hintIndex = -1;
  state.combo = 0;
  state.timeLeft = SCENE_TIME;
  state.flash = null;
  state.message = '';
  state.lastTickSecond = -1;
  state.startedAt = performance.now();
}

function say(text, seconds = 2.2) {
  state.message = text;
  state.messageUntil = performance.now() + seconds * 1000;
}

function panelAt(x, y) {
  if (y < PANEL_Y || y > PANEL_Y + PANEL_H) return null;
  if (x >= LEFT_X && x <= LEFT_X + PANEL_W) return { side: 'left', lx: x - LEFT_X, ly: y - PANEL_Y };
  if (x >= RIGHT_X && x <= RIGHT_X + PANEL_W) return { side: 'right', lx: x - RIGHT_X, ly: y - PANEL_Y };
  return null;
}

function clickAt(x, y) {
  if (state.mode === 'title') {
    if (hitButton(x, y, playButton())) { playClick(); startGame(); }
    return;
  }
  if (state.mode === 'clear') {
    if (hitButton(x, y, nextButton())) {
      playClick();
      state.sceneIndex++;
      if (state.sceneIndex >= SCENES.length) {
        state.mode = 'over';
        state.won = true;
        playWin();
      } else { startScene(); playSceneStart(); }
    }
    return;
  }
  if (state.mode === 'over') {
    if (hitButton(x, y, againButton())) { playClick(); startGame(); }
    return;
  }
  // play mode: HUD buttons first
  if (hitButton(x, y, hintButton())) { useHint(); return; }
  if (hitButton(x, y, muteButton())) { setMuted(!isMuted()); playClick(); return; }
  if (hitButton(x, y, restartButton())) { playClick(); startScene(); return; }

  const panel = panelAt(x, y);
  if (!panel) return;
  const diffs = scene().diffs;
  let best = -1;
  let bestDist = Infinity;
  diffs.forEach((d, i) => {
    if (state.found.has(i)) return;
    const dist = Math.hypot(panel.lx - d.x, panel.ly - d.y);
    if (dist <= d.r + 8 && dist < bestDist) { best = i; bestDist = dist; }
  });
  const now = performance.now();
  if (best >= 0) {
    state.found.add(best);
    state.combo++;
    state.bestCombo = Math.max(state.bestCombo, state.combo);
    const gained = 100 + (state.combo - 1) * 25;
    state.score += gained;
    if (state.hintIndex === best) state.hintIndex = -1;
    state.flash = { lx: diffs[best].x, ly: diffs[best].y, ok: true, until: now + 450 };
    playFound(state.combo);
    say(state.combo > 1 ? `Found! +${gained}  (combo x${state.combo})` : `Found! +${gained}`);
    if (remaining() === 0) {
      const bonus = Math.round(state.timeLeft) * 2;
      state.score += bonus;
      state.totalTime += SCENE_TIME - state.timeLeft;
      state.mode = 'clear';
      playWin();
      say(`Scene clear! Time bonus +${bonus}`, 4);
    }
  } else {
    state.combo = 0;
    state.mistakes++;
    state.timeLeft = Math.max(0, state.timeLeft - WRONG_TIME_PENALTY);
    state.score = Math.max(0, state.score - WRONG_SCORE_PENALTY);
    state.flash = { lx: panel.lx, ly: panel.ly, ok: false, until: now + 450 };
    playWrong();
    say(`Not a difference — minus ${WRONG_TIME_PENALTY} seconds`);
  }
}

function useHint() {
  if (state.mode !== 'play' || state.hints <= 0) return;
  const open = scene().diffs.map((d, i) => i).filter((i) => !state.found.has(i));
  if (!open.length) return;
  state.hints--;
  state.hintIndex = open[Math.floor(Math.random() * open.length)];
  state.hintUntil = performance.now() + 2600;
  state.combo = 0;
  playHint();
  say('A lantern glows near one difference…');
}

// ------------------------------------------------------------- buttons ---
function playButton() { return { x: W / 2 - 130, y: 352, w: 260, h: 56, label: '▶  Start spotting' }; }
function nextButton() { return { x: W / 2 - 130, y: 356, w: 260, h: 54, label: state.sceneIndex + 1 >= SCENES.length ? 'Finish ✦' : 'Next scene →' }; }
function againButton() { return { x: W / 2 - 130, y: 356, w: 260, h: 54, label: '↻  Play again' }; }
function hintButton() { return { x: W - 316, y: 22, w: 132, h: 42, label: `💡 Hint (${state.hints})` }; }
function muteButton() { return { x: W - 172, y: 22, w: 56, h: 42, label: isMuted() ? '🔇' : '🔊' }; }
function restartButton() { return { x: W - 104, y: 22, w: 64, h: 42, label: '↻' }; }

function hitButton(x, y, b) {
  return x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
}

function drawButton(b, accent) {
  g.fillStyle = accent || '#ffb26b';
  roundRect(b.x, b.y, b.w, b.h, 12);
  g.fill();
  g.fillStyle = '#241b38';
  g.font = 'bold 21px "Trebuchet MS", sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 1);
}

function drawHudButton(b, enabled = true) {
  g.fillStyle = enabled ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.05)';
  roundRect(b.x, b.y, b.w, b.h, 10);
  g.fill();
  g.strokeStyle = 'rgba(255,255,255,0.25)';
  g.lineWidth = 1.4;
  g.stroke();
  g.fillStyle = enabled ? '#f6ecd2' : 'rgba(246,236,210,0.4)';
  g.font = 'bold 18px "Trebuchet MS", sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 1);
}

function roundRect(x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

// -------------------------------------------------------------- drawing ---
function drawBackground() {
  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#1d2340');
  grad.addColorStop(1, '#12162a');
  g.fillStyle = grad;
  g.fillRect(0, 0, W, H);
  for (let i = 0; i < 70; i++) {
    const x = (i * 173) % W;
    const y = (i * 61) % H;
    g.fillStyle = `rgba(255,246,220,${0.12 + (i % 4) * 0.07})`;
    g.beginPath();
    g.arc(x, y, i % 7 === 0 ? 1.8 : 1.1, 0, Math.PI * 2);
    g.fill();
  }
}

function drawPanel(x, side) {
  g.save();
  roundRect(x, PANEL_Y, PANEL_W, PANEL_H, 14);
  g.clip();
  g.translate(x, PANEL_Y);
  paintScene(g, scene(), side);
  // found markers on both pictures
  const now = performance.now();
  scene().diffs.forEach((d, i) => {
    if (state.found.has(i)) {
      g.strokeStyle = '#37e08b';
      g.lineWidth = 4;
      g.beginPath();
      g.arc(d.x, d.y, d.r * 0.82, 0, Math.PI * 2);
      g.stroke();
      g.strokeStyle = 'rgba(255,255,255,0.85)';
      g.lineWidth = 1.6;
      g.beginPath();
      g.arc(d.x, d.y, d.r * 0.82 + 4, 0, Math.PI * 2);
      g.stroke();
      g.fillStyle = '#37e08b';
      g.beginPath();
      g.arc(d.x + d.r * 0.58, d.y - d.r * 0.58, 11, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#0d2b1c';
      g.font = 'bold 14px "Trebuchet MS", sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('✓', d.x + d.r * 0.58, d.y - d.r * 0.58 + 1);
    }
  });
  // hint pulse
  if (state.hintIndex >= 0 && now < state.hintUntil && !state.found.has(state.hintIndex)) {
    const d = scene().diffs[state.hintIndex];
    const pulse = 0.6 + 0.4 * Math.sin(now / 160);
    g.strokeStyle = `rgba(255,215,106,${pulse})`;
    g.lineWidth = 4;
    g.setLineDash([8, 7]);
    g.beginPath();
    g.arc(d.x, d.y, d.r + 16, 0, Math.PI * 2);
    g.stroke();
    g.setLineDash([]);
  }
  // click flash
  if (state.flash && now < state.flash.until) {
    const f = state.flash;
    g.strokeStyle = f.ok ? 'rgba(55,224,139,0.9)' : 'rgba(255,90,90,0.95)';
    g.lineWidth = 4;
    if (f.ok) {
      g.beginPath();
      g.arc(f.lx, f.ly, 30 + (f.until - now) / 18, 0, Math.PI * 2);
      g.stroke();
    } else {
      const s = 13;
      g.beginPath();
      g.moveTo(f.lx - s, f.ly - s); g.lineTo(f.lx + s, f.ly + s);
      g.moveTo(f.lx + s, f.ly - s); g.lineTo(f.lx - s, f.ly + s);
      g.stroke();
    }
  }
  g.restore();
  g.strokeStyle = 'rgba(255,255,255,0.35)';
  g.lineWidth = 2;
  roundRect(x, PANEL_Y, PANEL_W, PANEL_H, 14);
  g.stroke();
}

function drawHud() {
  g.textBaseline = 'middle';
  g.textAlign = 'left';
  g.fillStyle = '#ffd76a';
  g.font = 'bold 30px "Trebuchet MS", sans-serif';
  g.fillText('✦ Twinlight', 40, 36);
  g.fillStyle = '#cfd6f2';
  g.font = '17px "Trebuchet MS", sans-serif';
  g.fillText(`Scene ${state.sceneIndex + 1}/${SCENES.length} · ${scene().name} — ${scene().tagline}`, 40, 68);

  // remaining counter, big and central
  const rem = remaining();
  g.textAlign = 'center';
  g.fillStyle = rem > 0 ? '#ffffff' : '#37e08b';
  g.font = 'bold 34px "Trebuchet MS", sans-serif';
  g.fillText(rem > 0 ? `${rem} to find` : 'All found!', W / 2, 34);
  // progress dots
  const total = scene().diffs.length;
  for (let i = 0; i < total; i++) {
    const x = W / 2 - (total - 1) * 15 + i * 30;
    g.fillStyle = state.found.has(i) ? '#37e08b' : 'rgba(255,255,255,0.25)';
    g.beginPath();
    g.arc(x, 66, 8, 0, Math.PI * 2);
    g.fill();
    if (state.found.has(i)) {
      g.fillStyle = '#0d2b1c';
      g.font = 'bold 11px "Trebuchet MS", sans-serif';
      g.fillText('✓', x, 67);
    }
  }

  // timer bar
  const frac = Math.max(0, state.timeLeft / SCENE_TIME);
  g.fillStyle = 'rgba(255,255,255,0.14)';
  roundRect(40, 86, W - 80, 12, 6);
  g.fill();
  g.fillStyle = state.timeLeft < 30 ? '#ff5a5a' : '#ffb26b';
  if (frac > 0) {
    roundRect(40, 86, (W - 80) * frac, 12, 6);
    g.fill();
  }
  g.textAlign = 'right';
  g.fillStyle = '#f6ecd2';
  g.font = 'bold 20px "Trebuchet MS", sans-serif';
  const mm = Math.floor(state.timeLeft / 60);
  const ss = String(Math.floor(state.timeLeft % 60)).padStart(2, '0');
  g.fillText(`⏱ ${mm}:${ss}   ★ ${state.score}`, W - 356, 36);
  g.font = '16px "Trebuchet MS", sans-serif';
  g.fillStyle = '#cfd6f2';
  g.fillText(state.combo > 1 ? `combo x${state.combo}` : 'click either picture', W - 356, 66);

  drawHudButton(hintButton(), state.hints > 0);
  drawHudButton(muteButton());
  drawHudButton(restartButton());
}

function drawMessage() {
  if (state.message && performance.now() < state.messageUntil) {
    g.textAlign = 'center';
    g.font = 'bold 19px "Trebuchet MS", sans-serif';
    const w = g.measureText(state.message).width + 36;
    g.fillStyle = 'rgba(18,22,42,0.88)';
    roundRect(W / 2 - w / 2, PANEL_Y + PANEL_H - 44, w, 34, 17);
    g.fill();
    g.fillStyle = '#ffe9a3';
    g.fillText(state.message, W / 2, PANEL_Y + PANEL_H - 26);
  }
}

function drawTitle() {
  drawPanel(LEFT_X, 'left');
  drawPanel(RIGHT_X, 'right');
  g.fillStyle = 'rgba(13,16,32,0.72)';
  g.fillRect(0, 0, W, H);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = '#ffd76a';
  g.font = 'bold 64px "Trebuchet MS", sans-serif';
  g.fillText('✦ Twinlight ✦', W / 2, 108);
  g.fillStyle = '#ffffff';
  g.font = 'bold 30px "Trebuchet MS", sans-serif';
  g.fillText('Spot the Difference', W / 2, 158);
  g.fillStyle = '#cfd6f2';
  g.font = '19px "Trebuchet MS", sans-serif';
  g.fillText('Four twin pictures — harbor, garden, night market, snow cabin.', W / 2, 204);
  g.fillText('Each pair hides 7 differences. Click one on either picture to mark both.', W / 2, 232);
  g.fillText('Wrong clicks cost 5 seconds. Three lantern hints per scene. Combos pay extra.', W / 2, 260);
  g.fillText('Find every difference before the timer burns down!', W / 2, 288);
  // scene chips
  SCENES.forEach((s, i) => {
    const x = W / 2 - 330 + i * 172;
    g.fillStyle = 'rgba(255,255,255,0.1)';
    roundRect(x, 306, 156, 30, 15);
    g.fill();
    g.fillStyle = s.accent;
    g.font = 'bold 15px "Trebuchet MS", sans-serif';
    g.fillText(s.name, x + 78, 322);
  });
  drawButton(playButton());
  g.fillStyle = 'rgba(207,214,242,0.75)';
  g.font = '15px "Trebuchet MS", sans-serif';
  g.fillText('Mouse or touch · H = hint · M = mute · R = restart scene', W / 2, 442);
}

function drawClear() {
  drawHud();
  drawPanel(LEFT_X, 'left');
  drawPanel(RIGHT_X, 'right');
  g.fillStyle = 'rgba(13,16,32,0.62)';
  g.fillRect(0, 0, W, H);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = '#37e08b';
  g.font = 'bold 52px "Trebuchet MS", sans-serif';
  g.fillText('✓ Scene clear!', W / 2, 196);
  g.fillStyle = '#ffffff';
  g.font = '24px "Trebuchet MS", sans-serif';
  g.fillText(`${scene().name} solved with ${Math.round(state.timeLeft)} seconds to spare`, W / 2, 248);
  g.fillStyle = '#ffd76a';
  g.font = 'bold 30px "Trebuchet MS", sans-serif';
  g.fillText(`★ Score ${state.score}`, W / 2, 296);
  drawButton(nextButton(), scene().accent);
}

function drawOver() {
  drawHud();
  drawPanel(LEFT_X, 'left');
  drawPanel(RIGHT_X, 'right');
  g.fillStyle = 'rgba(13,16,32,0.68)';
  g.fillRect(0, 0, W, H);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  if (state.won) {
    g.fillStyle = '#ffd76a';
    g.font = 'bold 54px "Trebuchet MS", sans-serif';
    g.fillText('🏆 Twinlight Master!', W / 2, 168);
    g.fillStyle = '#ffffff';
    g.font = '24px "Trebuchet MS", sans-serif';
    g.fillText('Every difference in all four pictures, found.', W / 2, 222);
  } else {
    g.fillStyle = '#ff8a8a';
    g.font = 'bold 54px "Trebuchet MS", sans-serif';
    g.fillText('🌙 The lantern went out', W / 2, 168);
    g.fillStyle = '#ffffff';
    g.font = '24px "Trebuchet MS", sans-serif';
    g.fillText(`${remaining()} difference${remaining() === 1 ? '' : 's'} still hid in ${scene().name}.`, W / 2, 222);
  }
  g.fillStyle = '#ffd76a';
  g.font = 'bold 32px "Trebuchet MS", sans-serif';
  g.fillText(`★ Final score ${state.score}`, W / 2, 272);
  g.fillStyle = '#cfd6f2';
  g.font = '19px "Trebuchet MS", sans-serif';
  g.fillText(`Best combo x${state.bestCombo} · Mistakes ${state.mistakes} · Scenes cleared ${state.won ? SCENES.length : state.sceneIndex}`, W / 2, 312);
  drawButton(againButton());
}

function draw() {
  drawBackground();
  if (state.mode === 'title') drawTitle();
  else if (state.mode === 'clear') drawClear();
  else if (state.mode === 'over') drawOver();
  else {
    drawHud();
    drawPanel(LEFT_X, 'left');
    drawPanel(RIGHT_X, 'right');
    drawMessage();
  }
}

// ---------------------------------------------------------------- loop ---
let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (state.mode === 'play' && !shotMode) {
    state.timeLeft -= dt;
    const sec = Math.ceil(state.timeLeft);
    if (state.timeLeft <= 10 && sec !== state.lastTickSecond && sec > 0) {
      state.lastTickSecond = sec;
      playTick();
    }
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      state.mode = 'over';
      state.won = false;
      playLose();
    }
  }
  draw();
  requestAnimationFrame(frame);
}

// --------------------------------------------------------------- input ---
function canvasPos(evt) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((evt.clientX - rect.left) / rect.width) * W,
    y: ((evt.clientY - rect.top) / rect.height) * H,
  };
}

canvas.addEventListener('pointerdown', (evt) => {
  const p = canvasPos(evt);
  clickAt(p.x, p.y);
});

window.addEventListener('keydown', (evt) => {
  const k = evt.key.toLowerCase();
  if (k === 'h') useHint();
  else if (k === 'm') setMuted(!isMuted());
  else if (k === 'r' && state.mode === 'play') startScene();
  else if (k === 'enter' || k === ' ') {
    if (state.mode === 'title' || state.mode === 'over') startGame();
    else if (state.mode === 'clear') clickAt(W / 2, 380);
  }
});

function fitCanvas() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.style.width = `${Math.floor(W * scale)}px`;
  canvas.style.height = `${Math.floor(H * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

// ------------------------------------------------- screenshot staging ---
// ?shot=start|play|clear|end stages a deterministic frame for screenshots.
if (shotMode === 'play') {
  startGame();
  state.found = new Set([0, 1, 3]);
  state.score = 350;
  state.combo = 2;
  state.timeLeft = 132;
  say('Found! +125  (combo x2)', 60);
} else if (shotMode === 'market') {
  startGame();
  state.sceneIndex = 2;
  startScene();
  state.score = 1450;
  state.found = new Set([1, 3, 5]);
  state.timeLeft = 96;
  say('3 found — 4 still hiding', 60);
} else if (shotMode === 'clear') {
  startGame();
  state.sceneIndex = 3;
  startScene();
  state.found = new Set(scene().diffs.map((d, i) => i));
  state.score = 2680;
  state.timeLeft = 74;
  state.mode = 'clear';
} else if (shotMode === 'end') {
  startGame();
  state.sceneIndex = 3;
  startScene();
  state.found = new Set(scene().diffs.map((d, i) => i));
  state.score = 2680;
  state.bestCombo = 5;
  state.mistakes = 3;
  state.won = true;
  state.mode = 'over';
}

requestAnimationFrame(frame);
