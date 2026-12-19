"""Baut mockup-preview.html: eine einzelne Datei mit eingebetteten CSS/JS/JSON/SVGs,
die per Doppelklick ohne Webserver läuft. Aufruf: python3 tools/build_preview.py <projektordner>"""
import base64, json, pathlib, re, sys

root = pathlib.Path(sys.argv[1]).resolve()
html = (root / "index.html").read_text(encoding="utf-8")

def inline_css(m):
    return "<style>\n" + (root / m.group(1)).read_text(encoding="utf-8") + "\n</style>"
html = re.sub(r'<link rel="stylesheet" href="([^"]+)">', inline_css, html)

data = {n: json.loads((root / "data" / f"{n}.json").read_text(encoding="utf-8"))
        for n in ["site", "services", "posts", "reviews", "media"]}
for item in data["media"]["items"].values():
    p = root / item["src"]
    if p.suffix == ".svg" and p.exists():
        item["src"] = "data:image/svg+xml;base64," + base64.b64encode(p.read_bytes()).decode()

scripts = "<script>window.LESAMIS_INLINE = " + json.dumps(data, ensure_ascii=False).replace("</", "<\\/") + ";</script>\n"
for name in ["content", "booking", "app"]:
    scripts += "<script>\n" + (root / "js" / f"{name}.js").read_text(encoding="utf-8") + "\n</script>\n"
html = re.sub(r'\s*<script src="js/content.js" defer></script>\s*<script src="js/booking.js" defer></script>\s*<script src="js/app.js" defer></script>',
              lambda _m: "\n" + scripts, html)
assert "LESAMIS_INLINE" in html, "Script-Tags nicht gefunden"
(root / "mockup-preview.html").write_text(html, encoding="utf-8")
print("mockup-preview.html geschrieben,", len(html) // 1024, "KB")
