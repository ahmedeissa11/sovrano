#!/usr/bin/env python3
"""
Process web-sourced demo product photos so they match the AI-generated set's
dark-luxury aesthetic:
  - center-crop to a 4:5 portrait (matches .pcard__media / .pd__main / cart)
  - resize to 928x1160 (same ballpark as the generated 928x1152 assets)
  - apply a radial vignette that fades the periphery to near-black, so light
    backgrounds recede while the centered product stays bright
  - mild contrast / saturation lift for a premium catalog feel

Purely cosmetic, local-only demo assets. No production data is touched.
"""
import sys
from PIL import Image, ImageEnhance

TARGET_W, TARGET_H = 928, 1160  # 4:5 portrait

ROOT = "/home/user/sovrano"
SEARCH = "/home/user/image-search"

# source (web search) -> destination (local demo asset)
MAPPING = {
    f"{SEARCH}/luxury-gold-signet-ring-on-black-dark-ba-2.jpg": f"{ROOT}/public/images/demo/ring-1.jpg",
    f"{SEARCH}/luxury-gold-signet-ring-on-black-dark-ba-3.jpg": f"{ROOT}/public/images/demo/ring-2.jpg",
    f"{SEARCH}/black-signet-ring-on-black-dark-backgrou-4.jpg": f"{ROOT}/public/images/demo/ring-3.jpg",
    f"{SEARCH}/gold-chain-necklace-figaro-rope-on-black-1.jpg": f"{ROOT}/public/images/demo/chain-2.jpg",
    f"{SEARCH}/gold-chain-necklace-figaro-rope-on-black-2.jpg": f"{ROOT}/public/images/demo/chain-3.jpg",
}

INNER = 0.30   # full brightness within this normalized radius
FLOOR = 0.0    # darkest edge value


def center_crop_45(im: Image.Image) -> Image.Image:
    w, h = im.size
    target_ratio = TARGET_W / TARGET_H  # 0.8
    cur = w / h
    if abs(cur - target_ratio) < 1e-3:
        return im
    if cur > target_ratio:
        # too wide -> crop sides
        new_w = int(round(h * target_ratio))
        left = (w - new_w) // 2
        return im.crop((left, 0, left + new_w, h))
    # too tall -> crop top/bottom
    new_h = int(round(w / target_ratio))
    top = (h - new_h) // 2
    return im.crop((0, top, w, top + new_h))


def make_vignette(w: int, h: int) -> Image.Image:
    """Radial brightness mask, 1.0 in the centre fading to FLOOR at the corners."""
    import math
    cx, cy = (w - 1) / 2.0, (h - 1) / 2.0
    max_d = math.hypot(cx, cy)
    # build via a small grid then resize for speed
    sw, sh = 128, 160
    small = Image.new("L", (sw, sh))
    px = small.load()
    sx, sy = (sw - 1) / 2.0, (sh - 1) / 2.0
    small_max = math.hypot(sx, sy)
    for j in range(sh):
        for i in range(sw):
            d = math.hypot(i - sx, j - sy) / small_max
            if d <= INNER:
                v = 1.0
            else:
                v = 1.0 - (1.0 - FLOOR) * ((d - INNER) / (1.0 - INNER))
                v = max(FLOOR, min(1.0, v))
            px[i, j] = int(round(v * 255))
    return small.resize((w, h), Image.BILINEAR)


def process(src: str, dst: str) -> None:
    im = Image.open(src).convert("RGB")
    im = center_crop_45(im)
    im = im.resize((TARGET_W, TARGET_H), Image.LANCZOS)

    vig = make_vignette(TARGET_W, TARGET_H)
    darkened = Image.composite(
        Image.new("RGB", im.size, (0, 0, 0)), im, vig
    )
    # mild premium tweaks
    out = ImageEnhance.Contrast(darkened).enhance(1.06)
    out = ImageEnhance.Color(out).enhance(1.05)
    out.save(dst, "JPEG", quality=90, optimize=True)
    print(f"  {src}  ->  {dst}  ({TARGET_W}x{TARGET_H})")


def main() -> int:
    ok = True
    for src, dst in MAPPING.items():
        try:
            process(src, dst)
        except Exception as e:  # noqa: BLE001
            ok = False
            print(f"  FAILED {src}: {e}", file=sys.stderr)
    return 0 if ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
