/* ===========================================
   junior.js
   All-in-one LocalStorage system (Junior Level)
   =========================================== */

/* ===============================
   1. CBC SUBJECTS (Junior Secondary)
================================ */

const CBC_SUBJECTS = [
  { code: "ENG", name: "English", type: "Core" },
  { code: "KIS", name: "Kiswahili", type: "Core" },
  { code: "MAT", name: "Mathematics", type: "Core" },
  { code: "SCI", name: "Integrated Science", type: "Core" },
  { code: "SST", name: "Social Studies", type: "Core" },
  { code: "REL", name: "Religious Education", type: "Core" },
  { code: "PTS", name: "Pre-Technical Studies", type: "Core" },
  { code: "ICT", name: "Computer Science / ICT", type: "Elective" }
];

/* ===============================
   2. CBC GRADING BANDS (EE1–BE2)
================================ */

const CBC_GRADES = [
  { code: "EE1", min: 90, max: 100, level: "Exceeding Expectations" },
  { code: "EE2", min: 75, max: 89, level: "Exceeding Expectations" },
  { code: "ME1", min: 58, max: 74, level: "Meeting Expectations" },
  { code: "ME2", min: 41, max: 57, level: "Meeting Expectations" },
  { code: "AE1", min: 31, max: 40, level: "Approaching Expectations" },
  { code: "AE2", min: 21, max: 30, level: "Approaching Expectations" },
  { code: "BE1", min: 11, max: 20, level: "Below Expectations" },
  { code: "BE2", min: 1,  max: 10, level: "Below Expectations" }
];

/* ===============================
   3. SCORE CALCULATION
   SBA = 60%, EXAM = 40%
================================ */

function calculateFinalScore(sba, exam) {
  if (sba < 0 || exam < 0 || sba > 100 || exam > 100) {
    throw new Error("Scores must be between 0 and 100");
  }
  return Math.round((sba * 0.6) + (exam * 0.4));
}

/* ===============================
   4. CONVERT SCORE TO CBC GRADE
================================ */

function getCBCGrade(score) {
  return CBC_GRADES.find(
    grade => score >= grade.min && score <= grade.max
  );
}

/* ===============================
   5. GRADE ONE SUBJECT
================================ */

function gradeSubject(subjectName, sba, exam) {
  const finalScore = calculateFinalScore(sba, exam);
  const gradeInfo = getCBCGrade(finalScore);

  return {
    subject: subjectName,
    sba,
    exam,
    finalScore,
    grade: gradeInfo.code,
    level: gradeInfo.level
  };
}

/* ===============================
   6. GRADE ONE STUDENT
================================ */

function gradeStudent(studentName, subjectScores) {
  const results = subjectScores.map(sub =>
    gradeSubject(sub.subject, sub.sba, sub.exam)
  );

  const pathway = suggestPathway(results);

  return {
    student: studentName,
    results,
    pathway
  };
}

/* ===============================
   7. PATHWAY SUGGESTION LOGIC
================================ */

function suggestPathway(results) {
  let stem = 0;
  let language = 0;
  let creative = 0;

  results.forEach(r => {
    if (
      ["Mathematics", "Integrated Science"].includes(r.subject) &&
      r.finalScore >= 58  // ME1 threshold for KJSEA system
    ) stem++;

    if (
      ["English", "Kiswahili"].includes(r.subject) &&
      r.finalScore >= 58  // ME1 threshold for KJSEA system
    ) language++;

    if (
      ["Pre-Technical Studies", "Visual Arts", "Music"].includes(r.subject) &&
      r.finalScore >= 58  // ME1 threshold for KJSEA system
    ) creative++;
  });

  if (stem >= 2) return "STEM Pathway";
  if (language >= 1) return "Social Sciences Pathway";
  if (creative >= 1) return "Arts & Sports Science Pathway";

  return "General Pathway";
}


/* -----------------------
   DataStore (localStorage)
   ----------------------- */
const DataStore = (() => {
  const KEYS = {
    STUDENTS: 'junior_students',
    TEACHERS: 'junior_teachers',
    EXAMS: 'junior_exams',
    MARKS: 'junior_marks',
    BOOKS: 'junior_books',
    LOANS: 'junior_loans',
    FEES: 'junior_fees',
    STAFF: 'junior_staff',
    PAYROLL: 'junior_payroll',
    ACTIVITY: 'junior_activity'
  };

  const _get = (k) => {
    try { return JSON.parse(localStorage.getItem(k) || '[]'); }
    catch { return []; }
  };
  const _save = (k, v) => localStorage.setItem(k, JSON.stringify(v || []));

  const genId = (prefix = 'ID') => `${prefix}-${Date.now().toString(36)}-${Math.floor(Math.random()*9000)}`;

  // Students
  function getStudents() { return _get(KEYS.STUDENTS); }
  function addStudent(s) { s.id = s.id || genId('S'); s.level = 'junior'; const arr = getStudents(); arr.push(s); _save(KEYS.STUDENTS, arr); log(`Student added: ${s.name}`); return s.id; }
  function updateStudent(id, up) { const arr = getStudents(); const i = arr.findIndex(x => x.id === id); if (i > -1) { arr[i] = { ...arr[i], ...up, level: 'junior' }; _save(KEYS.STUDENTS, arr); log(`Student updated: ${arr[i].name}`); } }
  function removeStudent(id) { const arr = getStudents().filter(x => x.id !== id); _save(KEYS.STUDENTS, arr); log(`Student removed: ${id}`); }

  // Teachers
  function getTeachers() { return _get(KEYS.TEACHERS); }
  function addTeacher(t) { t.id = t.id || genId('T'); t.subjects = t.subjects || []; const arr = getTeachers(); arr.push(t); _save(KEYS.TEACHERS, arr); log(`Teacher added: ${t.name}`); return t.id; }
  function updateTeacher(id, up) { const arr = getTeachers(); const i = arr.findIndex(x => x.id === id); if (i > -1) { arr[i] = { ...arr[i], ...up }; _save(KEYS.TEACHERS, arr); log(`Teacher updated: ${arr[i].name}`); } }
  function removeTeacher(id) { _save(KEYS.TEACHERS, getTeachers().filter(x => x.id !== id)); log(`Teacher removed: ${id}`); }

  // Exams
  function getExams() { return _get(KEYS.EXAMS); }
  function addExam(e) { e.id = e.id || genId('E'); e.status = e.status || 'Pending'; const arr = getExams(); arr.push(e); _save(KEYS.EXAMS, arr); log(`Exam created: ${e.name}`); return e.id; }
  function updateExam(id, up) { const arr = getExams(); const i = arr.findIndex(x => x.id === id); if (i > -1) { arr[i] = { ...arr[i], ...up }; _save(KEYS.EXAMS, arr); } }
  function removeExam(id) { _save(KEYS.EXAMS, getExams().filter(x => x.id !== id)); log(`Exam removed: ${id}`); }

  // Marks
  function getMarks() { return _get(KEYS.MARKS); }
  function addMark(m) { m.id = m.id || genId('M'); const arr = getMarks(); arr.push(m); _save(KEYS.MARKS, arr); return m.id; }
  function updateMark(id, up) { const arr = getMarks(); const i = arr.findIndex(x => x.id === id); if (i > -1) { arr[i] = { ...arr[i], ...up }; _save(KEYS.MARKS, arr); } }
  function removeMark(id) { _save(KEYS.MARKS, getMarks().filter(x => x.id !== id)); }

  // Library
  function getBooks() { return _get(KEYS.BOOKS); }
  function addBook(b) { b.id = b.id || genId('B'); b.copies = Number(b.copies || 0); b.available = Number(b.available ?? b.copies); const arr = getBooks(); arr.push(b); _save(KEYS.BOOKS, arr); log(`Book added: ${b.title}`); return b.id; }
  function updateBook(id, up) { const arr = getBooks(); const i = arr.findIndex(x => x.id === id); if (i > -1) { arr[i] = { ...arr[i], ...up }; _save(KEYS.BOOKS, arr); } }
  function removeBook(id) { _save(KEYS.BOOKS, getBooks().filter(x => x.id !== id)); }

  function getLoans() { return _get(KEYS.LOANS); }
  function addLoan(l) { l.id = l.id || genId('L'); l.returned = l.returned || false; const arr = getLoans(); arr.push(l); _save(KEYS.LOANS, arr); log(`Loan created: ${l.bookId} -> ${l.adm}`); return l.id; }
  function returnLoan(id) { const arr = getLoans(); const ln = arr.find(x => x.id === id); if (ln) { ln.returned = true; _save(KEYS.LOANS, arr); log(`Loan returned ${id}`); } }

  // Fees
  function getFees() { return _get(KEYS.FEES); }
  function addFee(f) { f.id = f.id || genId('F'); f.paid = Number(f.paid || 0); const arr = getFees(); arr.push(f); _save(KEYS.FEES, arr); log(`Fee recorded: ${f.adm} - ${f.amount}`); return f.id; }
  function recordPayment(feeId, amount) { const arr = getFees(); const i = arr.findIndex(x => x.id === feeId); if (i > -1) { arr[i].paid = Number(arr[i].paid || 0) + Number(amount || 0); _save(KEYS.FEES, arr); log(`Payment: ${feeId} - ${amount}`); } }

  // Staff & Payroll
  function getStaff() { return _get(KEYS.STAFF); }
  function addStaff(s) { s.id = s.id || genId('ST'); const arr = getStaff(); arr.push(s); _save(KEYS.STAFF, arr); log(`Staff added: ${s.name}`); return s.id; }
  function updateStaff(id, up) { const arr = getStaff(); const i = arr.findIndex(x => x.id === id); if (i > -1) { arr[i] = { ...arr[i], ...up }; _save(KEYS.STAFF, arr); } }
  function removeStaff(id) { _save(KEYS.STAFF, getStaff().filter(x => x.id !== id)); }

  function computePayroll(month, year) {
    const staff = getStaff();
    // Simple payroll: net = salary - (paye 10% + nhif 2% + nssf 1%)
    const records = staff.map(s => {
      const gross = Number(s.salary || 0);
      const paye = gross * 0.10;
      const nhif = gross * 0.02;
      const nssf = gross * 0.01;
      const net = gross - (paye + nhif + nssf);
      return { staffId: s.id, name: s.name, role: s.role, gross, paye, nhif, nssf, net, month, year };
    });
    _save(KEYS.PAYROLL, records);
    log(`Payroll computed for ${month}/${year}`);
    return records;
  }
  function getPayroll() { return _get(KEYS.PAYROLL); }

  // Activity log
  function getActivity() { return _get(KEYS.ACTIVITY); }
  function log(msg) { const arr = getActivity(); arr.push({ ts: new Date().toISOString(), msg }); _save(KEYS.ACTIVITY, arr); }

  // Seed demo data
  function seedDefaults() {
    Object.values(KEYS).forEach(k => localStorage.removeItem(k));
    // Students
    const students = [
      { id: genId('S'), adm: 'J-001', name: 'Lilian Wanjiru', level: 'junior', class: 'Form 1', stream: 'South', dob: '2010-05-12' },
      { id: genId('S'), adm: 'J-002', name: 'David Kimani', level: 'junior', class: 'Form 2', stream: 'North', dob: '2009-03-15' }
    ];
    _save(KEYS.STUDENTS, students);

    // Teachers
    const teachers = [
      { id: genId('T'), tsc: 'TSC002', name: 'Ms. Achieng', phone: '0711000002', email: 'achieng@school.edu', subjects: ['English', 'CRE'], role: 'teacher', salary: 45000 }
    ];
    _save(KEYS.TEACHERS, teachers);

    // Exams
    const exams = [
      { id: genId('E'), name: 'Term 1 - 2025 (J)', term: 1, year: 2025, level: 'junior', classes: ['Form 1', 'Form 2'], status: 'Completed' }
    ];
    _save(KEYS.EXAMS, exams);

    // Marks - some samples
    const marks = [
      { id: genId('M'), examId: exams[0].id, studentId: students[0].id, adm: students[0].adm, level: 'junior', class: 'Form 1', stream: 'South', subject: 'English', marks: 71 },
      { id: genId('M'), examId: exams[0].id, studentId: students[1].id, adm: students[1].adm, level: 'junior', class: 'Form 2', stream: 'North', subject: 'English', marks: 68 }
    ];
    _save(KEYS.MARKS, marks);

    // Books
    const books = [
      { id: genId('B'), isbn: '978-3', title: 'English Literature Form 1', author: 'DEF', copies: 4, available: 3 }
    ];
    _save(KEYS.BOOKS, books);

    // Fees
    const fees = [
      { id: genId('F'), adm: students[0].adm, name: students[0].name, amount: 18000, paid: 10000 },
      { id: genId('F'), adm: students[1].adm, name: students[1].name, amount: 18000, paid: 18000 }
    ];
    _save(KEYS.FEES, fees);

    // Staff
    const staff = [
      { id: genId('ST'), staffId: 'ST002', name: 'Peter Odhiambo', role: 'Clerk', salary: 35000 }
    ];
    _save(KEYS.STAFF, staff);

    _save(KEYS.LOANS, []);
    _save(KEYS.PAYROLL, []);
    _save(KEYS.ACTIVITY, [{ ts: new Date().toISOString(), msg: 'Seeded sample data for Junior level' }]);
  }

  return {
    // Students
    getStudents, addStudent, updateStudent, removeStudent,
    // Teachers
    getTeachers, addTeacher, updateTeacher, removeTeacher,
    // Exams/Marks
    getExams, addExam, updateExam, removeExam, getMarks, addMark, updateMark, removeMark,
    // Library
    getBooks, addBook, updateBook, removeBook, getLoans, addLoan, returnLoan,
    // Fees
    getFees, addFee, recordPayment,
    // Staff/Payroll
    getStaff, addStaff, updateStaff, removeStaff, computePayroll, getPayroll,
    // Activity
    getActivity, log,
    // Seed/Clear
    seedDefaults,
  };
})();

// Ensure all junior students have the level property set when the script loads
ensureJuniorStudentsHaveLevel();

/* -----------------------
   Utility & UI helpers
   ----------------------- */
const $ = id => document.getElementById(id);
const create = (tag, attrs = {}) => {
  const el = document.createElement(tag);
  for (let k in attrs) {
    if (k === 'html') el.innerHTML = attrs[k];
    else if (k === 'text') el.textContent = attrs[k];
    else el.setAttribute(k, attrs[k]);
  }
  return el;
};

function showPage(id) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const el = $(id);
  if (el) el.classList.add('active');
  
  // If showing students page, populate the student table
  if (id === 'studentsPage') {
    studentRenderTable();
  }
  // If showing exams page, populate the exam table
  else if (id === 'examsPage') {
    examRenderTable();
  }
  // If showing teachers page, populate the teacher table
  else if (id === 'teachersPage') {
    teacherRenderTable();
  }
}

function showSystem(level) {
  // set system filter and show students by default
  const sel = $('systemFilter');
  if (sel) sel.value = level;
  studentRenderTable();
  showPage('students');
}

/* -----------------------
   Dashboard refresh
   ----------------------- */
function refreshDashboard() {
  $('statStudents').textContent = DataStore.getStudents().length;
  $('statTeachers').textContent = DataStore.getTeachers().length;
  $('statExams').textContent = DataStore.getExams().length;
  $('statBooks').textContent = DataStore.getBooks().length;
  const payroll = DataStore.getPayroll() || [];
  const totalPayroll = payroll.reduce((s, r) => s + (r.net || 0), 0);
  $('statPayroll').textContent = payroll.length ? `KES ${Math.round(totalPayroll)}` : 'KES 0';

  const fees = DataStore.getFees();
  const outstanding = fees.reduce((s, f) => s + Math.max(0, (Number(f.amount || 0) - Number(f.paid || 0))), 0);
  $('statFees').textContent = `KES ${outstanding}`;

  const activity = DataStore.getActivity().slice(-8).reverse();
  const ra = $('recentActivity');
  if (ra) ra.innerHTML = activity.map(a => `<div class="small">${new Date(a.ts).toLocaleString()} — ${a.msg}</div>`).join('') || 'No activity yet';
}

/* -----------------------
   Students
   ----------------------- */
function studentShowForm(editId) {
  const modal = create('div', { class: 'modal' });
  modal.innerHTML = `
    <div class="dialog">
      <h3>${editId ? 'Edit Student' : 'Admit Student'}</h3>
      <div style="display:grid;gap:8px">
        <input id="m_adm" placeholder="Admission No" />
        <input id="m_name" placeholder="Full name" />
        <select id="m_level"><option value="junior" selected>Junior</option></select>
        <input id="m_class" placeholder="Class (e.g. Form 1)" />
        <input id="m_stream" placeholder="Stream (North)" />
        <input id="m_dob" type="date" />
        <div style="display:flex;gap:8px;justify-content:flex-end">
          <button onclick="document.querySelector('.modal')?.remove()">Cancel</button>
          <button id="m_saveBtn">${editId ? 'Update' : 'Save'}</button>
        </div>
      </div>
    </div>
  `;
  document.getElementById('modalRoot').appendChild(modal);

  if (editId) {
    const s = DataStore.getStudents().find(x => x.id === editId);
    if (s) {
      $('m_adm').value = s.adm || '';
      $('m_name').value = s.name || '';
      $('m_level').value = s.level || 'junior';
      $('m_class').value = s.class || '';
      $('m_stream').value = s.stream || '';
      $('m_dob').value = s.dob || '';
    }
    $('m_saveBtn').onclick = () => studentSave(editId);
  } else {
    $('m_saveBtn').onclick = studentSave;
  }
}

function studentSave(editId) {
  const adm = $('m_adm').value.trim();
  const name = $('m_name').value.trim();
  const level = 'junior'; // Fixed to junior level
  const cls = $('m_class').value.trim();
  const stream = $('m_stream').value.trim();
  const dob = $('m_dob').value;

  if (!adm || !name) { alert('Admission number and name are required'); return; }

  if (editId) {
    DataStore.updateStudent(editId, { adm, name, level, class: cls, stream, dob });
    DataStore.log(`Student updated: ${name}`);
  } else {
    DataStore.addStudent({ adm, name, level, class: cls, stream, dob });
    DataStore.log(`Student admitted: ${name}`);
  }

  document.querySelector('.modal')?.remove();
  studentRenderTable();
  refreshDashboard();
}

function studentRenderTable() {
  const system = 'junior'; // Fixed to junior level
  const q = $('studentSearch') ? $('studentSearch').value.trim().toLowerCase() : '';
  let list = DataStore.getStudents().filter(s => s.level === system);
  if (q) list = list.filter(s => (s.name || '').toLowerCase().includes(q) || (s.adm || s.admNo || '').toLowerCase().includes(q));
  const tbody = $('studentsTableBody');
  if (!tbody) return;
  if (!list.length) { tbody.innerHTML = '<tr><td colspan="10" class="small">No students</td></tr>'; return; }
  tbody.innerHTML = list.map(s => `
    <tr>
      <td>${s.adm || s.admNo || ''}</td>
      <td>${s.upi || ''}</td>
      <td>${s.name || (s.firstName + ' ' + (s.lastName || ''))}</td>
      <td>${s.class || ''}</td>
      <td>${s.dob || ''}</td>
      <td>${s.stream || ''}</td>
      <td>${s.kcpeMarks || s.kcpe || s.kcse || ''}</td>
      <td>${s.parentContact || ''}</td>
      <td>${(s.subjects || []).join(', ')}</td>
      <td>
        <button onclick="studentShowForm('${s.id}')">Edit</button>
        <button onclick="if(confirm('Remove student?')){ DataStore.removeStudent('${s.id}'); DataStore.log('Student removed: ${s.name}'); studentRenderTable(); refreshDashboard(); }">Delete</button>
      </td>
    </tr>`).join('');
}

/* -----------------------
   Teachers
   ----------------------- */
function teacherShowForm(editId) {
  const modal = create('div', { class: 'modal' });
  modal.innerHTML = `
  <div class="dialog">
    <h3>${editId ? 'Edit Teacher' : 'Add Teacher'}</h3>
    <div style="display:grid;gap:8px">
      <input id="t_tsc" placeholder="TSC No" />
      <input id="t_name" placeholder="Full name" />
      <input id="t_phone" placeholder="Phone" />
      <input id="t_email" placeholder="Email" />
      <input id="t_subjects" placeholder="Subjects (comma separated)" />
      <input id="t_salary" placeholder="Salary (KES)" type="number" />
      <div style="display:flex;gap:8px;justify-content:flex-end">
        <button onclick="document.querySelector('.modal')?.remove()">Cancel</button>
        <button id="t_saveBtn">Save</button>
      </div>
    </div>
  </div>`;
  document.getElementById('modalRoot').appendChild(modal);

  if (editId) {
    const t = DataStore.getTeachers().find(x => x.id === editId);
    if (t) {
      $('t_tsc').value = t.tsc || '';
      $('t_name').value = t.name || '';
      $('t_phone').value = t.phone || '';
      $('t_email').value = t.email || '';
      $('t_subjects').value = (t.subjects || []).join(', ');
      $('t_salary').value = t.salary || '';
    }
    $('t_saveBtn').onclick = () => teacherSave(editId);
  } else {
    $('t_saveBtn').onclick = teacherSave;
  }
}

function teacherSave(editId) {
  const tsc = $('t_tsc').value.trim();
  const name = $('t_name').value.trim();
  const phone = $('t_phone').value.trim();
  const email = $('t_email').value.trim();
  const subjects = ($('t_subjects').value || '').split(',').map(s => s.trim()).filter(Boolean);
  const salary = Number($('t_salary').value || 0);

  if (!name) { alert('Teacher name is required'); return; }

  if (editId) {
    DataStore.updateTeacher(editId, { tsc, name, phone, email, subjects, salary });
    DataStore.log(`Teacher updated: ${name}`);
  } else {
    DataStore.addTeacher({ tsc, name, phone, email, subjects, salary });
    DataStore.log(`Teacher added: ${name}`);
  }

  document.querySelector('.modal')?.remove();
  teacherRenderTable();
  refreshDashboard();
}

function teacherRenderTable() {
  const list = DataStore.getTeachers();
  const tbody = $('teachersTableBody');
  if (!tbody) return;
  if (!list.length) { tbody.innerHTML = '<tr><td colspan="7" class="small">No teachers</td></tr>'; return; }
  tbody.innerHTML = list.map(t => `
    <tr>
      <td>${t.tsc || ''}</td>
      <td>${t.name}</td>
      <td>${t.phone || ''}</td>
      <td>${t.email || ''}</td>
      <td>${(t.subjects||[]).join(', ')}</td>
      <td>${t.role || ''}</td>
      <td>
        <button onclick="teacherShowForm('${t.id}')">Edit</button>
        <button onclick="if(confirm('Delete teacher?')){ DataStore.removeTeacher('${t.id}'); DataStore.log('Teacher removed: ${t.name}'); teacherRenderTable(); refreshDashboard(); }">Delete</button>
      </td>
    </tr>
  `).join('');
}

/* -----------------------
   Exams & Marks
   ----------------------- */
function examShowForm() {
  const modal = create('div', { class: 'modal' });
  modal.innerHTML = `
  <div class="dialog">
    <h3>Create Exam</h3>
    <div style="display:grid;gap:8px">
      <input id="e_name" placeholder="Exam name (e.g. Term 1 - 2025)" />
      <input id="e_term" placeholder="Term (1/2/3)" type="number" />
      <input id="e_year" placeholder="Year" type="number" value="${new Date().getFullYear()}" />
      <select id="e_level"><option value="junior" selected>Junior</option></select>
      <input id="e_classes" placeholder="Classes (comma separated)" />
      <div style="display:flex;gap:8px;justify-content:flex-end">
        <button onclick="document.querySelector('.modal')?.remove()">Cancel</button>
        <button onclick="examCreate()">Create</button>
      </div>
    </div>
  </div>`;
  document.getElementById('modalRoot').appendChild(modal);
}

function examCreate() {
  const name = $('e_name').value.trim();
  const term = Number($('e_term').value || 1);
  const year = Number($('e_year').value || new Date().getFullYear());
  const level = 'junior'; // Fixed to junior level
  const classes = ($('e_classes').value || '').split(',').map(s => s.trim()).filter(Boolean);
  if (!name) { alert('Exam name required'); return; }
  DataStore.addExam({ name, term, year, level, classes, status: 'Pending' });
  document.querySelector('.modal')?.remove();
  examRenderTable();
  refreshDashboard();
}

function examRenderTable() {
  const ex = DataStore.getExams().filter(e => e.level === 'junior'); // Only junior level exams
  const tbody = $('examsTableBody');
  if (!tbody) return;
  if (!ex.length) { tbody.innerHTML = '<tr><td colspan="7" class="small">No exams</td></tr>'; return; }
  tbody.innerHTML = ex.map(e => `
    <tr>
      <td>${e.name}</td>
      <td>${e.term}</td>
      <td>${e.year}</td>
      <td>${e.level}</td>
      <td>${(e.classes || []).join(', ')}</td>
      <td>${e.status}</td>
      <td>
        <button onclick="populateMarksSelectors('${e.id}')">Marks</button>
        <button onclick="DataStore.updateExam('${e.id}',{status:'Completed'}); DataStore.log('Exam published: ${e.name}'); examRenderTable(); refreshDashboard()">Publish</button>
        <button onclick="if(confirm('Are you sure you want to delete this exam? All associated marks will also be deleted.')){ DataStore.removeExam('${e.id}'); deleteMarksForExam('${e.id}'); examRenderTable(); refreshDashboard(); }">Delete</button>
      </td>
    </tr>
  `).join('');

  // populate marks exam select
  const marksSelect = $('marksExamSelect');
  if (marksSelect) marksSelect.innerHTML = ex.map(e => `<option value="${e.id}">${e.name} • ${e.level}</option>`).join('');
}

function populateMarksSelectors(examId) {
  const exam = DataStore.getExams().find(x => x.id === examId);
  if (!exam) return alert('Exam not found');
  $('marksClassSelect').innerHTML = `<option value="">Select Class</option>` + (exam.classes || []).map(c => `<option>${c}</option>`).join('');
  
  // Use CBC subjects for junior level
  const subs = [...new Set(DataStore.getTeachers().flatMap(t => t.subjects || []))];
  
  // For junior level, use CBC subjects
  if (exam.level === 'junior') {
    $('marksSubjectSelect').innerHTML = `<option value="">Select Subject</option>` + CBC_SUBJECTS.map(s => `<option>${s.name}</option>`).join('');
  } else {
    $('marksSubjectSelect').innerHTML = `<option value="">Select Subject</option>` + subs.map(s => `<option>${s}</option>`).join('');
  }
  
  $('marksExamSelect').value = examId;
}

function loadMarksEntry() {
  const examId = $('marksExamSelect').value;
  const cls = $('marksClassSelect').value;
  const subj = $('marksSubjectSelect').value;
  const area = $('marksEntryArea');
  area.innerHTML = '';
  if (!examId || !cls || !subj) { area.innerHTML = '<div class="small">Select exam, class, subject</div>'; return; }
  const students = DataStore.getStudents().filter(s => s.class === cls && s.level === 'junior'); // Only junior level students
  if (!students.length) { area.innerHTML = '<div class="small">No students in that class</div>'; return; }
  
  // Check if this is a junior level (CBC) exam to determine if we need SBA and Exam columns
  const exam = DataStore.getExams().find(x => x.id === examId);
  
  let html = '';
  if (exam && exam.level === 'junior') {
    // For CBC system, show SBA and Exam columns
    html = `<table class="nice"><thead><tr><th>Adm</th><th>Name</th><th>SBA (60%)</th><th>Exam (40%)</th><th>Final</th></tr></thead><tbody>`;
    students.forEach(st => {
      const existing = DataStore.getMarks().find(m => m.examId === examId && m.studentId === st.id && m.subject === subj);
      const sbaValue = existing ? existing.sba || existing.marks : '';
      const examValue = existing ? existing.exam || existing.marks : '';
      const finalScore = existing && existing.sba !== undefined && existing.exam !== undefined ? 
        calculateFinalScore(existing.sba, existing.exam) : 
        (existing ? existing.marks : '');
      
      html += `<tr><td>${st.adm}</td><td>${st.name}</td><td><input type="number" data-student="${st.id}" class="sbaInput" value="${sbaValue}" min="0" max="100"/></td><td><input type="number" data-student="${st.id}" class="examInput" value="${examValue}" min="0" max="100"/></td><td class="finalScore" data-student="${st.id}">${finalScore}</td></tr>`;
    });
    html += `</tbody></table><div style="text-align:right;margin-top:8px"><button onclick="saveMarks('${examId}','${cls}','${subj}')">Save Marks</button></div>`;
  } else {
    // For non-CBC system, use original marks column
    html = `<table class="nice"><thead><tr><th>Adm</th><th>Name</th><th>Marks</th></tr></thead><tbody>`;
    students.forEach(st => {
      const existing = DataStore.getMarks().find(m => m.examId === examId && m.studentId === st.id && m.subject === subj);
      html += `<tr><td>${st.adm}</td><td>${st.name}</td><td><input type="number" data-student="${st.id}" class="markInput" value="${existing ? existing.marks : ''}" min="0" max="100"/></td></tr>`;
    });
    html += `</tbody></table><div style="text-align:right;margin-top:8px"><button onclick="saveMarks('${examId}','${cls}','${subj}')">Save Marks</button></div>`;
  }
  area.innerHTML = html;
  
  // Add event listeners for SBA and Exam inputs to calculate final score
  if (exam && exam.level === 'junior') {
    document.querySelectorAll('.sbaInput, .examInput').forEach(input => {
      input.addEventListener('input', function() {
        const studentId = this.getAttribute('data-student');
        const sbaInput = document.querySelector(`.sbaInput[data-student="${studentId}"]`);
        const examInput = document.querySelector(`.examInput[data-student="${studentId}"]`);
        const finalScoreEl = document.querySelector(`.finalScore[data-student="${studentId}"]`);
        
        const sba = parseFloat(sbaInput.value) || 0;
        const exam = parseFloat(examInput.value) || 0;
        
        if (sba >= 0 && sba <= 100 && exam >= 0 && exam <= 100) {
          const final = calculateFinalScore(sba, exam);
          finalScoreEl.textContent = final;
        } else {
          finalScoreEl.textContent = '';
        }
      });
    });
  }
}

function saveMarks(examId, cls, subj) {
  const exam = DataStore.getExams().find(x => x.id === examId);
  let saved = 0;
  
  if (exam && exam.level === 'junior') {
    // For CBC system, save SBA and Exam scores separately
    const sbaInputs = Array.from(document.querySelectorAll('.sbaInput'));
    const examInputs = Array.from(document.querySelectorAll('.examInput'));
    
    sbaInputs.forEach(sbaInput => {
      const sid = sbaInput.getAttribute('data-student');
      const sba = Number(sbaInput.value);
      const examInput = document.querySelector(`.examInput[data-student="${sid}"]`);
      const examScore = Number(examInput.value);
      
      if (isNaN(sba) || isNaN(examScore)) return;
      
      const existing = DataStore.getMarks().find(x => x.examId === examId && x.studentId === sid && x.subject === subj);
      
      if (existing) {
        DataStore.updateMark(existing.id, { sba: sba, exam: examScore });
        saved++;
      } else {
        const st = DataStore.getStudents().find(s => s.id === sid);
        DataStore.addMark({ 
          examId, 
          studentId: sid, 
          adm: st.adm, 
          level: st.level, 
          class: cls, 
          stream: st.stream, 
          subject: subj, 
          sba: sba, 
          exam: examScore 
        });
        saved++; 
      }
    });
  } else {
    // For non-CBC system, use original marks saving
    const inputs = Array.from(document.querySelectorAll('.markInput'));
    inputs.forEach(inp => {
      const sid = inp.getAttribute('data-student'); const m = Number(inp.value);
      if (isNaN(m)) return;
      const existing = DataStore.getMarks().find(x => x.examId === examId && x.studentId === sid && x.subject === subj);
      if (existing) { DataStore.updateMark(existing.id, { marks: m }); saved++; }
      else {
        const st = DataStore.getStudents().find(s => s.id === sid);
        DataStore.addMark({ examId, studentId: sid, adm: st.adm, level: st.level, class: cls, stream: st.stream, subject: subj, marks: m });
        saved++; 
      }
    });
  }
  
  DataStore.log(`Saved ${saved} marks for ${subj} • ${cls}`);
  alert(`Saved ${saved} marks`);
  refreshDashboard();
}

function deleteMarksForExam(examId) {
  const marks = DataStore.getMarks();
  const marksToDelete = marks.filter(m => m.examId === examId);
  marksToDelete.forEach(m => DataStore.removeMark(m.id));
  DataStore.log(`Deleted ${marksToDelete.length} marks for exam ${examId}`);
}

/* -----------------------
   Library
   ----------------------- */
function bookShowForm() {
  const modal = create('div', { class: 'modal' });
  modal.innerHTML = `
  <div class="dialog">
    <h3>Add Book</h3>
    <div style="display:grid;gap:8px">
      <input id="b_isbn" placeholder="ISBN" />
      <input id="b_title" placeholder="Title" />
      <input id="b_author" placeholder="Author" />
      <input id="b_copies" placeholder="Copies" type="number" />
      <div style="display:flex;gap:8px;justify-content:flex-end">
        <button onclick="document.querySelector('.modal')?.remove()">Cancel</button>
        <button onclick="bookSave()">Save</button>
      </div>
    </div>
  </div>`;
  document.getElementById('modalRoot').appendChild(modal);
}

function bookSave() {
  const isbn = $('b_isbn').value.trim();
  const title = $('b_title').value.trim();
  const author = $('b_author').value.trim();
  const copies = Number($('b_copies').value || 0);
  if (!title) return alert('Title required');
  DataStore.addBook({ isbn, title, author, copies, available: copies });
  document.querySelector('.modal')?.remove();
  bookRenderTable();
  refreshDashboard();
}

function bookRenderTable() {
  const books = DataStore.getBooks();
  const tbody = $('booksTableBody');
  if (!tbody) return;
  if (!books.length) { tbody.innerHTML = '<tr><td colspan="6" class="small">No books</td></tr>'; return; }
  tbody.innerHTML = books.map(b => `
    <tr>
      <td>${b.isbn}</td>
      <td>${b.title}</td>
      <td>${b.author}</td>
      <td>${b.copies}</td>
      <td>${b.available}</td>
      <td><button onclick="if(confirm('Delete book?')){ DataStore.removeBook('${b.id}'); bookRenderTable(); refreshDashboard(); }">Delete</button></td>
    </tr>
  `).join('');
}

/* -----------------------
   Finance / Payroll
   ----------------------- */
function feeShowForm() {
  const modal = create('div', { class: 'modal' });
  modal.innerHTML = `
  <div class="dialog">
    <h3>Record Fee (Student)</h3>
    <div style="display:grid;gap:8px">
      <input id="f_adm" placeholder="Adm No" />
      <input id="f_name" placeholder="Name" />
      <input id="f_amount" placeholder="Amount" type="number" />
      <input id="f_paid" placeholder="Paid" type="number" />
      <div style="display:flex;gap:8px;justify-content:flex-end">
        <button onclick="document.querySelector('.modal')?.remove()">Cancel</button>
        <button onclick="feeSave()">Save</button>
      </div>
    </div>
  </div>`;
  document.getElementById('modalRoot').appendChild(modal);
}

function feeSave() {
  const adm = $('f_adm').value.trim();
  const name = $('f_name').value.trim();
  const amount = Number($('f_amount').value || 0);
  const paid = Number($('f_paid').value || 0);
  if (!adm || !name) return alert('Adm & name required');
  DataStore.addFee({ adm, name, amount, paid });
  document.querySelector('.modal')?.remove();
  financeRender();
  DataStore.log(`Fee recorded: ${adm} - ${amount}`);
  refreshDashboard();
}

function staffShowForm() {
  const modal = create('div', { class: 'modal' });
  modal.innerHTML = `
  <div class="dialog">
    <h3>Add Worker</h3>
    <div style="display:grid;gap:8px">
      <input id="st_name" placeholder="Name" />
      <input id="st_role" placeholder="Role" />
      <input id="st_salary" placeholder="Salary" type="number" />
      <div style="display:flex;gap:8px;justify-content:flex-end">
        <button onclick="document.querySelector('.modal')?.remove()">Cancel</button>
        <button onclick="staffSave()">Save</button>
      </div>
    </div>
  </div>`;
  document.getElementById('modalRoot').appendChild(modal);
}

function staffSave() {
  const name = $('st_name').value.trim();
  const role = $('st_role').value.trim();
  const salary = Number($('st_salary').value || 0);
  if (!name) return alert('Name required');
  DataStore.addStaff({ staffId: 'STAFF-' + Date.now().toString(36), name, role, salary });
  document.querySelector('.modal')?.remove();
  financeRender();
  DataStore.log(`Staff added: ${name}`);
  refreshDashboard();
}

function financeRender() {
  // fees
  const fees = DataStore.getFees();
  const tbody = $('feesTableBody');
  if (tbody) {
    tbody.innerHTML = fees.map(f => `<tr><td>${f.adm}</td><td>${f.name}</td><td>KES ${Number(f.amount||0) - Number(f.paid||0)}</td><td><button onclick="payFee('${f.id}')">Record Payment</button></td></tr>`).join('') || '<tr><td colspan="4">No fees</td></tr>';
  }
  // payroll compute & show
  const payrollRecords = DataStore.computePayroll((new Date()).getMonth() + 1, (new Date()).getFullYear());
  const payBody = $('payrollTableBody');
  if (payBody) {
    payBody.innerHTML = payrollRecords.map(r => `<tr><td>${r.staffId||''}</td><td>${r.name}</td><td>${r.role||''}</td><td>${Math.round(r.gross)}</td><td>${Math.round(r.paye + r.nhif + r.nssf)}</td><td>${Math.round(r.net)}</td><td><button onclick="payStaff('${r.staffId}')">Pay</button></td></tr>`).join('');
  }
  refreshDashboard();
}

function payFee(feeId) {
  const amt = Number(prompt('Amount paid KES:', '0'));
  if (isNaN(amt) || amt <= 0) return;
  DataStore.recordPayment(feeId, amt);
  DataStore.log(`Payment ${amt} for fee ${feeId}`);
  financeRender();
  refreshDashboard();
}

function payStaff(staffId) {
  alert('Marked as paid (simulation).');
  DataStore.log(`Staff paid ${staffId}`);
  refreshDashboard();
}

/* -----------------------
   Reports & Exports
   ----------------------- */
function generateAllReports() {
  const level = 'junior'; // Fixed to junior level
  const container = $('reportOutput');
  container.innerHTML = '';
  const exams = DataStore.getExams().filter(e => e.level === level);
  if (!exams.length) { container.innerHTML = '<div class="small">No exams for this level</div>'; return; }

  // For each exam, for each class, list student summaries
  exams.forEach(ex => {
    const title = create('div', { html: `<h3>${ex.name} — ${ex.level}</h3>` });
    container.appendChild(title);
    (ex.classes || []).forEach(cls => {
      const header = create('div', { html: `<h4>${cls}</h4>` });
      container.appendChild(header);
      const students = DataStore.getStudents().filter(s => s.class === cls && s.level === ex.level);
      if (!students.length) {
        container.appendChild(create('div', { html: '<p class="small">No students in class</p>' }));
        return;
      }
      students.forEach(st => {
        const marks = DataStore.getMarks().filter(m => m.examId === ex.id && m.studentId === st.id);
        
        // For CBC system, calculate grades using SBA and Exam scores
        const cbcMarks = marks.map(m => {
          if (m.sba !== undefined && m.exam !== undefined) {
            const finalScore = calculateFinalScore(m.sba, m.exam);
            const gradeInfo = getCBCGrade(finalScore);
            return {
              ...m,
              sba: m.sba,
              exam: m.exam,
              finalScore: finalScore,
              grade: gradeInfo.code,
              level: gradeInfo.level
            };
          } else {
            // For backward compatibility with old marks
            const gradeInfo = getCBCGrade(m.marks);
            return {
              ...m,
              finalScore: m.marks,
              grade: gradeInfo ? gradeInfo.code : 'N/A',
              level: gradeInfo ? gradeInfo.level : 'N/A'
            };
          }
        });
        
        const total = cbcMarks.reduce((a, m) => a + Number(m.finalScore || 0), 0);
        const mean = cbcMarks.length ? (total / cbcMarks.length).toFixed(2) : 'N/A';
        
        // Calculate pathway for the student
        const pathway = suggestPathway(cbcMarks);
        
        const card = create('div', { class: 'card' });
        card.innerHTML = `<strong>${st.name}</strong> — ${st.adm} <div class="small">Mean: ${mean} • Pathway: ${pathway}</div>
          <table class="nice"><thead><tr><th>Subject</th><th>SBA</th><th>Exam</th><th>Final</th><th>Grade</th><th>Level</th></tr></thead><tbody>${cbcMarks.map(m => `<tr><td>${m.subject}</td><td>${m.sba !== undefined ? m.sba : m.marks}</td><td>${m.exam !== undefined ? m.exam : m.marks}</td><td>${m.finalScore}</td><td>${m.grade}</td><td>${m.level}</td></tr>`).join('')}</tbody></table>`;
        container.appendChild(card);
      });
    });
  });

  DataStore.log(`Generated reports for level ${level}`);
}

function downloadAllPDF() {
  const content = $('reportOutput').innerHTML;
  if (typeof html2pdf !== 'undefined') {
    const opt = { margin: 0.5, filename: 'junior_reports.pdf', image: { type: 'jpeg', quality: 0.98 }, html2canvas: { scale: 2 }, jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait' } };
    html2pdf().from(content).set(opt).save();
  } else {
    const w = window.open('', '_blank'); w.document.write(`<html><head><title>Junior Reports</title></head><body>${content}</body></html>`); w.document.close(); w.print();
  }
}

function exportJSON() {
  const dump = {
    students: DataStore.getStudents(),
    teachers: DataStore.getTeachers(),
    exams: DataStore.getExams(),
    marks: DataStore.getMarks(),
    books: DataStore.getBooks(),
    loans: DataStore.getLoans(),
    fees: DataStore.getFees(),
    staff: DataStore.getStaff(),
    payroll: DataStore.getPayroll(),
    activity: DataStore.getActivity()
  };
  const blob = new Blob([JSON.stringify(dump, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = create('a', { href: url }); a.download = 'junior_data.json'; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  DataStore.log('Exported JSON for Junior level');
}

function exportCSV() {
  // export students as CSV
  const rows = [['adm', 'name', 'level', 'class', 'stream', 'dob']];
  DataStore.getStudents().forEach(s => rows.push([s.adm, s.name, s.level, s.class || '', s.stream || '', s.dob || '']));
  const csv = rows.map(r => r.map(c => `"${String(c || '').replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = create('a', { href: url }); a.download = 'junior_students.csv'; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  DataStore.log('Exported CSV (students) for Junior level');
}

/* -----------------------
   Init / Wiring
   ----------------------- */
document.addEventListener('DOMContentLoaded', () => {
  // Buttons
  const btnJSON = $('btnExportJSON'); if (btnJSON) btnJSON.onclick = exportJSON;
  const btnCSV = $('btnExportCSV'); if (btnCSV) btnCSV.onclick = exportCSV;
  const btnPrint = $('btnPrint'); if (btnPrint) btnPrint.onclick = () => window.print();
  const btnSeed = $('btnSeed'); if (btnSeed) btnSeed.onclick = () => { if (confirm('Seed sample data? This will overwrite current data.')) { DataStore.seedDefaults(); location.reload(); } };

  // Load seeded data if empty
  if (!DataStore.getStudents().length) DataStore.seedDefaults();

  // Initial renders
  refreshDashboard();
  studentRenderTable();
  teacherRenderTable();
  examRenderTable();
  bookRenderTable();
  financeRender();

  // ensure marks selectors updated when exams change
  // set event for exam select changes (populated in examRenderTable)
  // also wire report controls if exist
  const reportLevel = $('reportLevelSelect'); if (reportLevel) reportLevel.value = 'junior';

  // Mark input dynamic load when selects change
  const marksExamSelect = $('marksExamSelect'); if (marksExamSelect) marksExamSelect.onchange = populateMarksSelectors;
  const marksClassSelect = $('marksClassSelect'); if (marksClassSelect) marksClassSelect.onchange = loadMarksEntry;
  const marksSubjectSelect = $('marksSubjectSelect'); if (marksSubjectSelect) marksSubjectSelect.onchange = loadMarksEntry;

  // refresh dashboard periodically (small)
  setInterval(() => refreshDashboard(), 60000);
});

// Function to ensure junior students have the level property set
function ensureJuniorStudentsHaveLevel() {
  const students = DataStore.getStudents();
  let updatedCount = 0;
  
  students.forEach(student => {
    // If student doesn't have level property or has incorrect level
    if (!student.level || student.level !== 'junior') {
      // Update the student record with the correct level property
      DataStore.updateStudent(student.id, { ...student, level: 'junior' });
      updatedCount++;
    }
  });
  
  if (updatedCount > 0) {
    console.log(`Updated ${updatedCount} students with level property`);
  }
}

// Compatibility functions for integration with generic script.js
function loadStudentsTable() {
  studentRenderTable();
}

function loadTeachersTable() {
  teacherRenderTable();
}

function loadExamsTable() {
  examRenderTable();
}

function loadSmsHistory() {
  // Junior system doesn't have specific SMS history function
  // This might be implemented separately
}

function loadSchoolSettings() {
  // School settings are managed in settingsManager.js
  // This function might be called if settings exist
}

// Update dashboard stats for junior system
function updateDashboardStats() {
  // Ensure all junior students have the level property set
  ensureJuniorStudentsHaveLevel();
  
  // Rest of the function

  const students = DataStore.getStudents();
  const teachers = DataStore.getTeachers();
  const exams = DataStore.getExams();
  
  document.getElementById('totalStudents')?.innerText = students.length;
  document.getElementById('totalTeachers')?.innerText = teachers.length;
  document.getElementById('totalExams')?.innerText = exams.length;
  
  const completedExams = exams.filter(e => e.status === 'Completed').length;
  document.getElementById('completedExams')?.innerText = completedExams;
  
  // Populate recent exams
  const recentExamsList = document.getElementById('recentExamsList');
  if (recentExamsList) {
    if (exams.length === 0) {
      recentExamsList.innerHTML = `<p>No exams available yet.</p>`;
    } else {
      // Show most recent exams
      const recentExams = exams
        .sort((a, b) => new Date(b.createdAt || Date.now()) - new Date(a.createdAt || Date.now()))
        .slice(0, 5);
        
      recentExamsList.innerHTML = recentExams.map(exam => `
        <div class="recent-exam">
          <h4>${exam.name}</h4>
          <p>${exam.class || 'All Classes'} • ${exam.term || ''}/Term • ${exam.year || ''}</p>
          <span class="status ${exam.status?.toLowerCase() || 'pending'}">${exam.status || 'Pending'}</span>
        </div>
      `).join('');
    }
  }
}

// Report generation functions for junior system
function generateReportForm() {
  // Delegate to reportManager.js
  if (typeof generateReportForm !== 'undefined') {
    generateReportForm();
  } else {
    alert('Report Manager not loaded. Please ensure reportManager.js is included.');
  }
}

function generateMarksList() {
  if (typeof generateMarksList !== 'undefined') {
    generateMarksList();
  } else {
    alert('Report Manager not loaded. Please ensure reportManager.js is included.');
  }
}

function generateBestPerformers() {
  if (typeof generateBestPerformers !== 'undefined') {
    generateBestPerformers();
  } else {
    alert('Report Manager not loaded. Please ensure reportManager.js is included.');
  }
}

function generateAnalysisReport() {
  if (typeof generateAnalysisReport !== 'undefined') {
    generateAnalysisReport();
  } else {
    alert('Report Manager not loaded. Please ensure reportManager.js is included.');
  }
}

function openComprehensiveReport() {
  if (typeof generateComprehensiveReport !== 'undefined') {
    generateComprehensiveReport();
  } else {
    alert('Report Manager not loaded. Please ensure reportManager.js is included.');
  }
}

function printReportForm() {
  if (typeof printReportForm !== 'undefined') {
    printReportForm();
  } else {
    alert('Report Manager not loaded. Please ensure reportManager.js is included.');
  }
}

function downloadReportFormToDesktop() {
  if (typeof downloadReportFormToDesktop !== 'undefined') {
    downloadReportFormToDesktop();
  } else {
    alert('Report Manager not loaded. Please ensure reportManager.js is included.');
  }
}

function downloadReportAsExcel() {
  if (typeof downloadReportAsExcel !== 'undefined') {
    downloadReportAsExcel();
  } else {
    alert('Report Manager not loaded. Please ensure reportManager.js is included.');
  }
}

function populateReportSelects() {
  if (typeof populateReportSelects !== 'undefined') {
    populateReportSelects();
  } else {
    alert('Report Manager not loaded. Please ensure reportManager.js is included.');
  }
}