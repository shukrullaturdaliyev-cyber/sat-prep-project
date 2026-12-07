# SAT Prep

A website for Digital SAT practice that covers both sections, Reading & Writing and Math, with a **C++ server** that keeps every student's account and results in one place.

- **C++ (`server/`)**: a web server written from scratch with operating-system sockets. It serves the website, stores accounts, progress and questions in files, checks passwords and admin rights, and ranks the leaderboard.
- **JavaScript, HTML and CSS (`index.html`, `js/`, `css/`)**: the pages students and the teacher use: practice tests, drills, results and the Admin Panel.

Without the server, the site still works on its own (for example on GitHub Pages), but then each browser keeps its own data. See [Two ways to run it](#two-ways-to-run-it).

![Admin Panel overview](docs/screenshots/admin-overview.jpg)

## Contents
- [The problem](#the-problem)
- [Features](#features)
- [Project structure](#project-structure)
- [How it works](#how-it-works)
- [Build and run](#build-and-run)
- [Sample inputs](#sample-inputs)
- [Screenshots](#screenshots)
- [Testing](#testing)
- [C++ concepts used](#c-concepts-used)
- [Limitations](#limitations)
- [Credits](#credits)

## The problem
Students preparing for the Digital SAT need realistic, timed practice and to know which skills are weak. Their teacher needs to see every student's progress in one place. The first version of this site kept everything in each browser's localStorage, so the teacher's Admin Panel only saw students who used the teacher's own computer, and anyone could open the Admin Panel by editing browser data. The C++ server fixes both problems: one shared database, and every permission is checked on the server.

## Features
- **Landing page** (signed out): one live sample question with its explanation, plus Log in and Sign up.
- **Home**: a "Today" list (5-question warm-up → weakest-skill drill → redo mistakes → full test), best total score with an R&W / Math split and goal progress, a card per section, this week's activity, recent attempts, a streak and an SAT-date countdown. "Easy mode" hides everything but the basics.
- **Practice tests**: a full SAT (98 questions, 400–1600), Reading & Writing only (2 × 27 questions, 32 min each) or Math only (2 × 22 questions, 35 min each). Module 2 is adaptive: students who get at least 60% of Module 1 right get the harder Module 2. Desmos calculator and reference sheet (Math), mark for review, answer eliminator, question navigator. Keyboard: A–D to answer, ← / → to move, M to mark.
- **Hard Files**: hard question sets by domain and skill, with full solutions.
- **Topic drills**: short sets for one skill, with feedback after every question. "Smart drill" targets the weakest topics.
- **Mistakes log**: every wrong answer comes back until it is answered correctly.
- **Exams abroad**: AP, CSCA and ACT, each with a sample exam scored instantly, plus two real SAT practice exams.
- **Numbered practice tests**: full Digital SAT Math tests (Test 1, Test 2, ...), two 35-minute modules each,
  mixing multiple-choice and student-produced (grid-in) answers, with the figures redrawn as SVG.
- **A worked solution for every question**: all 274 questions in the numbered tests and the AP, CSCA, ACT and real SAT sets show their solution under "The recipe" in the answer review — the steps, and why the tempting wrong answer is wrong.
- **Results and leaderboard**: score trend per section, weakest topics, answer review, and a leaderboard by best total, questions answered, streak or Hard Files solved.
- **Accounts**: students sign up with name, username and password. Forgotten passwords are reset by the teacher.
- **Admin Panel** (the teacher): analytics (overview, activity heatmap, tests & content, a page per student), add and edit questions, reset student passwords, delete students, CSV export, full backup and restore, sample data.
- **Particle number on the landing page**: the 1600 in the "A perfect Digital SAT is 1600" band is about
  17,000 WebGL particles drawn in a single call, lit with the same white-core-to-orange gradient and glow as
  the planet in the hero. Move the cursor across it and the digits scatter, then settle.
  It turns itself off for `prefers-reduced-motion`, off-screen, on a hidden tab, and wherever WebGL or
  instancing is missing; the plain number shows instead.
- **Themes**: Light, Dark and System.

## Project structure
```
index.html              the page shell
css/style.css           all styles
js/                     the website (JavaScript)
  util.js               helpers: random numbers, formatting, answer parsing, password hashing
  questions*.js         question templates and hand-written questions
  figures.js            SVG diagrams for questions
  exams-data.js         the AP, CSCA and ACT practice sets and the country guide
  tests-data.js         the numbered Digital SAT Math tests (Test 1, Test 2, ...)
  explanations.js       the worked solution for every practice-set question
  store.js              data layer: talks to the C++ server, or uses localStorage without it
  sample.js             sample students for demos
  charts.js             charts for the Admin Panel
  particles.js          the landing page's particle number (plain WebGL, no libraries)
  app.js                pages, router, test and practice runners
server/                 the C++ server
  Makefile
  src/main.cpp          start-up options, admin set-up, starts the server
  src/http.h/.cpp       HTTP: sockets, reading requests, sending replies
  src/api.h/.cpp        every API route and permission check, leaderboard ranking, serving the website's files
  src/database.h/.cpp   the file database (students.txt, progress/*.json, custom.json, admin.txt)
  src/auth.h/.cpp       password hashing, username rules, sessions, wrong-password limit
  src/sha256.h/.cpp     SHA-256 hash function
  src/json.h/.cpp       JSON validity checker and string escaping
  tests/unit_tests.cpp  66 unit tests
  tests/api_tests.sh    37 tests against the running server
docs/
  TESTING.md            latest test results (input, expected, actual, pass/fail)
  screenshots/
```

## How it works
```
 Browser (JavaScript)                         C++ server (sat-server)                    Files (server/data/)
 ─────────────────────                        ───────────────────────                    ────────────────────
 GET /  ───────────────────────────────────▶  serveStatic: index.html, js/, css/ only
 POST /api/signup (name, username, password)  validate → salt + hash → Database ───────▶ students.txt
                                    ◀───────  Set-Cookie: sid=<random token>              progress/<user>.json
 PUT /api/me  (progress JSON + scores)  ────▶ session? valid JSON? → save ──────────────▶ progress/<user>.json
 GET /api/state  ───────────────────────────▶ own progress (admin: everyone's) +
                                    ◀───────  leaderboard ranked with std::sort
 POST /api/login (teacher)  ────────────────▶ admin.txt hash check → Set-Cookie: aid=…
 PUT /api/custom, /api/admin/... ───────────▶ isAdmin(request)? else 403 ──────────────▶ custom.json, students.txt
```
1. **Start-up**: `js/store.js` asks the server for `/api/state`. If the server answers, the site runs in *server mode*; if not (a static host or a file opened directly), it uses localStorage as before.
2. **Accounts**: the server hashes passwords with a random salt and 2,000 rounds of SHA-256 (the same method as `js/util.js`, so old browser backups can be restored on the server). Login gives the browser a random session token in an `HttpOnly` cookie, so page scripts can't read it.
3. **Saving**: after every answer the page sends the student's progress as JSON, with the leaderboard numbers in the address. The server checks that the JSON is valid and that the numbers are in range (a total score is capped at 1600) before writing the files.
4. **Permissions**: every admin action checks the admin session on the server. A student, or a made-up cookie, gets `403 Admin only`.
5. **Files**: each file is written to a temporary file first and then renamed, so a crash never leaves a half-written file.

## Build and run
You need a C++17 compiler (`clang++` or `g++`) and `make`. This works on macOS and Linux. On Windows, use WSL (Windows Subsystem for Linux), because the server uses POSIX sockets.

```bash
cd server
make
```

Create the teacher's admin account (once). It asks for a username and a password; the password isn't shown while typing:

```bash
./sat-server --set-admin
```

Start the server, then open http://localhost:8080:

```bash
./sat-server
```

Options: `--port 9000`, `--host 0.0.0.0` (let phones and other computers on the same Wi-Fi open it), `--data <folder>`, `--web <project folder>`. `./sat-server --help` lists them.

Every request is printed in the terminal:
```
SAT Prep server
  Students: 26  (data folder: data)
  Open http://127.0.0.1:8080 in a browser. Press Ctrl+C to stop.
POST /api/login -> 200
GET /api/state -> 200
PUT /api/me -> 200
```

To fill the site for a demo, log in as the admin and choose **Admin → Account & data → Load sample data**. That adds 24 sample students and a demo student (username `demo`, password `demo1234`). Remove the sample data before real students join.

### Two ways to run it
| | With the C++ server | Without it (open `index.html`, or a static host) |
|---|---|---|
| Where data is kept | `server/data/` on the server, shared by every browser | Each browser's localStorage |
| Admin Panel sees | Every student | Only students on that browser |
| Password and admin checks | On the server | In the browser (can be bypassed by a technical user) |
| Admin account | Created with `./sat-server --set-admin` | The site owner's account in `js/store.js` |

## Sample inputs
| What you do | Input | What happens |
|---|---|---|
| Sign up | Name `Aziza Karimova`, username `Aziza`, password `secret12` | Account `aziza` is created (usernames are lowercased) and you land on Home |
| Sign up, invalid | Username `Ab` | "Username must be 3–20 characters…" |
| Sign up, invalid | Password `123` | "Password must be at least 6 characters." |
| Sign up, duplicate | Username `aziza` again | "That username is already taken. Log in instead, or pick another." |
| Log in, wrong password 6 times | Username `aziza`, wrong password | "Wrong username or password.", then "Too many wrong passwords. Try again in 30 seconds." |
| Grid-in answer | `3/4`, `.75` or `0.75` | All accepted as the same answer |
| Admin: reset a password | Students → a student → Reset password → `new12345` | The student's other sessions end; they log in with the new password |
| `--set-admin` | Username `Teacher 1` | "Use 3-20 characters: letters, numbers, dot, dash or underscore…", and it asks again |
| Start-up | `./sat-server --port 99999` | "The port must be a number from 1 to 65535." |

## Screenshots
| Student home | Leaderboard |
|---|---|
| ![Student home](docs/screenshots/student-home.jpg) | ![Leaderboard](docs/screenshots/leaderboard.jpg) |

| Admin: overview | Admin: students |
|---|---|
| ![Admin overview](docs/screenshots/admin-overview.jpg) | ![Admin students](docs/screenshots/admin-students.jpg) |

## Testing
```bash
cd server
make test
```
This runs the **unit tests** (66 checks of SHA-256, password hashing, usernames, HTTP parsing, the JSON checker, sessions, the wrong-password limit, the file database and leaderboard ranking) and the **API tests** (37 real HTTP requests to a running server, normal and invalid). The latest results, with input, expected and actual output for each test, are in [docs/TESTING.md](docs/TESTING.md).

The password-hash test uses a value computed by the browser's own code in `js/util.js`, which proves the C++ and JavaScript versions give identical hashes.

## C++ concepts used
| Concept | Where |
|---|---|
| Classes with private data and public methods | `Database`, `Api`, `SessionStore`, `LoginLimiter`, `JsonChecker` |
| Structures | `Student`, `Summary`, `AdminAccount`, `Session`, `Request`, `Response`, `Options` |
| Arrays and vectors | SHA-256 constants `K[64]` and state `h[8]`; `std::vector<Student>` for all students |
| Strings | URL decoding, form and cookie parsing, building JSON replies |
| File handling | `std::ifstream` / `std::ofstream` to read and write `students.txt`, progress files, `admin.txt`; safe write by temp file and rename |
| Pointers and references | `findStudent()` returns `Student*` or `nullptr`; `SessionStore::find()` returns `const Session*`; `Api` holds a `Database&` |
| Functions and modules | Seven source files, each with a header that declares its functions |
| Loops and conditions | The request loop in `runServer`, the 64 rounds of SHA-256, input checks |
| Recursion | `JsonChecker::value()` calls `object()` / `array()`, which call `value()` again |
| Sorting algorithm | `Api::rankStudents` uses `std::sort` with a comparator that breaks ties |
| Maps | `std::map` for sessions, headers, cookies and the wrong-password counter |
| Bit operations | SHA-256 rotations, shifts and XORs |
| Error handling | `try` / `catch` around number parsing, HTTP error codes for invalid input, limits on request size |

## Limitations
- **HTTPS**: the server speaks plain HTTP. That is fine on one computer or a classroom network, but for a public website it should sit behind an HTTPS proxy (for example Caddy or nginx), so passwords aren't sent in the clear.
- **One request at a time**: the server handles requests one after another. That is plenty for a class, but not for thousands of users.
- **Sessions are kept in memory**: restarting the server logs everyone out (their data is safe on disk).
- **Browser-only mode**: without the server, data stays in each browser, and a technical user can change it. Use the server for real students.
- **Calculator key**: the calculator uses the Desmos API demo key. Request your own key from Desmos before a public launch.
- **Estimated scores**: scores are estimated from raw correct answers and the Module 2 route. They are not official College Board scaling.

## Credits
- **AI assistance**: the C++ server (`server/`: all source files, the Makefile and the tests), the server-mode code in `js/store.js` and `js/sample.js`, and the related changes in `js/app.js` were written with help from Claude, Anthropic's AI assistant, in December 2026. Each C++ file says so in a comment at the top.
- **SHA-256**: implemented from the NIST standard FIPS 180-4, *Secure Hash Standard*, https://csrc.nist.gov/pubs/fips/180-4/upd1/final
- **Desmos**: the graphing calculator, https://www.desmos.com/api
- **Particle effect**: the technique in `js/particles.js` (instanced quads driven by an image's pixels, with a
  canvas "touch texture" carrying the cursor trail into the vertex shader) is from *Interactive Particles* by
  Bruno Imbrizi, published on Codrops, https://github.com/brunoimbrizi/interactive-particles . The original
  uses Three.js, GSAP and glslify; this is a rewrite in plain WebGL so the site keeps its no-build-step rule.
  The Codrops licence allows the resource to be integrated into a site.
- **Simplex noise**: the GLSL `snoise` in `js/particles.js` is by Ian McEwan / Ashima Arts (MIT).
- **Fonts**: Plus Jakarta Sans and Instrument Serif from Google Fonts.
- Not affiliated with the College Board. "SAT" is a trademark of the College Board.
