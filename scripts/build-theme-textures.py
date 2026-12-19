"""Generate optimized native Chrome theme textures and dashboard preview images
from owner-provided source artwork in ThemeTextures/ without modifying originals.
"""
from pathlib import Path
import hashlib
import json
from PIL import Image, ImageEnhance, ImageOps

ROOT = Path(__file__).resolve().parent.parent
SRC_DIR = ROOT / "ThemeTextures"
THEMES_DIR = ROOT / "companion-themes"
PREVIEW_DIR = ROOT / "public" / "theme-previews"

# Maps source filename -> (theme folder, display name, frame crop box [y0, y1], center crop box [x0, y0, x1, y1], frame darken, toolbar blend, tab blend)
SPECS = [
    ("platinum.png", "platinum", "Manifest Platinum", (0, 220), (180, 280, 1490, 600), 0.56, 0.45, 0.58),
    ("acid-racing.png", "acid-racing", "Manifest Acid Racing", (0, 220), (260, 290, 1410, 610), 0.54, 0.48, 0.62),
    ("crimson.png", "redline", "Manifest Crimson", (0, 240), (250, 300, 1420, 600), 0.52, 0.48, 0.62),
    ("electric-blue.png", "electric-blue", "Manifest Electric Blue", (0, 220), (220, 350, 1450, 670), 0.56, 0.46, 0.62),
    ("amber-gt.png", "amber-gt", "Manifest Amber GT", (0, 220), (280, 300, 1390, 610), 0.54, 0.48, 0.62),
    ("ultraviolet.png", "ultraviolet", "Manifest Ultraviolet", (0, 220), (250, 330, 1420, 650), 0.52, 0.46, 0.60),
]


def blend_toward(img: Image.Image, rgb: tuple[int, int, int], amount: float) -> Image.Image:
    base = Image.new("RGB", img.size, rgb)
    return Image.blend(img, base, amount)


def save_optimized_png(img: Image.Image, path: Path, colors: int = 160) -> int:
    path.parent.mkdir(parents=True, exist_ok=True)
    # Adaptive palette quantization keeps dark textures crisp and compact for Chrome themes.
    quant = img.quantize(colors=colors, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.FLOYDSTEINBERG)
    quant.save(path, format="PNG", optimize=True, compress_level=9)
    return path.stat().st_size


def main() -> None:
    PREVIEW_DIR.mkdir(parents=True, exist_ok=True)
    report = []
    total_src = 0
    total_opt = 0
    total_preview = 0

    for src_name, folder, display_name, frame_y, center_box, frame_darken, toolbar_blend, tab_blend in SPECS:
        src_path = SRC_DIR / src_name
        manifest_path = THEMES_DIR / folder / "manifest.json"
        if not src_path.exists():
            raise FileNotFoundError(f"Missing source texture: {src_path}")
        if not manifest_path.exists():
            raise FileNotFoundError(f"Missing theme manifest: {manifest_path}")

        src_bytes = src_path.read_bytes()
        src_sha = hashlib.sha256(src_bytes).hexdigest()
        total_src += len(src_bytes)

        manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
        colors = manifest["theme"]["colors"]
        frame_rgb = tuple(colors["frame"])
        frame_inactive_rgb = tuple(colors["frame_inactive"])
        toolbar_rgb = tuple(colors["toolbar"])

        with Image.open(src_path) as raw:
            im = raw.convert("RGB")
            w, h = im.size

            # 1) Active browser frame & tab-strip background (1672 x 120)
            frame_crop = im.crop((0, frame_y[0], w, frame_y[1])).resize((1672, 120), Image.Resampling.LANCZOS)
            frame_img = blend_toward(frame_crop, frame_rgb, frame_darken)

            # 2) Inactive browser frame (subtly dimmed & desaturated)
            inactive_base = ImageEnhance.Color(frame_crop).enhance(0.45)
            inactive_img = blend_toward(inactive_base, frame_inactive_rgb, min(0.76, frame_darken + 0.16))

            # 3) Toolbar / active tab / bookmarks bar (1200 x 128)
            center_crop = im.crop(center_box)
            toolbar_crop = center_crop.resize((1200, 128), Image.Resampling.LANCZOS)
            toolbar_img = blend_toward(toolbar_crop, toolbar_rgb, toolbar_blend)

            # 4) Inactive tab background (800 x 44)
            tab_crop = center_crop.resize((800, 44), Image.Resampling.LANCZOS)
            tab_img = blend_toward(tab_crop, frame_rgb, tab_blend)

            # 5) Dashboard Appearance preview (480 x 192 WebP — crisp material + accent trim)
            prev_top = im.crop((0, frame_y[0], w, frame_y[1])).resize((480, 96), Image.Resampling.LANCZOS)
            prev_bot = center_crop.resize((480, 96), Image.Resampling.LANCZOS)
            preview = Image.new("RGB", (480, 192))
            preview.paste(blend_toward(prev_top, frame_rgb, 0.25), (0, 0))
            preview.paste(blend_toward(prev_bot, toolbar_rgb, 0.22), (0, 96))

        out_dir = THEMES_DIR / folder / "images"
        s_frame = save_optimized_png(frame_img, out_dir / "frame.png", colors=192)
        s_inact = save_optimized_png(inactive_img, out_dir / "frame-inactive.png", colors=128)
        s_tool = save_optimized_png(toolbar_img, out_dir / "toolbar.png", colors=128)
        s_tab = save_optimized_png(tab_img, out_dir / "tab-background.png", colors=96)
        opt_sum = s_frame + s_inact + s_tool + s_tab
        total_opt += opt_sum

        prev_path = PREVIEW_DIR / f"{folder}.webp"
        preview.save(prev_path, format="WEBP", quality=82, method=6)
        s_prev = prev_path.stat().st_size
        total_preview += s_prev

        # Update companion theme manifest with version 1.3.0 and supported Chrome theme image keys
        manifest["version"] = "1.3.0"
        manifest["name"] = display_name
        manifest["description"] = f"Manifest V1.3.0 textured companion theme ({display_name})"
        manifest["theme"]["images"] = {
            "theme_frame": "images/frame.png",
            "theme_frame_inactive": "images/frame-inactive.png",
            "theme_toolbar": "images/toolbar.png",
            "theme_tab_background": "images/tab-background.png",
        }
        # Repeat horizontally along top so narrow/wide windows keep texture crisp
        manifest["theme"]["tiling"] = {
            "theme_frame": "repeat-x",
            "theme_frame_inactive": "repeat-x",
            "theme_toolbar": "repeat",
            "theme_tab_background": "repeat-x",
        }
        manifest_path.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")

        report.append({
            "source": src_name,
            "folder": folder,
            "displayName": display_name,
            "sourceBytes": len(src_bytes),
            "sourceSha256": src_sha,
            "frameBytes": s_frame,
            "frameInactiveBytes": s_inact,
            "toolbarBytes": s_tool,
            "tabBackgroundBytes": s_tab,
            "themeImagesTotalBytes": opt_sum,
            "previewWebpBytes": s_prev,
        })

    print(json.dumps({
        "themes": report,
        "totalSourceBytes": total_src,
        "totalOptimizedThemePngBytes": total_opt,
        "reductionPercent": round((1 - total_opt / total_src) * 100, 1),
        "totalDashboardPreviewWebpBytes": total_preview,
    }, indent=2))


if __name__ == "__main__":
    main()
