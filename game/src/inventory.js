// Inventory: what Mara carries, drawn as a strip along the bottom of the
// screen. Click an item to select it, then click a hotspot to use it there.
export const ITEMS = {
  key: { id: 'key', name: 'Brass Key', blurb: 'The lighthouse key, warm from my pocket.' },
  matches: { id: 'matches', name: 'Matches', blurb: 'Tomas\u2019s matches, dry in their tin.' },
  oil: { id: 'oil', name: 'Oil Can', blurb: 'Half full of lamp oil. Heavy with hope.' },
};

export function hasItem(state, id) {
  return state.inventory.some((item) => item.id === id);
}

export function addItem(state, id) {
  if (hasItem(state, id)) return false;
  state.inventory.push(ITEMS[id]);
  return true;
}

export function removeItem(state, id) {
  state.inventory = state.inventory.filter((item) => item.id !== id);
  if (state.selected === id) state.selected = null;
}

// Inventory strip geometry, shared by drawing and hit-testing.
export const STRIP = { x: 340, y: 648, w: 600, h: 58, slot: 150, gap: 12 };

export function slotAt(state, px, py) {
  if (py < STRIP.y || py > STRIP.y + STRIP.h) return null;
  for (let i = 0; i < state.inventory.length; i += 1) {
    const x = STRIP.x + 14 + i * (STRIP.slot + STRIP.gap);
    if (px >= x && px <= x + STRIP.slot) return state.inventory[i];
  }
  return null;
}

export function drawItemIcon(ctx, id, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#2b1d0e';
  if (id === 'oil') {
    ctx.fillStyle = '#b8452a';
    ctx.beginPath();
    ctx.moveTo(-s * 0.32, -s * 0.1);
    ctx.lineTo(-s * 0.32, s * 0.34);
    ctx.lineTo(s * 0.3, s * 0.34);
    ctx.lineTo(s * 0.3, -s * 0.05);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#7a2c16';
    ctx.fillRect(-s * 0.1, -s * 0.42, s * 0.2, s * 0.36);
    ctx.strokeRect(-s * 0.1, -s * 0.42, s * 0.2, s * 0.36);
    ctx.strokeStyle = '#5c3a1a';
    ctx.beginPath();
    ctx.moveTo(s * 0.3, -s * 0.02);
    ctx.quadraticCurveTo(s * 0.55, -s * 0.25, s * 0.42, -s * 0.42);
    ctx.stroke();
    ctx.fillStyle = '#f4d35e';
    ctx.font = `bold ${Math.round(s * 0.3)}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.fillText('OIL', 0, s * 0.24);
  } else if (id === 'matches') {
    ctx.fillStyle = '#c94f32';
    ctx.beginPath();
    ctx.rect(-s * 0.34, -s * 0.22, s * 0.68, s * 0.44);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f4e3c2';
    ctx.fillRect(-s * 0.26, -s * 0.14, s * 0.52, s * 0.28);
    ctx.fillStyle = '#8a2f1c';
    ctx.beginPath();
    ctx.arc(-s * 0.14, 0, s * 0.05, 0, Math.PI * 2);
    ctx.arc(0, 0, s * 0.05, 0, Math.PI * 2);
    ctx.arc(s * 0.14, 0, s * 0.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f4d35e';
    ctx.beginPath();
    ctx.moveTo(-s * 0.3, -s * 0.34);
    ctx.lineTo(s * 0.3, -s * 0.34);
    ctx.stroke();
  } else {
    // brass key
    ctx.fillStyle = '#e8b64c';
    ctx.beginPath();
    ctx.arc(-s * 0.2, -s * 0.08, s * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#0d1626';
    ctx.beginPath();
    ctx.arc(-s * 0.2, -s * 0.08, s * 0.09, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8b64c';
    ctx.fillRect(-s * 0.05, -s * 0.14, s * 0.55, s * 0.12);
    ctx.fillRect(s * 0.32, -s * 0.02, s * 0.08, s * 0.2);
    ctx.fillRect(s * 0.44, -s * 0.02, s * 0.08, s * 0.14);
  }
  ctx.restore();
}
