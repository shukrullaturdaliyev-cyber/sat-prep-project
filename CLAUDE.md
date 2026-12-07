# SAT Prep: guide for continuing development

Read this first. It covers what the project is, how it is built, how to run, test and deploy it, the
owner's working rules, and what to do next. `README.md` has the user-facing docs, and `docs/TESTING.md`
has the latest test results.

## 1. What it is
- A test-prep website for the **Digital SAT, AP, CSCA and ACT**, with a university matcher and an
  "exams by country" guide. Owner: Shukrullo Turdaliyev (GitHub `shukrullaturdaliyev-cyber`).
- It started as a C++ course final project (individual, due Dec 9 2026). The C++ server is the graded
  part and must stay working.
- **Live site** (GitHub Pages, served from `main`): https://shukrullaturdaliyev-cyber.github.io/sat-prep-project/
- **Repo:** https://github.com/shukrullaturdaliyev-cyber/sat-prep-project
- **Vision:** one place where any student in Uzbekistan can go from a first practice test to a
  university offer. The path is SAT Prep → Test Prep (now) → College Prep (goal).

## 2. Two ways it runs
| Mode | How | Data |
|---|---|---|
| **Browser mode** | Any static host (GitHub Pages), or `python3 -m http.server 8765` | localStorage key `satprep.v1`; `/api/state` 404 is normal |
| **Server mode** | `cd server && make && ./sat-server` → http://127.0.0.1:8080 | `server/data/` (gitignored): students.txt, progress/<user>.json, custom.json, admin.txt |

`js/store.js` tries `GET /api/state`. If the server answers, the site runs in server mode; otherwise it
falls back to browser mode. The pages are the same in both modes.

## 3. Logins
- **Demo student (built in, public on purpose):** `student` / `12345678@@`. It is defined as
  `BUILTIN_STUDENT` in `js/store.js` (salt and hash only) and added by `withBuiltInStudent()` in
  `blank()` and `migrate()`.
- **Browser-mode admin:** username `shukrullo1`, defined as `OWNER_ADMIN` in `js/store.js` (salt and
  hash only). To change the password, run `zsh tools/new-admin-hash.zsh` and paste the salt and hash.
  **Never write the admin password into chat, files, commits or slides.**
- **Server-mode admin:** created with `./sat-server --set-admin`. It is stored in
  `server/data/admin.txt`.
- The login form tries the admin sign-in first, then the student sign-in.

## 4. Files
```
index.html            page shell; every script/css link has a cache-bust ?v=N (currently v=29)
css/style.css         all styles (light/dark tokens on :root and [data-theme]; brand background vars
                      --brand-bg / --brand-side; landing (.land*) is always dark navy)
js/util.js            helpers: U.escapeHtml, U.fmtDate, U.makePassword / U.checkPassword (salt + 2000x SHA-256, same as C++)
js/store.js           data layer (server or localStorage), OWNER_ADMIN, BUILTIN_STUDENT, migrate()
js/app.js             router (hash routes), all pages, test runner. Key parts:
                        route()/render()        hash router: #/, #/signin, #/tests, #/exams?f=AP|CSCA|ACT,
                                                #/universities, #/countries, #/drills, #/hard, #/mistakes,
                                                #/results, #/leaderboard, #/profile, #/learn, #/practice, #/test
                        SIDE                    sidebar: [group, [[key or '#raw-href', label, icon]]]
                        PAGE_TITLE              title per page key
                        BRAND                   "SAT <b>Prep</b>" (the rename is still undecided)
                        shell(active, body)     app frame (sidebar + top bar)
                        renderLanding()         starry landing: orbitSvg() planet/orbit, startStars() canvas,
                                                stats counted from data, LAND_ROAD photo credits (img/landing/)
                                                startDust() mounts the particle 1600 (#l-dust band)
                        home                    "Your exams" tiles (examTiles) above "Start studying"
                        renderExams(filter)     per-exam page; FAM_INTRO titles; rows show a "Sample exam" badge
                        data-act handlers       e.g. 'start-real' -> startRealTest(key, timed)
js/real-tests.js      PracticeTests registry + LaTeX->HTML (KaTeX loaded on demand) + Exams catalog API
js/real-tests-data.js the 2 real SAT exams (do not edit by hand)
js/exams-data.js      Exams.add([...catalog...]); PracticeTests.add(...) per AP/CSCA/ACT set; country guide
js/tests-data.js      the numbered Digital SAT Math tests (Test 1, Test 2, ...). One PracticeTests.add per
                      test, two modules in one call ({module:1, of:2, modules:[m1, m2]}). 'mc' questions
                      carry four choices and a letter; any other type (use 'spr') is a grid-in whose answer
                      is a string, or several separated by ';'. The 5th field is the list of figure paths
                      that the stem's \begin{tikzpicture} blocks pull in, e.g. ['img/tests/<file>.svg'].
js/explanations.js    the worked solution for every fixed practice-set question (230 of 230), keyed
                      Explanations.add('<test key>', <module>, { <question number>: '<html>' })
js/universities.js    Unis.match(): likely / target / reach / far / open from SAT, ACT, AP, national test
js/universities-data.js  43 universities (18 Uzbekistan, 25 abroad)
js/questions*.js, figures.js   the generated SAT question bank and SVG figures (drills, adaptive tests)
js/charts.js, sample.js        admin charts; sample students for demos
js/particles.js       the landing page's particle 1600. Plain WebGL, no libraries: instanced quads, one
                      per bright pixel of a source canvas, plus a 64x64 cursor-trail texture read in the
                      vertex shader. Particles.mount(canvas, opts) -> handle; opts.text or opts.src.
                      Colour: opts.palette ['centre','middle','rim'] + rampScale, with glow (additive) and
                      gain. The landing page passes the hero planet's own #fff / #f6a582 / #e0623a.
                      Technique from Bruno Imbrizi's Interactive Particles (Codrops) - credited in README.
img/landing/road-1..4.jpg      Wikimedia Commons photos (credits in LAND_ROAD, CC0 / CC BY-SA 3.0)
server/               C++17, no outside libraries (see section 6)
docs/TESTING.md       test results table; docs/screenshots/
tools/shoot.mjs       headless-Chrome screenshots of the site (for slides and docs)
tools/new-admin-hash.zsh  makes a salt and hash for a new browser-mode admin password
tools/check-explanations.mjs  reports any practice-set question with no worked solution; exits 1 if any
.claude/launch.json   preview configs: "sat-prep" (static, port 8765) and "sat-server" (C++, port 8080)
```

## 5. Adding exam content
Each set is a single line in `js/exams-data.js`. The comment says "generated; edit the source JSON",
but that JSON is **not in the repo**, so edit or add lines directly:
```js
PracticeTests.add('<collection>', {test:'ACT Math · Sample Exam', exam:'act', subject:'math', tex:true,
  module:1, of:1, modules:[{name:'ACT Math · Sample Exam', min:12, q:[
    ['mcq', 'If $3x-7=11$, what is $x$?', ['$\\frac{4}{3}$','$\\frac{18}{7}$','$6$','$18$'], 'C', '']
  ]}]});
```
- The key is a slug of `test` (for example `act-math-sample-exam`). `subject:'math'` goes to the math
  section; anything else goes to rw.
- `tex:true`: stems and choices are LaTeX in `$...$`. When `tex:false`, `extra` is the passage HTML
  (tables use `<table class="data">`).
- Answers are A–D for `mc`; a grid-in (`spr`) takes `null` choices and a string answer. Write the worked
  solution in `js/explanations.js`, keyed by test key, module and
  question number (see section 5a). Every one of the 230 questions has one, so keep it that way.
- `exam` must match an `Exams` catalog id. On the exam page, a set's name is shown without
  " · Practice Set 1" or " · Sample Exam", plus a "Sample exam" badge.
- **Check every new set by taking it in the preview and scoring 100%.** Answer keys get checked twice.
- Current totals: 14 exams covered, 19 practice sets (16 original + 2 real SAT + Test 1), 274 questions
  (181 original), 11 countries, 43 universities. The landing page counts these from the data.

## 5a. Explanations (worked solutions)
`js/real-tests.js` looks up the solution for every fixed practice-set question and falls back to
"A worked solution for this question has not been written yet." when there is none. Write them in
`js/explanations.js`:
```js
Explanations.add('act-math-sample-exam', 1, {
  1: 'Add $7$ to both sides: $3x = 18$. Divide by $3$: $x = 6$.',
});
```
- The key is the test key (a slug of `test`), then the module number, then the 1-based question
  number **within that module**.
- In a set with `tex:true` the text goes through the same LaTeX renderer as the stems, so `$x^2$`
  works. With `tex:false` write plain HTML (`<b>`, `<i>`, `<code>`, entities).
- Style: say what the question is really testing, then the steps, then why the tempting wrong answer
  is wrong. Plain English, short sentences.
- **Check the answer key while you write.** Deriving the answer is how a wrong key gets caught; if
  your working disagrees with the recorded letter, stop and say so rather than writing around it.
- Run `node tools/check-explanations.mjs` before shipping. It exits 1 if any question is missing one
  or if a key points at a question that does not exist. `--missing` lists the gaps.

## 6. The C++ server (`server/`)
- `make` builds `sat-server`. `make test` builds and runs the **66 unit tests** and the **37 API tests**
  against the real server (103 total, all passing). Flags: `-std=c++17 -O2 -Wall -Wextra -pedantic`,
  zero warnings.
- **Modules:**
  - `main` (options, `--set-admin`, `--port`, `--host`, `--web`, `--data`)
  - `http` (POSIX sockets; one request at a time; 16 KB header limit returns 431, 8 MB body limit
    returns 413, 10 s socket timeouts)
  - `api` (routes and every permission check, `rankStudents`, static files)
  - `database` (tab-separated `students.txt`; writes to a temp file then renames; damaged lines are
    skipped)
  - `auth` (16-byte salt, 2000 rounds of SHA-256; 32-byte session tokens from `std::random_device`
    in an HttpOnly, SameSite=Strict cookie; sessions last 7 days for students and 12 h for the admin;
    5 wrong passwords lock that login for 30 s and return 429)
  - `sha256` (FIPS 180-4)
  - `json` (recursive-descent checker, depth limit 200)
- **Routes:**
  - `GET /api/state`
  - `POST /api/signup`, `POST /api/login`, `POST /api/logout`
  - `PUT /api/me`, `DELETE /api/me`, `POST /api/me/password`
  - `PUT /api/custom`
  - `/api/admin/{account, reset-password, student (PUT/DELETE), erase-all, backup}`
  - A non-GET request whose Origin is a different site gets 403.
- **Known gaps** (also in the README):
  - No HTTPS.
  - Single-threaded.
  - Sessions are lost on restart.
  - The server clamps scores to valid ranges but doesn't grade tests, so a score can be faked within
    range.
  - The leaderboard tie-break rules have no tests yet.
- The C++ files and README credit AI help (README "Credits"). Keep those credits.
- Study notes for the leaderboard code are in `../ShukrulloTurdaliyev_Code_Explanation.md`.

## 7. Run, check, deploy
- **Preview:** use the `sat-prep` config in `.claude/launch.json`, or run `python3 -m http.server 8765`.
  Open `http://localhost:8765/?v=<N>`.
- **Before shipping:**
  - Check pages in the preview, in both light and dark mode and at mobile width (760px breakpoint).
  - Take any new sample exam to 100%.
  - If the server changed, run `cd server && make test`.
- **Deploy (GitHub Pages builds from `main`):**
  1. Work on a feature branch.
  2. Bump `?v=N` in **every** link in `index.html` (all 15 must match), because the cache-bust is how
     returning visitors get new files.
  3. Commit (end the message with the attribution line the harness asks for).
  4. Run `git checkout main && git merge --ff-only <branch>`.
  5. Run `git push origin main <branch>`.
  6. Wait until the live file matches the local one, for example
     `curl -s "https://shukrullaturdaliyev-cyber.github.io/sat-prep-project/js/app.js?v=N" | shasum`
     compared with `shasum js/app.js`.
  7. Check the live page.
- **Branches:**
  - `main` is live.
  - Feature branches are already merged and pushed.
  - `hero-variants` (3 photo-hero landing versions) and `tile-star` (Samarkand tile-star centerpiece)
    exist **only locally**. They hold design ideas the owner chose not to use (they kept the planet),
    so don't merge them.

## 8. Owner's working rules (follow these)
- **Commit or push only when asked.** Always branch first. **Show design changes before pushing**
  (preview and screenshots), and push only after "push live".
- Prefer speed: act, then show results. Use plain, simple English in the UI, docs and replies.
- No mentions of AI on presentation slides.
- Brand: navy `#1F2272` and coral/orange `#E0623A`/`#F08A5D`, with yellow `#F7C548` as an accent.
  Fonts: system sans; the landing headings use the "Instrument Serif" stack (`--land-serif`).
- Never put real passwords or personal data in files, URLs or external requests. The demo student is
  the only exception.

## 9. What to do next (roadmap from the final presentation)
- **Pending decision:** rename the site. It is no longer SAT only. When a name is chosen, change
  `BRAND` in `js/app.js` and every "SAT Prep" in the footer, aria labels, titles, README and slides.
- **Jan–Mar 2027:**
  - Full-length AP, CSCA and ACT exams.
  - The new name.
  - An Uzbek and Russian interface.
- **Apr–Aug 2027, college prep:**
  - An application tracker with deadlines and documents.
  - Essay and recommendation-letter help.
  - A scholarship finder (CSC, GKS, MEXT, Türkiye Bursları).
- **Server:**
  - Put it online for a real class.
  - Threads with a mutex.
  - HTTPS (or a Caddy/nginx proxy).
  - SQLite instead of text files.
  - Grade tests on the server.
  - Add tests for the leaderboard tie-breaks.
- **Other:**
  - Get a Desmos API key before a public launch (it uses the demo key now).
  - Scores are estimates, not official College Board scaling.

## 10. Course deliverables (outside this repo, in `../`, i.e. ~/Downloads/SAT-Prep-Final/)
- `ShukrulloTurdaliyev_Slides.pptx/.pdf` is the final 14-slide deck with speaker notes.
- `Professor_QA.txt/.pdf`, `Live_Demo_Script.txt/.pdf`, `ShukrulloTurdaliyev_Report.docx`,
  `ShukrulloTurdaliyev_Code_Explanation.md` and `rankStudents_explanation.txt`.
- Still to do before Dec 9:
  - Fill in section 8 of the report.
  - Export the report PDF.
  - Upload everything to the LMS.
