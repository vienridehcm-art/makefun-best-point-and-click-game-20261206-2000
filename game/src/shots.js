// Staged shots: deterministic snapshots for screenshots. Each one sets the
// real game state (no fake overlay) so the frame is what a short game
// really looks like, and the same query always renders the same frame:
// animation time is frozen and every value is fixed, never random.
import { DIALOGUE } from './dialogue.js';
import { addItem } from './inventory.js';

export function stageShot(name, state) {
  state.frozen = true;
  state.time = 2.0;
  state.screen = 'play';
  state.scene = 'exterior';
  state.inventory = [];
  state.selected = null;
  state.hintText = '';
  state.beamAngle = -0.45;
  const f = state.flags;
  f.hasOil = false;
  f.hasMatches = false;
  f.doorUnlocked = false;
  f.lampOiled = false;
  f.lampLit = false;
  f.cranked = false;
  f.tomasTalks = 0;
  f.cottageOpened = false;

  if (name === 'play') {
    addItem(state, 'key');
    addItem(state, 'oil');
    addItem(state, 'matches');
    f.hasOil = true;
    f.hasMatches = true;
    f.cottageOpened = true;
    state.mara.x = 320;
    state.mara.targetX = 320;
    state.dialogue = {
      speaker: 'Mara',
      text: 'The oil can is full, and Tomas gave me his matches. The lighthouse door takes the brass key I carry.',
    };
    state.objective = 'Unlock the lighthouse door with the brass key, then climb to the lamp room.';
  } else if (name === 'puzzle') {
    state.scene = 'lamproom';
    addItem(state, 'key');
    addItem(state, 'matches');
    state.selected = 'matches';
    f.hasOil = true;
    f.hasMatches = true;
    f.doorUnlocked = true;
    f.lampOiled = true;
    state.mara.x = 480;
    state.mara.targetX = 480;
    state.dialogue = {
      speaker: 'Mara',
      text: 'Oil in the wick, slow and steady. Now the matches — strike one and shield it from the draught.',
    };
    state.objective = 'Use the matches on the great lamp to light it.';
  } else if (name === 'end') {
    state.scene = 'lamproom';
    addItem(state, 'key');
    f.hasOil = true;
    f.hasMatches = true;
    f.doorUnlocked = true;
    f.lampOiled = true;
    f.lampLit = true;
    f.cranked = true;
    state.screen = 'win';
    state.mara.x = 450;
    state.mara.targetX = 450;
    state.dialogue = { speaker: 'Mara', text: DIALOGUE.win.text };
    state.objective = 'The light is lit — the ship is safe. Click to play again.';
  } else {
    // start: arrival at dusk. Two objects in the pocket already.
    addItem(state, 'key');
    addItem(state, 'matches');
    f.hasMatches = true;
    f.tomasTalks = 1;
    state.mara.x = 300;
    state.mara.targetX = 300;
    state.dialogue = { speaker: 'Old Tomas', text: DIALOGUE.tomasMatchesEarly.text };
    state.objective = 'Find oil for the lamp. The cottage door is open — look inside.';
  }
  return state;
}
