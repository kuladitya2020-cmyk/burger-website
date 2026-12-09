#!/usr/bin/env python3
"""Compress the 4 aligned CRUST. burger PNGs and build a standalone deploy-ready/ bundle
with all images embedded as Base64 data URIs (zero external /images dependency)."""

import base64
import io
import json
import os
import re
import shutil
from PIL import Image

ROOT = "/Users/kuladitya2020gmail.com/Downloads/1982-mercedes-w201"
SRC_DIR = os.path.join(ROOT, "crust-burger")
IMG_DIR = os.path.join(SRC_DIR, "images")
OUT_DIR = os.path.join(ROOT, "deploy-ready")
PREVIEW_DIR = "/Users/kuladitya2020gmail.com/.gemini/antigravity/brain/3dbad453-36a1-412d-beb0-a555f7ecd84e/scratch"

LAYERS = [
    ("bottom-bun", "bottom-bun.png"),
    ("lettuce", "lettuce.png"),
    ("patty", "patty.png"),
    ("top-bun", "top-bun.png"),
]


def compress_png_to_data_uri(path: str, max_width: int = 768) -> tuple[str, int, int, tuple[int, int]]:
    im = Image.open(path).convert("RGBA")
    orig_size = os.path.getsize(path)

    # Keep exact aspect ratio around ~768-800px wide (never upscale)
    if im.width > max_width:
        ratio = max_width / im.width
        im = im.resize((max_width, round(im.height * ratio)), Image.Resampling.LANCZOS)

    # Quantize with FASTOCTREE (256 RGBA colors) for sharp food detail + full smooth alpha
    quantized = im.quantize(colors=256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.FLOYDSTEINBERG)

    buf = io.BytesIO()
    quantized.save(buf, format="PNG", optimize=True, compress_level=9)
    raw_bytes = buf.getvalue()

    # Save visual preview to scratch so we can verify sharpness
    os.makedirs(PREVIEW_DIR, exist_ok=True)
    with open(os.path.join(PREVIEW_DIR, f"compressed_{os.path.basename(path)}"), "wb") as pf:
        pf.write(raw_bytes)

    b64 = base64.b64encode(raw_bytes).decode("ascii")
    return f"data:image/png;base64,{b64}", orig_size, len(raw_bytes), im.size


def main() -> None:
    os.makedirs(OUT_DIR, exist_ok=True)

    data_uris: dict[str, str] = {}
    total_orig = 0
    total_comp = 0

    for key, filename in LAYERS:
        src_path = os.path.join(IMG_DIR, filename)
        uri, orig_b, comp_b, dims = compress_png_to_data_uri(src_path, max_width=768)
        data_uris[key] = uri
        total_orig += orig_b
        total_comp += comp_b
        print(f"{filename:15s} {dims[0]}x{dims[1]}  {orig_b/1024:6.1f} KB -> {comp_b/1024:6.1f} KB  (base64: {len(uri)/1024:6.1f} KB)")

    print(f"TOTAL PNG: {total_orig/1024:.1f} KB -> {total_comp/1024:.1f} KB ({total_comp/total_orig*100:.0f}%)")

    # 1. Copy style.css cleanly
    shutil.copy2(os.path.join(SRC_DIR, "style.css"), os.path.join(OUT_DIR, "style.css"))

    # 2. Rewrite index.html: replace ./images/<layer>.png with data-layer="<layer>" + transparent 1x1 placeholder
    #    (and hydrate synchronously from embedded Base64 in script.js so images never duplicate and never 404)
    blank_gif = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
    with open(os.path.join(SRC_DIR, "index.html"), "r", encoding="utf-8") as f:
        html = f.read()

    for key, filename in LAYERS:
        pattern = rf'src="\./images/{re.escape(filename)}"'
        replacement = f'src="{blank_gif}" data-layer="{key}"'
        html, count = re.subn(pattern, replacement, html)
        assert count == 2, f"Expected 2 occurrences of {filename} in index.html, got {count}"

    assert "images/" not in html, "Found leftover images/ reference in deploy-ready/index.html!"

    with open(os.path.join(OUT_DIR, "index.html"), "w", encoding="utf-8") as f:
        f.write(html)

    # 3. Prepend embedded Base64 map + immediate hydration to script.js
    with open(os.path.join(SRC_DIR, "script.js"), "r", encoding="utf-8") as f:
        js = f.read()

    asset_block = (
        "// Embedded Base64 PNG burger layers (zero external /images dependency)\n"
        f"const EMBEDDED_LAYERS = {json.dumps(data_uris)};\n"
        "document.querySelectorAll('img[data-layer]').forEach((img) => {\n"
        "  const uri = EMBEDDED_LAYERS[img.dataset.layer];\n"
        "  if (uri) img.src = uri;\n"
        "});\n\n"
    )

    with open(os.path.join(OUT_DIR, "script.js"), "w", encoding="utf-8") as f:
        f.write(asset_block + js)

    # Verify deploy-ready directory contains ONLY index.html, style.css, script.js
    for entry in sorted(os.listdir(OUT_DIR)):
        p = os.path.join(OUT_DIR, entry)
        print(f"deploy-ready/{entry:12s} {os.path.getsize(p)/1024:6.1f} KB")


if __name__ == "__main__":
    main()
