#!/usr/bin/env python3
"""Draw the site's icons into build/assets/icons/: favicon.svg, favicon.ico (16, 32 and 48 px) and apple-touch-icon.png.

usage: python3 build/icons.py

The mark is "One chip" (chosen by the owner on 5 December 2026; it replaced the lowercase c on a garnet tile): a silicon
wafer seen from above, covered in chips, with one chip lit. White chips and one red chip (#f2184f) on an ink (#14181f)
tile. The master has 24 chips in rows of 2, 4, 6, 6, 4, 2 on a 512 grid: chips 48 square with corners of 12, 12 apart,
the tile's corners 116; the lit chip is in the second row, second from the right.

Every size is drawn on whole pixels, so no edge blurs. Below 24 px there is no room for 24 chips, so the icon is a second
drawing with 12 chips in rows of 2, 4, 4, 2, each two pixels square at 16 px. The SVG takes the 16 px drawing, because
browsers draw it at 16 px in a tab. The browser icons have rounded corners; the Apple icon fills its square, since iOS
rounds the corners itself. build/build.js copies the three files to the root of dist/.

The masthead, the footer, the PDFs' title blocks and the share cards draw the same 12-chip mark inline, on a 27-unit grid
(chips of 4, 1 apart, 4 from the edge), which is whole pixels at the masthead's 27 px: src/template.html,
build/masthead.js, build/modules/summary-brief.js, build/cards.py and build/assets/home-card/card.html.
"""
import io, os, struct
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'build', 'assets', 'icons')
INK, WHITE, LIT = '#14181f', '#ffffff', '#f2184f'
R24, LIT24 = [(2, 2), (1, 4), (0, 6), (0, 6), (1, 4), (2, 2)], (4, 1)  # (first column, chips) per row; the lit chip's (column, row)
R12, LIT12 = [(1, 2), (0, 4), (0, 4), (1, 2)], (2, 1)
TILE_RADIUS = 116 / 512  # the tile's corner radius, as a share of its side


def spec(size):
    """The whole-pixel drawing at `size`: (rows, chip, gap, first chip's x and y, chip's corner radius, lit chip)."""
    if size <= 20: return R12, 2 * size // 16, size // 16, 3 * size // 16, 0.4 * size / 16, LIT12
    if size == 48: return R24, 5, 1, 7, 1.25, LIT24
    best = None
    for d in range(max(2, round(size * 48 / 512) - 1), round(size * 48 / 512) + 2):
        for g in range(max(1, round(size * 12 / 512) - 1), round(size * 12 / 512) + 2):
            margin = size - (6 * d + 5 * g)
            if not size * 0.24 <= margin <= size * 0.40: continue
            err = abs(d / size - 48 / 512) * 4 + abs(g / size - 12 / 512) * 6 + (0.02 if margin % 2 else 0)
            if best is None or err < best[0]: best = (err, d, g, (margin + 1) // 2)
    _, d, g, x0 = best
    return R24, d, g, x0, d * 0.25, LIT24


def chips(size):
    rows, d, g, x0, r, lit = spec(size)
    for j, (first, n) in enumerate(rows):
        for i in range(first, first + n): yield x0 + i * (d + g), x0 + j * (d + g), d, r, (i, j) == lit


def rgb(h): return tuple(int(h[k:k + 2], 16) for k in (1, 3, 5)) + (255,)


def raster(size, rounded=True, ss=8):
    im = Image.new('RGBA', (size * ss, size * ss), (0, 0, 0, 0))
    dr = ImageDraw.Draw(im)
    if rounded: dr.rounded_rectangle([0, 0, size * ss - 1, size * ss - 1], radius=TILE_RADIUS * size * ss, fill=rgb(INK))
    else: dr.rectangle([0, 0, size * ss, size * ss], fill=rgb(INK))
    for x, y, d, r, lit in chips(size):
        dr.rounded_rectangle([x * ss, y * ss, (x + d) * ss - 1, (y + d) * ss - 1], radius=r * ss, fill=rgb(LIT if lit else WHITE))
    return im.resize((size, size), Image.LANCZOS)


def svg(size=16):
    body = ''.join(f'<rect x="{x}" y="{y}" width="{d}" height="{d}" rx="{r:g}" fill="{LIT if lit else WHITE}"/>' for x, y, d, r, lit in chips(size))
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {size} {size}">'
            f'<rect width="{size}" height="{size}" rx="{TILE_RADIUS * size:g}" fill="{INK}"/>{body}</svg>\n')


def ico(images):
    """A Windows icon holding one PNG per size (supported by every current browser)."""
    blobs = []
    for im in images:
        b = io.BytesIO(); im.save(b, 'PNG'); blobs.append(b.getvalue())
    head = struct.pack('<HHH', 0, 1, len(images))
    offset = 6 + 16 * len(images)
    entries = b''
    for im, blob in zip(images, blobs):
        w, h = im.size
        entries += struct.pack('<BBBBHHII', w % 256, h % 256, 0, 0, 1, 32, len(blob), offset)
        offset += len(blob)
    return head + entries + b''.join(blobs)


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for s in (16, 32, 48, 180):
        rows, d, g, x0, r, lit = spec(s)
        print(f'{s:3d} px: {sum(n for _, n in rows)} chips of {d} px, {g} apart, {x0} from the edge')
    open(os.path.join(OUT, 'favicon.svg'), 'w').write(svg(16))
    open(os.path.join(OUT, 'favicon.ico'), 'wb').write(ico([raster(s) for s in (16, 32, 48)]))
    raster(180, rounded=False).convert('RGB').save(os.path.join(OUT, 'apple-touch-icon.png'), optimize=True)
    for name in ('favicon.svg', 'favicon.ico', 'apple-touch-icon.png'):
        print(name, os.path.getsize(os.path.join(OUT, name)), 'bytes')
