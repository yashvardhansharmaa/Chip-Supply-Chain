/* Figure 04.1 on a phone: the labels that move, rewrap or are measures (build/build.js phoneLabels reads this).
   A key is the label's place in the track, media/litho-labels.json, and `is` is the film's own words there, so a scene
   edited later is caught at build. Places are in the film's units (760 by 420). m marks a measure.
   "Light" is three labels, since the light goes off while the wafer moves. "Film" and "Wafer" ride with the slice. */
module.exports = { labels: {
  0: { is: 'THE WHOLE WAFER, 300 MM ACROSS', align: 'right', x: 748, m: true },                        // ends at the wafer's right edge
  1: { is: 'FILM', y: 346 }, 2: { is: 'WAFER', y: 371 },                                                // a line each, beside the slice
  3: { is: 'STENCIL (MASK)', x: 354, y: 121, text: 'Stencil\n(mask)' },                                 // right of the stencil: its old place is where the measure bar lands
  4: { is: 'THIS PATCH', tone: 'wine ondisc' },                                                         // on the wafer's gray in both themes
  6: { is: 'LIGHT', y: 47 }, 10: { is: 'LIGHT', y: 47 }, 11: { is: 'LIGHT', y: 47 },
  7: { is: 'FOUR TIMES LARGER', align: 'right', x: 332, y: 76, m: true },                               // above its bar, clear of it
  8: { is: 'PRINTED SIZE', x: 197, y: 409, m: true },                                                   // under its bar: beside it the words met "Wafer"
  9: { is: '1 OF 97 PATCHES PRINTED', align: 'right', x: 748, m: true },                                // the count, clear of "Wafer"
  12: { is: 'PRINTED TO KEEP THE WAFER EVEN,', x: 122, y: 411, swatch: true, text: 'Printed to keep the wafer even, with no complete chip' }, // the edge key: one line along the foot of the frame
  13: { is: 'WITH NO COMPLETE CHIP', hide: true },                                                      // joined to the line above
  14: { is: 'THE PATTERN, LEFT IN THE FILM', y: 128, text: 'The pattern,\nleft in the film' }           // above the magnifier
} };
