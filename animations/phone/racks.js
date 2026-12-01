/* Figure 13.1 on a phone (build/build.js phoneLabels reads this). A key is the label's place in the track,
   media/racks-labels.json, and `is` is the film's own words there. Places are in the film's units (760 by 420).
   This film has no headline. The two entries of the key wrap onto more lines on a phone, so the phone film draws their
   swatches at 186 and 310 (animations/racks.html, where A.labels is off) and the entries sit beside them here. */
module.exports = { labels: {
  3: { is: 'Four chips on each', y: 126, text: 'Four chips\non each' },
  7: { is: 'Pass data between chips', y: 224, text: 'Pass data\nbetween chips' },
  5: { is: 'IN EACH RACK, ONE COMPUTER', y: 122, text: 'In each rack,\none computer' },
  8: { is: 'Copper wire', y: 192 }, 9: { is: 'Inside a rack', y: 220 }, 10: { is: 'Reaches only a few meters', y: 248, text: 'Reaches only\na few meters' },
  12: { is: 'Light in glass fiber', y: 316 }, 13: { is: 'Between racks', y: 344 }, 14: { is: 'Reaches much farther', y: 372, text: 'Reaches\nmuch farther' },
  0: { is: 'RACKS OF CHIPS', y: 330 }, 1: { is: 'NETWORK SWITCHES', align: 'right', x: 467, y: 330 },                     // ends at the switch rack's right edge, clear of the key's swatch
  16: { is: 'Turn the signal into light, at each end of a fiber', x: 122, y: 374, text: 'Turn the signal into light,\nat each end of a fiber' } // beside "Lasers": under it the two lines ran off the frame
} };
