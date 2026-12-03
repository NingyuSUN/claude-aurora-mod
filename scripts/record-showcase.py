#!/usr/bin/env python3
"""Record Claude Aurora v3.7.0 showcase media into docs/v5/ from preview.html.

Outputs:
  - docs/v5/demo.mp4             (1280x820 30fps H.264 HD hero walkthrough)
  - docs/v5/demo.gif             (< 2.0 MB size-capped hero walkthrough GIF)
  - docs/v5/buddy-milestones.gif (< 1.5 MB focused Buddy 10/100/200/500 milestone GIF)
  - docs/v5/studio-home.png      (Clean 3-row Home + per-effect switches + PowerTools glow)
  - docs/v5/mod-library.png      (Paginated Mod Library + update-safe custom Doubao Prism mod)
  - docs/v5/create-mode.png      (Visual Create Mode + live swatches + update-safe save)
"""
from __future__ import annotations

import base64
import shutil
import subprocess
import tempfile
import time
from pathlib import Path

from playwright.sync_api import Page, sync_playwright

ROOT = Path(__file__).resolve().parent.parent
PREVIEW = (ROOT / "preview.html").as_uri()
DOCS = ROOT / "docs" / "v5"
DOCS.mkdir(parents=True, exist_ok=True)
DEMO_TS = 1764800000000
MB = 1024 * 1024

CAPS = {
    "hero": int(1.92 * MB),        # strictly < 2.0 MB
    "milestones": int(1.42 * MB),  # strictly < 1.5 MB
}

GIF_LADDER = {
    "hero": [
        (760, 9, 128),
        (740, 8, 112),
        (700, 8, 96),
        (680, 7, 96),
        (640, 7, 80),
        (600, 7, 72),
        (560, 6, 64),
    ],
    "milestones": [
        (760, 11, 144),
        (740, 10, 128),
        (700, 10, 112),
        (680, 9, 96),
        (640, 9, 88),
        (600, 8, 80),
    ],
}

SCALE_FLAGS = "lanczos+accurate_rnd+full_chroma_int"
CHROMIUM_ARGS = ["--force-color-profile=srgb", "--hide-scrollbars", "--disable-gpu-vsync"]


def ffmpeg(*args: str) -> None:
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *args], check=True)


class Screencast:
    """Lossless PNG screencast via CDP with monotonic frame durations."""

    def __init__(self, page: Page, outdir: Path) -> None:
        self.page, self.dir = page, outdir
        self.dir.mkdir(parents=True, exist_ok=True)
        self.cdp = page.context.new_cdp_session(page)
        self.frames: list[tuple[float, Path]] = []
        self.cdp.on("Page.screencastFrame", self._on_frame)

    def _on_frame(self, ev: dict) -> None:
        now = time.monotonic()
        p = self.dir / f"f{len(self.frames):05d}.png"
        p.write_bytes(base64.b64decode(ev["data"]))
        self.frames.append((now, p))
        try:
            self.cdp.send("Page.screencastFrameAck", {"sessionId": ev["sessionId"]})
        except Exception:
            pass

    def start(self, w: int, h: int) -> None:
        self.cdp.send("Page.startScreencast", {"format": "png", "maxWidth": w, "maxHeight": h, "everyNthFrame": 1})

    def stop(self) -> Path:
        self.page.wait_for_timeout(140)
        t_end = time.monotonic()
        self.cdp.send("Page.stopScreencast")
        if len(self.frames) < 2:
            raise RuntimeError(f"screencast produced < 2 frames in {self.dir}")
        lines = ["ffconcat version 1.0"]
        for (ts, p), nxt in zip(self.frames, self.frames[1:] + [(t_end, None)]):
            dur = min(max(nxt[0] - ts, 0.008), 5.0)
            lines += [f"file '{p.name}'", f"duration {dur:.4f}"]
        lines.append(f"file '{self.frames[-1][1].name}'")
        lst = self.dir / "list.ffconcat"
        lst.write_text("\n".join(lines) + "\n")
        return lst


def encode_mp4(lst: Path, dst: Path, w: int = 1280, h: int = 820) -> None:
    ffmpeg(
        "-f", "concat", "-safe", "0", "-i", str(lst),
        "-vf", f"fps=30,scale={w}:{h}:flags={SCALE_FLAGS},format=yuv420p",
        "-c:v", "libx264", "-crf", "19", "-preset", "medium", "-tune", "animation",
        "-movflags", "+faststart", "-an", str(dst),
    )


def encode_gif_capped(lst: Path, dst: Path, kind: str, crop: str | None = None) -> tuple[int, int, int, int]:
    cap = CAPS[kind]
    palette = lst.with_name("palette.png")
    crop_prefix = f"{crop}," if crop else ""
    for i, (w, fps, colors) in enumerate(GIF_LADDER[kind]):
        base = f"{crop_prefix}fps={fps},scale={w}:-2:flags={SCALE_FLAGS}"
        ffmpeg(
            "-f", "concat", "-safe", "0", "-i", str(lst),
            "-vf", f"{base},palettegen=max_colors={colors}:stats_mode=diff:reserve_transparent=0",
            str(palette),
        )
        ffmpeg(
            "-f", "concat", "-safe", "0", "-i", str(lst), "-i", str(palette),
            "-lavfi", f"[0:v]{base}[x];[x][1:v]paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle:new=0",
            "-loop", "0", "-final_delay", "70", str(dst),
        )
        size = dst.stat().st_size
        if size >= cap and i >= 2 and shutil.which("gifsicle"):
            tmp = dst.with_suffix(".lossy.gif")
            subprocess.run(["gifsicle", "-O3", "--lossy=30", str(dst), "-o", str(tmp)], check=True)
            if tmp.stat().st_size < cap:
                tmp.replace(dst)
                size = dst.stat().st_size
            else:
                tmp.unlink(missing_ok=True)
        if size < cap:
            palette.unlink(missing_ok=True)
            return w, fps, colors, size
    palette.unlink(missing_ok=True)
    dst.unlink(missing_ok=True)
    raise SystemExit(f"{dst.name}: no ladder rung fits {cap / MB:.2f} MB; shorten timeline")


def open_page(p, w: int, h: int, gif: bool, extra_qs: str = ""):
    browser = p.chromium.launch(args=CHROMIUM_ARGS)
    ctx = browser.new_context(viewport={"width": w, "height": h}, device_scale_factor=1, reduced_motion="no-preference")
    page = ctx.new_page()
    parts = [f"demoTs={DEMO_TS}"]
    if gif:
        parts.append("capture=gif")
    if extra_qs:
        parts.append(extra_qs)
    page.goto(PREVIEW + "?" + "&".join(parts))
    page.wait_for_function("window.__auroraReady === true")
    page.wait_for_timeout(450)
    return browser, page


def demo_click(page: Page, sel: str, hold_after_ms: int = 450) -> None:
    page.evaluate(f"window.demoClickSelector({sel!r}, 150)")
    page.wait_for_timeout(340 + hold_after_ms)


def hero_timeline(page: Page) -> None:
    # 1. Start on native Desktop Quick Dock + PowerTools running glow
    page.wait_for_timeout(850)

    # 2. Open Clean 3-row Studio Home & demonstrate independent per-effect switches
    demo_click(page, "#dock-open", 500)
    demo_click(page, "#fx-sidebar", 550)   # pause Sidebar glow independently
    demo_click(page, "#fx-sidebar", 550)   # resume PowerTools Sidebar glow
    demo_click(page, "#fx-composer", 450)  # pause Chat beam independently
    demo_click(page, "#fx-composer", 450)  # resume Chat beam

    # 3. Drill into Mod Library (categories + pagination + Built-in & Custom Mods)
    demo_click(page, "#go-mods", 450)
    demo_click(page, '[data-preset="braun-industrial"]', 650)
    demo_click(page, "#mods-next", 350)
    demo_click(page, '[data-preset="swiss-bauhaus"]', 700)
    demo_click(page, '[data-preset="doubao-prism"]', 750)
    demo_click(page, "#mods-prev", 300)
    demo_click(page, '[data-preset="apple-glass"]', 500)

    # 4. Drill into Buddy Gallery + Direct-Click Bongo Cat through 10 / 100 / 200 / 500 Milestones
    demo_click(page, "#tab-back-home", 250)
    demo_click(page, "#go-buddies", 400)
    demo_click(page, "#buddy-hitbox", 320)  # 8 -> 9
    demo_click(page, "#buddy-hitbox", 850)  # 9 -> 10 (Tier 1: Golden Spark!)
    demo_click(page, '[data-ms="100"]', 850)  # Tier 2: Neon Prism!
    demo_click(page, '[data-ms="200"]', 850)  # Tier 3: Solar Crown!
    demo_click(page, '[data-ms="500"]', 1050) # Tier 4: Celestial Supernova!
    page.evaluate("window.hideDemoCursor()")
    page.wait_for_timeout(450)


def hero_gif_timeline(page: Page) -> None:
    # Compact, ultra-crisp 11s GIF walkthrough (< 2.0 MB!)
    page.wait_for_timeout(650)
    demo_click(page, "#dock-open", 400)
    demo_click(page, "#fx-sidebar", 420)
    demo_click(page, "#fx-sidebar", 420)
    demo_click(page, "#go-mods", 350)
    demo_click(page, '[data-preset="braun-industrial"]', 550)
    demo_click(page, "#mods-next", 260)
    demo_click(page, '[data-preset="doubao-prism"]', 650)
    demo_click(page, "#mods-prev", 240)
    demo_click(page, '[data-preset="apple-glass"]', 380)
    demo_click(page, "#tab-back-home", 220)
    demo_click(page, "#go-buddies", 320)
    demo_click(page, "#buddy-hitbox", 220)
    demo_click(page, "#buddy-hitbox", 680)   # 10 Golden Spark!
    demo_click(page, '[data-ms="200"]', 680) # 200 Solar Crown!
    demo_click(page, '[data-ms="500"]', 820) # 500 Celestial Supernova!
    page.evaluate("window.hideDemoCursor()")
    page.wait_for_timeout(350)


def milestones_timeline(page: Page) -> None:
    page.wait_for_timeout(450)
    # Direct click Bongo Cat 8 -> 9 -> 10 (Golden Spark)
    demo_click(page, "#buddy-hitbox", 280)
    demo_click(page, "#buddy-hitbox", 950)
    # Tier 2: 100 Neon Prism
    demo_click(page, '[data-ms="100"]', 950)
    # Tier 3: 200 Solar Crown
    demo_click(page, '[data-ms="200"]', 950)
    # Tier 4: 500 Celestial Supernova
    demo_click(page, '[data-ms="500"]', 1050)
    # Switch to update-safe Doubao & DeepSeek standalone Buddies!
    demo_click(page, '[data-select-buddy="doubao"]', 450)
    demo_click(page, "#buddy-hitbox", 700)
    demo_click(page, '[data-select-buddy="deepseek"]', 450)
    demo_click(page, "#buddy-hitbox", 750)
    page.evaluate("window.hideDemoCursor()")
    page.wait_for_timeout(350)


def record(p, tmp: Path, name: str, w: int, h: int, gif: bool, extra_qs: str, timeline) -> Path:
    browser, page = open_page(p, w, h, gif, extra_qs)
    try:
        sc = Screencast(page, tmp / name)
        sc.start(w, h)
        timeline(page)
        return sc.stop()
    finally:
        browser.close()


def capture_static_screenshots(p) -> None:
    browser, page = open_page(p, 1280, 820, False, "open=1&tab=browse&taps=200")
    try:
        page.wait_for_timeout(450)
        page.screenshot(path=str(DOCS / "studio-home.png"))
        report(DOCS / "studio-home.png")

        # Mod Library (Page 2 showing Swiss Light, Phosphor, Nordic, Doubao Prism, DeepSeek Abyss)
        page.click("#go-mods")
        page.click("#mods-next")
        page.click('[data-preset="doubao-prism"]')
        page.wait_for_timeout(350)
        page.screenshot(path=str(DOCS / "mod-library.png"))
        report(DOCS / "mod-library.png")

        # Visual Create Mode with live swatches
        page.click("#tab-go-create")
        page.click('[data-swatch="cyan"]')
        page.wait_for_timeout(350)
        page.screenshot(path=str(DOCS / "create-mode.png"))
        report(DOCS / "create-mode.png")
    finally:
        browser.close()


def report(path: Path, extra: str = "") -> None:
    print(f"  {path.relative_to(ROOT)}  {path.stat().st_size / MB:.2f} MB ({path.stat().st_size:,} B) {extra}", flush=True)


def main() -> None:
    tmp = Path(tempfile.mkdtemp(prefix="aurora-v5-"))
    try:
        with sync_playwright() as p:
            print("1/4 Capturing static v3.7.0 UI screenshots...")
            capture_static_screenshots(p)

            print("2/4 Recording docs/v5/demo.mp4 (1280x820 30fps HD)...")
            lst_mp4 = record(p, tmp, "hero-mp4", 1280, 820, False, "", hero_timeline)
            encode_mp4(lst_mp4, DOCS / "demo.mp4", 1280, 820)
            report(DOCS / "demo.mp4")

            print("3/4 Encoding docs/v5/demo.gif (< 2.0 MB)...")
            lst_gif = record(p, tmp, "hero-gif", 1280, 820, True, "", hero_gif_timeline)
            w, f, c, _ = encode_gif_capped(lst_gif, DOCS / "demo.gif", "hero")
            report(DOCS / "demo.gif", f"[{w}px {f}fps {c}c]")

            print("4/4 Recording docs/v5/buddy-milestones.gif (< 1.5 MB)...")
            lst_ms = record(p, tmp, "milestones", 1280, 820, True, "open=1&tab=buddies&taps=8", milestones_timeline)
            # Crop cleanly to active Milestone Toast + Buddy Gallery + Bongo Cat / Doubao / DeepSeek stage (1000x496)
            w, f, c, _ = encode_gif_capped(lst_ms, DOCS / "buddy-milestones.gif", "milestones", crop="crop=1000:496:266:312")
            report(DOCS / "buddy-milestones.gif", f"[{w}px {f}fps {c}c]")
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


if __name__ == "__main__":
    main()
