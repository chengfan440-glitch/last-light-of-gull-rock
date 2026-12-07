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
    case 1: {
      const lines = [
        'You moved the beast! That cat has owned the fuse box since I was your age.',
        'The socket is empty, mind. A fuse would wake the walls — if you have one.',
      ];
      if (flags.shipSpotted) {
        lines.push('And that black steamer out there — the automation men, come early. We have hours, not days.');
      }
      return lines;
    }
    case 2: {
      const lines = [
        'Power is back in her veins, I can feel it in the floorboards.',
        'Now the winding gear. The crank handle is in the tool chest, where I left it.',
      ];
      if (flags.shipSpotted) lines[1] = 'Now the winding gear — and mind that steamer on the horizon. Dawn will not wait.';
      return lines;
    }
    case 3: {
      const lines = [
        'She sputters! Oh, she wants to burn, Wren, she wants it badly.',
        'Oil, now. The can is on the shelf by the window. One good drink.',
      ];
      if (flags.shipSpotted) lines.push('That steamer is closer than my last birthday. Hurry, girl.');
      return lines;
    }
    case 4:
      return [
        'She burns! Oh, Wren, she burns — but the beam is crooked as a dog’s hind leg.',
        'Climb the iron stair to the gallery. Polish the lens, aim her true, and the sea will see us.',
      ];
    case 5:
      return [
        'The lens shines like held sunlight — I can see it from down here.',
        'Now aim her. The beam must sweep the sea, not the sky.',
      ];
    default:
      return [
        'There she is… Look at her burn, Wren.',
        'The light is yours now. Keep her lit, and keep her honest.',
      ];
  }
}

// What Marlow says down the speaking tube, from the lamp room below.
export function marlowTubeLines(progress, flags) {
  const lines = [];
  if (progress >= 5) {
    lines.push('I can see the lens shining from the yard, girl! Now aim her true.');
    lines.push('Turn her till the beam finds the water — the sea is waiting, and so is that steamer.');
  } else {
    lines.push('Wren? That you up there? The speaking tube works, then.');
    lines.push('Polish the lens, girl — and mind the wind on the gallery. She bites up there.');
  }
  if (flags.steamerSignalled) lines.push('The steamer answered your signal? Good. They will find a lighthouse, not a ruin.');
  return lines;
}

// What Marlow says when you talk to him at the window, watching the sea.
export function marlowWindowLines(flags) {
  return [
    'The steamer is making straight for the rock. Black smoke, no flag.',
    'They mean to take her at dawn, lamp or no lamp. My coat is behind me, if you need anything from it.',
  ];
}

// The choices Marlow offers, once his lines are done. Each has one reply.
export function marlowChoices(stage, flags) {
  // At the window his back is turned: the fuse is yours to borrow.
  if (flags.marlowAtWindow) {
    const out = [
      {
        label: 'Slip the fuse from his coat',
        effect: 'borrowFuse',
        reply: 'Borrowed, not stolen. He saw. He said nothing.',
      },
    ];
    if (!flags.shipSpotted) {
      out.push({
        label: 'Ask about the ship',
        effect: 'shipTalk',
        reply: 'Black hull, no flag, coming straight on. The automation men, and early.',
      });
    }
    return out;
  }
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
        reply: 'You fed the beast, so you have earned it. Coat pocket — the spare fuse is yours.',
      },
      {
        label: 'Ask Marlow to watch the sea',
        effect: 'window',
        reply: 'Aye. If that steamer is what I think it is, I had better see it with my own eyes.',
      },
      {
        label: 'Ask about the cat',
        effect: 'catHint',
        reply: 'Fish is the only key I know — and you already turned it, clever girl.',
      },
    ];
  }
  return [];
}

// The keeper's logbook, worth re-reading: the last entry changes as you work.
export function logbookEntries(progress, flags = {}) {
  const entries = [
    'Oct 12 — Storm took the east shutter. Patched with tar and stubbornness.',
    'Nov 3 — The cat has claimed the fuse box. I have stopped arguing.',
    'Dec 6 — Last night before the automation men. If the lamp will not wake, Gull Rock goes dark for good.',
  ];
  if (progress >= 1) entries.push('Dec 7 — Wren fed the beast. The fuse box is open. The girl has a steady hand.');
  if (flags.shipSpotted) entries.push('Dec 7 — A black steamer on the horizon. The automation men, come early. Dawn will not wait.');
  if (flags.fuseBorrowed) entries.push('Dec 7 — Borrowed the fuse while Marlow watched the sea. He saw. He said nothing.');
  if (progress >= 2) entries.push('Dec 7 — Power hums again. The walls remember the sound.');
  if (progress >= 3) entries.push('Dec 7 — The gear turns! She sputters for oil. Nearly there, nearly there.');
  if (progress >= 4) entries.push('Dec 7 — SHE BURNS. But the beam is crooked — the lens waits in the gallery, clouded with a season of dust.');
  if (flags.lensPolished) entries.push('Dec 7 — The lens polished bright. Now aim her true, and the sea will see us.');
  if (flags.steamerSignalled) entries.push('Dec 7 — Signalled the steamer from the gallery lamp. Three long, three short — and she answered with her horn.');
  if (flags.lensAligned) entries.push('Dec 7 — THE BEAM SWEEPS THE SEA. The light is Wren’s now. — M.');
  return entries;
}
