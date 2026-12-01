/* Figure 14.2 on a phone (build/build.js phoneLabels reads this). A key is the label's place in the track,
   media/owners-labels.json, and `is` is the film's own words there. Places are in the film's units (760 by 420).
   The film's headline and its line are left out on a phone: the step tab and the caption say both.
   The phone film draws the developer's box 21 units wider, to the left (animations/owners.html, where A.labels is off),
   so "Developer" has air inside it. */
module.exports = { heads: 'hide', labels: {
  0: { is: 'Developer', x: 89.5 },                                                 // centered on the wider box
  1: { is: 'OWNS THE BUILDING', x: 89.5, y: 358, text: 'Owns\nthe building' },
  2: { is: 'Cloud company', y: 206.7 }, 3: { is: 'OWNS THE CHIPS', y: 235.7 },     // a full line apart, and clear of the red outline under them
  5: { is: 'RENTS', x: 668, y: 358, text: 'Rents\ncomputing time' }, 6: { is: 'COMPUTING TIME', hide: true },
  7: { is: 'Computing time', x: 556.3, y: 234, text: 'Computing\ntime' },                    // two lines: on one it ran over both boxes
  8: { is: 'Payments', y: 337 },
  12: { is: 'DATA CENTER', y: 371 }
} };
