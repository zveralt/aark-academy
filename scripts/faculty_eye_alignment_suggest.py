from __future__ import annotations

import re
from pathlib import Path, PurePosixPath

import cv2
import numpy as np
from PIL import Image

PROJECT_ROOT = Path(__file__).resolve().parents[1]
FACULTY_DATA = PROJECT_ROOT / "src" / "data" / "faculty.ts"
PUBLIC_ROOT = PROJECT_ROOT / "public"

CARD_W, CARD_H = 220, 294
TARGET_EYE_Y = int(CARD_H * 0.34)


def parse_entries():
    content = FACULTY_DATA.read_text(encoding="utf-8")
    array_match = re.search(r"export const facultyMembers: FacultyMember\[] = \[(.*?)\];", content, re.S)
    if not array_match:
        return []
    members_src = array_match.group(1)
    rows = []
    for block in re.findall(r"\{(.*?)\},", members_src, re.S):
        name_match = re.search(r"name:\s*'([^']+)'", block)
        image_match = re.search(r"image:\s*'([^']+)'", block)
        pos_match = re.search(r"objectPosition:\s*'([0-9.]+)%\s+([0-9.]+)%'", block)
        if not (name_match and image_match and pos_match):
            continue
        rows.append(
            {
                "name": name_match.group(1),
                "image": image_match.group(1),
                "x": float(pos_match.group(1)),
                "y": float(pos_match.group(2)),
            }
        )
    return rows


def detect_eye_y(bgr):
    gray = cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY)
    face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_frontalface_default.xml")
    eyes_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_eye.xml")
    faces = face_cascade.detectMultiScale(gray, scaleFactor=1.1, minNeighbors=5, minSize=(50, 50))
    if len(faces) == 0:
        return None, "no-face"
    x, y, w, h = sorted(faces, key=lambda f: f[2] * f[3], reverse=True)[0]
    roi = gray[y : y + h, x : x + w]
    eyes = eyes_cascade.detectMultiScale(roi, scaleFactor=1.1, minNeighbors=6, minSize=(12, 12))
    if len(eyes) >= 2:
        eyes_sorted = sorted(eyes, key=lambda e: e[2] * e[3], reverse=True)[:2]
        eye_y = y + sum(ey + eh / 2 for _, ey, _, eh in eyes_sorted) / len(eyes_sorted)
        return float(eye_y), "eyes"
    # Fallback approximation from face box.
    eye_y = y + h * 0.38
    return float(eye_y), "face-fallback"


def main():
    rows = parse_entries()
    for row in rows:
        image_path = PUBLIC_ROOT / Path(PurePosixPath(row["image"].lstrip("/")))
        img = Image.open(image_path).convert("RGB")
        scale = max(CARD_W / img.width, CARD_H / img.height)
        rw, rh = int(img.width * scale), int(img.height * scale)
        img = img.resize((rw, rh), Image.Resampling.LANCZOS)
        x_off = int((rw - CARD_W) * (row["x"] / 100))
        y_off = int((rh - CARD_H) * (row["y"] / 100))
        x_off = max(0, min(x_off, rw - CARD_W))
        y_off = max(0, min(y_off, rh - CARD_H))
        crop = img.crop((x_off, y_off, x_off + CARD_W, y_off + CARD_H))
        bgr = cv2.cvtColor(np.array(crop), cv2.COLOR_RGB2BGR)

        eye_y, method = detect_eye_y(bgr)
        if eye_y is None:
            print(f"{row['name']}: no-detection -> keep y={row['y']:.1f}%")
            continue
        diff = eye_y - TARGET_EYE_Y
        extra_h = max(1, rh - CARD_H)
        new_y = row["y"] + (diff / extra_h) * 100
        new_y = max(0.0, min(100.0, new_y))
        print(f"{row['name']}: {method}, eye={eye_y:.1f}, diff={diff:+.1f}, y {row['y']:.1f}% -> {new_y:.1f}%")


if __name__ == "__main__":
    main()
