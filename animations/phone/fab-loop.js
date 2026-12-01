/* Figure 08.2 on a phone (build/build.js phoneLabels reads this). A key is the label's place in the track,
   media/fab-loop-labels.json, and `is` is the film's own words there. Places are in the film's units (760 by 420).
   "Transistors" is 121 units wide at 11.5 px and 104 are free beside its bracket, so it is broken over two lines,
   "Transis-" and "tors", both inside the bracket (owner's ruling, 1 Dec 2026). It is the one hyphen in the films.
   The phone film sets the last readout 20 units further left and opens the gap between "1,000" and "1,500" by 9 units
   (animations/fab-loop.html, where A.labels is off). */
module.exports = { labels: {
  6: { is: 'Out, to be tested', x: 375.5 },                                        // a little left, 7.5 px clear of the readout's rule
  7: { is: 'ONE WAFER, CUT THROUGH', text: 'One wafer,\ncut through' },
  10: { is: 'Transistors', dy: -14, text: 'Transis-\ntors' },                      // two lines centered on the bracket, flush left with "Wiring"
  12: { is: 'STEPS TO MAKE ONE CHIP', x: 492 },                                    // 20 units left with its rule and numbers, so the line ends 6 px inside the frame
  13: { is: 'to', align: 'center', x: 611.9, m: false },                           // centered between the two numbers, in the label size
  14: { is: 'SIA ESTIMATE, 2025', x: 492, y: 116 }
} };
