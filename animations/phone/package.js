/* Figure 10.1 on a phone (build/build.js phoneLabels reads this). A key is the label's place in the track,
   media/package-labels.json, and `is` is the film's own words there. Places are in the film's units (760 by 420).
   This film has no headline. Each part's line wraps onto two lines, so the four entries are spread down the frame, each
   still at the end of its own leader. */
module.exports = { labels: {
  8: { is: 'ONE AI ACCELERATOR', y: 34 },
  6: { is: 'Eight memory stacks', y: 66 }, 7: { is: 'Hold model weights and working data', y: 96, text: 'Hold model weights\nand working data' },
  4: { is: 'Two logic chips', y: 164 }, 5: { is: 'Do the calculating', y: 194 },
  2: { is: 'Interposer', y: 232 }, 3: { is: 'Fine wiring that joins what sits on top', y: 262, text: 'Fine wiring that joins\nwhat sits on top' },
  0: { is: 'Package base', y: 330 }, 1: { is: 'Connects the part to the circuit board', y: 360, text: 'Connects the part\nto the circuit board' }
} };
