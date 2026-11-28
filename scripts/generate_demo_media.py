"""
Generates real screenshots and an animated demo walkthrough GIF
from the running serverless application.
"""

import os
import subprocess
import time
from PIL import Image

CHROME_BIN = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
DOCS_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "docs"))
os.makedirs(DOCS_DIR, exist_ok=True)

TARGETS = [
    {
        "name": "login",
        "url": "http://127.0.0.1:3000/?login=1",
        "duration": 2400,
    },
    {
        "name": "dashboard",
        "url": "http://127.0.0.1:3000/?tab=dashboard",
        "duration": 2500,
    },
    {
        "name": "upload",
        "url": "http://127.0.0.1:3000/?tab=upload",
        "duration": 2200,
    },
    {
        "name": "gallery",
        "url": "http://127.0.0.1:3000/?tab=gallery",
        "duration": 2500,
    },
    {
        "name": "detail",
        "url": "http://127.0.0.1:3000/?tab=gallery&detail=1",
        "duration": 2800,
    },
    {
        "name": "architecture",
        "url": "http://127.0.0.1:3000/?architecture=1",
        "duration": 2500,
    },
]


def capture_screenshots():
    captured_paths = []
    for item in TARGETS:
        out_png = os.path.join(DOCS_DIR, f"{item['name']}.png")
        print(f"Capturing {item['name']} -> {out_png}")
        cmd = [
            CHROME_BIN,
            "--headless",
            "--disable-gpu",
            "--window-size=1280,800",
            "--virtual-time-budget=2000",
            f"--screenshot={out_png}",
            item["url"],
        ]
        subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        if os.path.exists(out_png):
            captured_paths.append((out_png, item["duration"]))
            print(f"Captured {item['name']} successfully ({os.path.getsize(out_png)} bytes)")
    return captured_paths


def build_walkthrough_gif(frames_data):
    if not frames_data:
        print("No frames captured.")
        return

    images = []
    durations = []

    for path, dur in frames_data:
        im = Image.open(path).convert("RGBA")
        # Resize slightly to keep GIF size light and fast to render in github markdown
        im_resized = im.resize((960, 600), Image.Resampling.LANCZOS)
        # Convert to P mode with palette
        im_paletted = im_resized.convert("RGB").convert("P", palette=Image.Palette.ADAPTIVE, colors=256)
        images.append(im_paletted)
        durations.append(dur)

    gif_path = os.path.join(DOCS_DIR, "demo-walkthrough.gif")
    print(f"Compiling animated GIF to {gif_path}...")

    images[0].save(
        gif_path,
        save_all=True,
        append_images=images[1:],
        duration=durations,
        loop=0,
        optimize=True,
    )
    print(f"Generated demo walkthrough GIF: {gif_path} ({os.path.getsize(gif_path)} bytes)")


if __name__ == "__main__":
    frames = capture_screenshots()
    build_walkthrough_gif(frames)
