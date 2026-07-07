import numpy as np
from PIL import Image

SRC = r"C:\Users\Bintang\.claude\image-cache\ae9c9044-f1c3-4d59-9e0f-d84d60344b33\3.jpeg"
img = Image.open(SRC).convert("RGB")
arr = np.asarray(img).astype(np.float32)
lum = 0.2126 * arr[..., 0] + 0.7152 * arr[..., 1] + 0.0722 * arr[..., 2]
print("lum min/mean/max:", lum.min(), round(float(lum.mean()), 1), lum.max())
for p in (1, 5, 25, 50, 75, 90, 95, 99, 99.5):
    print(f"  p{p}: {np.percentile(lum, p):.1f}")

# composite current output over dark gray so we can SEE the lines
png = Image.open(r"D:\Bintang\ujang-site\public\ujang-mark.png").convert("RGBA")
bg = Image.new("RGBA", png.size, (26, 29, 33, 255))  # #1a1d21
comp = Image.alpha_composite(bg, png).convert("RGB")
comp.thumbnail((512, 512))
comp.save(r"D:\Bintang\ujang-site\tools\preview_on_dark.png")
a = np.asarray(png)[..., 3]
print("alpha>30 fraction:", round(float((a > 30).mean()), 3))
print("wrote preview_on_dark.png")
