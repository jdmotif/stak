"""Finds the shirt on a model's photo, so the studio can give it another color:

python3 mockup/prepare/shirt.py id ... --models folder [--sheet check.jpg]

Reads dist/mockup-model-{id}.webp and the corners of the print in mockup/models.js, and writes dist/mockup-shirt-{id}.webp:
white is shirt, black is everything else, and the edges are soft. It runs on this computer and uploads nothing.
Needs: pip install onnxruntime opencv-python-headless numpy pillow pymatting
The folder holds three files from https://github.com/danielgatis/rembg/releases/tag/v0.0.0:
u2net_cloth_seg.onnx, sam_vit_b_01ec64.encoder.onnx and sam_vit_b_01ec64.decoder.onnx (about 550 MB together, not in the repository).

Always look at the result with --sheet. When a part is missing or too much is taken, correct one id at a time with
--add "x,y x,y x,y" or --remove "x,y x,y x,y": the corners of an area on a photo 1000 wide. Both can be repeated.
"""
import argparse
import re
from pathlib import Path

import cv2
import numpy as np
import onnxruntime
from PIL import Image
from pymatting import estimate_alpha_cf

ROOT = Path(__file__).resolve().parents[2]
W, H = 960, 1200
SAM_W, SAM_H = 1024, 684


def soft(x, sigma):
    return cv2.GaussianBlur(x.astype(np.float32), (0, 0), sigma)


def corners(name):
    line = re.search(r"\{id:'" + name + r"'.*?quad:\[\[(.*?)\]\]", (ROOT / 'mockup/models.js').read_text(encoding='utf8'))
    if not line:
        raise SystemExit('There is no model called ' + name)
    return np.array([[float(v) for v in p.split(',')] for p in line[1].split('],[')]) * W / 1000


def find(photo, quad, cloth, encoder, decoder):
    """A rough clothing map says where the top is, and SAM draws its exact shape."""
    x = cv2.resize(photo, (768, 768), interpolation=cv2.INTER_AREA).astype(np.float32) / 127.5 - 1
    p = cloth.run(['output'], {'input': x.transpose(2, 0, 1)[None]})[0][0]
    p = np.exp(p - p.max(0))
    p /= p.sum(0)
    rough = cv2.resize(p[1] + p[3], (W, H)) > .5
    _, parts, stats, _ = cv2.connectedComponentsWithStats(rough.astype(np.uint8))
    cx, cy = quad.mean(0).astype(int)
    part = parts[cy, cx]
    if not part:
        raise SystemExit('No shirt was found at the print area')
    x0, y0, w, h = stats[part][:4]
    left, top, right, bottom = max(0, x0 - 60), max(0, y0 - 60), min(W, x0 + w + 60), min(H, y0 + h + 60)
    k = min(SAM_H / (bottom - top), SAM_W / (right - left))
    view = cv2.resize(photo[top:bottom, left:right], None, fx=k, fy=k, interpolation=cv2.INTER_AREA)[:SAM_H, :SAM_W]
    canvas = np.zeros((SAM_H, SAM_W, 3), np.float32)
    canvas[:view.shape[0], :view.shape[1]] = view
    inner = np.argwhere(cv2.erode((parts == part).astype(np.uint8), np.ones((41, 41))))[:, ::-1]
    inner = inner[np.random.default_rng(1).choice(len(inner), 6, False)]
    points = np.vstack([quad, inner, [[x0, y0], [x0 + w, y0 + h]]])
    labels = [1] * (len(points) - 2) + [2, 3]
    say = {'image_embeddings': encoder.run(None, {'input_image': canvas})[0],
           'point_coords': ((points - [left, top]) * k)[None].astype(np.float32), 'point_labels': np.array([labels], np.float32),
           'mask_input': np.zeros((1, 1, 256, 256), np.float32), 'has_mask_input': np.zeros(1, np.float32),
           'orig_im_size': np.array([SAM_H, SAM_W], np.float32)}
    for _ in range(2):
        shape, _, low = decoder.run(None, say)
        say.update(mask_input=low[:, :1], has_mask_input=np.ones(1, np.float32))
    out = np.full((H, W), -9, np.float32)
    out[top:bottom, left:right] = cv2.resize(shape[0, 0][:view.shape[0], :view.shape[1]], (right - left, bottom - top))
    return soft(out, 1.5) > 0


def tidy(mask):
    """Leaves out loose specks and closes pinholes."""
    mask = mask.astype(np.uint8)
    for value, least in ((1, max(500, mask.sum() * .012)), (0, 250)):
        _, parts, stats, _ = cv2.connectedComponentsWithStats((mask == value).astype(np.uint8))
        for i in range(1, len(stats)):
            if stats[i][4] < least:
                mask[parts == i] = 1 - value
    return (soft(mask, 2.2) > .5).astype(np.uint8)


def edges(photo, mask):
    """Works out how much of each edge pixel is shirt."""
    ring = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))
    inside, outside = cv2.erode(mask, ring, borderValue=1) > 0, cv2.dilate(mask, ring) == 0
    known = np.full(mask.shape, .5)
    known[inside], known[outside] = 1, 0
    alpha = estimate_alpha_cf(photo / 255., known)
    # Where the shirt and what is behind it look alike, the colors say little. Stay close to the shape there.
    near = lambda part: soft(photo * part[..., None], 7) / np.maximum(soft(part, 7), 1e-3)[..., None]
    trust = soft(np.clip((np.abs(near(inside) - near(outside)).max(2) - 25) / 50, 0, 1), 2)
    alpha = alpha * trust + soft(mask, 1.6) * (1 - trust)
    return np.where(alpha < .02, 0, np.where(alpha > .98, 1, alpha))


def main():
    ask = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ask.add_argument('ids', nargs='+')
    ask.add_argument('--models', type=Path, required=True)
    ask.add_argument('--sheet', type=Path)
    ask.add_argument('--add', action='append', default=[])
    ask.add_argument('--remove', action='append', default=[])
    o = ask.parse_args()
    if len(o.ids) > 1 and (o.add or o.remove):
        ask.error('correct one id at a time')
    # Without this it can run out of memory on a computer with 16 GB.
    light = onnxruntime.SessionOptions()
    light.enable_cpu_mem_arena = light.enable_mem_pattern = False
    tools = [onnxruntime.InferenceSession(str(o.models / f), light, providers=['CPUExecutionProvider'])
             for f in ('u2net_cloth_seg.onnx', 'sam_vit_b_01ec64.encoder.onnx', 'sam_vit_b_01ec64.decoder.onnx')]
    sheet = []
    for name in o.ids:
        photo = np.array(Image.open(ROOT / f'dist/mockup-model-{name}.webp').convert('RGB').resize((W, H), Image.LANCZOS))
        mask = find(photo, corners(name), *tools).astype(np.uint8)
        for value, areas in ((1, o.add), (0, o.remove)):
            for area in areas:
                cv2.fillPoly(mask, [(np.array([[float(v) for v in p.split(',')] for p in area.split()]) * W / 1000).astype(np.int32)], value)
        alpha = edges(photo, tidy(mask))
        Image.fromarray((alpha * 255 + .5).astype(np.uint8)).convert('RGB').save(ROOT / f'dist/mockup-shirt-{name}.webp', quality=78, method=6)
        sheet.append((photo * (1 - alpha[..., None] * .75) + alpha[..., None] * .75 * np.array([0, 122, 255])).astype(np.uint8))
        print(name)
    if o.sheet:
        Image.fromarray(np.hstack(sheet)).save(o.sheet)


if __name__ == '__main__':
    main()
