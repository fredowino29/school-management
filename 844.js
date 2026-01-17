/* ===========================================
   844.js
   All-in-one LocalStorage system (8.4.4 Level)
   =========================================== */

/* -----------------------
   DataStore (localStorage)
   ----------------------- */
const DataStore = (() => {
  const KEYS = {
    STUDENTS: '844_students',
    TEACHERS: '844_teachers',
    EXAMS: '844_exams',
    MARKS: '844_marks',
    BOOKS: '844_books',
    LOANS: '844_loans',
    FEES: '844_fees',
    STAFF: '844_staff',
    PAYROLL: '844_payroll',
    ACTIVITY: '844_activity'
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
  function addMark(m) { m.id = m.id || genId('M'); const arr = getMarks(); arr.push(m); _save(KEYS.MARKS, arr); }
  function updateMark(id, up) { const arr = getMarks(); const i = arr.findIndex(x => x.id === id); if (i > -1) arr[i] = { ...arr[i], ...up }; _save(KEYS.MARKS, arr); }
  function removeMark(id) { _save(KEYS.MARKS, getMarks().filter(x => x.id !== id)); }

  // Library
  function getBooks() { return _get(KEYS.BOOKS); }
  function addBook(b) { b.id = b.id || genId('B'); const arr = getBooks(); arr.push(b); _save(KEYS.BOOKS, arr); }
  function updateBook(id, up) { const arr = getBooks(); const i = arr.findIndex(x => x.id === id); if (i > -1) arr[i] = { ...arr[i], ...up }; _save(KEYS.BOOKS, arr); }
  function removeBook(id) { _save(KEYS.BOOKS, getBooks().filter(x => x.id !== id)); }

  function getLoans() { return _get(KEYS.LOANS); }
  function addLoan(l) { l.id = l.id || genId('L'); const arr = getLoans(); arr.push(l); _save(KEYS.LOANS, arr); }
  function returnLoan(id) { const arr = getLoans(); const i = arr.findIndex(x => x.id === id); if (i > -1) { arr[i].returned = new Date().toISOString(); _save(KEYS.LOANS, arr); } }
  
  // Fees
  function getFees() { return _get(KEYS.FEES); }
  function addFee(f) { f.id = f.id || genId('F'); const arr = getFees(); arr.push(f); _save(KEYS.FEES, arr); }
  function recordPayment(feeId, amount) { const arr = getFees(); const i = arr.findIndex(x => x.id === feeId); if (i > -1) { arr[i].paid = (Number(arr[i].paid || 0) + Number(amount)).toString(); _save(KEYS.FEES, arr); } }

  // Staff/Payroll
  function getStaff() { return _get(KEYS.STAFF); }
  function addStaff(s) { s.id = s.id || genId('ST'); const arr = getStaff(); arr.push(s); _save(KEYS.STAFF, arr); }
  function updateStaff(id, up) { const arr = getStaff(); const i = arr.findIndex(x => x.id === id); if (i > -1) arr[i] = { ...arr[i], ...up }; _save(KEYS.STAFF, arr); }
  function removeStaff(id) { _save(KEYS.STAFF, getStaff().filter(x => x.id !== id)); }
  function computePayroll() { /* stub */ }
  function getPayroll() { return _get(KEYS.PAYROLL); }

  // Activity
  function getActivity() { return _get(KEYS.ACTIVITY); }
  function log(msg) { const arr = getActivity(); arr.push({ ts: new Date().toISOString(), msg }); _save(KEYS.ACTIVITY, arr); console.log(`[844] ${msg}`); }

  // Seed/Clear
  function clearAll() {
    Object.values(KEYS).forEach(k => _save(k, []));
    log('All data cleared');
  }
  function seedDefaults() {
    // Students
    const students = [
      { id: genId('S'), adm: '844-001', name: 'John Karanja', level: '844', class: 'Form 2', stream: 'North', dob: '2008-03-15' },
      { id: genId('S'), adm: '844-002', name: 'Grace Wambui', level: '844', class: 'Form 3', stream: 'South', dob: '2007-08-22' }
    ];
    _save(KEYS.STUDENTS, students);

    // Teachers
    const teachers = [
      { id: genId('T'), tsc: 'TSC844', name: 'Mr. Omondi', phone: '0711000004', email: 'omondi@school.edu', subjects: ['Mathematics', 'Physics'], role: 'teacher', salary: 55000 }
    ];
    _save(KEYS.TEACHERS, teachers);

    // Exams
    const exams = [
      { id: genId('E'), name: 'Term 1 - 2025 (8.4.4)', term: 1, year: 2025, level: '844', classes: ['Form 1', 'Form 2'], status: 'Completed' }
    ];
    _save(KEYS.EXAMS, exams);

    // Marks - some samples
    const marks = [
      { id: genId('M'), examId: exams[0].id, studentId: students[0].id, adm: students[0].adm, level: '844', class: 'Form 2', stream: 'North', subject: 'Mathematics', marks: 75 },
      { id: genId('M'), examId: exams[0].id, studentId: students[1].id, adm: students[1].adm, level: '844', class: 'Form 3', stream: 'South', subject: 'Physics', marks: 82 }
    ];
    _save(KEYS.MARKS, marks);

    // Books
    const books = [
      { id: genId('B'), isbn: '978-5', title: 'Physics Form 2', author: 'JKL', copies: 4, available: 3 }
    ];
    _save(KEYS.BOOKS, books);

    // Fees
    const fees = [
      { id: genId('F'), adm: students[0].adm, name: students[0].name, amount: 20000, paid: 12000 },
      { id: genId('F'), adm: students[1].adm, name: students[1].name, amount: 20000, paid: 20000 }
    ];
    _save(KEYS.FEES, fees);

    // Staff
    const staff = [
      { id: genId('ST'), staffId: 'ST004', name: 'Alice Muthoni', role: 'Bursar', salary: 45000 }
    ];
    _save(KEYS.STAFF, staff);

    _save(KEYS.LOANS, []);
    _save(KEYS.PAYROLL, []);
    _save(KEYS.ACTIVITY, [{ ts: new Date().toISOString(), msg: 'Seeded sample data for 8.4.4 level' }]);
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
function updateDashboardStats() {
  const students = DataStore.getStudents();
  const teachers = DataStore.getTeachers();
  const exams = DataStore.getExams();

  $('totalStudents').textContent = students.length;
  $('totalTeachers').textContent = teachers.length;
  $('totalExams').textContent = exams.length;

  const completedExams = exams.filter(e => e.status === 'Completed').length;
  $('completedExams').textContent = completedExams;

  // Populate recent exams
  const recentExamsList = $('recentExamsList');
  if (recentExamsList) {
    if (exams.length === 0) {
      recentExamsList.innerHTML = `<p>No exams available yet.</p>`;
    } else {
      const recent = exams.slice(-3).reverse();
      recentExamsList.innerHTML = recent.map(e => `
        <div class="recent-exam">
          <h4>${e.name}</h4>
          <p>${e.term} • ${e.year} • ${e.class}</p>
        </div>
      `).join('');
    }
  }

  // Initialize dashboard performance chart
  initializeDashboardChart(exams);
}

// Initialize dashboard performance chart
function initializeDashboardChart(exams) {
  // Check if Chart.js is loaded
  if (typeof Chart === 'undefined') {
    console.error('Chart.js library not loaded');
    return;
  }
  
  // Initialize main performance chart
  initializePerformanceChart(exams);
  
  // Initialize subject performance chart
  initializeSubjectPerformanceChart(exams);
  
  // Initialize grade distribution chart
  initializeGradeDistributionChart(exams);
  
  // Initialize gender performance chart
  initializeGenderPerformanceDashboardChart(exams);
  
  // Initialize exam trend chart
  initializeExamTrendChart(exams);
}

// Initialize main performance chart
function initializePerformanceChart(exams) {
  const ctx = $('performanceChart');
  if (!ctx) {
    console.error('Dashboard chart canvas not found');
    return;
  }

  // Sample data for the chart - in a real app, this would come from actual exam data
  const recentExams = exams.slice(-4).reverse();
  const examNames = recentExams.map(e => e.name);
  const examScores = recentExams.map(e => Math.floor(Math.random() * 30) + 70); // Mock scores between 70-100

  // Check if a chart instance already exists and destroy it
  if (window.dashboardChart) {
    try {
      window.dashboardChart.destroy();
      console.log('Previous dashboard chart destroyed');
      window.dashboardChart = null; // Clear the reference
    } catch (e) {
      console.error('Error destroying previous dashboard chart:', e);
    }
  }

  // Create new chart
  try {
    window.dashboardChart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: examNames,
        datasets: [{
          label: 'Average Score',
          data: examScores,
          borderColor: '#10b981',
          backgroundColor: 'rgba(16, 185, 129, 0.1)',
          borderWidth: 3,
          pointBackgroundColor: '#10b981',
          pointRadius: 5,
          pointHoverRadius: 7,
          fill: true,
          tension: 0.3
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false
          },
          tooltip: {
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            titleFont: {
              size: 14
            },
            bodyFont: {
              size: 13
            },
            padding: 12,
            displayColors: false
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            max: 100,
            grid: {
              color: 'rgba(0, 0, 0, 0.05)'
            },
            ticks: {
              color: '#6b7280',
              font: {
                size: 12
              }
            }
          },
          x: {
            grid: {
              display: false
            },
            ticks: {
              color: '#6b7280',
              font: {
                size: 12
              }
            }
          }
        },
        interaction: {
          intersect: false,
          mode: 'index'
        }
      }
    });
  } catch (e) {
    console.error('Error creating dashboard chart:', e);
  }
}

// Initialize subject performance chart
function initializeSubjectPerformanceChart(exams) {
  const ctx = $('subjectPerformanceChart');
  if (!ctx) return;

  // Sample data for subject performance
  const subjects = ['Mathematics', 'English', 'Kiswahili', 'Chemistry', 'Physics', 'Biology'];
  const scores = [85, 78, 82, 76, 88, 80]; // Mock scores

  // Check if a chart instance already exists and destroy it
  if (window.subjectPerformanceChart) {
    try {
      window.subjectPerformanceChart.destroy();
      window.subjectPerformanceChart = null;
    } catch (e) {
      console.error('Error destroying previous subject performance chart:', e);
    }
  }

  // Create new chart
  try {
    window.subjectPerformanceChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: subjects,
        datasets: [{
          label: 'Average Score',
          data: scores,
          backgroundColor: [
            'rgba(16, 185, 129, 0.7)',
            'rgba(59, 130, 246, 0.7)',
            'rgba(139, 92, 246, 0.7)',
            'rgba(245, 158, 11, 0.7)',
            'rgba(239, 68, 68, 0.7)',
            'rgba(14, 165, 233, 0.7)'
          ],
          borderColor: [
            'rgb(16, 185, 129)',
            'rgb(59, 130, 246)',
            'rgb(139, 92, 246)',
            'rgb(245, 158, 11)',
            'rgb(239, 68, 68)',
            'rgb(14, 165, 233)'
          ],
          borderWidth: 1
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            max: 100,
            grid: {
              color: 'rgba(0, 0, 0, 0.05)'
            }
          }
        }
      }
    });
  } catch (e) {
    console.error('Error creating subject performance chart:', e);
  }
}

// Initialize grade distribution chart
function initializeGradeDistributionChart(exams) {
  const ctx = $('gradeDistributionChart');
  if (!ctx) return;

  // Sample data for grade distribution
  const grades = ['A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D+', 'D', 'D-', 'E'];
  const counts = [5, 8, 12, 15, 10, 8, 6, 4, 3, 2, 1, 1]; // Mock data

  // Check if a chart instance already exists and destroy it
  if (window.gradeDistributionChart) {
    try {
      window.gradeDistributionChart.destroy();
      window.gradeDistributionChart = null;
    } catch (e) {
      console.error('Error destroying previous grade distribution chart:', e);
    }
  }

  // Create new chart
  try {
    window.gradeDistributionChart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: grades,
        datasets: [{
          data: counts,
          backgroundColor: [
            '#10b981', '#34d399', '#6ee7b7', '#a7f3d0', // Greens for A grades
            '#60a5fa', '#93c5fd', '#bfdbfe', // Blues for B grades
            '#fbbf24', '#fcd34d', '#fde68a', // Yellows for C grades
            '#f87171', '#fca5a5', '#fecaca', // Reds for D grades
            '#9ca3af' // Gray for E grade
          ],
          borderWidth: 1
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'right'
          }
        }
      }
    });
  } catch (e) {
    console.error('Error creating grade distribution chart:', e);
  }
}

// Initialize gender performance chart
function initializeGenderPerformanceDashboardChart(exams) {
  const ctx = $('genderPerformanceChart');
  if (!ctx) return;

  // Sample data for gender performance
  const categories = ['Male', 'Female'];
  const scores = [78, 82]; // Mock scores

  // Check if a chart instance already exists and destroy it
  if (window.genderPerformanceChart) {
    try {
      window.genderPerformanceChart.destroy();
      window.genderPerformanceChart = null;
    } catch (e) {
      console.error('Error destroying previous gender performance chart:', e);
    }
  }

  // Create new chart
  try {
    window.genderPerformanceChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: categories,
        datasets: [{
          label: 'Average Score',
          data: scores,
          backgroundColor: [
            'rgba(59, 130, 246, 0.7)',
            'rgba(236, 72, 153, 0.7)'
          ],
          borderColor: [
            'rgb(59, 130, 246)',
            'rgb(236, 72, 153)'
          ],
          borderWidth: 1
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            max: 100,
            grid: {
              color: 'rgba(0, 0, 0, 0.05)'
            }
          }
        }
      }
    });
  } catch (e) {
    console.error('Error creating gender performance chart:', e);
  }
}

// Initialize exam trend chart
function initializeExamTrendChart(exams) {
  const ctx = $('examTrendChart');
  if (!ctx) return;

  // Sample data for exam trends
  const examTerms = ['Term 1', 'Term 2', 'Term 3'];
  const maleScores = [75, 78, 80]; // Mock scores for male students
  const femaleScores = [80, 82, 85]; // Mock scores for female students

  // Check if a chart instance already exists and destroy it
  if (window.examTrendChart) {
    try {
      window.examTrendChart.destroy();
      window.examTrendChart = null;
    } catch (e) {
      console.error('Error destroying previous exam trend chart:', e);
    }
  }

  // Create new chart
  try {
    window.examTrendChart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: examTerms,
        datasets: [
          {
            label: 'Male Students',
            data: maleScores,
            borderColor: 'rgb(59, 130, 246)',
            backgroundColor: 'rgba(59, 130, 246, 0.1)',
            borderWidth: 3,
            pointBackgroundColor: 'rgb(59, 130, 246)',
            pointRadius: 5,
            fill: true,
            tension: 0.3
          },
          {
            label: 'Female Students',
            data: femaleScores,
            borderColor: 'rgb(236, 72, 153)',
            backgroundColor: 'rgba(236, 72, 153, 0.1)',
            borderWidth: 3,
            pointBackgroundColor: 'rgb(236, 72, 153)',
            pointRadius: 5,
            fill: true,
            tension: 0.3
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'top'
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            max: 100,
            grid: {
              color: 'rgba(0, 0, 0, 0.05)'
            }
          }
        },
        interaction: {
          intersect: false,
          mode: 'index'
        }
      }
    });
  } catch (e) {
    console.error('Error creating exam trend chart:', e);
  }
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
        <select id="m_level"><option value="844" selected>8.4.4</option></select>
        <input id="m_class" placeholder="Class (e.g. Form 2)" />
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
      $('m_level').value = s.level || '844';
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
  const level = '844'; // Fixed to 844 level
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
  updateDashboardStats();
}

function studentRenderTable() {
  const system = '844'; // Fixed to 844 level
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
        <button onclick="if(confirm('Remove student?')){ DataStore.removeStudent('${s.id}'); DataStore.log('Student removed: ${s.name}'); studentRenderTable(); updateDashboardStats(); }">Delete</button>
      </td>
    </tr>
  `).join('');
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
        <input id="m_tsc" placeholder="TSC Number" />
        <input id="m_name" placeholder="Full name" />
        <input id="m_phone" placeholder="Phone" />
        <input id="m_email" placeholder="Email" type="email" />
        <input id="m_subjects" placeholder="Subjects (comma separated)" />
        <input id="m_salary" placeholder="Salary" type="number" />
        <div style="display:flex;gap:8px;justify-content:flex-end">
          <button onclick="document.querySelector('.modal')?.remove()">Cancel</button>
          <button id="m_saveBtn">${editId ? 'Update' : 'Save'}</button>
        </div>
      </div>
    </div>
  `;
  document.getElementById('modalRoot').appendChild(modal);

  if (editId) {
    const t = DataStore.getTeachers().find(x => x.id === editId);
    if (t) {
      $('m_tsc').value = t.tsc || '';
      $('m_name').value = t.name || '';
      $('m_phone').value = t.phone || '';
      $('m_email').value = t.email || '';
      $('m_subjects').value = (t.subjects || []).join(', ');
      $('m_salary').value = t.salary || '';
    }
    $('m_saveBtn').onclick = () => teacherSave(editId);
  } else {
    $('m_saveBtn').onclick = teacherSave;
  }
}

function teacherSave(editId) {
  const tsc = $('m_tsc').value.trim();
  const name = $('m_name').value.trim();
  const phone = $('m_phone').value.trim();
  const email = $('m_email').value.trim();
  const subjects = ($('m_subjects').value || '').split(',').map(s => s.trim()).filter(s => s);
  const salary = $('m_salary').value.trim();

  if (!tsc || !name) { alert('TSC number and name are required'); return; }

  if (editId) {
    DataStore.updateTeacher(editId, { tsc, name, phone, email, subjects, salary });
    DataStore.log(`Teacher updated: ${name}`);
  } else {
    DataStore.addTeacher({ tsc, name, phone, email, subjects, salary });
    DataStore.log(`Teacher added: ${name}`);
  }

  document.querySelector('.modal')?.remove();
  teacherRenderTable();
  updateDashboardStats();
}

function teacherRenderTable() {
  const list = DataStore.getTeachers();
  const tbody = $('teachersTableBody');
  if (!tbody) return;
  if (!list.length) { tbody.innerHTML = '<tr><td colspan="7" class="small">No teachers</td></tr>'; return; }
  tbody.innerHTML = list.map(t => `
    <tr>
      <td>${t.tsc}</td>
      <td>${t.name}</td>
      <td>${t.phone}</td>
      <td>${t.email}</td>
      <td>${(t.subjects || []).join(', ')}</td>
      <td>${t.salary || ''}</td>
      <td>
        <button onclick="teacherShowForm('${t.id}')">Edit</button>
        <button onclick="if(confirm('Delete teacher?')){ DataStore.removeTeacher('${t.id}'); DataStore.log('Teacher removed: ${t.name}'); teacherRenderTable(); updateDashboardStats(); }">Delete</button>
      </td>
    </tr>
  `).join('');
}

/* -----------------------
   Exams
   ----------------------- */
function examShowForm(editId) {
  const modal = create('div', { class: 'modal' });
  modal.innerHTML = `
    <div class="dialog">
      <h3>${editId ? 'Edit Exam' : 'Create Exam'}</h3>
      <div style="display:grid;gap:8px">
        <input id="m_name" placeholder="Exam Name" />
        <select id="m_term"><option value="1">Term 1</option><option value="2">Term 2</option><option value="3">Term 3</option></select>
        <input id="m_year" placeholder="Year" type="number" min="2020" max="2030" />
        <select id="m_level"><option value="844" selected>8.4.4</option></select>
        <input id="m_classes" placeholder="Classes (comma separated)" />
        <div style="display:flex;gap:8px;justify-content:flex-end">
          <button onclick="document.querySelector('.modal')?.remove()">Cancel</button>
          <button id="m_saveBtn">${editId ? 'Update' : 'Create'}</button>
        </div>
      </div>
    </div>
  `;
  document.getElementById('modalRoot').appendChild(modal);

  if (editId) {
    const ex = DataStore.getExams().find(x => x.id === editId);
    if (ex) {
      $('m_name').value = ex.name || '';
      $('m_term').value = ex.term || '1';
      $('m_year').value = ex.year || new Date().getFullYear();
      $('m_level').value = ex.level || '844';
      $('m_classes').value = (ex.classes || []).join(', ');
    }
    $('m_saveBtn').onclick = () => examSave(editId);
  } else {
    $('m_saveBtn').onclick = examSave;
  }
}

function examSave(editId) {
  const name = $('m_name').value.trim();
  const term = $('m_term').value;
  const year = $('m_year').value;
  const level = '844'; // Fixed to 844 level
  const classes = ($('m_classes').value || '').split(',').map(c => c.trim()).filter(c => c);

  if (!name || !year) { alert('Name and year are required'); return; }

  if (editId) {
    DataStore.updateExam(editId, { name, term, year, level, classes });
    DataStore.log(`Exam updated: ${name}`);
  } else {
    DataStore.addExam({ name, term, year, level, classes, status: 'Pending' });
    DataStore.log(`Exam created: ${name}`);
  }

  document.querySelector('.modal')?.remove();
  examRenderTable();
  updateDashboardStats();
}

function examRenderTable() {
  const exams = DataStore.getExams().filter(e => e.level === '844'); // Only 844 level exams
  const tbody = $('examsTableBody');
  if (!tbody) return;
  if (!exams.length) { tbody.innerHTML = '<tr><td colspan="6" class="small">No exams</td></tr>'; return; }
  tbody.innerHTML = exams.map(e => `
    <tr>
      <td>${e.name}</td>
      <td>${e.term}</td>
      <td>${e.year}</td>
      <td>${(e.classes || []).join(', ')}</td>
      <td><span class="exam-status ${e.status?.toLowerCase() || 'pending'}">${e.status || 'Pending'}</span></td>
      <td>
        <button class="btn btn-sm btn-secondary" onclick="viewExamDetails('${e.id}')">View</button>
        <button class="btn btn-sm btn-primary" onclick="editExam('${e.id}')">Edit</button>
        <button class="btn btn-sm btn-danger" onclick="if(confirm('Delete exam?')){ DataStore.removeExam('${e.id}'); examRenderTable(); updateDashboardStats(); }">Delete</button>
      </td>
    </tr>
  `).join('');
  
  // Also update the all exams display
  if (typeof showAllExams === 'function') {
    showAllExams();
  }
}

// Add a loadExamsTable function for compatibility
function loadExamsTable() {
  examRenderTable();
}

// Function to view exam details (make it globally accessible)
function viewExamDetails(examId) {
  // This function is defined in exam.js, but we need to make sure it's accessible
  if (typeof window.viewExamDetails === 'function') {
    window.viewExamDetails(examId);
  } else {
    // Fallback implementation
    const exam = DataStore.getExams().find(e => e.id === examId);
    if (!exam) {
      showAlert('Exam not found.', 'error');
      return;
    }
    
    // Simple alert with exam details
    const classes = (exam.classes || []).join(', ') || 'All Classes';
    const subjectsCount = (exam.subjects || []).length;
    alert(`Exam Details:

Name: ${exam.name}
Term: ${exam.term}
Year: ${exam.year}
Classes: ${classes}
Subjects: ${subjectsCount}
Status: ${exam.status || 'Pending'}`);
  }
}

// Function to edit an exam
function editExam(examId) {
  const exam = DataStore.getExams().find(e => e.id === examId);
  if (!exam) {
    showAlert('Exam not found', 'error');
    return;
  }
  
  // Show the exam form modal
  showExamForm();
  
  // Populate the form with existing data
  document.getElementById('examModalTitle').textContent = 'Edit Exam';
  document.getElementById('examName').value = exam.name || '';
  document.getElementById('examType').value = exam.type || 'integrated';
  document.getElementById('examTerm').value = exam.term || '';
  document.getElementById('examYear').value = exam.year || new Date().getFullYear();
  // For 844 system, use classes array
  document.getElementById('examClass').value = (exam.classes && exam.classes.length > 0) ? exam.classes[0] : '';
  
  // Handle exam type change
  handleExamTypeChange();
  
  // Set integrated exam settings if applicable
  if (exam.type === 'integrated' && exam.totalMarks) {
    document.getElementById('integratedTotalMarks').value = exam.totalMarks;
  }
  
  // Update the form submit handler to update instead of create
  const examForm = document.getElementById('examForm');
  examForm.onsubmit = function(event) {
    event.preventDefault();
    
    // Get updated form values
    const updatedExam = {
      name: document.getElementById('examName').value,
      type: document.getElementById('examType').value,
      term: document.getElementById('examTerm').value,
      year: document.getElementById('examYear').value,
      // For 844 system, use classes array
      classes: [document.getElementById('examClass').value],
      status: exam.status || 'Pending'
    };
    
    // Add integrated exam settings if applicable
    if (updatedExam.type === 'integrated') {
      updatedExam.totalMarks = document.getElementById('integratedTotalMarks').value;
    }
    
    try {
      // Update exam using DataStoreWrapper
      DataStoreWrapper.updateExam(examId, updatedExam);
      console.log('Exam updated:', updatedExam);
      
      // Close modal and show success message
      closeModal('examModal');
      showAlert('Exam updated successfully!', 'success');
      
      // Refresh exams table
      loadExamsTable();
      
      // Refresh exam selects in other sections
      loadExamsIntoSelects();
      if (typeof ResultsManager !== 'undefined' && typeof ResultsManager.populateExamSelect === 'function') {
        ResultsManager.populateExamSelect();
      }
      
      // Also update the all exams display
      if (typeof showAllExams === 'function') {
        setTimeout(showAllExams, 500);
      }
    } catch (error) {
      console.error('Error updating exam:', error);
      showAlert('Error updating exam: ' + error.message, 'error');
    }
  };
}

function exportData(format) {
  if (format === 'json') {
    const data = {
      students: DataStore.getStudents(),
      teachers: DataStore.getTeachers(),
      exams: DataStore.getExams(),
      marks: DataStore.getMarks(),
      books: DataStore.getBooks(),
      loans: DataStore.getLoans(),
      fees: DataStore.getFees(),
      staff: DataStore.getStaff(),
      payroll: DataStore.getPayroll()
    };
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '844-data-export.json';
    a.click();
    URL.revokeObjectURL(url);
    DataStore.log('Exported JSON for 844 level');
  } else if (format === 'csv') {
    // Simple CSV export of students
    const students = DataStore.getStudents();
    const headers = ['Adm No', 'Name', 'Level', 'Class', 'Stream', 'KCPE/KCSE Marks', 'Gender', 'DOB'];
    const rows = students.map(s => [
      s.adm, s.name, s.level, s.class, s.stream, s.kcpe || s.kcse || '', s.gender, s.dob
    ]);
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '844-students-export.csv';
    a.click();
    URL.revokeObjectURL(url);
    DataStore.log('Exported CSV (students) for 844 level');
  }
}

function printReport() {
  const content = document.getElementById('reportsContent').innerHTML;
  const w = window.open('', '_blank'); w.document.write(`<html><head><title>8.4.4 Reports</title></head><body>${content}</body></html>`); w.document.close(); w.print();
}