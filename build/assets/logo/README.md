# One chip: the Chip Supply Chain logo

Chosen on 5 December 2026. A silicon wafer seen from above, covered in chips, with one chip lit.

## Files here
- `one-chip-ink.svg`: the logo (dark tile, white chips, one red). `one-chip-red.svg`: on red.
- `one-chip-ink-square.svg`, `one-chip-red-square.svg`: full squares, for places that crop or round the image themselves.
- `one-chip-mark-on-light.svg`, `one-chip-mark-on-dark.svg`: the mark with no tile.
- `one-chip-one-colour-ink.svg`, `one-chip-one-colour-white.svg`: one colour; the lit chip becomes an outline.

The site's own icons are drawn by `build/icons.py` (favicon.svg, favicon.ico, apple-touch-icon.png). The masthead, footer,
PDF title blocks and share cards draw the 12-chip mark inline on a 27-unit grid; `build/icons.py` lists the files.

## The drawing
- 24 chips in rows of 2, 4, 6, 6, 4, 2. The lit chip is in the second row, second from the right.
- On a 512 grid: chips 48 square with corners of 12, 12 apart; the tile's corners are 116.
- Below 24 px the logo is a second drawing with 12 chips (rows of 2, 4, 4, 2), so each chip is two whole pixels at 16 px. Every size up to 400 px is drawn on whole pixels.

## Colours
| | Hex |
|---|---|
| Ink (dark tile, dark chips) | `#14181F` |
| Red (red tile) | `#CE003B` |
| Lit chip on ink | `#F2184F` |
| White | `#FFFFFF` |

## Keep
- Clear space of one chip's width around the tile, and two around the mark when it has no tile.
- The lit chip in its place. One lit chip only.
- Don't stretch, tilt, outline or add a shadow. Don't recolour the chips.

## Not done yet
- No trademark register search. A wafer of chips seen from above is also the idea of TSMC's logo; the drawings differ, and a reviewer rated the risk low to moderate. A proper search is worth doing before printing or registering anything.
