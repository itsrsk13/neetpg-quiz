# NEET PG 2026 — Practice Quiz Portal

A free, static quiz website for NEET PG 2026 preparation. Students log in, take **full
NEET PG-style mock exams**, and immediately see their score plus an explanation of every
mistake. Hosted on **GitHub Pages** (no server needed).

**Live site:** https://itsrsk13.github.io/neetpg-quiz/

---

## Exam pattern used

Each mock exam mirrors the real **NEET PG 2026** exam:

- **180 questions** in **5 sections (A, B, C, D, E)** of **36** each.
- **Section-timed:** **36 minutes per section**. When a section's time ends (or the
  student submits it), that section **locks and disappears** and the exam advances to the
  next section — **no going back**.
- **Marking:** +4 correct, −1 wrong, 0 unanswered. Max marks per exam = **720**.
- Single-best-answer MCQs, 4 options each.

**Per-section subject weightage (36 Qs):** Medicine 6, Surgery 5, Obstetrics & Gynecology 4,
Pathology 3, Pharmacology 3, Microbiology 3, Community Medicine 3, Anatomy 2, Physiology 2,
Biochemistry 1, Pediatrics 1, Forensic Medicine 1, ENT 1, Ophthalmology 1.

There are **5 full mock exams** (900 questions total).

---

## Features

- **Login** with IDs/passwords you hand out (`js/users.js`).
- **5 full mock exams**, taken one at a time at the student's pace.
- **Real CBT interface** — section tabs (A–E), question palette (answered / not-answered /
  marked / not-visited), live **36-min section timer** that auto-submits and locks the
  section, Save & Next, Mark for Review, Clear Response.
- **Instant result** — total marks (/720), correct/wrong/unattempted, accuracy,
  **section-wise breakdown**, **subject-wise breakdown**, and a **mistake-by-mistake
  review** with the correct answer + explanation for all 180 questions.
- **Score tracking** in each student's browser; dashboard shows best score per exam.
- **Export** results to CSV/JSON (result screen and Admin page).
- **Add questions any time** — pure JSON, no coding.

---

## How to add / edit STUDENTS

Edit **`js/users.js`** and add lines to the `USERS` list:

```js
window.USERS = [
  { id: "admin",    password: "admin@123", name: "Teacher (Admin)" },
  { id: "student1", password: "neet1",     name: "Ravi Kumar" },
  { id: "student4", password: "pick-a-pass", name: "New Student" }   // add more like this
];
```

Then re-deploy (see below). Share each `id` + `password` privately. The `admin` account
can open the **Admin** page to see all attempts stored on that device.

> Static site = credentials are visible in page source. Fine for low-stakes practice —
> do **not** reuse real/important passwords.

---

## How to ADD or EDIT QUESTIONS

Each exam is one file in `data/` (e.g. `data/exam-01.json`) with **5 sections**, each
holding its questions.

**Edit an existing question:** open the exam file, find the section, edit the object.

**Add a whole new exam (e.g. Exam 6):**
1. Create `data/exam-06.json` using the schema below.
2. Add one line to `data/manifest.json` inside `"sets"`:
   ```json
   { "id": "exam-06", "title": "NEET PG 2026 — Full Mock Test 6", "count": 180, "sections": 5, "sectionDurationMinutes": 36 }
   ```

**Exam file schema:**
```json
{
  "id": "exam-06",
  "title": "NEET PG 2026 — Full Mock Test 6",
  "sectionDurationMinutes": 36,
  "sections": [
    {
      "id": "A",
      "name": "Section A",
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
    },
    { "id": "B", "name": "Section B", "questions": [ ] },
    { "id": "C", "name": "Section C", "questions": [ ] },
    { "id": "D", "name": "Section D", "questions": [ ] },
    { "id": "E", "name": "Section E", "questions": [ ] }
  ]
}
```
- `answer` = **0-based index** of the correct option (0=A, 1=B, 2=C, 3=D).
- Each question needs exactly 4 `options`.
- You can use any number of sections/questions; each section is timed at
  `sectionDurationMinutes`. Set `count` in the manifest to the total questions.

Then re-deploy.

---

## Run locally (to test before deploying)

The app loads JSON with `fetch`, blocked on `file://`, so use a tiny server:

```powershell
cd neetpg-quiz
python -m http.server 8000
# open http://localhost:8000
```
Log in with `demo` / `demo` and take an exam.

---

## Deploy / re-deploy to GitHub Pages

Served from the `main` branch (root). After any edit:

```powershell
cd neetpg-quiz
git add -A
git commit -m "Update questions/students"
git push
```
Live in ~1 minute at https://itsrsk13.github.io/neetpg-quiz/.

---

## Limitations & future upgrade

- **Client-only score tracking:** scores live in each student's own browser. No central
  gradebook automatically — collect results via each student's **Export** button, or open
  **Admin** on a shared device.
- **Want real central tracking across devices?** Add a free backend (Firebase Firestore or
  a Google-Sheet + Apps Script). The single place to also POST results is `saveAttempt` in
  `js/storage.js`.
- **Medical accuracy:** questions are practice material; have a subject expert spot-check
  before high-stakes use.

## Files
```
index.html      login              js/users.js    student credentials (edit me)
dashboard.html  exam list          js/auth.js     login/session
quiz.html       exam interface     js/storage.js  save/read scores
result.html     score + review     js/quiz.js     5-section engine + timers + scoring
admin.html      all results        js/review.js   result rendering + export
                                   data/manifest.json + data/exam-01..05.json
```
