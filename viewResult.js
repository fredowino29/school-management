/* =======================================================
   VIEW RESULTS MODULE
   Dynamically display subjects with/without marks
   Allow editing, deleting, and auto-publishing
========================================================== */

function renderViewResults(selectedExamId, selectedClassId, selectedStreamId) {
  const container = document.getElementById("resultsContainer");
  if (!container) {
    console.error("Results container not found");
    return;
  }
  
  // If no exam is selected, show a message
  if (!selectedExamId) {
    container.innerHTML = `
      <div class="table-card">
        <h3>Results Dashboard</h3>
        <p>Please select an exam, class, and stream from the filters above, then click "View Results Dashboard" button.</p>
      </div>
    `;
    return;
  }
  
  // Show the results directly
  showResultsTables(selectedExamId, selectedClassId, selectedStreamId);
}

function showResultsTables(examId, classId, streamId) {
  const resultsDiv = document.getElementById("resultsContainer");
  const marksData = DataStoreWrapper.getAll('MARKS') || [];
  const subjects = DataStoreWrapper.getAll('SUBJECT_TEACHERS') || [];
  const students = DataStoreWrapper.getAll('STUDENTS') || [];
  const exams = DataStoreWrapper.getAll('EXAMS') || [];

  console.log('Debug - Exam ID:', examId);
  console.log('Debug - Class ID:', classId);
  console.log('Debug - Stream ID:', streamId);
  console.log('Debug - Marks Data:', marksData);
  console.log('Debug - Subjects:', subjects);
  console.log('Debug - Students:', students);
  console.log('Debug - Exams:', exams);

  // Filter students by class and stream if provided
  let filteredStudents = students;
  if (classId) {
    filteredStudents = filteredStudents.filter(student => student.class === classId);
  }
  if (streamId) {
    filteredStudents = filteredStudents.filter(student => student.stream === streamId);
  }

  console.log('Debug - Filtered Students:', filteredStudents);

  // Get the selected exam to determine which subjects should be included
  const selectedExam = exams.find(exam => exam.id === examId);
  console.log('Debug - Selected Exam:', selectedExam);

  // Get all subjects that should be included for this exam
  let examSubjects = [];
  if (selectedExam && selectedExam.subjects) {
    // If exam has specific subjects defined, use those
    examSubjects = selectedExam.subjects.map(subjectName => {
      const subjectTeacher = subjects.find(st => st.subjectName === subjectName && st.className === classId);
      return {
        id: subjectTeacher ? subjectTeacher.id : subjectName,
        subjectName: subjectName,
        teacherName: subjectTeacher ? subjectTeacher.teacherName : 'Not Assigned'
      };
    });
  } else if (subjects.length > 0) {
    // Otherwise, use all subjects assigned to this class
    examSubjects = subjects.filter(sub => sub.className === classId);
  } else {
    // Fallback to default subjects
    examSubjects = [
      {id: 'math', subjectName: 'Mathematics', teacherName: 'Not Assigned'},
      {id: 'eng', subjectName: 'English', teacherName: 'Not Assigned'},
      {id: 'kisw', subjectName: 'Kiswahili', teacherName: 'Not Assigned'},
      {id: 'chem', subjectName: 'Chemistry', teacherName: 'Not Assigned'},
      {id: 'phy', subjectName: 'Physics', teacherName: 'Not Assigned'},
      {id: 'bio', subjectName: 'Biology', teacherName: 'Not Assigned'},
      {id: 'hist', subjectName: 'History', teacherName: 'Not Assigned'},
      {id: 'geo', subjectName: 'Geography', teacherName: 'Not Assigned'},
      {id: 'cre', subjectName: 'CRE', teacherName: 'Not Assigned'},
      {id: 'bus', subjectName: 'Business Studies', teacherName: 'Not Assigned'},
      {id: 'comp', subjectName: 'Computer Studies', teacherName: 'Not Assigned'}
    ];
  }

  console.log('Debug - Exam Subjects:', examSubjects);

  const subjectsWithMarks = [];
  const subjectsWithoutMarks = [];

  // For each subject in the exam, check if there are marks
  examSubjects.forEach(sub => {
    // Filter marks by the selected exam and students for this subject
    const entries = marksData.filter(m => {
      // Check if the mark is for the selected exam (match by ID or name)
      if (m.examId !== examId && m.exam !== selectedExam.name && m.exam !== examId) return false;
      // Check if the mark is for the selected subject (match by ID or name)
      if (m.subjectId !== sub.id && m.subject !== sub.subjectName) return false;
      // Check if the student is in our filtered list
      return filteredStudents.some(student => student.id === m.studentId);
    });
    
    console.log(`Debug - Subject ${sub.subjectName} has ${entries.length} entries`);
    
    // Add the subject to the appropriate list
    if (entries.length > 0) {
      subjectsWithMarks.push({ ...sub, entries });
    } else {
      subjectsWithoutMarks.push(sub);
    }
  });

  console.log('Debug - SubjectsWithMarks:', subjectsWithMarks);
  console.log('Debug - SubjectsWithoutMarks:', subjectsWithoutMarks);

  // If no data found at all, show a more informative message
  if (subjectsWithMarks.length === 0 && subjectsWithoutMarks.length === 0) {
    resultsDiv.innerHTML = `
      <div class="table-card">
        <h3>Results Dashboard</h3>
        <p>No data found. Please ensure you have:</p>
        <ul>
          <li>Created exams in the Exams section</li>
          <li>Added students in the Students section</li>
          <li>Assigned subjects to teachers</li>
          <li>Entered marks for students</li>
        </ul>
        <p>Current data status:</p>
        <ul>
          <li>Exams: ${exams.length > 0 ? 'Yes' : 'No'}</li>
          <li>Students: ${students.length > 0 ? 'Yes' : 'No'}</li>
          <li>Marks: ${marksData.length > 0 ? 'Yes' : 'No'}</li>
          <li>Subject Teachers: ${subjects.length > 0 ? 'Yes' : 'No'}</li>
        </ul>
      </div>
    `;
    return;
  }

  resultsDiv.innerHTML = `
    <div class="tables-container">
      <h3>✅ Subjects With Marks</h3>
      <div class="table-wrapper">
        <table class="styled-table compact-table">
          <thead>
            <tr>
              <th>Subject</th>
              <th>Teacher</th>
              <th>Entries</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody id="subjectsWithMarksBody"></tbody>
        </table>
      </div>
      ${subjectsWithMarks.length > 0 ? `
        <div class="mt-3">
          <button class="btn btn-primary" onclick="publishAllSubjects('${examId}', '${classId || ''}', '${streamId || ''}')">
            <i class="fas fa-bullhorn"></i> Publish All Subjects
          </button>
        </div>
      ` : ''}

      <h3>⚠️ Subjects Without Marks</h3>
      <div class="table-wrapper">
        <table class="styled-table compact-table">
          <thead>
            <tr>
              <th>Subject</th>
              <th>Teacher</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody id="subjectsWithoutMarksBody"></tbody>
        </table>
      </div>
    </div>
  `;

  const tbodyWith = document.getElementById("subjectsWithMarksBody");
  const tbodyWithout = document.getElementById("subjectsWithoutMarksBody");

  subjectsWithMarks.forEach(sub => {
    const totalStudents = filteredStudents.length;
    // Check if all marks for this subject are published
    const isPublished = sub.entries.length > 0 && sub.entries.every(entry => entry.published);
    
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${sub.subjectName}</td>
      <td>${sub.teacherName || 'N/A'}</td>
      <td>${sub.entries.length} / ${totalStudents}</td>
      <td>${isPublished ? 'Published' : 'Not Published'}</td>
      <td>
        <button class="btn-edit btn-small" onclick="editSubjectResults('${sub.id}', '${examId}', '${classId || ''}', '${streamId || ''}')">Edit</button>
        <button class="btn-delete btn-small" onclick="deleteSubjectResults('${sub.id}', '${examId}', '${classId || ''}', '${streamId || ''}')">Delete</button>
        ${isPublished ? 
          `<button class="btn btn-secondary btn-small" onclick="unpublishSubjectResults('${sub.id}', '${examId}', '${classId || ''}', '${streamId || ''}')">Unpublish</button>` :
          `<button class="btn btn-primary btn-small" onclick="publishSubjectResults('${sub.id}', '${examId}', '${classId || ''}', '${streamId || ''}')">Publish</button>`}
      </td>
    `;
    tbodyWith.appendChild(row);
  });

  subjectsWithoutMarks.forEach(sub => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${sub.subjectName}</td>
      <td>${sub.teacherName || 'N/A'}</td>
      <td>Not Published</td>
    `;
    tbodyWithout.appendChild(row);
  });
}

// ======= EDIT SUBJECT RESULTS =======

function editSubjectResults(subjectId, examId, classId, streamId) {
  const container = document.getElementById("resultsContainer");
  // Get all subject teachers and find the one with the matching ID
  const subjects = DataStoreWrapper.getAll('SUBJECT_TEACHERS') || [];
  const subject = subjects.find(s => s.id === subjectId);
  
  let students = DataStoreWrapper.getAll('STUDENTS');
  const marksData = DataStoreWrapper.getAll('MARKS') || [];
  const exams = DataStoreWrapper.getAll('EXAMS') || [];

  // Filter students by class and stream if provided
  if (classId) {
    students = students.filter(student => student.class === classId);
  }
  if (streamId) {
    students = students.filter(student => student.stream === streamId);
  }

  // Get the selected exam
  const selectedExam = exams.find(exam => exam.id === examId);

  const subjectMarks = marksData.filter(m => {
    // Check if the mark is for the selected exam
    if (m.examId !== examId && m.exam !== selectedExam.name && m.exam !== examId) return false;
    // Check if the mark is for the selected subject
    if (m.subjectId !== subjectId && m.subject !== subjectId && m.subject !== (subject ? subject.subjectName : '')) return false;
    // Check if the student is in our filtered list
    return students.some(student => student.id === m.studentId);
  });

  container.innerHTML = `
    <h2>Edit Marks - ${subject ? subject.subjectName : 'Unknown Subject'}</h2>
    <div class="search-filters">
      <input type="text" id="studentSearch" placeholder="Search by name or admission number..." onkeyup="filterStudentsInEdit()" />
      <label><input type="checkbox" id="showOnlyWithoutMarks" onchange="filterStudentsInEdit()" /> Show only students without marks</label>
    </div>
    <div class="table-wrapper">
      <table class="styled-table compact-table">
        <thead>
          <tr>
            <th>Student</th>
            <th>Admission No</th>
            <th>Marks</th>
          </tr>
        </thead>
        <tbody id="editMarksBody"></tbody>
      </table>
    </div>
    <button id="saveResultsBtn" class="btn btn-primary">Save & Publish</button>
    <button id="backBtn" class="btn">Back to Results</button>
  `;

  // Render the student marks table
  renderStudentMarksTable(students, subjectMarks);

  // Add event listeners
  const saveBtn = document.getElementById("saveResultsBtn");
  const backBtn = document.getElementById("backBtn");
  
  if (saveBtn) {
    saveBtn.addEventListener("click", () => {
      saveSubjectResults(subjectId, examId, classId, streamId);
    });
  }
  
  if (backBtn) {
    backBtn.addEventListener("click", () => {
      renderViewResults(examId, classId, streamId);
    });
  }
}

// Function to render the student marks table
function renderStudentMarksTable(students, subjectMarks) {
  const tbody = document.getElementById("editMarksBody");
  if (!tbody) return;
  
  tbody.innerHTML = '';
  
  students.forEach(stu => {
    const markObj = subjectMarks.find(m => m.studentId === stu.id);
    const markVal = markObj ? markObj.marks : "";
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${stu.name || (stu.firstName + ' ' + (stu.lastName || ''))}</td>
      <td>${stu.admNo || ''}</td>
      <td><input type="number" min="0" max="100" value="${markVal}" data-student="${stu.id}" class="markInput"></td>
    `;
    tbody.appendChild(tr);
  });
}

// Function to filter students in the edit view
function filterStudentsInEdit() {
  const searchInput = document.getElementById("studentSearch");
  const showOnlyWithoutMarksCheckbox = document.getElementById("showOnlyWithoutMarks");
  const marksData = DataStoreWrapper.getAll('MARKS') || [];
  
  if (!searchInput || !showOnlyWithoutMarksCheckbox) return;
  
  const searchTerm = searchInput.value.toLowerCase();
  const showOnlyWithoutMarks = showOnlyWithoutMarksCheckbox.checked;
  
  // Get current context from URL parameters or global variables
  // This is a simplified approach - in a real implementation, you'd pass these as parameters
  const rows = document.querySelectorAll("#editMarksBody tr");
  
  rows.forEach(row => {
    const nameCell = row.cells[0];
    const admNoCell = row.cells[1];
    const marksInput = row.querySelector(".markInput");
    
    const name = nameCell ? nameCell.textContent.toLowerCase() : '';
    const admNo = admNoCell ? admNoCell.textContent.toLowerCase() : '';
    const hasMarks = marksInput && marksInput.value !== '';
    
    const matchesSearch = searchTerm === '' || name.includes(searchTerm) || admNo.includes(searchTerm);
    const matchesMarksFilter = !showOnlyWithoutMarks || !hasMarks;
    
    if (matchesSearch && matchesMarksFilter) {
      row.style.display = '';
    } else {
      row.style.display = 'none';
    }
  });
}

// ======= SAVE AND PUBLISH RESULTS =======

function saveSubjectResults(subjectId, examId, classId, streamId) {
  const inputs = document.querySelectorAll(".markInput");
  const marksData = DataStoreWrapper.getAll('MARKS') || [];
  const exams = DataStoreWrapper.getAll('EXAMS') || [];

  // Get the selected exam
  const selectedExam = exams.find(exam => exam.id === examId);

  inputs.forEach(input => {
    const studentId = input.dataset.student;
    const marks = parseFloat(input.value);
    if (isNaN(marks)) return;

    const existing = marksData.find(
      m => (m.examId === examId || m.exam === selectedExam.name || m.exam === examId) && 
           (m.subjectId === subjectId || m.subject === subjectId) && 
           m.studentId === studentId
    );

    if (existing) {
      existing.marks = marks;
      // Mark as published when saving
      existing.published = true;
    } else {
      marksData.push({
        id: Date.now().toString(),
        examId: examId,
        exam: selectedExam.name,
        subjectId: subjectId,
        subject: subjectId,
        studentId: studentId,
        marks: marks,
        published: true // Mark as published when saving
      });
    }
  });

  DataStoreWrapper.saveAll('MARKS', marksData);
  alert("Results saved and published successfully!");
  renderViewResults(examId, classId, streamId);
}

// ======= PUBLISH RESULTS FOR SUBJECT =======

function publishSubjectResults(subjectId, examId, classId, streamId) {
  const marksData = DataStoreWrapper.getAll('MARKS') || [];
  const exams = DataStoreWrapper.getAll('EXAMS') || [];
  
  // Get the selected exam
  const selectedExam = exams.find(exam => exam.id === examId);
  
  // Mark all marks for this subject as published
  let updated = false;
  marksData.forEach(mark => {
    if ((mark.examId === examId || mark.exam === selectedExam.name || mark.exam === examId) && 
        (mark.subjectId === subjectId || mark.subject === subjectId)) {
      mark.published = true;
      updated = true;
    }
  });
  
  if (updated) {
    DataManager.saveAll('MARKS', marksData);
    alert("Subject results published successfully!");
    renderViewResults(examId, classId, streamId);
  } else {
    alert("No results found to publish for this subject.");
  }
}

// ======= UNPUBLISH RESULTS FOR SUBJECT =======

function unpublishSubjectResults(subjectId, examId, classId, streamId) {
  const marksData = DataStoreWrapper.getAll('MARKS') || [];
  const exams = DataStoreWrapper.getAll('EXAMS') || [];
  
  // Get the selected exam
  const selectedExam = exams.find(exam => exam.id === examId);
  
  // Mark all marks for this subject as unpublished
  let updated = false;
  marksData.forEach(mark => {
    if ((mark.examId === examId || mark.exam === selectedExam.name || mark.exam === examId) && 
        (mark.subjectId === subjectId || mark.subject === subjectId)) {
      mark.published = false;
      updated = true;
    }
  });
  
  if (updated) {
    DataManager.saveAll('MARKS', marksData);
    alert("Subject results unpublished successfully!");
    renderViewResults(examId, classId, streamId);
  } else {
    alert("No results found to unpublish for this subject.");
  }
}

// ======= DELETE SUBJECT RESULTS =======

function deleteSubjectResults(subjectId, examId, classId, streamId) {
  if (!confirm("Are you sure you want to delete all results for this subject?")) return;

  let marksData = DataStoreWrapper.getAll('MARKS') || [];
  
  // Get filtered students
  let students = DataStoreWrapper.getAll('STUDENTS') || [];
  if (classId) {
    students = students.filter(student => student.class === classId);
  }
  if (streamId) {
    students = students.filter(student => student.stream === streamId);
  }
  
  // Only delete marks for the filtered students
  marksData = marksData.filter(m => {
    // Keep marks that don't match the exam and subject
    if (!((m.examId === examId || m.exam === examId) && 
          (m.subjectId === subjectId || m.subject === subjectId))) return true;
    // Keep marks for students not in our filtered list
    return !students.some(student => student.id === m.studentId);
  });
  
  DataStoreWrapper.saveAll('MARKS', marksData);
  alert("Subject results deleted!");
  renderViewResults(examId, classId, streamId);
}

// ======= PUBLISH ALL SUBJECTS =======

function publishAllSubjects(examId, classId, streamId) {
  const marksData = DataStoreWrapper.getAll('MARKS') || [];
  const exams = DataStoreWrapper.getAll('EXAMS') || [];
  const subjects = DataStoreWrapper.getAll('SUBJECT_TEACHERS') || [];
  const students = DataStoreWrapper.getAll('STUDENTS') || [];
  
  // Filter students by class and stream if provided
  let filteredStudents = students;
  if (classId) {
    filteredStudents = filteredStudents.filter(student => student.class === classId);
  }
  if (streamId) {
    filteredStudents = filteredStudents.filter(student => student.stream === streamId);
  }
  
  // Get the selected exam
  const selectedExam = exams.find(exam => exam.id === examId);
  
  // Mark all marks for all subjects as published
  let updated = false;
  marksData.forEach(mark => {
    // Check if the mark is for the selected exam
    if (mark.examId === examId || mark.exam === selectedExam.name || mark.exam === examId) {
      // Check if the student is in our filtered list
      if (filteredStudents.some(student => student.id === mark.studentId)) {
        mark.published = true;
        updated = true;
      }
    }
  });
  
  if (updated) {
    DataManager.saveAll('MARKS', marksData);
    alert("All subjects published successfully!");
    renderViewResults(examId, classId, streamId);
  } else {
    alert("No results found to publish.");
  }
}
