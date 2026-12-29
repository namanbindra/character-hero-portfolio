"""Cut the avatar out of its white studio background and export WebP frames.

Input   character-hero/assets/plate.jpg    1920x1080 body, wall and desk
        character-hero/assets/sprite.jpg   49 frames, 640x720 each, in one row
Output  public/avatar/{lg,sm}/body.webp    static body, with a hole for the head
        public/avatar/{lg,sm}/00..48.webp  head frames that fill the hole exactly
        src/data/avatar.json              sizes and which frame faces where

Frames 0-22 look left, 23 faces the camera, 24-45 look right, 46-48 blink.

Run     pip install -r scripts/requirements.txt && python3 scripts/extract_frames.py
"""
import json
import os
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage as nd

Image.MAX_IMAGE_PIXELS = None  # the sheet is 31,360px wide
ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "character-hero" / "assets"
OUT = ROOT / "public" / "avatar"
MANIFEST = ROOT / "src" / "data" / "avatar.json"

FW, FH, FX, FY = 640, 720, 620, 10  # frame size, and its position on the plate
CROP = (344, 10, 1560, 1080)        # part of the plate we keep, centred on the body
WALL = 251.0                        # studio wall tone
DESK_Y = 977                        # where the desk surface starts
LEFT, CENTER, RIGHT, BLINK = 0, 23, 45, [46, 47, 48]
SIZES = {"lg": 1.0, "sm": 0.5}


def nearest(img, sure):
    """For every pixel, the colour of the closest `sure` pixel."""
    iy, ix = nd.distance_transform_edt(~sure, return_distances=False, return_indices=True)
    return img[iy, ix]


def cutout(c):
    """RGB float image -> (rgb, alpha 0..1) with the wall and desk removed."""
    h = c.shape[0]
    chroma = c.max(2) - c.min(2)
    lum = c.mean(2)
    wall_zone = np.arange(h)[:, None] < DESK_Y

    # Wall: near-white and joined to the edge, plus the gaps inside the headband.
    white = (np.abs(c - WALL).max(2) < 9) & wall_zone
    lab, n = nd.label(white)
    size = np.bincount(lab.ravel(), minlength=n + 1)
    keep = np.zeros(n + 1, bool)
    keep[np.unique(np.concatenate([lab[0], lab[:DESK_Y, 0], lab[:DESK_Y, -1]]))] = True
    dark = nd.uniform_filter((lum < 110).astype(np.float32), 41)
    for k, box in enumerate(nd.find_objects(lab), 1):
        if size[k] >= 12 and not keep[k] and box[0].stop < 480:
            m = lab[box] == k
            # eyes and teeth sit in skin; real gaps are ringed by hair or headphones
            pad = tuple(slice(max(s.start - 7, 0), s.stop + 7) for s in box)
            blob = lab[pad] == k
            ring = nd.binary_dilation(blob, iterations=6) & ~nd.binary_dilation(blob, iterations=3)
            skin = (c[pad][..., 0] - c[pad][..., 2] > 45)[ring].mean()
            keep[k] = skin < 0.12 and dark[box][m].mean() > 0.2
        # the gaps between the arms and the body
        if size[k] > 1500 and box[0].stop > DESK_Y - 15:
            keep[k] = True
    keep[0] = False
    wall = keep[lab]

    # Desk: grey (skin and wool are not) and joined to the outside.
    grey = (chroma < 34) & (lum > 95) & ~wall_zone
    grey = nd.binary_opening(grey, iterations=1)
    lab, n = nd.label(grey)
    size = np.bincount(lab.ravel(), minlength=n + 1)
    desk = (size > 1500)[lab] & grey

    # The line where wall and desk meet belongs to neither, so add it by hand.
    seam = (np.abs(np.arange(h)[:, None] - DESK_Y) < 8) & (chroma < 16) & (lum > 200)
    wall |= seam & wall_zone
    desk |= seam & ~wall_zone

    bg = wall | desk
    dist = nd.distance_transform_edt(~bg)

    # Hair needs a wide soft edge; everything else gets a tight clean one. Hair is
    # where it is mostly dark nearby and there is no skin (so never eyes or teeth).
    near = nd.uniform_filter((lum < 100).astype(np.float32), 25)
    warm = nd.uniform_filter((c[..., 0] - c[..., 2] > 45).astype(np.float32), 21)
    head = (warm < 0.06) & (np.arange(h)[:, None] < 520) & (dist < 30)
    # Headphones are dark too, but need the tight edge: go by whichever is closer.
    to_navy = nd.distance_transform_edt(~((c[..., 2] - c[..., 0] > 22) & (lum < 170)))
    to_hair = nd.distance_transform_edt(~((lum < 75) & (chroma < 22)))
    phones = to_navy < to_hair + np.where(lum > 150, 0, 3)
    hair = (near > 0.22) & head & ~phones
    # Bright wall showing through thin curls, where there is little dark around it.
    wisp = (near > 0.02) & head & (chroma < 25) & (~phones | (lum > 236))
    wisp &= lum > np.where(to_navy < 7, 228, 180)
    wisp &= (np.arange(h)[:, None] < 270) | (to_navy > 25)  # leave the ear cups alone
    wisp = nd.binary_dilation(wisp, iterations=3) & head & ~phones & (chroma < 34) & ~bg | wisp
    pale = (hair & (lum > 95) & (chroma < 40)) | wisp

    # The colour each edge pixel would have with no background mixed in.
    F = nearest(c, (dist > 5) & ~pale)
    B = np.where(wall_zone[..., None], WALL, nearest(c, desk))
    v = F - B
    key = ((c - B) * v).sum(2) / np.maximum((v * v).sum(2), 1)
    key = np.clip((key - 0.05) / 0.85, 0, 1)
    ramp = np.clip((dist - 0.6) / 2.0, 0, 1)
    soft = (hair & (dist < 9)) | wisp
    a = np.where(soft, key, np.where(dist < 4, np.minimum(key + dist / 6, ramp), 1.0))
    a[bg] = 0

    # Take the background back out of the edge colours.
    un = np.clip((c - (1 - a[..., None]) * B) / np.maximum(a[..., None], 0.05), 0, 255)
    un = np.where(soft[..., None], np.minimum(un, F + 40), F)
    rgb = np.where((soft | (dist < 4))[..., None], un, c)

    # Keep the contact shadow as black with alpha, so it falls on any desk colour.
    w = nd.gaussian_filter(desk.astype(np.float32), 3)
    tone = nd.gaussian_filter(lum * desk, 3) / np.maximum(w, 1e-3)
    shade = np.clip(1 - tone / 226.0 - 0.02, 0, 0.6)
    # Fade it out before the crop edge, or the canvas would show as a box.
    x = np.arange(c.shape[1])
    ease = np.clip((np.minimum(x - CROP[0], CROP[2] - 1 - x) - 4) / 90, 0, 1)
    shade *= ease * ease * (3 - 2 * ease)
    rgb[desk] = (30, 24, 24)
    a = np.where(desk, shade, a)
    return rgb, a


def save(rgba, path, scale, exact=False):
    im = Image.fromarray(rgba)
    if scale != 1:
        im = im.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS)
    path.parent.mkdir(parents=True, exist_ok=True)
    im.save(path, "WEBP", quality=84, alpha_quality=90, method=6, exact=exact)


def export(i):
    """Cut out one frame and write it (plus the body, for the centre frame)."""
    plate = np.asarray(Image.open(SRC / "plate.jpg").convert("RGB")).astype(np.float32)
    x0, y0, x1, y1 = CROP
    hx, hy = FX - x0, FY - y0
    plate[FY:FY + FH, FX:FX + FW] = np.load(OUT / f".tmp-{i:02d}.npy")
    rgb, a = cutout(plate)
    rgba = np.dstack([rgb, a * 255]).round().clip(0, 255).astype(np.uint8)[y0:y1, x0:x1]
    for name, s in SIZES.items():
        save(rgba[hy:hy + FH, hx:hx + FW], OUT / name / f"{i:02d}.webp", s)
        if i == CENTER:
            body = rgba.copy()
            body[hy:hy + FH, hx:hx + FW, 3] = 0
            save(body, OUT / name / "body.webp", s, exact=True)


def main():
    sheet = Image.open(SRC / "sprite.jpg").convert("RGB")
    count = sheet.width // FW
    x0, y0, x1, y1 = CROP
    hx, hy = FX - x0, FY - y0
    OUT.mkdir(parents=True, exist_ok=True)

    # Decode the long sheet once, then cut the frames out in parallel.
    temps = [OUT / f".tmp-{i:02d}.npy" for i in range(count)]
    try:
        for i, t in enumerate(temps):
            np.save(t, np.asarray(sheet.crop((i * FW, 0, (i + 1) * FW, FH))))
        workers = max(1, min(6, (os.cpu_count() or 2) // 2))
        with ProcessPoolExecutor(workers) as pool:
            list(pool.map(export, range(count)))
    finally:
        for t in temps:
            t.unlink(missing_ok=True)

    MANIFEST.write_text(json.dumps({
        "width": x1 - x0, "height": y1 - y0,
        "head": {"x": hx, "y": hy, "width": FW, "height": FH},
        "frames": count, "left": LEFT, "center": CENTER, "right": RIGHT, "blink": BLINK,
        "sizes": SIZES,
    }, indent=2) + "\n")
    for name in SIZES:
        kb = sum(f.stat().st_size for f in (OUT / name).glob("*.webp")) / 1024
        print(f"{name}: {count} frames + body, {kb:.0f} KB")


if __name__ == "__main__":
    main()
