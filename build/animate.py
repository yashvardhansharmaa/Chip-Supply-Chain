#!/usr/bin/env python3
"""Render an explainer animation (animations/<name>.html) to the site's media files.

usage: python3 build/animate.py <name> [--fps 24] [--gif] [--themes light,dark]
       python3 build/animate.py <name> --phone [--labels-only] [--themes light,dark]
       python3 build/animate.py --print-stills [<name> ...]

For each theme it writes media/<name>-<theme>.mp4, a first-frame poster media/<name>-<theme>-start.jpg and a
last-frame still media/<name>-<theme>-end.jpg (the poster for reduced motion). The light theme also writes the print
still, media/<name>-print-end.jpg: the same last frame with the site's paper ground (246, 247, 241) taken to white, each
channel scaled by 255 over the ground's value, so on a white PDF page the drawing sits on the page and not in a grey
panel (build.js points img.anim-print at it; the screen never loads it). A scene whose last frame has put away what the
film explains names a better moment for paper with A.start({ print: 9.4 }) (litho). It also writes media/<name>.json with
the duration and the steps, which build.js turns into the step list and captions under the video.
--print-stills writes only the print stills, from the light last-frame stills already in media/ (every animation, or
the names given), without rendering the video again.
--gif also writes qa/explainer-gifs/<name>-<theme>.gif for sharing outside the site.
--phone writes the phone film and nothing else (the desktop files, the print still and media/<name>.json are left as
they are): media/<name>-nolabels-<theme>.mp4 with its two stills, the same scene opened with ?labels=off, so every piece of
type under 24 px is left out, and media/<name>-labels.json, the label track: every fillText the scene makes with labels on
(words, place, opacity and color, ten samples a second, in both themes). The page sets those labels itself on a phone, at
a size a reader can read (build.js writes them from the track and animations/phone/<name>.json, app.js keeps them in time).
A scene edited later needs both rendered again: run it without --phone, then with it. --phone --labels-only rewrites
the track alone, without rendering the film.
Frames are drawn at exact times with window.draw(t), so the result does not depend on machine speed.
Run it alone: it starts its own headless Chrome on DevTools port 9412.
"""
import base64, json, os, re, shutil, subprocess, sys, time, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
args = sys.argv[1:]
media = os.path.join(ROOT, 'media'); os.makedirs(media, exist_ok=True)
GROUND = (246, 247, 241)  # the light theme's paper, PAL.bg in animations/*.html

def print_still(src, dst):
    """the last frame for paper: the light ground taken to white, channel by channel, everything darker scaled with it"""
    lut = ':'.join(f"{c}='clip(val*255/{g},0,255)'" for c, g in zip('rgb', GROUND))
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', src, '-vf', 'format=rgb24,lutrgb=' + lut, '-q:v', '3', dst], check=True)

if args and args[0] == '--print-stills':
    names = args[1:] or sorted(f[:-5] for f in os.listdir(media) if f.endswith('.json'))
    for n in names:
        scene = os.path.join(ROOT, 'animations', n + '.html')
        if os.path.exists(scene) and re.search(r"A\.start\(\{[^}]*\bprint:", open(scene, encoding='utf8').read()):
            print(f'{n}: prints a moment of its own, so render the film to change it'); continue
        src = os.path.join(media, n + '-light-end.jpg')
        if not os.path.exists(src): sys.exit(f'no {src}: render the animation first (python3 build/animate.py {n})')
        print_still(src, os.path.join(media, n + '-print-end.jpg'))
        print(f'{n}-print-end.jpg {os.path.getsize(os.path.join(media, n + "-print-end.jpg")) // 1024} KB')
    sys.exit(0)

import websocket  # websocket-client
name = args[0]
def opt(k, d):
    return type(d)(args[args.index(k) + 1]) if k in args else d
fps = opt('--fps', 24)
themes = opt('--themes', 'light,dark').split(',')
page = os.path.join(ROOT, 'animations', name + '.html')
chrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
port = opt("--port", 9412)  # --port lets two renders run side by side

phone = '--phone' in args
stem = name + ('-nolabels' if phone else '')

def chrome_page(url, tag):
    """one headless Chrome on the page: returns (proc, profile, send, ev) once the scene says it is ready"""
    profile = f'/tmp/cp-anim-profile-{os.getpid()}-{tag}'
    proc = subprocess.Popen([chrome, '--headless=new', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check',
                             f'--remote-debugging-port={port}', f'--user-data-dir={profile}', 'about:blank'],
                            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        for _ in range(60):
            try: targets = json.load(urllib.request.urlopen(f'http://127.0.0.1:{port}/json/list')); break
            except Exception: time.sleep(0.2)
        pg = next(t for t in targets if t['type'] == 'page')
        ws = websocket.create_connection(pg['webSocketDebuggerUrl'], suppress_origin=True)
        mid = [0]
        def send(method, params=None):
            mid[0] += 1; ws.send(json.dumps({'id': mid[0], 'method': method, 'params': params or {}}))
            while True:
                msg = json.loads(ws.recv())
                if msg.get('id') == mid[0]: return msg.get('result', {})
        def ev(expr):
            return send('Runtime.evaluate', {'expression': expr, 'returnByValue': True, 'awaitPromise': True}).get('result', {}).get('value')
        send('Page.enable'); send('Page.navigate', {'url': url})
        for _ in range(300):
            if ev('window.READY === true'): break
            time.sleep(0.1)
        else: raise SystemExit('page never set window.READY')
    except BaseException:
        stop_chrome(proc, profile); raise
    return proc, profile, send, ev

def stop_chrome(proc, profile):
    proc.terminate()
    try: proc.wait(timeout=5)
    except Exception: proc.kill()
    shutil.rmtree(profile, ignore_errors=True)

# every fillText of one pass over the scene, ten samples a second up to the hold: [t, words, x, y, font, color, align, baseline, alpha, scale, turn]
RECORD = """(() => { const rec = []; let T = 0; const P = CanvasRenderingContext2D.prototype, ft = P.fillText;
  P.fillText = function (s, x0, y0) { const m = this.getTransform();
    rec.push([T, String(s), +((m.a * x0 + m.c * y0 + m.e) / 2).toFixed(2), +((m.b * x0 + m.d * y0 + m.f) / 2).toFixed(2), this.font, this.fillStyle, this.textAlign, this.textBaseline, +this.globalAlpha.toFixed(3), +(m.a / 2).toFixed(3), +m.b.toFixed(3)]);
    return ft.apply(this, arguments); };
  const n = Math.round((window.DURATION - window.FADE) * 10); for (let k = 0; k <= n; k++) { T = k / 10; window.draw(T); }
  P.fillText = ft; window.draw(0); return rec; })()"""

def record(theme):
    proc, profile, send, ev = chrome_page(f'file://{page}?theme={theme}', 'track-' + theme)
    try: return ev(RECORD), ev('window.SIZE'), ev('window.DURATION'), ev('window.FADE')
    finally: stop_chrome(proc, profile)

def label_tracks(rec):
    """one track per label: the same face at the same place from one sample to the next (its words may change, as a count
    does), or the same words a short way off (a label that rides a moving part). Type of 24 px and over stays in the film."""
    by_t = {}
    for r in rec:
        if float(r[4].split('px')[0].split(' ')[-1]) < 24: by_t.setdefault(r[0], []).append(r)
    out, live = [], []
    for t in sorted(by_t):
        used, nxt = [], []
        for r in by_t[t]:
            sig = (r[4], r[6], r[7]); best, bd = None, 1e9
            for tr in live:
                if any(tr is u for u in used) or tr['sig'] != sig: continue
                d = ((tr['x'] - r[2]) ** 2 + (tr['y'] - r[3]) ** 2) ** 0.5
                # a label that rides a fast part can jump far in a tenth of a second: it is still the same label if no other shows those words
                reach = 150 if sum(1 for q in live if q['sig'] == sig and q['s'] == r[1]) == 1 and sum(1 for q in by_t[t] if (q[4], q[6], q[7]) == sig and q[1] == r[1]) == 1 else 30
                if d >= 0.06 and not (tr['s'] == r[1] and d < reach): continue
                d += 0 if tr['s'] == r[1] else 0.03  # two labels cross-fading in one place: each keeps its own words
                if d < bd: best, bd = tr, d
            if best is None:
                best = {'sig': sig, 'font': r[4], 'align': r[6], 'base': r[7], 'scale': r[9], 'turn': r[10], 'keys': []}; out.append(best)
            used.append(best); best['x'], best['y'], best['s'] = r[2], r[3], r[1]
            best['keys'].append([r[0], r[8], r[1], r[2], r[3], r[5]]); nxt.append(best)
        live = nxt
    return [tr for tr in out if max(k[1] for k in tr['keys']) > 0.02]

def write_track():
    (light, size, dur, fade), (dark, _, _, _) = record('light'), record('dark')
    lt, dk = label_tracks(light), label_tracks(dark)
    if len(lt) != len(dk) or any(len(a['keys']) != len(b['keys']) for a, b in zip(lt, dk)):
        sys.exit(f'{name}: the light and dark scenes do not draw the same labels, so the track cannot pair their colors')
    labels = []
    for a, b in zip(lt, dk):
        words, colors, keys = [], [], []
        for ka, kb in zip(a['keys'], b['keys']):
            if ka[2] not in words: words.append(ka[2])
            c = [ka[5], kb[5]]
            if c not in colors: colors.append(c)
            keys.append([ka[0], ka[1], words.index(ka[2]), ka[3], ka[4], colors.index(c)])
        # keep a sample only where something changes, with the sample on each side of the change
        same = lambda p, q: p[1:] == q[1:] and abs(q[0] - p[0]) < 0.11
        kept = [k for i, k in enumerate(keys) if i == 0 or i == len(keys) - 1 or not same(keys[i - 1], k) or not same(k, keys[i + 1])]
        labels.append({'font': a['font'], 'align': a['align'], 'base': a['base'], 'scale': a['scale'], 'turn': a['turn'], 'words': words, 'colors': colors, 'keys': kept})
    out = {'name': name, 'W': size[0] // 2, 'H': size[1] // 2, 'duration': dur, 'fade': fade, 'labels': labels}
    json.dump(out, open(os.path.join(media, name + '-labels.json'), 'w'), separators=(',', ':'))
    print(f'{name}-labels.json: {len(labels)} labels, {os.path.getsize(os.path.join(media, name + "-labels.json")) / 1e3:.1f} KB')

def run_theme(theme):
    frames = os.path.join('/tmp', f'cp-anim-{name}-{theme}-{os.getpid()}'); shutil.rmtree(frames, ignore_errors=True); os.makedirs(frames)
    proc, profile, send, ev = chrome_page(f'file://{page}?theme={theme}' + ('&labels=off' if phone else ''), theme)
    try:
        w, h = ev('window.SIZE'); dur = ev('window.DURATION'); fade = ev('window.FADE'); steps = ev('window.STEPS')
        send('Emulation.setDeviceMetricsOverride', {'width': w, 'height': h, 'deviceScaleFactor': 1, 'mobile': False})
        n = int(round(dur * fps))
        for i in range(n):
            ev(f'window.draw({i / fps})')
            shot = send('Page.captureScreenshot', {'format': 'png'})
            open(os.path.join(frames, f'f{i:04d}.png'), 'wb').write(base64.b64decode(shot['data']))
        ev(f'window.draw({dur - fade - 0.001})')
        open(os.path.join(frames, 'end.png'), 'wb').write(base64.b64decode(send('Page.captureScreenshot', {'format': 'png'})['data']))
        at = ev('window.PRINT')
        if at is not None:
            ev(f'window.draw({at})')
            open(os.path.join(frames, 'print.png'), 'wb').write(base64.b64decode(send('Page.captureScreenshot', {'format': 'png'})['data']))
    finally:
        stop_chrome(proc, profile)
    pat = os.path.join(frames, 'f%04d.png')
    base = os.path.join(media, f'{stem}-{theme}')
    # convert with the BT.709 matrix and tag it: browsers read untagged HD video as BT.709, and a BT.601 file shows a color cast
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(fps), '-i', pat, '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
                    '-c:v', 'libx264', '-preset', 'slow', '-tune', 'animation', '-crf', str(opt('--crf', 20)), '-colorspace', 'bt709', '-color_primaries', 'bt709',
                    '-color_trc', 'bt709', '-color_range', 'tv', '-movflags', '+faststart', base + '.mp4'], check=True)
    for src, dst in ((os.path.join(frames, 'f0000.png'), base + '-start.jpg'), (os.path.join(frames, 'end.png'), base + '-end.jpg')):
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', src, '-q:v', '3', dst], check=True)
    if theme == 'light' and not phone:
        print_still(os.path.join(frames, 'end.png' if at is None else 'print.png'), os.path.join(media, f'{name}-print-end.jpg'))
    if '--gif' in args:
        gdir = os.path.join(ROOT, 'qa', 'explainer-gifs'); os.makedirs(gdir, exist_ok=True)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(fps), '-i', pat, '-vf',
                        'scale=iw/2:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=160[p];[b][p]paletteuse=dither=sierra2_4a',
                        '-loop', '0', os.path.join(gdir, f'{name}-{theme}.gif')], check=True)
    shutil.rmtree(frames, ignore_errors=True)
    print(f'{stem}-{theme}: {n} frames, {w}x{h}, mp4 {os.path.getsize(base + ".mp4") / 1e6:.2f} MB')
    return {'duration': dur, 'fade': fade, 'width': w // 2, 'height': h // 2, 'steps': [{'k': s['k'], 't0': s['t0'], 'cap': s['cap']} for s in steps]}

meta = None
if phone and '--labels-only' in args:  # the label track alone, after a change to a scene's words that leaves the drawing as it was
    write_track(); sys.exit(0)
for th in themes:
    m = run_theme(th); meta = meta or m
if phone:
    write_track(); sys.exit(0)
json.dump(meta, open(os.path.join(media, name + '.json'), 'w'), indent=1)
print('wrote', os.path.join('media', name + '.json'))
