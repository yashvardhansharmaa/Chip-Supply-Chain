#!/usr/bin/env python3
"""The small pictures of the Suppliers first screen: pages/suppliers/pictures/<name>-f.webp and -f-d.webp, and field.json with their sizes.
Run it after a drawing named in pages/suppliers/field.js changes:  python3 qa/scripts/suppliers-pictures.py"""
import os, re, json
from PIL import Image
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..')); P = R + '/pages/suppliers/'; pics = P + 'pictures/'
HAND = ('hbm', 'pack')   # drawn for this size on 23 December 2026, after the makers' own pictures: left as they are
def plain(im):
    """the wine band of the bottles' labels in the brown of the glass: on the first screen red has one meaning"""
    import numpy as np
    a = np.asarray(im).astype(int).copy(); r, g, b = a[..., 0], a[..., 1], a[..., 2]; m = (r - g > 34) & (b >= g - 8); l = (r * 3 + g * 6 + b) // 10; a[..., 0][m] = np.clip(l * 13 // 10, 0, 255)[m]; a[..., 1][m] = l[m]; a[..., 2][m] = (l * 85 // 100)[m]; return Image.fromarray(a.astype('uint8'), 'RGBA')
rows = open(P + 'field.js', encoding='utf8').read(); names = re.findall(r"^  \['[a-z-]+', '[^']+', '[^']+', '([a-z-]+)'", rows, re.M); out = {}
for n in dict.fromkeys(names):
    if n in HAND: out[n] = list(Image.open(pics + n + '-f.webp').size); continue
    box = None
    for d in ('', '-d'):
        im = Image.open(pics + n + d + '.webp').convert('RGBA')
        box = box or im.getchannel('A').point(lambda a: 255 if a > 40 else 0).getbbox(); im = im.crop(box)   # both themes share one box
        if n == 'drum': im = plain(im)
        side = 300; k = min(1, side / max(im.size)); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
        im.save(pics + n + '-f' + d + '.webp', quality=88, method=6); out[n] = [im.width, im.height]
json.dump(out, open(P + 'field.json', 'w')); print(len(out), 'drawings,', sum(os.path.getsize(pics + n + '-f' + d + '.webp') for n in out for d in ('', '-d')) // 1024, 'KB for both themes')
