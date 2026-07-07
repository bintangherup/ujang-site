"""
Extract the Ujang chalk sketch as a transparent PNG.

The sketch is light chalk lines on a dark textured ground, so luminance IS the
signal: we use brightness as the alpha channel (dark paper -> transparent) and
recolour the surviving pixels to a clean warm off-white. A smoothstep keeps the
soft chalk edges while dropping the paper grain.

Output is white-on-transparent; the site tints it per theme (CSS invert for the
light iteration). Also crops to the drawing's bounding box + small margin and
writes a square, centered canvas so it drops into a logo slot cleanly.
"""
import sys
import numpy as np
from PIL import Image, ImageFilter

SRC = r"C:\Users\Bintang\.claude\image-cache\ae9c9044-f1c3-4d59-9e0f-d84d60344b33\3.jpeg"
OUT = r"D:\Bintang\ujang-site\public\ujang-mark.png"

# alpha ramp (in 0..255 luminance): below LO -> transparent, above HI -> opaque.
# The paper ground sits ~90-145; chalk lines are the bright top few percent
# (p95~210), so the split lives up high.
LO, HI = 150.0, 215.0
LINE_RGB = (237, 231, 219)  # #ede7db warm off-white


def smoothstep(lo, hi, x):
    t = np.clip((x - lo) / (hi - lo), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def main():
    img = Image.open(SRC).convert("RGB")
    arr = np.asarray(img).astype(np.float32)
    # perceptual luminance
    lum = 0.2126 * arr[..., 0] + 0.7152 * arr[..., 1] + 0.0722 * arr[..., 2]

    alpha = smoothstep(LO, HI, lum)  # 0..1
    a8 = (alpha * 255.0).astype(np.uint8)

    # median filter kills isolated paper-grain specks while keeping the lines
    a8 = np.asarray(Image.fromarray(a8, "L").filter(ImageFilter.MedianFilter(3)))

    h, w = a8.shape
    out = np.zeros((h, w, 4), dtype=np.uint8)
    out[..., 0] = LINE_RGB[0]
    out[..., 1] = LINE_RGB[1]
    out[..., 2] = LINE_RGB[2]
    out[..., 3] = a8

    # crop to the strong lines (ignore faint residue) with margin, then square-pad
    ys, xs = np.where(a8 > 120)
    if len(xs):
        x0, x1 = xs.min(), xs.max()
        y0, y1 = ys.min(), ys.max()
        m = int(0.06 * max(x1 - x0, y1 - y0))
        x0 = max(0, x0 - m); y0 = max(0, y0 - m)
        x1 = min(w, x1 + m); y1 = min(h, y1 + m)
        out = out[y0:y1, x0:x1]

    ch, cw = out.shape[:2]
    side = max(ch, cw)
    canvas = np.zeros((side, side, 4), dtype=np.uint8)
    canvas[..., 0] = LINE_RGB[0]; canvas[..., 1] = LINE_RGB[1]; canvas[..., 2] = LINE_RGB[2]
    oy, ox = (side - ch) // 2, (side - cw) // 2
    canvas[oy:oy + ch, ox:ox + cw, 3] = out[..., 3]

    Image.fromarray(canvas, "RGBA").save(OUT)
    print(f"wrote {OUT}  ({side}x{side}, cropped from {w}x{h})")


if __name__ == "__main__":
    sys.exit(main())
