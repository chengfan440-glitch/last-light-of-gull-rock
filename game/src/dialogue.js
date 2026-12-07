// dialogue.js — every word Marlow says, and every word in the logbook.
// Marlow remembers: the stage is how far along the night you are, so his
// lines change after each thing you do. Nothing here is copied from any
// other game; Wren and Marlow are ours.

// Lines Marlow speaks when you talk to him, by the night's progress.
export function marlowLines(stage, flags) {
  switch (stage) {
    case 0:
      return [
        'Three nights dark, Wren. The lamp will not wake, and the automation men come at dawn.',
        'Light her before they arrive, and this rock is yours. Fail, and she is scrap.',
      ];
    case 1:
      return [
        'You moved the beast! That cat has owned the fuse box since I was your age.',
        'The socket is empty, mind. A fuse would wake the walls — if you have one.',
      ];
    case 2:
      return [
        'Power is back in her veins, I can feel it in the floorboards.',
        'Now the winding gear. The crank handle is in the tool chest, where I left it.',
      ];
    case 3:
      return [
        'She sputters! Oh, she wants to burn, Wren, she wants it badly.',
        'Oil, now. The can is on the shelf by the window. One good drink.',
      ];
    default:
      return [
        'There she is… Look at her burn, Wren.',
        'The light is yours now. Keep her lit, and keep her honest.',
      ];
  }
}

// The choices Marlow offers, once his lines are done. Each has one reply.
export function marlowChoices(stage, flags) {
  if (stage === 0 && !flags.fuseGiven) {
    return [
      {
        label: 'Ask about the fuse',
        effect: 'fuse',
        reply: 'Coat pocket. Spare fuse, if the mice left it. Take it — and mind the socket bites.',
      },
      {
        label: 'Ask about the cat',
        effect: 'catHint',
        reply: 'Fish is the only key I know. That tin in your pocket — try it on the beast.',
      },
    ];
  }
  if (stage === 1 && !flags.fuseGiven) {
    return [
      {
        label: 'Ask about the fuse',
        effect: 'fuse',
        reply: 'Coat pocket, like I said. Spare fuse. The mice may have had a nibble.',
      },
    ];
  }
  return [];
}

// The keeper's logbook, worth re-reading: the last entry changes as you work.
export function logbookEntries(progress) {
  const entries = [
    'Oct 12 — Storm took the east shutter. Patched with tar and stubbornness.',
    'Nov 3 — The cat has claimed the fuse box. I have stopped arguing.',
    'Dec 6 — Last night before the automation men. If the lamp will not wake, Gull Rock goes dark for good.',
  ];
  if (progress >= 1) entries.push('Dec 7 — Wren fed the beast. The fuse box is open. The girl has a steady hand.');
  if (progress >= 2) entries.push('Dec 7 — Power hums again. The walls remember the sound.');
  if (progress >= 3) entries.push('Dec 7 — The gear turns! She sputters for oil. Nearly there, nearly there.');
  if (progress >= 4) entries.push('Dec 7 — SHE BURNS. The light is Wren’s now. — M.');
  return entries;
}
