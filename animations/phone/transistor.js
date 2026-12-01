/* Figure 08.1 on a phone (build/build.js phoneLabels reads this). A key is the label's place in the track,
   media/transistor-labels.json, and `is` is the film's own words there. Places are in the film's units (760 by 420).
   The film's headline and its line are left out on a phone: the step tab and the caption say both. "Seen from above"
   stays, top left: no caption says it.
   "Gate on" and "Gate off" stay on the gate, in the film's ground color. */
module.exports = { heads: 'hide', labels: {
  0: { is: 'THE WHOLE CHIP', y: 392 },                                             // clear of the inset above it
  3: { is: 'Seen from above', keep: true, y: 62 },
  7: { is: 'IN ONE BLACKWELL GPU', y: 227, text: 'In one\nBlackwell GPU' },          // two lines: on one it ended 4 px from the frame
  15: { is: 'COVERED BY THE GATE', y: 227 }
} };
