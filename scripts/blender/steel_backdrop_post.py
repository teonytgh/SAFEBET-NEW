"""Blur, dim and vignette the «Сталь» backdrop render into the page background (a small WebP)."""
import sys

from PIL import Image, ImageDraw, ImageEnhance, ImageFilter

src, dst = sys.argv[1], sys.argv[2]
im = Image.open(src).convert('RGB').resize((1280, 800), Image.LANCZOS)
im = im.filter(ImageFilter.GaussianBlur(14))
im = ImageEnhance.Color(im).enhance(0.75)
im = ImageEnhance.Brightness(im).enhance(0.42)
im = ImageEnhance.Contrast(im).enhance(1.15)

# A vignette so the panels in the middle sit on the darkest part.
mask = Image.new('L', im.size, 0)
d = ImageDraw.Draw(mask)
w, h = im.size
for i in range(60):
    k = i / 60
    d.ellipse((-w * 0.35 + k * w * 0.3, -h * 0.4 + k * h * 0.3, w * 1.35 - k * w * 0.3, h * 1.4 - k * h * 0.3), fill=int(255 * k))
mask = mask.filter(ImageFilter.GaussianBlur(60))
dark = Image.new('RGB', im.size, (14, 15, 18))
im = Image.composite(im, dark, mask)
im.save(dst, 'WEBP', quality=62, method=6)
print(dst, im.size)
