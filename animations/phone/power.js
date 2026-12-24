/* Figure 14.1 on a phone (build/build.js phoneLabels reads this). A key is the label's place in the track,
   media/power-labels.json, and `is` is the film's own words there. Places are in the film's units (760 by 420).
   The film's headline and its line are left out on a phone: the step tab and the caption say both. Of the other pieces
   of small type, four keep the film's place and words. The rest move a little, rewrap or merge, and one takes a short
   leader, because "Substation" is wider than the gap between the pylon and the wall. */
module.exports = { heads: 'hide', labels: {
  8: { is: 'Cut open, with rows of racks inside', keep: true, y: 62 },                // the film's viewpoint note, top left: no caption says "cut open"
  2: { is: 'THE WHOLE DATA CENTER', align: 'right', x: 719, y: 393 },                    // ends at the inset's right edge
  3: { is: 'GRID', y: 148 },                                                             // above the pylon
  4: { is: 'SUBSTATION', align: 'right', x: 142, y: 324, lead: [98, 237, 98, 301] },     // below, with a leader to its box
  5: { is: 'DATA CENTER', y: 96 },                                                       // above the building's top left corner
  6: { is: 'RACK', y: 377 },
  9: { is: 'chips', hide: true },                                                        // joins the line under the number
  10: { is: 'AT ONE LARGE TRAINING SITE', y: 177, text: 'chips at one large\ntraining site' },
  14: { is: 'IN, AS POWER', y: 177 },
  18: { is: 'OUT, AS HEAT', y: 265 },
  19: { is: 'OUTDOOR', x: 404, y: 139, text: 'Outdoor\ncooler' },                        // above the cooler, over the warm pipe: under it the label ran into the inset
  20: { is: 'COOLER', hide: true },
  21: { is: 'Warm water out', x: 275, y: 202, text: 'Warm\nwater out' },                 // inside the loop, under the warm pipe
  22: { is: 'Water in, 45 °C', x: 275, y: 288, text: 'Water in,\n45 °C' }                // inside the loop, over the cool pipe and clear of it
} };
