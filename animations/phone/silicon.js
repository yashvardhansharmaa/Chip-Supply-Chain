/* Figure 02.1 on a phone (build/build.js phoneLabels reads this). A key is the label's place in the track,
   media/silicon-labels.json, and `is` is the film's own words there. Places are in the film's units (760 by 420).
   x and y set a new place, dx and dy shift a label that rides a moving part. This film has no headline. */
module.exports = { labels: {
  0: { is: 'QUARTZ ROCK', y: 388 }, 1: { is: 'PURE SILICON RODS', y: 388 },
  2: { is: 'MANY SMALL CRYSTALS', y: 66 },                                         // above the lens: under it the dotted leader ran through the words
  3: { is: 'parts per billion', x: 520, y: 122 },                                  // under the number: beside it the words ran off the frame
  4: { is: 'METAL IMPURITIES', y: 148 },
  5: { is: 'TURNING SLOWLY', align: 'right', x: 216, dy: 6 },                         // left of the turning seed, clear of the neck's label, its words centered on the spin mark (6 px inside the frame's top as it fades in)
  7: { is: 'ONE CRYSTAL,', y: 212, text: 'One crystal,\none pattern' }, 8: { is: 'ONE PATTERN', hide: true },
  10: { is: 'MELTING POINT, HOTTER THAN LAVA', y: 222, text: 'Melting point,\nhotter than lava' },
  11: { is: 'A THIN NECK, WHERE FLAWS', dx: -13, dy: -60, text: 'A thin neck,\nwhere flaws from\nthe seed stop' }, 12: { is: 'FROM THE SEED STOP', hide: true }, // three lines, the last one at the leader, which the phone film ends 13 units sooner
  13: { is: 'THIN DISCS', y: 302 },
  17: { is: 'ACROSS ONE FINISHED WAFER', y: 322, text: 'Across one\nfinished wafer' }
} };
