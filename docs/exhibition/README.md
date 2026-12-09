# Project Exhibition — 10 December 2026

Everything for the exhibition and the LMS upload (due 9 December, 23:59).

## Submit to LMS

| File | What |
|---|---|
| `ShukrulloTurdaliyev_Poster.pdf` | A3 portrait, one page, print-ready |
| `ShukrulloTurdaliyev_Slides.pdf` | 11 slides, 16:9 |
| `ShukrulloTurdaliyev_Report.pdf` | 10 pages, A4 |
| GitHub link | https://github.com/shukrullaturdaliyev-cyber/sat-prep-project |

Solo project, so the file name uses the author's own name in place of a team name.

## Still to fill in

Author and student ID are set. Two placeholders remain, both on the report cover:

- `[COURSE NAME / CODE]`
- `[INSTRUCTOR]`

And **report section 8** is a blank table. It records what classmates actually
said when they tried the program; it cannot be written from the code.

## Rebuilding a PDF after an edit

Needs node with playwright (already on the machine that built these).

```
python3 build.py                       # inlines the QR codes into poster.built.html
node render.mjs poster.built.html ShukrulloTurdaliyev_Poster.pdf A3
node render.mjs report.html      ShukrulloTurdaliyev_Report.pdf A4
node render-slides.mjs slides.html ShukrulloTurdaliyev_Slides.pdf 338.67mm 190.5mm
```

Or simply open the `.html` file in Chrome and print to PDF — the page size is
set in CSS (`@page`), so choose "Default" margins and tick "Background graphics".

## Files

| File | Purpose |
|---|---|
| `poster.html` | poster source — edit this, not the PDF |
| `poster.built.html` | generated: poster with the QR codes inlined |
| `slides.html` | slides source |
| `report.html` | report source |
| `build.py` | inlines the QR codes |
| `render.mjs`, `render-slides.mjs` | HTML → PDF |
| `qr-github.svg`, `qr-live.svg` | QR codes (verified to decode at 200 dpi) |
| `shot-home.png`, `shot-admin.png`, `shot-leaderboard.png` | screenshots, cropped to 1.9:1 |
