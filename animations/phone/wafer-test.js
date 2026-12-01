/* Figure 12.1 on a phone (build/build.js phoneLabels reads this). A key is the label's place in the track,
   media/wafer-test-labels.json, and `is` is the film's own words there. Places are in the film's units (760 by 420).
   The film's headline and its line are left out on a phone: the step tab and the caption say both. */
module.exports = { heads: 'hide', labels: {
  0: { is: 'THE WAFER', y: 400 },
  6: { is: 'NEEDLES', dy: -8.6 },                                                  // 4 px up: an even step between the three part names
  13: { is: 'EVERY ANSWER RIGHT', y: 227 }, 16: { is: 'AN ANSWER WRONG', y: 227 },   // the line under each large word, a little lower
  21: { is: 'IN ONE ACCELERATOR', y: 250 },
  19: { is: 'IF ONE PIECE WERE BAD', y: 370 },
  20: { is: 'pieces', x: 520, y: 224 }                                             // under "A dozen": beside it the word ended 3 px from the frame, and nearer it touched the number
} };
