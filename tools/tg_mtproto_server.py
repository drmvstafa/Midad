"""
Midad Telegram MTProto Relay Server (Telethon Client API)
-------------------------------------------------------
Acts as a real Telegram user session in the background so Midad can:
1. Search & interact with @GedoLibrary_bot (and other book bots/channels),
2. Click matching inline keyboard buttons programmatically up to the file message,
3. Stream the resulting PDF / EPUB / AZW3 document directly to Midad's DownloadService.

Requirements:
  pip install -r tools/requirements_tg.txt

Setup (one-time interactive login):
  set TG_API_ID=123456
  set TG_API_HASH=your_api_hash
  python tools/tg_mtproto_server.py --login

Run server:
  python tools/tg_mtproto_server.py --port 8790
"""
import argparse
import asyncio
import http.server
import json
import os
import re
import socketserver
import threading
import time
import urllib.parse

try:
    from telethon import TelegramClient
    from telethon.sessions import StringSession
    from telethon.tl.types import DocumentAttributeFilename
except ImportError:
    TelegramClient = None
    StringSession = None
    DocumentAttributeFilename = None


BOOK_EXT_RE = re.compile(r"\.(pdf|epub|azw3|mobi|djvu|fb2|cbz|txt)$", re.I)
SKIP_BTN_RE = re.compile(
    r"(?:اشترك|انضم|قناة|القناة|subscribe|join|channel|support|دعم|رجوع|السابق|تالي|next|prev|back|close|إغلاق|اعلان|تواصل|تحديث|مساعدة)",
    re.I,
)
CACHE_LOCK = threading.Lock()
SEARCH_CACHE = {}
CACHE_TTL_SEC = 300


def norm_ar(s):
    s = re.sub(r"[\u064B-\u065F\u0670\u0640]", "", str(s or "").lower())
    s = re.sub(r"[أإآ]", "ا", s).replace("ى", "ي").replace("ة", "ه")
    s = re.sub(r"[^\u0600-\u06FFa-z0-9\s]", " ", s)
    return re.sub(r"\s+", " ", s).strip()


def doc_filename(msg):
    doc = getattr(msg, "document", None)
    if not doc:
        return ""
    for attr in getattr(doc, "attributes", []) or []:
        if DocumentAttributeFilename and isinstance(attr, DocumentAttributeFilename):
            return str(attr.file_name or "")
        fn = getattr(attr, "file_name", None)
        if fn:
            return str(fn)
    return ""


def format_size(num_bytes):
    n = int(num_bytes or 0)
    if n <= 0:
        return ""
    if n < 1024 * 1024:
        return f"{max(1, n // 1024)} KB"
    return f"{n / (1024.0 * 1024.0):.1f} MB"


def is_book_message(msg):
    doc = getattr(msg, "document", None)
    if not doc:
        return False
    fn = doc_filename(msg)
    mime = str(getattr(doc, "mime_type", "") or "").lower()
    if BOOK_EXT_RE.search(fn):
        return True
    return mime in (
        "application/pdf",
        "application/epub+zip",
        "application/x-mobipocket-ebook",
        "application/vnd.amazon.ebook",
    )


def score_inline_button(text, url, q_tokens, pref_fmt="pdf"):
    if url:
        return -999
    clean = str(text or "").strip()
    if not clean or SKIP_BTN_RE.search(clean):
        return -999
    nt = norm_ar(clean)
    score = 0
    for tok in q_tokens:
        if tok in nt:
            score += 35
    if pref_fmt and pref_fmt.lower() in clean.lower():
        score += 30
    elif "pdf" in clean.lower():
        score += 22
    elif "epub" in clean.lower():
        score += 18
    if re.search(r"تحميل|كتاب|نسخة|download|file", clean, re.I):
        score += 15
    if re.match(r"^[1-5](?:\s|$|[.)\-])", clean):
        score += 8
    return score


class MtprotoBridge:
    def __init__(self, api_id, api_hash, session_arg):
        if TelegramClient is None:
            raise RuntimeError("Missing dependency: pip install telethon")
        self.loop = asyncio.new_event_loop()
        self.api_id = int(api_id)
        self.api_hash = str(api_hash)
        self.session_arg = session_arg
        self.client = None
        self.me = None
        self.bot_locks = {}
        self.ready = threading.Event()
        self.init_error = None

    def start_background(self):
        t = threading.Thread(target=self._run_loop, daemon=True)
        t.start()
        self.ready.wait(timeout=30)
        if self.init_error:
            raise self.init_error

    def _run_loop(self):
        asyncio.set_event_loop(self.loop)
        try:
            self.loop.run_until_complete(self._connect())
            self.ready.set()
            self.loop.run_forever()
        except Exception as e:
            self.init_error = e
            self.ready.set()

    async def _connect(self):
        sess = StringSession(self.session_arg) if len(str(self.session_arg or "")) > 60 else self.session_arg
        self.client = TelegramClient(sess, self.api_id, self.api_hash, loop=self.loop)
        await self.client.connect()
        if await self.client.is_user_authorized():
            self.me = await self.client.get_me()

    def run_coro(self, coro, timeout=45):
        fut = asyncio.run_coroutine_threadsafe(coro, self.loop)
        return fut.result(timeout=timeout)

    def _get_bot_lock(self, handle):
        if handle not in self.bot_locks:
            self.bot_locks[handle] = asyncio.Lock()
        return self.bot_locks[handle]

    async def status(self):
        auth = await self.client.is_user_authorized()
        me = await self.client.get_me() if auth else None
        return {
            "ok": bool(auth),
            "authorized": bool(auth),
            "user": getattr(me, "username", "") or getattr(me, "first_name", "") or "",
        }

    async def search_bot(self, bot_handle, query, pref_fmt="pdf", base_url=""):
        handle = str(bot_handle or "GedoLibrary_bot").lstrip("@").strip()
        q = str(query or "").strip()
        if not q:
            return []
        if not await self.client.is_user_authorized():
            raise RuntimeError("Telegram session not authorized. Run with --login first.")

        lock = self._get_bot_lock(handle)
        async with lock:
            entity = await self.client.get_entity(handle)
            q_tokens = [w for w in norm_ar(q).split() if len(w) >= 2]
            sent = await self.client.send_message(entity, q)
            baseline_id = sent.id
            seen_msg_ids = set()
            collected = []
            clicked_btns = set()
            deadline = time.monotonic() + 14.0

            while time.monotonic() < deadline and len(collected) < 6:
                await asyncio.sleep(0.95)
                msgs = await self.client.get_messages(entity, min_id=baseline_id, limit=16)
                msgs = sorted(msgs, key=lambda m: m.id)
                new_buttons = []

                for m in msgs:
                    if m.out:
                        continue
                    if is_book_message(m) and m.id not in seen_msg_ids:
                        seen_msg_ids.add(m.id)
                        fn = doc_filename(m) or f"{q}.pdf"
                        ext_m = BOOK_EXT_RE.search(fn)
                        fmt = ext_m.group(1).lower() if ext_m else "pdf"
                        size_b = int(getattr(m.document, "size", 0) or 0)
                        title = re.sub(BOOK_EXT_RE, "", fn).replace("_", " ").strip() or q
                        qs = urllib.parse.urlencode({"peer": handle, "msg_id": m.id})
                        collected.append({
                            "id": f"tgmt_{handle}_{m.id}",
                            "title": title,
                            "fileName": fn,
                            "format": fmt,
                            "sizeBytes": size_b,
                            "size": format_size(size_b),
                            "source": f"تيليجرام @{handle} (MTProto)",
                            "bot": handle,
                            "msgId": m.id,
                            "url": f"{base_url}/stream?{qs}" if base_url else f"/stream?{qs}",
                        })
                    elif m.buttons:
                        for row_idx, row in enumerate(m.buttons):
                            for col_idx, btn in enumerate(row):
                                b_key = (m.id, row_idx, col_idx, getattr(btn, "text", ""))
                                if b_key in clicked_btns:
                                    continue
                                sc = score_inline_button(getattr(btn, "text", ""), getattr(btn, "url", None), q_tokens, pref_fmt)
                                if sc >= 0:
                                    new_buttons.append((sc, b_key, m, row_idx, col_idx))

                if collected and not new_buttons:
                    break
                if new_buttons and len(clicked_btns) < 4:
                    new_buttons.sort(key=lambda x: x[0], reverse=True)
                    _, b_key, msg_obj, r_i, c_i = new_buttons[0]
                    clicked_btns.add(b_key)
                    try:
                        await msg_obj.click(r_i, c_i)
                    except Exception:
                        pass
                elif msgs and not new_buttons and not any(m.buttons for m in msgs if not m.out):
                    # Wait briefly if bot is still typing / uploading file after button click
                    if time.monotonic() + 2.0 > deadline:
                        break
            return collected


BRIDGE = None
AUTH_TOKEN = ""


class ThreadingServer(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True


class RelayHandler(http.server.BaseHTTPRequestHandler):
    def _check_auth(self):
        if not AUTH_TOKEN:
            return True
        hdr = self.headers.get("X-Midad-Token") or self.headers.get("Authorization", "").replace("Bearer ", "").strip()
        if hdr == AUTH_TOKEN:
            return True
        qs = urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query)
        return qs.get("token", [""])[0] == AUTH_TOKEN

    def _send_json(self, obj, code=200):
        body = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, X-Midad-Token, Authorization")
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, X-Midad-Token, Authorization")
        self.end_headers()

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        qs = urllib.parse.parse_qs(parsed.query)
        if parsed.path == "/health":
            if not self._check_auth():
                self._send_json({"ok": False, "error": "unauthorized"}, 401)
                return
            try:
                st = BRIDGE.run_coro(BRIDGE.status(), timeout=10)
                self._send_json(st)
            except Exception as e:
                self._send_json({"ok": False, "error": str(e)}, 500)
            return

        if not self._check_auth():
            self._send_json({"ok": False, "error": "unauthorized"}, 401)
            return

        if parsed.path == "/search":
            q = qs.get("q", [""])[0].strip()
            bot = qs.get("bot", ["GedoLibrary_bot"])[0].strip() or "GedoLibrary_bot"
            fmt = qs.get("fmt", ["pdf"])[0].strip() or "pdf"
            if not q:
                self._send_json({"ok": False, "items": [], "error": "missing_q"}, 400)
                return
            ckey = f"{bot.lower()}|{fmt.lower()}|{norm_ar(q)}"
            now = time.time()
            with CACHE_LOCK:
                cached = SEARCH_CACHE.get(ckey)
                if cached and (now - cached["at"]) < CACHE_TTL_SEC:
                    self._send_json({"ok": True, "cached": True, "items": cached["items"]})
                    return
            try:
                host_hdr = self.headers.get("Host") or ""
                base_url = f"http://{host_hdr}" if host_hdr else ""
                items = BRIDGE.run_coro(BRIDGE.search_bot(bot, q, fmt, base_url=base_url), timeout=30)
                with CACHE_LOCK:
                    if len(SEARCH_CACHE) >= 80:
                        SEARCH_CACHE.clear()
                    SEARCH_CACHE[ckey] = {"at": now, "items": items}
                self._send_json({"ok": True, "items": items})
            except Exception as e:
                self._send_json({"ok": False, "items": [], "error": str(e)}, 502)
            return

        if parsed.path == "/stream":
            peer = qs.get("peer", [""])[0].strip()
            msg_id_raw = qs.get("msg_id", ["0"])[0].strip()
            try:
                msg_id = int(msg_id_raw)
            except Exception:
                msg_id = 0
            if not peer or msg_id <= 0:
                self.send_error(400)
                return

            async def fetch_meta():
                entity = await BRIDGE.client.get_entity(peer)
                msg = await BRIDGE.client.get_messages(entity, ids=msg_id)
                if not msg or not getattr(msg, "document", None):
                    return None
                return msg

            try:
                msg = BRIDGE.run_coro(fetch_meta(), timeout=15)
                if not msg:
                    self.send_error(404)
                    return
                fn = doc_filename(msg) or f"book_{msg_id}.pdf"
                mime = str(getattr(msg.document, "mime_type", "") or "application/pdf")
                size_b = int(getattr(msg.document, "size", 0) or 0)

                self.send_response(200)
                self.send_header("Access-Control-Allow-Origin", "*")
                self.send_header("Content-Type", mime)
                self.send_header("Content-Disposition", f"attachment; filename*=UTF-8''{urllib.parse.quote(fn)}")
                if size_b > 0:
                    self.send_header("Content-Length", str(size_b))
                self.end_headers()

                queue = asyncio.Queue(maxsize=6)

                async def pump_chunks():
                    try:
                        async for chunk in BRIDGE.client.iter_download(msg.media, chunk_size=262144):
                            await queue.put(bytes(chunk))
                    finally:
                        await queue.put(None)

                fut = asyncio.run_coroutine_threadsafe(pump_chunks(), BRIDGE.loop)
                while True:
                    chunk = asyncio.run_coroutine_threadsafe(queue.get(), BRIDGE.loop).result(timeout=60)
                    if chunk is None:
                        break
                    self.wfile.write(chunk)
                fut.result(timeout=10)
            except Exception as e:
                try:
                    self.send_error(502, str(e))
                except Exception:
                    pass
            return

        self.send_error(404)


def run_login_flow(api_id, api_hash, session_path):
    if TelegramClient is None:
        raise SystemExit("Install Telethon first: pip install -r tools/requirements_tg.txt")

    async def _login():
        client = TelegramClient(session_path, int(api_id), str(api_hash))
        await client.start()
        me = await client.get_me()
        print("Authorized as:", getattr(me, "username", "") or getattr(me, "first_name", ""))
        sess_str = StringSession.save(client.session) if isinstance(client.session, StringSession) else ""
        if sess_str:
            print("TG_SESSION:", sess_str)
        print("Session saved at:", session_path)
        await client.disconnect()

    asyncio.run(_login())


def main():
    parser = argparse.ArgumentParser(description="Midad Telegram MTProto Relay Server")
    parser.add_argument("--api-id", default=os.environ.get("TG_API_ID", ""), help="Telegram API ID")
    parser.add_argument("--api-hash", default=os.environ.get("TG_API_HASH", ""), help="Telegram API Hash")
    parser.add_argument("--session", default=os.environ.get("TG_SESSION", os.path.expanduser("~/.midad_tg_session")), help="Session file path or StringSession")
    parser.add_argument("--host", default=os.environ.get("TG_HOST", "0.0.0.0"))
    parser.add_argument("--port", type=int, default=int(os.environ.get("TG_PORT", "8790")))
    parser.add_argument("--token", default=os.environ.get("TG_TOKEN", ""))
    parser.add_argument("--login", action="store_true", help="Interactive first-time Telegram login")
    args = parser.parse_args()

    if not args.api_id or not args.api_hash:
        raise SystemExit("Please set TG_API_ID and TG_API_HASH (from https://my.telegram.org)")

    if args.login:
        run_login_flow(args.api_id, args.api_hash, args.session)
        return

    global BRIDGE, AUTH_TOKEN
    AUTH_TOKEN = str(args.token or "").strip()
    BRIDGE = MtprotoBridge(args.api_id, args.api_hash, args.session)
    BRIDGE.start_background()
    print(f"Midad Telegram MTProto Relay listening on http://{args.host}:{args.port}")
    ThreadingServer((args.host, args.port), RelayHandler).serve_forever()


if __name__ == "__main__":
    main()
