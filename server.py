#!/usr/bin/env python3
"""
Local Curator Dev Server for Madyson Young's Portfolio & Interactive Resume.
Serves static files AND provides local endpoints so Curator Mode can upload
photos/videos straight into media/uploads/ and persist edits to data/portfolio.json.
"""

import http.server
import json
import os
import re
import socketserver
import time
from urllib.parse import urlparse

ROOT_DIR = os.path.dirname(os.path.abspath(__file__))
UPLOADS_DIR = os.path.join(ROOT_DIR, "media", "uploads")
DATA_FILE = os.path.join(ROOT_DIR, "data", "portfolio.json")
PORT = int(os.environ.get("PORT", "5173"))

os.makedirs(UPLOADS_DIR, exist_ok=True)


class CuratorHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT_DIR, **kwargs)

    def end_headers(self):
        # Prevent stale caching during local curation
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate")
        super().end_headers()

    def _send_json(self, code, payload):
        body = json.dumps(payload).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        parsed = urlparse(self.path)
        if parsed.path == "/api/health":
            return self._send_json(200, {"ok": True, "curatorAvailable": True})
        return super().do_GET()

    def do_POST(self):
        parsed = urlparse(self.path)
        length = int(self.headers.get("Content-Length", "0"))
        if length <= 0 or length > 200 * 1024 * 1024:
            return self._send_json(400, {"error": "Invalid payload size"})

        if parsed.path == "/api/save":
            raw = self.rfile.read(length)
            try:
                data = json.loads(raw.decode("utf-8"))
                with open(DATA_FILE, "w", encoding="utf-8") as f:
                    json.dump(data, f, indent=2, ensure_ascii=False)
                return self._send_json(200, {"ok": True, "saved": "data/portfolio.json"})
            except Exception as e:
                return self._send_json(400, {"error": str(e)})

        if parsed.path == "/api/upload":
            filename = self.headers.get("X-Filename", f"upload-{int(time.time())}.bin")
            safe = re.sub(r"[^a-zA-Z0-9._-]", "_", os.path.basename(filename))
            stem, ext = os.path.splitext(safe)
            if not ext:
                ext = ".bin"
            final_name = f"{stem}_{int(time.time())}{ext.lower()}"
            dest = os.path.join(UPLOADS_DIR, final_name)
            try:
                remaining = length
                with open(dest, "wb") as f:
                    while remaining > 0:
                        chunk = self.rfile.read(min(remaining, 1024 * 1024))
                        if not chunk:
                            break
                        f.write(chunk)
                        remaining -= len(chunk)
                rel_path = f"media/uploads/{final_name}"
                media_type = "video" if ext.lower() in (".mp4", ".mov", ".webm", ".m4v") else "image"
                return self._send_json(200, {"ok": True, "src": rel_path, "type": media_type})
            except Exception as e:
                return self._send_json(500, {"error": str(e)})

        return self._send_json(404, {"error": "Not found"})


class ReusableTCPServer(socketserver.ThreadingTCPServer):
    allow_reuse_address = True


if __name__ == "__main__":
    with ReusableTCPServer(("127.0.0.1", PORT), CuratorHandler) as httpd:
        print(f"Madyson Young Portfolio Curator Server running at http://localhost:{PORT}")
        httpd.serve_forever()
