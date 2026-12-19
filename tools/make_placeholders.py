"""Erzeugt neutrale SVG-Platzhalterbilder (eigene Grafiken, frei verwendbar).
Aufruf: python3 tools/make_placeholders.py <zielordner>"""
import sys, pathlib

ICONS = {
    # einfache Strich-Icons, 100x100 Koordinaten
    "schere": '<circle cx="35" cy="70" r="10"/><circle cx="65" cy="70" r="10"/><path d="M41 62 L70 20 M59 62 L30 20"/>',
    "maschine": '<rect x="38" y="20" width="24" height="60" rx="8"/><path d="M38 30 h24 M44 20 v-6 M50 20 v-6 M56 20 v-6"/>',
    "bart": '<path d="M25 35 Q25 80 50 85 Q75 80 75 35 Q62 55 50 50 Q38 55 25 35 Z"/>',
    "kombi": '<circle cx="35" cy="70" r="8"/><circle cx="55" cy="70" r="8"/><path d="M40 63 L62 28 M50 63 L28 28"/><path d="M62 45 Q62 80 78 82 Q90 78 90 45"/>',
    "kinder": '<circle cx="50" cy="38" r="16"/><path d="M26 85 Q50 55 74 85"/>',
    "beratung": '<path d="M20 25 h60 v38 h-30 l-14 14 v-14 h-16 Z"/><path d="M32 40 h36 M32 50 h24"/>',
    "salon": '<rect x="20" y="20" width="60" height="45" rx="4"/><path d="M50 65 v15 M35 85 h30"/>',
    "hero": '<circle cx="35" cy="70" r="10"/><circle cx="65" cy="70" r="10"/><path d="M41 62 L70 20 M59 62 L30 20"/>',
    "aktion": '<path d="M50 15 l9 22 24 2 -18 15 6 24 -21 -13 -21 13 6 -24 -18 -15 24 -2 Z"/>',
    "angebot": '<path d="M20 50 L50 20 H80 V50 L50 80 Z"/><circle cx="66" cy="34" r="5"/>',
    "news": '<rect x="22" y="20" width="56" height="60" rx="4"/><path d="M32 35 h36 M32 47 h36 M32 59 h24"/>',
}
LABELS = {"schere":"Haarschnitt","maschine":"Fade","bart":"Bart","kombi":"Haar + Bart","kinder":"Kinder",
          "beratung":"Beratung","salon":"Salon","hero":"Lesamis Friseur","aktion":"Aktion","angebot":"Angebot","news":"News"}

def svg(key, w=1200, h=800):
    s = min(w, h) * 0.32
    tx, ty = (w - s) / 2, h * 0.22
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" role="img" aria-label="Platzhalterbild: {LABELS[key]}">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3a3f47"/><stop offset="1" stop-color="#1c1f24"/></linearGradient></defs>
<rect width="{w}" height="{h}" fill="url(#g)"/>
<g transform="translate({tx} {ty}) scale({s/100})" fill="none" stroke="#c9ccd1" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">{ICONS[key]}</g>
<text x="50%" y="{h*0.78}" text-anchor="middle" font-family="system-ui,sans-serif" font-size="{h*0.06}" fill="#e6e8eb">{LABELS[key]}</text>
<text x="50%" y="{h*0.87}" text-anchor="middle" font-family="system-ui,sans-serif" font-size="{h*0.032}" fill="#9aa0a8">Platzhalter – eigenes Salonfoto einsetzen</text>
</svg>'''

out = pathlib.Path(sys.argv[1])
for key in ICONS:
    dims = (1600, 1000) if key == "hero" else (1200, 800)
    (out / f"ph-{key}.svg").write_text(svg(key, *dims), encoding="utf-8")
print("ok", len(ICONS))
