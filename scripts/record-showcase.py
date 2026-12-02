#!/usr/bin/env python3
"""Record v3 HD showcase MP4 and optimized animated GIFs into docs/v3/ from preview.html."""

from pathlib import Path
import shutil
import subprocess
import tempfile
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
PREVIEW_URL = (ROOT / "preview.html").as_uri()
DOCS = ROOT / "docs" / "v3"
DOCS.mkdir(parents=True, exist_ok=True)

FEATURED_PRESETS = [
    "apple-glass",
    "braun-industrial",
    "pixel-craft",
    "obsidian-eclipse",
    "kyoto-paper",
    "pokemon-volt",
]


def run_ffmpeg(args: list[str]) -> None:
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *args], check=True)


def webm_to_mp4(src: Path, dst: Path, width: int, height: int) -> None:
    run_ffmpeg([
        "-i", str(src),
        "-vf", f"scale={width}:{height}:flags=lanczos,format=yuv420p",
        "-c:v", "libx264",
        "-crf", "22",
        "-preset", "medium",
        "-movflags", "+faststart",
        "-an",
        str(dst),
    ])


def webm_to_gif(src: Path, dst: Path, width: int, fps: int, max_colors: int = 128, trim_start: float = 0.25) -> None:
    palette = src.with_suffix(".palette.png")
    vf_base = f"fps={fps},scale={width}:-1:flags=lanczos"
    run_ffmpeg([
        "-ss", f"{trim_start:.2f}",
        "-i", str(src),
        "-vf", f"{vf_base},palettegen=max_colors={max_colors}:stats_mode=diff",
        str(palette),
    ])
    run_ffmpeg([
        "-ss", f"{trim_start:.2f}",
        "-i", str(src),
        "-i", str(palette),
        "-lavfi", f"{vf_base}[x];[x][1:v]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle",
        str(dst),
    ])
    palette.unlink(missing_ok=True)


def record_hero(p, tmp: Path) -> None:
    vdir = tmp / "hero"
    vdir.mkdir(parents=True, exist_ok=True)
    browser = p.chromium.launch()
    ctx = browser.new_context(
        viewport={"width": 1280, "height": 820},
        record_video_dir=str(vdir),
        record_video_size={"width": 1280, "height": 820},
    )
    page = ctx.new_page()
    page.goto(PREVIEW_URL)
    page.wait_for_timeout(1800)

    # 1) Showcase design diversity: Apple Glass -> Braun Industrial -> Retro Pixel -> Obsidian -> Kyoto Light -> Pokémon
    for pid, wait_ms in [
        ("braun-industrial", 1800),
        ("pixel-craft", 1800),
        ("obsidian-eclipse", 1400),
        ("kyoto-paper", 1600),
        ("pokemon-volt", 1600),
        ("apple-glass", 900),
    ]:
        page.click(f'button[data-preset="{pid}"]')
        page.wait_for_timeout(wait_ms)

    # 2) Showcase selectable Glow Zones (Dialog+Tasks -> Dialog Only -> Tasks Only -> All)
    for zone, wait_ms in [("composer", 1200), ("tasks", 1200), ("composer-tasks", 900)]:
        page.click(f'#seg-zone button[data-val="{zone}"]')
        page.wait_for_timeout(wait_ms)

    # 3) Showcase reactive Waiting (Amber) & Error (Crimson) states
    page.click('button[data-mode="waiting"]')
    page.wait_for_timeout(1600)
    page.click('button[data-mode="error"]')
    page.wait_for_timeout(1200)

    video = page.video
    ctx.close()
    browser.close()

    webm = Path(video.path())
    webm_to_mp4(webm, DOCS / "demo.mp4", 1120, 718)
    webm_to_gif(webm, DOCS / "demo.gif", 700, fps=8, max_colors=128, trim_start=0.3)
    print(f"Hero saved: demo.mp4 ({(DOCS/'demo.mp4').stat().st_size//1024}KB), demo.gif ({(DOCS/'demo.gif').stat().st_size//1024}KB)")


def record_zones(p, tmp: Path) -> None:
    vdir = tmp / "zones"
    vdir.mkdir(parents=True, exist_ok=True)
    browser = p.chromium.launch()
    ctx = browser.new_context(
        viewport={"width": 1160, "height": 740},
        record_video_dir=str(vdir),
        record_video_size={"width": 1160, "height": 740},
    )
    page = ctx.new_page()
    page.goto(PREVIEW_URL)
    page.wait_for_timeout(400)
    page.click("#btn-collapse")
    page.evaluate("document.querySelector('#btn-expand').style.display='none'")
    page.wait_for_timeout(1600)

    for zone in ["composer", "tasks", "all", "composer-tasks"]:
        page.evaluate(f'document.querySelector(\'#seg-zone button[data-val="{zone}"]\').click()')
        page.wait_for_timeout(1700)

    for mode in ["waiting", "error"]:
        page.evaluate(f'document.querySelector(\'button[data-mode="{mode}"]\').click()')
        page.wait_for_timeout(1600)

    video = page.video
    ctx.close()
    browser.close()

    webm = Path(video.path())
    webm_to_gif(webm, DOCS / "glow-zones.gif", 680, fps=9, max_colors=128, trim_start=0.45)
    print(f"Zones saved: glow-zones.gif ({(DOCS/'glow-zones.gif').stat().st_size//1024}KB)")


def record_preset(p, tmp: Path, preset_id: str) -> None:
    vdir = tmp / preset_id
    vdir.mkdir(parents=True, exist_ok=True)
    browser = p.chromium.launch()
    ctx = browser.new_context(
        viewport={"width": 1080, "height": 680},
        record_video_dir=str(vdir),
        record_video_size={"width": 1080, "height": 680},
    )
    page = ctx.new_page()
    page.goto(PREVIEW_URL)
    page.wait_for_timeout(200)
    page.click(f'button[data-preset="{preset_id}"]')
    page.click("#btn-collapse")
    page.evaluate("document.querySelector('#btn-expand').style.display='none'")
    page.wait_for_timeout(3000)

    video = page.video
    ctx.close()
    browser.close()

    webm = Path(video.path())
    out = DOCS / f"{preset_id}.gif"
    webm_to_gif(webm, out, 480, fps=10, max_colors=128, trim_start=0.45)
    print(f"Preset saved: {out.name} ({out.stat().st_size//1024}KB)")


def main() -> None:
    tmp = Path(tempfile.mkdtemp(prefix="aurora-v3-"))
    try:
        with sync_playwright() as p:
            record_hero(p, tmp)
            record_zones(p, tmp)
            for preset in FEATURED_PRESETS:
                record_preset(p, tmp, preset)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


if __name__ == "__main__":
    main()
