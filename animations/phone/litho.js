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
  9: { is: 'THE PATTERN, LEFT IN THE FILM', align: 'right', x: 250, y: 262, text: 'The pattern,\nleft in the film' }, // left of the magnifier, where the light was
  10: { is: '1 OF 97 PATCHES PRINTED', m: true },                                                       // the count
  11: { is: 'PRINTED TO KEEP THE WAFER EVEN;', align: 'right', x: 415, y: 258.6, swatch: 'right', text: 'Printed to keep\nthe wafer even,\nwith no complete chip' }, // the edge key: three lines flush right against the wafer, its swatch beside the edge patches (one clause, no semicolon), 12 px under "Lens" so it does not read as its next line
  12: { is: 'NO COMPLETE CHIP', hide: true }                                                            // joined to the line above
} };
