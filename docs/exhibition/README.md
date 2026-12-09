# Project Exhibition — 10 December 2026

Everything for the exhibition and the LMS upload (due 9 December, 23:59).

## Submit to LMS

| File | What |
|---|---|
| `TeamName_Poster.pdf` | A3 portrait, one page, print-ready |
| `TeamName_Slides.pdf` | 11 slides, 16:9 |
| `TeamName_Report.pdf` | 10 pages, A4 |
| GitHub link | https://github.com/shukrullaturdaliyev-cyber/sat-prep-project |

Rename the three files to your real team name before uploading.

## Fill in before you submit

Search for `[` in the HTML sources — every placeholder is in square brackets
and highlighted in the PDF, so none can be missed:

- `[TEAM NAME]` — poster, slides, report
- `[STUDENT ID]` — poster, slides, report
- `[COURSE NAME / CODE]`, `[INSTRUCTOR]` — report cover
- **Report section 8** is a blank table. It records what classmates actually
  said when they tried the program; it cannot be written from the code.

## Rebuilding a PDF after an edit

Needs node with playwright (already on the machine that built these).

```
python3 build.py                       # inlines the QR codes into poster.built.html
node render.mjs poster.built.html TeamName_Poster.pdf A3
node render.mjs report.html      TeamName_Report.pdf A4
node render-slides.mjs slides.html TeamName_Slides.pdf 338.67mm 190.5mm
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
