/* Figure 01.1 on a phone (build/build.js phoneLabels reads this). A key is the label's place in the track,
   media/chip-design-labels.json, and `is` is the film's own words there. Places are in the film's units (760 by 420).
   The film's headline and its line are left out on a phone: the step tab and the caption say both.
   The phone film sets the number 34 units higher than the desktop film and the dial 11 left and 13 lower
   (animations/chip-design.html, where A.labels is off), so the column has room for the lines below. */
module.exports = { heads: 'hide', labels: {
  0: { is: 'THE WHOLE CHIP', y: 390 },                                             // clear of the inset above it
  1: { is: 'DESIGN', y: 399 }, 2: { is: 'STENCILS', y: 399 }, 3: { is: 'FACTORY', y: 399 },
  10: { is: 'switches', x: 520, y: 192 },                                          // under the number: beside it the word ran off the frame
  11: { is: 'EACH ONE PLACED AND WIRED', y: 220, text: 'Each one placed\nand wired' },
  // on a patch of the ground, as in the film, so they read over the cells. The first stands over its register, clear of the wire that the signal crosses, and
  // 13 and 24 stand clear of the ring that shows the time left
  12: { is: 'REGISTER', plate: true, x: 77, y: 137 }, 13: { is: 'REGISTER', plate: true, x: 221 },
  16: { is: 'billionth of a second', y: 144, text: 'billionth\nof a second' },     // two lines beside the number
  17: { is: 'THE LENGTH OF ONE TICK', y: 204, text: 'The length\nof one tick' },    // two lines, so each ends 6 px inside the frame
  18: { is: 'TIME LEFT IN THE TICK', x: 537, y: 265 },                             // beside the dial, where the phone film draws it
  21: { is: 'LATE', plate: true }, 24: { is: 'IN TIME', plate: true, x: 231 },
  27: { is: 'DESIGN', y: 399 }, 28: { is: 'STENCILS', y: 399 }, 29: { is: 'FACTORY', y: 399 }
} };
