function editStudent(id) {
  const student = DataStoreWrapper.getStudents().find(s => s.id === id);
  if (!student) return;

  // Set the form to edit mode
  document.getElementById('formTitle').textContent = 'Edit Student';
  document.getElementById('editIndex').value = id;
  
  // Fill the form with student data
  // Handle both firstName/lastName and name formats
  if (student.firstName) {
    document.getElementById('studentFirstName').value = student.firstName;
  } else if (student.name) {
    // Split name into first and last name if stored as single name
    const nameParts = student.name.split(' ');
    document.getElementById('studentFirstName').value = nameParts[0] || '';
    document.getElementById('studentLastName').value = nameParts.slice(1).join(' ') || '';
  } else {
    document.getElementById('studentFirstName').value = '';
  }
  
  if (student.lastName) {
    document.getElementById('studentLastName').value = student.lastName;
  } else if (!student.firstName && student.name) {
    // If we only had name, lastName was already set above
    const nameParts = student.name.split(' ');
    document.getElementById('studentFirstName').value = nameParts[0] || '';
    document.getElementById('studentLastName').value = nameParts.slice(1).join(' ') || '';
  } else {
    document.getElementById('studentLastName').value = '';
  }
  
  document.getElementById('studentAdmNo').value = student.admNo || '';
  document.getElementById('studentUpi').value = student.upi || '';
  document.getElementById('studentClass').value = student.class || '';
  document.getElementById('stream').value = student.stream || '';
  document.getElementById('studentGender').value = student.gender || '';
  document.getElementById('studentDob').value = student.dob || '';
  document.getElementById('studentKcpeMarks').value = student.kcpeMarks || '';
  document.getElementById('studentParentContact').value = student.parentContact || '';

  // Handle subjects selection
  // Clear all checkboxes first
  document.querySelectorAll('input[name="subjects"]').forEach(cb => {
    cb.checked = false;
  });
  
  // Check the ones that were previously selected
  if (student.subjects && Array.isArray(student.subjects)) {
    student.subjects.forEach(subject => {
      const checkbox = document.querySelector(`input[name="subjects"][value="${subject}"]`);
      if (checkbox) checkbox.checked = true;
    });
  }

  // Show the modal
  document.getElementById('studentFormModal').style.display = 'block';
}

// Function to show the student form modal for adding a new student
function showStudentForm() {
  // Set the form to add mode
  document.getElementById('formTitle').textContent = 'Admit New Student';
  document.getElementById('editIndex').value = '';
  
  // Reset the form
  document.getElementById('studentForm').reset();
  
  // Populate subjects grid
  populateSubjectsGrid();
  
  // Show the modal
  document.getElementById('studentFormModal').style.display = 'block';
}

// Function to close the student form modal
function closeStudentForm() {
  document.getElementById('studentFormModal').style.display = 'none';
  document.getElementById('studentForm').reset();
  document.getElementById('editIndex').value = '';
}

function addStudentForm(event) {
  event.preventDefault();

  const editIndex = document.getElementById('editIndex').value;
  
  // Check if we're on the junior page by looking at the document title or URL
  const isJuniorPage = document.title.includes('Junior') || window.location.pathname.includes('junior');
  
  const student = {
    firstName: document.getElementById('studentFirstName').value.trim(),
    lastName: document.getElementById('studentLastName').value.trim(),
    admNo: document.getElementById('studentAdmNo').value.trim(),
    upi: document.getElementById('studentUpi').value.trim(),
    class: document.getElementById('studentClass').value,
    stream: document.getElementById('stream').value,
    gender: document.getElementById('studentGender').value,
    dob: document.getElementById('studentDob').value,
    kcpeMarks: document.getElementById('studentKcpeMarks').value,
    parentContact: document.getElementById('studentParentContact').value
  };
  
  // For junior system, we need to also set the 'name' property for compatibility
  if (isJuniorPage) {
    student.name = `${student.firstName} ${student.lastName}`.trim();
    // Map properties to match junior system expectations
    student.adm = student.admNo;  // Use 'adm' instead of 'admNo' for junior
    student.level = 'junior';     // Set level for junior system
  }

  // Get selected subjects
  const selectedSubjects = Array.from(document.querySelectorAll('input[name="subjects"]:checked'))
    .map(cb => cb.value);
  student.subjects = selectedSubjects;

  if (!student.firstName || !student.admNo) {
    showAlert('Please fill all required fields.', 'error');
    return;
  }

  if (editIndex) {
    // Update existing student
    // For junior system, we need to also set the 'name' property for compatibility
    if (isJuniorPage) {
      student.name = `${student.firstName} ${student.lastName}`.trim();
      // Map properties to match junior system expectations
      student.adm = student.admNo;  // Use 'adm' instead of 'admNo' for junior
      student.level = 'junior';     // Set level for junior system
    }
    DataStoreWrapper.updateStudent(editIndex, student);
    showAlert('Student updated successfully.', 'success');
    
    // Get the original student data to check for changes
    const originalStudent = DataStoreWrapper.getStudents().find(s => s.id === editIndex);
    
    // If class or stream or subjects changed, update mark entries
    if (originalStudent && 
        (originalStudent.class !== student.class || 
         originalStudent.stream !== student.stream ||
         JSON.stringify(originalStudent.subjects) !== JSON.stringify(student.subjects))) {
      updateMarkEntriesForStudent(editIndex, originalStudent, student);
    }
    
    // Refresh both UI systems
    if (typeof loadStudentsTable === 'function') {
      loadStudentsTable();
    }
    if (typeof studentRenderTable === 'function') {
      studentRenderTable();
    }
  } else {
    // Add new student
    const newStudent = DataStoreWrapper.addStudent(student);
    showAlert('Student added successfully.', 'success');
    
    // Create mark entries for this student (use the returned student object which has an ID)
    createMarkEntriesForStudent(newStudent);
  }
  
  loadStudentsTable();
  
  // For junior/primary systems, also refresh the student table display
  if (typeof studentRenderTable === 'function') {
    studentRenderTable();
  }
  
  document.getElementById('studentForm').reset();
  closeStudentForm();
  
  // ALSO REFRESH MY CLASS DATA IF THE STUDENT IS IN A CLASS BEING VIEWED
  try {
    // Try to refresh My Class data if on that page
    if (typeof loadMyClassData === 'function' && document.getElementById('myClassPage') && 
        document.getElementById('myClassPage').classList.contains('active')) {
      loadMyClassData();
    }
  } catch (e) {
    console.log('Could not refresh My Class data:', e);
  }
}

// Function to populate subjects grid (called when showing student form)
function populateSubjectsGrid() {
  const container = document.getElementById('subjectsSelection');
  if (!container) return;
  
  // Check if we're on the junior page by looking at the document title or URL
  const isJuniorPage = document.title.includes('Junior') || window.location.pathname.includes('junior');
  
  let subjects = [];
  
  if (isJuniorPage) {
    // Use CBC subjects for junior secondary
    subjects = [
      // Core CBC Subjects
      { name: 'English', type: 'Core', compulsory: true },
      { name: 'Kiswahili', type: 'Core', compulsory: true },
      { name: 'Mathematics', type: 'Core', compulsory: true },
      { name: 'Integrated Science', type: 'Core', compulsory: true },
      { name: 'Social Studies', type: 'Core', compulsory: true },
      { name: 'Religious Education', type: 'Core', compulsory: true },
      { name: 'Pre-Technical Studies', type: 'Core', compulsory: true },
      
      // Elective CBC Subjects
      { name: 'Computer Science / ICT', type: 'Elective', compulsory: false },
      { name: 'Music', type: 'Elective', compulsory: false },
      { name: 'Art and Design', type: 'Elective', compulsory: false },
      { name: 'Agriculture', type: 'Elective', compulsory: false },
      { name: 'Business Studies', type: 'Elective', compulsory: false }
    ];
  } else {
    // Use 8-4-4 system subjects for other levels
    subjects = [
      // Group I: Core Subjects
      { name: 'English', code: '101', compulsory: true },
      { name: 'Kiswahili', code: '102', compulsory: true },
      { name: 'Mathematics', code: '121', compulsory: true },
      { name: 'Chemistry', code: '233', compulsory: true },
      
      // Group II: Sciences
      { name: 'Biology', code: '231', compulsory: false },
      { name: 'Physics', code: '232', compulsory: false },
      
      // Group III: Humanities
      { name: 'History and Government', code: '311', compulsory: false },
      { name: 'Geography', code: '312', compulsory: false },
      { name: 'CRE', code: '313', compulsory: false },
      { name: 'Islamic Religious Education', code: '314', compulsory: false },
      { name: 'Hindu Religious Education', code: '315', compulsory: false },
      
      // Group IV: Technical Subjects
      { name: 'Home Science', code: '441', compulsory: false },
      { name: 'Art and Design', code: '442', compulsory: false },
      { name: 'Agriculture', code: '443', compulsory: false },
      { name: 'Woodwork', code: '444', compulsory: false },
      { name: 'Metalwork', code: '445', compulsory: false },
      { name: 'Building Construction', code: '446', compulsory: false },
      { name: 'Power Mechanics', code: '447', compulsory: false },
      { name: 'Electricity', code: '448', compulsory: false },
      { name: 'Drawing and Design', code: '449', compulsory: false },
      { name: 'Aviation Technology', code: '450', compulsory: false },
      { name: 'Computer Studies', code: '451', compulsory: false },
      
      // Group V: Foreign Languages and Others
      { name: 'French', code: '501', compulsory: false },
      { name: 'German', code: '502', compulsory: false },
      { name: 'Arabic', code: '503', compulsory: false },
      { name: 'Sign Language', code: '504', compulsory: false },
      { name: 'Music', code: '511', compulsory: false },
      { name: 'Business Studies', code: '565', compulsory: false }
    ];
  }
  
  // Generate checkboxes for each subject
  container.innerHTML = subjects.map(subject => `
    <div class="subject-option">
      <input type="checkbox" id="subject_${subject.name.replace(/\s+/g, '_')}" 
             name="subjects" value="${subject.name}" 
             ${subject.compulsory ? 'checked disabled' : ''}>
      <label for="subject_${subject.name.replace(/\s+/g, '_')}">${subject.name}</label>
      ${subject.compulsory ? '<span class="compulsory">(Compulsory)</span>' : ''}
      ${subject.type ? `<span class="subject-type">(${subject.type})</span>` : ''}
    </div>
  `).join('');
}

// ------------------------------
// Update Mark Entries for Edited Student
// ------------------------------
function updateMarkEntriesForStudent(studentId, originalStudent, updatedStudent) {
  const marks = DataStoreWrapper.getMarks();
  let updatedCount = 0;
  
  // Update existing mark entries with new class/stream info
  marks.forEach(mark => {
    if (mark.studentId === studentId) {
      mark.class = updatedStudent.class;
      mark.stream = updatedStudent.stream;
      updatedCount++;
    }
  });
  
  // Save updated marks
  if (updatedCount > 0) {
    // The marks are already updated in the 'marks' array, which came from DataStoreWrapper
    // So we need to update each mark individually through the DataStoreWrapper
    marks.forEach(mark => {
      if (mark.studentId === studentId) {
        DataStoreWrapper.updateMark(mark.id, mark);
      }
    });
    console.log(`Updated ${updatedCount} mark entries for student ${updatedStudent.firstName} ${updatedStudent.lastName}`);
  }
  
  // If subjects changed, we might need to add or remove mark entries
  if (JSON.stringify(originalStudent.subjects) !== JSON.stringify(updatedStudent.subjects)) {
    handleSubjectChangesForStudent(studentId, originalStudent, updatedStudent);
  }
}

// ------------------------------
// Handle Subject Changes for Student
// ------------------------------
function handleSubjectChangesForStudent(studentId, originalStudent, updatedStudent) {
  const originalSubjects = originalStudent.subjects || [];
  const updatedSubjects = updatedStudent.subjects || [];
  
  // Find subjects that were removed
  const removedSubjects = originalSubjects.filter(subject => !updatedSubjects.includes(subject));
  
  // Find subjects that were added
  const addedSubjects = updatedSubjects.filter(subject => !originalSubjects.includes(subject));
  
  // Remove mark entries for removed subjects
  if (removedSubjects.length > 0) {
    const marks = DataStoreWrapper.getMarks();
    // Remove mark entries for removed subjects
    marks.forEach(mark => {
      if (mark.studentId === studentId && removedSubjects.includes(mark.subject)) {
        DataStoreWrapper.removeMark(mark.id);
      }
    });
    // Use appropriate name format for logging
    const studentDisplayName = updatedStudent.name || `${updatedStudent.firstName || ''} ${updatedStudent.lastName || ''}`.trim();
    console.log(`Removed mark entries for ${removedSubjects.length} subjects for student ${studentDisplayName}`);
  }
  
  // Add mark entries for added subjects
  if (addedSubjects.length > 0) {
    const exams = DataStoreWrapper.getExams().filter(e => e.class === updatedStudent.class);
    let entriesCreated = 0;
    
    exams.forEach(exam => {
      addedSubjects.forEach(subject => {
        const markEntry = {
          exam: exam.name,
          class: updatedStudent.class,
          stream: updatedStudent.stream,
          subject: subject,
          studentId: studentId,
          studentName: `${updatedStudent.firstName} ${updatedStudent.lastName}`,
          marks: '' // Empty string to indicate no marks entered yet
        };
        
        DataStoreWrapper.addMark(markEntry);
        entriesCreated++;
      });
    });
    
    if (entriesCreated > 0) {
      // Use appropriate name format for logging
      const studentDisplayName = updatedStudent.name || `${updatedStudent.firstName || ''} ${updatedStudent.lastName || ''}`.trim();
      console.log(`Created ${entriesCreated} mark entries for new subjects for student ${studentDisplayName}`);
    }
  }
}

// ------------------------------
// Create Mark Entries for New Student
// ------------------------------
function createMarkEntriesForStudent(student) {
  const exams = DataStoreWrapper.getExams();
  let entriesCreated = 0;
  
  exams.forEach(exam => {
    // Only create entries for exams in the same class as the student
    if (exam.class === student.class) {
      // Get existing marks to avoid duplicates
      const existingMarks = DataStoreWrapper.getMarks();
      
      // Create mark entries for each subject the student is taking
      if (student.subjects && Array.isArray(student.subjects)) {
        student.subjects.forEach(subject => {
          // Check if mark entry already exists
          const exists = existingMarks.some(m => 
            m.exam === exam.name && 
            m.studentId === student.id && 
            m.subject === subject
          );
          
          if (!exists) {
            // Determine student name based on available properties
            const studentName = student.name || `${student.firstName || ''} ${student.lastName || ''}`.trim();
            
            const markEntry = {
              exam: exam.name,
              class: student.class,
              stream: student.stream,
              subject: subject,
              studentId: student.id,
              studentName: studentName,
              marks: '' // Empty string to indicate no marks entered yet
            };
            
            DataStoreWrapper.addMark(markEntry);
            entriesCreated++;
          }
        });
      }
    }
  });
  
  if (entriesCreated > 0) {
    // Use appropriate name format for logging
    const studentDisplayName = student.name || `${student.firstName || ''} ${student.lastName || ''}`.trim();
    showAlert(`Created ${entriesCreated} mark entries for new student ${studentDisplayName}`, 'success');
    console.log(`Created ${entriesCreated} mark entries for new student ${studentDisplayName}`);
  }
}

// ------------------------------
// Load Students Table
// ------------------------------
function loadStudentsTable() {
  const body = document.getElementById('studentsTableBody');
  if (!body) return;

  const students = DataStoreWrapper.getStudents();
  if (students.length === 0) {
    body.innerHTML = `<tr><td colspan="10">No students found. Admit your first student!</td></tr>`;
    return;
  }

  body.innerHTML = students.map((student, i) => `
    <tr>
      <td>${student.admNo || student.adm || ''}</td>
      <td>${student.upi || ''}</td>
      <td>${student.firstName ? (student.firstName + ' ' + (student.lastName || '')) : (student.name || '')}</td>
      <td>${student.class || ''}</td>
      <td>${student.dob || ''}</td>
      <td>${student.stream || ''}</td>
      <td>${student.kcpeMarks || ''}</td>
      <td>${student.parentContact || ''}</td>
      <td>${(student.subjects || []).join(', ')}</td>
      <td>
        <button class="btn-icon" onclick="editStudent('${student.id}')" title="Edit">
          <i class="fas fa-edit"></i>
        </button>
        <button class="btn-icon danger" onclick="deleteStudent('${student.id}')" title="Delete">
          <i class="fas fa-trash"></i>
        </button>
      </td>
    </tr>
  `).join('');
}

// ------------------------------
// Delete Student
// ------------------------------
function deleteStudent(id) {
  if (confirm('Are you sure you want to delete this student? This action cannot be undone.')) {
    DataStoreWrapper.removeStudent(id);
    
    // Refresh both UI systems
    if (typeof loadStudentsTable === 'function') {
      loadStudentsTable();
    }
    if (typeof studentRenderTable === 'function') {
      studentRenderTable();
    }
    
    showAlert('Student deleted successfully.', 'success');
    
    // ALSO REFRESH MY CLASS DATA IF VIEWING THAT CLASS
    try {
      if (typeof loadMyClassData === 'function' && document.getElementById('myClassPage') && 
          document.getElementById('myClassPage').classList.contains('active')) {
        loadMyClassData();
      }
    } catch (e) {
      console.log('Could not refresh My Class data:', e);
    }
  }
}