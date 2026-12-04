"""
Convert generated Numberblocks character JPEGs into clean transparent-background PNGs
using corner flood-fill (preserving white eyes and #10's white blocks!), tight bounding-box
crop with uniform padding, and crisp Lanczos downscaling for print-ready PDFs.
"""
import glob
import os
from collections import deque
from PIL import Image

BRAIN_DIR = r"C:\Users\admin\.gemini\antigravity-cli\brain\d5cc0030-3539-4120-92ca-f060f142cf19"
OUT_DIR = r"C:\Users\admin\Desktop\2026_project\yoonseo-drawing\assets\characters"
os.makedirs(OUT_DIR, exist_ok=True)


def flood_fill_transparent(img: Image.Image, tolerance: int = 24) -> Image.Image:
    rgba = img.convert("RGBA")
    w, h = rgba.size
    px = rgba.load()

    # Sample average corner color as background reference
    corners = [px[0, 0], px[w - 1, 0], px[0, h - 1], px[w - 1, h - 1]]
    bg_r = sum(c[0] for c in corners) // 4
    bg_g = sum(c[1] for c in corners) // 4
    bg_b = sum(c[2] for c in corners) // 4

    def is_bg(r, g, b):
        return (
            abs(r - bg_r) <= tolerance
            and abs(g - bg_g) <= tolerance
            and abs(b - bg_b) <= tolerance
            and r >= 220 and g >= 220 and b >= 220
        )

    visited = bytearray(w * h)
    q = deque()
    for x in range(w):
        q.append((x, 0))
        q.append((x, h - 1))
    for y in range(h):
        q.append((0, y))
        q.append((w - 1, y))

    while q:
        x, y = q.popleft()
        idx = y * w + x
        if visited[idx]:
            continue
        visited[idx] = 1
        r, g, b, a = px[x, y]
        if is_bg(r, g, b):
            px[x, y] = (255, 255, 255, 0)
            if x > 0 and not visited[idx - 1]:
                q.append((x - 1, y))
            if x + 1 < w and not visited[idx + 1]:
                q.append((x + 1, y))
            if y > 0 and not visited[idx - w]:
                q.append((x, y - 1))
            if y + 1 < h and not visited[idx + w]:
                q.append((x, y + 1))

    # Soften 1px halo on edge pixels adjacent to transparency
    for y in range(1, h - 1):
        for x in range(1, w - 1):
            r, g, b, a = px[x, y]
            if a > 0 and r > 232 and g > 232 and b > 232:
                # Check if touching transparent pixel
                if (
                    px[x - 1, y][3] == 0
                    or px[x + 1, y][3] == 0
                    or px[x, y - 1][3] == 0
                    or px[x, y + 1][3] == 0
                ):
                    px[x, y] = (r, g, b, 90)

    return rgba


def process_one(src_path: str, out_name: str, tolerance: int = 24):
    img = Image.open(src_path)
    rgba = flood_fill_transparent(img, tolerance=tolerance)
    bbox = rgba.getbbox()
    if bbox:
        rgba = rgba.crop(bbox)
    # Add small clean margin & resize to max 520px height/width
    pad = 14
    canvas = Image.new("RGBA", (rgba.width + pad * 2, rgba.height + pad * 2), (255, 255, 255, 0))
    canvas.paste(rgba, (pad, pad))
    canvas.thumbnail((520, 520), Image.Resampling.LANCZOS)
    out_path = os.path.join(OUT_DIR, out_name)
    canvas.save(out_path, "PNG", optimize=True)
    print(f"Saved {out_path} ({canvas.width}x{canvas.height})")


def main():
    keys = ["nb_1", "nb_2", "nb_3", "nb_4", "nb_4_hero", "nb_5", "nb_6", "nb_7", "nb_8", "nb_9", "nb_10"]
    for k in keys:
        # Find newest matching jpg/png in BRAIN_DIR
        matches = sorted(
            glob.glob(os.path.join(BRAIN_DIR, f"{k}_*.jpg"))
            + glob.glob(os.path.join(BRAIN_DIR, f"{k}_*.png")),
            key=os.path.getmtime,
            reverse=True,
        )
        # Ensure nb_4 doesn't accidentally match nb_4_hero
        if k == "nb_4":
            matches = [m for m in matches if "nb_4_hero" not in os.path.basename(m)]
        if not matches:
            print(f"MISSING: {k}")
            continue
        out_name = k.replace("_", "-") + ".png"
        tol = 32 if k == "nb_10" else 24
        process_one(matches[0], out_name, tolerance=tol)


if __name__ == "__main__":
    main()
