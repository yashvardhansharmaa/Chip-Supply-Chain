#!/usr/bin/env python3
"""A PDF's links to the site's own pages must open the site, not the preview they were printed from.

The PDFs are printed from a local preview (http://127.0.0.1:<port>/), and Chrome writes every link to another page of the
site as that preview's address: a chapter's link to another chapter came out as http://127.0.0.1:8823/foundries-and-fabs/,
which opens nothing on a reader's machine. On 28 Nov 2026 the sixteen chapter PDFs and the book carried 72 such links
(found while mocking in-text links). fix(path, site) rewrites each to the site's address and returns how many it changed.
build/pdf.py calls it on every PDF it writes. Run on files to repair ones already printed:

    /opt/anaconda3/bin/python3 build/pdf_links.py https://chipsupplychain.org/ dist/pdf/*.pdf

Nothing else in the file changes: the pages, the text, the outline and the metadata are copied as they are."""
import re, sys

LOCAL = re.compile(r'^https?://(127\.0\.0\.1|localhost|\[::1\])(:\d+)?/')

def fix(path, site):
    from pypdf import PdfReader, PdfWriter
    from pypdf.generic import TextStringObject, NameObject
    site = site.rstrip('/') + '/'
    r = PdfReader(path); w = PdfWriter(clone_from=r)
    n = 0
    for page in w.pages:
        for ref in (page.get('/Annots') or []):
            a = ref.get_object()
            act = a.get('/A')
            if a.get('/Subtype') != '/Link' or act is None: continue
            act = act.get_object()
            uri = act.get('/URI')
            if uri is None: continue
            new = LOCAL.sub(site, str(uri))
            if new != str(uri):
                act[NameObject('/URI')] = TextStringObject(new); n += 1
    if n:
        with open(path, 'wb') as f: w.write(f)
    return n

def local_links(path):
    """the links still pointing at a preview: (page, address), for a check"""
    from pypdf import PdfReader
    out = []
    for i, page in enumerate(PdfReader(path).pages):
        for ref in (page.get('/Annots') or []):
            a = ref.get_object(); act = a.get('/A')
            uri = act.get_object().get('/URI') if act is not None else None
            if uri is not None and LOCAL.match(str(uri)): out.append((i + 1, str(uri)))
    return out

if __name__ == '__main__':
    if len(sys.argv) < 3: sys.exit(__doc__)
    site, total = sys.argv[1], 0
    for p in sys.argv[2:]:
        n = fix(p, site); left = len(local_links(p)); total += n
        print('%-50s %3d links rewritten, %d left' % (p, n, left))
    print('total', total)
