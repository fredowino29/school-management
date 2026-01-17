/* ========================================
   MARK ENTRY MODULE
   Handles table-based mark entry, validation, save
   Expects DOM elements with IDs:
   - examSelect, classSelect, streamSelect, subjectSelect
   - marksEntryTable, saveMarksBtn
======================================== */

(function MarkEntryModule() {
  // Initialize selects and buttons on DOM ready
  function initializeMarkEntry() {
    populateExamSelect();
    populateClassStreamSelects();
    
    const saveBtn = document.getElementById('saveMarksBtn');
    if (saveBtn) {
      saveBtn.addEventListener('click', saveMarks);
    }
    
    // If selects exist, listen for changes
    ['examSelect', 'classSelect', 'streamSelect', 'subjectSelect'].forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('change', function() {
          if (id === 'examSelect') {
            updateMarkEntryFilters();
          } else {
            loadMarksEntry();
          }
        });
      }
    });
  }

  function populateExamSelect() {
    const examSelect = document.getElementById('examSelect');
    if (!examSelect) return;
    
    const exams = DataStoreWrapper.getExams();
    examSelect.innerHTML = '<option value="">Select Exam</option>' + 
      exams.map(e => `<option value="${e.id || e.name}">${e.name} (Term ${e.term} ${e.year})</option>`).join('');
  }

  function populateClassStreamSelects() {
    const students = DataStoreWrapper.getStudents();
    const classes = [...new Set(students.map(s => s.class || s.className).filter(Boolean))];
    const streams = [...new Set(students.map(s => s.stream).filter(Boolean))];

    const classSelect = document.getElementById('classSelect');
    const streamSelect = document.getElementById('streamSelect');
    if (classSelect) {
      classSelect.innerHTML = '<option value="">Select Class</option>' + 
        classes.map(c => `<option value="${c}">${c}</option>`).join('');
    }
    if (streamSelect) {
      streamSelect.innerHTML = '<option value="">Select Stream</option>' + 
        streams.map(s => `<option value="${s}">${s}</option>`).join('');
    }
  }

  // Updated function to populate subject select based on selected exam
  function populateSubjectSelect() {
    const examSelect = document.getElementById('examSelect');
    const subjectSelect = document.getElementById('subjectSelect');
    
    if (!examSelect || !subjectSelect) return;
    
    const selectedExamIdOrName = examSelect.value;
    if (!selectedExamIdOrName) {
      subjectSelect.innerHTML = '<option value="">Select Subject</option>';
      return;
    }
    
    // Get the selected exam details
    const exams = DataStoreWrapper.getExams();
    const exam = exams.find(e => e.id === selectedExamIdOrName || e.name === selectedExamIdOrName);
    
    if (!exam) {
      subjectSelect.innerHTML = '<option value="">Select Subject</option>';
      return;
    }
    
    // Get students for this exam's class to determine available subjects
    const students = DataStoreWrapper.getStudents();
    
    // Handle both single class and multiple classes scenarios
    let classStudents = [];
    if (Array.isArray(exam.classes) && exam.classes.length > 0) {
      // For exams with multiple classes (844 system)
      classStudents = students.filter(s => exam.classes.includes(s.class));
    } else if (exam.class) {
      // For exams with single class (other systems)
      classStudents = students.filter(s => s.class === exam.class);
    }
    
    // Get all unique subjects taken by students in this class
    const allSubjects = [...new Set(classStudents.flatMap(s => s.subjects || []))];
    
    // Populate subject select
    if (allSubjects.length > 0) {
      subjectSelect.innerHTML = '<option value="">Select Subject</option>' + 
        allSubjects.map(subject => `<option value="${subject}">${subject}</option>`).join('');
    } else {
      subjectSelect.innerHTML = '<option value="">No subjects available</option>';
    }
  }

  // Update mark entry filters when exam is selected
  function updateMarkEntryFilters() {
    populateSubjectSelect();
    // Reset other selects
    const classSelect = document.getElementById('classSelect');
    const streamSelect = document.getElementById('streamSelect');
    if (classSelect) classSelect.value = '';
    if (streamSelect) streamSelect.value = '';
  }

  // Load marks entry table for selected exam/class/stream/subject
  function loadMarksEntry() {
    const examIdOrName = document.getElementById('examSelect') ? document.getElementById('examSelect').value : '';
    const className = document.getElementById('classSelect') ? document.getElementById('classSelect').value : '';
    const stream = document.getElementById('streamSelect') ? document.getElementById('streamSelect').value : '';
    const subject = document.getElementById('subjectSelect') ? document.getElementById('subjectSelect').value : '';

    const tableContainer = document.getElementById('marksEntryTable');
    const saveBtn = document.getElementById('saveMarksBtn');

    // Validate all selections
    if (!examIdOrName || !className || !stream || !subject) {
      if (tableContainer) {
        tableContainer.style.display = 'none';
        tableContainer.innerHTML = '';
      }
      if (saveBtn) saveBtn.disabled = true;
      return;
    }
    
    // Get the actual exam name for filtering
    const exams = DataStoreWrapper.getExams();
    const exam = exams.find(e => e.id === examIdOrName || e.name === examIdOrName);
    const examName = exam ? exam.name : examIdOrName;
    
    if (saveBtn) saveBtn.disabled = false;

    // Students for this class/stream
    const allStudents = DataStoreWrapper.getStudents();
    const students = allStudents.filter(s => 
      (s.class === className || s.className === className) && 
      s.stream === stream
    );

    // Check if this is a CBS (CBC) exam
    const isCbsExam = exam && exam.isCbsExam === true;
    
    // Get existing marks for this exam/class/stream/subject
    const allMarks = DataStoreWrapper.getMarks();
    console.log('All marks:', allMarks);
    const existingMarks = allMarks.filter(m => 
      m.exam === examName && 
      (m.class === className || m.className === className) && 
      m.stream === stream && 
      m.subject === subject
    );
    console.log('Existing marks for filter:', {examName, className, stream, subject}, 'count:', existingMarks.length);
    
    // Create map of studentId -> marks (for both SBA and Exam if available)
    const marksMap = {};
    existingMarks.forEach(m => {
      if (isCbsExam && m.sba !== undefined && m.exam !== undefined) {
        // For CBS exams, store both SBA and Exam components
        marksMap[m.studentId] = { sba: m.sba, exam: m.exam };
      } else {
        // For regular exams, store the single marks value
        marksMap[m.studentId] = m.marks;
      }
    });

    if (students.length === 0) {
      if (tableContainer) {
        tableContainer.innerHTML = '<p class="no-data">No students found for the selected class and stream.</p>';
        tableContainer.style.display = 'block';
      }
      return;
    }

    // Build table rows
    let rows = '';
    if (isCbsExam) {
      // For CBS (CBC) exams, show SBA and Exam columns
      rows = students.map(s => {
        const marks = marksMap[s.id];
        const sbaValue = marks && typeof marks === 'object' ? marks.sba : '';
        const examValue = marks && typeof marks === 'object' ? marks.exam : '';
        return `
          <tr class="${(sbaValue !== '' || examValue !== '') ? 'has-marks' : 'no-marks'}">
            <td>${s.admNo || ''}</td>
            <td>${s.firstName || ''} ${s.lastName || ''}</td>
            <td>
              <input type="number" min="0" max="100" step="0.01"
                     class="marks-input sba-input"
                     data-student-id="${s.id}"
                     data-student-name="${s.firstName || ''} ${s.lastName || ''}"
                     data-component="sba"
                     value="${sbaValue}">
            </td>
            <td>
              <input type="number" min="0" max="100" step="0.01"
                     class="marks-input exam-input"
                     data-student-id="${s.id}"
                     data-student-name="${s.firstName || ''} ${s.lastName || ''}"
                     data-component="exam"
                     value="${examValue}">
            </td>
            <td class="final-score" data-student-id="${s.id}"></td>
          </tr>
        `;
      }).join('');
      
      // Create table HTML for CBS exams
      tableHtml = `
        <div class="marks-summary">
          <p>${students.length} student(s) loaded. Fill SBA and Exam marks and click Save.</p>
        </div>
        <table class="marks-entry-table">
          <thead>
            <tr>
              <th>Adm No.</th>
              <th>Student Name</th>
              <th>SBA (30%)</th>
              <th>Exam (70%)</th>
              <th>Final Score</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      `;
    } else {
      // For regular exams, show single marks column
      rows = students.map(s => {
        const val = typeof marksMap[s.id] !== 'undefined' && marksMap[s.id] !== null ? marksMap[s.id] : '';
        return `
          <tr class="${val !== '' ? 'has-marks' : 'no-marks'}">
            <td>${s.admNo || ''}</td>
            <td>${s.firstName || ''} ${s.lastName || ''}</td>
            <td>
              <input type="number" min="0" max="100" step="0.01"
                     class="marks-input"
                     data-student-id="${s.id}"
                     data-student-name="${s.firstName || ''} ${s.lastName || ''}"
                     value="${val}">
            </td>
          </tr>
        `;
      }).join('');
      
      // Create table HTML for regular exams
      tableHtml = `
        <div class="marks-summary">
          <p>${students.length} student(s) loaded. Fill marks and click Save.</p>
        </div>
        <table class="marks-entry-table">
          <thead>
            <tr>
              <th>Adm No.</th>
              <th>Student Name</th>
              <th>Marks (0-100)</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      `;
    }
    
    if (tableContainer) {
      tableContainer.innerHTML = tableHtml;
      tableContainer.style.display = 'block';
    }
    
    // Add event listeners for SBA and Exam inputs to calculate final score in real-time
    if (isCbsExam) {
      document.querySelectorAll('.sba-input, .exam-input').forEach(input => {
        input.addEventListener('input', function() {
          const studentId = this.dataset.studentId;
          const sbaInput = document.querySelector(`.sba-input[data-student-id="${studentId}"]`);
          const examInput = document.querySelector(`.exam-input[data-student-id="${studentId}"]`);
          const finalScoreEl = document.querySelector(`.final-score[data-student-id="${studentId}"]`);
          
          const sbaValue = parseFloat(sbaInput.value) || 0;
          const examValue = parseFloat(examInput.value) || 0;
          
          // Validate that values are within range
          const sbaValid = sbaInput.value === '' || (sbaValue >= 0 && sbaValue <= 100);
          const examValid = examInput.value === '' || (examValue >= 0 && examValue <= 100);
          
          if (sbaInput.value !== '' && !sbaValid) {
            sbaInput.style.borderColor = 'red';
          } else {
            sbaInput.style.borderColor = '';
          }
          
          if (examInput.value !== '' && !examValid) {
            examInput.style.borderColor = 'red';
          } else {
            examInput.style.borderColor = '';
          }
          
          // Only calculate final score if both values are valid
          if (sbaValid && examValid && sbaInput.value !== '' && examInput.value !== '') {
            const finalScore = Math.round((sbaValue * 0.6) + (examValue * 0.4));
            finalScoreEl.textContent = finalScore;
            finalScoreEl.style.fontWeight = 'bold';
          } else {
            finalScoreEl.textContent = '';
          }
        });
      });
      
      // Initialize final scores for existing values
      document.querySelectorAll('.sba-input').forEach(sbaInput => {
        const studentId = sbaInput.dataset.studentId;
        const examInput = document.querySelector(`.exam-input[data-student-id="${studentId}"]`);
        const finalScoreEl = document.querySelector(`.final-score[data-student-id="${studentId}"]`);
        
        if (sbaInput.value !== '' && examInput && examInput.value !== '') {
          const sbaValue = parseFloat(sbaInput.value) || 0;
          const examValue = parseFloat(examInput.value) || 0;
          const finalScore = Math.round((sbaValue * 0.6) + (examValue * 0.4));
          finalScoreEl.textContent = finalScore;
          finalScoreEl.style.fontWeight = 'bold';
        }
      });
    }
  }

  // Save marks from the table
  function saveMarks() {
    const examIdOrName = document.getElementById('examSelect').value;
    const className = document.getElementById('classSelect').value;
    const stream = document.getElementById('streamSelect').value;
    const subject = document.getElementById('subjectSelect').value;

    if (!examIdOrName || !className || !stream || !subject) {
      alert('Please select exam, class, stream and subject before saving.');
      return;
    }

    // Get the actual exam for proper ID handling
    const exams = DataStoreWrapper.getExams();
    const exam = exams.find(e => e.id === examIdOrName || e.name === examIdOrName);
    const examName = exam ? exam.name : examIdOrName;
    const examId = exam ? exam.id : examIdOrName;
    
    // Check if this is a CBS (CBC) exam
    const isCbsExam = exam && exam.isCbsExam === true;

    if (isCbsExam) {
      // For CBS exams, get SBA and Exam inputs separately
      const sbaInputs = Array.from(document.querySelectorAll('.sba-input'));
      const examInputs = Array.from(document.querySelectorAll('.exam-input'));
      
      let saved = 0;
      let invalid = 0;
      
      sbaInputs.forEach(sbaInput => {
        const studentId = sbaInput.dataset.studentId;
        const studentName = sbaInput.dataset.studentName;
        const sbaRaw = (sbaInput.value || '').trim();
        
        // Find corresponding exam input for this student
        const examInput = document.querySelector(`.exam-input[data-student-id="${studentId}"]`);
        const examRaw = (examInput ? examInput.value || '' : '').trim();
        
        // Skip if both values are empty
        if (sbaRaw === '' && examRaw === '') {
          return;
        }
        
        let sbaNum = null;
        let examNum = null;
        
        // Validate SBA value
        if (sbaRaw !== '') {
          sbaNum = Number(sbaRaw);
          if (isNaN(sbaNum) || sbaNum < 0 || sbaNum > 100) {
            sbaInput.style.borderColor = 'red';
            invalid++;
            return;
          } else {
            sbaInput.style.borderColor = '';
          }
        }
        
        // Validate Exam value
        if (examRaw !== '') {
          examNum = Number(examRaw);
          if (isNaN(examNum) || examNum < 0 || examNum > 100) {
            examInput.style.borderColor = 'red';
            invalid++;
            return;
          } else {
            examInput.style.borderColor = '';
          }
        }
        
        // If both SBA and Exam are provided, calculate final score
        let finalScore = null;
        if (sbaNum !== null && examNum !== null) {
          // Use the SBA (60%) and Exam (40%) weightings for KJSEA system
          finalScore = Math.round((sbaNum * 0.6) + (examNum * 0.4));
        }
        
        // Save via DataStoreWrapper with SBA and Exam components
        console.log('Saving CBS mark:', {examId, examName, className, stream, subject, studentId, studentName, sba: sbaNum, exam: examNum, finalScore});
        DataStoreWrapper.addOrUpdateMark({
          examId: examId,
          exam: examName,
          class: className,
          stream: stream,
          subject: subject,
          studentId: studentId,
          studentName: studentName,
          sba: sbaNum,
          exam: examNum,
          finalScore: finalScore,
          marks: finalScore // Store final score in marks for compatibility
        });
        saved++;
      });
      
      if (invalid > 0) {
        alert(`Saved ${saved} entries. ${invalid} invalid entries (values must be 0-100).`);
      } else {
        alert(`Saved SBA and Exam marks for ${saved} students.`);
      }
    } else {
      // For regular exams, use the original logic
      const inputs = Array.from(document.querySelectorAll('.marks-input'));
      let saved = 0;
      let invalid = 0;
      
      inputs.forEach(input => {
        const studentId = input.dataset.studentId;
        const studentName = input.dataset.studentName;
        const raw = (input.value || '').trim();
        
        // Skip empty values (do not delete existing marks)
        if (raw === '') {
          return;
        }
        
        const num = Number(raw);
        if (isNaN(num) || num < 0 || num > 100) {
          input.style.borderColor = 'red';
          invalid++;
          return;
        } else {
          input.style.borderColor = '';
        }
        
        // Save via DataStoreWrapper with both examId and exam name for compatibility
        console.log('Saving mark:', {examId, examName, className, stream, subject, studentId, studentName, marks: num});
        DataStoreWrapper.addOrUpdateMark({
          examId: examId,
          exam: examName,
          class: className,
          stream: stream,
          subject: subject,
          studentId: studentId,
          studentName: studentName,
          marks: num
        });
        saved++;
      });
      
      if (invalid > 0) {
        alert(`Saved ${saved} entries. ${invalid} invalid entries (must be 0-100).`);
      } else {
        alert(`Saved marks for ${saved} students.`);
      }
    }

    // Refresh the table
    loadMarksEntry();

    // If Results module loaded, trigger update (global function if present)
    if (typeof loadResults === 'function') {
      console.log('Triggering loadResults after saving marks');
      loadResults(); // results manager will decide what to do
    }
  }

  // Expose init function
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeMarkEntry);
  } else {
    initializeMarkEntry();
  }

  // For debugging access
  window.MarkEntry = {
    loadMarksEntry,
    saveMarks,
    populateExamSelect,
    populateClassStreamSelects,
    populateSubjectSelect,
    updateMarkEntryFilters
  };
})();