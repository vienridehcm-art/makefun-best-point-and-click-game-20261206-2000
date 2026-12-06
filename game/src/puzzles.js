// Puzzles: what happens when Mara arrives at a hotspot, and what happens
// when the player uses a selected inventory item on one. The chain is
// story-shaped, not guesswork: oil, then a flame, then the key, then the
// lens — each step only works when the story has earned it.
import { DIALOGUE } from './dialogue.js';
import { addItem, hasItem, removeItem } from './inventory.js';
import { playFlame, playPickup, playTalk, playUnlock, playWin } from './audio.js';

export function setDialogue(state, line) {
  state.dialogue = { speaker: line.speaker, text: line.text };
  const status = document.getElementById('status');
  if (status) status.textContent = `${line.speaker}: ${line.text}`;
}

export function setObjective(state, text) {
  state.objective = text;
}

// Walk Mara to the hotspot, then run the action on arrival.
export function goToHotspot(state, hotspot) {
  state.mara.targetX = hotspot.walkX;
  state.mara.walking = true;
  state.pending = { kind: 'hotspot', id: hotspot.id };
}

export function runPending(state) {
  const p = state.pending;
  state.pending = null;
  if (!p) return;
  if (p.kind === 'hotspot') activateHotspot(state, p.id);
  else if (p.kind === 'use') useItemOn(state, p.item, p.id);
}

// Using an inventory item on a hotspot: walk there first, then apply it.
export function goToUse(state, itemId, hotspot) {
  state.mara.targetX = hotspot.walkX;
  state.mara.walking = true;
  state.pending = { kind: 'use', item: itemId, id: hotspot.id };
}

function activateHotspot(state, id) {
  const f = state.flags;
  switch (id) {
    case 'cottage':
      if (!f.hasOil) {
        addItem(state, 'oil');
        f.hasOil = true;
        f.cottageOpened = true;
        playPickup();
        setDialogue(state, DIALOGUE.foundOil);
        setObjective(state, 'Oil found! Old Tomas carries matches — go and talk to him.');
      } else {
        setDialogue(state, DIALOGUE.cottageEmpty);
      }
      break;
    case 'tomas': {
      f.tomasTalks += 1;
      playTalk();
      if (f.lampLit) setDialogue(state, DIALOGUE.tomasLit);
      else if (f.cranked) setDialogue(state, DIALOGUE.tomasDone);
      else if (!f.hasMatches) {
        addItem(state, 'matches');
        f.hasMatches = true;
        setDialogue(state, f.hasOil ? DIALOGUE.tomasFirst : DIALOGUE.tomasMatchesEarly);
        setObjective(state, f.hasOil ? 'Matches in hand. Unlock the lighthouse door with the brass key.' : 'Matches in hand. Fetch the oil can from the cottage.');
      } else if (!f.hasOil) setDialogue(state, DIALOGUE.tomasOil);
      else setDialogue(state, DIALOGUE.tomasOil);
      break;
    }
    case 'gull':
      playTalk();
      setDialogue(state, DIALOGUE.gull);
      break;
    case 'ship':
      setDialogue(state, DIALOGUE.ship);
      break;
    case 'door':
      if (!f.doorUnlocked) {
        if (hasItem(state, 'key')) {
          f.doorUnlocked = true;
          playUnlock();
          setDialogue(state, DIALOGUE.doorOpen);
          setObjective(state, 'The door is open. Climb to the lamp room!');
          state.scene = 'lamproom';
          state.mara.x = 640;
          state.mara.targetX = 640;
        } else {
          setDialogue(state, DIALOGUE.doorLocked);
        }
      } else {
        state.scene = 'lamproom';
        state.mara.x = 640;
        state.mara.targetX = 640;
        setDialogue(state, DIALOGUE.window);
      }
      break;
    case 'lamp':
      if (f.lampLit) setDialogue(state, DIALOGUE.lampLit);
      else if (f.lampOiled) setDialogue(state, DIALOGUE.lampOiled);
      else setDialogue(state, DIALOGUE.lampDry);
      break;
    case 'crank':
      if (!f.lampLit) {
        setDialogue(state, DIALOGUE.lampDry);
      } else if (!f.cranked) {
        f.cranked = true;
        playWin();
        winGame(state);
      }
      break;
    case 'window':
      setDialogue(state, DIALOGUE.window);
      break;
    case 'stairs':
      state.scene = 'exterior';
      state.mara.x = 1000;
      state.mara.targetX = 1000;
      setDialogue(state, f.lampLit ? DIALOGUE.tomasLit : DIALOGUE.intro);
      break;
    default:
      break;
  }
}

function useItemOn(state, itemId, hotspotId) {
  const f = state.flags;
  if (hotspotId === 'lamp' && itemId === 'oil') {
    if (f.lampLit) {
      setDialogue(state, DIALOGUE.lampLit);
      return;
    }
    f.lampOiled = true;
    removeItem(state, 'oil');
    playPickup();
    setDialogue(state, DIALOGUE.lampOiled);
    setObjective(state, 'The wick is oiled. Select the matches, then click the lamp.');
    return;
  }
  if (hotspotId === 'lamp' && itemId === 'matches') {
    if (!f.lampOiled) {
      setDialogue(state, DIALOGUE.needOilFirst);
      return;
    }
    if (!f.lampLit) {
      f.lampLit = true;
      removeItem(state, 'matches');
      playFlame();
      setDialogue(state, DIALOGUE.lampLit);
      setObjective(state, 'The lamp burns! Crank the lens so the beam sweeps the sea.');
    }
    return;
  }
  if (hotspotId === 'door' && itemId === 'key') {
    activateHotspot(state, 'door');
    return;
  }
  setDialogue(state, DIALOGUE.wrongItem);
}

export function winGame(state) {
  state.screen = 'win';
  setDialogue(state, DIALOGUE.win);
  setObjective(state, 'The light is lit — the ship is safe. Click to play again.');
}
