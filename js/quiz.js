/* Quiz engine: loads one set, renders the CBT interface with a section timer,
   question palette, mark-for-review, then scores (+4 / -1) and saves an attempt. */
(function () {
  "use strict";

  var user = window.Auth.requireAuth();
  if (!user) return;
  document.getElementById("whoName").textContent = "👤 " + user.name;

  var LETTERS = ["A", "B", "C", "D", "E", "F"];
  var params = new URLSearchParams(window.location.search);
  var setId = params.get("set");

  var setData = null;
  var state = [];        // per-question: {chosen:-1, marked:false, visited:false}
  var current = 0;
  var remaining = 0;     // seconds
  var timerHandle = null;
  var startMs = 0;
  var finished = false;

  if (!setId) { window.location.href = "dashboard.html"; return; }

  fetch("data/" + setId + ".json")
    .then(function (r) { if (!r.ok) throw new Error("not found"); return r.json(); })
    .then(function (data) { setData = data; init(); })
    .catch(function () {
      document.querySelector(".quiz-main").innerHTML =
        '<p class="err">Could not load this test. Return to the ' +
        '<a href="dashboard.html">dashboard</a>.</p>';
    });

  function init() {
    document.getElementById("setTitle").textContent = setData.title;
    state = setData.questions.map(function () { return { chosen: -1, marked: false, visited: false }; });
    remaining = (setData.durationMinutes || 42) * 60;
    startMs = new Date().getTime();

    buildPalette();
    wireButtons();
    goTo(0);
    startTimer();

    window.addEventListener("beforeunload", function (e) {
      if (!finished) { e.preventDefault(); e.returnValue = ""; }
    });
  }

  function buildPalette() {
    var pal = document.getElementById("palette");
    pal.innerHTML = "";
    setData.questions.forEach(function (_, i) {
      var b = document.createElement("button");
      b.className = "pcell";
      b.textContent = i + 1;
      b.addEventListener("click", function () { saveCurrent(); goTo(i); });
      pal.appendChild(b);
    });
  }

  function refreshPalette() {
    var cells = document.getElementById("palette").children;
    for (var i = 0; i < cells.length; i++) {
      var st = state[i];
      var cls = "pcell";
      if (st.marked) cls += " marked";
      else if (st.chosen >= 0) cls += " answered";
      else if (st.visited) cls += " notans";
      if (i === current) cls += " current";
      cells[i].className = cls;
    }
  }

  function goTo(i) {
    current = i;
    var q = setData.questions[i];
    state[i].visited = true;

    document.getElementById("qPos").textContent = "Question " + (i + 1) + " of " + setData.questions.length;
    document.getElementById("qSubject").textContent = q.subject || "";
    document.getElementById("qText").textContent = q.question;

    var opts = document.getElementById("options");
    opts.innerHTML = "";
    q.options.forEach(function (text, oi) {
      var div = document.createElement("label");
      div.className = "opt" + (state[i].chosen === oi ? " selected" : "");
      div.innerHTML =
        '<input type="radio" name="opt" value="' + oi + '" ' + (state[i].chosen === oi ? "checked" : "") + '>' +
        '<span class="key">' + LETTERS[oi] + '.</span><span>' + escapeHtml(text) + '</span>';
      div.addEventListener("click", function () {
        state[i].chosen = oi;
        var all = opts.querySelectorAll(".opt");
        all.forEach(function (n) { n.classList.remove("selected"); });
        div.classList.add("selected");
        div.querySelector("input").checked = true;
        refreshPalette();
      });
      opts.appendChild(div);
    });
    refreshPalette();
  }

  function saveCurrent() {
    var sel = document.querySelector('input[name="opt"]:checked');
    state[current].chosen = sel ? parseInt(sel.value, 10) : state[current].chosen;
  }

  function wireButtons() {
    document.getElementById("saveNextBtn").addEventListener("click", function () {
      saveCurrent(); next();
    });
    document.getElementById("markBtn").addEventListener("click", function () {
      saveCurrent(); state[current].marked = true; next();
    });
    document.getElementById("clearBtn").addEventListener("click", function () {
      state[current].chosen = -1;
      var checked = document.querySelector('input[name="opt"]:checked');
      if (checked) checked.checked = false;
      document.querySelectorAll(".opt").forEach(function (n) { n.classList.remove("selected"); });
      refreshPalette();
    });
    document.getElementById("submitBtn").addEventListener("click", function () {
      saveCurrent();
      var unatt = state.filter(function (s) { return s.chosen < 0; }).length;
      if (confirm("Submit test?\n\nAnswered: " + (state.length - unatt) +
                  "\nNot answered: " + unatt + "\n\nYou cannot change answers after submitting.")) {
        finish(false);
      }
    });
  }

  function next() {
    if (current < setData.questions.length - 1) goTo(current + 1);
    else refreshPalette();
  }

  function startTimer() {
    updateTimerLabel();
    timerHandle = setInterval(function () {
      remaining--;
      updateTimerLabel();
      if (remaining <= 0) {
        clearInterval(timerHandle);
        saveCurrent();
        alert("Time is up! Your test will be submitted automatically.");
        finish(true);
      }
    }, 1000);
  }

  function updateTimerLabel() {
    var m = Math.floor(remaining / 60), s = remaining % 60;
    var el = document.getElementById("timer");
    el.textContent = (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
    if (remaining <= 60) el.classList.add("warn"); else el.classList.remove("warn");
  }

  function finish(autoSubmitted) {
    if (finished) return;
    finished = true;
    if (timerHandle) clearInterval(timerHandle);

    var correct = 0, wrong = 0, unatt = 0, marks = 0;
    var bySubject = {};
    var answers = [];

    setData.questions.forEach(function (q, i) {
      var subj = q.subject || "General";
      if (!bySubject[subj]) bySubject[subj] = { correct: 0, wrong: 0, unattempted: 0, marks: 0 };
      var chosen = state[i].chosen;
      var isCorrect = chosen === q.answer;
      if (chosen < 0) { unatt++; bySubject[subj].unattempted++; }
      else if (isCorrect) { correct++; marks += 4; bySubject[subj].correct++; bySubject[subj].marks += 4; }
      else { wrong++; marks -= 1; bySubject[subj].wrong++; bySubject[subj].marks -= 1; }
      answers.push({
        qId: q.id, subject: subj, question: q.question, options: q.options,
        chosen: chosen, correct: q.answer, isCorrect: isCorrect,
        explanation: q.explanation || ""
      });
    });

    var maxMarks = setData.questions.length * 4;
    var timeTakenSec = Math.round((new Date().getTime() - startMs) / 1000);

    var attempt = {
      attemptId: window.Store.genId(),
      studentId: user.id,
      studentName: user.name,
      setId: setData.id,
      setTitle: setData.title,
      submittedAt: new Date().toISOString(),
      durationMinutes: setData.durationMinutes || 42,
      timeTakenSec: timeTakenSec,
      autoSubmitted: !!autoSubmitted,
      correct: correct, wrong: wrong, unattempted: unatt,
      total: setData.questions.length,
      marks: marks, maxMarks: maxMarks,
      bySubject: bySubject,
      answers: answers
    };

    window.Store.saveAttempt(attempt);
    window.removeEventListener("beforeunload", function () {});
    window.location.href = "result.html?attempt=" + encodeURIComponent(attempt.attemptId);
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
})();
