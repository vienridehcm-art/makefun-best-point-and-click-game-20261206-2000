// Dialogue: every line the game speaks, keyed by story moment.
// Old Tomas remembers what Mara has already done and answers differently
// each time — he is the game's memory, not a hint vending machine.
export const DIALOGUE = {
  intro: {
    speaker: 'Mara',
    text: 'The storm is coming in, and the great lamp has been dark for three nights. A ship is out there — I have to light it tonight.',
  },
  cottageEmpty: {
    speaker: 'Mara',
    text: 'My cottage. The oil can should be on the shelf by the stove — if the damp hasn\u2019t got to it first.',
  },
  foundOil: {
    speaker: 'Mara',
    text: 'There it is — the oil can, still half full! Now I need a flame. Old Tomas always carries matches.',
  },
  tomasMatchesEarly: {
    speaker: 'Old Tomas',
    text: 'Take my matches — dry in their tin. Now fetch the oil from your cottage, girl, and mind the wind up there.',
  },
  tomasFirst: {
    speaker: 'Old Tomas',
    text: 'Mara, girl! Three nights dark, and a ship beating toward the rocks. You\u2019ve got the oil, I see. Take my matches — but mind the wind up there.',
  },
  tomasOil: {
    speaker: 'Old Tomas',
    text: 'Oil first, then flame. The lamp drinks before it burns — pour it slow, or you\u2019ll flood the wick.',
  },
  tomasLit: {
    speaker: 'Old Tomas',
    text: 'She\u2019s burning! Now crank the lens, girl — a still flame is a candle. A turning lens is a lighthouse.',
  },
  tomasDone: {
    speaker: 'Old Tomas',
    text: 'Look at her sweep! That ship\u2019s turning already. Your father would be proud, Mara. So am I.',
  },
  gull: {
    speaker: 'Gulliver',
    text: 'KRAA! (Gulliver eyes your pocket, then the sea. He has seen three ships turn at this light — and one that didn\u2019t.)',
  },
  ship: {
    speaker: 'Mara',
    text: 'There — the ship, fighting the storm. If the lamp stays dark, the rocks will have her before midnight.',
  },
  doorLocked: {
    speaker: 'Mara',
    text: 'Locked. The sea air swells the old wood every winter. Good thing I keep the brass key on me.',
  },
  doorOpen: {
    speaker: 'Mara',
    text: 'The brass key turns — stiff, then free. Up the ninety-nine steps to the lamp room.',
  },
  lampDry: {
    speaker: 'Mara',
    text: 'The lamp is dry as bone. No oil, no flame — and no flame, no ship saved. I need the oil can from the cottage.',
  },
  lampOiled: {
    speaker: 'Mara',
    text: 'Oil in the wick, slow and steady, just like Tomas taught me. Now a match — and shield it from the draught.',
  },
  lampLit: {
    speaker: 'Mara',
    text: 'It catches! The flame steadies — gold and tall. Now the lens crank, so the beam can sweep the sea.',
  },
  crankDone: {
    speaker: 'Mara',
    text: 'The lens turns! The beam sweeps out across the storm — and the ship is turning away from the rocks!',
  },
  window: {
    speaker: 'Mara',
    text: 'Rain hammers the glass. Out there the ship is still coming on — every minute of dark costs her a mile.',
  },
  needOilFirst: {
    speaker: 'Mara',
    text: 'A match on a dry wick is just a burnt finger. Oil first.',
  },
  wrongItem: {
    speaker: 'Mara',
    text: 'That won\u2019t help here. Think, Mara — what does this actually need?',
  },
  win: {
    speaker: 'Mara',
    text: 'The beam sweeps out across the storm — and the ship turns away from the rocks. The light is lit. Tonight, everyone comes home.',
  },
};

export const HINTS = [
  'Hint: the oil can is inside the cottage — click the cottage door.',
  'Hint: Old Tomas carries matches. Talk to him once you have the oil.',
  'Hint: the lighthouse door opens with the brass key you already carry.',
  'Hint: in the lamp room, use the oil can on the lamp, then the matches.',
  'Hint: a lit lamp is not enough — crank the lens so the beam sweeps.',
];

export function hintFor(state) {
  const f = state.flags;
  if (f.cranked) return HINTS[4];
  if (f.lampLit) return 'Hint: the lamp burns! Now crank the lens on the right so the beam sweeps the sea.';
  if (f.lampOiled) return 'Hint: the wick is oiled. Select the matches in your inventory, then click the lamp.';
  if (!f.hasOil) return HINTS[0];
  if (!f.hasMatches) return HINTS[1];
  if (!f.doorUnlocked) return HINTS[2];
  return HINTS[3];
}
