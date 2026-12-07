// The Last Light of Gull Rock — boot, loop, input, timer, screenshots staging.
// One clear job: run the game: wire the canvas, the HUD and the inventory to the state.

import { freshState, SCENES, ITEMS, hotspotAt, DAWN_SECONDS } from './state.js';
import { LINES, say, useHotspot, itemName } from './dialogue.js';
import { drawScene } from './art.js';
import { sfx, ensureAudio, toggleMute } from './audio.js';

const canvas = document.getElementById('scene');
const ctx = canvas.getContext('2d');
const titleScreen = document.getElementById('title-screen');
const endScreen = document.getElementById('end-screen');
const endTitle = document.getElementById('end-title');
const endText = document.getElementById('end-text');
const dialogueBox = document.getElementById('dialogue');
const speakerEl = document.getElementById('speaker');
const lineEl = document.getElementById('line');
const invSlots = document.getElementById('inv-slots');
const dawnFill = document.getElementById('dawn-fill');
const dawnTime = document.getElementById('dawn-time');
const sceneNameEl = document.getElementById('scene-name');
const hoverTip = document.getElementById('hover-tip');

let state = freshState();
let hovered = null;
let lastTick = performance.now();
let pendingAction = null; // { spot, at } — Mara walks first, then acts
let warnedHalf = false;

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const forcedTime = params.get('time');

function fmtTime(s) {
  const m = Math.floor(s / 60);
  const r = Math.floor(s % 60);
  return m + ':' + String(r).padStart(2, '0');
}

function renderInventory() {
  invSlots.innerHTML = '';
  const ids = state.inventory;
  for (let i = 0; i < 3; i++) {
    const slot = document.createElement('div');
    slot.className = 'inv-slot' + (ids[i] ? ' filled' : '') + (state.selected === ids[i] ? ' selected' : '');
    if (ids[i]) {
      const item = ITEMS[ids[i]];
      slot.innerHTML = '<span>' + item.icon + '</span><span class="inv-name">' + item.name + '</span><span class="inv-key">' + (i + 1) + '</span>';
      slot.title = item.blurb;
      slot.addEventListener('click', (ev) => {
        ev.stopPropagation();
        ensureAudio();
        state.selected = state.selected === ids[i] ? null : ids[i];
        sfx.click();
        renderInventory();
      });
    } else {
      slot.innerHTML = '<span style="opacity:.25">·</span>';
    }
    invSlots.appendChild(slot);
  }
}

function renderHud() {
  const frac = Math.max(0, state.timeLeft / DAWN_SECONDS);
  dawnFill.style.width = (frac * 100).toFixed(1) + '%';
  dawnFill.classList.toggle('low', frac < 0.25);
  dawnTime.textContent = fmtTime(Math.max(0, Math.ceil(state.timeLeft)));
  sceneNameEl.textContent = SCENES[state.scene].name;
}

function renderDialogue() {
  if (state.dialogue && performance.now() < state.dialogueUntil) {
    dialogueBox.classList.remove('hidden');
    speakerEl.textContent = state.dialogue.speaker;
    lineEl.textContent = state.dialogue.text;
  } else {
    dialogueBox.classList.add('hidden');
    state.dialogue = null;
  }
}

function endGame(won) {
  state.screen = won ? 'won' : 'lost';
  endScreen.classList.remove('hidden');
  if (won) {
    endTitle.textContent = 'The lamp burns!';
    endText.textContent = 'The great beam sweeps the storm, and the Meridian turns for open sea. Gull Rock keeps its light — and its keeper. Mara did it: oil, key, flint, and a steady hand.';
    sfx.win();
  } else {
    endTitle.textContent = 'Dawn finds a dark tower';
    endText.textContent = 'The rocks took the Meridian, and the lamp never woke. But a keeper does not give up — the night can be played again.';
    sfx.lose();
  }
  say(state, won ? LINES.won : LINES.lost);
}

function actOn(spot) {
  const before = state.inventory.length;
  const line = useHotspot(state, spot);
  if (state.flags.lampLit && state.screen === 'play') {
    renderInventory();
    renderHud();
    endGame(true);
    return;
  }
  if (spot.id === 'gull') sfx.gull();
  else if (spot.id === 'hatch' && state.flags.hatchOpen) sfx.unlock();
  else if (spot.id === 'reservoir' && state.flags.reservoirFilled) sfx.pour();
  else if (spot.id === 'lamp' && state.flags.lampLit) sfx.spark();
  else if (state.inventory.length > before) sfx.pickup();
  else sfx.click();
  if (line) say(state, line);
  renderInventory();
  renderHud();
}

function canvasPos(ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (ev.clientX - rect.left) * (canvas.width / rect.width),
    y: (ev.clientY - rect.top) * (canvas.height / rect.height),
  };
}

canvas.addEventListener('mousemove', (ev) => {
  const p = canvasPos(ev);
  hovered = hotspotAt(state, p.x, p.y);
  if (hovered) {
    canvas.style.cursor = 'pointer';
    hoverTip.textContent = hovered.label + ' — ' + hovered.verb;
    hoverTip.style.left = p.x + 'px';
    hoverTip.style.top = p.y + 'px';
    hoverTip.classList.remove('hidden');
  } else {
    canvas.style.cursor = 'pointer';
    hoverTip.classList.add('hidden');
  }
});

canvas.addEventListener('mouseleave', () => {
  hovered = null;
  hoverTip.classList.add('hidden');
});

canvas.addEventListener('click', (ev) => {
  if (state.screen !== 'play') return;
  ensureAudio();
  const p = canvasPos(ev);
  const spot = hotspotAt(state, p.x, p.y);
  if (spot) {
    // Mara walks to the hotspot, then acts — walking and using answer at once.
    state.mara.targetX = spot.x;
    state.mara.facing = spot.x >= state.mara.x ? 1 : -1;
    pendingAction = { spot, at: performance.now() + 450 };
    sfx.step();
  } else {
    state.mara.targetX = Math.max(60, Math.min(1220, p.x));
    state.mara.facing = p.x >= state.mara.x ? 1 : -1;
    pendingAction = null;
    sfx.step();
  }
});

document.addEventListener('keydown', (ev) => {
  if (state.screen !== 'play') return;
  if (ev.key === 'Escape') { state.selected = null; renderInventory(); return; }
  if (ev.key === 'm' || ev.key === 'M') { toggleMute(); return; }
  const n = parseInt(ev.key, 10);
  if (n >= 1 && n <= 3 && state.inventory[n - 1]) {
    state.selected = state.selected === state.inventory[n - 1] ? null : state.inventory[n - 1];
    sfx.click();
    renderInventory();
  }
});

function startGame() {
  state.screen = 'play';
  titleScreen.classList.add('hidden');
  ensureAudio();
  say(state, LINES.intro);
  renderInventory();
  renderHud();
}

document.getElementById('begin-btn').addEventListener('click', startGame);
document.getElementById('again-btn').addEventListener('click', () => {
  state = freshState();
  endScreen.classList.add('hidden');
  warnedHalf = false;
  pendingAction = null;
  startGame();
});

// Deterministic screenshot staging: ?shot=start | play | end
function stageShot() {
  if (!shot) return;
  state.screen = 'play';
  titleScreen.classList.add('hidden');
  if (shot === 'start') {
    state.scene = 'cottage';
    state.inventory = ['oilcan', 'flint'];
    state.flags.oilTaken = true;
    state.flags.flintTaken = true;
    state.flags.drawerOpen = true;
    state.mara.x = 180; state.mara.targetX = 180; // clear of the dialogue box, fully visible
    say(state, LINES.intro);
  } else if (shot === 'play') {
    state.scene = 'lamp';
    state.inventory = ['oilcan', 'flint'];
    state.flags.oilTaken = true;
    state.flags.flintTaken = true;
    state.flags.keyTaken = true;
    state.flags.reservoirFilled = true;
    state.flags.hatchOpen = true;
    state.mara.x = 180; state.mara.targetX = 180; // clear of the dialogue box, fully visible
    say(state, LINES.reservoirFilled); // reservoir full, hatch open, lamp dark: flint next
  } else if (shot === 'end') {
    state.scene = 'lamp';
    state.inventory = ['oilcan', 'flint', 'key'];
    state.flags.oilTaken = true;
    state.flags.flintTaken = true;
    state.flags.keyTaken = true;
    state.flags.reservoirFilled = true;
    state.flags.hatchOpen = true;
    state.flags.lampLit = true;
    state.mara.x = 560; state.mara.targetX = 560;
    endGame(true);
  }
  renderInventory();
  renderHud();
}

function tick(now) {
  const dt = Math.min(0.1, (now - lastTick) / 1000);
  lastTick = now;
  if (state.screen === 'play') {
    state.timeLeft -= dt;
    if (!warnedHalf && state.timeLeft < DAWN_SECONDS / 2 && state.timeLeft > 0) {
      warnedHalf = true;
      say(state, LINES.dawnWarning);
      sfx.warning();
    }
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      renderHud();
      endGame(false);
    }
    // Mara walks toward her target
    const m = state.mara;
    const dx = m.targetX - m.x;
    if (Math.abs(dx) > 4) {
      m.walking = true;
      m.x += Math.sign(dx) * Math.min(Math.abs(dx), 260 * dt);
      m.facing = dx > 0 ? 1 : -1;
    } else {
      m.walking = false;
    }
    if (pendingAction && now >= pendingAction.at && !m.walking) {
      const spot = pendingAction.spot;
      pendingAction = null;
      actOn(spot);
    }
  }
  renderDialogue();
  drawScene(ctx, state, now, hovered);
  requestAnimationFrame(tick);
}

if (forcedTime) state.timeLeft = parseFloat(forcedTime) || DAWN_SECONDS;
stageShot();
renderInventory();
renderHud();
requestAnimationFrame(tick);
