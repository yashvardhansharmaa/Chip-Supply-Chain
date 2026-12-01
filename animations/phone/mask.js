/* Figure 05.1 on a phone (build/build.js phoneLabels reads this). A key is the label's place in the track,
   media/mask-labels.json, and `is` is the film's own words there. Places are in the film's units (760 by 420).
   The film's headline and its line are left out on a phone: the step tab and the caption say both. "Seen from the side"
   stays, top left: no caption says it. */
module.exports = { heads: 'hide', labels: {
  1: { is: 'MIRROR', x: 313.85 },                                                  // 1 px left of the film's place: 3 px from the mirror's bracket, 3.5 px from the inset's border
  4: { is: 'THE SCANNER', y: 396 },                                                // clear of the inset above it
  6: { is: 'Seen from the side', keep: true, y: 62 },
  11: { is: 'DARK PATTERN', y: 222, text: 'Dark\npattern' },                       // two lines: on one it ran into the number's line
  16: { is: 'IN THE MIRROR', y: 227 },
  21: { is: 'WAFERS', y: 416 },
  25: { is: 'ON WAFER AFTER WAFER', y: 227, text: 'On wafer\nafter wafer' },         // two lines: on one it ended 4 px from the frame
  28: { is: 'DUST', y: 251 }
} };
