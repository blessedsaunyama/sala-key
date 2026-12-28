#!/usr/bin/env python3
"""Regenerate SalaKey favicons, PWA icons and the OpenGraph card.

Requires Pillow (`pip install pillow`). Run from anywhere:
    python scripts/generate-icons.py

The geometry matches src/app/icon.svg so the SVG and raster icons stay in sync.
"""

from __future__ import annotations

from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"
APP = ROOT / "src" / "app"
FONTS = Path("C:/Windows/Fonts")

WHITE = (255, 255, 255, 255)
TEAL = (45, 212, 191, 255)
INDIGO = "#4338CA"
VIOLET = "#7C3AED"


def gradient(size: int, top: str = INDIGO, bottom: str = VIOLET) -> Image.Image:
    """Smooth diagonal gradient, rendered oversized for clean downsampling."""
    base = Image.linear_gradient("L").resize((size, size), Image.Resampling.BILINEAR)
    diagonal = Image.blend(base, base.transpose(Image.Transpose.TRANSPOSE), 0.35)
    return ImageOps.colorize(diagonal, black=top, white=bottom).convert("RGBA")


def rounded_mask(size: int, radius_ratio: float = 0.22) -> Image.Image:
    mask = Image.new("L", (size, size), 0)
    ImageDraw.Draw(mask).rounded_rectangle(
        (0, 0, size - 1, size - 1), radius=int(size * radius_ratio), fill=255
    )
    return mask


def key_layer(size: int) -> Image.Image:
    """White key bow + shaft + two teeth with a teal center hole."""
    layer = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(layer)
    s = size / 512.0

    def box(x1: float, y1: float, x2: float, y2: float) -> tuple[int, ...]:
        return tuple(int(v * s) for v in (x1, y1, x2, y2))

    # Teeth first (shaft overlaps their left edge to hide rounded corners).
    draw.rounded_rectangle(box(250, 318, 322, 348), radius=int(10 * s), fill=WHITE)
    draw.rounded_rectangle(box(250, 366, 310, 396), radius=int(10 * s), fill=WHITE)
    # Shaft.
    draw.rounded_rectangle(box(216, 236, 268, 402), radius=int(22 * s), fill=WHITE)
    # Bow.
    draw.ellipse(box(160, 110, 324, 274), fill=WHITE)
    # Teal center hole.
    draw.ellipse(box(206, 156, 278, 228), fill=TEAL)
    return layer


def brand_icon(size: int, rounded: bool) -> Image.Image:
    """Render the SalaKey mark at any size with 4x supersampling."""
    hi = size * 4
    canvas = gradient(hi)
    key = key_layer(hi)

    # Soft shadow behind the key for depth.
    shadow = Image.new("RGBA", (hi, hi), (0, 0, 0, 0))
    alpha = key.split()[3]
    shadow.paste((24, 12, 66, 95), (0, int(hi * 0.02)), alpha.filter(ImageFilter.GaussianBlur(hi * 0.012)))
    canvas = Image.alpha_composite(canvas, shadow)
    canvas = Image.alpha_composite(canvas, key)

    if rounded:
        canvas.putalpha(rounded_mask(hi))

    return canvas.resize((size, size), Image.Resampling.LANCZOS)


def font(name: str, size: int) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    path = FONTS / name
    if path.exists():
        return ImageFont.truetype(str(path), size)
    return ImageFont.load_default()


def pill(
    draw: ImageDraw.ImageDraw,
    xy: tuple[int, int],
    text: str,
    fnt: ImageFont.ImageFont | ImageFont.FreeTypeFont,
    bg: tuple[int, int, int, int],
    fg: tuple[int, int, int, int] = WHITE,
    pad_x: int = 18,
    pad_y: int = 10,
) -> int:
    x, y = xy
    bbox = draw.textbbox((0, 0), text, font=fnt)
    w, h = bbox[2] - bbox[0], bbox[3] - bbox[1]
    draw.rounded_rectangle(
        (x, y, x + w + pad_x * 2, y + h + pad_y * 2),
        radius=(h + pad_y * 2) // 2,
        fill=bg,
    )
    draw.text((x + pad_x, y + pad_y - bbox[1]), text, font=fnt, fill=fg)
    return x + w + pad_x * 2


def og_card() -> Image.Image:
    w, h = 1200, 630
    bg = gradient(w, "#1E1B4B", "#4C1D95").convert("RGBA")
    bg = bg.resize((w, h), Image.Resampling.BILINEAR)

    # Subtle grid.
    grid = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    gd = ImageDraw.Draw(grid)
    for x in range(0, w, 48):
        gd.line((x, 0, x, h), fill=(255, 255, 255, 12), width=1)
    for y in range(0, h, 48):
        gd.line((0, y, w, y), fill=(255, 255, 255, 12), width=1)
    bg = Image.alpha_composite(bg, grid)

    # Soft teal and violet glows.
    glow = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    g = ImageDraw.Draw(glow)
    g.ellipse((880, -160, 1380, 340), fill=(167, 139, 250, 75))
    g.ellipse((-180, 380, 340, 900), fill=(45, 212, 191, 55))
    glow = glow.filter(ImageFilter.GaussianBlur(90))
    bg = Image.alpha_composite(bg, glow)

    draw = ImageDraw.Draw(bg)

    # Brand mark with soft shadow.
    icon = brand_icon(180, rounded=True)
    shadow = Image.new("RGBA", (240, 240), (0, 0, 0, 0))
    shadow.alpha_composite(icon, (30, 34))
    shadow.putalpha(shadow.split()[3].filter(ImageFilter.GaussianBlur(22)))
    bg.alpha_composite(shadow, (56, 120))
    bg.alpha_composite(icon, (80, 90))
    draw = ImageDraw.Draw(bg)

    x = 310
    pill(draw, (x, 92), "OPEN-SOURCE CRYPTOGRAPHY TOOLKIT", font("segoeuib.ttf", 17), (45, 212, 191, 38), TEAL, 16, 9)

    draw.text((x, 152), "SalaKey", font=font("segoeuib.ttf", 104), fill=WHITE)
    draw.text((x + 4, 284), "Encrypt  ·  Hash  ·  Analyze  ·  Learn", font=font("segoeuisb.ttf", 36), fill=(233, 229, 255, 255))
    draw.text(
        (x + 4, 350),
        "AES-256-GCM   •   SHA-2 / SHA-3 & HMAC   •   Vigenère   •   Cryptanalysis",
        font=font("segoeui.ttf", 22),
        fill=(196, 191, 232, 255),
    )

    chip_font = font("consola.ttf", 19)
    cx = x + 4
    for label in ("Authenticated AES", "Real SHA3-256", "Kasiski + IC", "Base64 / Hex"):
        cx = pill(draw, (cx, 424), label, chip_font, (255, 255, 255, 26), (237, 233, 254, 255), 16, 9) + 12

    draw.line((x, 522, 1130, 522), fill=(255, 255, 255, 40), width=1)
    url = "salakey.saunyamabt.dev"
    credit = "by Blessed T Saunyama"
    url_font = font("segoeuib.ttf", 24)
    credit_font = font("segoeui.ttf", 20)
    draw.text((x + 4, 546), url, font=url_font, fill=TEAL)
    cb = draw.textbbox((0, 0), credit, font=credit_font)
    draw.text((1130 - (cb[2] - cb[0]), 549), credit, font=credit_font, fill=(196, 191, 232, 255))
    return bg.convert("RGB")


def main() -> None:
    for name in ("android-chrome-192x192.png", "android-chrome-512x512.png"):
        size = int(name.split("-")[2].split("x")[0])
        brand_icon(size, rounded=False).save(PUBLIC / name, optimize=True)

    for size in (16, 32):
        brand_icon(size, rounded=True).save(PUBLIC / f"favicon-{size}x{size}.png", optimize=True)

    # Full-bleed RGB square: iOS applies its own corner rounding.
    brand_icon(180, rounded=False).convert("RGB").save(APP / "apple-icon.png", optimize=True)

    # Multi-resolution ICO for browsers that still request /favicon.ico.
    master = brand_icon(256, rounded=True)
    master.save(APP / "favicon.ico", format="ICO", sizes=[(16, 16), (32, 32), (48, 48)])

    og_card().save(PUBLIC / "og-image.png", optimize=True)
    print("Generated icons in public/ and src/app/, plus public/og-image.png")


if __name__ == "__main__":
    main()
