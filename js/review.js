/* Renders the result page: score summary, subject-wise breakdown,
   full mistake-by-mistake review, and CSV/JSON export. */
(function () {
  "use strict";
  var LETTERS = ["A", "B", "C", "D", "E", "F"];
  var user = window.Auth.requireAuth();
  if (!user) return;
  document.getElementById("whoName").textContent = "👤 " + user.name;

  var params = new URLSearchParams(window.location.search);
  var attemptId = params.get("attempt");
  var a = window.Store.getAttemptById(user.id, attemptId);
  var root = document.getElementById("root");

  if (!a) {
    root.innerHTML = '<p class="err">Result not found. Go to the ' +
      '<a href="dashboard.html">dashboard</a>.</p>';
    return;
  }

  var pct = Math.round((a.marks / a.maxMarks) * 100);
  var color = pct >= 60 ? "var(--green)" : (pct >= 35 ? "var(--amber)" : "var(--red)");
  var accuracy = a.correct + a.wrong > 0
    ? Math.round((a.correct / (a.correct + a.wrong)) * 100) : 0;

  var html = "";

  /* ---- score hero ---- */
  html += '<h2 class="page-title">' + esc(a.setTitle) + '</h2>';
  html += '<p class="muted">Submitted ' + new Date(a.submittedAt).toLocaleString() +
          (a.autoSubmitted ? ' &middot; <b>auto-submitted (time up)</b>' : '') +
          ' &middot; Time taken ' + fmtTime(a.timeTakenSec) + '</p>';

  html += '<div class="section"><div class="score-hero">';
  html += '<div class="donut" style="background:' + color + '">' +
            '<div style="font-size:30px">' + a.marks + '</div>' +
            '<div style="font-size:12px;opacity:.9">of ' + a.maxMarks + '</div></div>';
  html += '<div style="flex:1"><div class="stat-row">' +
    stat(a.correct, "Correct (+4)") +
    stat(a.wrong, "Wrong (−1)") +
    stat(a.unattempted, "Unattempted") +
    stat(accuracy + "%", "Accuracy") +
    stat(pct + "%", "Score") +
    '</div></div>';
  html += '</div>';
  html += '<div style="margin-top:16px;display:flex;gap:10px;flex-wrap:wrap">' +
    '<button class="btn ghost small" id="expJson">Export result (JSON)</button>' +
    '<button class="btn ghost small" id="expCsv">Export result (CSV)</button>' +
    '<a class="btn small" href="quiz.html?set=' + encodeURIComponent(a.setId) + '">Re-take this test</a>' +
    '</div></div>';

  /* ---- section-wise breakdown ---- */
  if (a.bySection) {
    html += '<div class="section"><h3 class="page-title" style="font-size:17px">Section-wise breakdown</h3>';
    html += '<table><thead><tr><th>Section</th><th>Correct</th><th>Wrong</th><th>Unattempted</th><th>Marks</th></tr></thead><tbody>';
    Object.keys(a.bySection).forEach(function (s) {
      var b = a.bySection[s];
      html += '<tr><td><b>' + esc(s) + '</b></td><td>' + b.correct + '</td><td>' + b.wrong +
              '</td><td>' + b.unattempted + '</td><td><b>' + b.marks + '</b></td></tr>';
    });
    html += '</tbody></table></div>';
  }

  /* ---- subject-wise breakdown ---- */
  html += '<div class="section"><h3 class="page-title" style="font-size:17px">Subject-wise breakdown</h3>';
  html += '<table><thead><tr><th>Subject</th><th>Correct</th><th>Wrong</th><th>Unattempted</th><th>Marks</th></tr></thead><tbody>';
  Object.keys(a.bySubject).sort().forEach(function (s) {
    var b = a.bySubject[s];
    html += '<tr><td>' + esc(s) + '</td><td>' + b.correct + '</td><td>' + b.wrong +
            '</td><td>' + b.unattempted + '</td><td><b>' + b.marks + '</b></td></tr>';
  });
  html += '</tbody></table></div>';

  /* ---- full review ---- */
  html += '<div class="section"><h3 class="page-title" style="font-size:17px">Review &amp; explanations</h3>';
  html += '<p class="muted small">Focus on the red cards — those are the ones to revise.</p>';
  a.answers.forEach(function (ans, i) {
    var tagCls, tagTxt;
    if (ans.chosen < 0) { tagCls = "skip"; tagTxt = "Not answered"; }
    else if (ans.isCorrect) { tagCls = "correct"; tagTxt = "Correct"; }
    else { tagCls = "wrong"; tagTxt = "Wrong"; }

    html += '<div class="review-q">';
    html += '<div style="display:flex;justify-content:space-between;gap:10px;align-items:center">' +
            '<span class="muted small">Q' + (i + 1) +
            (ans.section ? ' &middot; Section ' + esc(ans.section) : '') +
            ' &middot; ' + esc(ans.subject) + '</span>' +
            '<span class="tag ' + tagCls + '">' + tagTxt + '</span></div>';
    html += '<div class="qtext" style="font-size:15px;margin:8px 0">' + esc(ans.question) + '</div>';

    if (ans.image) {
      html += '<figure class="qimage"><img src="' + esc(ans.image) + '" alt="' + esc(ans.imageAlt) + '">' +
              (ans.imageAlt ? '<figcaption class="muted small">' + esc(ans.imageAlt) + '</figcaption>' : '') +
              '</figure>';
    }

    ans.options.forEach(function (opt, oi) {
      var cls = "rev-opt";
      var mark = "";
      if (oi === ans.correct) { cls += " ok"; mark = ' ✓ correct answer'; }
      if (oi === ans.chosen && oi !== ans.correct) { cls += " bad"; mark = ' ✗ your answer'; }
      else if (oi === ans.chosen && oi === ans.correct) { mark = ' ✓ your answer'; }
      html += '<div class="' + cls + '"><b>' + LETTERS[oi] + '.</b> ' + esc(opt) +
              '<span class="muted small">' + mark + '</span></div>';
    });

    if (ans.explanation) {
      html += '<div class="explain"><b>Explanation:</b> ' + esc(ans.explanation) + '</div>';
    }
    html += '</div>';
  });
  html += '</div>';

  root.innerHTML = html;

  /* ---- exports ---- */
  document.getElementById("expJson").addEventListener("click", function () {
    downloadFile(a.studentId + "_" + a.setId + ".json", "application/json",
      JSON.stringify(a, null, 2));
  });
  document.getElementById("expCsv").addEventListener("click", function () {
    var rows = [["Student","StudentID","Set","SubmittedAt","Marks","MaxMarks","Correct","Wrong","Unattempted","AccuracyPct"]];
    rows.push([a.studentName, a.studentId, a.setTitle, a.submittedAt, a.marks, a.maxMarks,
               a.correct, a.wrong, a.unattempted, accuracy]);
    downloadFile(a.studentId + "_" + a.setId + ".csv", "text/csv",
      rows.map(function (r) { return r.map(csvCell).join(","); }).join("\n"));
  });

  function stat(n, l) { return '<div class="stat"><div class="n">' + n + '</div><div class="l">' + l + '</div></div>'; }
  function fmtTime(sec) { var m = Math.floor(sec / 60); return m + "m " + (sec % 60) + "s"; }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function csvCell(v) { v = String(v == null ? "" : v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
  function downloadFile(name, type, content) {
    var blob = new Blob([content], { type: type });
    var url = URL.createObjectURL(blob);
    var link = document.createElement("a");
    link.href = url; link.download = name; document.body.appendChild(link);
    link.click(); document.body.removeChild(link); URL.revokeObjectURL(url);
  }
})();
