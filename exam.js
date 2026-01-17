// ------------------------------
// Publish Results Functionality (DEPRECATED - using resultManager.js implementation)
// ------------------------------
/*
function publishResults() {
  const selectedExam = document.getElementById('resultsExamSelect').value;
  const selectedClass = document.getElementById('resultsClassSelect').value;
  const selectedStream = document.getElementById('resultsStreamSelect').value;

  console.log('Publishing results for:', { selectedExam, selectedClass, selectedStream });

  if (!selectedExam || !selectedClass || !selectedStream) {
    showAlert("Please select exam, class, and stream before publishing results.", 'error');
    return;
  }

  const marks = DataStoreWrapper.getMarks();
  const students = DataStoreWrapper.getStudents();

  console.log('Total marks:', marks.length);
  console.log('Total students:', students.length);

  // Filter marks for selected exam + class + stream
  const filteredMarks = marks.filter(m =>
    m.exam === selectedExam &&
    m.class === selectedClass &&
    m.stream === selectedStream
  );

  console.log('Filtered marks:', filteredMarks.length);

  if (filteredMarks.length === 0) {
    showAlert("No marks available for selected exam and class/stream.", 'warning');
    return;
  }

  // Compute total, mean, grade per student
  const studentResults = computeStudentResults(filteredMarks, students);

  console.log('Student results computed:', studentResults.length);

  // Build analysis tables dynamically
  renderResultsTables(studentResults, selectedExam, selectedClass, selectedStream);
  

}
*/

function computeStudentResults(filteredMarks, students) {
  const results = [];

  // Define compulsory subjects (based on Kenyan curriculum)
  const compulsorySubjects = [
    'Mathematics', 'Maths',
    'English', 'English Language',
    'Kiswahili', 'Swahili',
    'Chemistry', 'Chem'
  ];

  students.forEach(student => {
    const sMarks = filteredMarks.filter(m => m.studentId === student.id);
    if (sMarks.length === 0) return;

    // Separate compulsory and optional subjects
    const compulsoryMarks = sMarks.filter(m => {
      return compulsorySubjects.some(subject => {
        const subjectLower = m.subject.toLowerCase();
        const compSubjectLower = subject.toLowerCase();
        // Exact match or contains match
        return subjectLower === compSubjectLower || subjectLower.includes(compSubjectLower);
      });
    });

    const optionalMarks = sMarks.filter(m => {
      return !compulsorySubjects.some(subject => {
        const subjectLower = m.subject.toLowerCase();
        const compSubjectLower = subject.toLowerCase();
        // Exact match or contains match
        return subjectLower === compSubjectLower || subjectLower.includes(compSubjectLower);
      });
    });

    // Sort optional subjects by marks (descending) and take top 3
    const topOptionalMarks = optionalMarks
      .sort((a, b) => b.marks - a.marks)
      .slice(0, 3);

    // Combine compulsory marks with top 3 optional marks for calculation
    // Ensure we have exactly 4 compulsory subjects (take first 4 if more)
    const exactly4Compulsory = compulsoryMarks.slice(0, 4);

    // Take top 3 optional subjects
    const exactly3Optional = topOptionalMarks.slice(0, 3);

    // Combine them
    const selectedMarks = [...exactly4Compulsory, ...exactly3Optional];

    // Calculate total and mean using only the selected 7 subjects
    if (selectedMarks.length > 0) {
      const total = selectedMarks.reduce((sum, m) => sum + (parseFloat(m.marks) || 0), 0);
      const mean = (total / selectedMarks.length).toFixed(2);
      const grade = getGrade(mean);

      results.push({
        id: student.id,
        name: `${student.firstName} ${student.lastName}`,
        gender: student.gender,
        class: student.class,
        stream: student.stream,
        total,
        mean,
        grade,
        subjects: sMarks
      });
    }
  });

  // Sort by total descending for merit list
  return results.sort((a, b) => b.total - a.total);
}

// ------------------------------
// Grading System
// ------------------------------
function getGrade(marks) {
  if (marks >= 80) return 'A';
  if (marks >= 75) return 'A-';
  if (marks >= 70) return 'B+';
  if (marks >= 65) return 'B';
  if (marks >= 60) return 'B-';
  if (marks >= 55) return 'C+';
  if (marks >= 50) return 'C';
  if (marks >= 45) return 'C-';
  if (marks >= 40) return 'D+';
  if (marks >= 35) return 'D';
  if (marks >= 30) return 'D-';
  return 'E';
}

// ------------------------------
// Dynamic Results Table Rendering
// ------------------------------
function renderResultsTables(results, exam, className, stream) {
  const container = document.getElementById('resultsAnalytics');
  if (container) container.style.display = 'block';

  // Update stats
  updateResultsStats(results, exam, className, stream);
  
  // Render merit list
  renderMeritList(results, exam, className, stream);
  
  // Render subject analysis
  renderSubjectAnalysis(results, exam, className, stream);
  
  // Render detailed results table
  renderDetailedResultsTable(results, exam, className, stream);
}

function updateResultsStats(results, exam, className, stream) {
  if (results.length === 0) return;
  
  // Calculate class mean
  const totalMeans = results.reduce((sum, r) => sum + parseFloat(r.mean), 0);
  const classMean = (totalMeans / results.length).toFixed(2);
  const classMeanElement = document.getElementById('classMean');
  if (classMeanElement) classMeanElement.textContent = classMean;
  
  // Calculate pass rate (grade C and above)
  const passed = results.filter(r => ['A', 'A-', 'B+', 'B', 'B-', 'C+', 'C'].includes(r.grade)).length;
  const passRate = ((passed / results.length) * 100).toFixed(1);
  const passRateElement = document.getElementById('passRate');
  if (passRateElement) passRateElement.textContent = `${passRate}%`;
  
  // Find highest score
  const topScore = Math.max(...results.map(r => r.total));
  const topScoreElement = document.getElementById('topScore');
  if (topScoreElement) topScoreElement.textContent = topScore;
  
  // Total students
  const totalStudentsElement = document.getElementById('totalStudentsResults');
  if (totalStudentsElement) totalStudentsElement.textContent = results.length;
}

function renderMeritList(results, exam, className, stream) {
  let html = `
    <h3>Merit List - ${exam} (${className} ${stream})</h3>
    <table class="analysis-table merit-list-table">
      <thead>
        <tr>
          <!-- ADD ADMISSION NUMBER COLUMN FOR CONSISTENCY -->
          <th>Adm No.</th>
          <th>Student Name</th>
          <th>Gender</th>
          <th>Total Marks</th>
          <th>Mean</th>
          <th>Grade</th>
          <th>Rank</th>
        </tr>
      </thead>
      <tbody>
  `;

  results.forEach((r, i) => {
    html += `
      <tr>
        <td>${i + 1}</td>
        <!-- CONSISTENT ADMISSION NUMBER DISPLAY -->
        <td>${r.admNo || r.id}</td>
        <td>${r.name}</td>
        <td>${r.gender}</td>
        <td>${r.total}</td>
        <td>${r.mean}</td>
        <td>${r.grade}</td>
      </tr>
    `;
  });

  html += `</tbody></table>`;
  
  // Add to container
  const detailedResultsBody = document.getElementById('detailedResultsBody');
  if (detailedResultsBody) detailedResultsBody.innerHTML = html;
}

function renderSubjectAnalysis(results, exam, className, stream) {
  // Get all subjects from results
  const allSubjects = [...new Set(results.flatMap(r => r.subjects.map(s => s.subject)))];
  
  // For each subject, count students with marks vs without marks
  const subjectStats = allSubjects.map(subject => {
    const subjectMarks = results.flatMap(r => r.subjects.filter(s => s.subject === subject));
    const studentsWithMarks = subjectMarks.filter(m => m.marks !== '' && !isNaN(parseFloat(m.marks))).length;
    const totalStudents = [...new Set(subjectMarks.map(m => m.studentId))].length;
    
    return {
      subject,
      studentsWithMarks,
      totalStudents,
      published: false // Default to not published
    };
  });
  
  // Separate subjects with marks from those without
  const subjectsWithMarks = subjectStats.filter(stat => stat.studentsWithMarks > 0);
  const subjectsWithoutMarks = subjectStats.filter(stat => stat.studentsWithMarks === 0);
  
  let html = `
    <h3>Subject Analysis - ${exam} (${className} ${stream})</h3>
  `;
  
  // Show subjects with marks
  if (subjectsWithMarks.length > 0) {
    html += `
      <h4>Subjects with Marks</h4>
      <table class="analysis-table subject-analysis-table">
        <thead>
          <tr>
            <th>Subject</th>
            <th>Students with Marks</th>
            <th>Total Students</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
    `;
    
    subjectsWithMarks.forEach(stat => {
      // Determine if subject is ready to be published (has marks for all students)
      const isComplete = stat.studentsWithMarks === stat.totalStudents && stat.totalStudents > 0;
      const canPublish = stat.studentsWithMarks > 0; // At least one student with marks
      
      html += `
        <tr>
          <td>${stat.subject}</td>
          <td>${stat.studentsWithMarks}</td>
          <td>${stat.totalStudents}</td>
          <td id="status-${stat.subject}">${stat.published ? 'Published' : (isComplete ? 'Complete' : 'Partial')}</td>
          <td>
            <button id="publish-btn-${stat.subject}" class="btn ${stat.published ? 'btn-danger' : 'btn-primary'}" onclick="publishSubject('${stat.subject}', ${stat.published})" ${!canPublish ? 'disabled' : ''}>
              ${stat.published ? 'Unpublish' : 'Publish'}
            </button>
            <button class="btn btn-secondary" onclick="editSubjectResults('${stat.subject}')">
              Edit
            </button>
            <button class="btn btn-danger" onclick="deleteSubjectResults('${stat.subject}')" ${stat.published ? 'disabled' : ''}>
              Delete
            </button>
          </td>
        </tr>
      `;
    });
    
    html += `</tbody></table>`;
  }
  
  // Show subjects without marks
  if (subjectsWithoutMarks.length > 0) {
    html += `
      <h4>Subjects without Marks</h4>
      <table class="analysis-table subject-analysis-table">
        <thead>
          <tr>
            <th>Subject</th>
            <th>Students with Marks</th>
            <th>Total Students</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
    `;
    
    subjectsWithoutMarks.forEach(stat => {
      html += `
        <tr>
          <td>${stat.subject}</td>
          <td>${stat.studentsWithMarks}</td>
          <td>${stat.totalStudents}</td>
          <td id="status-${stat.subject}">No Marks</td>
          <td>
            <button class="btn btn-primary" onclick="editSubjectResults('${stat.subject}')" disabled>
              Edit
            </button>
            <button class="btn btn-danger" onclick="deleteSubjectResults('${stat.subject}')">
              Delete
            </button>
          </td>
        </tr>
      `;
    });
    
    html += `</tbody></table>`;
  }
  
  const subjectAnalysisElement = document.getElementById('subjectAnalysis');
  if (subjectAnalysisElement) subjectAnalysisElement.innerHTML = html;
}

function renderDetailedResultsTable(results, exam, className, stream) {
  let html = `
    <h3>Detailed Results - ${exam} (${className} ${stream})</h3>
    <table class="analysis-table detailed-results-table">
      <thead>
        <tr>
          <th>Rank</th>
          <th>Student Name</th>
          <th>Gender</th>
          <th>Total Marks</th>
          <th>Mean</th>
          <th>Grade</th>
          <th>Subjects</th>
        </tr>
      </thead>
      <tbody>
  `;

  results.forEach((r, i) => {
    html += `
      <tr>
        <td>${i + 1}</td>
        <td>${r.name}</td>
        <td>${r.gender}</td>
        <td>${r.total}</td>
        <td>${r.mean}</td>
        <td>${r.grade}</td>
        <td>
          <table>
    `;

    r.subjects.forEach(subject => {
      html += `
        <tr>
          <td>${subject.subject}</td>
          <td>${subject.marks}</td>
        </tr>
      `;
    });

    html += `
          </table>
        </td>
      </tr>
    `;
  });

  html += `</tbody></table>`;
  
  // Add to container
  const detailedResultsBody = document.getElementById('detailedResultsBody');
  if (detailedResultsBody) {
    // Append to existing content (merit list)
    detailedResultsBody.innerHTML += html;
  }
}

// Function to show all created exams
function showAllExams() {
  try {
    const exams = DataStoreWrapper.getExams();
    const container = document.getElementById('allExamsContainer');
    
    if (!container) {
      console.warn('All exams container not found');
      return;
    }
    
    if (exams.length === 0) {
      container.innerHTML = '<p>No exams created yet.</p>';
      return;
    }
    
    // Sort exams by year (descending) and term
    const sortedExams = exams.sort((a, b) => {
      if (b.year !== a.year) {
        return b.year - a.year;
      }
      return b.term - a.term;
    });
    
    // Group exams by year
    const examsByYear = {};
    sortedExams.forEach(exam => {
      const year = exam.year || 'Unknown';
      if (!examsByYear[year]) {
        examsByYear[year] = [];
      }
      examsByYear[year].push(exam);
    });
    
    // Generate HTML for all exams
    let html = '<div class="exams-overview">';
    html += '<h2>All Created Exams</h2>';
    
    Object.keys(examsByYear).sort((a, b) => b - a).forEach(year => {
      html += `<div class="exam-year-group">`;
      html += `<h3>${year}</h3>`;
      html += `<div class="exam-cards">`;
      
      examsByYear[year].forEach(exam => {
        const classes = (exam.classes || []).join(', ') || 'All Classes';
        const subjectsCount = (exam.subjects || []).length;
        const status = exam.status || 'Pending';
        
        html += `
          <div class="exam-card ${status.toLowerCase()}">
            <div class="exam-card-header">
              <h4>${exam.name}</h4>
              <span class="exam-status ${status.toLowerCase()}">${status}</span>
            </div>
            <div class="exam-card-body">
              <p><strong>Term:</strong> ${exam.term}</p>
              <p><strong>Classes:</strong> ${classes}</p>
              <p><strong>Subjects:</strong> ${subjectsCount} subjects</p>
              <p><strong>Type:</strong> ${exam.type || 'Integrated'}</p>
            </div>
            <div class="exam-card-footer">
              <button class="btn btn-secondary" onclick="viewExamDetails('${exam.id}')">
                <i class="fas fa-eye"></i> View Details
              </button>
              <button class="btn btn-primary" onclick="editExam('${exam.id}')">
                <i class="fas fa-edit"></i> Edit
              </button>
            </div>
          </div>
        `;
      });
      
      html += `</div></div>`;
    });
    
    html += '</div>';
    container.innerHTML = html;
  } catch (error) {
    console.error('Error showing all exams:', error);
    const container = document.getElementById('allExamsContainer');
    if (container) {
      container.innerHTML = '<p>Error loading exams. Please try again.</p>';
    }
  }
}

// Function to view exam details
function viewExamDetails(examId) {
  try {
    const exam = DataStoreWrapper.getExams().find(e => e.id === examId);
    if (!exam) {
      showAlert('Exam not found.', 'error');
      return;
    }
    
    // Create a modal to show exam details
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.id = 'examDetailsModal';
    modal.innerHTML = `
      <div class="modal-content exam-details-modal">
        <div class="modal-header">
          <h2>${exam.name} Details</h2>
          <span class="close" onclick="closeModal('examDetailsModal')">&times;</span>
        </div>
        <div class="modal-body">
          <div class="exam-detail-section">
            <h3>Basic Information</h3>
            <table class="detail-table">
              <tr>
                <td><strong>Name:</strong></td>
                <td>${exam.name}</td>
              </tr>
              <tr>
                <td><strong>Term:</strong></td>
                <td>${exam.term}</td>
              </tr>
              <tr>
                <td><strong>Year:</strong></td>
                <td>${exam.year}</td>
              </tr>
              <tr>
                <td><strong>Classes:</strong></td>
                <td>${(exam.classes || []).join(', ') || 'Not specified'}</td>
              </tr>
              <tr>
                <td><strong>Status:</strong></td>
                <td><span class="exam-status ${exam.status?.toLowerCase() || 'pending'}">${exam.status || 'Pending'}</span></td>
              </tr>
              <tr>
                <td><strong>Type:</strong></td>
                <td>${exam.type || 'Integrated'}</td>
              </tr>
              ${exam.type === 'integrated' && exam.totalMarks ? `
              <tr>
                <td><strong>Total Marks:</strong></td>
                <td>${exam.totalMarks}</td>
              </tr>
              ` : ''}
            </table>
          </div>
          
          <div class="exam-detail-section">
            <h3>Subjects (${(exam.subjects || []).length})</h3>
            <div class="subjects-list">
              ${(exam.subjects || []).map(subject => `<span class="subject-tag">${subject}</span>`).join('')}
            </div>
          </div>
          
          ${exam.classes && exam.classes.length > 0 ? `
          <div class="exam-detail-section">
            <h3>Teachers Assigned</h3>
            <div class="teachers-list">
              ${getTeachersForExam(exam).map(teacher => `
                <div class="teacher-item">
                  <strong>${teacher.name}</strong> (${teacher.tscNumber})<br>
                  Subjects: ${(teacher.subjects || []).join(', ')}<br>
                  Classes: ${(teacher.classes || []).join(', ')}
                </div>
              `).join('') || '<p>No teachers assigned yet.</p>'}
            </div>
          </div>
          ` : ''}
        </div>
        <div class="modal-actions">
          <button class="btn btn-secondary" onclick="closeModal('examDetailsModal')">
            <i class="fas fa-times"></i> Close
          </button>
          <button class="btn btn-primary" onclick="editExam('${exam.id}')">
            <i class="fas fa-edit"></i> Edit Exam
          </button>
        </div>
      </div>
    `;
    
    document.body.appendChild(modal);
    modal.style.display = 'flex';
  } catch (error) {
    console.error('Error viewing exam details:', error);
    showAlert('Error viewing exam details: ' + error.message, 'error');
  }
}

// Helper function to get teachers for an exam
function getTeachersForExam(exam) {
  try {
    const teachers = DataStoreWrapper.getTeachers();
    const examClasses = exam.classes || [];
    
    // Filter teachers who teach in the classes for this exam
    return teachers.filter(teacher => 
      teacher.classes && teacher.classes.some(cls => examClasses.includes(cls))
    );
  } catch (error) {
    console.error('Error getting teachers for exam:', error);
    return [];
  }
}

// Function to edit an exam (this will call the existing edit function in 844.js)
function editExam(examId) {
  // Close any open modals first
  const existingModal = document.getElementById('examDetailsModal');
  if (existingModal) {
    existingModal.remove();
  }
  
  // Call the existing edit function
  if (typeof window.editExam === 'function') {
    window.editExam(examId);
  } else {
    showAlert('Edit function not available.', 'error');
  }
}

// Call showAllExams when the page loads
document.addEventListener('DOMContentLoaded', function() {
  // Only call if we're on a page that has the allExamsContainer
  if (document.getElementById('allExamsContainer')) {
    showAllExams();
  }
});

// Also call showAllExams when exams are updated
// The saveExam function already handles refreshing the display when called directly

// Function to handle exam type change
function handleExamTypeChange() {
  const examType = document.getElementById('examType').value;
  const integratedOptions = document.getElementById('integratedOptions');
  const fullExamOptions = document.getElementById('fullExamOptions');
  
  if (examType === 'integrated') {
    integratedOptions.style.display = 'block';
    fullExamOptions.style.display = 'none';
  } else if (examType === 'cbs') {
    // For Continuous Assessment (SBA + Exam), we'll use integrated settings
    // since SBA and Exam components are handled in the marks entry
    integratedOptions.style.display = 'block';
    fullExamOptions.style.display = 'none';
  } else {
    integratedOptions.style.display = 'none';
    fullExamOptions.style.display = 'block';
  }
}

// Function to show the exam form modal for creating a new exam
function showExamForm() {
  // Reset the form
  document.getElementById('examForm').reset();
  
  // Set default values
  document.getElementById('examModalTitle').textContent = 'Create Exam';
  document.getElementById('examType').value = 'integrated';
  document.getElementById('integratedTotalMarks').value = '100';
  
  // Show integrated options by default
  document.getElementById('integratedOptions').style.display = 'block';
  document.getElementById('fullExamOptions').style.display = 'none';
  
  // Reset the form submit handler to create new exam
  const examForm = document.getElementById('examForm');
  examForm.onsubmit = saveExam;
  
  // Show the modal
  document.getElementById('examModal').style.display = 'flex';
}

// Save exam function
function saveExam(event) {
  event.preventDefault();
  
  // Get form values
  const examName = document.getElementById('examName').value;
  const examType = document.getElementById('examType').value;
  const examTerm = document.getElementById('examTerm').value;
  const examYear = document.getElementById('examYear').value;
  const examClass = document.getElementById('examClass').value;
  
  // Validate required fields
  if (!examName || !examType || !examTerm || !examYear || !examClass) {
    showAlert('Please fill in all required fields.', 'error');
    return;
  }
  
  // Get subjects taught by teachers in this class
  let examSubjects = [];
  try {
    const teachers = DataStoreWrapper.getTeachers();
    const relevantTeachers = teachers.filter(teacher => 
      teacher.classes && teacher.classes.includes(examClass)
    );
    examSubjects = [...new Set(relevantTeachers.flatMap(teacher => teacher.subjects || []))];
  } catch (error) {
    console.warn('Could not get teacher subjects, using default subjects:', error);
    // Fallback to default subjects
    examSubjects = [
      'Mathematics', 'English', 'Kiswahili', 'Chemistry', 
      'Physics', 'Biology', 'History', 'Geography', 'CRE', 
      'Business Studies', 'Computer Studies'
    ];
  }
  
  // If no subjects found from teachers, use defaults
  if (examSubjects.length === 0) {
    examSubjects = [
      'Mathematics', 'English', 'Kiswahili', 'Chemistry', 
      'Physics', 'Biology', 'History', 'Geography', 'CRE', 
      'Business Studies', 'Computer Studies'
    ];
  }
  
  // Check if we're on the junior page by looking at the document title or URL
  const isJuniorPage = document.title.includes('Junior') || window.location.pathname.includes('junior');
  const isPrimaryPage = document.title.includes('Primary') || window.location.pathname.includes('primary');
  
  // Create exam object
  const exam = {
    name: examName,
    type: examType,
    term: examTerm,
    year: examYear,
    // For 844 system, use classes array instead of single class
    classes: [examClass],
    // Use subjects from teachers or defaults
    subjects: examSubjects,
    status: 'Pending'
  };
  
  // Set level property for junior and primary systems
  if (isJuniorPage) {
    exam.level = 'junior';
  } else if (isPrimaryPage) {
    exam.level = 'primary';
  }
  
  // Add integrated exam settings if applicable
  if (examType === 'integrated' || examType === 'cbs') {
    const integratedTotalMarks = document.getElementById('integratedTotalMarks').value;
    exam.totalMarks = integratedTotalMarks;
  }
  
  // For CBS (Continuous Assessment) exams, mark as SBA + Exam type
  if (examType === 'cbs') {
    exam.isCbsExam = true; // Flag to indicate this is a CBC assessment
  }
  
  try {
    // Save exam using DataStoreWrapper
    const savedExam = DataStoreWrapper.addExam(exam);
    console.log('Exam saved:', savedExam);
    
    // Close modal and show success message
    closeModal('examModal');
    showAlert('Exam created successfully!', 'success');
    
    // Refresh exams table
    if (typeof loadExamsTable === 'function') {
      loadExamsTable();
    }
    
    // For junior/primary systems, also refresh the exam table display
    if (typeof examRenderTable === 'function') {
      examRenderTable();
    } else {
      console.warn('No exam table refresh function available');
    }
    
    // Refresh exam selects in other sections
    if (typeof loadExamsIntoSelects === 'function') {
      loadExamsIntoSelects();
    }
    if (typeof ResultsManager !== 'undefined' && typeof ResultsManager.populateExamSelect === 'function') {
      ResultsManager.populateExamSelect();
    }
    
    // Also update the all exams display
    if (typeof showAllExams === 'function') {
      setTimeout(showAllExams, 500);
    }
    
    // Refresh the all exams display after a short delay
    setTimeout(() => {
      if (typeof showAllExams === 'function') {
        showAllExams();
      }
      
      // For junior/primary systems, also refresh the exam table display
      if (typeof examRenderTable === 'function') {
        examRenderTable();
      }
    }, 1000);
  } catch (error) {
    console.error('Error saving exam:', error);
    showAlert('Error creating exam: ' + error.message, 'error');
  }
}
