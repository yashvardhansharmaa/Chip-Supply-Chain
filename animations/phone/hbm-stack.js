/* Figure 09.1 on a phone (build/build.js phoneLabels reads this). A key is the label's place in the track,
   media/hbm-stack-labels.json, and `is` is the film's own words there. Places are in the film's units (760 by 420).
   Under the floor the film names two parts and gives each a second line ("wires the memory to the GPU" and "does the
   calculating"). The strip under the floor holds one line of 11.5 px type, so on a phone the two second lines are left
   out and the step 1 caption says both (owner's ruling, 1 Dec 2026). */
module.exports = { labels: {
  0: { is: 'GPU', y: 406 }, 2: { is: 'INTERPOSER', y: 406 },
  1: { is: 'DOES THE CALCULATING', hide: true }, 3: { is: 'WIRES THE MEMORY TO THE GPU', hide: true }, // in the step 1 caption
  4: { is: 'BASE CHIP', y: 318, text: 'Base\nchip' },                                // two lines, as "Memory chips" over it, clear of the floor: on one it began 3 px from the frame
  5: { is: 'GROUND UNTIL THE COPPER SHOWS', dy: 6, text: 'Ground until\nthe copper shows' },
  6: { is: 'MEMORY CHIPS', y: 204, text: 'Memory\nchips' },
  8: { is: 'A TWELVE-HIGH STACK', y: 227 }, 12: { is: 'HEIGHT OF THE STACK', y: 317 },
  10: { is: 'HEIGHT LIMIT, 720 MICROMETERS', dy: -30, text: 'Height limit,\n720 micrometers' }, 13: { is: 'HEIGHT LIMIT, 775 MICROMETERS', dy: -30, text: 'Height limit,\n775 micrometers' },
  15: { is: 'A PC MEMORY MODULE', y: 152 }, 17: { is: 'ONE HBM3E STACK', y: 262 }, 19: { is: 'ONE HBM4 STACK', y: 372 }
} };
