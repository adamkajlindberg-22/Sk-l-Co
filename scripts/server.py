"""Lokal server för npm run dev och testerna: samma säkerhetsregler som på webbhotellet (docs/_headers) och samma 404-sida.
   python3 scripts/server.py [port] [mapp] [--strikt]
Utan --strikt får testverktyget Playwright köra sina egna uttryck i sidan ('unsafe-eval'). Sajten använder det aldrig, och tests/vard.py kör med --strikt.
Det som reglerna stoppar skrivs i tests/out/logg/regler.log, och då säger npm run test:snabb och test:all till."""
import fnmatch, json, os, re, sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

STRIKT = "--strikt" in sys.argv
ARG = [a for a in sys.argv[1:] if a != "--strikt"]
PORT = int(ARG[0]) if ARG else 8765
MAPP = os.path.abspath(ARG[1] if len(ARG) > 1 else os.path.join(os.path.dirname(__file__), "..", "docs"))
LOGG = os.path.join(MAPP, "..", "tests", "out", "logg", "regler.log")
# Filer sparas aldrig här, så att en ändring syns direkt, och https finns inte lokalt
UTAN = {"cache-control", "strict-transport-security"}
_regler = (None, [])


def regler():
    """Läses om när filen har byggts på nytt"""
    global _regler
    fil = os.path.join(MAPP, "_headers")
    try: t = os.stat(fil).st_mtime_ns
    except OSError: return []
    if _regler[0] != t:
        R = []
        for rad in open(fil, encoding="utf-8"):
            if rad.startswith("#") or not rad.strip(): continue
            if not rad[0].isspace(): R.append((rad.strip(), []))
            else: R[-1][1].append([x.strip() for x in rad.split(":", 1)])
        _regler = (t, R)
    return _regler[1]


class H(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map, ".webmanifest": "application/manifest+json", ".woff2": "font/woff2", ".webp": "image/webp"}

    def __init__(self, *a): super().__init__(*a, directory=MAPP)

    def end_headers(self):
        vag = self.path.split("?")[0].split("#")[0]
        for m, L in regler():
            if fnmatch.fnmatchcase(vag, m):
                for k, v in L:
                    if k.lower() == "content-security-policy" and not STRIKT: v = v.replace("script-src ", "script-src 'unsafe-eval' ") + "; report-uri /__regler"
                    if k.lower() not in UTAN and k.lower() != "content-type": self.send_header(k, v)
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def do_POST(self):
        if self.path != "/__regler": return self.send_error(405)
        try:
            r = json.loads(self.rfile.read(int(self.headers.get("Content-Length", 0)))).get("csp-report", {})
            os.makedirs(os.path.dirname(LOGG), exist_ok=True)
            with open(LOGG, "a", encoding="utf-8") as f: f.write(f"{r.get('document-uri', '')[:120]} {r.get('effective-directive', r.get('violated-directive', ''))} {r.get('blocked-uri', '')[:160]} {r.get('source-file', '')[:80]}:{r.get('line-number', '')}\n")
        except (ValueError, OSError): pass
        self.send_response(204); self.end_headers()

    def send_error(self, kod, *a, **k):
        fil = os.path.join(MAPP, "404.html")
        if kod != 404 or not os.path.exists(fil): return super().send_error(kod, *a, **k)
        t = re.sub(r'<base href="[^"]*">', '<base href="/">', open(fil, encoding="utf-8").read(), count=1).encode()
        self.send_response(404); self.send_header("Content-Type", "text/html; charset=utf-8"); self.send_header("Content-Length", str(len(t))); self.end_headers()
        if self.command != "HEAD": self.wfile.write(t)

    def log_message(self, *a): pass


class Server(ThreadingHTTPServer):
    daemon_threads = True
    request_queue_size = 64

    def handle_error(self, *a):
        """Webbläsaren avbryter ofta en hämtning, till exempel när man går vidare. Det är inget fel"""
        if not isinstance(sys.exc_info()[1], ConnectionError): super().handle_error(*a)


if __name__ == "__main__":
    print(f"http://localhost:{PORT} ({MAPP})", flush=True)
    try: Server(("", PORT), H).serve_forever()
    except KeyboardInterrupt: pass
