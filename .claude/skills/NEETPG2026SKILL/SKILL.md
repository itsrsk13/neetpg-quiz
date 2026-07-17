---
name: NEETPG2026SKILL
description: >
  Prepare, validate, and update the NEET PG 2026 quiz question bank, then commit and push it to
  Git (GitHub Pages). Use this whenever the user wants to add or edit mock exams / questions /
  students for the neetpg-quiz project, regenerate an exam, fix the question JSON, or "push the
  question bank / deploy the quiz to Git". Handles the full loop: author questions in the correct
  schema → validate structure and answer keys → update the manifest → commit → push.
---

# NEET PG 2026 — Question Bank Prep & Deploy

This skill maintains the question bank for the **neetpg-quiz** static site and deploys it to
GitHub Pages via Git.

## Project layout

Repo root: `neetpg-quiz/` (relative to the working directory `…/ClaudeTraining/NEETPG`).

```
neetpg-quiz/
  data/manifest.json        exam registry + global exam pattern
  data/exam-01.json … exam-05.json   one file per full mock exam (5 sections)
  data/subject-*.json       one file per subject session (1 section, 36 Qs)
  js/users.js               student credentials (window.USERS array)
  js/quiz.js                N-section engine + timers + scoring
  js/review.js              result rendering + export
  README.md                 authoring & deploy docs
```

## Two exam categories (manifest `category`)

Every manifest `sets` entry has a `category`:
- **`"full"`** — a complete mock exam: 180 questions in **5 sections A–E** of 36, 36 min each.
- **`"subject"`** — a focused single-subject session: **1 section** of **36 questions**, 36 min.
  These also carry a `"subject"` field (e.g. `"Medicine"`). The dashboard splits the two into
  **Full Exams** and **Subject-wise** tabs.

The quiz engine (`js/quiz.js`) handles any number of sections, so a subject session is simply a
one-section exam file — no engine changes needed.

Deployed from the `main` branch (root) → live at https://itsrsk13.github.io/neetpg-quiz/ within
~1 minute of a push.

## Exam pattern (must match manifest `pattern`)

- **180 questions** per exam, in **5 sections A–E** of **36 each**.
- **36 minutes per section**; section locks on expiry, no going back.
- Marking: **+4 correct, −1 wrong, 0 unattempted** (max **720**).
- Single-best-answer MCQs, exactly **4 options** each.
- Per-section subject weightage (36 Qs): Medicine 6, Surgery 5, Obstetrics & Gynecology 4,
  Pathology 3, Pharmacology 3, Microbiology 3, Community Medicine 3, Anatomy 2, Physiology 2,
  Biochemistry 1, Pediatrics 1, Forensic Medicine 1, ENT 1, Ophthalmology 1.

## Exam file schema (`data/exam-0X.json`)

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
          "id": "a1",
          "subject": "Medicine",
          "question": "Clinical vignette or direct question …",
          "options": ["Option A", "Option B", "Option C", "Option D"],
          "answer": 2,
          "explanation": "Why the correct option is right and why the distractors are wrong."
        }
      ]
    }
  ]
}
```

Rules:
- `answer` is a **0-based index** (0=A, 1=B, 2=C, 3=D).
- Every question needs **exactly 4** `options`.
- Question `id`s are unique within the file; convention is section letter + running number
  (`a1..a36`, `b1..b36`, … `e1..e36`).
- Each section holds 36 questions unless the user explicitly asks for a different size.
- Every question needs a non-empty `explanation` (this is what students see in review).

## Manifest schema (`data/manifest.json`)

Add one entry to `"sets"` for each new exam:
```json
{ "id": "exam-06", "title": "NEET PG 2026 — Full Mock Test 6", "count": 180, "sections": 5, "sectionDurationMinutes": 36 }
```
`count` = total questions across all sections. Keep `pattern` in sync if the exam format changes.

## Workflow

Follow these steps in order. Do the work, then report a concise summary.

### 1. Determine the task
Adding a whole new exam, editing questions in an existing exam, or adding/removing students
(`js/users.js`). Ask the user only for what you genuinely can't infer (e.g. how many exams, which
subjects to emphasize, specific student ids/passwords).

### 2. Author / edit content
- **New exam:** create `data/exam-0X.json` with the next number, 5 sections A–E, 36 Qs each,
  respecting the subject weightage. Write clinically accurate questions with a correct `answer`
  index and a real explanation. Then add the matching `sets` entry in `manifest.json`.
- **Edit questions:** open the target exam file, find the section/question, edit in place.
- **Students:** edit the `window.USERS` array in `js/users.js` (`{ id, password, name }`).

### 3. Validate BEFORE committing
Run the validation script (below). It checks, for every set in the manifest (full and subject):
- the file exists and is valid JSON;
- the number of sections matches the set's `sections` in the manifest;
- each question has exactly 4 options, a non-empty `question`, and `answer` an integer 0–3;
- total question count matches the set's `count` in `manifest.json`.

```powershell
cd neetpg-quiz
$manifest = Get-Content data/manifest.json -Raw | ConvertFrom-Json
$ok = $true
foreach ($set in $manifest.sets) {
  $path = "data/$($set.id).json"
  if (-not (Test-Path $path)) { Write-Host "MISSING FILE: $path" -ForegroundColor Red; $ok=$false; continue }
  try { $exam = Get-Content $path -Raw | ConvertFrom-Json } catch { Write-Host "$($set.id): INVALID JSON - $_" -ForegroundColor Red; $ok=$false; continue }
  $secCount = @($exam.sections).Count
  if ($secCount -ne $set.sections) { Write-Host "$($set.id): $secCount sections but manifest says $($set.sections)" -ForegroundColor Red; $ok=$false }
  $total = 0
  foreach ($sec in $exam.sections) {
    foreach ($q in $sec.questions) {
      $total++
      if (@($q.options).Count -ne 4) { Write-Host "$($set.id)/$($sec.id)/$($q.id): has $(@($q.options).Count) options (expected 4)" -ForegroundColor Red; $ok=$false }
      if ($q.answer -notin 0,1,2,3) { Write-Host "$($set.id)/$($sec.id)/$($q.id): answer '$($q.answer)' out of range 0-3" -ForegroundColor Red; $ok=$false }
      if ([string]::IsNullOrWhiteSpace($q.question)) { Write-Host "$($set.id)/$($sec.id)/$($q.id): empty question" -ForegroundColor Red; $ok=$false }
      if ([string]::IsNullOrWhiteSpace($q.explanation)) { Write-Host "$($set.id)/$($sec.id)/$($q.id): empty explanation" -ForegroundColor Yellow }
    }
  }
  if ($total -ne $set.count) { Write-Host "$($set.id): $total questions but manifest count=$($set.count)" -ForegroundColor Red; $ok=$false }
  else { Write-Host "$($set.id): OK ($total questions, $secCount section(s))" -ForegroundColor Green }
}
if ($ok) { Write-Host "`nVALIDATION PASSED" -ForegroundColor Green } else { Write-Host "`nVALIDATION FAILED — fix the above before committing" -ForegroundColor Red }
```

Fix every red item before proceeding. **Do not commit a failing bank.**

### 4. Commit & push to Git
Only after validation passes.

```powershell
cd neetpg-quiz
git add -A
git status --short
git commit -m "<clear message: e.g. 'Add Full Mock Test 6 (180 Qs, sections A-E)'>"
git push
```

Write commit messages in the style of the existing history (imperative, specific about what
changed — exam number, question count, students added, etc.).

### 5. Report
Tell the user what changed, that validation passed, the commit hash, and that it will be live at
the GitHub Pages URL in ~1 minute. If `git push` fails (auth, no remote, non-fast-forward), report
the exact error and stop — do not force-push unless the user explicitly asks.

## Notes / guardrails
- Preserve the existing indentation and JSON style of the files you edit.
- Never invent student passwords the user didn't ask for; confirm ids/passwords if adding logins.
- Medical accuracy matters — questions and answer keys should be defensible; flag anything you're
  unsure about in your summary rather than silently guessing.
- This is a static site: remind the user that credentials in `js/users.js` are visible in page
  source (fine for low-stakes practice).
