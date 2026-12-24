/* Figure 04.1 on a phone: the labels that move, rewrap or are measures (build/build.js phoneLabels reads this).
   A key is the label's place in the track, media/litho-labels.json, and `is` is the film's own words there, so a scene
   edited later is caught at build. Places are in the film's units (760 by 420). m marks a measure. */
module.exports = { labels: {
  0: { is: 'THE WHOLE WAFER, 300 MM ACROSS', align: 'right', x: 748, m: true },                        // ends at the wafer's right edge
  3: { is: 'STENCIL (MASK)', x: 330, y: 121, text: 'Stencil\n(mask)' },                                 // right of the stencil: its old place is where the measure bar lands
  4: { is: 'THIS PATCH', tone: 'wine ondisc' },                                                         // on the wafer's gray in both themes
  6: { is: 'LIGHT', y: 47 },
  7: { is: 'FOUR TIMES LARGER', align: 'right', x: 308, y: 76, m: true },                               // above its bar, clear of it
  8: { is: 'PRINTED SIZE', m: true },
  9: { is: '1 OF 97 PATCHES PRINTED', m: true },                                                        // the count
  10: { is: 'PRINTED TO KEEP THE WAFER EVEN,', x: 122, y: 411, swatch: true, text: 'Printed to keep the wafer even, with no complete chip' }, // the edge key: one line along the foot of the frame, clear of the magnifier that comes with the wash
  11: { is: 'WITH NO COMPLETE CHIP', hide: true },                                                      // joined to the line above
  12: { is: 'THE PATTERN, LEFT IN THE FILM', align: 'right', x: 250, y: 262, text: 'The pattern,\nleft in the film' } // left of the magnifier, where the light was
} };
