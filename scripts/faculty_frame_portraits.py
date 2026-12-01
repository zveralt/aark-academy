"""Create non-destructive 3:4 framed faculty portraits.

Each portrait gets individual scale + x/y offsets so head size and eye-line
are consistent across the roster. Transparent cutouts are composited onto a
shared Aark navy/azure stage background. Originals are never overwritten.
"""

from __future__ import annotations

import math
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter


PROJECT_ROOT = Path(__file__).resolve().parents[1]
PUBLIC = PROJECT_ROOT / "public" / "faculty"
OUT_DIR = PUBLIC / "framed"
OUT_DIR.mkdir(parents=True, exist_ok=True)

CARD_W, CARD_H = 900, 1200  # 3:4
TARGET_EYE_Y = int(CARD_H * 0.28)

# Aark palette — charcoal/navy base with restrained azure atmosphere.
STAGE_TOP = (11, 18, 32)       # deep navy
STAGE_MID = (16, 28, 48)       # royal navy
STAGE_BOTTOM = (10, 14, 22)    # near-charcoal
AZURE_GLOW = (30, 77, 140)     # brand azure
SOFT_LIGHT = (90, 130, 180)    # cooler highlight

# (scale_multiplier, offset_x, offset_y)
# scale > 1 zooms in (larger subject). offset_y > 0 moves subject DOWN.
ADJUSTMENTS: dict[str, tuple[float, int, int]] = {
    # Homepage row 1 (order in featuredFaculty): Abid, Adeel J, Adeel P, Ali
    "Abid-Ali-Umang.png": (1.05, 0, 28),
    "Adeel Jatoi.png": (0.94, 0, 55),
    "Adeel Paperwala.png": (0.92, 0, 78),
    "Ali Hassan.png": (0.94, 4, 68),
    # Homepage row 2: Anees, Babar, Ghazi, Jalal
    "Anees-Masood.png": (1.00, 0, 22),
    "Babar Hussain.png": (0.98, 0, 38),
    "Ghazi Hassan.png": (0.90, 0, 135),
    "mirrored/Jalal Azam-mirrored.png": (1.00, -6, -15),
    # Rest of roster (balanced defaults for /faculty page)
    "Ahmed Bawany.png": (0.96, 0, 48),
    "Asif Farooq.png": (1.05, 0, -15),
    "Fahad Asif.png": (1.04, 0, -10),
    "mirrored/Faizan Ahmed Faiz-mirrored.png": (1.06, 0, -25),
    "Faizan-Fazal.png": (0.95, 0, 20),
    "mirrored/Haisam Javed-mirrored.png": (1.05, 0, -10),
    "Kamran Ghulam.png": (1.08, 0, -35),
    "Kashif Ismail.png": (0.96, 0, 10),
    "Khurram Ghazali.png": (1.02, 0, 10),
    "mirrored/M Ali Khan-mirrored.png": (1.10, 0, -25),
    "mirrored/Rehan Rehman-mirrored.png": (1.08, 0, -20),
    "Rohail Ahmed.png": (1.10, 0, -30),
    "Saad Pancha.png": (1.00, 0, 0),
    "Saeed Surti.png": (1.04, 0, -10),
    "Sami Khatri.png": (1.06, 0, -20),
    "Samiullah Pathan.png": (1.08, 0, -30),
    "Umer Soni.png": (1.05, 0, -15),
    "Usama Rasheed.png": (1.05, 0, -15),
    "Yahya Khan.png": (1.05, 0, -15),
    "Yousuf Panwala.png": (1.08, 0, -25),
    "Zafar Ali Khan.png": (1.04, 0, -10),
    "Zain Merchant.png": (1.06, 0, -20),
}

FLIP_BEFORE_FRAME = {
    "Kamran Ghulam.png",
}

HOMEPAGE_KEYS = [
    "Abid-Ali-Umang.png",
    "Adeel Jatoi.png",
    "Adeel Paperwala.png",
    "Ali Hassan.png",
    "Anees-Masood.png",
    "Babar Hussain.png",
    "Ghazi Hassan.png",
    "mirrored/Jalal Azam-mirrored.png",
]


def _lerp(a: float, b: float, t: float) -> float:
    return a + (b - a) * t


def _mix(c1: tuple[int, int, int], c2: tuple[int, int, int], t: float) -> tuple[int, int, int]:
    t = max(0.0, min(1.0, t))
    return (
        int(_lerp(c1[0], c2[0], t)),
        int(_lerp(c1[1], c2[1], t)),
        int(_lerp(c1[2], c2[2], t)),
    )


def build_stage_background(width: int = CARD_W, height: int = CARD_H) -> Image.Image:
    """Premium shared portrait stage: navy gradient + soft azure atmosphere."""
    stage = Image.new("RGB", (width, height), STAGE_MID)
    px = stage.load()

    cx, cy = width * 0.50, height * 0.28
    glow_r = max(width, height) * 0.72
    rim_cx, rim_cy = width * 0.78, height * 0.12
    rim_r = max(width, height) * 0.55
    floor_cx, floor_cy = width * 0.5, height * 1.05
    floor_r = max(width, height) * 0.85

    for y in range(height):
        # Vertical base: navy → mid → charcoal
        vt = y / (height - 1)
        if vt < 0.45:
            base = _mix(STAGE_TOP, STAGE_MID, vt / 0.45)
        else:
            base = _mix(STAGE_MID, STAGE_BOTTOM, (vt - 0.45) / 0.55)

        for x in range(width):
            # Primary soft key light behind the head/shoulders
            d1 = math.hypot(x - cx, y - cy) / glow_r
            glow = max(0.0, 1.0 - d1) ** 2.2

            # Cooler upper-right rim atmosphere
            d2 = math.hypot(x - rim_cx, y - rim_cy) / rim_r
            rim = max(0.0, 1.0 - d2) ** 2.6

            # Subtle floor falloff so feet/waist don't float
            d3 = math.hypot(x - floor_cx, y - floor_cy) / floor_r
            floor = max(0.0, 1.0 - d3) ** 1.8

            # Gentle vignette
            nx = (x / (width - 1) - 0.5) * 2.0
            ny = (y / (height - 1) - 0.5) * 2.0
            vignette = min(1.0, (nx * nx * 0.55 + ny * ny * 0.75))

            r, g, b = base
            r = int(r + (AZURE_GLOW[0] - r) * glow * 0.42 + (SOFT_LIGHT[0] - r) * rim * 0.18)
            g = int(g + (AZURE_GLOW[1] - g) * glow * 0.42 + (SOFT_LIGHT[1] - g) * rim * 0.18)
            b = int(b + (AZURE_GLOW[2] - b) * glow * 0.48 + (SOFT_LIGHT[2] - b) * rim * 0.22)

            # Soften lower third with deeper navy (grounding)
            r = int(r * (1.0 - floor * 0.18))
            g = int(g * (1.0 - floor * 0.16))
            b = int(b * (1.0 - floor * 0.10) + 8 * floor)

            # Edge vignette
            r = int(r * (1.0 - vignette * 0.22))
            g = int(g * (1.0 - vignette * 0.20))
            b = int(b * (1.0 - vignette * 0.16))

            px[x, y] = (max(0, min(255, r)), max(0, min(255, g)), max(0, min(255, b)))

    # Very light blur keeps the stage photographic rather than hard-edged CGI
    return stage.filter(ImageFilter.GaussianBlur(radius=0.6)).convert("RGBA")


_STAGE_CACHE: Image.Image | None = None


def get_stage_background() -> Image.Image:
    global _STAGE_CACHE
    if _STAGE_CACHE is None:
        _STAGE_CACHE = build_stage_background(CARD_W, CARD_H)
    return _STAGE_CACHE.copy()


def frame_one(rel: str, scale_mult: float, offset_x: int, offset_y: int) -> Path:
    src = PUBLIC / Path(rel)
    img = Image.open(src).convert("RGBA")
    if rel in FLIP_BEFORE_FRAME:
        img = img.transpose(Image.FLIP_LEFT_RIGHT)

    cover = max(CARD_W / img.width, CARD_H / img.height) * scale_mult
    nw, nh = max(1, int(img.width * cover)), max(1, int(img.height * cover))
    resized = img.resize((nw, nh), Image.Resampling.LANCZOS)

    canvas = get_stage_background()
    x = (CARD_W - nw) // 2 + offset_x
    y = (CARD_H - nh) // 2 + offset_y
    canvas.alpha_composite(resized, (x, y))

    out_name = Path(rel).name.replace(" ", "-").replace(".png", "") + "-framed.png"
    out = OUT_DIR / out_name
    canvas.convert("RGB").save(out, optimize=True)
    return out


def write_homepage_comparison() -> Path:
    files = [
        "Abid-Ali-Umang-framed.png",
        "Adeel-Jatoi-framed.png",
        "Adeel-Paperwala-framed.png",
        "Ali-Hassan-framed.png",
        "Anees-Masood-framed.png",
        "Babar-Hussain-framed.png",
        "Ghazi-Hassan-framed.png",
        "Jalal-Azam-mirrored-framed.png",
    ]
    labels = [
        "Abid Ali Umang",
        "Adeel Jatoi",
        "Adeel Paperwala",
        "Ali Hassan",
        "Anees Masood",
        "Babar Hussain",
        "Ghazi Hassan",
        "Jalal Azam",
    ]
    card_w, card_h = 220, 294
    cols, gap, label_h = 4, 14, 36
    rows = 2
    canvas = Image.new(
        "RGB",
        (cols * card_w + (cols + 1) * gap, rows * (card_h + label_h) + (rows + 1) * gap),
        (12, 17, 24),
    )
    draw = ImageDraw.Draw(canvas)
    for i, (fname, label) in enumerate(zip(files, labels)):
        img = Image.open(OUT_DIR / fname).convert("RGB").resize((card_w, card_h), Image.Resampling.LANCZOS)
        r, c = divmod(i, cols)
        x0 = gap + c * (card_w + gap)
        y0 = gap + r * (card_h + label_h + gap)
        canvas.paste(img, (x0, y0))
        draw.rectangle((x0, y0, x0 + card_w - 1, y0 + card_h - 1), outline=(120, 132, 148))
        draw.line((x0, y0 + TARGET_EYE_Y * card_h // CARD_H, x0 + card_w, y0 + TARGET_EYE_Y * card_h // CARD_H), fill=(237, 41, 71), width=2)
        draw.text((x0 + 4, y0 + card_h + 10), label, fill=(220, 226, 236))
    out = PUBLIC / "_debug_homepage_faculty.png"
    canvas.save(out)
    return out


def main() -> None:
    for rel, (scale, ox, oy) in ADJUSTMENTS.items():
        out = frame_one(rel, scale, ox, oy)
        print(f"{rel} -> {out.name} (scale={scale}, x={ox}, y={oy})")
    compare = write_homepage_comparison()
    print(f"comparison -> {compare}")


if __name__ == "__main__":
    main()
