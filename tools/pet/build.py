#!/usr/bin/env python3
"""Build the homepage pet's assets from dsh-pet's VP9-alpha WebM clips.

Usage:
  python3 -I tools/pet/build.py --src /path/to/dsh-pet/dsh-pet/assets/webm [--only id1,id2] [--no-encode]

Reads tools/pet/clips.json, writes into assets/pet/:
  <id>.mp4        "stacked alpha" H.264: colour premultiplied over black on top, alpha matte below
  poster.webp     idle first frame with real alpha (crop A, same size as the A clips)
  manifest.json   clip table (also embedded into assets/js/pet.js between the MANIFEST markers,
                  so the page works from file:// where fetch is unavailable)

Needs ffmpeg/ffprobe with libvpx-vp9 (to decode the alpha channel) and libx264, plus python3 + Pillow + numpy.
To add a clip: put a line in clips.json, run this script, done.
"""
import argparse, json, os, re, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.abspath(os.path.join(HERE, '..', '..'))
OUT = os.path.join(SITE, 'assets', 'pet')
PET_JS = os.path.join(SITE, 'assets', 'js', 'pet.js')


def even(v):
    return int(round(v / 2.0)) * 2


def encode(src, dst, win, scale, crf, trim):
    w, h, x, y = win['w'], win['h'], win['x'], win['y']
    sw, sh = even(w * scale), even(h * scale)
    pre = f'trim=start=0:end={trim},setpts=PTS-STARTPTS,' if trim else ''
    fg = (f'[0:v]{pre}format=rgba,crop={w}:{h}:{x}:{y},scale={sw}:{sh}:flags=lanczos,format=rgba,'
          f"lutrgb=a='if(lte(val\\,2)\\,0\\,val)',split[c][m];"
          f'[c]premultiply=inplace=1,format=gbrp[cp];[m]alphaextract,format=gbrp[mp];'
          f'[cp][mp]vstack=inputs=2,'
          f'scale=out_color_matrix=bt709:out_range=tv:flags=bicubic+accurate_rnd+full_chroma_int,format=yuv420p[v]')
    cmd = ['ffmpeg', '-v', 'error', '-y', '-c:v', 'libvpx-vp9', '-i', src, '-filter_complex', fg, '-map', '[v]',
           '-an', '-r', '24', '-c:v', 'libx264', '-preset', 'veryslow', '-tune', 'animation', '-crf', str(crf),
           '-profile:v', 'high', '-g', '240', '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
           '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
           '-map_metadata', '-1', dst]
    subprocess.run(cmd, check=True)
    return sw, sh


def duration(path):
    out = subprocess.run(['ffprobe', '-v', 'error', '-count_frames', '-select_streams', 'v:0',
                          '-show_entries', 'stream=nb_read_frames', '-of', 'csv=p=0', path],
                         capture_output=True, text=True, check=True).stdout.strip()
    return int(out) / 24.0


def poster(src, dst, win, scale):
    import numpy as np
    from PIL import Image
    w, h, x, y = win['w'], win['h'], win['x'], win['y']
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-c:v', 'libvpx-vp9', '-i', src, '-frames:v', '1',
                          '-vf', f'crop={w}:{h}:{x}:{y}', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'],
                         capture_output=True, check=True).stdout
    a = np.frombuffer(raw, np.uint8).reshape(h, w, 4).copy()
    a[a[..., 3] <= 2] = 0
    # resize in premultiplied space so edges do not pick up dark fringes
    f = a.astype(np.float32) / 255.0
    f[..., :3] *= f[..., 3:4]
    img = Image.fromarray((f * 255 + 0.5).astype(np.uint8), 'RGBa').resize((even(w * scale), even(h * scale)), Image.LANCZOS)
    img = img.convert('RGBA')
    img.save(dst, 'WEBP', quality=90, alpha_quality=100, method=6)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--src', required=True, help='folder with the dsh-pet .webm clips')
    ap.add_argument('--only', default='')
    ap.add_argument('--no-encode', action='store_true')
    a = ap.parse_args()
    cfg = json.load(open(os.path.join(HERE, 'clips.json'), encoding='utf-8'))
    scale, crf, wins = cfg['scale'], cfg['crf'], cfg['windows']
    only = set(filter(None, a.only.split(',')))
    os.makedirs(OUT, exist_ok=True)
    # one canvas covers the widest window; every window shares the centre line x=320 and the top y
    wide = max(wins.values(), key=lambda v: v['w'])
    canvas = {'w': even(wide['w'] * scale), 'h': even(wide['h'] * scale)}
    stage_win = wins['A']
    clips = []
    for c in cfg['clips']:
        src = os.path.join(a.src, c['src'] + '.webm')
        dst = os.path.join(OUT, c['id'] + '.mp4')
        win = wins[c['window']]
        if not a.no_encode and (not only or c['id'] in only):
            encode(src, dst, win, scale, crf, c['trim'])
            print('encoded', c['id'], os.path.getsize(dst), flush=True)
        sw, sh = even(win['w'] * scale), even(win['h'] * scale)
        clips.append({
            'id': c['id'], 'file': c['id'] + '.mp4', 'role': c['role'], 'weight': c['weight'], 'loop': c['loop'],
            'dur': round(duration(dst), 3), 'bytes': os.path.getsize(dst),
            'w': sw, 'h': sh,                                   # frame size (video is w x 2h)
            'x': round((win['x'] - wide['x']) * scale),         # placement inside the canvas
            'y': round((win['y'] - wide['y']) * scale),
            'window': c['window'],
        })
    if not a.no_encode and (not only or 'idle' in only):
        idle = next(c for c in cfg['clips'] if c['role'] == 'idle')
        poster(os.path.join(a.src, idle['src'] + '.webm'), os.path.join(OUT, 'poster.webp'), wins[idle['window']], scale)
    manifest = {
        'canvas': canvas,
        # where the stage (= window A, the poster's box) sits inside the canvas, in canvas pixels
        'stage': {'x': round((stage_win['x'] - wide['x']) * scale), 'y': 0,
                  'w': even(stage_win['w'] * scale), 'h': even(stage_win['h'] * scale)},
        'feetY': round(329 * scale), 'poster': 'poster.webp',
        'alpha': {'low': 6 / 255.0},
        'clips': clips,
    }
    json.dump(manifest, open(os.path.join(OUT, 'manifest.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    # embed a compact copy into pet.js
    slim = dict(manifest)
    slim['clips'] = [{k: c[k] for k in ('id', 'file', 'role', 'weight', 'loop', 'dur', 'w', 'h', 'x', 'y')} for c in clips]
    js = open(PET_JS, encoding='utf-8').read()
    block = '/*MANIFEST-START*/' + json.dumps(slim, ensure_ascii=False, separators=(',', ':')) + '/*MANIFEST-END*/'
    js2, n = re.subn(r'/\*MANIFEST-START\*/.*?/\*MANIFEST-END\*/', lambda m: block, js, flags=re.S)
    if n != 1:
        sys.exit('pet.js: MANIFEST markers not found (expected exactly one block)')
    open(PET_JS, 'w', encoding='utf-8').write(js2)
    total = sum(c['bytes'] for c in clips) + os.path.getsize(os.path.join(OUT, 'poster.webp'))
    print('clips', len(clips), 'total bytes', total)


if __name__ == '__main__':
    main()
