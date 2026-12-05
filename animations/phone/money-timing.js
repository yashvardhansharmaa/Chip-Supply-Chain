/* Chapter 15's film on a phone (build/build.js phoneLabels reads this). A key is the label's place in the track,
   media/money-timing-labels.json, and `is` is the film's own words there. Places are in the film's units (760 by 420).
   The film's headline and its line are left out on a phone: the step tab and the caption say both.
   The four plates are 174 apart, and at a phone's size "Chips and buildings" and "Capacity online" are wider than that,
   so each is set on two lines, with its second line on the line the other two titles keep. The two names under the band
   keep the film's place: each is centered under its own length of the band and fits there. */
module.exports = { heads: 'hide', labels: {
  0: { is: 'Contract' }, 3: { is: 'Customers' },
  1: { is: 'Chips and buildings', y: 98, text: 'Chips and\nbuildings' },
  2: { is: 'Capacity online', y: 98, text: 'Capacity\nonline' },
  4: { is: 'Cloud company' }, 5: { is: 'AI lab' },
  16: { is: 'Cloud company' }, 17: { is: 'AI lab' }                                        // the same names in wine, set over the ink ones in the last step
} };
