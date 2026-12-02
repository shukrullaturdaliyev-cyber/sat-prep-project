# SAT Prep

A website for Digital SAT practice that covers both sections: Reading & Writing and Math.

**Design:** dark theme with an orange accent taken from the logo, a left sidebar (Overview, Practice, Account) that can be collapsed, and a Home page with Start studying, Your progress, Where you stand, Activity and By section. "Easy mode" on Home hides everything but the basics. Light, Dark and System themes (switch in the sidebar, on the landing page and on the login page); System follows the device setting.

## Sections
- **Landing page** (signed out): one live sample question with its recipe, plus Log in and Sign up.
- **Home**: a "Today" list (5-question warm-up → weakest-skill drill → redo mistakes → full test), the best total score with an R&W / Math split and goal progress, a card per section with domain meters, this week's activity, recent attempts, a streak and an SAT-date countdown.
- **Redo mistakes**: every wrong answer from tests, drills and Hard Files comes back until you get it right.
- **Practice Tests**: choose a full SAT (98 questions, 400–1600), Reading & Writing only (2 × 27 questions, 32 min each) or Math only (2 × 22 questions, 35 min each). In each section, Module 2 is adaptive: students who get at least 60% of Module 1 right get the harder Module 2. Each section is scored 200–800. Tools: Desmos calculator and reference sheet (Math only), mark for review, answer eliminator and a question navigator. Leaving a test pauses the timer. Keyboard: A–D to answer, ← / → to move, M to mark. Results include a pacing breakdown.
- **Hard Files**: hard question sets for both sections, by domain and skill, each with full solutions. Tracks solved files.
- **Topic Drills**: short sets for one skill, with feedback after every question. "Smart drill" targets the student's weakest topics.
- **Results**: a score trend per section, weakest topics, answer review with explanations, and a suggested Hard File as the next step.
- **Leaderboard**: ranks every profile on this device by best total score (with R&W and Math columns), questions answered, streak or Hard Files solved.
- **Accounts**: students create an account (name, username, password) and sign in. Forgotten passwords are reset by the teacher in the Admin Panel.
- **Student Profile**: history, accuracy per skill (grouped by section; tap a section to open it), password change, backup and restore of the student's own progress.
- **Admin Panel**: the teacher logs in on the same form as students and lands in the Admin Panel (also at `#/admin`). It isn't in the student menu: a separate admin account and session. Add and edit questions, see every student's progress, reset student passwords, and make full backups. The admin account is the site owner's (username `shukrullo`). Its password is kept only as a salted hash in `js/store.js`. Change it any time in Admin → Account & data.

- **Admin analytics**: Overview (students, active students, questions, tests, accuracy, study time, average best score, with change against the previous period; daily active students, peak hours, questions per day, most used test types, top students, students who need attention, recent activity), Activity (weekday × hour heatmap, peak hours, busiest weekday, session length, sign-ups and weekly active students), Tests & content (score distributions, average section score by week, Module 2 route split, accuracy by domain and difficulty, hardest and most practiced skills, most used Hard Files, time per question) and Students (search, status filter, sort, CSV export, and a page per student with score trend, activity calendar, weakest skills and attempts). Every chart has a 7 / 30 / 90 day or all-time range and hover tooltips.
- **Sample data**: 24 sample students plus a demo account (username `demo`, password `demo1234`) with weeks of realistic activity. It loads by itself only when the site is opened locally (file:// or localhost) with no students; on a live site load or remove it in Admin → Account & data. Remove it before real students join.

## Run it
No build step and no server needed. Open `index.html` in a browser.

To serve it locally: `python3 -m http.server` in this folder, then open http://localhost:8000.

## Deploy
Upload the folder to any static host, such as GitHub Pages, Netlify or Vercel.

## How it works
- `js/questions-rw.js` adds the Reading & Writing section: templated Boundaries, Form/Structure/Sense and Transitions questions, plus 41 hand-written passage questions (Words in Context, Text Structure & Purpose, Cross-Text Connections, Central Ideas, Command of Evidence with tables, Inferences, Rhetorical Synthesis). Add more through the Admin Panel.
- `js/questions.js` holds question templates for 17 SAT Math skills × 3 difficulty levels, so every test is different, plus 14 hand-written hard questions. `js/questions-extra.js` adds more variants and the *Two-variable data & models* skill. `js/figures.js` draws the diagrams (triangles, circles, scatterplots, dot plots) as SVG. Grid-in answers accept `3/4`, `.75` and `0.75`.
- `js/store.js` handles test assembly, scoring and statistics. Data is saved in the browser's localStorage.
- `js/app.js` contains the pages and the exam and practice runners.

## Limitations
- **Data is per browser.** Data is stored per browser and per device, and there is no server-side account. Use Profile → Download backup to move data to another device. A shared leaderboard or real login would need a backend.
- **Passwords.** Passwords are stored only as salted, iterated SHA-256 hashes, and admin details are kept apart from student accounts. Everything still lives in the browser's localStorage, though, so a technical user with access to the same computer could tamper with the data. For real security (and accounts that work on any device) the accounts need to move to a server database.
- **Calculator key.** The calculator uses the Desmos API demo key. Request your own key from Desmos before a public launch.
- **Estimated scores.** Scores are estimated from raw correct answers and the Module 2 route, per section. They are not official College Board scaling.
