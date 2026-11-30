"""Create non-destructive 3:4 framed faculty portraits.

Each portrait gets individual scale + x/y offsets so head size and eye-line
are consistent across the roster. Originals are never overwritten.
"""

from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageDraw


PROJECT_ROOT = Path(__file__).resolve().parents[1]
PUBLIC = PROJECT_ROOT / "public" / "faculty"
OUT_DIR = PUBLIC / "framed"
OUT_DIR.mkdir(parents=True, exist_ok=True)

CARD_W, CARD_H = 900, 1200  # 3:4
TARGET_EYE_Y = int(CARD_H * 0.28)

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
    "Ahmed Bawany.png": (1.05, 0, -10),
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


def frame_one(rel: str, scale_mult: float, offset_x: int, offset_y: int) -> Path:
    src = PUBLIC / Path(rel)
    img = Image.open(src).convert("RGBA")
    if rel in FLIP_BEFORE_FRAME:
        img = img.transpose(Image.FLIP_LEFT_RIGHT)

    cover = max(CARD_W / img.width, CARD_H / img.height) * scale_mult
    nw, nh = max(1, int(img.width * cover)), max(1, int(img.height * cover))
    resized = img.resize((nw, nh), Image.Resampling.LANCZOS)

    canvas = Image.new("RGBA", (CARD_W, CARD_H), (16, 20, 24, 255))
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
