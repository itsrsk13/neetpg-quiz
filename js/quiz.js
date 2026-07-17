/* Full-exam engine (NEET PG style): 180 questions in 5 sections (A-E) of 36.
   Each section is time-bound (default 36 min). When a section's time ends OR the
   student submits it, that section LOCKS (its questions are hidden) and the exam
   advances to the next section — no going back. After the last section, the whole
   exam is scored (+4 / -1) and saved. */
(function () {
  "use strict";

  var user = window.Auth.requireAuth();
  if (!user) return;
  document.getElementById("whoName").textContent = "👤 " + user.name;

  var LETTERS = ["A", "B", "C", "D", "E", "F"];
  var params = new URLSearchParams(window.location.search);
  var examId = params.get("set");

  var exam = null;
  var sections = [];       // [{id,name,questions:[...]}]
  var state = [];          // state[sec][q] = {chosen,marked,visited}
  var secIdx = 0;
  var qIdx = 0;
  var secDurSec = 36 * 60;
  var remaining = 0;
  var timerHandle = null;
  var examStartMs = 0;
  var finished = false;

  if (!examId) { window.location.href = "dashboard.html"; return; }

  // Refuse to open a set that has been taken offline (checked against the manifest).
  fetch("data/manifest.json")
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (manifest) {
      var set = manifest && (manifest.sets || []).filter(function (s) { return s.id === examId; })[0];
      if (set && window.Store.isOffline(set)) {
        document.querySelector(".quiz-main").innerHTML =
          '<p class="err">This test (' + (set.code || examId) + ') is currently <b>offline</b>. ' +
          'Return to the <a href="dashboard.html">dashboard</a>.</p>';
        return;
      }
      loadExam();
    })
    .catch(loadExam);

  function loadExam() {
    fetch("data/" + examId + ".json")
      .then(function (r) { if (!r.ok) throw new Error("not found"); return r.json(); })
      .then(function (data) { exam = data; init(); })
      .catch(function () {
        document.querySelector(".quiz-main").innerHTML =
          '<p class="err">Could not load this exam. Return to the ' +
          '<a href="dashboard.html">dashboard</a>.</p>';
      });
  }

  function init() {
    document.getElementById("setTitle").textContent = exam.title;
    sections = exam.sections || [];
    secDurSec = (exam.sectionDurationMinutes || 36) * 60;
    state = sections.map(function (sec) {
      return sec.questions.map(function () { return { chosen: -1, marked: false, visited: false }; });
    });
    examStartMs = new Date().getTime();

    document.getElementById("saveNextBtn").addEventListener("click", function () { saveCurrent(); next(); });
    document.getElementById("markBtn").addEventListener("click", function () { saveCurrent(); state[secIdx][qIdx].marked = true; next(); });
    document.getElementById("clearBtn").addEventListener("click", clearResponse);
    document.getElementById("submitBtn").addEventListener("click", onSubmitClick);

    window.addEventListener("beforeunload", function (e) {
      if (!finished) { e.preventDefault(); e.returnValue = ""; }
    });

    startSection(0);
  }

  function renderSectionBar() {
    var bar = document.getElementById("sectionbar");
    bar.innerHTML = '<span class="muted small" style="margin-right:6px">Sections:</span>';
    sections.forEach(function (sec, i) {
      var span = document.createElement("span");
      var cls = "sectab";
      if (i < secIdx) cls += " done";
      else if (i === secIdx) cls += " current";
      else cls += " locked";
      span.className = cls;
      span.textContent = sec.id;   // A / B / C / D / E
      bar.appendChild(span);
    });
  }

  function startSection(i) {
    secIdx = i;
    qIdx = 0;
    remaining = secDurSec;
    renderSectionBar();
    buildPalette();
    document.getElementById("paletteTitle").textContent = "Section " + sections[i].id + " — Question Palette";
    goTo(0);
    startTimer();
  }

  function buildPalette() {
    var pal = document.getElementById("palette");
    pal.innerHTML = "";
    sections[secIdx].questions.forEach(function (_, i) {
      var b = document.createElement("button");
      b.className = "pcell";
      b.textContent = i + 1;
      b.addEventListener("click", function () { saveCurrent(); goTo(i); });
      pal.appendChild(b);
    });
  }

  function refreshPalette() {
    var cells = document.getElementById("palette").children;
    var st = state[secIdx];
    for (var i = 0; i < cells.length; i++) {
      var s = st[i], cls = "pcell";
      if (s.marked) cls += " marked";
      else if (s.chosen >= 0) cls += " answered";
      else if (s.visited) cls += " notans";
      if (i === qIdx) cls += " current";
      cells[i].className = cls;
    }
  }

  function goTo(i) {
    qIdx = i;
    var sec = sections[secIdx];
    var q = sec.questions[i];
    state[secIdx][i].visited = true;

    document.getElementById("secLabel").textContent = "Section " + sec.id;
    document.getElementById("qPos").textContent = "Question " + (i + 1) + " of " + sec.questions.length;
    document.getElementById("qSubject").textContent = q.subject || "";
    document.getElementById("qText").textContent = q.question;

    var fig = document.getElementById("qImage");
    if (q.image) {
      var img = document.getElementById("qImageImg");
      img.src = q.image;
      img.alt = q.imageAlt || "Case image";
      var cap = document.getElementById("qImageCap");
      cap.textContent = q.imageAlt || "";
      cap.style.display = q.imageAlt ? "" : "none";
      fig.hidden = false;
    } else {
      fig.hidden = true;
    }

    var opts = document.getElementById("options");
    opts.innerHTML = "";
    var chosen = state[secIdx][i].chosen;
    q.options.forEach(function (text, oi) {
      var div = document.createElement("label");
      div.className = "opt" + (chosen === oi ? " selected" : "");
      div.innerHTML =
        '<input type="radio" name="opt" value="' + oi + '" ' + (chosen === oi ? "checked" : "") + '>' +
        '<span class="key">' + LETTERS[oi] + '.</span><span>' + escapeHtml(text) + '</span>';
      div.addEventListener("click", function () {
        state[secIdx][i].chosen = oi;
        opts.querySelectorAll(".opt").forEach(function (n) { n.classList.remove("selected"); });
        div.classList.add("selected");
        div.querySelector("input").checked = true;
        refreshPalette();
      });
      opts.appendChild(div);
    });
    refreshPalette();
    updateSubmitLabel();
  }

  function updateSubmitLabel() {
    var last = secIdx === sections.length - 1;
    document.getElementById("submitBtn").textContent = last ? "Submit Test" : "Submit Section " + sections[secIdx].id;
  }

  function saveCurrent() {
    var sel = document.querySelector('input[name="opt"]:checked');
    if (sel) state[secIdx][qIdx].chosen = parseInt(sel.value, 10);
  }

  function clearResponse() {
    state[secIdx][qIdx].chosen = -1;
    var checked = document.querySelector('input[name="opt"]:checked');
    if (checked) checked.checked = false;
    document.querySelectorAll(".opt").forEach(function (n) { n.classList.remove("selected"); });
    refreshPalette();
  }

  function next() {
    if (qIdx < sections[secIdx].questions.length - 1) goTo(qIdx + 1);
    else refreshPalette();
  }

  function onSubmitClick() {
    saveCurrent();
    var st = state[secIdx];
    var unatt = st.filter(function (s) { return s.chosen < 0; }).length;
    var last = secIdx === sections.length - 1;
    var msg = "Submit Section " + sections[secIdx].id + "?\n\nAnswered: " + (st.length - unatt) +
              "\nNot answered: " + unatt +
              (last ? "\n\nThis is the LAST section — the exam will be scored."
                    : "\n\nYou will NOT be able to return to this section.");
    if (confirm(msg)) endSection();
  }

  function endSection() {
    if (timerHandle) clearInterval(timerHandle);
    saveCurrent();
    if (secIdx < sections.length - 1) {
      startSection(secIdx + 1);
    } else {
      finish(false);
    }
  }

  function startTimer() {
    updateTimerLabel();
    timerHandle = setInterval(function () {
      remaining--;
      updateTimerLabel();
      if (remaining <= 0) {
        clearInterval(timerHandle);
        saveCurrent();
        var last = secIdx === sections.length - 1;
        alert("Time is up for Section " + sections[secIdx].id + "!" +
              (last ? " Your exam will now be submitted." : " Moving to Section " + sections[secIdx + 1].id + "."));
        endSection();
      }
    }, 1000);
  }

  function updateTimerLabel() {
    var m = Math.floor(remaining / 60), s = remaining % 60;
    var el = document.getElementById("timer");
    el.textContent = (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
    if (remaining <= 60) el.classList.add("warn"); else el.classList.remove("warn");
  }

  function finish(autoAll) {
    if (finished) return;
    finished = true;
    if (timerHandle) clearInterval(timerHandle);

    var correct = 0, wrong = 0, unatt = 0, marks = 0;
    var bySubject = {}, bySection = {};
    var answers = [];
    var totalQ = 0;

    sections.forEach(function (sec, si) {
      bySection[sec.id] = { correct: 0, wrong: 0, unattempted: 0, marks: 0 };
      sec.questions.forEach(function (q, i) {
        totalQ++;
        var subj = q.subject || "General";
        if (!bySubject[subj]) bySubject[subj] = { correct: 0, wrong: 0, unattempted: 0, marks: 0 };
        var chosen = state[si][i].chosen;
        var isCorrect = chosen === q.answer;
        if (chosen < 0) { unatt++; bySubject[subj].unattempted++; bySection[sec.id].unattempted++; }
        else if (isCorrect) { correct++; marks += 4; bySubject[subj].correct++; bySubject[subj].marks += 4; bySection[sec.id].correct++; bySection[sec.id].marks += 4; }
        else { wrong++; marks -= 1; bySubject[subj].wrong++; bySubject[subj].marks -= 1; bySection[sec.id].wrong++; bySection[sec.id].marks -= 1; }
        answers.push({
          section: sec.id, qId: q.id, subject: subj, question: q.question, options: q.options,
          image: q.image || "", imageAlt: q.imageAlt || "",
          chosen: chosen, correct: q.answer, isCorrect: isCorrect, explanation: q.explanation || ""
        });
      });
    });

    var attempt = {
      attemptId: window.Store.genId(),
      studentId: user.id,
      studentName: user.name,
      setId: exam.id,
      setTitle: exam.title,
      submittedAt: new Date().toISOString(),
      sectionDurationMinutes: exam.sectionDurationMinutes || 36,
      timeTakenSec: Math.round((new Date().getTime() - examStartMs) / 1000),
      correct: correct, wrong: wrong, unattempted: unatt,
      total: totalQ,
      marks: marks, maxMarks: totalQ * 4,
      bySection: bySection,
      bySubject: bySubject,
      answers: answers
    };

    window.Store.saveAttempt(attempt);
    finished = true;
    window.location.href = "result.html?attempt=" + encodeURIComponent(attempt.attemptId);
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
})();
