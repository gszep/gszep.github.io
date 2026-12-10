"""Render the still of the weathered rock that /tafoni/ shows without WebGPU or with reduced motion.

    python -m http.server 8765 --bind 127.0.0.1 --directory public &
    uv run --with playwright --with pillow scripts/tafoni-still.py http://127.0.0.1:8765/tafoni/ public/tafoni/still.webp

Runs the whole story on its finest grid in headless Chromium with WebGPU,
from a fixed seed, and saves the final frame with a clear background, three
wide by four tall. Run it again whenever the model, the guide maps or the
look change, or the still will no longer match what the simulation reaches.
"""
import io
import sys
from PIL import Image
from playwright.sync_api import sync_playwright

url, out = sys.argv[1], sys.argv[2]
with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True, channel='chromium', args=['--enable-unsafe-webgpu'])
    try:
        page = browser.new_context(viewport={'width': 600, 'height': 800}, device_scale_factor=1.5).new_page()
        page.goto(url + '?embed&test&n=896&seed=7', timeout=60000)
        page.wait_for_function("document.querySelector('canvas').dataset.renderer === 'webgpu'", timeout=180000)
        # The page crops the still as the story frames the rock, so the still
        # itself holds the whole picture.
        page.evaluate("tafoni.aim.zoom = 0.96; tafoni.advance(tafoni.tale.steps)")
        shot = page.screenshot(omit_background=True)
    finally:
        browser.close()
image = Image.open(io.BytesIO(shot))
image.save(out, 'WEBP', quality=86, method=6)
print(image.size, image.mode, 'clear corner' if image.getpixel((2, 400))[3] == 0 else 'OPAQUE CORNER')
