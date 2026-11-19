"""
Kotob Pro Desktop Preview & Local Proxy Server:
Serves assets/www on http://127.0.0.1:8787 and provides /api/http (with CookieJar & gzip)
and /api/download so all live library searches & book downloads work inside Brave/Chrome on PC.
"""
import gzip
import http.cookiejar
import http.server
import json
import os
import socketserver
import ssl
import urllib.parse
import urllib.request
import webbrowser

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WWW = os.environ.get("MIDAD_WWW_DIR") or os.path.join(ROOT, "assets", "www")
UA = "Mozilla/5.0 (Linux; Android 14; Tablet) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36"

CTX = ssl.create_default_context()
CTX.check_hostname = False
CTX.verify_mode = ssl.CERT_NONE

CJ = http.cookiejar.CookieJar()
OPENER = urllib.request.build_opener(
    urllib.request.HTTPCookieProcessor(CJ),
    urllib.request.HTTPSHandler(context=CTX),
)


class ThreadingHTTPServer(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=WWW, **kwargs)

    def end_headers(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(204)
        self.end_headers()

    def do_POST(self):
        if self.path == "/api/http":
            length = int(self.headers.get("Content-Length", "0") or "0")
            raw = self.rfile.read(length) if length > 0 else b"{}"
            try:
                req_json = json.loads(raw.decode("utf-8"))
            except Exception:
                req_json = {}
            self._handle_http(req_json)
            return
        self.send_error(404)

    def do_GET(self):
        if self.path.startswith("/api/download?"):
            qs = urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query)
            url = qs.get("url", [""])[0]
            name = qs.get("name", ["book.pdf"])[0]
            referer = qs.get("referer", [""])[0]
            if not url:
                self.send_error(400)
                return
            try:
                hdrs = {"User-Agent": UA}
                if referer:
                    hdrs["Referer"] = referer
                r = OPENER.open(urllib.request.Request(url, headers=hdrs), timeout=40)
                ctype = r.headers.get("Content-Type", "application/octet-stream")
                data = r.read()
                if r.headers.get("Content-Encoding", "").lower() == "gzip":
                    data = gzip.decompress(data)
                if data[:5] == b"%PDF-" and not name.lower().endswith(".pdf"):
                    name += ".pdf"
                elif data[:2] == b"PK" and not name.lower().endswith(".epub"):
                    name += ".epub"
                self.send_response(200)
                self.send_header("Content-Type", ctype)
                self.send_header(
                    "Content-Disposition",
                    f"attachment; filename*=UTF-8''{urllib.parse.quote(name)}",
                )
                self.send_header("Content-Length", str(len(data)))
                self.end_headers()
                self.wfile.write(data)
            except Exception as e:
                self.send_response(502)
                self.send_header("Content-Type", "text/plain; charset=utf-8")
                self.end_headers()
                self.wfile.write(str(e).encode("utf-8"))
            return
        super().do_GET()

    def _handle_http(self, opts):
        method = str(opts.get("method", "GET")).upper()
        url = str(opts.get("url", ""))
        payload = opts.get("payload")
        extra_headers = opts.get("headers") or {}
        if not url:
            self._send_json({"code": 0, "error": "missing url", "body": ""})
            return

        hdrs = {
            "User-Agent": UA,
            "Accept": "application/json,text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
            "Accept-Language": "ar,en-US;q=0.9,en;q=0.8",
            "Accept-Encoding": "gzip",
        }
        if isinstance(extra_headers, dict):
            for k, v in extra_headers.items():
                if v:
                    hdrs[str(k)] = str(v)

        data = None
        if method == "POST" and payload is not None:
            data = str(payload).encode("utf-8")
            if "Content-Type" not in hdrs and "content-type" not in hdrs:
                hdrs["Content-Type"] = (
                    "application/json; charset=UTF-8"
                    if str(payload).lstrip().startswith("{")
                    else "application/x-www-form-urlencoded; charset=UTF-8"
                )

        env = {"code": 0, "finalUrl": url, "contentType": "", "body": ""}
        try:
            t_ms = float(opts.get("timeoutMs") or 4500)
        except Exception:
            t_ms = 4500.0
        timeout_sec = max(1.5, min(15.0, t_ms / 1000.0))
        try:
            req = urllib.request.Request(url, data=data, headers=hdrs, method=method)
            r = OPENER.open(req, timeout=timeout_sec)
            raw = r.read(4 * 1024 * 1024)
            if r.headers.get("Content-Encoding", "").lower() == "gzip":
                raw = gzip.decompress(raw)
            env["code"] = r.status
            env["finalUrl"] = r.geturl()
            env["contentType"] = r.headers.get("Content-Type", "")
            env["body"] = raw.decode("utf-8", "replace")
        except urllib.error.HTTPError as e:
            raw = e.read(500000)
            if e.headers and e.headers.get("Content-Encoding", "").lower() == "gzip":
                try:
                    raw = gzip.decompress(raw)
                except Exception:
                    pass
            env["code"] = e.code
            env["finalUrl"] = e.geturl() or url
            env["contentType"] = e.headers.get("Content-Type", "") if e.headers else ""
            env["body"] = raw.decode("utf-8", "replace")
        except Exception as e:
            env["error"] = str(e)

        self._send_json(env)

    def _send_json(self, obj):
        body = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        try:
            self.send_response(200)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
        except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
            pass

    def log_message(self, format, *args):
        pass


if __name__ == "__main__":
    import sys
    port = 8787
    server = ThreadingHTTPServer(("127.0.0.1", port), Handler)
    print(f"Kotob Pro Web Preview running on http://127.0.0.1:{port}")
    if "--no-browser" not in sys.argv:
        try:
            webbrowser.open(f"http://127.0.0.1:{port}")
        except Exception:
            pass
    server.serve_forever()
