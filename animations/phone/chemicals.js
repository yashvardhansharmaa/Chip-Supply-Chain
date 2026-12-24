/* Figure 03.1 on a phone (build/build.js phoneLabels reads this). A key is the label's place in the track,
   media/chemicals-labels.json, and `is` is the film's own words there. Places are in the film's units (760 by 420).
   The film sets these labels larger than the others do, so they keep their places: each step's name sits 6 units higher,
   clear of the material's name under it, and the two lines under the test rounds are one label. */
module.exports = { labels: {
  0: { is: 'CLEAN', dy: -6, travel: 0.985 }, 1: { is: 'Hydrofluoric acid', travel: 0.985 },   // in the last step the loop slides 60 units left: these two stop just short of that, since a drum is wider than the bottle was,
  10: { is: 'POLISH', dy: -6, travel: 0.821 }, 11: { is: 'Polishing slurry', travel: 0.821 },  // and these two 5 px short, so each stays about 4 or 5 px inside the frame and clear of its drum and the ring
  2: { is: 'DEPOSIT', dy: -6 }, 4: { is: 'COAT', dy: -6 }, 6: { is: 'ETCH', dy: -6 }, 8: { is: 'METAL', dy: -6 },
  14: { is: 'NEW SUPPLIER', x: 747, y: 108, text: 'New\nsupplier' },                 // two lines over its bottle: on one line it read on from "Photoresist"
  15: { is: 'ROUNDS OF TESTS', x: 630, y: 254, text: 'Rounds of tests\nin the fab' }, 16: { is: 'IN THE FAB', hide: true }
} };
