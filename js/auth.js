/* Authentication + session handling (client-only).
   Session is kept in sessionStorage so it clears when the tab closes. */
(function () {
  "use strict";
  var SESSION_KEY = "neetpg_session_v1";

  function login(id, password) {
    var users = window.USERS || [];
    var uid = String(id || "").trim();
    for (var i = 0; i < users.length; i++) {
      if (users[i].id === uid && users[i].password === String(password || "")) {
        var session = { id: users[i].id, name: users[i].name, loginAt: new Date().toISOString() };
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
        return session;
      }
    }
    return null;
  }

  function getCurrentUser() {
    try { return JSON.parse(sessionStorage.getItem(SESSION_KEY)); }
    catch (e) { return null; }
  }

  function logout() {
    sessionStorage.removeItem(SESSION_KEY);
    window.location.href = "index.html";
  }

  /* Redirect to login if not authenticated. Call at top of protected pages. */
  function requireAuth() {
    var u = getCurrentUser();
    if (!u) { window.location.href = "index.html"; return null; }
    return u;
  }

  function isAdmin() {
    var u = getCurrentUser();
    return !!(u && u.id === "admin");
  }

  window.Auth = {
    login: login,
    getCurrentUser: getCurrentUser,
    logout: logout,
    requireAuth: requireAuth,
    isAdmin: isAdmin
  };
})();
