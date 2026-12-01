/* Figure 11.1 on a phone (build/build.js phoneLabels reads this). A key is the label's place in the track,
   media/substrate-labels.json, and `is` is the film's own words there. Places are in the film's units (760 by 420).
   x and y set a new place, dx and dy shift a label that rides a moving part.
   The film's headline and its line are left out on a phone: the step tab and the caption say both. "Seen from the side"
   stays, top left: no caption says it. A name over its line is in the ink, as in the other films. */
module.exports = { heads: 'hide', labels: {
  4: { is: 'THE WHOLE PACKAGE', y: 384 },                                          // clear of the inset above it
  5: { is: 'CHIPS ON THEIR SILICON BASE', dy: -20, tone: 'ink' }, 6: { is: 'Connections packed tight', dy: -7 }, // a full line apart
  7: { is: 'CIRCUIT BOARD', x: 14, tone: 'ink' },
  8: { is: 'Wired in millimeters', x: 174 },                                       // right of "Circuit board", which is wider on a phone
  10: { is: 'Seen from the side', keep: true, y: 62 },
  19: { is: 'ON EACH SIDE OF THE CORE', y: 246, text: 'On each side\nof the core' },
  20: { is: 'AI PACKAGE, 2026', y: 176 }                                           // above the number: under it the line ran into the inset
} };
