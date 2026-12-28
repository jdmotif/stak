"""Finds the person on a model's photo, so the studio can put another color behind them:

python3 mockup/prepare/cutout.py id ... --model BiRefNet-portrait-epoch_150.onnx [--sheet check.jpg]

Reads dist/mockup-model-{id}.webp and writes dist/mockup-cutout-{id}.webp: white is the person and what they hold, black is
the background, and hair is in between. It runs on this computer and uploads nothing.
Needs: pip install onnxruntime opencv-python-headless numpy pillow pymatting
The model is a file from https://github.com/danielgatis/rembg/releases/tag/v0.0.0 (about 970 MB, not in the repository).

Always look at the result with --sheet, which shows everybody on a bright color. When a part is missing or too much is taken,
correct one id at a time with --add "x,y x,y x,y" or --remove "x,y x,y x,y": the corners of an area on a photo 1000 wide.
Both can be repeated.
"""
import argparse
from pathlib import Path

import cv2
import numpy as np
import onnxruntime
from PIL import Image
from pymatting import estimate_alpha_cf, estimate_foreground_ml

ROOT = Path(__file__).resolve().parents[2]
W, H = 1200, 1500
SEE = 1024


def find(photo, model):
    x = cv2.resize(photo, (SEE, SEE), interpolation=cv2.INTER_AREA) / 255.
    x = (x - [.485, .456, .406]) / [.229, .224, .225]
    out = model.run(None, {model.get_inputs()[0].name: x.astype(np.float32).transpose(2, 0, 1)[None]})[0][0, 0]
    return cv2.resize(1 / (1 + np.exp(-out)), (W, H), interpolation=cv2.INTER_CUBIC).clip(0, 1)


def tidy(alpha):
    """Leaves out loose pieces of the background."""
    _, parts, stats, _ = cv2.connectedComponentsWithStats((alpha > .06).astype(np.uint8))
    for i in range(1, len(stats)):
        if stats[i][4] < stats[1:, 4].max() * .02:
            alpha[parts == i] = 0
    return alpha


def edges(photo, rough):
    """Draws the hairs again from the photo itself, close to the edge the model found."""
    ring = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n))
    inside, outside = cv2.erode((rough > .97).astype(np.uint8), ring(7), borderValue=1) > 0, cv2.dilate((rough > .03).astype(np.uint8), ring(9)) == 0
    known = np.full(rough.shape, .5)
    known[inside], known[outside] = 1, 0
    fine = estimate_alpha_cf(photo / 255., known)
    # Only soft places, such as hair, get the finer drawing. On cloth and skin the model's own edge is steadier.
    soft = cv2.GaussianBlur(((rough > .1) & (rough < .9)).astype(np.float32), (0, 0), 9)
    trust = np.clip((soft - .3) / .3, 0, 1)
    alpha = fine * trust + rough * (1 - trust)
    # A hair narrower than the old edge hides the rim of light around the person.
    alpha = np.clip((alpha - .06) / .9, 0, 1)
    return np.where(alpha < .02, 0, np.where(alpha > .98, 1, alpha))


def main():
    ask = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ask.add_argument('ids', nargs='+')
    ask.add_argument('--model', type=Path, required=True)
    ask.add_argument('--sheet', type=Path)
    ask.add_argument('--add', action='append', default=[])
    ask.add_argument('--remove', action='append', default=[])
    o = ask.parse_args()
    if len(o.ids) > 1 and (o.add or o.remove):
        ask.error('correct one id at a time')
    # Without this it needs 14 GB of memory instead of 6.
    light = onnxruntime.SessionOptions()
    light.enable_cpu_mem_arena = light.enable_mem_pattern = False
    model, sheet = onnxruntime.InferenceSession(str(o.model), light, providers=['CPUExecutionProvider']), []
    for name in o.ids:
        photo = np.array(Image.open(ROOT / f'dist/mockup-model-{name}.webp').convert('RGB').resize((W, H), Image.LANCZOS))
        rough = find(photo, model)
        for value, areas in ((1, o.add), (0, o.remove)):
            for area in areas:
                shape = np.zeros((H, W), np.uint8)
                cv2.fillPoly(shape, [(np.array([[float(v) for v in p.split(',')] for p in area.split()]) * W / 1000).astype(np.int32)], 1)
                near = cv2.GaussianBlur(shape.astype(np.float32), (0, 0), 1.5)
                rough = rough * (1 - near) + value * near
        alpha = edges(photo, tidy(rough))
        Image.fromarray((alpha * 255 + .5).astype(np.uint8)).convert('RGB').save(ROOT / f'dist/mockup-cutout-{name}.webp', quality=80, method=6)
        person, a = estimate_foreground_ml(photo / 255., alpha), alpha[..., None]
        sheet.append(((person * a + np.array([1, .35, .75]) * (1 - a)).clip(0, 1) * 255).astype(np.uint8))
        print(name, flush=True)
    if o.sheet:
        Image.fromarray(np.hstack(sheet)).save(o.sheet)


if __name__ == '__main__':
    main()
