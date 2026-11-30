from __future__ import annotations

import math
import re
from pathlib import Path, PurePosixPath

from PIL import Image, ImageDraw


PROJECT_ROOT = Path(__file__).resolve().parents[1]
FACULTY_DATA = PROJECT_ROOT / "src" / "data" / "faculty.ts"
PUBLIC_ROOT = PROJECT_ROOT / "public"
OUT_FILE = PUBLIC_ROOT / "faculty" / "_debug_contact_sheet.png"


def parse_entries() -> list[tuple[str, str, float, float]]:
    content = FACULTY_DATA.read_text(encoding="utf-8")
    array_match = re.search(
        r"export const facultyMembers: FacultyMember\[] = \[(.*?)\];",
        content,
        re.S,
    )
    if not array_match:
        return []

    entries: list[tuple[str, str, float, float]] = []
    for block in re.findall(r"\{(.*?)\}(?=,|\s*\])", array_match.group(1), re.S):
        name_match = re.search(r"name:\s*'([^']+)'", block)
        image_match = re.search(r"image:\s*'([^']+)'", block)
        pos_match = re.search(r"objectPosition:\s*'([0-9.]+)%\s+([0-9.]+)%'", block)
        if not (name_match and image_match and pos_match):
            continue
        image = image_match.group(1).split("?", 1)[0]
        entries.append(
            (
                name_match.group(1),
                image,
                float(pos_match.group(1)),
                float(pos_match.group(2)),
            )
        )
    return entries


def crop_like_css(img: Image.Image, card_w: int, card_h: int, x_pct: float, y_pct: float) -> Image.Image:
    scale = max(card_w / img.width, card_h / img.height)
    resized = img.resize(
        (max(1, int(img.width * scale)), max(1, int(img.height * scale))),
        Image.Resampling.LANCZOS,
    )
    x_off = int((resized.width - card_w) * (x_pct / 100))
    y_off = int((resized.height - card_h) * (y_pct / 100))
    x_off = max(0, min(x_off, resized.width - card_w))
    y_off = max(0, min(y_off, resized.height - card_h))
    return resized.crop((x_off, y_off, x_off + card_w, y_off + card_h))


def render_contact_sheet(entries: list[tuple[str, str, float, float]]) -> None:
    card_w, card_h = 220, 294
    cols, gap, label_h = 4, 16, 40
    rows = math.ceil(len(entries) / cols)
    canvas = Image.new(
        "RGB",
        (
            cols * card_w + (cols + 1) * gap,
            rows * (card_h + label_h) + (rows + 1) * gap,
        ),
        (12, 17, 24),
    )
    draw = ImageDraw.Draw(canvas)
    target_eye = int(card_h * 0.30)

    for i, (name, rel_path, x_pct, y_pct) in enumerate(entries):
        image_path = PUBLIC_ROOT / Path(PurePosixPath(rel_path.lstrip("/")))
        img = Image.open(image_path).convert("RGB")
        crop = crop_like_css(img, card_w, card_h, x_pct, y_pct)

        row, col = divmod(i, cols)
        x0 = gap + col * (card_w + gap)
        y0 = gap + row * (card_h + label_h + gap)
        canvas.paste(crop, (x0, y0))
        draw.rectangle((x0, y0, x0 + card_w - 1, y0 + card_h - 1), outline=(120, 132, 148), width=1)
        draw.line((x0, y0 + target_eye, x0 + card_w, y0 + target_eye), fill=(237, 41, 71), width=2)
        draw.text((x0 + 4, y0 + card_h + 10), name, fill=(220, 226, 236))

    canvas.save(OUT_FILE)
    print(OUT_FILE)


if __name__ == "__main__":
    render_contact_sheet(parse_entries())
