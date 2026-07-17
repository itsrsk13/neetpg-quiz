/* ============================================================
   STUDENT CREDENTIALS  — edit this file to add / remove students
   ------------------------------------------------------------
   Each student = { id, password, name }
   - id:       what the student types to log in (keep it simple, unique)
   - password: share this privately with the student
   - name:     shown on the dashboard / result screen
   After editing, re-deploy (see README.md) for changes to go live.
   NOTE: this is a static file, so credentials are visible in page
   source. Fine for low-stakes practice; do not reuse real passwords.
   ============================================================ */
window.USERS = [
  { id: "admin",     password: "admin@123",   name: "Teacher (Admin)" },
  { id: "student1",  password: "neet1",        name: "Student One" },
  { id: "student2",  password: "neet2",        name: "Student Two" },
  { id: "student3",  password: "neet3",        name: "Student Three" },
  { id: "aish",      password: "aish@2026",     name: "Aish" },
  { id: "praveen",   password: "praveen@2026",  name: "Praveen" },
  { id: "demo",      password: "demo",         name: "Demo Student" }
];
