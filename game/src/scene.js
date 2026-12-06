// Scene painting: every background, character and prop is drawn in code
// with canvas vector shapes — no image files. One clear focal point per
// scene: the lighthouse outside, the great lamp inside.
import { VIEW_H, VIEW_W, hotspotsFor } from './state.js';
import { STRIP, drawItemIcon } from './inventory.js';
import { hintFor } from './dialogue.js';
import { isMuted } from './audio.js';

export const TITLE_BUTTON = { x: 490, y: 468, w: 300, h: 64 };
export const WIN_BUTTON = { x: 490, y: 480, w: 300, h: 64 };
export const HINT_BUTTON = { x: 1075, y: 12, w: 96, h: 36 };
export const SOUND_BUTTON = { x: 965, y: 12, w: 100, h: 36 };

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, align = 'center', bold = false) {
  ctx.fillStyle = color;
  ctx.font = `${bold ? 'bold ' : ''}${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

function wrapText(ctx, s, x, y, maxW, size, color, lineH) {
  ctx.fillStyle = color;
  ctx.font = `${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const words = s.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  if (line) lines.push(line);
  lines.forEach((l, i) => ctx.fillText(l, x, y + i * lineH));
  return lines.length;
}

// ---- characters (readable by silhouette: red coat, yellow scarf) ----
export function drawMara(ctx, x, y, face, bob, walking) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1.35 * face, 1.35);
  const legSwing = walking ? Math.sin(bob * 10) * 6 : 0;
  ctx.fillStyle = '#2b2118';
  ctx.fillRect(-7 + legSwing, -26, 6, 26);
  ctx.fillRect(1 - legSwing, -26, 6, 26);
  ctx.fillStyle = '#b8352c';
  ctx.beginPath();
  ctx.moveTo(-16, -24);
  ctx.lineTo(16, -24);
  ctx.lineTo(20, 4);
  ctx.lineTo(-20, 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f4d35e';
  ctx.fillRect(-13, -52, 26, 8);
  ctx.fillRect(6, -52, 8, 18);
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(0, -62, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2417';
  ctx.beginPath();
  ctx.arc(-2, -68, 11, Math.PI, Math.PI * 2);
  ctx.arc(8, -70, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2b2118';
  ctx.beginPath();
  ctx.arc(5, -62, 1.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawTomas(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1.2, 1.2);
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(-34, -28, 68, 28);
  ctx.fillStyle = '#8a6a45';
  ctx.fillRect(-34, -28, 68, 6);
  ctx.fillStyle = '#2e4a6b';
  ctx.beginPath();
  ctx.moveTo(-15, -26);
  ctx.lineTo(15, -26);
  ctx.lineTo(19, 2);
  ctx.lineTo(-19, 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(0, -38, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e8e8';
  ctx.beginPath();
  ctx.moveTo(-10, -34);
  ctx.quadraticCurveTo(0, -18, 10, -34);
  ctx.quadraticCurveTo(0, -28, -10, -34);
  ctx.fill();
  ctx.fillStyle = '#2e4a6b';
  ctx.beginPath();
  ctx.ellipse(0, -47, 14, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-13, -52, 26, 7);
  ctx.fillStyle = '#2b2118';
  ctx.beginPath();
  ctx.arc(4, -38, 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#5c3a1a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(16, -18);
  ctx.lineTo(30, 2 + Math.sin(t * 2) * 2);
  ctx.stroke();
  ctx.restore();
}

function drawGull(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 3) * 2);
  ctx.fillStyle = '#5c3a1a';
  ctx.fillRect(-4, 0, 8, 26);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(0, -12, 14, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(11, -20, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f4a259';
  ctx.beginPath();
  ctx.moveTo(16, -21);
  ctx.lineTo(24, -19);
  ctx.lineTo(16, -17);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2b2118';
  ctx.beginPath();
  ctx.arc(12, -21, 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-12, -14);
  ctx.quadraticCurveTo(-26, -26, -30, -12);
  ctx.stroke();
  ctx.restore();
}

function drawShip(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 1.5) * 3);
  ctx.fillStyle = '#3a2417';
  ctx.beginPath();
  ctx.moveTo(-52, 0);
  ctx.lineTo(52, 0);
  ctx.lineTo(40, 14);
  ctx.lineTo(-38, 14);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5c3a1a';
  ctx.fillRect(-3, -46, 5, 46);
  ctx.fillStyle = '#f4e3c2';
  ctx.beginPath();
  ctx.moveTo(2, -46);
  ctx.lineTo(2, -14);
  ctx.lineTo(34, -14);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#b8352c';
  ctx.beginPath();
  ctx.moveTo(2, -46);
  ctx.lineTo(22, -40);
  ctx.lineTo(2, -34);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// ---- exterior scene ----
function drawExterior(ctx, state) {
  const t = state.time;
  const sky = ctx.createLinearGradient(0, 0, 0, 420);
  sky.addColorStop(0, '#1c2a52');
  sky.addColorStop(0.55, '#5a4a7a');
  sky.addColorStop(0.85, '#c96f3f');
  sky.addColorStop(1, '#e8a35c');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, 430);
  ctx.fillStyle = '#f4e3c2';
  ctx.beginPath();
  ctx.arc(1050, 110, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(244,227,194,0.35)';
  ctx.beginPath();
  ctx.arc(1050, 110, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(28,42,82,0.55)';
  for (let i = 0; i < 5; i += 1) {
    const cx = 120 + i * 230 + Math.sin(t * 0.2 + i) * 8;
    ctx.beginPath();
    ctx.ellipse(cx, 90 + (i % 3) * 34, 70, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // sea
  const sea = ctx.createLinearGradient(0, 300, 0, 470);
  sea.addColorStop(0, '#2e5a7a');
  sea.addColorStop(1, '#16324a');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 300, 760, 170);
  ctx.strokeStyle = 'rgba(244,227,194,0.5)';
  ctx.lineWidth = 2;
  for (let r = 0; r < 4; r += 1) {
    ctx.beginPath();
    for (let x = 0; x <= 760; x += 20) {
      const y = 322 + r * 34 + Math.sin(x * 0.02 + t * 1.4 + r * 2) * 4;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  drawShip(ctx, 95, 318, t);
  // rocks at the sea's edge
  ctx.fillStyle = '#3a3f4a';
  ctx.beginPath();
  ctx.moveTo(330, 470);
  ctx.lineTo(380, 400);
  ctx.lineTo(430, 470);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(430, 470);
  ctx.lineTo(480, 420);
  ctx.lineTo(520, 470);
  ctx.closePath();
  ctx.fill();
  // cliff ground + path
  ctx.fillStyle = '#4a5a3a';
  ctx.fillRect(0, 430, VIEW_W, 130);
  ctx.fillStyle = '#6b5a3a';
  ctx.beginPath();
  ctx.moveTo(0, 560);
  ctx.lineTo(0, 480);
  ctx.quadraticCurveTo(640, 450, VIEW_W, 500);
  ctx.lineTo(VIEW_W, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7d6b45';
  for (let i = 0; i < 14; i += 1) {
    ctx.beginPath();
    ctx.ellipse(60 + i * 88, 505 + (i % 2) * 18, 26, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // cottage (left)
  ctx.fillStyle = '#8a6a45';
  ctx.fillRect(150, 350, 190, 130);
  ctx.fillStyle = '#5c3a1a';
  ctx.beginPath();
  ctx.moveTo(135, 355);
  ctx.lineTo(245, 290);
  ctx.lineTo(355, 355);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f4d35e';
  ctx.fillRect(180, 385, 34, 34);
  ctx.fillRect(276, 385, 34, 34);
  ctx.strokeStyle = '#2b1d0e';
  ctx.lineWidth = 2;
  ctx.strokeRect(180, 385, 34, 34);
  ctx.strokeRect(276, 385, 34, 34);
  ctx.fillStyle = '#3a2417';
  ctx.fillRect(232, 400, 30, 80);
  ctx.fillStyle = '#f4d35e';
  ctx.beginPath();
  ctx.arc(256, 442, 3, 0, Math.PI * 2);
  ctx.fill();
  // lighthouse (right, focal point)
  ctx.fillStyle = '#e8e0d0';
  ctx.beginPath();
  ctx.moveTo(1045, 480);
  ctx.lineTo(1062, 150);
  ctx.lineTo(1118, 150);
  ctx.lineTo(1135, 480);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#b8352c';
  ctx.beginPath();
  ctx.moveTo(1052, 330);
  ctx.lineTo(1128, 330);
  ctx.lineTo(1131, 395);
  ctx.lineTo(1049, 395);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2b2118';
  ctx.fillRect(1052, 118, 76, 34);
  const lampOn = state.flags.lampLit;
  ctx.fillStyle = lampOn ? '#ffe066' : '#3a4a5a';
  ctx.fillRect(1062, 124, 56, 22);
  if (lampOn) {
    ctx.fillStyle = 'rgba(255,224,102,0.25)';
    ctx.beginPath();
    ctx.arc(1090, 135, 40, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#2b2118';
  ctx.beginPath();
  ctx.moveTo(1048, 118);
  ctx.lineTo(1132, 118);
  ctx.lineTo(1090, 92);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3a2417';
  ctx.fillRect(1075, 420, 30, 60);
  // Tomas + gull
  drawTomas(ctx, 620, 545, t);
  ctx.fillStyle = '#5c3a1a';
  ctx.fillRect(872, 380, 16, 165);
  drawGull(ctx, 880, 380, t);
  drawMara(ctx, state.mara.x, 545, state.mara.face, state.mara.bob, state.mara.walking);
}

// ---- lamp room scene ----
function drawLampRoom(ctx, state) {
  const t = state.time;
  const f = state.flags;
  ctx.fillStyle = '#2a2118';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const wall = ctx.createLinearGradient(0, 0, 0, 560);
  wall.addColorStop(0, '#4a3a28');
  wall.addColorStop(1, '#2a2118');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW_W, 560);
  // round windows with the storm sea
  for (const wx of [180, 1090]) {
    ctx.fillStyle = '#16324a';
    ctx.beginPath();
    ctx.arc(wx, 260, 105, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8a6a45';
    ctx.lineWidth = 10;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(244,227,194,0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(wx - 95, 290);
    ctx.quadraticCurveTo(wx, 270, wx + 95, 290);
    ctx.moveTo(wx - 80, 320);
    ctx.quadraticCurveTo(wx, 305, wx + 80, 320);
    ctx.stroke();
    drawShip(ctx, wx - 20, 300, t);
  }
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(0, 540, VIEW_W, 20);
  // the great lamp (centre focal point)
  ctx.fillStyle = '#8a6a45';
  ctx.fillRect(590, 470, 100, 70);
  ctx.fillStyle = '#5c3a1a';
  ctx.fillRect(575, 440, 130, 34);
  ctx.strokeStyle = '#e8b64c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(640, 330, 92, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(640, 330, 66, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(640, 238);
  ctx.lineTo(640, 422);
  ctx.moveTo(548, 330);
  ctx.lineTo(732, 330);
  ctx.stroke();
  if (f.lampLit) {
    const glow = ctx.createRadialGradient(640, 330, 10, 640, 330, 150);
    glow.addColorStop(0, 'rgba(255,224,102,0.9)');
    glow.addColorStop(1, 'rgba(255,224,102,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(640, 330, 150, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe066';
    ctx.beginPath();
    ctx.ellipse(640, 330, 16, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath();
    ctx.ellipse(640, 336, 8, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    // sweeping beam out of the window
    const ang = state.beamAngle;
    ctx.save();
    ctx.translate(640, 330);
    ctx.rotate(ang);
    const beam = ctx.createLinearGradient(0, 0, -560, 0);
    beam.addColorStop(0, 'rgba(255,240,160,0.55)');
    beam.addColorStop(1, 'rgba(255,240,160,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(-560, -90);
    ctx.lineTo(-560, 90);
    ctx.lineTo(0, 14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else {
    ctx.fillStyle = '#3a4a5a';
    ctx.beginPath();
    ctx.arc(640, 330, 18, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, f.lampOiled ? 'OILED — NEEDS A MATCH' : 'DRY — NEEDS OIL', 640, 210, 15, '#f4d35e', 'center', true);
  }
  text(ctx, 'THE GREAT LAMP', 640, 120, 20, '#f4e3c2', 'center', true);
  // lens crank (right)
  ctx.fillStyle = '#8a6a45';
  ctx.fillRect(995, 430, 30, 110);
  ctx.strokeStyle = '#e8b64c';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(1010, 420, 52, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(1010, 420);
  ctx.lineTo(1010 + Math.cos(t * (f.cranked ? 2 : 0.4)) * 52, 420 + Math.sin(t * (f.cranked ? 2 : 0.4)) * 52);
  ctx.stroke();
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath();
  ctx.arc(1010, 420, 10, 0, Math.PI * 2);
  ctx.fill();
  // stairs down (bottom right, above the dialogue panel)
  ctx.fillStyle = '#5c3a1a';
  for (let i = 0; i < 4; i += 1) ctx.fillRect(1090 + i * 22, 536 - i * 12, 90 - i * 22, 12);
  drawMara(ctx, state.mara.x, 545, state.mara.face, state.mara.bob, state.mara.walking);
}

// ---- hotspots, HUD, dialogue, inventory ----
function drawHotspots(ctx, state) {
  const t = state.time;
  const pulse = 0.6 + 0.4 * Math.sin(t * 3);
  for (const h of hotspotsFor(state)) {
    const isHover = state.hover === h.id;
    ctx.save();
    ctx.strokeStyle = isHover ? '#ffe066' : `rgba(255,224,102,${0.45 + pulse * 0.4})`;
    ctx.lineWidth = isHover ? 4 : 3;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.ellipse(h.cx, h.cy, h.rx * 0.55, h.ry * 0.55, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#ffe066';
    ctx.beginPath();
    ctx.arc(h.cx, h.cy - h.ry * 0.55, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2b1d0e';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('!', h.cx, h.cy - h.ry * 0.55);
    // label pill, always visible so the shot reads at a glance
    const label = isHover ? `${h.label} — click` : h.label;
    ctx.font = 'bold 14px Georgia, serif';
    const w = ctx.measureText(label).width + 20;
    const lx = Math.max(8, Math.min(VIEW_W - w - 8, h.cx - w / 2));
    const ly = h.cy - h.ry * 0.55 - 34;
    ctx.fillStyle = 'rgba(13,22,38,0.85)';
    rr(ctx, lx, ly, w, 24, 12);
    ctx.fill();
    ctx.strokeStyle = '#ffe066';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#ffe9a8';
    ctx.fillText(label, lx + w / 2, ly + 13);
    ctx.restore();
  }
}

function drawHud(ctx, state) {
  // top bar: title + objective
  ctx.fillStyle = 'rgba(13,22,38,0.72)';
  ctx.fillRect(0, 0, VIEW_W, 52);
  text(ctx, 'THE LIGHTHOUSE KEEPER\u2019S LAST LIGHT', 16, 26, 18, '#ffe9a8', 'left', true);
  text(ctx, state.objective, 640, 26, 15, '#f4e3c2', 'center');
  for (const b of [HINT_BUTTON, SOUND_BUTTON]) {
    ctx.fillStyle = 'rgba(244,227,194,0.15)';
    rr(ctx, b.x, b.y, b.w, b.h, 18);
    ctx.fill();
    ctx.strokeStyle = '#ffe066';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  text(ctx, 'Hint', HINT_BUTTON.x + HINT_BUTTON.w / 2, HINT_BUTTON.y + 19, 15, '#ffe9a8', 'center', true);
  text(ctx, isMuted() ? 'Sound: off' : 'Sound: on', SOUND_BUTTON.x + SOUND_BUTTON.w / 2, SOUND_BUTTON.y + 19, 14, '#ffe9a8', 'center', true);
  if (state.hintText) {
    ctx.fillStyle = 'rgba(13,22,38,0.9)';
    rr(ctx, 640 - 330, 58, 660, 30, 15);
    ctx.fill();
    ctx.strokeStyle = '#ffe066';
    ctx.stroke();
    text(ctx, state.hintText, 640, 74, 14, '#ffe9a8', 'center');
  }
  if (state.toast && state.time < state.toastUntil) {
    text(ctx, state.toast, 640, 100, 16, '#ffe066', 'center', true);
  }
  // dialogue panel
  ctx.fillStyle = 'rgba(13,22,38,0.88)';
  rr(ctx, 20, 552, 1240, 88, 12);
  ctx.fill();
  ctx.strokeStyle = '#e8b64c';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#f4d35e';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(state.dialogue.speaker, 44, 578);
  wrapText(ctx, state.dialogue.text, 44, 592, 1180, 17, '#f4e3c2', 22);
  // inventory strip
  ctx.fillStyle = 'rgba(13,22,38,0.92)';
  ctx.fillRect(0, 646, VIEW_W, 74);
  ctx.fillStyle = '#f4d35e';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('POCKET', 24, 683);
  if (state.inventory.length === 0) {
    ctx.fillStyle = '#9aa5b5';
    ctx.font = '15px Georgia, serif';
    ctx.fillText('(empty — find the oil can in the cottage)', STRIP.x + 14, 683);
  }
  state.inventory.forEach((item, i) => {
    const x = STRIP.x + 14 + i * (STRIP.slot + STRIP.gap);
    const sel = state.selected === item.id;
    ctx.fillStyle = sel ? 'rgba(244,211,94,0.35)' : 'rgba(244,227,194,0.12)';
    rr(ctx, x, STRIP.y, STRIP.slot, STRIP.h, 10);
    ctx.fill();
    ctx.strokeStyle = sel ? '#ffe066' : '#8a6a45';
    ctx.lineWidth = sel ? 3 : 1;
    ctx.stroke();
    drawItemIcon(ctx, item.id, x + 26, STRIP.y + 29, 44);
    ctx.fillStyle = sel ? '#ffe066' : '#f4e3c2';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(item.name, x + 52, STRIP.y + 24);
    ctx.fillStyle = '#9aa5b5';
    ctx.font = '12px Georgia, serif';
    ctx.fillText(sel ? 'selected!' : 'click to select', x + 52, STRIP.y + 42);
  });
}

function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(10,16,30,0.72)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  text(ctx, 'THE LIGHTHOUSE KEEPER\u2019S', 640, 200, 44, '#ffe9a8', 'center', true);
  text(ctx, 'LAST LIGHT', 640, 258, 64, '#ffe066', 'center', true);
  text(ctx, 'A point-and-click adventure in two scenes', 640, 330, 20, '#f4e3c2', 'center');
  text(ctx, 'Mara must relight the great lamp before the storm-tossed ship reaches the rocks.', 640, 362, 17, '#f4e3c2', 'center');
  text(ctx, 'Click a glowing hotspot — Mara walks there, then the story answers.', 640, 392, 17, '#f4e3c2', 'center');
  ctx.fillStyle = '#e8b64c';
  rr(ctx, TITLE_BUTTON.x, TITLE_BUTTON.y, TITLE_BUTTON.w, TITLE_BUTTON.h, 14);
  ctx.fill();
  ctx.strokeStyle = '#ffe066';
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, '▶  START THE NIGHT', 640, TITLE_BUTTON.y + 33, 22, '#2b1d0e', 'center', true);
  text(ctx, 'Original story, art and music — drawn and sounded in code.  H for a hint · M to mute.', 640, 543, 14, '#9aa5b5', 'center');
}

function drawWin(ctx, state) {
  ctx.fillStyle = 'rgba(10,16,30,0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  text(ctx, '★  THE LIGHT IS LIT  ★', 640, 210, 52, '#ffe066', 'center', true);
  text(ctx, 'The beam sweeps out across the storm — and the ship turns away from the rocks.', 640, 280, 20, '#f4e3c2', 'center');
  text(ctx, 'Tonight, everyone comes home. Thank you for playing.', 640, 314, 18, '#f4e3c2', 'center');
  ctx.fillStyle = '#e8b64c';
  rr(ctx, WIN_BUTTON.x, WIN_BUTTON.y, WIN_BUTTON.w, WIN_BUTTON.h, 14);
  ctx.fill();
  ctx.strokeStyle = '#ffe066';
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, '↻  PLAY AGAIN', 640, WIN_BUTTON.y + 33, 22, '#2b1d0e', 'center', true);
}

export function drawScene(ctx, state) {
  if (state.scene === 'exterior') drawExterior(ctx, state);
  else drawLampRoom(ctx, state);
  if (state.screen === 'play') drawHotspots(ctx, state);
  drawHud(ctx, state);
  if (state.screen === 'title') drawTitle(ctx, state);
  if (state.screen === 'win') drawWin(ctx, state);
}

export { hintFor };
