/* Attempt / score storage in localStorage (per-browser).
   Structure:
     neetpg_attempts_v1 = {
       "<studentId>": [ attempt, attempt, ... ]
     }
   attempt = {
     attemptId, studentId, studentName, setId, setTitle,
     submittedAt, durationMinutes, timeTakenSec, autoSubmitted,
     total, maxTotal, correct, wrong, unattempted,
     marks, maxMarks,                 // +4 / -1 scoring
     bySubject: { Subject: {correct,wrong,unattempted,marks} },
     answers: [ { qId, subject, chosen(-1 if none), correct, isCorrect } ]
   }
*/
(function () {
  "use strict";
  var KEY = "neetpg_attempts_v1";

  function readAll() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; }
    catch (e) { return {}; }
  }
  function writeAll(obj) {
    localStorage.setItem(KEY, JSON.stringify(obj));
  }

  function saveAttempt(attempt) {
    var all = readAll();
    var list = all[attempt.studentId] || [];
    list.push(attempt);
    all[attempt.studentId] = list;
    writeAll(all);
    return attempt.attemptId;
  }

  function getAttempts(studentId) {
    var all = readAll();
    return all[studentId] || [];
  }

  function getAttemptById(studentId, attemptId) {
    var list = getAttempts(studentId);
    for (var i = 0; i < list.length; i++) {
      if (list[i].attemptId === attemptId) return list[i];
    }
    return null;
  }

  /* Best (highest marks) attempt for a given set, or null. */
  function getBestForSet(studentId, setId) {
    var list = getAttempts(studentId).filter(function (a) { return a.setId === setId; });
    if (!list.length) return null;
    return list.reduce(function (b, a) { return a.marks > b.marks ? a : b; });
  }

  function getAllAttemptsFlat() {
    var all = readAll();
    var out = [];
    Object.keys(all).forEach(function (sid) {
      (all[sid] || []).forEach(function (a) { out.push(a); });
    });
    return out;
  }

  function genId() {
    return "att_" + new Date().getTime().toString(36) + "_" +
           Math.floor(Math.random() * 1e6).toString(36);
  }

  /* ---- set availability (take a set offline by its code) ----
     Stored as { "<CODE>": true|false } in localStorage. An entry overrides
     the manifest's own `offline` flag, so an admin can take a set offline
     (e.g. once every student has completed it) or bring it back online
     without redeploying. */
  var OFF_KEY = "neetpg_offline_v1";
  function getOfflineMap() {
    try { return JSON.parse(localStorage.getItem(OFF_KEY)) || {}; }
    catch (e) { return {}; }
  }
  function setOfflineForCode(code, offline) {
    if (!code) return;
    var map = getOfflineMap();
    map[code] = !!offline;
    localStorage.setItem(OFF_KEY, JSON.stringify(map));
  }
  /* Effective offline state: admin override (by code) wins, else manifest flag. */
  function isOffline(set) {
    if (!set) return false;
    var map = getOfflineMap();
    if (set.code && Object.prototype.hasOwnProperty.call(map, set.code)) return !!map[set.code];
    return !!set.offline;
  }

  window.Store = {
    saveAttempt: saveAttempt,
    getAttempts: getAttempts,
    getAttemptById: getAttemptById,
    getBestForSet: getBestForSet,
    getAllAttemptsFlat: getAllAttemptsFlat,
    genId: genId,
    getOfflineMap: getOfflineMap,
    setOfflineForCode: setOfflineForCode,
    isOffline: isOffline
  };
})();
