# NEET PG 2026 — Practice Quiz Portal

A free, static quiz website for NEET PG 2026 preparation. Students log in, take timed
mock tests that mirror the real **NEET PG 2026 pattern**, and immediately see their score
plus a full explanation of every mistake. Hosted on **GitHub Pages** (no server needed).

**Live site:** https://itsrsk13.github.io/neetpg-quiz/

---

## Exam pattern used

NEET PG 2026 = **180 questions**, 5 sections of **36**, each section **time-bound at 42
minutes** (auto-submits, no going back), marking **+4 correct / −1 wrong / 0 unanswered**,
720 marks total. Each of the 10 test sets here is **one 36-question timed session** that
follows the real subject weightage.

**Per-set subject weightage (36 Qs):** Medicine 6, Surgery 5, Obstetrics & Gynecology 4,
Pathology 3, Pharmacology 3, Microbiology 3, Community Medicine 3, Anatomy 2, Physiology 2,
Biochemistry 1, Pediatrics 1, Forensic Medicine 1, ENT 1, Ophthalmology 1.

---

## Features

- **Login** with IDs/passwords you hand out (`js/users.js`).
- **10 timed mock tests**, taken one at a time at the student's pace.
- **Real CBT interface** — question palette (answered / not-answered / marked-for-review),
  live 42-min section timer with auto-submit, Save & Next, Mark for Review, Clear Response.
- **Instant result** — total marks, correct/wrong/unattempted, accuracy, **subject-wise
  breakdown**, and a **mistake-by-mistake review** with the correct answer + explanation.
- **Score tracking** in each student's browser; dashboard shows best score per test.
- **Export** results to CSV/JSON (result screen and Admin page).
- **Add questions any time** — pure JSON, no coding.

---

## How to add / edit STUDENTS

Edit **`js/users.js`** and add lines to the `USERS` list:

```js
window.USERS = [
  { id: "admin",    password: "admin@123", name: "Teacher (Admin)" },
  { id: "student1", password: "neet1",     name: "Ravi Kumar" },
  // add more here:
  { id: "student4", password: "pick-a-pass", name: "New Student" }
];
```

Then re-deploy (see below). Share each `id` + `password` privately with the student.
The `admin` account can open the **Admin** page to see all attempts stored on that device.

> Note: this is a static site, so credentials are visible in page source. Fine for
> low-stakes practice — do **not** reuse real/important passwords.

---

## How to ADD or EDIT QUESTIONS

**Option A — add questions to an existing test:** open the set file in `data/`
(e.g. `data/set-01.json`) and add objects to the `questions` array.

**Option B — add a whole new test (e.g. Test 11):**
1. Create `data/set-11.json` using the schema below.
2. Add one line to `data/manifest.json` inside `"sets"`:
   ```json
   { "id": "set-11", "title": "NEET PG 2026 — Mock Test 11", "count": 36, "durationMinutes": 42 }
   ```

**Question schema:**
```json
{
  "id": "set-11",
  "title": "NEET PG 2026 — Mock Test 11",
  "durationMinutes": 42,
  "questions": [
    {
      "id": "q1",
      "subject": "Medicine",
      "question": "A 45-year-old man ...",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "answer": 2,
      "explanation": "Why C is right and why the others are wrong."
    }
  ]
}
```
- `answer` is the **0-based index** of the correct option (0 = A, 1 = B, 2 = C, 3 = D).
- Each question needs exactly 4 `options`.
- Any `count` works (need not be 36) — the timer uses `durationMinutes`.

Then re-deploy.

---

## Run locally (to test before deploying)

The app loads JSON with `fetch`, which browsers block on `file://`. Use a tiny local server:

```powershell
cd neetpg-quiz
python -m http.server 8000
# then open http://localhost:8000  in your browser
```
(No Python? `npx serve` also works.)

Log in with a sample account (`demo` / `demo`) and take a test.

---

## Deploy / re-deploy to GitHub Pages

Site is served from the `main` branch (root). After any edit:

```powershell
cd neetpg-quiz
git add -A
git commit -m "Update questions/students"
git push
```
Changes go live in ~1 minute at https://itsrsk13.github.io/neetpg-quiz/.

---

## Limitations & future upgrade

- **Client-only score tracking:** scores live in each student's own browser. You do **not**
  get a central gradebook automatically — collect results via each student's **Export**
  button, or open **Admin** on a shared device.
- **Want real central tracking across devices?** Add a free backend (Firebase Firestore or
  a Google-Sheet + Apps Script). The result-save logic lives in `js/storage.js`
  (`saveAttempt`) — that's the single place to also POST results to a backend.
- **Medical accuracy:** questions are practice material; have a subject expert spot-check
  before high-stakes use.

## Files
```
index.html      login              js/users.js    student credentials (edit me)
dashboard.html  test list          js/auth.js     login/session
quiz.html       exam interface     js/storage.js  save/read scores
result.html     score + review     js/quiz.js     quiz engine + timer + scoring
admin.html      all results        js/review.js   result rendering + export
                                   data/manifest.json + data/set-01..10.json
```
