"""Serve public/tafoni/ straight from the working tree, for previews over Tailscale.

    python3 scripts/tafoni-preview.py 8958
    sudo tailscale serve --bg --set-path /tafoni http://127.0.0.1:8958/tafoni

The files are served under /tafoni/, as on the site, so that an address
without the closing slash is sent on to the one with it. Every response must be checked against the file before it is reused, so an
edit shows on the next reload with no deployment and no release string to
bump. Listens on this machine only; Tailscale adds HTTPS, which WebGPU needs.
"""
import functools
import http.server
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent / 'public' / 'tafoni'


class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map,
                      '.mjs': 'text/javascript', '.wgsl': 'text/plain; charset=utf-8', '.webmanifest': 'application/manifest+json'}

    def translate_path(self, path):
        at = path.split('?', 1)[0].split('#', 1)[0]
        if at != '/tafoni' and not at.startswith('/tafoni/'):
            return str(ROOT / 'nothing-here')
        return super().translate_path(path[len('/tafoni'):] or '/')

    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()

    def log_message(self, *args):
        pass


port = int(sys.argv[1]) if len(sys.argv) > 1 else 8958
http.server.ThreadingHTTPServer(('127.0.0.1', port), functools.partial(Handler, directory=str(ROOT))).serve_forever()
