/* ===========================================
   senior.js
   All-in-one LocalStorage system (Senior Level)
   =========================================== */

/* -----------------------
   DataStore (localStorage)
   ----------------------- */
const DataStore = (() => {
  const KEYS = {
    STUDENTS: 'senior_students',
    TEACHERS: 'senior_teachers',
    EXAMS: 'senior_exams',
    MARKS: 'senior_marks',
    BOOKS: 'senior_books',
    LOANS: 'senior_loans',
    FEES: 'senior_fees',
    STAFF: 'senior_staff',
    PAYROLL: 'senior_payroll',
    ACTIVITY: 'senior_activity'
  };

  const _get = (k) => {
    try { return JSON.parse(localStorage.getItem(k) || '[]'); }
    catch { return []; }
  };
  const _save = (k, v) => localStorage.setItem(k, JSON.stringify(v || []));

  const genId = (prefix = 'ID') => `${prefix}-${Date.now().toString(36)}-${Math.floor(Math.random()*9000)}`;

  // Students
  function getStudents() { return _get(KEYS.STUDENTS); }
  function addStudent(s) { s.id = s.id || genId('S'); const arr = getStudents(); arr.push(s); _save(KEYS.STUDENTS, arr); log(`Student added: ${s.name}`); return s.id; }
  function updateStudent(id, up) { const arr = getStudents(); const i = arr.findIndex(x => x.id === id); if (i > -1) { arr[i] = { ...arr[i], ...up }; _save(KEYS.STUDENTS, arr); log(`Student updated: ${arr[i].name}`); } }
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
      { id: genId('S'), adm: 'S-001', name: 'Kevin Njoroge', level: 'senior', class: 'Form 3', stream: 'West', dob: '2006-09-01' },
      { id: genId('S'), adm: 'S-002', name: 'Mary Waithera', level: 'senior', class: 'Form 4', stream: 'East', dob: '2005-12-10' }
    ];
    _save(KEYS.STUDENTS, students);

    // Teachers
    const teachers = [
      { id: genId('T'), tsc: 'TSC003', name: 'Mrs. Njeri', phone: '0711000003', email: 'njeri@school.edu', subjects: ['Biology', 'Chemistry'], role: 'senior', salary: 60000 }
    ];
    _save(KEYS.TEACHERS, teachers);

    // Exams
    const exams = [
      { id: genId('E'), name: 'Term 1 - 2025 (S)', term: 1, year: 2025, level: 'senior', classes: ['Form 3', 'Form 4'], status: 'Completed' }
    ];
    _save(KEYS.EXAMS, exams);

    // Marks - some samples
    const marks = [
      { id: genId('M'), examId: exams[0].id, studentId: students[0].id, adm: students[0].adm, level: 'senior', class: 'Form 3', stream: 'West', subject: 'Biology', marks: 85 },
      { id: genId('M'), examId: exams[0].id, studentId: students[1].id, adm: students[1].adm, level: 'senior', class: 'Form 4', stream: 'East', subject: 'Chemistry', marks: 78 }
    ];
    _save(KEYS.MARKS, marks);

    // Books
    const books = [
      { id: genId('B'), isbn: '978-4', title: 'Advanced Chemistry', author: 'GHI', copies: 3, available: 2 }
    ];
    _save(KEYS.BOOKS, books);

    // Fees
    const fees = [
      { id: genId('F'), adm: students[0].adm, name: students[0].name, amount: 22000, paid: 15000 },
      { id: genId('F'), adm: students[1].adm, name: students[1].name, amount: 22000, paid: 22000 }
    ];
    _save(KEYS.FEES, fees);

    // Staff
    const staff = [
      { id: genId('ST'), staffId: 'ST003', name: 'Robert Kimathi', role: 'Librarian', salary: 40000 }
    ];
    _save(KEYS.STAFF, staff);

    _save(KEYS.LOANS, []);
    _save(KEYS.PAYROLL, []);
    _save(KEYS.ACTIVITY, [{ ts: new Date().toISOString(), msg: 'Seeded sample data for Senior level' }]);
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
        <select id="m_level"><option value="senior" selected>Senior</option></select>
        <input id="m_class" placeholder="Class (e.g. Form 3)" />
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
      $('m_level').value = s.level || 'senior';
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
  const level = 'senior'; // Fixed to senior level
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
  const system = 'senior'; // Fixed to senior level
  const q = $('studentSearch') ? $('studentSearch').value.trim().toLowerCase() : '';
  let list = DataStore.getStudents().filter(s => s.level === system);
  if (q) list = list.filter(s => (s.name || '').toLowerCase().includes(q) || (s.adm || '').toLowerCase().includes(q));
  const tbody = $('studentsTableBody');
  if (!tbody) return;
  if (!list.length) { tbody.innerHTML = '<tr><td colspan="7" class="small">No students</td></tr>'; return; }
  tbody.innerHTML = list.map(s => `
    <tr>
      <td>${s.adm}</td>
      <td>${s.name}</td>
      <td>${s.level}</td>
      <td>${s.class || ''}</td>
      <td>${s.stream || ''}</td>
      <td>${s.kcpe || s.kcse || ''}</td>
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
      <select id="e_level"><option value="senior" selected>Senior</option></select>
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
  const level = 'senior'; // Fixed to senior level
  const classes = ($('e_classes').value || '').split(',').map(s => s.trim()).filter(Boolean);
  if (!name) { alert('Exam name required'); return; }
  DataStore.addExam({ name, term, year, level, classes, status: 'Pending' });
  document.querySelector('.modal')?.remove();
  examRenderTable();
  refreshDashboard();
}

function examRenderTable() {
  const ex = DataStore.getExams().filter(e => e.level === 'senior'); // Only senior level exams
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
  const subs = [...new Set(DataStore.getTeachers().flatMap(t => t.subjects || []))];
  $('marksSubjectSelect').innerHTML = `<option value="">Select Subject</option>` + subs.map(s => `<option>${s}</option>`).join('');
  $('marksExamSelect').value = examId;
}

function loadMarksEntry() {
  const examId = $('marksExamSelect').value;
  const cls = $('marksClassSelect').value;
  const subj = $('marksSubjectSelect').value;
  const area = $('marksEntryArea');
  area.innerHTML = '';
  if (!examId || !cls || !subj) { area.innerHTML = '<div class="small">Select exam, class, subject</div>'; return; }
  const students = DataStore.getStudents().filter(s => s.class === cls && s.level === 'senior'); // Only senior level students
  if (!students.length) { area.innerHTML = '<div class="small">No students in that class</div>'; return; }
  let html = `<table class="nice"><thead><tr><th>Adm</th><th>Name</th><th>Marks</th></tr></thead><tbody>`;
  students.forEach(st => {
    const existing = DataStore.getMarks().find(m => m.examId === examId && m.studentId === st.id && m.subject === subj);
    html += `<tr><td>${st.adm}</td><td>${st.name}</td><td><input type="number" data-student="${st.id}" class="markInput" value="${existing ? existing.marks : ''}" min="0" max="100"/></td></tr>`;
  });
  html += `</tbody></table><div style="text-align:right;margin-top:8px"><button onclick="saveMarks('${examId}','${cls}','${subj}')">Save Marks</button></div>`;
  area.innerHTML = html;
}

function saveMarks(examId, cls, subj) {
  const inputs = Array.from(document.querySelectorAll('.markInput'));
  let saved = 0;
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
  const level = 'senior'; // Fixed to senior level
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
        const total = marks.reduce((a, m) => a + Number(m.marks || 0), 0);
        const mean = marks.length ? (total / marks.length).toFixed(2) : 'N/A';
        const card = create('div', { class: 'card' });
        card.innerHTML = `<strong>${st.name}</strong> — ${st.adm} <div class="small">Total: ${total} • Mean: ${mean}</div>
          <table class="nice"><thead><tr><th>Subject</th><th>Marks</th></tr></thead><tbody>${marks.map(m => `<tr><td>${m.subject}</td><td>${m.marks}</td></tr>`).join('')}</tbody></table>`;
        container.appendChild(card);
      });
    });
  });

  DataStore.log(`Generated reports for level ${level}`);
}

function downloadAllPDF() {
  const content = $('reportOutput').innerHTML;
  if (typeof html2pdf !== 'undefined') {
    const opt = { margin: 0.5, filename: 'senior_reports.pdf', image: { type: 'jpeg', quality: 0.98 }, html2canvas: { scale: 2 }, jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait' } };
    html2pdf().from(content).set(opt).save();
  } else {
    const w = window.open('', '_blank'); w.document.write(`<html><head><title>Senior Reports</title></head><body>${content}</body></html>`); w.document.close(); w.print();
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
  const a = create('a', { href: url }); a.download = 'senior_data.json'; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  DataStore.log('Exported JSON for Senior level');
}

function exportCSV() {
  // export students as CSV
  const rows = [['adm', 'name', 'level', 'class', 'stream', 'dob']];
  DataStore.getStudents().forEach(s => rows.push([s.adm, s.name, s.level, s.class || '', s.stream || '', s.dob || '']));
  const csv = rows.map(r => r.map(c => `"${String(c || '').replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = create('a', { href: url }); a.download = 'senior_students.csv'; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  DataStore.log('Exported CSV (students) for Senior level');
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
  const reportLevel = $('reportLevelSelect'); if (reportLevel) reportLevel.value = 'senior';

  // Mark input dynamic load when selects change
  const marksExamSelect = $('marksExamSelect'); if (marksExamSelect) marksExamSelect.onchange = populateMarksSelectors;
  const marksClassSelect = $('marksClassSelect'); if (marksClassSelect) marksClassSelect.onchange = loadMarksEntry;
  const marksSubjectSelect = $('marksSubjectSelect'); if (marksSubjectSelect) marksSubjectSelect.onchange = loadMarksEntry;

  // refresh dashboard periodically (small)
  setInterval(() => refreshDashboard(), 60000);
});