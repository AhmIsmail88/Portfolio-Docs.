"""Builds the portfolio site into dist/.

Runs on Cloudflare Pages on every push (build command:
`pip install -r requirements.txt && python build.py`, output dir: `dist`).

- Original files in projects/ never reach dist/: only watermarked,
  downscaled WebP copies do. PDFs (shop drawings) are rendered to images.
- The CV in cv/ is the only file published as-is.
"""
import json
import shutil
from pathlib import Path

import pymupdf
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).parent
DIST = ROOT / "dist"
CATEGORIES = {"design": "Design", "shop-drawings": "Shop Drawings", "site": "Execution"}
IMG_EXT = {".jpg", ".jpeg", ".png", ".webp", ".bmp", ".tif", ".tiff"}
MAX_SIDE = 1800      # big enough to view, too small to reuse drawings
THUMB_SIDE = 640
PDF_DPI = 120
QUALITY = 78


def watermark(im: Image.Image, text: str) -> Image.Image:
    im = im.convert("RGBA")
    w, h = im.size
    size = max(16, int(min(w, h) / 24))
    font = ImageFont.load_default(size=size)
    layer = Image.new("RGBA", (w * 2, h * 2), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    step_x = int(d.textlength(text, font=font) + size * 3)
    step_y = size * 5
    for row, y in enumerate(range(0, h * 2, step_y)):
        offset = (row % 2) * step_x // 2
        for x in range(-step_x, w * 2, step_x):
            d.text((x + offset, y), text, font=font, fill=(255, 255, 255, 80),
                   stroke_width=max(1, size // 18), stroke_fill=(0, 0, 0, 80))
    layer = layer.rotate(30, resample=Image.BICUBIC)
    left, top = (layer.width - w) // 2, (layer.height - h) // 2
    layer = layer.crop((left, top, left + w, top + h))
    return Image.alpha_composite(im, layer).convert("RGB")


def source_images(folder: Path):
    """Yield PIL images from images and PDF pages in folder, sorted by name."""
    for f in sorted(folder.iterdir(), key=lambda p: p.name.lower()):
        ext = f.suffix.lower()
        if ext in IMG_EXT:
            with Image.open(f) as im:
                yield im.convert("RGB")
        elif ext == ".pdf":
            with pymupdf.open(f) as doc:
                for page in doc:
                    pix = page.get_pixmap(dpi=PDF_DPI)
                    yield Image.frombytes("RGB", (pix.width, pix.height), pix.samples)


def save(im: Image.Image, path: Path, side: int, mark: str):
    im = im.copy()
    im.thumbnail((side, side))
    watermark(im, mark).save(path, "WEBP", quality=QUALITY)


def build():
    config = json.loads((ROOT / "site.config.json").read_text(encoding="utf-8"))
    mark = config.pop("watermark", config.get("name", ""))

    if DIST.exists():
        shutil.rmtree(DIST)
    shutil.copytree(ROOT / "web", DIST)

    cv = next(iter(sorted((ROOT / "cv").glob("*.pdf"))), None) if (ROOT / "cv").exists() else None
    if cv:
        (DIST / "cv").mkdir()
        shutil.copy2(cv, DIST / "cv" / cv.name)

    projects = []
    for pdir in sorted(p for p in (ROOT / "projects").iterdir() if p.is_dir()):
        info_file = pdir / "info.json"
        info = json.loads(info_file.read_text(encoding="utf-8")) if info_file.exists() else {}
        if info.get("hidden"):
            continue
        slug = pdir.name
        out = DIST / "media" / slug
        out.mkdir(parents=True)
        galleries, cover = {}, None
        for cat, label in CATEGORIES.items():
            if not (pdir / cat).is_dir():
                continue
            items = []
            for i, im in enumerate(source_images(pdir / cat), 1):
                name = f"{cat}-{i:02d}"
                save(im, out / f"{name}.webp", MAX_SIDE, mark)
                save(im, out / f"{name}-t.webp", THUMB_SIDE, mark)
                items.append({"full": f"media/{slug}/{name}.webp",
                              "thumb": f"media/{slug}/{name}-t.webp"})
            if items:
                galleries[cat] = {"label": label, "items": items}
                cover = cover or items[0]["thumb"]
        if galleries:
            projects.append({"slug": slug, **info, "cover": cover, "galleries": galleries})
            print(f"  {slug}: " + ", ".join(f"{len(g['items'])} {k}" for k, g in galleries.items()))

    data = {"site": config, "cv": f"cv/{cv.name}" if cv else None, "projects": projects}
    (DIST / "data.json").write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"Built {len(projects)} project(s) -> dist/")


if __name__ == "__main__":
    build()
