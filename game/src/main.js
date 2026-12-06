// Main loop and input: boots the canvas, walks Mara to whatever the
// player clicked, and runs the action the moment she arrives — walking
// and using answer at once, never leaving the player waiting.
import { VIEW_H, VIEW_W, freshState, hotspotAt } from './state.js';
import { HINT_BUTTON, SOUND_BUTTON, TITLE_BUTTON, WIN_BUTTON, drawScene } from './scene.js';
import { goToHotspot, goToUse, runPending, setDialogue } from './puzzles.js';
import { hintFor } from './dialogue.js';
import { slotAt } from './inventory.js';
import { playClick, toggleMute } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const state = freshState();

if (params.get('shot')) {
  stageShot(params.get('shot'), state);
}

const WALK_SPEED = 460;
let last = performance.now();
let selftestSteps = null;
let selftestFrames = 0;

function toGameCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
    y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
  };
}

function inRect(p, r) {
  return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
}

function startGame() {
  state.screen = 'play';
  setDialogue(state, {
    speaker: 'Mara',
    text: 'The storm is coming in, and the great lamp has been dark for three nights. A ship is out there — I have to light it tonight.',
  });
}

function restartGame() {
  const fresh = freshState();
  Object.keys(state).forEach((k) => delete state[k]);
  Object.assign(state, fresh);
  state.screen = 'play';
}

function clickHotspot(hotspot) {
  if (state.selected) {
    const item = state.selected;
    state.selected = null;
    goToUse(state, item, hotspot);
  } else {
    goToHotspot(state, hotspot);
  }
}

function handleClick(p) {
  if (state.screen === 'title') {
    if (inRect(p, TITLE_BUTTON)) {
      playClick();
      startGame();
    }
    return;
  }
  if (state.screen === 'win') {
    if (inRect(p, WIN_BUTTON)) {
      playClick();
      restartGame();
    }
    return;
  }
  if (inRect(p, HINT_BUTTON)) {
    state.hintText = hintFor(state);
    playClick();
    return;
  }
  if (inRect(p, SOUND_BUTTON)) {
    toggleMute();
    playClick();
    return;
  }
  state.hintText = '';
  const slot = slotAt(state, p.x, p.y);
  if (slot) {
    state.selected = state.selected === slot.id ? null : slot.id;
    playClick();
    return;
  }
  const hotspot = hotspotAt(state, p.x, p.y);
  if (hotspot) {
    playClick();
    clickHotspot(hotspot);
    return;
  }
  // Clicked open ground: just walk there.
  state.mara.targetX = Math.max(60, Math.min(VIEW_W - 60, p.x));
  state.mara.walking = true;
  state.pending = null;
  playClick();
}

canvas.addEventListener('click', (event) => {
  handleClick(toGameCoords(event));
});

canvas.addEventListener('mousemove', (event) => {
  const p = toGameCoords(event);
  const hotspot = state.screen === 'play' ? hotspotAt(state, p.x, p.y) : null;
  state.hover = hotspot ? hotspot.id : null;
  state.hoverLabel = hotspot ? hotspot.label : '';
  const overUi =
    inRect(p, HINT_BUTTON) ||
    inRect(p, SOUND_BUTTON) ||
    slotAt(state, p.x, p.y) !== null ||
    (state.screen === 'title' && inRect(p, TITLE_BUTTON)) ||
    (state.screen === 'win' && inRect(p, WIN_BUTTON));
  canvas.style.cursor = hotspot || overUi ? 'pointer' : 'default';
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'h' || event.key === 'H') state.hintText = hintFor(state);
  if (event.key === 'm' || event.key === 'M') toggleMute();
  if (event.key === 'Escape') state.selected = null;
});

// Self-test: drives the real click handlers through the whole story and
// writes PASS or FAIL into the title, so a headless run can prove the
// game is playable end to end.
function selftestStep() {
  if (state.screen === 'win' && state.flags.cranked) return 'done';
  if (state.mara.walking || state.pending) return 'wait';
  if (state.scene === 'exterior') {
    if (!state.flags.hasOil) return 'cottage';
    if (!state.flags.hasMatches) return 'tomas';
    if (!state.flags.doorUnlocked) return 'door';
    return 'wait';
  }
  if (!state.flags.lampOiled) return 'use-oil';
  if (!state.flags.lampLit) return 'use-matches';
  if (!state.flags.cranked) return 'crank';
  return 'wait';
}

function selftestAct(step) {
  const find = (id) => {
    const list = state.scene === 'exterior'
      ? [
          { id: 'cottage', cx: 250, cy: 430 },
          { id: 'tomas', cx: 620, cy: 500 },
          { id: 'door', cx: 1085, cy: 420 },
        ]
      : [
          { id: 'lamp', cx: 640, cy: 330 },
          { id: 'crank', cx: 1010, cy: 500 },
        ];
    const h = list.find((x) => x.id === id);
    return hotspotAt(state, h.cx, h.cy);
  };
  if (step === 'use-oil') {
    state.selected = 'oil';
    clickHotspot(find('lamp'));
  } else if (step === 'use-matches') {
    state.selected = 'matches';
    clickHotspot(find('lamp'));
  } else {
    clickHotspot(find(step));
  }
}

if (params.get('selftest') === '1') {
  state.screen = 'play';
  selftestSteps = true;
  document.title = 'SELFTEST RUNNING';
}

function update(dt) {
  if (!state.frozen) state.time += dt;
  const m = state.mara;
  if (m.walking) {
    const dx = m.targetX - m.x;
    const step = WALK_SPEED * dt;
    if (Math.abs(dx) <= step) {
      m.x = m.targetX;
      m.walking = false;
      m.bob = 0;
      runPending(state);
    } else {
      m.face = dx > 0 ? 1 : -1;
      m.x += Math.sign(dx) * step;
      m.bob += dt;
    }
  }
  if (state.flags.lampLit && !state.frozen) {
    state.beamAngle = -0.9 + 0.45 * Math.sin(state.time * 0.5);
  }
  if (selftestSteps) {
    selftestFrames += 1;
    const step = selftestStep();
    if (step === 'done') {
      document.title = 'SELFTEST PASS';
      document.getElementById('status').textContent =
        'SELFTEST PASS: oil, matches, door, lamp lit, crank turned, ship safe.';
      selftestSteps = false;
    } else if (step !== 'wait') {
      selftestAct(step);
    } else if (selftestFrames > 900) {
      document.title = 'SELFTEST FAIL';
      document.getElementById('status').textContent = `SELFTEST FAIL at scene=${state.scene} flags=${JSON.stringify(state.flags)}`;
      selftestSteps = false;
    }
  }
}

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  drawScene(ctx, state);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
