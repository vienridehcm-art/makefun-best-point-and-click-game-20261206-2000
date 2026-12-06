// Game state: one plain object every other module reads and mutates.
// Mara must relight the great lamp before the storm-tossed ship reaches
// the rocks. Two scenes: the cliff exterior and the lamp room above it.
import { ITEMS } from './inventory.js';

export const VIEW_W = 1280;
export const VIEW_H = 720;

export function freshState() {
  return {
    screen: 'title', // title | play | win
    scene: 'exterior', // exterior | lamproom
    time: 0, // seconds of animation; frozen in staged shots
    frozen: false,
    mara: { x: 180, y: 560, targetX: 180, walking: false, face: 1, bob: 0 },
    pending: null, // { kind, id } action to run when Mara arrives
    inventory: [ITEMS.key], // Mara always carries the brass key
    selected: null, // id of the selected inventory item, or null
    flags: {
      hasOil: false,
      hasMatches: false,
      doorUnlocked: false,
      lampOiled: false,
      lampLit: false,
      cranked: false,
      tomasTalks: 0,
      cottageOpened: false,
    },
    dialogue: {
      speaker: 'Mara',
      text: 'The storm is coming in, and the great lamp has been dark for three nights. A ship is out there — I have to light it tonight.',
    },
    objective: 'Find oil for the lamp. The cottage door is open — look inside.',
    hover: null, // hotspot id under the cursor
    hoverLabel: '',
    hintIndex: 0,
    hintText: '',
    toast: '',
    toastUntil: 0,
    beamAngle: -0.5,
    selftest: '',
  };
}

// Hotspots per scene. x/y are the point Mara walks to; rx/ry/rx2 are the
// clickable ellipse. label is what the cursor says.
export function hotspotsFor(state) {
  if (state.scene === 'exterior') {
    return [
      { id: 'cottage', label: 'Cottage door', x: 250, y: 470, cx: 250, cy: 430, rx: 95, ry: 130, walkX: 300 },
      { id: 'tomas', label: 'Old Tomas', x: 620, y: 560, cx: 620, cy: 500, rx: 80, ry: 110, walkX: 540 },
      { id: 'gull', label: 'Gulliver the gull', x: 880, y: 380, cx: 880, cy: 350, rx: 60, ry: 70, walkX: 820 },
      { id: 'door', label: 'Lighthouse door', x: 1085, y: 470, cx: 1085, cy: 420, rx: 90, ry: 150, walkX: 1000 },
      { id: 'ship', label: 'The ship at sea', x: 110, y: 315, cx: 100, cy: 315, rx: 100, ry: 55, walkX: 180 },
    ];
  }
  return [
    { id: 'lamp', label: 'The great lamp', x: 640, y: 330, cx: 640, cy: 330, rx: 150, ry: 130, walkX: 640 },
    { id: 'crank', label: 'Lens crank', x: 1010, y: 520, cx: 1010, cy: 500, rx: 85, ry: 90, walkX: 930 },
    { id: 'window', label: 'Storm window', x: 180, y: 300, cx: 180, cy: 300, rx: 110, ry: 120, walkX: 260 },
    { id: 'stairs', label: 'Stairs down', x: 1150, y: 520, cx: 1150, cy: 520, rx: 95, ry: 55, walkX: 1080 },
  ];
}

export function hotspotAt(state, px, py) {
  const list = hotspotsFor(state);
  for (const h of list) {
    const dx = (px - h.cx) / h.rx;
    const dy = (py - h.cy) / h.ry;
    if (dx * dx + dy * dy <= 1) return h;
  }
  return null;
}
