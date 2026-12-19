# Lesamis Friseur – Webseite (Mockup-Phase)

Zwei klickbare Design-Varianten auf **einer** Code-Basis:
- **A · Modern** – `css/theme-modern.css`
- **B · Elegant-klassisch** – `css/theme-elegant.css`

Umschalten über die Leiste oben oder per URL: `?stil=modern` / `?stil=elegant`.

## Schnell ansehen
- **Ohne Server:** `mockup-preview.html` per Doppelklick öffnen (alles eingebettet).
- **Mit Server (Entwicklung):** `python3 -m http.server 8080` im Projektordner, dann http://localhost:8080
- **GitHub Pages:** Ordner als Repo pushen, Pages aktivieren – läuft ohne Build.

## Struktur
```
index.html            Seitenstruktur, SEO-Meta, Schema.org (HairSalon)
css/base.css          Layout + Komponenten, nur über Design-Tokens (CSS-Variablen)
css/theme-*.css       Tokens + stilprägende Abweichungen je Variante
js/content.js         Lädt data/*.json
js/app.js             Rendert Leistungen, Beiträge, Bewertungen, Öffnungszeiten; Theme-Umschalter
js/booking.js         Terminformular -> wa.me-Link mit vorbefüllter Nachricht
data/site.json        Stammdaten (NAP), WhatsApp-Nummer, Google-Links, Hero-Texte je Stil
data/services.json    Leistungen + Preise (Beispielwerte, priceConfirmed=false)
data/posts.json       Beiträge: angebot | aktion | news, mit validUntil + pinned
data/reviews.json     Kuratierte Google-Rezensionen (aktuell Platzhalter, sichtbar markiert)
data/media.json       Zentrale Bildliste: Bild tauschen = nur "src"/"alt" ändern
assets/img/           Bilder (aktuell selbst erstellte SVG-Platzhalter)
tools/                Platzhalter-Generator, Vorschau-Builder
.pages.yml            Entwurf für Pages CMS (nur bei GitHub-Variante)
impressum.html, datenschutz.html, bildnachweise.html   Entwürfe/Gerüste
```

## Eigene Fotos einsetzen
1. Foto als JPG/WebP (ca. 1600 px breit, < 300 KB) nach `assets/img/` legen.
2. In `data/media.json` beim passenden Eintrag `src`, `alt`, `source`, `license` anpassen und `isPlaceholder` auf `false` setzen.
3. Fertig – kein Layout-Code nötig.

Stockfotos (Unsplash/Pexels) immer **lokal** speichern (kein Hotlinking) und Quelle eintragen.

## Vorschau neu bauen
`python3 tools/build_preview.py .`

## Offene Punkte (vor Livegang)
- WhatsApp-Nummer vom Inhaber freigeben lassen (`data/site.json`).
- Google `placeId` eintragen (für „Bewertung schreiben“-Direktlink).
- Echte Rezensionsauszüge, Preise, Beiträge, Texte, Fotos.
- Domain festlegen (`DOMAIN-EINTRAGEN` in index.html ersetzen).
- Impressum + Datenschutzerklärung vervollständigen.
- Schriften lokal einbinden (woff2), Mockup-Leiste entfernen.
