# NEET PG 2026 — Practice Quiz Portal

A free, static quiz website for NEET PG 2026 preparation. Students log in and practice in
three modes — **full NEET PG-style mock exams**, **subject-wise sessions**, and
**case-scenario / image-based sets** — then immediately see their score plus an explanation
of every mistake. Hosted on **GitHub Pages** (no server needed).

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

### Subject-wise sessions

Alongside the full exams, the dashboard has a **Subject-wise** tab with **one focused session
per subject** (14 subjects). Each session is a **single 36-question set on one subject**,
time-bound at **36 minutes**, marked **+4 / −1** (max 144). Same CBT interface, instant result
and full review. Subjects: Medicine, Surgery, Obstetrics & Gynecology, Pathology, Pharmacology,
Microbiology, Community Medicine, Anatomy, Physiology, Biochemistry, Pediatrics, Forensic
Medicine, ENT, Ophthalmology (504 questions total).

Subjects now also include a three-level **Radiology** track (Level 1 Foundations → Level 2
Intermediate → Level 3 Advanced).

### Case & Image sessions

A third **Case & Image** tab holds **case-scenario / image-based** practice in NEET PG / INICET
style: each question is a clinical vignette built around an image (radiograph, CT, MRI,
ultrasound, ECG, blood film, histopathology, fundus, etc.). There are **two sets of 36 questions
per subject** across all 15 subjects, each time-bound at **36 minutes**, marked **+4 / −1**.

> **Images:** the repo ships **labelled placeholder SVGs** in `images/` (one per modality). They
> keep the feature working end-to-end; replace them with real de-identified teaching images by
> dropping files in `images/` and pointing each question's `image` field at them.

### Set codes & taking a set offline

Every set has a **unique code** (e.g. `FM01`, `SW04`, `RD02`, `CI17`) shown on its card. On the
**Admin** page (admin login) a *Test sets — codes & availability* table lists every set with its
code, how many students have completed it, and its online/offline status. Once all students have
completed a set you can **Take it offline by its code** — it then disappears from the student
dashboard and cannot be started (even by direct link). You can **Bring it back online** anytime.
The toggle is stored per-device; you can also pre-set `"offline": true` on a set in
`data/manifest.json` to ship it hidden.

The dashboard splits the modes into **Full Exams**, **Subject-wise**, and **Case & Image** tabs.

---

## Features

- **Login** with IDs/passwords you hand out (`js/users.js`).
- **Three practice modes** — full mock exams, subject-wise sessions, and case/image sets, in a
  tabbed dashboard.
- **Image-based questions** — questions can carry an image (radiograph, CT, MRI, ECG, blood film,
  histopathology, fundus…) rendered on the question and in the review.
- **Unique set codes** (e.g. `CI17`) and an **admin control to take a set offline by its code**
  once every student has completed it.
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
   { "id": "exam-06", "category": "full", "title": "NEET PG 2026 — Full Mock Test 6", "count": 180, "sections": 5, "sectionDurationMinutes": 36 }
   ```
   `category` decides the dashboard tab: `"full"` → Full Exams, `"subject"` → Subject-wise.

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

**Add a subject-wise session (e.g. a new subject):** it's just a **single-section** exam file.
1. Create `data/subject-<name>.json`:
   ```json
   {
     "id": "subject-dermatology",
     "title": "Subject Practice — Dermatology",
     "category": "subject",
     "subject": "Dermatology",
     "sectionDurationMinutes": 36,
     "sections": [
       { "id": "A", "name": "Dermatology", "questions": [ /* 36 questions, same shape as above */ ] }
     ]
   }
   ```
2. Add one line to `data/manifest.json` inside `"sets"`:
   ```json
   { "id": "subject-dermatology", "category": "subject", "subject": "Dermatology", "title": "Subject Practice — Dermatology", "count": 36, "sections": 1, "sectionDurationMinutes": 36 }
   ```
The same quiz engine runs it as one 36-minute timed section.

**Add a case-scenario / image-based session:** identical to a subject session but with
`"category": "case"` and each question carrying an **`image`** (path to a file in `images/`) and
an **`imageAlt`** (text description of the finding):
```json
{
  "id": "case-dermatology-1",
  "title": "Case & Image Practice — Dermatology (Set 1)",
  "category": "case",
  "subject": "Dermatology",
  "sectionDurationMinutes": 36,
  "sections": [
    { "id": "A", "name": "Dermatology — Case & Image (Set 1)", "questions": [
      { "id": "q1", "subject": "Dermatology", "image": "images/clinical-photo.svg",
        "imageAlt": "Clinical photograph of a target lesion on the forearm",
        "question": "…", "options": ["…","…","…","…"], "answer": 1, "explanation": "…" }
    ] }
  ]
}
```
Manifest entries carry two extra fields used across all categories:
- **`code`** — a unique short code shown on the card and used to take the set offline (e.g. `CI31`).
- **`offline`** — `true` ships the set hidden from students (admins can also toggle it live by code).
```json
{ "id": "case-dermatology-1", "code": "CI31", "offline": false, "category": "case", "subject": "Dermatology", "title": "Case & Image Practice — Dermatology (Set 1)", "count": 36, "sections": 1, "sectionDurationMinutes": 36 }
```

The quiz engine renders `image`/`imageAlt` automatically on the question and in the review; no
code changes are needed to add image questions.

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
dashboard.html  tabbed exam list   js/auth.js     login/session
quiz.html       exam interface     js/storage.js  save/read scores
result.html     score + review     js/quiz.js     N-section engine + timers + scoring
admin.html      all results        js/review.js   result rendering + export
                                   data/manifest.json
                                   data/exam-01..05.json      (full exams, 5 sections)
                                   data/subject-*.json         (subject sessions, 1 section)
                                   data/case-*.json            (case/image sets, 1 section)
                                   images/*.svg                (modality placeholder images)
```
