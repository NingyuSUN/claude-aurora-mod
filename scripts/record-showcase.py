#!/usr/bin/env python3
"""Record v4 showcase (MP4 + size-capped GIFs) into docs/v4/ from preview.html.

Frames come from CDP Page.startScreencast as lossless PNG (razor-sharp text), resampled
to constant fps through an ffconcat list. GIFs go through an encode ladder until they
fit strictly under their hard size cap (< 4.5 MB hero/zones, < 4.0 MB chat, < 1.0 MB tiles).
"""
from __future__ import annotations

import base64
import shutil
import subprocess
import sys
import tempfile
import time
from pathlib import Path

from playwright.sync_api import Page, sync_playwright

ROOT = Path(__file__).resolve().parent.parent
PREVIEW = (ROOT / "preview.html").as_uri()
DOCS = ROOT / "docs" / "v4"
DOCS.mkdir(parents=True, exist_ok=True)
DEMO_TS = 1764800000000
MB = 1024 * 1024

HERO_PRESETS = [
    "braun-industrial",
    "pixel-craft",
    "swiss-bauhaus",
    "crt-phosphor",
    "obsidian-eclipse",
    "kyoto-paper",
]
GRID_PRESETS = [
    "apple-glass",
    "braun-industrial",
    "pixel-craft",
    "swiss-bauhaus",
    "crt-phosphor",
    "obsidian-eclipse",
    "kyoto-paper",
    "nordic-frost",
    "linear-cyber",
]

CAPS = {"hero": 4.5 * MB, "zones": 4.5 * MB, "chat": 4.0 * MB, "preset": 1.0 * MB}
GIF_LADDER = {
    "hero":   [(760, 10, 160), (760, 9, 128), (720, 9, 128), (720, 8, 112), (680, 8, 96), (640, 8, 96)],
    "zones":  [(720, 12, 128), (720, 10, 128), (680, 10, 112), (680, 9, 96), (640, 9, 96)],
    "chat":   [(720, 14, 160), (720, 12, 144), (720, 10, 128), (680, 10, 112), (640, 10, 96)],
    "preset": [(480, 12, 128), (480, 10, 112), (460, 10, 96), (440, 9, 96), (420, 8, 80)],
}
SCALE_FLAGS = "lanczos+accurate_rnd+full_chroma_int"
CHROMIUM_ARGS = ["--force-color-profile=srgb", "--hide-scrollbars", "--disable-gpu-vsync"]


def ffmpeg(*args: str) -> None:
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *args], check=True)


class Screencast:
    """Lossless PNG screencast via CDP with monotonic timestamps."""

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
        self.page.wait_for_timeout(120)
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


def encode_mp4(lst: Path, dst: Path, w: int = 1120, h: int = 718) -> None:
    ffmpeg(
        "-f", "concat", "-safe", "0", "-i", str(lst),
        "-vf", f"fps=30,scale={w}:{h}:flags={SCALE_FLAGS},format=yuv420p",
        "-c:v", "libx264", "-crf", "20", "-preset", "medium", "-tune", "animation",
        "-movflags", "+faststart", "-an", str(dst),
    )


def encode_gif_capped(lst: Path, dst: Path, kind: str) -> tuple[int, int, int, int]:
    cap = CAPS[kind]
    palette = lst.with_name("palette.png")
    for i, (w, fps, colors) in enumerate(GIF_LADDER[kind]):
        base = f"fps={fps},scale={w}:-2:flags={SCALE_FLAGS}"
        ffmpeg(
            "-f", "concat", "-safe", "0", "-i", str(lst),
            "-vf", f"{base},palettegen=max_colors={colors}:stats_mode=diff:reserve_transparent=0",
            str(palette),
        )
        ffmpeg(
            "-f", "concat", "-safe", "0", "-i", str(lst), "-i", str(palette),
            "-lavfi", f"[0:v]{base}[x];[x][1:v]paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle:new=0",
            "-loop", "0", "-final_delay", "60", str(dst),
        )
        size = dst.stat().st_size
        if size >= cap and i >= 3 and kind != "preset" and shutil.which("gifsicle"):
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
    raise SystemExit(f"{dst.name}: no ladder rung fits {cap / MB:.1f} MB; shorten the timeline")


def open_page(p, w: int, h: int, gif: bool):
    browser = p.chromium.launch(args=CHROMIUM_ARGS)
    ctx = browser.new_context(viewport={"width": w, "height": h}, device_scale_factor=1, reduced_motion="no-preference")
    page = ctx.new_page()
    qs = f"?capture=gif&demoTs={DEMO_TS}" if gif else f"?demoTs={DEMO_TS}"
    page.goto(PREVIEW + qs)
    page.wait_for_function("window.__auroraReady === true")
    page.wait_for_timeout(600)
    return browser, page


def has_preset(page: Page, pid: str) -> bool:
    ok = page.evaluate(f"!!document.querySelector('button[data-preset=\"{pid}\"]:not(.is-missing)')")
    if not ok:
        print(f"  ! preset {pid} not in engine yet: skipped", file=sys.stderr)
    return ok


def collapse_studio(page: Page) -> None:
    page.click("#btn-collapse")
    page.evaluate("document.querySelector('#btn-expand').style.display='none'")
    page.wait_for_timeout(350)


def click_js(page: Page, sel: str) -> None:
    page.evaluate(f"document.querySelector({sel!r}).click()")


def run_chat_demo(page: Page, recipe: str = "cyber-rain") -> None:
    page.evaluate(f"window.__demoDone = false; window.playChatBuilderDemo({recipe!r}).then(() => window.__demoDone = true)")
    page.wait_for_function("window.__demoDone === true", timeout=15000)


def hero_timeline(page: Page) -> None:
    page.wait_for_timeout(1500)
    for pid, hold in zip(HERO_PRESETS, [1500, 1400, 1500, 1500, 1400, 1500]):
        if has_preset(page, pid):
            page.click(f'button[data-preset="{pid}"]')
            page.wait_for_timeout(hold)
    page.click('button[data-preset="apple-glass"]')
    page.wait_for_timeout(600)
    for zone, hold in [("composer", 1200), ("tasks", 1200), ("composer-tasks", 800)]:
        page.click(f'#seg-zone button[data-val="{zone}"]')
        page.wait_for_timeout(hold)
    page.click("#btn-chat-mode")
    page.wait_for_function("document.getElementById('chatmod-status').textContent.startsWith('live')", timeout=15000)
    page.wait_for_timeout(2000)
    page.click('#mode-seg button[data-mode="waiting"]')
    page.wait_for_timeout(1400)


def record(p, tmp: Path, name: str, w: int, h: int, gif: bool, setup, timeline) -> Path:
    browser, page = open_page(p, w, h, gif)
    try:
        setup(page)
        sc = Screencast(page, tmp / name)
        sc.start(w, h)
        timeline(page)
        return sc.stop()
    finally:
        browser.close()


def report(path: Path, extra: str = "") -> None:
    print(f"  {path.relative_to(ROOT)}  {path.stat().st_size / MB:.2f} MB {extra}", flush=True)


def main() -> None:
    tmp = Path(tempfile.mkdtemp(prefix="aurora-v4-"))
    try:
        with sync_playwright() as p:
            lst = record(p, tmp, "hero-mp4", 1280, 820, False, lambda pg: None, hero_timeline)
            encode_mp4(lst, DOCS / "demo.mp4")
            report(DOCS / "demo.mp4")

            lst = record(p, tmp, "hero-gif", 1280, 820, True, lambda pg: None, hero_timeline)
            w, f, c, _ = encode_gif_capped(lst, DOCS / "demo.gif", "hero")
            report(DOCS / "demo.gif", f"[{w}px {f}fps {c}c]")

            def zones(pg: Page) -> None:
                for zone, hold in [("composer-tasks", 1700), ("composer", 1600), ("tasks", 1600), ("all", 1600)]:
                    click_js(pg, f'#seg-zone button[data-val="{zone}"]')
                    pg.wait_for_timeout(hold)
                for mode, hold in [("waiting", 1800), ("error", 1600)]:
                    click_js(pg, f'#mode-seg button[data-mode="{mode}"]')
                    pg.wait_for_timeout(hold)
                click_js(pg, '#mode-seg button[data-mode="working"]')
                click_js(pg, '#seg-zone button[data-val="off"]')
                pg.wait_for_timeout(900)

            lst = record(p, tmp, "zones", 1160, 740, True, collapse_studio, zones)
            w, f, c, _ = encode_gif_capped(lst, DOCS / "glow-zones.gif", "zones")
            report(DOCS / "glow-zones.gif", f"[{w}px {f}fps {c}c]")

            def chat(pg: Page) -> None:
                pg.wait_for_timeout(500)
                run_chat_demo(pg, "cyber-rain")
                pg.wait_for_timeout(1500)

            lst = record(p, tmp, "chat", 1160, 740, True, collapse_studio, chat)
            w, f, c, _ = encode_gif_capped(lst, DOCS / "chat-builder.gif", "chat")
            report(DOCS / "chat-builder.gif", f"[{w}px {f}fps {c}c]")

            for pid in GRID_PRESETS:
                def setup(pg: Page, pid=pid) -> None:
                    if not has_preset(pg, pid):
                        raise LookupError(pid)
                    pg.click(f'button[data-preset="{pid}"]')
                    pg.click('#seg-zone button[data-val="composer-tasks"]')
                    collapse_studio(pg)
                    pg.wait_for_timeout(450)

                def tile(pg: Page) -> None:
                    pg.wait_for_timeout(1600)
                    click_js(pg, '#mode-seg button[data-mode="waiting"]')
                    pg.wait_for_timeout(1400)

                try:
                    lst = record(p, tmp, pid, 1080, 680, True, setup, tile)
                except LookupError:
                    continue
                out = DOCS / f"{pid}.gif"
                w, f, c, _ = encode_gif_capped(lst, out, "preset")
                report(out, f"[{w}px {f}fps {c}c]")
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


if __name__ == "__main__":
    main()
