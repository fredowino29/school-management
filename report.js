/* reportManager.js
   Full-featured report manager integrated with DataStoreWrapper & settingsManager
   - dynamic exam/class/stream selects
   - student report form (printable)
   - class merit list, detailed results, subject analysis
   - charts (optional Chart.js)
   - uses localStorage.schoolSettings provided by settingsManager.js
*/

const ReportManager = (() => {
  /* ---------- Helpers ---------- */
  function q(id) { return document.getElementById(id); }
  function safeGet(obj, ...keys) {
    for (const k of keys) if (obj && typeof obj[k] !== 'undefined') return obj[k];
    return undefined;
  }
  function humanName(s) {
    if (!s) return '';
    if (s.firstName || s.lastName) return `${s.firstName||''} ${s.lastName||''}`.trim();
    return s.name || s.teacherName || s.teacher || '';
  }
  function getSchoolSettings() {
    return JSON.parse(localStorage.getItem('schoolSettings')||'{}');
  }
  function escapeHtml(s){ return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

  /* ---------- Grade / points ---------- */
  function getGrade(mark){
    if (mark === null || mark === undefined || isNaN(Number(mark))) return "X";
    const m = Number(mark);
    if (m >= 80) return "A";
    if (m >= 75) return "A-";
    if (m >= 70) return "B+";
    if (m >= 65) return "B";
    if (m >= 60) return "B-";
    if (m >= 55) return "C+";
    if (m >= 50) return "C";
    if (m >= 45) return "C-";
    if (m >= 40) return "D+";
    if (m >= 35) return "D";
    if (m >= 30) return "D-";
    return "E";
  }
  function pointsFromGrade(g){
    const map = {"A":12,"A-":11,"B+":10,"B":9,"B-":8,"C+":7,"C":6,"C-":5,"D+":4,"D":3,"D-":2,"E":1,"X":0};
    return map[g]||0;
  }

  /* ---------- Data normalization utilities ---------- */
  function loadExams() {
    const ex = DataStoreWrapper.getExams?.() || [];
    // ensure each exam has id and subjects array
    return ex.map(e => ({ id: e.id || e.examId || e.name, name: e.name || e.title || e.id, subjects: e.subjects || e.subject_list || [] , year: e.year || e.examYear || "" }));
  }
  function loadStudents() {
    const s = DataStoreWrapper.getStudents?.() || [];
    // Normalize minimal fields: id, admNo, name, class, stream, kcpeMarks, gender
    return s.map(st => ({
      id: st.id || st.admNo || st.studentId || Math.random().toString(36).slice(2,8),
      admNo: st.admNo || st.admissionNo || st.adm || st.id,
      name: (st.firstName || st.lastName) ? `${st.firstName||''} ${st.lastName||''}`.trim() : (st.name || st.fullName || ""),
      firstName: st.firstName || st.name?.split?.(' ')?.[0] || "",
      lastName: st.lastName || "",
      class: st.class || st.className || st.form || "",
      stream: st.stream || st.section || st.streamName || "",
      kcpeMarks: st.kcpeMarks || st.kcpe || st.kcpe_score || "",
      gender: st.gender || st.sex || ""
    }));
  }
  function loadMarks() {
    // DataStoreWrapper.getMarks returns array of marks objects; normalize to { exam, class, stream, subject, studentId, studentName, marks }
    const raw = DataStoreWrapper.getMarks?.() || [];
    return raw.map(m => ({
      id: m.id || m.markId || Math.random().toString(36).slice(2,8),
      exam: m.exam || m.examId || m.examName,
      class: m.class || m.className || m.classAssigned || "",
      stream: m.stream || m.streamName || "",
      subject: m.subject || m.sub || "",
      studentId: m.studentId || m.student || m.adm || m.admNo || m.student_id,
      studentName: m.studentName || m.student || m.name || "",
      marks: (m.marks !== undefined && m.marks !== null) ? Number(m.marks) : (m.mark !== undefined ? Number(m.mark) : null)
    }));
  }

  /* ---------- UI population ---------- */
  function populateExamClassStreamSelects() {
    const exams = loadExams();
    const students = loadStudents();
    const examSel = q('resultsExamSelect') || q('rmExamSelect');
    const classSel = q('resultsClassSelect') || q('rmClassSelect');
    const streamSel = q('resultsStreamSelect') || q('rmStreamSelect');

    if (examSel) {
      const prev = examSel.value;
      examSel.innerHTML = `<option value="">Select Exam</option>`;
      exams.forEach(e => examSel.appendChild(new Option(`${e.name}${e.year? ' '+e.year:''}`, e.id)));
      if (prev) examSel.value = prev;
    }

    // classes from students
    const classes = [...new Set(students.map(s => (s.class||"").trim()).filter(Boolean))].sort();
    if (classSel) {
      const prev = classSel.value;
      classSel.innerHTML = `<option value="">Select Class</option>`;
      classes.forEach(c => classSel.appendChild(new Option(c, c)));
      if (prev) classSel.value = prev;
    }

    const streams = [...new Set(students.map(s => (s.stream||"").trim()).filter(Boolean))].sort();
    if (streamSel) {
      const prev = streamSel.value;
      streamSel.innerHTML = `<option value="">Select Stream</option>`;
      streams.forEach(s => streamSel.appendChild(new Option(s, s)));
      if (prev) streamSel.value = prev;
    }
  }

  /* ---------- Publish results (uses your computeStudentResults if present) ---------- */
  function publishResultsHandler() {
    // If the user already has publishResults defined (in ResultsAnalysisModule), prefer using it.
    if (window.publishResults && typeof window.publishResults === 'function') {
      return window.publishResults();
    }
    // fallback: compute here
    publishResultsFallback();
  }

  function publishResultsFallback() {
    const selectedExam = (q('resultsExamSelect')?.value || "").trim();
    const selectedClass = (q('resultsClassSelect')?.value || "").trim();
    const selectedStream = (q('resultsStreamSelect')?.value || "").trim();

    if (!selectedExam || !selectedClass || !selectedStream) {
      showAlert("Please select exam, class, and stream before publishing results.", 'error');
      return;
    }

    const marks = loadMarks();
    const students = loadStudents();

    const filteredMarks = marks.filter(m =>
      String(m.exam) === String(selectedExam) &&
      (m.class === selectedClass || m.class === selectedClass) &&
      (m.stream === selectedStream || !selectedStream ? true : m.stream === selectedStream)
    );

    if (filteredMarks.length === 0) {
      showAlert("No marks available for selected exam and class/stream.", 'warning');
      q('resultsAnalytics') && (q('resultsAnalytics').style.display = 'none');
      return;
    }

    // compute per student
    const studentResults = computeStudentResults(filteredMarks, students);

    renderResultsTables(studentResults, selectedExam, selectedClass, selectedStream);

  }

  /* ---------- computeStudentResults compatible with your earlier function ---------- */
  function computeStudentResults(filteredMarks, students) {
    // Accepts filteredMarks array and students array, returns results array sorted by total desc
    const subjectList = [...new Set(filteredMarks.map(m => m.subject))];
    const results = [];

    students.forEach(student => {
      // find that student's marks within filteredMarks
      const sMarks = filteredMarks.filter(m => String(m.studentId) === String(student.id) || String(m.studentId) === String(student.admNo) || String(m.studentId) === String(student.adm) );
      if (!sMarks || sMarks.length === 0) return;

      let total = 0, count = 0;
      sMarks.forEach(sm => {
        if (sm.marks !== null && sm.marks !== undefined && !isNaN(Number(sm.marks))) {
          total += Number(sm.marks);
          count++;
        }
      });
      if (count === 0) return;
      const mean = (total / count).toFixed(2);
      const grade = getGrade(mean);

      results.push({
        id: student.id,
        admNo: student.admNo || student.id,
        name: student.name || `${student.firstName||''} ${student.lastName||''}`.trim(),
        gender: student.gender || '',
        class: student.class || '',
        stream: student.stream || '',
        total: Number(total.toFixed(2)),
        mean: Number(mean),
        grade,
        subjects: sMarks.map(sm => ({ subject: sm.subject, marks: sm.marks, studentId: sm.studentId }))
      });
    });

    results.sort((a,b)=> b.total - a.total);
    return results;
  }

  /* ---------- Rendering results (merit, subject analysis, detailed) ---------- */
  function renderResultsTables(results, exam, className, stream) {
    const container = q('resultsAnalytics');
    if (container) container.style.display = 'block';
    updateResultsStats(results);
    renderMeritList(results, exam, className, stream);
    renderSubjectAnalysis(results, exam, className, stream);
    renderDetailedResultsTable(results, exam, className, stream);
    // charts: try to initialize gender chart etc if functions exist (ResultsAnalysisModule defined earlier)
    if (window.initializeGenderPerformanceChart) try { window.initializeGenderPerformanceChart(results); } catch(e){ console.warn(e); }
    if (window.initializeGradeDistributionChart) try { window.initializeGradeDistributionChart(results); } catch(e){ console.warn(e); }
    if (window.initializeSubjectAverageScoresChart) try { window.initializeSubjectAverageScoresChart(results); } catch(e){ console.warn(e); }
  }

  function updateResultsStats(results) {
    if (!results || results.length===0) {
      if (q('classMean')) q('classMean').textContent = '0';
      if (q('passRate')) q('passRate').textContent = '0%';
      if (q('topScore')) q('topScore').textContent = '0';
      if (q('totalStudentsResults')) q('totalStudentsResults').textContent = '0';
      return;
    }
    const classMean = (results.reduce((s,r)=>s + Number(r.mean),0) / results.length).toFixed(2);
    if (q('classMean')) q('classMean').textContent = classMean;
    const passed = results.filter(r => ['A','A-','B+','B','B-','C+','C'].includes(r.grade)).length;
    const passRate = ((passed / results.length) * 100).toFixed(1) + '%';
    if (q('passRate')) q('passRate').textContent = passRate;
    const topScore = Math.max(...results.map(r=>r.total));
    if (q('topScore')) q('topScore').textContent = topScore;
    if (q('totalStudentsResults')) q('totalStudentsResults').textContent = results.length;
  }

  function renderMeritList(results, exam, className, stream) {
    const container = q('detailedResultsBody') || q('resultsAnalytics');
    if (!container) return;
    let html = `<h3>Merit List - ${escapeHtml(exam)} (${escapeHtml(className)} ${escapeHtml(stream)})</h3>`;
    html += `<table class="analysis-table merit-list-table"><thead><tr>
      <th>Rank</th><th>Adm No.</th><th>Student Name</th><th>Gender</th><th>Total</th><th>Mean</th><th>Grade</th>
    </tr></thead><tbody>`;
    results.forEach((r,i)=>{
      html += `<tr>
        <td>${i+1}</td>
        <td>${escapeHtml(r.admNo)}</td>
        <td>${escapeHtml(r.name)}</td>
        <td>${escapeHtml(r.gender)}</td>
        <td>${r.total}</td>
        <td>${r.mean}</td>
        <td>${r.grade}</td>
      </tr>`;
    });
    html += `</tbody></table>`;
    // put into container (replace)
    container.innerHTML = html;
  }

  function renderSubjectAnalysis(results, exam, className, stream) {
    const container = q('subjectAnalysis');
    if (!container) return;
    // aggregate
    const map = {};
    results.forEach(r=>{
      r.subjects.forEach(s=>{
        if (!map[s.subject]) map[s.subject] = [];
        map[s.subject].push({ name: r.name, marks: s.marks, gender: r.gender });
      });
    });
    const subjects = Object.keys(map);
    if (subjects.length === 0) { container.innerHTML = '<p>No subject marks available.</p>'; return; }
    let html = `<h3>Subject Analysis - ${escapeHtml(exam)} (${escapeHtml(className)} ${escapeHtml(stream)})</h3>`;
    html += `<table class="analysis-table subject-analysis-table"><thead><tr><th>Subject</th><th>Avg</th><th>Top</th><th>No. Students</th><th>Actions</th></tr></thead><tbody>`;
    subjects.forEach(sub=>{
      const arr = map[sub];
      const avg = (arr.reduce((s,a)=>s+Number(a.marks||0),0)/arr.length).toFixed(2);
      const top = Math.max(...arr.map(x=>Number(x.marks||0)));
      html += `<tr><td>${escapeHtml(sub)}</td><td>${avg}</td><td>${top}</td><td>${arr.length}</td><td>
        <button class="btn btn-sm" onclick="editSubjectResults('${escapeHtml(sub)}')">Edit</button>

      </td></tr>`;
    });
    html += `</tbody></table>`;
    container.innerHTML = html;
  }

  function renderDetailedResultsTable(results, exam, className, stream) {
    const container = q('detailedResultsBody');
    if (!container) return;
    let html = `<h3>Detailed Results - ${escapeHtml(exam)} (${escapeHtml(className)} ${escapeHtml(stream)})</h3>`;
    html += `<table class="analysis-table detailed-results-table"><thead><tr>
      <th>Rank</th><th>Name</th><th>Gender</th><th>Total</th><th>Mean</th><th>Grade</th><th>Subjects</th>
    </tr></thead><tbody>`;
    results.forEach((r,i)=>{
      html += `<tr>
        <td>${i+1}</td><td>${escapeHtml(r.name)}</td><td>${escapeHtml(r.gender)}</td><td>${r.total}</td><td>${r.mean}</td><td>${r.grade}</td>
        <td><table class="inner-subject-table"><thead><tr><th>Subject</th><th>Marks</th></tr></thead><tbody>`;
      r.subjects.forEach(s=>{
        html += `<tr><td>${escapeHtml(s.subject)}</td><td>${s.marks}</td></tr>`;
      });
      html += `</tbody></table></td></tr>`;
    });
    html += `</tbody></table>`;
    // append to existing (or replace)
    // We'll replace the detailedResultsBody content but keep merit list in its own container
    container.innerHTML += html;
  }

  /* ---------- Student Report Form ---------- */
  function generateStudentReportForm(admNoOrId, examIdOrName) {
    const students = loadStudents();
    const marks = loadMarks();
    const school = getSchoolSettings();
    const student = students.find(s => String(s.admNo) === String(admNoOrId) || String(s.id) === String(admNoOrId));
    if (!student) return alert('Student not found.');
    const examId = examIdOrName;
    const sMarks = marks.filter(m=> (String(m.studentId) === String(student.id) || String(m.studentId) === String(student.admNo) || String(m.studentId) === String(student.adm)) && (String(m.exam) === String(examId) || String(m.exam) === String(examIdOrName)));
    if (sMarks.length === 0) return alert('No marks for this student in the selected exam.');

    // compute totals
    let total = 0, points = 0;
    const rows = sMarks.map(sm => {
      const g = getGrade(sm.marks);
      const pts = pointsFromGrade(g);
      total += Number(sm.marks || 0); points += pts;
      const teacher = DataStoreWrapper.getTeacherForSubject?.(student.class || student.className, sm.subject) || '';
      return { subject: sm.subject, marks: sm.marks, grade: g, points: pts, teacher };
    });

    const mean = rows.length ? (total / rows.length).toFixed(2) : 0;
    const meanGrade = getGrade(mean);

    // compute positions (class & stream)
    const studentsAll = loadStudents().filter(s => (s.class || '') === (student.class || ''));
    const classOrder = studentsAll.map(st=>{
      const stMarks = marks.filter(mm => String(mm.studentId) === String(st.id) || String(mm.studentId) === String(st.admNo));
      const sum = stMarks.filter(mm => String(mm.exam) === String(examId)).reduce((a,b)=>a + Number(b.marks||0),0);
      return { adm: st.admNo || st.id, sum };
    }).sort((a,b)=>b.sum - a.sum);
    const classPos = classOrder.findIndex(x=>String(x.adm) === String(student.admNo || student.id)) + 1;

    // compose html
    const container = q('reportContainer');
    if (!container) return alert('Add <div id="reportContainer"></div> to your HTML (Reports area).');
    const logo = school.logo || localStorage.getItem('schoolLogo') || '';
    let html = `<div class="report-form enhanced-report-card single-page" style="font-family: Arial, sans-serif; width: 210mm; min-height: 297mm; margin: 0 auto; padding: 10mm; box-sizing: border-box; background: white; font-size: 14px; position: relative;">
      <div class="report-header">
        <div style="display:flex; gap:8px; align-items:center; justify-content: center;">
          ${logo ? `<img src="${logo}" style="height:35px; object-fit:contain">` : ''}
          <div>
            <h2 style="margin:0;color:#1E88E5;font-size:20px;">${escapeHtml(school.name || 'School Name')}</h2>
            <div style="color:#2E7D32;font-size:11px;">${escapeHtml(school.motto || '')}</div>
            <div style="margin-top:3px; font-size:10px; color:#666">${escapeHtml(String(examIdOrName))}</div>
          </div>
        </div>
      </div>

      <div style="display:flex; justify-content:space-between; margin-top:12px; gap:8px; font-size:10px;">
        <div><b>Student:</b> ${escapeHtml(student.name)} <br> <b>Adm No:</b> ${escapeHtml(student.admNo)}</div>
        <div style="text-align:right;"><b>Class:</b> ${escapeHtml(student.class)} ${escapeHtml(student.stream)} <br> <b>KCPE:</b> ${escapeHtml(student.kcpeMarks)}</div>
      </div>

      <table class="subjects-table" style="width:100%; border-collapse:collapse; margin-top:12px; font-size:13px;">
        <thead><tr style="background:#1E88E5; color:white;"><th>Subject</th><th>Marks</th><th>Grade</th><th>Comment</th><th>Teacher</th></tr></thead>
        <tbody>`;

    rows.forEach(r=>{
      html += `<tr style="background:${r.marks>=50? '#e8f5e9':'#fff3e0'}"><td>${escapeHtml(r.subject)}</td><td style="text-align:center">${r.marks}</td><td style="text-align:center">${r.grade}</td><td style="font-size:13px;">${getAutoComment(r.marks)}</td><td style="font-size:13px;">${escapeHtml(r.teacher)}</td></tr>`;
    });

    html += `</tbody></table>
      <div style="margin-top:8px; display:flex; justify-content:space-between; font-size:10px;">
        <div><b>Total:</b> ${total} &nbsp; <b>Points:</b> ${points}</div>
        <div style="text-align:right;"><b>Mean:</b> ${mean} &nbsp; <b>Mean Grade:</b> ${meanGrade}</div>
      </div>

      <div style="margin-top:8px; font-size:10px;">
        <div><b>Class Position:</b> ${classPos}/${classOrder.length}</div>
      </div>

      <!-- Static Charts for Student Performance -->
      <div class="performance-charts" style="margin: 10px 0; padding: 6px; background-color: #f0f8ff; border-radius: 4px; font-size: 13px;">
        <h3 style="margin: 5px 0; color: #1E88E5; text-align: center; border-bottom: 1px solid #1E88E5; padding-bottom: 3px; font-size: 16px;">Performance Per Subject</h3>
        <div id="subjectPerformanceChart-${student.id}" style="height: 100px; margin: 8px 0; position: relative;">
          ${generateSubjectPerformanceChart(rows)}
        </div>
        
        <h3 style="margin: 10px 0 5px 0; color: #1E88E5; text-align: center; border-bottom: 1px solid #1E88E5; padding-bottom: 3px; font-size: 16px;">Progress Record</h3>
        <div id="progressChart-${student.id}" style="height: 100px; margin: 8px 0; position: relative;">
          ${generateProgressChart(student, examId, marks)}
        </div>
      </div>

      <div style="margin-top:10px; display:flex; gap:8px; font-size:10px;">
        <div style="flex:1; border:1px dashed #ccc; padding:6px; min-height: 50px;"><b>Class Teacher Comment</b><p style="font-size:13px; margin-top: 4px;">${getClassTeacherComment(mean)}</p></div>
        <div style="flex:1; border:1px dashed #ccc; padding:6px; min-height: 50px;"><b>Principal Comment</b><p style="font-size:13px; margin-top: 4px;">${getPrincipalComment(mean)}</p></div>
      </div>

      <div style="display:flex; justify-content:space-between; margin-top:10px; font-size:13px;">
        <div><b>Opening Date:</b> ${escapeHtml((school.openDate||'').toString())}</div>
        <div><b>Closing Date:</b> ${escapeHtml((school.closeDate||'').toString())}</div>
      </div>

      <div style="text-align:center; margin-top:12px;" class="report-actions">
        <button onclick="ReportManager.printReport()" style="background:#1E88E5;color:white;padding:6px 10px;border:none;border-radius:4px; cursor:pointer; font-size:10px; margin: 0 4px;">🖨 Print Report</button>
        <button onclick="ReportManager.downloadReport()" style="background:#4CAF50;color:white;padding:6px 10px;border:none;border-radius:4px; cursor:pointer; margin: 0 4px; font-size:10px;">📥 Download Report</button>
      </div>
    </div>`;

    container.innerHTML = html;
  }

  /* ---------- utility comments ---------- */
  function getAutoComment(m){
    if (m >= 80) return "Excellent";
    if (m >= 60) return "Good";
    if (m >= 50) return "Satisfactory";
    if (m >= 40) return "Below Average";
    return "Needs Improvement";
  }
  function getClassTeacherComment(mean){ mean = Number(mean); if (mean>=75) return "Outstanding. Keep it up."; if (mean>=60) return "Good work."; if (mean>=45) return "Fair. Improve more."; return "Requires support.";}
  function getPrincipalComment(mean){ mean = Number(mean); if (mean>=75) return "Excellent. Very proud."; if (mean>=60) return "Well done. Aim higher."; if (mean>=45) return "Satisfactory."; return "More effort needed.";}

  // ====== CHART GENERATION FUNCTIONS ======
  function generateSubjectPerformanceChart(marks) {
    if (!marks || marks.length === 0) return '<div style="text-align: center; color: #666; padding: 10px; font-size: 14px;">No data available for chart</div>';
    
    // Sort marks by subject name for consistent display
    const sortedMarks = [...marks].sort((a, b) => a.subject.localeCompare(b.subject));
    
    // Find max mark for scaling
    const maxMark = Math.max(...sortedMarks.map(m => m.marks || 0), 100);
    
    // Create bars for each subject
    let chartHTML = '<div style="display: flex; align-items: flex-end; height: 80px; gap: 5px; padding: 5px; border: 1px solid #ccc; background: white;">';
    
    sortedMarks.forEach((mark, index) => {
      const height = (mark.marks / maxMark) * 70; // Scale to 70px max height
      const grade = getGrade(mark.marks);
      
      // Color based on grade
      let barColor = '#4CAF50'; // Green for A grades
      if (grade.startsWith('B')) barColor = '#2196F3'; // Blue for B grades
      else if (grade.startsWith('C')) barColor = '#FFC107'; // Yellow for C grades
      else if (grade.startsWith('D') || grade === 'E') barColor = '#F44336'; // Red for D/E grades
      
      chartHTML += `
        <div style="flex: 1; display: flex; flex-direction: column; align-items: center; height: 100%;">
          <div style="flex: 1; display: flex; flex-direction: column; justify-content: flex-end; width: 100%;">
            <div style="background: ${barColor}; height: ${height}px; border-radius: 3px 3px 0 0;"></div>
          </div>
          <div style="font-size: 11px; text-align: center; margin-top: 3px; writing-mode: vertical-rl; text-orientation: mixed; transform: rotate(180deg);">${mark.subject.substring(0, 3)}</div>
          <div style="font-size: 11px; text-align: center; margin-top: 2px;">${mark.marks}</div>
        </div>
      `;
    });
    
    chartHTML += '</div>';
    return chartHTML;
  }

  function generateProgressChart(student, currentExam, allMarks) {
    // Get all exams for this student
    const studentMarks = allMarks.filter(m => String(m.studentId) === String(student.id) || String(m.studentId) === String(student.admNo) || String(m.studentId) === String(student.adm));
    
    // Group by exam and calculate average
    const examAverages = {};
    studentMarks.forEach(mark => {
      if (!examAverages[mark.exam]) {
        examAverages[mark.exam] = { total: 0, count: 0 };
      }
      examAverages[mark.exam].total += mark.marks;
      examAverages[mark.exam].count += 1;
    });
    
    // Convert to array and sort by exam name
    const exams = Object.keys(examAverages)
      .map(exam => ({
        name: exam,
        average: examAverages[exam].total / examAverages[exam].count
      }))
      .sort((a, b) => a.name.localeCompare(b.name));
    
    if (exams.length === 0) return '<div style="text-align: center; color: #666; padding: 10px; font-size: 14px;">No progress data available</div>';
    
    // Find max average for scaling
    const maxAverage = Math.max(...exams.map(e => e.average), 100);
    
    // Create line chart
    let chartHTML = '<div style="height: 80px; padding: 5px; border: 1px solid #ccc; background: white; position: relative;">';
    
    // Create grid lines
    chartHTML += '<div style="position: absolute; top: 0; left: 0; right: 0; bottom: 20px;">';
    for (let i = 0; i <= 5; i++) {
      const top = (i * 20) + '%';
      chartHTML += `<div style="position: absolute; top: ${top}; left: 0; right: 0; height: 1px; background: #eee;"></div>`;
    }
    chartHTML += '</div>';
    
    // Create points and lines
    if (exams.length > 0) {
      chartHTML += '<div style="position: absolute; top: 0; left: 0; right: 0; bottom: 20px;">';
      
      // Points
      exams.forEach((exam, index) => {
        const x = (index / (exams.length - 1 || 1)) * 100;
        const y = 100 - (exam.average / maxAverage) * 100;
        
        chartHTML += `
          <div style="position: absolute; left: ${x}%; top: ${y}%; width: 6px; height: 6px; background: #2196F3; border-radius: 50%; transform: translate(-50%, -50%);"></div>
        `;
        
        // Lines between points
        if (index < exams.length - 1) {
          const nextExam = exams[index + 1];
          const nextX = ((index + 1) / (exams.length - 1 || 1)) * 100;
          const nextY = 100 - (nextExam.average / maxAverage) * 100;
          
          // Calculate line properties
          const length = Math.sqrt(Math.pow(nextX - x, 2) + Math.pow(nextY - y, 2));
          const angle = Math.atan2(nextY - y, nextX - x) * 180 / Math.PI;
          
          chartHTML += `
            <div style="position: absolute; left: ${x}%; top: ${y}%; width: ${length}%; height: 2px; background: #2196F3; transform: translate(-50%, -50%) rotate(${angle}deg); transform-origin: 0 0;"></div>
          `;
        }
      });
      
      chartHTML += '</div>';
      
      // X-axis labels
      chartHTML += '<div style="position: absolute; bottom: 0; left: 0; right: 0; height: 20px; display: flex; justify-content: space-between; font-size: 11px;">';
      exams.forEach((exam, index) => {
        const x = (index / (exams.length - 1 || 1)) * 100;
        chartHTML += `
          <div style="position: absolute; left: ${x}%; transform: translateX(-50%); text-align: center; width: 40px; overflow: hidden; text-overflow: ellipsis;">${exam.name.substring(0, 5)}</div>
        `;
      });
      chartHTML += '</div>';
      
      // Y-axis labels
      chartHTML += '<div style="position: absolute; top: 0; left: 0; bottom: 20px; width: 20px; display: flex; flex-direction: column; justify-content: space-between; font-size: 11px; text-align: right; padding-right: 3px;">';
      for (let i = 0; i <= 5; i++) {
        const value = Math.round((maxAverage / 5) * (5 - i));
        chartHTML += `
          <div>${value}</div>
        `;
      }
      chartHTML += '</div>';
    }
    
    chartHTML += '</div>';
    return chartHTML;
  }

  /* ---------- Printing & Download ---------- */
  function printHTML(title, html) {
    const w = window.open('', '_blank');
    w.document.write('<html><head><title>' + escapeHtml(title) + '</title>');
    // basic print styles with A4 size and hidden action buttons
    w.document.write(`<style>
      body {
        font-family: Arial, Helvetica, sans-serif;
        color: #222;
        margin: 0;
        padding: 0;
        font-size: 12px;
      }
      .report-form {
        width: 210mm; /* A4 width */
        min-height: 297mm; /* A4 height */
        margin: 0 auto;
        padding: 15mm;
        box-sizing: border-box;
      }
      .report-form.enhanced-report-card {
        width: 210mm;
        min-height: 297mm;
        margin: 0 auto;
        padding: 15mm;
        box-sizing: border-box;
        background: white;
        position: relative;
        page-break-after: always;
      }
      table {
        border-collapse: collapse;
        width: 100%;
      }
      th, td {
        border: 1px solid #333;
        padding: 6px;
        text-align: center;
      }
      th {
        background: #1E88E5;
        color: #fff;
      }
      @media print {
        @page {
          size: A4;
          margin: 0;
        }
        body {
          margin: 0;
          padding: 0;
        }
        .report-form {
          width: 210mm;
          min-height: 297mm;
          padding: 15mm;
          margin: 0;
          box-shadow: none;
        }
        .report-form.enhanced-report-card {
          width: 210mm;
          min-height: 297mm;
          padding: 15mm;
          margin: 0;
          box-shadow: none;
          page-break-after: always;
        }
      }
      /* Hide interactive elements when printing */
      .report-actions, button {
        display: none !important;
      }
    </style>`);
    w.document.write('</head><body>');
    // Remove canvas charts and action buttons for printing
    const cleanHTML = html
      .replace(/<canvas[^>]*>.*?<\/canvas>/g, '')
      .replace(/<div[^>]*class="chart-section"[^>]*>.*?<\/div>/g, '<div class="chart-section" style="text-align: center; color: #666; margin: 15px 0;"><p>Charts removed for printing</p></div>')
      .replace(/<div[^>]*class="[^"]*report-actions[^"]*"[^>]*>.*?<\/div>/g, '')
      .replace(/<button[^>]*onclick[^"]*downloadReport\([^>]*>[^<]*<\/button>/g, '');
    w.document.write(cleanHTML);
    w.document.write('</body></html>');
    w.document.close();
    setTimeout(()=> w.print(), 300);
  }

  // ======= SHOW PRINT PREVIEW FUNCTION =======
  function showPrintPreview() {
    const reportContainer = document.getElementById('reportContainer');
    
    // Check if there's content to preview
    if (!reportContainer || reportContainer.innerHTML.trim() === '') {
      alert('No report content to preview. Please generate a report first.');
      return;
    }
    
    // Create a preview modal
    const previewModal = document.createElement('div');
    previewModal.id = 'printPreviewModal';
    previewModal.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background-color: rgba(0, 0, 0, 0.8);
      z-index: 10000;
      display: flex;
      justify-content: center;
      align-items: center;
    `;
    
    const previewContent = document.createElement('div');
    previewContent.style.cssText = `
      background: white;
      width: 90%;
      max-width: 1200px;
      max-height: 90vh;
      overflow: auto;
      padding: 20px;
      border-radius: 8px;
      position: relative;
    `;
    
    const previewHeader = document.createElement('div');
    previewHeader.style.cssText = `
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
      padding-bottom: 10px;
      border-bottom: 1px solid #ccc;
    `;
    
    const previewTitle = document.createElement('h2');
    previewTitle.textContent = 'Print Preview';
    previewTitle.style.margin = '0';
    
    const previewButtons = document.createElement('div');
    
    const printButton = document.createElement('button');
    printButton.textContent = 'Print';
    printButton.style.cssText = `
      background-color: #10b981;
      color: white;
      border: none;
      padding: 10px 20px;
      margin-left: 10px;
      border-radius: 4px;
      cursor: pointer;
    `;
    
    const cancelButton = document.createElement('button');
    cancelButton.textContent = 'Cancel';
    cancelButton.style.cssText = `
      background-color: #6b7280;
      color: white;
      border: none;
      padding: 10px 20px;
      border-radius: 4px;
      cursor: pointer;
    `;
    
    const closeButton = document.createElement('button');
    closeButton.innerHTML = '&times;';
    closeButton.style.cssText = `
      position: absolute;
      top: 10px;
      right: 15px;
      background: none;
      border: none;
      font-size: 24px;
      cursor: pointer;
      color: #6b7280;
    `;
    
    previewButtons.appendChild(cancelButton);
    previewButtons.appendChild(printButton);
    
    previewHeader.appendChild(previewTitle);
    previewHeader.appendChild(previewButtons);
    
    const previewBody = document.createElement('div');
    previewBody.innerHTML = reportContainer.innerHTML;
    previewBody.style.cssText = `
      max-height: 75vh;
      overflow-y: auto;
    `;
    
    previewContent.appendChild(closeButton);
    previewContent.appendChild(previewHeader);
    previewContent.appendChild(previewBody);
    previewModal.appendChild(previewContent);
    document.body.appendChild(previewModal);
    
    // Add event listeners
    printButton.addEventListener('click', function() {
      // Remove the modal and print
      document.body.removeChild(previewModal);
      printReportDirect();
    });
    
    cancelButton.addEventListener('click', function() {
      document.body.removeChild(previewModal);
    });
    
    closeButton.addEventListener('click', function() {
      document.body.removeChild(previewModal);
    });
    
    // Close modal when clicking outside
    previewModal.addEventListener('click', function(e) {
      if (e.target === previewModal) {
        document.body.removeChild(previewModal);
      }
    });
  }

  // ======= DIRECT PRINT FUNCTION =======
  function printReportDirect() {
    const c = q('reportContainer');
    if (!c) return alert('No report to print');
    printHTML('Student Report', c.innerHTML);
  }

  // ======= DOWNLOAD REPORT FUNCTION =======
  function downloadReport() {
    const reportContainer = q('reportContainer');
    if (!reportContainer) return alert('No report to download');
    
    try {
      // Use html2pdf library if available for better PDF generation
      if (typeof html2pdf !== 'undefined') {
        // Create a temporary element with the content, removing charts and action buttons
        const element = document.createElement('div');
        const cleanHTML = reportContainer.innerHTML
          .replace(/<canvas[^>]*>.*?<\/canvas>/g, '')
          .replace(/<div[^>]*class="chart-section"[^>]*>.*?<\/div>/g, '<div class="chart-section" style="text-align: center; color: #666; margin: 15px 0;"><p>Charts removed for printing</p></div>')
          .replace(/<div[^>]*class="[^"]*report-actions[^"]*"[^>]*>.*?<\/div>/g, '')
          .replace(/<button[^>]*onclick[^"]*downloadReport\([^>]*>[^<]*<\/button>/g, '');
        
        element.innerHTML = `
          <div class="report-form enhanced-report-card" style="font-family: Arial, sans-serif; margin: 0; font-size: 12px; width: 210mm; min-height: 297mm; padding: 15mm; box-sizing: border-box; background: white; position: relative;">
            ${cleanHTML}
          </div>
        `;
        
        // Configure html2pdf options with A4 format
        const options = {
          margin: 10,
          filename: 'student_report.pdf',
          image: { type: 'jpeg', quality: 0.98 },
          html2canvas: { scale: 2 },
          jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
        };
        
        // Generate and save PDF directly
        html2pdf().set(options).from(element).save();
      } else {
        // Fallback to print method if html2pdf is not available
        alert('PDF library not loaded. Please check your internet connection and try again.');
        console.error('html2pdf library not available');
      }
    } catch (error) {
      console.error('Error downloading PDF report:', error);
      alert('Error downloading PDF report: ' + error.message);
    }
  }


  /* ---------- Exposed API ---------- */
  function init() {
    // populate exam/class/stream selects
    populateExamClassStreamSelects();

    // Hook up publish button if present
    const pubBtn = q('publishResultsBtn');
    if (pubBtn) pubBtn.addEventListener('click', publishResultsHandler);



    // Re-populate selects when data changes in localStorage (other tabs)
    window.addEventListener('storage', (e)=> {
      if (['studentsData','examsData','marksData','schoolSettings'].includes(e.key)) populateExamClassStreamSelects();
    });

    // Update school settings when saved
    window.addEventListener('schoolSettingsUpdated', (ev) => {
      // nothing to do but keep settings used when generating forms
      console.log('School settings updated for reports', ev.detail);
    });

    // initial population in case elements already present
    return { status: 'initialized' };
  }

  function printReport() {
    showPrintPreview();
  }

  // expose functions
  return {
    init,
    publishResults: publishResultsHandler,
    generateStudentReportForm,

    printReport,
    downloadReport,
    populateExamClassStreamSelects
  };
})(window.ReportManager || {});

// Auto-init when script loads
try { ReportManager.init(); } catch(e){ console.warn('ReportManager init error', e); }

// Add a function to check if libraries are loaded
function checkReportLibraries() {
  const libraries = {
    html2pdf: typeof html2pdf !== 'undefined',
    XLSX: typeof XLSX !== 'undefined'
  };
  console.log('Report libraries status:', libraries);
  return libraries;
}

// Expose the library check function globally
window.checkReportLibraries = checkReportLibraries;
