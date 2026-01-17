/* ========================================
   TEACHER MANAGEMENT MODULE
======================================== */

// Function to load and display teachers in the teachers table
function loadTeachersTable() {
  const body = document.getElementById('teachersTableBody');
  if (!body) return;

  const teachers = DataStoreWrapper.getTeachers();
  if (teachers.length === 0) {
    body.innerHTML = `<tr><td colspan="8">No teachers found.</td></tr>`;
    return;
  }

  body.innerHTML = teachers.map(t => `
    <tr>
      <td>${t.tscNumber || ''}</td>
      <td>${t.name || ''}</td>
      <td>${t.phone || ''}</td>
      <td>${t.email || ''}</td>
      <td>${(t.subjects || []).join(', ') || ''}</td>
      <td>${(t.classes || []).join(', ') || ''}</td>
      <td>${t.role || ''}</td>
      <td>
        <button class="btn-icon" onclick="editTeacher('${t.id}')" title="Edit">
          <i class="fas fa-edit"></i>
        </button>
        <button class="btn-icon danger" onclick="deleteTeacher('${t.id}')" title="Delete">
          <i class="fas fa-trash"></i>
        </button>
      </td>
    </tr>
  `).join('');
}

// Function to show the teacher form
function showTeacherForm() {
  document.getElementById('teacherModalTitle').textContent = 'Add Teacher';
  document.getElementById('teacherForm').reset();
  document.getElementById('editIndex').value = '';
  
  // Populate subjects and classes grids
  populateTeacherSubjectsGrid();
  populateTeacherClassesGrid();
  
  showModal('teacherModal');
}

// Function to populate subjects grid in teacher form
function populateTeacherSubjectsGrid() {
  const container = document.getElementById('teacherSubjectsSelection');
  if (!container) return;
  
  // Define the subjects for the 8-4-4 system
  const subjects = [
    'English', 'Kiswahili', 'Mathematics', 'Chemistry', 'Physics', 'Biology',
    'History', 'Geography', 'CRE', 'Islamic Religious Education', 'Hindu Religious Education', 'Business Studies', 'Computer Studies'
  ];
  
  // Generate checkboxes for each subject
  container.innerHTML = subjects.map(subject => `
    <div class="subject-option">
      <input type="checkbox" id="teacher_subject_${subject.replace(/\s+/g, '_')}" 
             name="teacherSubjects" value="${subject}">
      <label for="teacher_subject_${subject.replace(/\s+/g, '_')}">${subject}</label>
    </div>
  `).join('');
}

// Function to populate classes grid in teacher form
function populateTeacherClassesGrid() {
  const container = document.getElementById('teacherClassesSelection');
  if (!container) return;
  
  // Define the classes
  const classes = ['Form 1', 'Form 2', 'Form 3', 'Form 4'];
  
  // Generate checkboxes for each class
  container.innerHTML = classes.map(className => `
    <div class="class-option">
      <input type="checkbox" id="teacher_class_${className.replace(/\s+/g, '_')}" 
             name="teacherClasses" value="${className}">
      <label for="teacher_class_${className.replace(/\s+/g, '_')}">${className}</label>
    </div>
  `).join('');
}

// Function to add or update a teacher
function addTeacherForm(event) {
  event.preventDefault();

  const editIndex = document.getElementById('editIndex').value;
  
  // Get all form values
  const teacher = {
    tscNumber: document.getElementById('tscNumber').value.trim(),
    name: document.getElementById('teacherName').value.trim(),
    email: document.getElementById('teacherEmail').value.trim(),
    phone: document.getElementById('teacherPhone').value.trim(),
    pin: document.getElementById('teacherPin').value.trim(),
    password: document.getElementById('teacherPassword').value,
    role: document.getElementById('teacherRole').value
  };

  // Get selected subjects and classes
  const selectedSubjects = Array.from(document.querySelectorAll('input[name="teacherSubjects"]:checked'))
    .map(cb => cb.value);
  const selectedClasses = Array.from(document.querySelectorAll('input[name="teacherClasses"]:checked'))
    .map(cb => cb.value);
    
  teacher.subjects = selectedSubjects;
  teacher.classes = selectedClasses;

  // Validate required fields
  if (!teacher.tscNumber || !teacher.name || !teacher.email || !teacher.phone || 
      !teacher.pin || !teacher.password || !teacher.role) {
    showAlert('Please fill in all required fields.', 'error');
    return;
  }

  // Validate PIN is 4 digits
  if (!/^\d{4}$/.test(teacher.pin)) {
    showAlert('PIN must be exactly 4 digits.', 'error');
    return;
  }

  if (editIndex) {
    // Update existing teacher
    DataStoreWrapper.updateTeacher(editIndex, teacher);
    showAlert('Teacher updated successfully.', 'success');
  } else {
    // Add teacher using DataManager
    DataStoreWrapper.addTeacher(teacher);
    showAlert('Teacher added successfully.', 'success');
  }
  
  // Refresh teachers table
  loadTeachersTable();
  
  // Reset form and close modal
  document.getElementById('teacherForm').reset();
  closeModal('teacherModal');
  
  // Update exams with teacher subjects
  setTimeout(populateExamsWithTeachersSubjects, 500);
}

// Function to edit a teacher
function editTeacher(id) {
  const teacher = DataStoreWrapper.getTeachers().find(t => t.id === id);
  if (!teacher) return;

  // Set the form to edit mode
  document.getElementById('teacherModalTitle').textContent = 'Edit Teacher';
  document.getElementById('editIndex').value = id;
  
  // Fill the form with teacher data
  document.getElementById('tscNumber').value = teacher.tscNumber || '';
  document.getElementById('teacherName').value = teacher.name || '';
  document.getElementById('teacherEmail').value = teacher.email || '';
  document.getElementById('teacherPhone').value = teacher.phone || '';
  document.getElementById('teacherPin').value = teacher.pin || '';
  document.getElementById('teacherPassword').value = teacher.password || '';
  document.getElementById('teacherRole').value = teacher.role || '';

  // Handle subjects selection
  // Clear all checkboxes first
  document.querySelectorAll('input[name="teacherSubjects"]').forEach(cb => {
    cb.checked = false;
  });
  document.querySelectorAll('input[name="teacherClasses"]').forEach(cb => {
    cb.checked = false;
  });
  
  // Check the ones that were previously selected
  if (teacher.subjects && Array.isArray(teacher.subjects)) {
    teacher.subjects.forEach(subject => {
      const checkbox = document.querySelector(`input[name="teacherSubjects"][value="${subject}"]`);
      if (checkbox) checkbox.checked = true;
    });
  }
  
  if (teacher.classes && Array.isArray(teacher.classes)) {
    teacher.classes.forEach(className => {
      const checkbox = document.querySelector(`input[name="teacherClasses"][value="${className}"]`);
      if (checkbox) checkbox.checked = true;
    });
  }

  // Show the modal
  showModal('teacherModal');
}

// Function to delete a teacher
function deleteTeacher(id) {
  if (confirm('Are you sure you want to delete this teacher?')) {
    DataStoreWrapper.removeTeacher(id);
    loadTeachersTable();
    showAlert('Teacher deleted successfully.', 'success');
  }
}

// Function to automatically populate exams with teachers' subjects
function populateExamsWithTeachersSubjects() {
  try {
    // Get all teachers and exams
    const teachers = DataStoreWrapper.getTeachers();
    const exams = DataStoreWrapper.getExams();
    
    // For each exam, ensure it has all subjects taught by teachers in that class
    exams.forEach(exam => {
      // Get teachers who teach in the classes for this exam
      const examClasses = exam.classes || [];
      const relevantTeachers = teachers.filter(teacher => 
        teacher.classes && teacher.classes.some(cls => examClasses.includes(cls))
      );
      
      // Get all unique subjects taught by these teachers
      const teacherSubjects = [...new Set(relevantTeachers.flatMap(teacher => teacher.subjects || []))];
      
      // Merge with existing exam subjects
      const existingSubjects = exam.subjects || [];
      const allSubjects = [...new Set([...existingSubjects, ...teacherSubjects])];
      
      // Update exam if subjects have changed
      if (JSON.stringify(existingSubjects.sort()) !== JSON.stringify(allSubjects.sort())) {
        DataStoreWrapper.updateExam(exam.id, { subjects: allSubjects });
      }
    });
  } catch (error) {
    console.error('Error populating exams with teachers subjects:', error);
  }
}

// Call this function when teachers are loaded or updated
document.addEventListener('DOMContentLoaded', function() {
  // Set up an interval to periodically update exams with teachers' subjects
  setInterval(populateExamsWithTeachersSubjects, 30000); // Every 30 seconds
});