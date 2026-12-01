/* Figure 06.1 on a phone (build/build.js phoneLabels reads this). A key is the label's place in the track,
   media/dep-etch-labels.json, and `is` is the film's own words there. Places are in the film's units (760 by 380).
   This film has no headline. "Film" and "Resist" sit in their bands in darker shades of the film's own colors, which
   were chosen for 5 px capitals. The phone film opens the gap between the two numbers by 13 units. */
module.exports = { labels: {
  1: { is: 'ONE SPOT ON THE WAFER', dx: 6.5, tone: 'wine pln' },                   // at night on a patch of the ground (styles.css .pln): the wafer stays light gray and the night's wine fades on it. 3 px right, so the patch clears the spot's mark by 3 px
  3: { is: 'ROUND', y: 33 }, 4: { is: 'STEPS TO MAKE ONE CHIP', y: 33 },             // 3 units lower, 6 px inside the frame's top
  5: { is: 'to', align: 'center', x: 625.5, m: false },                            // centered between the two numbers, in the label size
  7: { is: 'FILM', tone: { c: '#3c4852', cd: '#3c4852' } },
  // "Resist" sits centered in its band until the etch thins the band to 9 px. From then it sits over the first block, in the label gray
  8: { is: 'RESIST', y: 278.3, tone: { c: '#3a2600', cd: '#3a2600' }, then: [{ from: 12.7, y: 250, tone: '', plate: true }] },
  6: { is: 'SIA ESTIMATE, 2025', y: 98 },
  10: { is: 'STENCIL', x: 14 }
} };
