/* Figure 09.1 on a phone (build/build.js phoneLabels reads this). A key is the label's place in the track,
   media/hbm-stack-labels.json, and `is` is the film's own words there. Places are in the film's units (760 by 420).
   Under the floor the film names two parts and gives each a second line ("wires the memory to the GPU" and "does the
   calculating"). The strip under the floor holds one line of 11.5 px type, so on a phone the two second lines are left
   out and the step 1 caption says both (owner's ruling, 1 Dec 2026). */
module.exports = { labels: {
  0: { is: 'GPU', y: 404 }, 2: { is: 'INTERPOSER', y: 404 },
  1: { is: 'DOES THE CALCULATING', hide: true }, 3: { is: 'WIRES THE MEMORY TO THE GPU', hide: true }, // in the step 1 caption
  4: { is: 'BASE CHIP', y: 312, text: 'Base\nchip' },                                // two lines, as "Memory chips" over it, clear of the floor: on one it began 3 px from the frame
  5: { is: 'MEMORY CHIPS', y: 198, text: 'Memory\nchips' },
  9: { is: 'A TWELVE-HIGH STACK', y: 221 }, 11: { is: 'HEIGHT OF THE STACK', y: 311 }, 13: { is: 'HBM4 HEIGHT LIMIT', y: 311 }, 15: { is: 'HBM4, UP TO SIXTEEN', y: 221 },
  // the interposer from above: its title ends with the view, since it is wider than the view at this size. The chips are named over it. Under it stand the
  // wires and the data they carry, on two lines, and the word for the GPU's lit units, which ends with the view as "GPU" does
  16: { is: 'INTERPOSER, FROM ABOVE', x: 750, y: 28, align: 'right' },
  17: { is: 'MEMORY', y: 59 }, 18: { is: 'GPU', y: 59 }, 19: { is: 'WIRES', x: 598, y: 361 }, 20: { is: 'DATA', x: 598, y: 387 }, 21: { is: 'WORKING', y: 361 },
  // the three counts: each name under its number, on two lines, left of the wires. The last has nothing beside it and stands on one line
  22: { is: 'DATA WIRES', y: 28, tone: 'ink' },
  23: { is: 'ONE HBM4', y: 97, text: 'HBM4\nstack' }, 24: { is: 'STACK', hide: true },
  25: { is: 'ONE HBM3E', y: 265, text: 'HBM3E\nstack' }, 26: { is: 'STACK', hide: true },
  27: { is: 'A DDR5 PC', y: 389, text: 'DDR5 PC module' }, 28: { is: 'MODULE', hide: true }
} };
