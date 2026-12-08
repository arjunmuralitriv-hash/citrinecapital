# Citrine Capital logo directions: sources

- `parts/citrine-wordmark.png`: rendered at 600 dpi from the client's master `citrine/design-system/logo/citrine-logo.pdf`, clip x 30–582, y 272–461 pt (the wordmark and butterfly, above the "Hotels and Resorts Pvt. Ltd." line). Not redrawn or recoloured.
- `parts/butterfly@1200dpi.png`: the butterfly from the same PDF, clip x 278–387, y 274–331.5 pt (the same clip as the hotel site's favicon).
- `parts/butterfly.svg`: copy of `citrine/design-system/logo/butterfly.svg`.
- Type: Newsreader and Outfit (the design system), Cinzel for Direction A (Google Fonts, OFL).
- `index.html` is the presentation; `Citrine Capital Logo Directions.pdf` is its render.
- Master files (SVG/PNG light and dark, favicon, app icon, social image) are made only once a direction is chosen.

## Chosen: Direction A, "Citrine Capitals" (December 2026)

The user chose Direction A and changed the name to "Capitals". Master files:

- `citrine-capitals.pdf` (light backgrounds) and `citrine-capitals-on-dark.pdf` (white CAPITALS), fully vector. The wordmark is placed straight from the master PDF with PyMuPDF `show_pdf_page`, clipped to its ink box (x 34.08–579.84, y 275.36–458.0 pt). "CAPITALS" is Cinzel 600 with 0.62em letterspacing, rendered by Chrome to PDF (print colours exact) and placed the same way. It keeps the letter size of the presentation's "CAPITAL" (7 letters at 0.66 of the wordmark width), is centred, and sits 0.052 of the wordmark width below it. Artboard 545.76 × 244.07 pt, tight to the ink.
- `png/`: transparent PNGs rendered from those PDFs at 2000 px and 680 px (680 = 4× a 170 px site header). Also `social-1200x630.png` (lockup 620 px wide on white) and `email-signature-600.png` (on white, shown at 300 px).
- `icons/`: `favicon.svg` and `apple-icon.png` are copies of the hotel site's butterfly icons (`citrine/app/`). `app-icon-512.png` (white) and `app-icon-512-graphite.png` (#2C2C2E→#111113) hold the butterfly rendered from the master PDF.
- No SVG lockup: PyMuPDF's SVG export turns the wordmark's gradient shadings into 12 embedded bitmaps, so it would not be a true vector. Use the PDFs as the vector masters and the PNGs on the web, as the hotel site does.
- The scripts that made these live outside the repo; the clips and ratios above are enough to remake them.
