#!/usr/bin/env python3
"""Record HD showcase MP4 and optimized animated GIFs for README from preview.html."""

from pathlib import Path
import shutil
import subprocess
import tempfile
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
PREVIEW_URL = (ROOT / "preview.html").as_uri()
DOCS = ROOT / "docs" / "v2"
DOCS.mkdir(parents=True, exist_ok=True)

PRESETS = [
    "pikachu-aurora",
    "gengar-neon",
    "rayquaza-emerald",
    "charizard-ember",
    "umbreon-moonlight",
    "sylveon-pastel",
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


def webm_to_gif(src: Path, dst: Path, width: int, fps: int, trim_start: float = 0.25) -> None:
    palette = src.with_suffix(".palette.png")
    vf_base = f"fps={fps},scale={width}:-1:flags=lanczos"
    run_ffmpeg([
        "-ss", f"{trim_start:.2f}",
        "-i", str(src),
        "-vf", f"{vf_base},palettegen=max_colors=256:stats_mode=diff",
        str(palette),
    ])
    run_ffmpeg([
        "-ss", f"{trim_start:.2f}",
        "-i", str(src),
        "-i", str(palette),
        "-lavfi", f"{vf_base}[x];[x][1:v]paletteuse=dither=bayer:bayer_scale=3:diff_mode=rectangle",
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
    page.wait_for_timeout(1900)

    # 1) Cycle through 4 reactive states on Pikachu Aurora
    page.click('button[data-mode="tool"]')
    page.wait_for_timeout(1500)
    page.click('button[data-mode="waiting"]')
    page.wait_for_timeout(2400)
    page.click('button[data-mode="error"]')
    page.wait_for_timeout(1500)
    page.click('button[data-mode="working"]')
    page.wait_for_timeout(800)

    # 2) Switch presets live (Eclipse -> Amethyst -> Jade -> Light Sakura -> Celestial)
    page.click('button[data-preset="umbreon-moonlight"]')
    page.wait_for_timeout(1600)
    page.click('button[data-preset="gengar-neon"]')
    page.wait_for_timeout(1600)
    page.click('button[data-preset="rayquaza-emerald"]')
    page.wait_for_timeout(1500)
    page.click('button[data-preset="sylveon-pastel"]')
    page.wait_for_timeout(1800)
    page.click('button[data-preset="pikachu-aurora"]')
    page.wait_for_timeout(800)

    # 3) Live mix-and-match + toggle glass off to reveal full anime scene
    page.click('#seg-core button[data-val="masterball"]')
    page.wait_for_timeout(700)
    page.click("#btn-glass")
    page.click("#btn-collapse")
    page.wait_for_timeout(2100)

    video = page.video
    ctx.close()
    browser.close()

    webm = Path(video.path())
    webm_to_mp4(webm, DOCS / "demo.mp4", 1120, 718)
    webm_to_gif(webm, DOCS / "demo.gif", 720, fps=9, trim_start=0.3)
    print(f"Hero saved: demo.mp4 ({(DOCS/'demo.mp4').stat().st_size//1024}KB), demo.gif ({(DOCS/'demo.gif').stat().st_size//1024}KB)")


def record_states(p, tmp: Path) -> None:
    vdir = tmp / "states"
    vdir.mkdir(parents=True, exist_ok=True)
    browser = p.chromium.launch()
    ctx = browser.new_context(
        viewport={"width": 1120, "height": 700},
        record_video_dir=str(vdir),
        record_video_size={"width": 1120, "height": 700},
    )
    page = ctx.new_page()
    page.goto(PREVIEW_URL)
    page.wait_for_timeout(400)
    # Hide frosted glass & studio drawer, inject a crisp corner state badge for clarity
    page.click("#btn-glass")
    page.click("#btn-collapse")
    page.evaluate("""() => {
      document.querySelector('#btn-expand').style.display = 'none';
      const badge = document.createElement('div');
      badge.id = 'demo-badge';
      badge.style.cssText = 'position:fixed;top:24px;left:28px;z-index:99;padding:8px 16px;border-radius:999px;font:700 15px/1.2 -apple-system,sans-serif;background:rgba(8,12,24,0.82);color:#67e8f9;border:1.5px solid rgba(56,189,248,0.65);box-shadow:0 0 20px rgba(56,189,248,0.28);';
      badge.textContent = '⚡ Working · Aurora Flowing Beams';
      document.body.appendChild(badge);
    }""")
    page.wait_for_timeout(2000)

    for mode, text, color, border in [
        ("tool", "⚙ Tool Surge · Overdrive Speed", "#a855f7", "rgba(168,85,247,0.75)"),
        ("waiting", "★ Waiting · Amber Pulse & Capture Burst", "#fde047", "rgba(250,204,21,0.8)"),
        ("error", "▲ Error · Crimson Shock Pulse", "#fda4af", "rgba(244,63,94,0.8)"),
    ]:
        page.evaluate(
            """([m, t, c, b]) => {
              document.querySelector(`button[data-mode="${m}"]`).click();
              const el = document.getElementById('demo-badge');
              el.textContent = t;
              el.style.color = c;
              el.style.borderColor = b;
            }""",
            [mode, text, color, border],
        )
        page.wait_for_timeout(2200 if mode == "waiting" else 1800)

    video = page.video
    ctx.close()
    browser.close()

    webm = Path(video.path())
    webm_to_gif(webm, DOCS / "states-reactive.gif", 680, fps=9, trim_start=0.5)
    print(f"States saved: states-reactive.gif ({(DOCS/'states-reactive.gif').stat().st_size//1024}KB)")


def record_preset(p, tmp: Path, preset_id: str) -> None:
    vdir = tmp / preset_id
    vdir.mkdir(parents=True, exist_ok=True)
    browser = p.chromium.launch()
    ctx = browser.new_context(
        viewport={"width": 960, "height": 600},
        record_video_dir=str(vdir),
        record_video_size={"width": 960, "height": 600},
    )
    page = ctx.new_page()
    page.goto(PREVIEW_URL)
    page.wait_for_timeout(250)
    page.click(f'button[data-preset="{preset_id}"]')
    page.click("#btn-glass")
    page.click("#btn-collapse")
    page.evaluate("document.querySelector('#btn-expand').style.display='none'")
    page.wait_for_timeout(3400)

    video = page.video
    ctx.close()
    browser.close()

    webm = Path(video.path())
    out = DOCS / f"{preset_id}.gif"
    webm_to_gif(webm, out, 480, fps=11, trim_start=0.5)
    print(f"Preset saved: {out.name} ({out.stat().st_size//1024}KB)")


def main() -> None:
    tmp = Path(tempfile.mkdtemp(prefix="aurora-rec-"))
    try:
        with sync_playwright() as p:
            record_hero(p, tmp)
            record_states(p, tmp)
            for preset in PRESETS:
                record_preset(p, tmp, preset)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


if __name__ == "__main__":
    main()
