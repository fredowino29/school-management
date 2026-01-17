/* ========================================
   DATAMANAGER MODULE
   LocalStorage Data Controller
   Handles Students, Teachers, Exams, Marks
======================================== */

const DataManager = (() => {
  const KEYS = {
    STUDENTS: 'studentsData',
    TEACHERS: 'teachersData',
    EXAMS: 'examsData',
    MARKS: 'marksData',
    SUBJECT_TEACHERS: 'subjectTeachersData'  // Added for subject-teacher assignments
  };

  // Generic getters/savers
  function getData(key) {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  }
  function saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
  }

  // ID generator
  function generateId(prefix) {
    return `${prefix}-${Math.floor(Math.random() * 90000 + 10000)}`;
  }

  // Generic getAll method
  function getAll(key) {
    switch(key) {
      case 'STUDENTS':
        return getStudents();
      case 'TEACHERS':
        return getTeachers();
      case 'EXAMS':
        return getExams();
      case 'MARKS':
        return getMarks();
      case 'SUBJECT_TEACHERS':
        return getSubjectTeachers();
      default:
        return getData(key);
    }
  }

  // Generic saveAll method
  function saveAll(key, data) {
    const keyMap = {
      'STUDENTS': KEYS.STUDENTS,
      'TEACHERS': KEYS.TEACHERS,
      'EXAMS': KEYS.EXAMS,
      'MARKS': KEYS.MARKS,
      'SUBJECT_TEACHERS': KEYS.SUBJECT_TEACHERS
    };
    
    const storageKey = keyMap[key] || key;
    saveData(storageKey, data);
  }

  // Students
  function getStudents() {
    // Normalized student objects expected to have:
    // id, firstName, lastName, admNo, class (or className), stream, gender
    return getData(KEYS.STUDENTS).map(s => {
      if (!s.class && s.className) s.class = s.className;
      if (!s.className && s.class) s.className = s.class;
      return s;
    });
  }
  function addStudent(student) {
    const students = getStudents();
    student.id = generateId('STD');
    students.push(student);
    saveData(KEYS.STUDENTS, students);
    return student; // Return the student with the ID
  }
  function updateStudent(id, updatedData) {
    const students = getStudents();
    const i = students.findIndex(s => s.id === id);
    if (i !== -1) {
      students[i] = { ...students[i], ...updatedData };
      saveData(KEYS.STUDENTS, students);
    }
  }
  function deleteStudent(id) {
    const students = getStudents().filter(s => s.id !== id);
    saveData(KEYS.STUDENTS, students);
  }

  // Teachers
  function getTeachers() {
    return getData(KEYS.TEACHERS);
  }
  function addTeacher(teacher) {
    const teachers = getTeachers();
    teacher.id = generateId('TCH');
    teachers.push(teacher);
    saveData(KEYS.TEACHERS, teachers);
    return teacher;
  }
  function updateTeacher(id, updatedData) {
    const teachers = getTeachers();
    const i = teachers.findIndex(t => t.id === id);
    if (i !== -1) {
      teachers[i] = { ...teachers[i], ...updatedData };
      saveData(KEYS.TEACHERS, teachers);
    }
  }
  function deleteTeacher(id) {
    const teachers = getTeachers().filter(t => t.id !== id);
    saveData(KEYS.TEACHERS, teachers);
  }

  // Subject-Teacher Assignments
  function getSubjectTeachers() {
    return getData(KEYS.SUBJECT_TEACHERS);
  }
  
  function addSubjectTeacher(subjectTeacher) {
    const subjectTeachers = getSubjectTeachers();
    subjectTeacher.id = generateId('ST');
    subjectTeachers.push(subjectTeacher);
    saveData(KEYS.SUBJECT_TEACHERS, subjectTeachers);
    return subjectTeacher;
  }
  
  function updateSubjectTeacher(id, updatedData) {
    const subjectTeachers = getSubjectTeachers();
    const i = subjectTeachers.findIndex(st => st.id === id);
    if (i !== -1) {
      subjectTeachers[i] = { ...subjectTeachers[i], ...updatedData };
      saveData(KEYS.SUBJECT_TEACHERS, subjectTeachers);
    }
  }
  
  function deleteSubjectTeacher(id) {
    const subjectTeachers = getSubjectTeachers().filter(st => st.id !== id);
    saveData(KEYS.SUBJECT_TEACHERS, subjectTeachers);
  }
  
  // Get teacher assigned to a specific subject for a class
  function getTeacherForSubject(className, subjectName) {
    const subjectTeachers = getSubjectTeachers();
    const assignment = subjectTeachers.find(st => 
      st.className === className && st.subjectName === subjectName);
    
    if (assignment) {
      const teachers = getTeachers();
      const teacher = teachers.find(t => t.id === assignment.teacherId);
      return teacher ? teacher.name : 'Not Assigned';
    }
    
    return 'Not Assigned';
  }

  // Exams
  function getExams() {
    const exams = getData(KEYS.EXAMS);
    console.log('DataManager.getExams() called, returning:', exams);
    // Ensure each exam has a subjects array
    return exams.map(exam => {
      if (!exam.subjects) {
        // Default subjects for the 8-4-4 system
        exam.subjects = [
          'Mathematics', 'English', 'Kiswahili', 'Chemistry', 
          'Physics', 'Biology', 'History', 'Geography', 'CRE', 
          'Business Studies', 'Computer Studies'
        ];
      }
      return exam;
    });
  }

  function addExam(exam) {
    const exams = getExams();
    exam.id = generateId('EXM');
    exam.status = exam.status || 'Pending';
    exams.push(exam);
    console.log('Adding exam to DataManager:', exam);
    console.log('Current exams list:', exams);
    saveData(KEYS.EXAMS, exams);
    console.log('Exams saved to localStorage');
    return exam; // Return the exam with the ID
  }

  function updateExamStatus(id, status) {
    const exams = getExams();
    const idx = exams.findIndex(e => e.id === id);
    if (idx !== -1) {
      exams[idx].status = status;
      saveData(KEYS.EXAMS, exams);
    }
  }
  function deleteExam(id) {
    const exams = getExams().filter(e => e.id !== id);
    saveData(KEYS.EXAMS, exams);
  }

  // Marks
  // Expected mark object shape:
  // { id?, examId (or exam), exam?, class (or className), stream, subject, studentId, studentName, marks (number) }
  function getMarks() {
    const marks = getData(KEYS.MARKS).map(m => {
      // normalize old keys
      if (m.className && !m.class) m.class = m.className;
      if (m.examId && !m.exam) m.exam = m.examId;
      // Ensure subjectId is set
      if (m.subject && !m.subjectId) m.subjectId = m.subject;
      return m;
    });
    console.log('Retrieved marks:', marks);
    return marks;
  }

  // Add or update a single mark entry (idempotent)
  function addOrUpdateMark(markEntry) {
    const marks = getMarks();
    // Normalize property names for search
    const examKey = markEntry.exam || markEntry.examId;
    const classKey = markEntry.class || markEntry.className;
    const subjectKey = markEntry.subject || markEntry.subjectId;
    
    console.log('Searching for existing mark with:', {examKey, studentId: markEntry.studentId, subject: subjectKey});
    
    const existingIdx = marks.findIndex(m =>
      (m.exam === examKey || m.examId === examKey) &&
      (m.studentId === markEntry.studentId) &&
      (m.subject === subjectKey || m.subjectId === subjectKey)
    );
    
    console.log('Existing mark index:', existingIdx);

    const normalized = {
      id: markEntry.id || generateId('MRK'),
      exam: examKey,
      examId: examKey,
      class: classKey,
      className: classKey,
      stream: markEntry.stream,
      subject: subjectKey,
      subjectId: subjectKey,
      studentId: markEntry.studentId,
      studentName: markEntry.studentName || '',
      marks: typeof markEntry.marks !== 'undefined' ? Number(markEntry.marks) : (markEntry.score ? Number(markEntry.score) : null)
    };
    
    console.log('Normalized mark entry:', normalized);

    if (existingIdx !== -1) {
      marks[existingIdx] = { ...marks[existingIdx], ...normalized };
      console.log('Updated existing mark');
    } else {
      marks.push(normalized);
      console.log('Added new mark');
    }

    saveData(KEYS.MARKS, marks);
    console.log('Saved marks count:', marks.length);
    return normalized;
  }

  // Add a single mark entry (alias for backward compatibility)
  function addMark(markEntry) {
    return addOrUpdateMark(markEntry);
  }

  function deleteMarksByFilter(filterFn) {
    const marks = getMarks().filter(m => !filterFn(m));
    saveData(KEYS.MARKS, marks);
  }

  // Utilities
  function clearAllData() {
    Object.values(KEYS).forEach(k => localStorage.removeItem(k));
  }

  function loadAllData() {
    return {
      students: getStudents(),
      teachers: getTeachers(),
      exams: getExams(),
      marks: getMarks()
    };
  }

  return {
    loadAllData,
    getStudents, addStudent, updateStudent, deleteStudent,
    getTeachers, addTeacher, updateTeacher, deleteTeacher,
    getExams, addExam, updateExamStatus, deleteExam,
    getMarks, addOrUpdateMark, addMark, deleteMarksByFilter,
    // Added subject-teacher functions
    getSubjectTeachers, addSubjectTeacher, updateSubjectTeacher, deleteSubjectTeacher,
    getTeacherForSubject,
    // Added getAll function
    getAll,
    saveAll,
    clearAllData
  };
})();