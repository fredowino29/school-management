/* =====================================================
   REPORT MANAGER MODULE (Enhanced)
   Dynamic Report Forms, Merit List, Charts & Analysis
   Theme: Blue, Green & Yellow
===================================================== */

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
   1. CBC SUBJECTS (Primary Level)
================================ */

const CBC_PRIMARY_SUBJECTS = [
  { code: "ENG", name: "English", type: "Core" },
  { code: "KIS", name: "Kiswahili", type: "Core" },
  { code: "MAT", name: "Mathematics", type: "Core" },
  { code: "SCI", name: "Integrated Science", type: "Core" },
  { code: "SST", name: "Social Studies", type: "Core" },
  { code: "REL", name: "Religious Education", type: "Core" },
  { code: "ART", name: "Creative Arts", type: "Core" },
  { code: "PE", name: "Physical Education", type: "Core" },
  { code: "MUSIC", name: "Music", type: "Core" }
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


(function() {

// ========== GLOBAL SETTINGS ==========
let SCHOOL_INFO = {
  name: "Heritage",
  logo: "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgdmlld0JveD0iMCAwIDEwMCAxMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CiAgPHJlY3Qgd2lkdGg9IjEwMCIgaGVpZ2h0PSIxMDAiIHJ4PSIxMCIgZmlsbD0iIzEwYjk4MSIvPgogIDx0ZXh0IHg9IjUwIiB5PSI1NSIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjMwIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSJ3aGl0ZSI+U2Nob29sPC90ZXh0Pgo8L3N2Zz4K", // Default school logo
  address: "",
  phone: "",
  email: ""
};

// ====== AUTO CONFIGURABLE DATES ======
let TERM_DATES = {
  closing: "25/10/2025",
  opening: "06/01/2026"
};

// Load school settings from localStorage if available
function loadSchoolSettings() {
  try {
    console.log('Loading school settings...'); // Debug log
    
    // First try to load from the consolidated schoolSettings object
    const settingsJson = localStorage.getItem('schoolSettings');
    console.log('School settings JSON:', settingsJson); // Debug log
    
    // Also log individual settings for debugging
    console.log('Individual settings:');
    console.log('  schoolName:', localStorage.getItem('schoolName'));
    console.log('  schoolPhone:', localStorage.getItem('schoolPhone'));
    console.log('  schoolAddress:', localStorage.getItem('schoolAddress'));
    console.log('  schoolEmail:', localStorage.getItem('schoolEmail'));
    
    if (settingsJson) {
      const settings = JSON.parse(settingsJson);
      console.log('Parsed school settings:', settings); // Debug log
      
      if (settings) {
        SCHOOL_INFO.name = settings.name || SCHOOL_INFO.name;
        SCHOOL_INFO.logo = settings.logo || SCHOOL_INFO.logo;
        SCHOOL_INFO.address = settings.address || SCHOOL_INFO.address;
        SCHOOL_INFO.phone = settings.phone || SCHOOL_INFO.phone;
        SCHOOL_INFO.email = settings.email || SCHOOL_INFO.email;
        console.log('Updated SCHOOL_INFO from schoolSettings object:', SCHOOL_INFO); // Debug log
      }
    } else {
      // Fallback: try to load individual settings
      console.log('No consolidated schoolSettings found, trying individual settings...');
      const schoolName = localStorage.getItem('schoolName') || 'Heritage';
      const schoolPhone = localStorage.getItem('schoolPhone') || '';
      const schoolAddress = localStorage.getItem('schoolAddress') || '';
      const schoolEmail = localStorage.getItem('schoolEmail') || '';
      const schoolLogo = localStorage.getItem('schoolLogo') || 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgdmlld0JveD0iMCAwIDEwMCAxMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CiAgPHJlY3Qgd2lkdGg9IjEwMCIgaGVpZ2h0PSIxMDAiIHJ4PSIxMCIgZmlsbD0iIzEwYjk4MSIvPgogIDx0ZXh0IHg9IjUwIiB5PSI1NSIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjMwIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSJ3aGl0ZSI+U2Nob29sPC90ZXh0Pgo8L3N2Zz4K';
      
      SCHOOL_INFO.name = schoolName;
      SCHOOL_INFO.phone = schoolPhone;
      SCHOOL_INFO.address = schoolAddress;
      SCHOOL_INFO.email = schoolEmail;
      SCHOOL_INFO.logo = schoolLogo;
      
      console.log('Updated SCHOOL_INFO from individual settings:', SCHOOL_INFO); // Debug log
    }
  } catch (e) {
    console.warn('Failed to load school settings:', e);
  }
}

// ====== SUBJECT SHORTCODES ======
// Define subjects in the correct order with their codes
const SUBJECTS = {
  // Group I: Core Subjects
  // English - Code: 101
  ENG: "English",
  // Kiswahili - Code: 102
  KIS: "Kiswahili",
  // Mathematics - Code: 121
  MAT: "Mathematics",
  
  // Group II: Sciences
  // Biology - Code: 231
  BIO: "Biology",
  // Physics - Code: 232
  PHY: "Physics",
  // Chemistry - Code: 233
  CHE: "Chemistry",
  
  // Group III: Humanities
  // History and Government - Code: 311
  HIS: "History and Government",
  // Geography - Code: 312
  GEO: "Geography",
  // CRE - Code: 313
  CRE: "CRE",
  // Islamic Religious Education (IRE) - Code: 314
  IRE: "Islamic Religious Education",
  // Hindu Religious Education (HRE) - Code: 315
  HRE: "Hindu Religious Education",
  
  // Group IV: Technical Subjects
  // Home Science - Code: 441
  HOM: "Home Science",
  // Art and Design - Code: 442
  ART: "Art and Design",
  // Agriculture - Code: 443
  AGR: "Agriculture",
  // Woodwork - Code: 444
  WOO: "Woodwork",
  // Metalwork - Code: 445
  MET: "Metalwork",
  // Building Construction - Code: 446
  BUI: "Building Construction",
  // Power Mechanics - Code: 447
  POW: "Power Mechanics",
  // Electricity - Code: 448
  ELE: "Electricity",
  // Drawing and Design - Code: 449
  DRA: "Drawing and Design",
  // Aviation Technology - Code: 450
  AVI: "Aviation Technology",
  // Computer Studies - Code: 451
  COM: "Computer Studies",
  
  // Group V: Foreign Languages and Others
  // French - Code: 501
  FRE: "French",
  // German - Code: 502
  GER: "German",
  // Arabic - Code: 503
  ARA: "Arabic",
  // Sign Language - Code: 504
  SIG: "Sign Language",
  // Music - Code: 511
  MUS: "Music",
  // Business Studies - Code: 565
  BUS: "Business Studies"
};

// Function to get subjects with their codes in the correct order
function getSubjectsWithCodes() {
  return [
    // Group I: Core Subjects
    { code: '101', shortCode: 'ENG', name: 'English' },
    { code: '102', shortCode: 'KIS', name: 'Kiswahili' },
    { code: '121', shortCode: 'MAT', name: 'Mathematics' },
    
    // Group II: Sciences
    { code: '231', shortCode: 'BIO', name: 'Biology' },
    { code: '232', shortCode: 'PHY', name: 'Physics' },
    { code: '233', shortCode: 'CHE', name: 'Chemistry' },
    
    // Group III: Humanities
    { code: '311', shortCode: 'HIS', name: 'History and Government' },
    { code: '312', shortCode: 'GEO', name: 'Geography' },
    { code: '313', shortCode: 'CRE', name: 'CRE' },
    { code: '314', shortCode: 'IRE', name: 'Islamic Religiousious Education' },
    { code: '315', shortCode: 'HRE', name: 'Hindu Religious Education' },
    
    // Group IV: Technical Subjects
    { code: '441', shortCode: 'HOM', name: 'Home Science' },
    { code: '442', shortCode: 'ART', name: 'Art and Design' },
    { code: '443', shortCode: 'AGR', name: 'Agriculture' },
    { code: '444', shortCode: 'WOO', name: 'Woodwork' },
    { code: '445', shortCode: 'MET', name: 'Metalwork' },
    { code: '446', shortCode: 'BUI', name: 'Building Construction' },
    { code: '447', shortCode: 'POW', name: 'Power Mechanics' },
    { code: '448', shortCode: 'ELE', name: 'Electricity' },
    { code: '449', shortCode: 'DRA', name: 'Drawing and Design' },
    { code: '450', shortCode: 'AVI', name: 'Aviation Technology' },
    { code: '451', shortCode: 'COM', name: 'Computer Studies' },
    
    // Group V: Foreign Languages and Others
    { code: '501', shortCode: 'FRE', name: 'French' },
    { code: '502', shortCode: 'GER', name: 'German' },
    { code: '503', shortCode: 'ARA', name: 'Arabic' },
    { code: '504', shortCode: 'SIG', name: 'Sign Language' },
    { code: '511', shortCode: 'MUS', name: 'Music' },
    { code: '565', shortCode: 'BUS', name: 'Business Studies' }
  ];
}

// ====== GRADE SCALE ======
function getGrade(mark) {
  // Ensure mark is a valid number
  const numericMark = parseFloat(mark);
  if (isNaN(numericMark)) return "X";
  
  if (numericMark >= 80) return "A";
  if (numericMark >= 75) return "A-";
  if (numericMark >= 70) return "B+";
  if (numericMark >= 65) return "B";
  if (numericMark >= 60) return "B-";
  if (numericMark >= 55) return "C+";
  if (numericMark >= 50) return "C";
  if (numericMark >= 45) return "C-";
  if (numericMark >= 40) return "D+";
  if (numericMark >= 35) return "D";
  if (numericMark >= 30) return "D-";
  if (numericMark >= 1) return "E";
  return "X";
}

function getComment(grade) {
  const comments = {
    "A": "Excellent work!",
    "A-": "Very Good",
    "B+": "Good Progress",
    "B": "Well Done",
    "B-": "Fairly Good",
    "C+": "Keep Improving",
    "C": "Average",
    "C-": "Needs More Effort",
    "D+": "Below Average",
    "D": "Work Harder",
    "D-": "Weak",
    "E": "Poor",
    "X": "Not Done"
  };
  return comments[grade] || "";
}

// ====== INITIALIZATION ======
function initReportManager() {
  console.log('=== INIT REPORT MANAGER FUNCTION CALLED ===');
  
  try {
    // Load school settings
    loadSchoolSettings();
    
    // Check if we have data, if not create sample data
    createSampleDataIfNoneExists();
    
    // Populate exam and class selects
    populateReportSelects();
    
    // Add event listeners to refresh selects when data changes
    window.addEventListener('storage', function(e) {
      if (e.key === 'examsData' || e.key === 'studentsData') {
        populateReportSelects();
      }
      
      // Reload school settings if they change
      if (e.key === 'schoolSettings') {
        loadSchoolSettings();
      }
    });
    
    // Listen for custom event from settingsManager
    window.addEventListener('schoolSettingsUpdated', function(e) {
      console.log('Received schoolSettingsUpdated event:', e.detail);
      loadSchoolSettings();
    });
    
    console.log('=== INIT REPORT MANAGER FUNCTION COMPLETED ===');
  } catch (error) {
    console.error('Error initializing Report Manager:', error);
  }
}

// ====== CREATE SAMPLE DATA IF NONE EXISTS ======
function createSampleDataIfNoneExists() {
  try {
    console.log('=== CREATE SAMPLE DATA FUNCTION CALLED ===');
    // Check if we have exams
    const exams = DataStoreWrapper.getExams();
    console.log('Current exams:', exams);
    if (!exams || exams.length === 0) {
      console.log('No exams found, creating sample exam');
      // Create a sample exam
      const newExam = DataStoreWrapper.addExam({
        name: "End Term 1",
        type: "Term",
        term: "Term 1",
        year: "2025",
        class: "Form 1",
        status: "Completed"
      });
      console.log('Created sample exam:', newExam);
      
      // Verify it was saved
      const updatedExams = DataStoreWrapper.getExams();
      console.log('Exams after creation:', updatedExams);
    }
    
    // Check if we have students
    const students = DataStoreWrapper.getStudents();
    console.log('Current students:', students);
    if (!students || students.length === 0) {
      console.log('No students found, creating sample student');
      // Create a sample student
      const newStudent = DataStoreWrapper.addStudent({
        firstName: "John",
        lastName: "Owino",
        admNo: "ADM001",
        class: "Form 1",
        stream: "North",
        gender: "Male",
        kcpeMarks: "350"
      });
      console.log('Created sample student:', newStudent);
    }
    
    // Check if we have teachers
    const teachers = DataStoreWrapper.getTeachers();
    console.log('Current teachers:', teachers);
    if (!teachers || teachers.length === 0) {
      console.log('No teachers found, creating sample teacher');
      // Create a sample teacher
      const newTeacher = DataStoreWrapper.addTeacher({
        name: "Jane Smith",
        tscNo: "TSC123",
        subjects: ["Mathematics", "Physics"],
        class: "Form 1",
        stream: "North"
      });
      console.log('Created sample teacher:', newTeacher);
    }
  } catch (error) {
    console.error('Error creating sample data:', error);
  }
}

// ====== PREPARE REPORT FILTERS ======
function prepareReportFilters() {
  console.log('Preparing report filters'); // Debug log
  // This function is called when the reports page is initialized
  populateReportSelects();
}

// ====== POPULATE SELECTS ======
function populateReportSelects() {
  console.log('=== POPULATE REPORT SELECTS FUNCTION CALLED ===');
  
  // Check if DataManager is available
  if (typeof DataStoreWrapper === 'undefined') {
    console.error('DataManager is not available');
    return;
  }
  
  const examSelect = document.getElementById("reportExamSelect");
  const classSelect = document.getElementById("reportClassSelect");
  
  console.log('Exam select element:', examSelect);
  console.log('Class select element:', classSelect);
  
  if (!examSelect || !classSelect) {
    console.log('Select elements not found');
    return;
  }
  
  try {
    // Debug: Check what's in localStorage
    console.log('LocalStorage examsData:', localStorage.getItem('examsData'));
    console.log('LocalStorage studentsData:', localStorage.getItem('studentsData'));
    
    // Populate exams
    const exams = DataStoreWrapper.getExams();
    console.log('Exams data from DataStoreWrapper:', exams);
    
    // Clear existing options but keep the default one
    examSelect.innerHTML = '<option value="">Select Exam</option>';
    
    if (exams && exams.length > 0) {
      console.log('Populating', exams.length, 'exams');
      exams.forEach((exam, index) => {
        console.log('Processing exam', index, ':', exam);
        
        // Validate exam object - more thorough validation
        if (!exam || typeof exam !== 'object') {
          console.warn('Invalid exam object at index', index, ':', exam);
          return;
        }
        
        // Check if exam has required properties
        if (!exam.name) {
          console.warn('Exam missing name property:', exam);
          return;
        }
        
        // Create option element
        const option = document.createElement("option");
        option.value = exam.name; // Use name as value
        
        // Create display text with fallbacks
        const yearText = exam.year || exam.term || 'N/A';
        option.textContent = `${exam.name} (${yearText})`;
        
        console.log('Adding option:', option.textContent, 'with value:', option.value);
        examSelect.appendChild(option);
      });
      console.log('Exams populated successfully');
    } else {
      console.log('No exams found in DataStoreWrapper');
    }
    
    // Populate classes
    const students = DataStoreWrapper.getStudents();
    console.log('Students data from DataStoreWrapper:', students);
    
    // Clear existing options but keep the default one
    classSelect.innerHTML = '<option value="">Select Class</option>';
    
    if (students && students.length > 0) {
      const classes = [...new Set(students.map(s => {
        // Handle different possible class property names
        return s.class || s.className || 'Unknown';
      }))].sort().filter(c => c !== 'Unknown');
      
      if (classes && classes.length > 0) {
        classes.forEach(className => {
          const option = document.createElement("option");
          option.value = className;
          option.textContent = className;
          classSelect.appendChild(option);
        });
        console.log('Classes populated successfully:', classes);
      } else {
        console.log('No valid classes found');
      }
    } else {
      console.log('No students found in DataStoreWrapper');
    }
    
    console.log('=== POPULATE REPORT SELECTS FUNCTION COMPLETED ===');
  } catch (error) {
    console.error('Error populating report selects:', error);
    examSelect.innerHTML = '<option value="">Error loading exams</option>';
    classSelect.innerHTML = '<option value="">Error loading classes</option>';
  }
}

// ====== GENERATE REPORT FORM FOR ALL STUDENTS ======
function generateReportForm() {
  console.log('Generating report form'); // Debug log
  
  // Check if DataManager is available
  if (typeof DataStoreWrapper === 'undefined') {
    alert("Data manager is not available. Please refresh the page.");
    return;
  }
  
  const examSelect = document.getElementById("reportExamSelect");
  const classSelect = document.getElementById("reportClassSelect");
  const streamSelect = document.getElementById("reportStreamSelect");
  
  if (!examSelect || !classSelect) {
    alert("Report form elements not found.");
    return;
  }
  
  const examName = examSelect.value;
  const className = classSelect.value;
  const streamName = streamSelect ? streamSelect.value : '';
  
  console.log('Selected exam:', examName, 'Selected class:', className, 'Selected stream:', streamName); // Debug log
  
  if (!examName || !className) {
    alert("Please select both exam and class");
    return;
  }
  
  try {
    // Get all students in the class and stream
    const students = DataStoreWrapper.getStudents();
    console.log('All students:', students); // Debug log
    
    // Filter students by class and optionally by stream - case insensitive and trim whitespace
    let classStudents = students.filter(s => (s.class || '').trim().toLowerCase() === className.toLowerCase());
    if (streamName) {
      classStudents = classStudents.filter(s => (s.stream || '').trim().toLowerCase() === streamName.toLowerCase());
    }
    
    console.log('Class students:', classStudents); // Debug log
    
    if (classStudents.length === 0) {
      alert("No students found in the selected class" + (streamName ? " and stream" : ""));
      return;
    }
    
    // Generate reports for all students
    const container = document.getElementById("reportContainer");
    if (!container) {
      alert("Report container not found.");
      return;
    }
    
    container.innerHTML = '<h3 style="text-align: center;">Generating Reports...</h3>';
    
    // Generate all reports
    let reportsHTML = '';
    classStudents.forEach((student, index) => {
      // Generate the report card
      let reportHTML = generateStudentReportHTML(student, examName, students);
      
      // For the last student, remove page-break-after to prevent empty page
      if (index === classStudents.length - 1) {
        // Remove page-break-after for the last report
        reportHTML = reportHTML.replace('page-break-after: always;', 'page-break-after: auto;');
      }
      
      reportsHTML += reportHTML;
    });
    
    container.innerHTML = reportsHTML;
  } catch (error) {
    console.error('Error generating report form:', error);
    alert("Error generating reports. Please check the console for details.");
  }
}

// ====== GENERATE SINGLE STUDENT REPORT HTML ======
function generateStudentReportHTML(student, examName, allStudents) {
  // Get data from DataManager
  const marksData = DataStoreWrapper.getMarks();
  const teachers = DataStoreWrapper.getTeachers();
  
  // Get all marks for this student in this exam
  const allMarks = marksData
    .filter(m => m.studentId === student.id && m.exam === examName);
  
  // Determine if this is a junior or primary level (for CBC)
  const isJunior = (student.class || '').toLowerCase().includes('grade') && 
                  parseInt((student.class || '').replace(/[^0-9]/g, '')) >= 7 && 
                  parseInt((student.class || '').replace(/[^0-9]/g, '')) <= 9;
  const isPrimary = (student.class || '').toLowerCase().includes('grade') && 
                   parseInt((student.class || '').replace(/[^0-9]/g, '')) <= 6;
  
  // Debug: Log all marks for this student
  console.log('All marks for student:', student.firstName, student.lastName, allMarks);

  let subjectRows = "";
  let meanMark = 0;
  let meanGrade = "";
  let totalMarks = 0;
  let pathway = "";
  
  if (isJunior || isPrimary) {
    // For CBC system, calculate grades using SBA and Exam scores
    const cbcMarks = allMarks.map(m => {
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
    
    // Calculate total and mean marks
    const totalFinalScore = cbcMarks.reduce((a, m) => a + (m.finalScore || 0), 0);
    meanMark = cbcMarks.length > 0 ? (totalFinalScore / cbcMarks.length).toFixed(2) : 0;
    
    // Calculate pathway for junior level
    if (isJunior) {
      pathway = suggestPathway(cbcMarks);
    }
    
    // Generate subject rows for CBC report
    cbcMarks.slice(0, 15).forEach(m => {
      const teacher = getTeacherName(m.subject, teachers);
      
      // Find subject code
      const subjectList = isJunior ? CBC_SUBJECTS : CBC_PRIMARY_SUBJECTS;
      const subjectInfo = subjectList.find(s => s.name === m.subject);
      const subjectCode = subjectInfo ? subjectInfo.code : '';
      
      subjectRows += `
        <tr>
          <td style="border: 1px solid #aaa; padding: 1px; text-align: center; font-size: 11px;">${subjectCode}</td>
          <td style="border: 1px solid #aaa; padding: 1px; text-align: left; font-size: 11px;">${m.subject}</td>
          <td style="border: 1px solid #aaa; padding: 1px; text-align: center; font-size: 11px;">${m.sba !== undefined ? m.sba : m.marks} | ${m.exam !== undefined ? m.exam : m.marks} | ${m.finalScore}</td>
          <td style="border: 1px solid #aaa; padding: 1px; text-align: center; font-size: 11px;">${m.grade} (${m.level})</td>
          <td style="border: 1px solid #aaa; padding: 1px; text-align: left; font-size: 11px;">${teacher}</td>
        </tr>
      `;
    });
    
    meanGrade = getCBCGrade(parseFloat(meanMark) || 0);
    meanGrade = meanGrade ? meanGrade.code : 'N/A';
    totalMarks = totalFinalScore;
  } else {
    // For non-CBC system, use original logic
    // Define compulsory subjects (based on Kenyan curriculum)
    // Also include common variations for better matching
    const compulsorySubjects = [
      'Mathematics', 'Maths',
      'English', 'English Language',
      'Kiswahili', 'Swahili',
      'Chemistry', 'Chem'
    ];  
    // Separate compulsory and optional subjects (using more precise matching)
    const compulsoryMarks = allMarks.filter(m => {
      return compulsorySubjects.some(subject => {
        const subjectLower = m.subject.toLowerCase();
        const compSubjectLower = subject.toLowerCase();
        // Exact match or contains match
        return subjectLower === compSubjectLower || subjectLower.includes(compSubjectLower);
      });
    });
    
    const optionalMarks = allMarks.filter(m => {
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
    // Always use exactly the 4 compulsory subjects plus 3 best optional subjects
    
    // Ensure we have exactly 4 compulsory subjects (take first 4 if more)
    const exactly4Compulsory = compulsoryMarks.slice(0, 4);
    
    // Take top 3 optional subjects
    const exactly3Optional = topOptionalMarks.slice(0, 3);
    
    // Combine them
    const selectedMarks = [...exactly4Compulsory, ...exactly3Optional];
    
    // Debug information for student
    if (student.firstName === 'Ummy') {
      console.log('Student:', student.firstName, student.lastName);
      console.log('All compulsory marks:', compulsoryMarks);
      console.log('Exactly 4 compulsory marks:', exactly4Compulsory);
      console.log('Top optional marks:', topOptionalMarks);
      console.log('Exactly 3 optional marks:', exactly3Optional);
      console.log('Selected marks:', selectedMarks);
      console.log('Compulsory marks sum:', exactly4Compulsory.reduce((sum, m) => sum + (parseFloat(m.marks) || 0), 0));
      console.log('Optional marks sum:', exactly3Optional.reduce((sum, m) => sum + (parseFloat(m.marks) || 0), 0));
      console.log('Selected marks sum:', selectedMarks.reduce((sum, m) => sum + (parseFloat(m.marks) || 0), 0));
    }
    
    // Calculate totals using only the selected 7 subjects for calculation
    // Display all subjects taken by the student (not just the 7 used for calculation)
    // Limit to first 15 subjects to prevent table from getting too long
    allMarks.slice(0, 15).forEach(m => {
      const grade = getGrade(m.marks);
      const teacher = getTeacherName(m.subject, teachers);
      
      // Find subject code
      const allSubjectsWithCodes = getSubjectsWithCodes();
      const subjectInfo = allSubjectsWithCodes.find(s => s.name === m.subject);
      const subjectCode = subjectInfo ? subjectInfo.code : '';
      const subjectShortCode = subjectInfo ? subjectInfo.shortCode : '';
      
      subjectRows += `
        <tr>
          <td style="border: 1px solid #aaa; padding: 1px; text-align: center; font-size: 11px;">${subjectCode}</td>
          <td style="border: 1px solid #aaa; padding: 1px; text-align: left; font-size: 11px;">${m.subject}</td>
          <td style="border: 1px solid #aaa; padding: 1px; text-align: center; font-size: 11px;">${m.marks} ${grade}</td>
          <td style="border: 1px solid #aaa; padding: 1px; text-align: left; font-size: 11px;">${getComment(grade)}</td>
          <td style="border: 1px solid #aaa; padding: 1px; text-align: left; font-size: 11px;">${teacher}</td>
        </tr>
      `;
    });

    // Calculate mean mark based on exactly 7 subjects (4 compulsory + 3 best optional)
    // Ensure we have at least the compulsory subjects
    if (compulsoryMarks.length < 4) {
      console.warn('Student missing some compulsory subjects');
    }
    
    // Use exactly 7 subjects for calculation (or less if student has less than 7 subjects)
    const marksForCalculation = selectedMarks.length > 0 ? selectedMarks : allMarks.slice(0, 7);
    
    // Calculate mean mark as sum of marks divided by number of subjects (max 7)
    const totalMarksSum = marksForCalculation.length > 0 ? 
      marksForCalculation.reduce((sum, m) => sum + (parseFloat(m.marks) || 0), 0) : 0;
    
    // Mean mark is total marks divided by 7 (or by actual number of subjects if less than 7)
    meanMark = marksForCalculation.length > 0 ? 
      (totalMarksSum / marksForCalculation.length).toFixed(2) : 0;
      
    meanGrade = getGrade(parseFloat(meanMark) || 0);
    
    totalMarks = totalMarksSum;
  }
  
  const kcpeMarks = student.kcpeMarks || "-";
  
  // Get positions
  const classPosition = getPosition(student, examName, "class", allStudents, marksData);
  const streamPosition = getPosition(student, examName, "stream", allStudents, marksData);


  return `
  <div class="report-card" id="student-report-${student.id}" style="width: 170mm; height: 250mm; margin: 0 auto; padding: 8mm; box-sizing: border-box; background: white; font-size: 11px; position: relative; page-break-after: always; box-shadow: none;">
    <div class="header" style="text-align: center; margin-bottom: 6px; padding-bottom: 6px; border-bottom: 1px solid #0077cc;">
      <div style="display: flex; align-items: center; justify-content: center; gap: 10px;">
        <img src="${SCHOOL_INFO.logo}" class="logo" style="height: 70px; width: 70px; object-fit: contain;"/>
      <div>
        <h2 style="margin: 0; font-size: 18px; color: #0077cc; text-align: center;">${SCHOOL_INFO.name}</h2>
        <p style="margin: 2px 0; font-size: 11px;">${SCHOOL_INFO.address} | ${SCHOOL_INFO.phone}</p>
        <p style="margin: 2px 0; font-size: 11px;">${SCHOOL_INFO.email}</p>
      </div>
      </div>
    </div>
    
    <!-- Student Information and Stats in Three Columns -->
    <div class="student-info-container" style="display: flex; gap: 10px; margin: 10px 0; padding: 8px; background-color: #e3f2fd; border-radius: 4px; font-size: 12px;">
      <div class="info-column" style="flex: 0.8;">
        <p style="margin: 3px 0; font-size: 12px;"><b>Name:</b> ${student.firstName} ${student.lastName}</p>
        <p style="margin: 3px 0; font-size: 12px;"><b>Adm No:</b> ${student.admNo}</p>
        <p style="margin: 3px 0; font-size: 12px;"><b>KCPE Marks:</b> ${kcpeMarks}</p>
      </div>
      <div class="info-column" style="flex: 1;">
        <p style="margin: 3px 0; font-size: 12px;"><b>Class:</b> ${student.class} ${student.stream || ""}</p>
        <p style="margin: 3px 0; font-size: 12px;"><b>Exam:</b> ${examName}</p>
        <p style="margin: 3px 0; font-size: 12px;"><b>Total Marks:</b> ${totalMarks}</p>
      </div>
      <div class="info-column" style="flex: 0.8;">
        <p style="margin: 3px 0; font-size: 12px;"><b>Mean Mark:</b> ${meanMark}</p>
        <p style="margin: 3px 0; font-size: 12px;"><b>Mean Grade:</b> ${meanGrade}</p>
        <p style="margin: 3px 0; font-size: 12px;"><b>Position:</b> ${classPosition} (Class) / ${streamPosition} (Stream)</p>
        ${pathway ? '<p style="margin: 3px 0; font-size: 12px;"><b>Pathway:</b> ' + pathway + '</p>' : ''}
      </div>
    </div>
    
    <!-- Separator between student info and table -->
    <div style="height: 15px; border-bottom: 2px solid #0077cc; margin: 10px 0;"></div>
    
    <table class="report-table" style="width: 100%; border-collapse: collapse; margin: 10px 0; font-size: 12px; max-height: 40mm; overflow: hidden;">
      <thead>
        <tr style="background:#0077cc;color:white; font-size: 12px;">
          <th style="border: 1px solid #aaa; padding: 1px; text-align: center; width: 10%">Code</th>
          <th style="border: 1px solid #aaa; padding: 1px; text-align: center; width: 25%">Subject</th>
          ${isJunior || isPrimary ? 
            '<th style="border: 1px solid #aaa; padding: 1px; text-align: center; width: 15%">SBA | Exam | Final</th><th style="border: 1px solid #aaa; padding: 1px; text-align: center; width: 15%">Grade (Level)</th>' : 
            '<th style="border: 1px solid #aaa; padding: 1px; text-align: center; width: 15%">Marks (Grade)</th><th style="border: 1px solid #aaa; padding: 1px; text-align: center; width: 30%">Comment</th>'
          }
          <th style="border: 1px solid #aaa; padding: 1px; text-align: center; width: 20%">Teacher</th>
        </tr>
      </thead>
      <tbody>${subjectRows || "<tr><td colspan='5' style='border: 1px solid #aaa; padding: 1px; text-align: center;'>No marks available</td></tr>"}</tbody>
    </table>
    ${(allMarks.length > 15) ? '<p style="font-size: 9px; text-align: center; margin: 1px 0;">Note: Only first 15 subjects shown. Additional subjects not displayed due to space constraints.</p>' : ''}

    <!-- Static Charts for Student Performance -->
    <div class="performance-charts" style="margin: 6px 0; padding: 3px; background-color: #f0f8ff; border-radius: 4px; font-size: 10px;">
      <div style="display: flex; gap: 5px; margin: 3px 0;">
        <div style="flex: 1;">
          <h3 style="margin: 2px 0; color: #0077cc; text-align: center; border-bottom: 1px solid #0077cc; padding-bottom: 1px; font-size: 11px;">Performance Per Subject</h3>
          <div id="subjectPerformanceChart-${student.id}" style="min-height: 200px; margin: 3px 0; position: relative;">
            ${generateSubjectPerformanceChart(allMarks)}
          </div>
        </div>
        
        <div style="flex: 1;">
          <h3 style="margin: 2px 0; color: #0077cc; text-align: center; border-bottom: 1px solid #0077cc; padding-bottom: 1px; font-size: 11px;">Progress Record</h3>
          <div id="progressChart-${student.id}" style="height: 200px; margin: 3px 0; position: relative;">
            ${generateProgressChart(student, examName, marksData)}
          </div>
        </div>
      </div>
    </div>

    <div class="comments" style="margin: 3px 0; padding: 2px; background-color: #e8f5e9; border-radius: 2px; font-size: 10px;">
      <p style="margin: 1px 0;"><b>Class Teacher's Comment:</b> ${autoClassTeacherComment(meanGrade)}</p>
      <p style="margin: 1px 0;"><b>Principal's Comment:</b> ${autoPrincipalComment(meanGrade)}</p>
    </div>

    <div class="footer" style="margin-top: 35px; padding-top: 2px; border-top: 1px solid #0077cc; font-size: 10px;">
      <div style="display: flex; justify-content: space-between; margin-top: 6px;">
        <div style="text-align: center; width: 40%;">
          <div>_______________________________</div>
          <div>Class Teacher's Signature</div>
        </div>
        <div style="text-align: center; width: 50%;">
          <div>________________________________________________</div>
          <div>Principal's Signature</div>
        </div>
      </div>
    </div>
  </div>
  `;
}

// ====== HELPER FUNCTIONS ======
function gradeToPoints(grade) {
  // Handle invalid or undefined grades
  if (!grade || typeof grade !== 'string') return 0;
  
  // For CBC grades (KJSEA system)
  if (['EE1', 'EE2', 'ME1', 'ME2', 'AE1', 'AE2', 'BE1', 'BE2'].includes(grade)) {
    const cbcMap = {
      "EE1": 8, "EE2": 7, "ME1": 6, "ME2": 5,
      "AE1": 4, "AE2": 3, "BE1": 2, "BE2": 1
    };
    return cbcMap[grade] || 0;
  }
  
  // For traditional grades
  const traditionalMap = {
    "A":12,"A-":11,"B+":10,"B":9,"B-":8,"C+":7,"C":6,"C-":5,
    "D+":4,"D":3,"D-":2,"E":1,"X":0
  };
  return traditionalMap[grade] || 0;
}

// ====== CHART GENERATION FUNCTIONS ======
function generateSubjectPerformanceChart(marks) {
  if (!marks || marks.length === 0) return '<div style="text-align: center; color: #666; padding: 8px; font-size: 12px;">No data available for chart</div>';
  
  // Sort marks by subject name for consistent display
  const sortedMarks = [...marks].sort((a, b) => a.subject.localeCompare(b.subject));
  
  // Create professional horizontal bars for each subject
  let chartHTML = '<div style="padding: 8px; background: #f9f9f9; border-radius: 4px; height: 100%; box-sizing: border-box;">';
  
  sortedMarks.forEach((mark, index) => {
    let displayScore = mark.marks;
    let grade;
    
    // Check if this is a CBC mark (with SBA and Exam)
    if (mark.sba !== undefined && mark.exam !== undefined) {
      // For CBC, calculate final score from SBA and Exam
      const finalScore = calculateFinalScore(mark.sba, mark.exam);
      displayScore = finalScore;
      const gradeInfo = getCBCGrade(finalScore);
      grade = gradeInfo ? gradeInfo.code : 'N/A';
    } else {
      // For traditional system, use the existing marks
      grade = getGrade(mark.marks);
    }
    
    const width = (displayScore / 100) * 100; // Scale to 100% width (out of 100)
    
    // Professional color scheme based on grade (for both traditional and CBC)
    let barColor = '#2E7D32'; // Dark green for high grades
    if (grade === 'A' || grade === 'EE1' || grade === 'EE2') barColor = '#2E7D32'; // High grades
    else if (grade === 'A-' || grade === 'B+' || grade === 'ME1' || grade === 'ME2') barColor = '#1565C0'; // Medium-high grades
    else if (grade === 'B' || grade === 'B-' || grade === 'C+' || grade === 'AE1' || grade === 'AE2') barColor = '#EF6C00'; // Medium grades
    else if (grade === 'C' || grade === 'C-' || grade === 'D+' || grade === 'BE1' || grade === 'BE2') barColor = '#FF8F00'; // Lower grades
    else if (grade.startsWith('D') || grade === 'E') barColor = '#C62828'; // Lowest grades
    
    chartHTML += `
      <div style="display: flex; align-items: center; margin: 3px 0;">
        <div style="width: 25%; font-size: 10px; text-align: left; padding-right: 6px; font-weight: 500;">${mark.subject.substring(0, 12)}</div>
        <div style="width: 55%; height: 14px; background: #eee; border-radius: 7px; position: relative; overflow: hidden; box-shadow: inset 0 1px 2px rgba(0,0,0,0.1);">
          <div style="background: linear-gradient(90deg, ${barColor}, ${lightenColor(barColor, 20)}); height: 100%; width: ${width}%; border-radius: 7px; transition: width 0.3s ease;"></div>
          <div style="position: absolute; right: 4px; top: 50%; transform: translateY(-50%); font-size: 9px; font-weight: bold; color: #333; text-shadow: 0 0 1px rgba(255,255,255,0.8);">${displayScore}</div>
        </div>
        <div style="width: 20%; font-size: 10px; text-align: center; padding-left: 6px; font-weight: 600; color: ${barColor};">${grade}</div>
      </div>
    `;
  });
  
  chartHTML += '</div>';
  return chartHTML;
}

// Helper function to lighten colors
function lightenColor(color, percent) {
  // Remove # if present
  color = color.replace('#', '');
  
  // Parse RGB values
  let r = parseInt(color.substring(0, 2), 16);
  let g = parseInt(color.substring(2, 4), 16);
  let b = parseInt(color.substring(4, 6), 16);
  
  // Lighten each component
  r = Math.min(255, r + Math.round((255 - r) * (percent / 100)));
  g = Math.min(255, g + Math.round((255 - g) * (percent / 100)));
  b = Math.min(255, b + Math.round((255 - b) * (percent / 100)));
  
  // Convert back to hex
  return '#' + [r, g, b].map(x => x.toString(16).padStart(2, '0')).join('');
}

function generateProgressChart(student, currentExam, allMarks) {
  // Get all exams for this student
  const studentMarks = allMarks.filter(m => m.studentId === student.id);
  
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
  
  if (exams.length === 0) return '<div style="text-align: center; color: #666; padding: 10px; font-size: 13px;">No progress data available</div>';
  
  // Create professional line chart (fixed scale to 100)
  let chartHTML = '<div style="height: 160px; padding: 8px; background: #f9f9f9; border-radius: 4px; position: relative;">';
  
  // Create grid lines with professional styling
  chartHTML += '<div style="position: absolute; top: 0; left: 25px; right: 0; bottom: 25px;">';
  for (let i = 0; i <= 5; i++) {
    const top = (i * 20) + '%';
    chartHTML += `<div style="position: absolute; top: ${top}; left: 0; right: 0; height: 1px; background: #e0e0e0;"></div>`;
  }
  chartHTML += '</div>';
  
  // Create points and lines with professional styling
  if (exams.length > 0) {
    chartHTML += '<div style="position: absolute; top: 0; left: 25px; right: 0; bottom: 25px; overflow: hidden;">';
    
    // Points with improved styling
    exams.forEach((exam, index) => {
      const x = (index / (exams.length - 1 || 1)) * 100;
      const y = 100 - (exam.average / 100) * 100; // Fixed scale to 100
      
      chartHTML += `
        <div style="position: absolute; left: ${x}%; top: ${y}%; width: 8px; height: 8px; background: #1565C0; border: 2px solid white; border-radius: 50%; transform: translate(-50%, -50%); box-shadow: 0 1px 3px rgba(0,0,0,0.3);"></div>
      `;
      
      // Lines between points with improved styling
      if (index < exams.length - 1) {
        const nextExam = exams[index + 1];
        const nextX = ((index + 1) / (exams.length - 1 || 1)) * 100;
        const nextY = 100 - (nextExam.average / 100) * 100; // Fixed scale to 100
        
        // Calculate line properties
        const length = Math.sqrt(Math.pow(nextX - x, 2) + Math.pow(nextY - y, 2));
        const angle = Math.atan2(nextY - y, nextX - x) * 180 / Math.PI;
        
        chartHTML += `
          <div style="position: absolute; left: ${x}%; top: ${y}%; width: ${length}%; height: 3px; background: #1565C0; transform: translate(-50%, -50%) rotate(${angle}deg); transform-origin: 0 0; border-radius: 2px;"></div>
        `;
      }
    });
    
    chartHTML += '</div>';
    
    // X-axis labels with improved styling
    chartHTML += '<div style="position: absolute; bottom: 0; left: 25px; right: 0; height: 25px; display: flex; justify-content: space-between; font-size: 10px; color: #555;">';
    exams.forEach((exam, index) => {
      const x = (index / (exams.length - 1 || 1)) * 100;
      chartHTML += `
        <div style="position: absolute; left: ${x}%; transform: translateX(-50%); text-align: center; width: 50px; overflow: hidden; text-overflow: ellipsis;">${exam.name.substring(0, 8)}</div>
      `;
    });
    chartHTML += '</div>';
    
    // Y-axis labels (fixed to 100) with improved styling
    chartHTML += '<div style="position: absolute; top: 0; left: 0; bottom: 25px; width: 25px; display: flex; flex-direction: column; justify-content: space-between; font-size: 10px; text-align: right; padding-right: 5px; color: #555;">';
    for (let i = 0; i <= 5; i++) {
      const value = 100 - (i * 20); // Fixed scale from 100 to 0
      chartHTML += `
        <div>${value}</div>
      `;
    }
    chartHTML += '</div>';
  }
  
  chartHTML += '</div>';
  return chartHTML;
}

function getTeacherName(subject, teachers) {
  const teacher = teachers.find(t => t.subjects && t.subjects.includes(subject));
  return teacher ? teacher.name : "-";
}

function getPosition(student, examName, type, students, marksData) {
  // Case insensitive and trim whitespace for class and stream matching
  const studentClass = (student.class || '').trim().toLowerCase();
  const studentStream = (student.stream || '').trim().toLowerCase();
  
  // Determine if this is a junior or primary level (for CBC)
  const isJunior = studentClass.toLowerCase().includes('grade') && 
                  parseInt(studentClass.replace(/[^0-9]/g, '')) >= 7 && 
                  parseInt(studentClass.replace(/[^0-9]/g, '')) <= 9;
  const isPrimary = studentClass.toLowerCase().includes('grade') && 
                   parseInt(studentClass.replace(/[^0-9]/g, '')) <= 6;
  
  const sameGroup = students.filter(s => {
    const sClass = (s.class || '').trim().toLowerCase();
    const sStream = (s.stream || '').trim().toLowerCase();
    
    const classMatch = sClass === studentClass;
    const streamMatch = type === "stream" ? sStream === studentStream : true;
    
    return classMatch && streamMatch;
  });
  
  // Calculate positions based on mean marks using CBC or traditional system
  const results = sameGroup.map(s => {
    // Get all marks for this student in this exam
    const allMarks = marksData.filter(m => m.studentId === s.id && m.exam === examName);
    
    let totalMarks = 0;
    let meanMark = 0;
    
    if (isJunior || isPrimary) {
      // For CBC system, calculate using SBA and Exam scores
      const cbcMarks = allMarks.map(m => {
        if (m.sba !== undefined && m.exam !== undefined) {
          const finalScore = calculateFinalScore(m.sba, m.exam);
          return { ...m, finalScore: finalScore };
        } else {
          // For backward compatibility with old marks
          return { ...m, finalScore: m.marks };
        }
      });
      
      totalMarks = cbcMarks.reduce((a, b) => a + b.finalScore, 0);
      meanMark = cbcMarks.length > 0 ? (totalMarks / cbcMarks.length) : 0;
    } else {
      // For non-CBC system, use traditional logic
      // Define compulsory subjects (same as in merit list)
      const compulsorySubjects = ['English', 'Kiswahili', 'Mathematics', 'Chemistry'];
      
      // Separate compulsory and optional subjects
      const compulsoryMarks = allMarks.filter(m => compulsorySubjects.includes(m.subject));
      const optionalMarks = allMarks.filter(m => !compulsorySubjects.includes(m.subject));
      
      // Sort optional subjects by marks (descending) and take top 3
      const topOptionalMarks = optionalMarks
        .sort((a, b) => b.marks - a.marks)
        .slice(0, 3);
      
      // Combine compulsory marks with top 3 optional marks
      const selectedMarks = [...compulsoryMarks, ...topOptionalMarks];
      
      // Calculate mean mark based on 7 subjects only
      totalMarks = selectedMarks.reduce((a, b) => a + b.marks, 0);
      meanMark = selectedMarks.length > 0 ? (totalMarks / selectedMarks.length) : 0;
    }
    
    return { id: s.id, meanMark: meanMark, totalMarks: totalMarks };
  }).sort((a, b) => b.meanMark - a.meanMark); // Sort by mean mark instead of total
  
  const pos = results.findIndex(r => r.id === student.id) + 1;
  return pos ? pos : "-";
}

function autoClassTeacherComment(grade){
  if(["A","A-","B+"].includes(grade)) return "Excellent performance! Keep it up.";
  if(["B","B-","C+"].includes(grade)) return "Good work, aim higher next term.";
  if(["C","C-"].includes(grade)) return "Fair, needs more focus.";
  return "Put in more effort to improve.";
}

function autoPrincipalComment(grade){
  if(["A","A-"].includes(grade)) return "Outstanding achievement.";
  if(["B+","B","B-"].includes(grade)) return "Good results.";
  if(["C+","C"].includes(grade)) return "Satisfactory performance.";
  return "More effort needed next term.";
}

// ====== MERIT LIST GENERATOR ======
function generateMarksList() {
  const examSelect = document.getElementById("reportExamSelect");
  const classSelect = document.getElementById("reportClassSelect");
  const streamSelect = document.getElementById("reportStreamSelect");
  
  const examName = examSelect.value;
  const className = classSelect.value;
  const streamName = streamSelect ? streamSelect.value : '';
  
  if (!examName || !className) {
    alert("Please select both exam and class");
    return;
  }
  
  
  // Generate merit list
  generateMeritList(examName, className, streamName);
}

function generateMeritList(examName, className, streamName){
  const container = document.getElementById("meritContainer");
  if (!container) return;

  // Get data from DataManager
  const students = DataStoreWrapper.getStudents();
  const marksData = DataStoreWrapper.getMarks();
  
  // Filter students by class and optionally by stream - case insensitive and trim whitespace
  let classStudents = students.filter(s => (s.class || '').trim().toLowerCase() === className.toLowerCase());
  if (streamName) {
    classStudents = classStudents.filter(s => (s.stream || '').trim().toLowerCase() === streamName.toLowerCase());
  }
  
  // Determine if this is a junior or primary level (for CBC)
  const isJunior = className.toLowerCase().includes('grade') && 
                  parseInt(className.replace(/[^0-9]/g, '')) >= 7 && 
                  parseInt(className.replace(/[^0-9]/g, '')) <= 9;
  const isPrimary = className.toLowerCase().includes('grade') && 
                   parseInt(className.replace(/[^0-9]/g, '')) <= 6;
  
  // Sort students by total marks (using CBC or traditional system)
  const studentsWithTotals = classStudents.map(s => {
    // Get all marks for this student in this exam
    const allMarks = marksData.filter(m => m.studentId === s.id && m.exam === examName);
    
    let totalMarks = 0;
    let meanMark = 0;
    
    if (isJunior || isPrimary) {
      // For CBC system, calculate using SBA and Exam scores
      const cbcMarks = allMarks.map(m => {
        if (m.sba !== undefined && m.exam !== undefined) {
          const finalScore = calculateFinalScore(m.sba, m.exam);
          return { ...m, finalScore: finalScore };
        } else {
          // For backward compatibility with old marks
          return { ...m, finalScore: m.marks };
        }
      });
      
      totalMarks = cbcMarks.reduce((a, b) => a + b.finalScore, 0);
      meanMark = cbcMarks.length > 0 ? (totalMarks / cbcMarks.length) : 0;
    } else {
      // For non-CBC system, use traditional logic
      // Define compulsory subjects
      const compulsorySubjects = ['English', 'Kiswahili', 'Mathematics', 'Chemistry'];
      
      // Separate compulsory and optional subjects
      const compulsoryMarks = allMarks.filter(m => compulsorySubjects.includes(m.subject));
      const optionalMarks = allMarks.filter(m => !compulsorySubjects.includes(m.subject));
      
      // Sort optional subjects by marks (descending) and take top 3
      const topOptionalMarks = optionalMarks
        .sort((a, b) => b.marks - a.marks)
        .slice(0, 3);
      
      // Combine compulsory marks with top 3 optional marks
      const selectedMarks = [...compulsoryMarks, ...topOptionalMarks];
      
      // Calculate total and mean marks based on 7 subjects only
      totalMarks = selectedMarks.reduce((a, b) => a + b.marks, 0);
      meanMark = selectedMarks.length > 0 ? (totalMarks / selectedMarks.length) : 0;
    }
    
    return { id: s.id, meanMark: meanMark, totalMarks: totalMarks };
  }).sort((a, b) => b.meanMark - a.meanMark); // Sort by mean mark instead of total
  
  // Create table and append to container
  const table = document.createElement("table");
  table.innerHTML = `
    <tr>
      <th>Pos</th>
      <th>Name</th>
      <th>Total Marks</th>
      <th>Mean Marks</th>
    </tr>
  `;
  studentsWithTotals.forEach((s, index) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${index + 1}</td>
      <td>${DataStoreWrapper.getStudentName(s.id)}</td>
      <td>${s.totalMarks}</td>
      <td>${s.meanMark.toFixed(2)}</td>
    `;
    table.appendChild(row);
  });
  container.innerHTML = "";
  container.appendChild(table);
}

// Placeholder functions for the other report types
function generateBestPerformers() {
  const examSelect = document.getElementById("reportExamSelect");
  const classSelect = document.getElementById("reportClassSelect");
  const streamSelect = document.getElementById("reportStreamSelect");
  
  const examName = examSelect.value;
  const className = classSelect.value;
  const streamName = streamSelect ? streamSelect.value : '';
  
  if (!examName || !className) {
    alert("Please select both exam and class");
    return;
  }
  
  // Generate comprehensive best performers report
  generateComprehensiveBestPerformersContent(examName, className, streamName);
}

function generateComprehensiveBestPerformersContent(examName, className, streamName) {
  const container = document.getElementById("reportContainer");
  if (!container) return;
  
  // Get data from DataStoreWrapper
  const students = DataStoreWrapper.getStudents();
  const marksData = DataStoreWrapper.getMarks();
  
  // Filter students by class
  let classStudents = students.filter(s => (s.class || '').trim().toLowerCase() === className.toLowerCase());
  
  // Determine if this is a junior or primary level (for CBC)
  const isJunior = className.toLowerCase().includes('grade') && 
                  parseInt(className.replace(/[^0-9]/g, '')) >= 7 && 
                  parseInt(className.replace(/[^0-9]/g, '')) <= 9;
  const isPrimary = className.toLowerCase().includes('grade') && 
                   parseInt(className.replace(/[^0-9]/g, '')) <= 6;
  
  // Get all subjects that have marks for at least one student
  const subjectsWithMarks = new Set();
  classStudents.forEach(student => {
    const studentMarks = marksData.filter(m => m.studentId === student.id && m.exam === examName);
    studentMarks.forEach(mark => {
      subjectsWithMarks.add(mark.subject);
    });
  });
  
  const subjects = Array.from(subjectsWithMarks);
  
  // 1. Top 3 students per stream
  const streams = [...new Set(classStudents.map(s => s.stream || 'No Stream'))];
  let streamSections = '';
  
  streams.forEach(stream => {
    const streamStudents = classStudents.filter(s => (s.stream || 'No Stream') === stream);
    
    // Calculate total marks for each student in this stream
    const streamStudentsWithTotals = streamStudents.map(s => {
      const allMarks = marksData.filter(m => m.studentId === s.id && m.exam === examName);
      
      let totalMarks = 0;
      let meanMark = 0;
      
      if (isJunior || isPrimary) {
        // For CBC system, calculate using SBA and Exam scores
        const cbcMarks = allMarks.map(m => {
          if (m.sba !== undefined && m.exam !== undefined) {
            const finalScore = calculateFinalScore(m.sba, m.exam);
            return { ...m, finalScore: finalScore };
          } else {
            // For backward compatibility with old marks
            return { ...m, finalScore: m.marks };
          }
        });
        
        totalMarks = cbcMarks.reduce((a, b) => a + b.finalScore, 0);
        meanMark = cbcMarks.length > 0 ? (totalMarks / cbcMarks.length) : 0;
      } else {
        // For non-CBC system, use traditional logic
        totalMarks = allMarks.reduce((a, b) => a + b.marks, 0);
        meanMark = allMarks.length > 0 ? (totalMarks / allMarks.length) : 0;
      }
      
      return { student: s, totalMarks: totalMarks, meanMark: meanMark, marks: allMarks };
    }).sort((a, b) => b.meanMark - a.meanMark); // Sort by mean mark
    
    // Take top 3 performers
    const topStreamPerformers = streamStudentsWithTotals.slice(0, 3);
    
    // Generate table rows
    let streamTableRows = '';
    topStreamPerformers.forEach((item, index) => {
      const s = item.student;
      const position = index + 1;
      const totalMarks = item.totalMarks;
      const meanMark = item.meanMark;
      
      // Calculate mean grade
      const meanGrade = isJunior || isPrimary ? 
        (getCBCGrade(meanMark) ? getCBCGrade(meanMark).code : 'N/A') : 
        getGrade(meanMark);
      
      streamTableRows += `
        <tr>
          <td style="border: 1px solid #aaa; padding: 4px; text-align: center;"><b>${position}</b></td>
          <td style="border: 1px solid #aaa; padding: 4px;">${s.firstName} ${s.lastName}</td>
          <td style="border: 1px solid #aaa; padding: 4px; text-align: center;">${s.admNo}</td>
          <td style="border: 1px solid #aaa; padding: 4px; text-align: center;">${totalMarks}</td>
          <td style="border: 1px solid #aaa; padding: 4px; text-align: center;">${meanMark.toFixed(2)}</td>
          <td style="border: 1px solid #aaa; padding: 4px; text-align: center;">${meanGrade}</td>
        </tr>
      `;
    });
    
    streamSections += `
      <div style="margin-bottom: 30px;">
        <h3 style="color: #0077cc; border-bottom: 1px solid #0077cc; padding-bottom: 5px;">Top 3 Performers - ${stream || 'No Stream'}</h3>
        <table class="report-table" style="width: 100%; border-collapse: collapse; margin: 10px 0; font-size: 14px;">
          <thead>
            <tr style="background:#0077cc;color:white;">
              <th style="border: 1px solid #aaa; padding: 8px; text-align: center;">Position</th>
              <th style="border: 1px solid #aaa; padding: 8px; text-align: center;">Name</th>
              <th style="border: 1px solid #aaa; padding: 8px; text-align: center;">Adm No</th>
              <th style="border: 1px solid #aaa; padding: 8px; text-align: center;">Total Marks</th>
              <th style="border: 1px solid #aaa; padding: 8px; text-align: center;">Mean Mark</th>
              <th style="border: 1px solid #aaa; padding: 8px; text-align: center;">Mean Grade</th>
            </tr>
          </thead>
          <tbody>${streamTableRows || "<tr><td colspan='6' style='border: 1px solid #aaa; padding: 8px; text-align: center;'>No data available</td></tr>"}</tbody>
        </table>
      </div>
    `;
  });
  
  // 2. Top 3 students per subject
  let subjectSections = '';
  
  subjects.forEach(subject => {
    // Get marks for this subject in this exam
    const subjectMarks = marksData.filter(m => m.exam === examName && m.subject === subject);
    
    // Add student details to each mark
    const subjectMarksWithStudentInfo = subjectMarks.map(mark => {
      const student = classStudents.find(s => s.id === mark.studentId);
      return { ...mark, student: student };
    }).filter(item => item.student); // Filter out marks without matching students
    
    // Sort by marks descending and take top 3
    const sortedSubjectMarks = subjectMarksWithStudentInfo
      .sort((a, b) => {
        // Use final score for CBC system, marks for traditional system
        const aScore = isJunior || isPrimary ? 
          (a.sba !== undefined && a.exam !== undefined ? calculateFinalScore(a.sba, a.exam) : a.marks) : 
          a.marks;
        const bScore = isJunior || isPrimary ? 
          (b.sba !== undefined && b.exam !== undefined ? calculateFinalScore(b.sba, b.exam) : b.marks) : 
          b.marks;
        return bScore - aScore;
      })
      .slice(0, 3);
    
    // Generate table rows
    let subjectTableRows = '';
    sortedSubjectMarks.forEach((item, index) => {
      const student = item.student;
      const position = index + 1;
      
      // Calculate grade based on the mark
      let score, grade;
      if (isJunior || isPrimary) {
        score = item.sba !== undefined && item.exam !== undefined ? 
          calculateFinalScore(item.sba, item.exam) : item.marks;
        grade = getCBCGrade(score) ? getCBCGrade(score).code : 'N/A';
      } else {
        score = item.marks;
        grade = getGrade(score);
      }
      
      subjectTableRows += `
        <tr>
          <td style="border: 1px solid #aaa; padding: 4px; text-align: center;"><b>${position}</b></td>
          <td style="border: 1px solid #aaa; padding: 4px;">${student.firstName} ${student.lastName}</td>
          <td style="border: 1px solid #aaa; padding: 4px; text-align: center;">${student.admNo}</td>
          <td style="border: 1px solid #aaa; padding: 4px; text-align: center;">${score}</td>
          <td style="border: 1px solid #aaa; padding: 4px; text-align: center;">${grade}</td>
        </tr>
      `;
    });
    
    subjectSections += `
      <div style="margin-bottom: 30px;">
        <h3 style="color: #0077cc; border-bottom: 1px solid #0077cc; padding-bottom: 5px;">Top 3 in ${subject}</h3>
        <table class="report-table" style="width: 100%; border-collapse: collapse; margin: 10px 0; font-size: 14px;">
          <thead>
            <tr style="background:#0077cc;color:white;">
              <th style="border: 1px solid #aaa; padding: 8px; text-align: center;">Position</th>
              <th style="border: 1px solid #aaa; padding: 8px; text-align: center;">Name</th>
              <th style="border: 1px solid #aaa; padding: 8px; text-align: center;">Adm No</th>
              <th style="border: 1px solid #aaa; padding: 8px; text-align: center;">Marks</th>
              <th style="border: 1px solid #aaa; padding: 8px; text-align: center;">Grade</th>
            </tr>
          </thead>
          <tbody>${subjectTableRows || "<tr><td colspan='5' style='border: 1px solid #aaa; padding: 8px; text-align: center;'>No data available</td></tr>"}</tbody>
        </table>
      </div>
    `;
  });
  
  // 3. Top 10 overall performers
  const studentsWithTotals = classStudents.map(s => {
    const allMarks = marksData.filter(m => m.studentId === s.id && m.exam === examName);
    
    let totalMarks = 0;
    let meanMark = 0;
    
    if (isJunior || isPrimary) {
      // For CBC system, calculate using SBA and Exam scores
      const cbcMarks = allMarks.map(m => {
        if (m.sba !== undefined && m.exam !== undefined) {
          const finalScore = calculateFinalScore(m.sba, m.exam);
          return { ...m, finalScore: finalScore };
        } else {
          // For backward compatibility with old marks
          return { ...m, finalScore: m.marks };
        }
      });
      
      totalMarks = cbcMarks.reduce((a, b) => a + b.finalScore, 0);
      meanMark = cbcMarks.length > 0 ? (totalMarks / cbcMarks.length) : 0;
    } else {
      // For non-CBC system, use traditional logic
      totalMarks = allMarks.reduce((a, b) => a + b.marks, 0);
      meanMark = allMarks.length > 0 ? (totalMarks / allMarks.length) : 0;
    }
    
    return { student: s, totalMarks: totalMarks, meanMark: meanMark, marks: allMarks };
  }).sort((a, b) => b.meanMark - a.meanMark); // Sort by mean mark
  
  const topPerformers = studentsWithTotals.slice(0, 10);
  
  let topPerformersRows = '';
  topPerformers.forEach((item, index) => {
    const s = item.student;
    const position = index + 1;
    const totalMarks = item.totalMarks;
    const meanMark = item.meanMark;
    
    // Calculate mean grade
    const meanGrade = isJunior || isPrimary ? 
      (getCBCGrade(meanMark) ? getCBCGrade(meanMark).code : 'N/A') : 
      getGrade(meanMark);
    
    topPerformersRows += `
      <tr>
        <td style="border: 1px solid #aaa; padding: 4px; text-align: center;"><b>${position}</b></td>
        <td style="border: 1px solid #aaa; padding: 4px;">${s.firstName} ${s.lastName}</td>
        <td style="border: 1px solid #aaa; padding: 4px; text-align: center;">${s.admNo}</td>
        <td style="border: 1px solid #aaa; padding: 4px; text-align: center;">${totalMarks}</td>
        <td style="border: 1px solid #aaa; padding: 4px; text-align: center;">${meanMark.toFixed(2)}</td>
        <td style="border: 1px solid #aaa; padding: 4px; text-align: center;">${meanGrade}</td>
      </tr>
    `;
  });
  
  // 4. Most improved students (performance deviation)
  // For this we need previous exam data - simplified version
  let improvedStudentsRows = '';
  const topImproved = studentsWithTotals.slice(0, 10); // Just showing top 10 for now
  
  topImproved.forEach((item, index) => {
    const s = item.student;
    const position = index + 1;
    const totalMarks = item.totalMarks;
    const meanMark = item.meanMark;
    
    // Calculate mean grade
    const meanGrade = isJunior || isPrimary ? 
      (getCBCGrade(meanMark) ? getCBCGrade(meanMark).code : 'N/A') : 
      getGrade(meanMark);
    
    improvedStudentsRows += `
      <tr>
        <td style="border: 1px solid #aaa; padding: 4px; text-align: center;"><b>${position}</b></td>
        <td style="border: 1px solid #aaa; padding: 4px;">${s.firstName} ${s.lastName}</td>
        <td style="border: 1px solid #aaa; padding: 4px; text-align: center;">${s.admNo}</td>
        <td style="border: 1px solid #aaa; padding: 4px; text-align: center;">${totalMarks}</td>
        <td style="border: 1px solid #aaa; padding: 4px; text-align: center;">${meanMark.toFixed(2)}</td>
        <td style="border: 1px solid #aaa; padding: 4px; text-align: center;">${meanGrade}</td>
      </tr>
    `;
  });
  
  // 5. Best performers by gender
  const maleStudents = classStudents.filter(s => (s.gender || '').toLowerCase() === 'male');
  const femaleStudents = classStudents.filter(s => (s.gender || '').toLowerCase() === 'female');
  
  // Calculate totals for male students
  const maleStudentsWithTotals = maleStudents.map(s => {
    const allMarks = marksData.filter(m => m.studentId === s.id && m.exam === examName);
    
    let totalMarks = 0;
    let meanMark = 0;
    
    if (isJunior || isPrimary) {
      // For CBC system, calculate using SBA and Exam scores
      const cbcMarks = allMarks.map(m => {
        if (m.sba !== undefined && m.exam !== undefined) {
          const finalScore = calculateFinalScore(m.sba, m.exam);
          return { ...m, finalScore: finalScore };
        } else {
          // For backward compatibility with old marks
          return { ...m, finalScore: m.marks };
        }
      });
      
      totalMarks = cbcMarks.reduce((a, b) => a + b.finalScore, 0);
      meanMark = cbcMarks.length > 0 ? (totalMarks / cbcMarks.length) : 0;
    } else {
      // For non-CBC system, use traditional logic
      totalMarks = allMarks.reduce((a, b) => a + b.marks, 0);
      meanMark = allMarks.length > 0 ? (totalMarks / allMarks.length) : 0;
    }
    
    return { student: s, totalMarks: totalMarks, meanMark: meanMark, marks: allMarks };
  }).sort((a, b) => b.meanMark - a.meanMark); // Sort by mean mark
  
  // Calculate totals for female students
  const femaleStudentsWithTotals = femaleStudents.map(s => {
    const allMarks = marksData.filter(m => m.studentId === s.id && m.exam === examName);
    
    let totalMarks = 0;
    let meanMark = 0;
    
    if (isJunior || isPrimary) {
      // For CBC system, calculate using SBA and Exam scores
      const cbcMarks = allMarks.map(m => {
        if (m.sba !== undefined && m.exam !== undefined) {
          const finalScore = calculateFinalScore(m.sba, m.exam);
          return { ...m, finalScore: finalScore };
        } else {
          // For backward compatibility with old marks
          return { ...m, finalScore: m.marks };
        }
      });
      
      totalMarks = cbcMarks.reduce((a, b) => a + b.finalScore, 0);
      meanMark = cbcMarks.length > 0 ? (totalMarks / cbcMarks.length) : 0;
    } else {
      // For non-CBC system, use traditional logic
      totalMarks = allMarks.reduce((a, b) => a + b.marks, 0);
      meanMark = allMarks.length > 0 ? (totalMarks / allMarks.length) : 0;
    }
    
    return { student: s, totalMarks: totalMarks, meanMark: meanMark, marks: allMarks };
  }).sort((a, b) => b.meanMark - a.meanMark); // Sort by mean mark
  
  // Top 5 male performers
  const topMalePerformers = maleStudentsWithTotals.slice(0, 5);
  let malePerformersRows = '';
  topMalePerformers.forEach((item, index) => {
    const s = item.student;
    const position = index + 1;
    const totalMarks = item.totalMarks;
    const meanMark = item.meanMark;
    
    // Calculate mean grade
    const meanGrade = isJunior || isPrimary ? 
      (getCBCGrade(meanMark) ? getCBCGrade(meanMark).code : 'N/A') : 
      getGrade(meanMark);
    
    malePerformersRows += `
      <tr>
        <td style="border: 1px solid #aaa; padding: 4px; text-align: center;"><b>${position}</b></td>
        <td style="border: 1px solid #aaa; padding: 4px;">${s.firstName} ${s.lastName}</td>
        <td style="border: 1px solid #aaa; padding: 4px; text-align: center;">${s.admNo}</td>
        <td style="border: 1px solid #aaa; padding: 4px; text-align: center;">${totalMarks}</td>
        <td style="border: 1px solid #aaa; padding: 4px; text-align: center;">${meanMark.toFixed(2)}</td>
        <td style="border: 1px solid #aaa; padding: 4px; text-align: center;">${meanGrade}</td>
      </tr>
    `;
  });
  
  // Top 5 female performers
  const topFemalePerformers = femaleStudentsWithTotals.slice(0, 5);
  let femalePerformersRows = '';
  topFemalePerformers.forEach((item, index) => {
    const s = item.student;
    const position = index + 1;
    const totalMarks = item.totalMarks;
    const meanMark = item.meanMark;
    
    // Calculate mean grade
    const meanGrade = isJunior || isPrimary ? 
      (getCBCGrade(meanMark) ? getCBCGrade(meanMark).code : 'N/A') : 
      getGrade(meanMark);
    
    femalePerformersRows += `
      <tr>
        <td style="border: 1px solid #aaa; padding: 4px; text-align: center;"><b>${position}</b></td>
        <td style="border: 1px solid #aaa; padding: 4px;">${s.firstName} ${s.lastName}</td>
        <td style="border: 1px solid #aaa; padding: 4px; text-align: center;">${s.admNo}</td>
        <td style="border: 1px solid #aaa; padding: 4px; text-align: center;">${totalMarks}</td>
        <td style="border: 1px solid #aaa; padding: 4px; text-align: center;">${meanMark.toFixed(2)}</td>
        <td style="border: 1px solid #aaa; padding: 4px; text-align: center;">${meanGrade}</td>
      </tr>
    `;
  });
  
  container.innerHTML = `
    <div class="report-card" style="width: 100%; max-width: 1000px; margin: 0 auto; padding: 20px; background: white; font-size: 14px; position: relative; box-shadow: 0 0 10px rgba(0,0,0,0.1);">
      <div class="header" style="text-align: center; margin-bottom: 20px; padding-bottom: 15px; border-bottom: 2px solid #0077cc;">
        <h2 style="margin: 0; color: #0077cc;">Comprehensive Best Performers Report</h2>
        <p style="margin: 5px 0 0 0; font-size: 16px;">${className}${streamName ? ' - ' + streamName : ''} - ${examName}${isJunior ? ' (CBC - Junior)' : isPrimary ? ' (CBC - Primary)' : ''}</p>
      </div>
      
      <!-- Top 3 per stream -->
      <div style="margin-bottom: 30px;">
        <h3 style="color: #0077cc; border-bottom: 1px solid #0077cc; padding-bottom: 5px;">Top 3 Performers Per Stream</h3>
        ${streamSections}
      </div>
      
      <!-- Top 3 per subject -->
      <div style="margin-bottom: 30px;">
        <h3 style="color: #0077cc; border-bottom: 1px solid #0077cc; padding-bottom: 5px;">Top 3 Performers Per Subject</h3>
        ${subjectSections}
      </div>
      
      <!-- Overall top 10 performers -->
      <div style="margin-bottom: 30px;">
        <h3 style="color: #0077cc; border-bottom: 1px solid #0077cc; padding-bottom: 5px;">Top 10 Overall Performers</h3>
        <table class="report-table" style="width: 100%; border-collapse: collapse; margin: 10px 0; font-size: 14px;">
          <thead>
            <tr style="background:#0077cc;color:white;">
              <th style="border: 1px solid #aaa; padding: 8px; text-align: center;">Position</th>
              <th style="border: 1px solid #aaa; padding: 8px; text-align: center;">Name</th>
              <th style="border: 1px solid #aaa; padding: 8px; text-align: center;">Adm No</th>
              <th style="border: 1px solid #aaa; padding: 8px; text-align: center;">Total Marks</th>
              <th style="border: 1px solid #aaa; padding: 8px; text-align: center;">Mean Mark</th>
              <th style="border: 1px solid #aaa; padding: 8px; text-align: center;">Mean Grade</th>
            </tr>
          </thead>
          <tbody>${topPerformersRows || "<tr><td colspan='6' style='border: 1px solid #aaa; padding: 8px; text-align: center;'>No data available</td></tr>"}</tbody>
        </table>
      </div>
      
      <!-- Most improved students -->
      <div style="margin-bottom: 30px;">
        <h3 style="color: #0077cc; border-bottom: 1px solid #0077cc; padding-bottom: 5px;">Most Improved Students</h3>
        <table class="report-table" style="width: 100%; border-collapse: collapse; margin: 10px 0; font-size: 14px;">
          <thead>
            <tr style="background:#0077cc;color:white;">
              <th style="border: 1px solid #aaa; padding: 8px; text-align: center;">Position</th>
              <th style="border: 1px solid #aaa; padding: 8px; text-align: center;">Name</th>
              <th style="border: 1px solid #aaa; padding: 8px; text-align: center;">Adm No</th>
              <th style="border: 1px solid #aaa; padding: 8px; text-align: center;">Total Marks</th>
              <th style="border: 1px solid #aaa; padding: 8px; text-align: center;">Mean Mark</th>
              <th style="border: 1px solid #aaa; padding: 8px; text-align: center;">Mean Grade</th>
            </tr>
          </thead>
          <tbody>${improvedStudentsRows || "<tr><td colspan='6' style='border: 1px solid #aaa; padding: 8px; text-align: center;'>No data available</td></tr>"}</tbody>
        </table>
      </div>
      
      <!-- Best performers by gender -->
      <div style="margin-bottom: 30px;">
        <h3 style="color: #0077cc; border-bottom: 1px solid #0077cc; padding-bottom: 5px;">Best Performers by Gender</h3>
        
        <div style="display: flex; gap: 20px; margin-top: 15px;">
          <div style="flex: 1;">
            <h4 style="color: #0077cc; text-align: center; margin-bottom: 10px;">Top 5 Male Performers</h4>
            <table class="report-table" style="width: 100%; border-collapse: collapse; margin: 10px 0; font-size: 14px;">
              <thead>
                <tr style="background:#0077cc;color:white;">
                  <th style="border: 1px solid #aaa; padding: 8px; text-align: center;">Position</th>
                  <th style="border: 1px solid #aaa; padding: 8px; text-align: center;">Name</th>
                  <th style="border: 1px solid #aaa; padding: 8px; text-align: center;">Adm No</th>
                  <th style="border: 1px solid #aaa; padding: 8px; text-align: center;">Total Marks</th>
                  <th style="border: 1px solid #aaa; padding: 8px; text-align: center;">Mean Mark</th>
                  <th style="border: 1px solid #aaa; padding: 8px; text-align: center;">Mean Grade</th>
                </tr>
              </thead>
              <tbody>${malePerformersRows || "<tr><td colspan='6' style='border: 1px solid #aaa; padding: 8px; text-align: center;'>No data available</td></tr>"}</tbody>
            </table>
          </div>
          
          <div style="flex: 1;">
            <h4 style="color: #0077cc; text-align: center; margin-bottom: 10px;">Top 5 Female Performers</h4>
            <table class="report-table" style="width: 100%; border-collapse: collapse; margin: 10px 0; font-size: 14px;">
              <thead>
                <tr style="background:#0077cc;color:white;">
                  <th style="border: 1px solid #aaa; padding: 8px; text-align: center;">Position</th>
                  <th style="border: 1px solid #aaa; padding: 8px; text-align: center;">Name</th>
                  <th style="border: 1px solid #aaa; padding: 8px; text-align: center;">Adm No</th>
                  <th style="border: 1px solid #aaa; padding: 8px; text-align: center;">Total Marks</th>
                  <th style="border: 1px solid #aaa; padding: 8px; text-align: center;">Mean Mark</th>
                  <th style="border: 1px solid #aaa; padding: 8px; text-align: center;">Mean Grade</th>
                </tr>
              </thead>
              <tbody>${femalePerformersRows || "<tr><td colspan='6' style='border: 1px solid #aaa; padding: 8px; text-align: center;'>No data available</td></tr>"}</tbody>
            </table>
          </div>
        </div>
      </div>
      
      <div class="footer" style="margin-top: 30px; padding-top: 15px; border-top: 1px solid #0077cc; text-align: center;">
        <p>Generated on: ${new Date().toLocaleDateString()}</p>
      </div>
    </div>
  `;
}

function generateAnalysisReport() {
  const examSelect = document.getElementById("reportExamSelect");
  const classSelect = document.getElementById("reportClassSelect");
  const streamSelect = document.getElementById("reportStreamSelect");
  
  const examName = examSelect.value;
  const className = classSelect.value;
  const streamName = streamSelect ? streamSelect.value : '';
  
  if (!examName || !className) {
    alert("Please select both exam and class");
    return;
  }
  
  // Generate analysis report
  generateAnalysisReportContent(examName, className, streamName);
}

function generateAnalysisReportContent(examName, className, streamName) {
  const container = document.getElementById("reportContainer");
  if (!container) return;
  
  // Get data from DataManager
  const students = DataStoreWrapper.getStudents();
  const marksData = DataStoreWrapper.getMarks();
  
  // Filter students by class and optionally by stream - case insensitive and trim whitespace
  let classStudents = students.filter(s => (s.class || '').trim().toLowerCase() === className.toLowerCase());
  if (streamName) {
    classStudents = classStudents.filter(s => (s.stream || '').trim().toLowerCase() === streamName.toLowerCase());
  }
  
  // Determine if this is a junior or primary level (for CBC)
  const isJunior = className.toLowerCase().includes('grade') && 
                  parseInt(className.replace(/[^0-9]/g, '')) >= 7 && 
                  parseInt(className.replace(/[^0-9]/g, '')) <= 9;
  const isPrimary = className.toLowerCase().includes('grade') && 
                   parseInt(className.replace(/[^0-9]/g, '')) <= 6;
  
  // Get all subjects that have marks for at least one student
  const subjectsWithMarks = new Set();
  classStudents.forEach(student => {
    const studentMarks = marksData.filter(m => m.studentId === student.id && m.exam === examName);
    studentMarks.forEach(mark => {
      subjectsWithMarks.add(mark.subject);
    });
  });
  
  // Get subjects with codes in correct order
  const allSubjectsWithCodes = getSubjectsWithCodes();
  
  // Filter and sort subjects that have marks according to the correct order
  const sortedSubjectsWithMarks = allSubjectsWithCodes
    .filter(subject => subjectsWithMarks.has(subject.name))
    .map(subject => subject.name);
  
  // Generate subject analysis showing all subjects taken by students
  let subjectAnalysis = '';
  
  // Collect all marks for each student
  const studentAllMarks = {};
  classStudents.forEach(student => {
    // Get all marks for this student in this exam
    const allMarks = marksData.filter(m => m.studentId === student.id && m.exam === examName);
    studentAllMarks[student.id] = allMarks;
  });
  
  // Now calculate statistics for each subject that appears in any student's marks
  sortedSubjectsWithMarks.forEach(subjectName => {
    const subjectInfo = allSubjectsWithCodes.find(s => s.name === subjectName);
    const subjectCode = subjectInfo ? subjectInfo.code : '';
    const subjectShortCode = subjectInfo ? subjectInfo.shortCode : '';
    
    // Get all marks for this subject from all students
    const subjectMarks = [];
    classStudents.forEach(student => {
      const allMarks = studentAllMarks[student.id] || [];
      const subjectMark = allMarks.find(m => m.subject === subjectName);
      if (subjectMark) {
        if (isJunior || isPrimary) {
          // For CBC system, use final score calculated from SBA and Exam
          if (subjectMark.sba !== undefined && subjectMark.exam !== undefined) {
            const finalScore = calculateFinalScore(subjectMark.sba, subjectMark.exam);
            subjectMarks.push(finalScore);
          } else {
            // For backward compatibility with old marks
            subjectMarks.push(subjectMark.marks);
          }
        } else {
          // For non-CBC system, use traditional marks
          subjectMarks.push(subjectMark.marks);
        }
      }
    });
    
    if (subjectMarks.length > 0) {
      // Calculate statistics
      const average = (subjectMarks.reduce((a, b) => a + b, 0) / subjectMarks.length).toFixed(1);
      const highest = Math.max(...subjectMarks);
      const lowest = Math.min(...subjectMarks);
      
      subjectAnalysis += `
        <tr>
          <td>${subjectCode}</td>
          <td>${subjectShortCode}</td>
          <td>${subjectName}</td>
          <td>${average}</td>
          <td>${highest}</td>
          <td>${lowest}</td>
          <td>${subjectMarks.length}</td>
        </tr>
      `;
    }
  });
  
  // Generate class statistics
  const classStats = calculateClassStatistics(classStudents, marksData, examName, isJunior, isPrimary);
  
  container.innerHTML = `
    <div class="report-card">
      <div class="header">
        <img src="${SCHOOL_INFO.logo}" class="logo"/>
        <div class="school-details">
          <h2 style="text-align: center;">${SCHOOL_INFO.name}</h2>
          <p style="text-align: center;">${SCHOOL_INFO.address} | ${SCHOOL_INFO.phone}</p>
          <p style="text-align: center;">${SCHOOL_INFO.email}</p>
        </div>
      </div>
      <hr style="border:2px solid #0077cc;">
      
      <h3 style="text-align: center;">${className}${streamName ? ' - ' + streamName : ''} - ${examName} Analysis Report ${isJunior ? '(CBC - Junior)' : isPrimary ? '(CBC - Primary)' : ''}</h3>
      <p style="text-align: center; font-size: 0.9em;">${isJunior || isPrimary ? 'Based on CBC grading system (SBA 60% + Exam 40%)' : 'Based on 7 subjects (4 compulsory + 3 best optional) for calculations and ranking'}</p>
      
      <div class="student-info-container">
        <div class="info-column">
          <p><b>Class:</b> ${className}${streamName ? ' - ' + streamName : ''}</p>
          <p><b>Exam:</b> ${examName}</p>
        </div>
        <div class="info-column">
          <p><b>Total Students:</b> ${classStudents.length}</p>
          <p><b>Mean Score:</b> ${classStats.meanScore}</p>
        </div>
        <div class="info-column">
          <p><b>Pass Rate:</b> ${classStats.passRate}</p>
          <p><b>Highest Score:</b> ${classStats.highestScore}</p>
          <p><b>Mean Grade:</b> ${classStats.meanGrade}</p>
        </div>
      </div>
      
      <h4>Subject Analysis (Showing all subjects taken by students)</h4>
      <p style="text-align: center; font-size: 0.9em;">${isJunior || isPrimary ? 'Note: Class statistics based on CBC grading system (SBA 60% + Exam 40%)' : 'Note: Class statistics and ranking based on 7 subjects (4 compulsory + 3 best optional)'}</p>
      <table class="report-table">
        <thead>
          <tr style="background:#0077cc;color:white;">
            <th>Code</th>
            <th>Short Code</th>
            <th>Subject</th>
            <th>Average</th>
            <th>Highest</th>
            <th>Lowest</th>
            <th>Entries</th>
          </tr>
        </thead>
        <tbody>${subjectAnalysis || "<tr><td colspan='7'>No subject data available</td></tr>"}</tbody>
      </table>
    </div>
  `;
}

function calculateClassStatistics(students, marksData, examName, isJunior = false, isPrimary = false) {
  let totalMarks = 0;
  let totalStudentsWithMarks = 0;
  let passedStudents = 0;
  let highestScore = 0;
  let totalGradePoints = 0;
  let studentsWithGrades = 0;
  
  students.forEach(student => {
    // Get all marks for this student in this exam
    const allMarks = marksData.filter(m => m.studentId === student.id && m.exam === examName);
    
    let studentTotal = 0;
    let meanMark = 0;
    
    if (isJunior || isPrimary) {
      // For CBC system, calculate using SBA and Exam scores
      const cbcMarks = allMarks.map(m => {
        if (m.sba !== undefined && m.exam !== undefined) {
          const finalScore = calculateFinalScore(m.sba, m.exam);
          return { ...m, finalScore: finalScore };
        } else {
          // For backward compatibility with old marks
          return { ...m, finalScore: m.marks };
        }
      });
      
      if (cbcMarks.length > 0) {
        studentTotal = cbcMarks.reduce((sum, mark) => sum + mark.finalScore, 0);
        meanMark = studentTotal / cbcMarks.length;
        
        // Check if student passed (assuming 31+ is a pass for KJSEA - AE1 and above)
        if (meanMark >= 31) {
          passedStudents++;
        }
        
        if (studentTotal > highestScore) {
          highestScore = studentTotal;
        }
        
        // Calculate grade points for CBC
        const gradeInfo = getCBCGrade(meanMark);
        const gradeCode = gradeInfo ? gradeInfo.code : 'X';
        
        // Convert grade to points for averaging
        const gradePoints = gradeToPoints(gradeCode);
        totalGradePoints += gradePoints;
        studentsWithGrades++;
      }
    } else {
      // For non-CBC system, use traditional logic
      // Define compulsory subjects
      const compulsorySubjects = ['English', 'Kiswahili', 'Mathematics', 'Chemistry'];
      
      // Separate compulsory and optional subjects
      const compulsoryMarks = allMarks.filter(m => compulsorySubjects.includes(m.subject));
      const optionalMarks = allMarks.filter(m => !compulsorySubjects.includes(m.subject));
      
      // Sort optional subjects by marks (descending) and take top 3
      const topOptionalMarks = optionalMarks
        .sort((a, b) => b.marks - a.marks)
        .slice(0, 3);
      
      // Combine compulsory marks with top 3 optional marks
      const selectedMarks = [...compulsoryMarks, ...topOptionalMarks];
      
      if (selectedMarks.length > 0) {
        studentTotal = selectedMarks.reduce((sum, mark) => sum + mark.marks, 0);
        meanMark = studentTotal / selectedMarks.length;
        
        // Check if student passed (assuming 50+ is a pass)
        if (meanMark >= 50) {
          passedStudents++;
        }
        
        if (studentTotal > highestScore) {
          highestScore = studentTotal;
        }
        
        // Calculate simple average for grade
        const studentGrade = getGrade(meanMark);
        // Convert grade to points for averaging
        const gradePoints = gradeToPoints(studentGrade);
        totalGradePoints += gradePoints;
        studentsWithGrades++;
      }
    }
    
    if (meanMark > 0) {
      totalMarks += studentTotal;
      totalStudentsWithMarks++;
    }
  });
  
  const meanScore = totalStudentsWithMarks > 0 ? (totalMarks / totalStudentsWithMarks).toFixed(1) : "0.0";
  const passRate = totalStudentsWithMarks > 0 ? ((passedStudents / totalStudentsWithMarks) * 100).toFixed(1) + "%" : "0%";
  
  let meanGrade = "X";
  if (studentsWithGrades > 0) {
    const avgGradePoints = totalGradePoints / studentsWithGrades;
    if (isJunior || isPrimary) {
      // For CBC system, convert points back to grade
      // Use a simplified mapping for KJSEA grade points
      if (avgGradePoints >= 7.5) meanGrade = "EE1"; // Exceeding Expectations (average of EE1=8 and EE2=7)
      else if (avgGradePoints >= 5.5) meanGrade = "ME1"; // Meeting Expectations (average of ME1=6 and ME2=5)
      else if (avgGradePoints >= 3.5) meanGrade = "AE1"; // Approaching Expectations (average of AE1=4 and AE2=3)
      else meanGrade = "BE1"; // Below Expectations (average of BE1=2 and BE2=1)
    } else {
      meanGrade = getGrade(totalGradePoints / studentsWithGrades);
    }
  }
  
  return {
    meanScore: meanScore,
    passRate: passRate,
    highestScore: highestScore,
    meanGrade: meanGrade
  };
}

// ====== HELPER FUNCTIONS ======

// ====== MANUAL TESTING FUNCTIONS ======
function createTestExam() {
  try {
    console.log('Creating test exam...');
    const testExam = DataStoreWrapper.addExam({
      name: "Mid Term Test",
      type: "Term",
      term: "Term 1",
      year: "2025",
      class: "Form 1",
      status: "Completed"
    });
    console.log('Test exam created:', testExam);
    populateReportSelects();
    alert('Test exam created successfully!');
  } catch (error) {
    console.error('Error creating test exam:', error);
    alert('Error creating test exam: ' + error.message);
  }
}

function checkLocalStorageData() {
  try {
    console.log('=== LOCAL STORAGE DATA CHECK ===');
    console.log('examsData:', localStorage.getItem('examsData'));
    console.log('studentsData:', localStorage.getItem('studentsData'));
    console.log('teachersData:', localStorage.getItem('teachersData'));
    console.log('marksData:', localStorage.getItem('marksData'));
    
    console.log('=== DATA MANAGER CHECK ===');
    console.log('DataStoreWrapper.getExams():', DataStoreWrapper.getExams());
    console.log('DataStoreWrapper.getStudents():', DataStoreWrapper.getStudents());
    console.log('DataStoreWrapper.getTeachers():', DataStoreWrapper.getTeachers());
    console.log('DataStoreWrapper.getMarks():', DataStoreWrapper.getMarks());
    
    alert('Check the browser console for detailed data information');
  } catch (error) {
    console.error('Error checking data:', error);
    alert('Error checking data: ' + error.message);
  }
}

function manualInitReportManager() {
  try {
    console.log('Manually initializing report manager...');
    initReportManager();
    populateReportSelects();
    alert('Report manager manually initialized!');
  } catch (error) {
    console.error('Error manually initializing report manager:', error);
    alert('Error initializing report manager: ' + error.message);
  }
}

// Initialize the report manager when the page loads
document.addEventListener('DOMContentLoaded', function() {
  console.log('=== DOM CONTENT LOADED EVENT FIRED ===');
  
  // Only initialize if we're on the reports page
  if (document.getElementById("reportsPage")) {
    console.log('Reports page detected');
    initReportManager();
    // Populate selects when page loads
    console.log('Calling populateReportSelects');
    populateReportSelects();
    
    // Add change event listeners to the selects
    const examSelect = document.getElementById("reportExamSelect");
    const classSelect = document.getElementById("reportClassSelect");
    const streamSelect = document.getElementById("reportStreamSelect");
    
    if (examSelect) {
      examSelect.addEventListener('change', function() {
        console.log('Exam selected:', this.value);
      });
    }
    
    if (classSelect) {
      classSelect.addEventListener('change', function() {
        console.log('Class selected:', this.value);
      });
    }
    
    if (streamSelect) {
      streamSelect.addEventListener('change', function() {
        console.log('Stream selected:', this.value);
      });
    }
    
    // Add event listener for when reports are generated
    const container = document.getElementById("reportContainer");
    if (container) {
      const observer = new MutationObserver(function(mutations) {
        mutations.forEach(function(mutation) {
          if (mutation.type === 'childList') {
            // After reports are generated, render charts for each student
            const students = DataStoreWrapper.getStudents();
            const examSelect = document.getElementById("reportExamSelect");
            const classSelect = document.getElementById("reportClassSelect");
            const streamSelect = document.getElementById("reportStreamSelect");
            
            if (examSelect && classSelect && examSelect.value && classSelect.value) {
              const examName = examSelect.value;
              const className = classSelect.value;
              const streamName = streamSelect ? streamSelect.value : '';
              
              // Filter students by class and optionally by stream - case insensitive and trim whitespace
              let classStudents = students.filter(s => (s.class || '').trim().toLowerCase() === className.toLowerCase());
              if (streamName) {
                classStudents = classStudents.filter(s => (s.stream || '').trim().toLowerCase() === streamName.toLowerCase());
              }
              
              const marksData = DataStoreWrapper.getMarks();
              
              // Use a small delay to ensure DOM is fully rendered
              setTimeout(() => {
                // Charts are no longer rendered
              }, 100);
            }
          }
        });
      });
      
      observer.observe(container, { childList: true, subtree: true });
    }
  } else {
    console.log('Reports page not detected');
  }
  
  console.log('=== DOM CONTENT LOADED EVENT COMPLETED ===');
});

// Also initialize when the reports page is shown
document.addEventListener('click', function(event) {
  // Check if a navigation button to reports page was clicked
  if (event.target.closest('.nav-btn') && event.target.closest('.nav-btn').textContent.includes('Reports')) {
    console.log('Reports navigation button clicked');
    // Small delay to ensure page is loaded
    setTimeout(() => {
      if (document.getElementById("reportsPage") && document.getElementById("reportsPage").classList.contains('active')) {
        console.log('Reports page is now active, initializing...');
        initReportManager();
        populateReportSelects();
      }
    }, 100);
  }
});

// Add a manual initialization function that can be called from the console
window.initializeReportsPage = function() {
  console.log('Manual initialization of reports page called');
  initReportManager();
  populateReportSelects();
};

// Expose functions to global scope for HTML onclick handlers
window.generateReportForm = generateReportForm;
window.generateMarksList = generateMarksList;
window.generateBestPerformers = generateBestPerformers;
window.generateAnalysisReport = generateAnalysisReport;
window.populateReportSelects = populateReportSelects;
window.createSampleDataIfNoneExists = createSampleDataIfNoneExists;
window.createTestExam = createTestExam;
window.checkLocalStorageData = checkLocalStorageData;
window.manualInitReportManager = manualInitReportManager;

// ======= PRINT REPORT FORM FUNCTION WITH PREVIEW =======
function printReportForm() {
  // Check if there's content to print
  const reportContainer = document.getElementById('reportContainer');
  const meritContainer = document.getElementById('meritContainer');
  
  // Check if either container has content
  if ((!reportContainer || reportContainer.innerHTML.trim() === '') && 
      (!meritContainer || meritContainer.innerHTML.trim() === '')) {
    alert('No report content to print. Please generate a report first.');
    return;
  }
  
  // Show print preview first
  showPrintPreview();
}

// ======= SHOW PRINT PREVIEW FUNCTION =======
function showPrintPreview() {
  const reportContainer = document.getElementById('reportContainer');
  const meritContainer = document.getElementById('meritContainer');
  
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
  previewBody.innerHTML = (reportContainer ? reportContainer.innerHTML : '') + 
                         (meritContainer ? meritContainer.innerHTML : '');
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
  // Check if there's content to print
  const reportContainer = document.getElementById('reportContainer');
  const meritContainer = document.getElementById('meritContainer');
  
  // Check if either container has content
  if ((!reportContainer || reportContainer.innerHTML.trim() === '') && 
      (!meritContainer || meritContainer.innerHTML.trim() === '')) {
    alert('No report content to print. Please generate a report first.');
    return;
  }
  
  // Create a temporary print window with only the report content
  const printWindow = window.open('', '_blank');
  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Print Report</title>
      <style>
        body { 
          font-family: Arial, sans-serif; 
          margin: 20px; 
          font-size: 12px;
        }
        .report-card { 
          margin-bottom: 30px; 
          page-break-inside: avoid;
        }
        .header { 
          text-align: center; 
          margin-bottom: 20px;
          page-break-after: avoid;
        }
        .logo { 
          max-width: 100px; 
          height: auto; 
          float: left;
          margin-right: 20px;
        }
        .school-details { 
          text-align: center; 
        }
        .student-info-container { 
          display: flex; 
          justify-content: space-between; 
          margin: 20px 0;
          page-break-inside: avoid;
        }
        .info-column { 
          flex: 1; 
          margin: 0 10px;
        }
        table { 
          width: 100%; 
          border-collapse: collapse; 
          margin: 15px 0;
          page-break-inside: auto;
        }
        th, td { 
          border: 1px solid #333; 
          padding: 6px; 
          text-align: center;
        }
        th { 
          background: #0077cc; 
          color: white; 
          font-weight: bold;
        }
        tr { 
          page-break-inside: avoid; 
        }
        .comments { 
          margin: 20px 0; 
          page-break-inside: avoid;
        }
        .footer { 
          margin-top: 30px; 
          text-align: center;
          page-break-inside: avoid;
        }
        .chart-section { 
          margin: 20px 0; 
          page-break-inside: avoid;
        }
        canvas { 
          max-width: 100%; 
          height: auto;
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
          .report-card { 
            padding: 8mm !important; 
            margin: 0 !important; 
            box-shadow: none !important; 
          }
          .no-print {
            display: none !important;
          }
        }
      </style>
    </head>
    <body>
      ${reportContainer.innerHTML}
      ${meritContainer.innerHTML}
    </body>
    </html>
  `);
  
  printWindow.document.close();
  
  // Wait for content to load, then trigger print
  printWindow.onload = function() {
    printWindow.print();
    // Close the window after a short delay to allow printing
    setTimeout(() => {
      printWindow.close();
    }, 2000);
  };
}

// ======= DOWNLOAD REPORT FORM TO DESKTOP INSTANTLY (FIXED VERSION) =======
function downloadReportFormToDesktop() {
  // Check if there's content to download
  const reportContainer = document.getElementById('reportContainer');
  const meritContainer = document.getElementById('meritContainer');
  
  // Check if either container has content
  if ((!reportContainer || reportContainer.innerHTML.trim() === '') && 
      (!meritContainer || meritContainer.innerHTML.trim() === '')) {
    alert('No report content to download. Please generate a report first.');
    return;
  }
  
  try {
    // Ensure html2pdf library is available
    if (typeof html2pdf === 'undefined') {
      // Try to load it dynamically
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js';
      script.onload = function() {
        // Retry the download after library is loaded
        performDownload();
      };
      script.onerror = function() {
        alert('Failed to load PDF library. Please check your internet connection and try again.');
      };
      document.head.appendChild(script);
    } else {
      // Library is already loaded
      performDownload();
    }
    
    function performDownload() {
      // Use html2pdf library for PDF generation
      if (typeof html2pdf !== 'undefined') {
        // Combine content from both containers
        const content = (reportContainer ? reportContainer.innerHTML : '') + 
                        (meritContainer ? meritContainer.innerHTML : '');
        
        if (content.trim() === '') {
          alert('No report content to download. Please generate a report first.');
          return;
        }
        
        // Create a temporary element with the content
        const element = document.createElement('div');
        element.innerHTML = `
          <div style="font-family: Arial, sans-serif; margin: 0; font-size: 10px; line-height: 1.2;">
            ${content}
          </div>
        `;
        
        // Configure html2pdf options
        const options = {
          margin: 5,
          filename: 'student_report_form.pdf',
          image: { type: 'jpeg', quality: 0.98 },
          html2canvas: { scale: 1, useCORS: true },
          jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
          pagebreak: { mode: ['avoid-all', 'css', 'legacy'] }
        };
        
        // Generate and save PDF directly to desktop
        html2pdf().set(options).from(element).save();
      } else {
        // Fallback to print method if html2pdf is not available
        alert('PDF library not loaded. This may be due to a network issue. Please check your internet connection and try again. As a fallback, you can use the Print option to save as PDF.');
        console.error('html2pdf library not available - falling back to print method');
        
        // Try alternative method to save as PDF using browser's print functionality
        try {
          window.print();
        } catch (printError) {
          console.error('Error with print fallback:', printError);
          alert('Unable to generate PDF. Please ensure you have an active internet connection and try refreshing the page.');
        }
      }
    }
  } catch (error) {
    console.error('Error downloading PDF report:', error);
    alert('Error downloading PDF report: ' + error.message);
  }
}

// ======= DOWNLOAD REPORT AS PDF FUNCTION (FIXED VERSION) =======
function downloadReportAsPDF() {
  // Check if there's content to download
  const reportContainer = document.getElementById('reportContainer');
  const meritContainer = document.getElementById('meritContainer');
  
  // Check if either container has content
  if ((!reportContainer || reportContainer.innerHTML.trim() === '') && 
      (!meritContainer || meritContainer.innerHTML.trim() === '')) {
    alert('No report content to download. Please generate a report first.');
    return;
  }
  
  try {
    // Ensure html2pdf library is available
    if (typeof html2pdf === 'undefined') {
      // Try to load it dynamically
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js';
      script.onload = function() {
        // Retry the download after library is loaded
        performPDFDownload();
      };
      script.onerror = function() {
        alert('Failed to load PDF library. Please check your internet connection and try again.');
      };
      document.head.appendChild(script);
    } else {
      // Library is already loaded
      performPDFDownload();
    }
    
    function performPDFDownload() {
      // Use html2pdf library if available for better PDF generation
      if (typeof html2pdf !== 'undefined') {
        // Combine content from both containers, removing charts and action buttons
        const reportContent = reportContainer ? reportContainer.innerHTML : '';
        const meritContent = meritContainer ? meritContainer.innerHTML : '';
        
        // Clean the content by removing charts and action buttons
        const cleanReportContent = reportContent
          .replace(/<canvas[^>]*>.*?<\/canvas>/g, '')
          .replace(/<div[^>]*class="chart-section"[^>]*>.*?<\/div>/g, '<div class="chart-section" style="text-align: center; color: #666; margin: 20px 0;"><p>Charts removed for printing</p></div>')
          .replace(/<div[^>]*class="[^"]*report-actions[^"]*"[^>]*>.*?<\/div>/g, '');
        
        const cleanMeritContent = meritContent
          .replace(/<canvas[^>]*>.*?<\/canvas>/g, '')
          .replace(/<div[^>]*class="chart-section"[^>]*>.*?<\/div>/g, '<div class="chart-section" style="text-align: center; color: #666; margin: 20px 0;"><p>Charts removed for printing</p></div>')
          .replace(/<div[^>]*class="[^"]*report-actions[^"]*"[^>]*>.*?<\/div>/g, '');
        
        const content = cleanReportContent + cleanMeritContent;
        
        if (content.trim() === '') {
          alert('No report content to download. Please generate a report first.');
          return;
        }
        
        // Create a temporary element with the content
        const element = document.createElement('div');
        element.innerHTML = `
          <div style="font-family: Arial, sans-serif; margin: 0; font-size: 10px; line-height: 1.2; width: 210mm; min-height: 297mm; padding: 10mm; box-sizing: border-box;">
            ${content}
          </div>
        `;
        
        // Configure html2pdf options
        const options = {
          margin: 5,
          filename: 'report.pdf',
          image: { type: 'jpeg', quality: 0.98 },
          html2canvas: { scale: 1, useCORS: true },
          jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
          pagebreak: { mode: ['avoid-all', 'css', 'legacy'] }
        };
        
        // Generate and save PDF
        html2pdf().set(options).from(element).save();
      } else {
        // Fallback to print method if html2pdf is not available
        alert('PDF library not loaded. Please check your internet connection and try again.');
        console.error('html2pdf library not available');
      }
    }
  } catch (error) {
    console.error('Error downloading PDF report:', error);
    alert('Error downloading PDF report: ' + error.message);
    // Additional fallback - try to open print dialog
    try {
      window.print();
    } catch (printError) {
      console.error('Error opening print dialog:', printError);
    }
  }
}

// ======= DOWNLOAD REPORT AS EXCEL FUNCTION (FIXED VERSION) =======
function downloadReportAsExcel() {
  // Check if there's content to download
  const reportContainer = document.getElementById('reportContainer');
  const meritContainer = document.getElementById('meritContainer');
  
  // Check if either container has content
  if ((!reportContainer || reportContainer.innerHTML.trim() === '') && 
      (!meritContainer || meritContainer.innerHTML.trim() === '')) {
    alert('No report content to download. Please generate a report first.');
    return;
  }
  
  try {
    // Ensure XLSX library is available
    if (typeof XLSX === 'undefined') {
      // Try to load it dynamically
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js';
      script.onload = function() {
        // Retry the download after library is loaded
        performExcelDownload();
      };
      script.onerror = function() {
        alert('Failed to load Excel library. Please check your internet connection and try again.');
      };
      document.head.appendChild(script);
    } else {
      // Library is already loaded
      performExcelDownload();
    }
    
    function performExcelDownload() {
      // Check if XLSX library is available
      if (typeof XLSX !== 'undefined') {
        // Create worksheet data
        const workbook = XLSX.utils.book_new();
        
        // Process report container (individual student reports)
        if (reportContainer && reportContainer.innerHTML.trim() !== '') {
          const reportCards = reportContainer.querySelectorAll('.report-card');
          if (reportCards.length > 0) {
            reportCards.forEach((card, index) => {
              const studentName = card.querySelector('.info-column:first-child p:first-child')?.textContent.replace('Name: ', '') || `Student_${index + 1}`;
              const worksheetData = extractTableDataFromReportCard(card);
              const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
              XLSX.utils.book_append_sheet(workbook, worksheet, `Report_${studentName.substring(0, 20)}`);
            });
          } else {
            // If no report cards, create a simple worksheet with container content
            const worksheetData = [['Report Content'], [reportContainer.innerHTML]];
            const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
            XLSX.utils.book_append_sheet(workbook, worksheet, 'Report_Content');
          }
        }
        
        // Process merit container (merit list)
        if (meritContainer && meritContainer.innerHTML.trim() !== '') {
          const meritTable = meritContainer.querySelector('.report-table');
          if (meritTable) {
            const worksheetData = extractTableData(meritTable);
            const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
            XLSX.utils.book_append_sheet(workbook, worksheet, 'Merit_List');
          }
        }
        
        // Download the workbook
        XLSX.writeFile(workbook, 'reports.xlsx');
      } else {
        alert('Excel library not loaded. Please check your internet connection and try again.');
        console.error('XLSX library not available');
        return;
      }
    }
  } catch (error) {
    console.error('Error downloading Excel report:', error);
    alert('Error downloading Excel report: ' + error.message);
    
    // Fallback - try to copy content to clipboard
    try {
      const content = (reportContainer ? reportContainer.innerText : '') + 
                      (meritContainer ? meritContainer.innerText : '');
      navigator.clipboard.writeText(content);
      alert('Report content copied to clipboard as Excel download failed.');
    } catch (clipboardError) {
      console.error('Error copying to clipboard:', clipboardError);
    }
  }
}

// Helper function to extract table data from HTML table
function extractTableData(table) {
  const data = [];
  
  // Extract headers
  const headers = table.querySelectorAll('thead th');
  if (headers.length > 0) {
    const headerRow = [];
    headers.forEach(header => {
      headerRow.push(header.textContent.trim());
    });
    data.push(headerRow);
  }
  
  // Extract rows
  const rows = table.querySelectorAll('tbody tr');
  rows.forEach(row => {
    const rowData = [];
    const cells = row.querySelectorAll('td');
    cells.forEach(cell => {
      rowData.push(cell.textContent.trim());
    });
    data.push(rowData);
  });
  
  return data;
}

// Helper function to extract data from report card
function extractTableDataFromReportCard(card) {
  const data = [];
  
  // Add student information
  const infoColumns = card.querySelectorAll('.info-column');
  infoColumns.forEach(column => {
    const paragraphs = column.querySelectorAll('p');
    paragraphs.forEach(p => {
      data.push([p.textContent]);
    });
  });
  
  // Add empty row for spacing
  data.push([]);
  
  // Add subject table data if exists
  const table = card.querySelector('.report-table');
  if (table) {
    data.push(...extractTableData(table));
  }
  
  return data;
}

// ======= DOWNLOAD MERIT LIST AS EXCEL FUNCTION =======
function downloadMeritListAsExcel() {
  const meritContainer = document.getElementById('meritContainer');
  
  if (!meritContainer || meritContainer.innerHTML.trim() === '') {
    alert('No merit list to download. Please generate a merit list first.');
    return;
  }
  
  try {
    // Check if XLSX library is available
    if (typeof XLSX === 'undefined') {
      alert('Excel library not loaded. Please check your internet connection and try again.');
      console.error('XLSX library not available');
      return;
    }
    
    // Create workbook and worksheet
    const workbook = XLSX.utils.book_new();
    
    // Process merit list table
    const meritTable = meritContainer.querySelector('.report-table');
    if (meritTable) {
      const worksheetData = extractTableData(meritTable);
      const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Merit_List');
    } else {
      // If no table found, create a simple worksheet with container content
      const worksheetData = [['Merit List Content'], [meritContainer.innerText]];
      const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Merit_List');
    }
    
    // Download the workbook
    XLSX.writeFile(workbook, 'merit_list.xlsx');
  } catch (error) {
    console.error('Error downloading Excel merit list:', error);
    alert('Error downloading Excel merit list: ' + error.message);
    
    // Fallback - try to copy content to clipboard
    try {
      navigator.clipboard.writeText(meritContainer.innerText);
      alert('Merit list content copied to clipboard as Excel download failed.');
    } catch (clipboardError) {
      console.error('Error copying to clipboard:', clipboardError);
    }
  }
}

// ======= DOWNLOAD MERIT LIST AS PDF FUNCTION =======
function downloadMeritListAsPDF() {
  const meritContainer = document.getElementById('meritContainer');
  
  if (!meritContainer || meritContainer.innerHTML.trim() === '') {
    alert('No merit list to download. Please generate a merit list first.');
    return;
  }
  
  try {
    // Check if html2pdf library is available
    if (typeof html2pdf !== 'undefined') {
      // Create a temporary element with the content
      const element = document.createElement('div');
      element.innerHTML = `
        <div style="font-family: Arial, sans-serif; margin: 20px; font-size: 12px;">
          ${meritContainer.innerHTML}
        </div>
      `;
      
      // Configure html2pdf options
      const options = {
        margin: 10,
        filename: 'merit_list.pdf',
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
      };
      
      // Generate and save PDF
      html2pdf().set(options).from(element).save();
    } else {
      // Fallback to print method if html2pdf is not available
      alert('PDF library not loaded. Please check your internet connection and try again.');
      console.error('html2pdf library not available');
      
      // Additional fallback - try to open print dialog
      try {
        window.print();
      } catch (printError) {
        console.error('Error opening print dialog:', printError);
      }
    }
  } catch (error) {
    console.error('Error downloading PDF merit list:', error);
    alert('Error downloading PDF merit list: ' + error.message);
    
    // Additional fallback - try to copy content to clipboard
    try {
      navigator.clipboard.writeText(meritContainer.innerText);
      alert('Merit list content copied to clipboard as PDF download failed.');
    } catch (clipboardError) {
      console.error('Error copying to clipboard:', clipboardError);
    }
  }
}

// ======= DOWNLOAD INDIVIDUAL REPORT AS PDF FUNCTION =======
// Also add a function to make charts static and easier to download
function makeChartsStatic() {
  // Use the new charts.js functionality
  if (typeof window.makeChartsStatic === 'function') {
    window.makeChartsStatic();
  } else {
    console.error('makeChartsStatic functionality not available');
    
    // Fallback to original implementation
    const canvases = document.querySelectorAll('canvas');
    canvases.forEach(canvas => {
      try {
        // Create an image from the canvas
        const img = document.createElement('img');
        img.src = canvas.toDataURL('image/png');
        img.style.width = canvas.width + 'px';
        img.style.height = canvas.height + 'px';
        
        // Replace canvas with image
        canvas.parentNode.replaceChild(img, canvas);
      } catch (e) {
        console.warn('Could not convert canvas to image:', e);
      }
    });
    
    // Update download buttons to reflect that charts are now static
    const downloadButtons = document.querySelectorAll('button[onclick*="download"]');
    downloadButtons.forEach(button => {
      if (button.textContent.includes('Download')) {
        button.innerHTML = button.innerHTML.replace('Download', 'Download Static');
      }
    });
  }
}

// ======= DOWNLOAD REPORT FORM TO DESKTOP INSTANTLY =======
function downloadReportFormToDesktop() {
  // Check if there's content to download
  const reportContainer = document.getElementById('reportContainer');
  const meritContainer = document.getElementById('meritContainer');
  
  // Check if either container has content
  if ((!reportContainer || reportContainer.innerHTML.trim() === '') && 
      (!meritContainer || meritContainer.innerHTML.trim() === '')) {
    alert('No report content to download. Please generate a report first.');
    return;
  }
  
  try {
    // Use html2pdf library if available for better PDF generation
    if (typeof html2pdf !== 'undefined') {
      // Combine content from both containers
      const content = (reportContainer ? reportContainer.innerHTML : '') + 
                      (meritContainer ? meritContainer.innerHTML : '');
      
      if (content.trim() === '') {
        alert('No report content to download. Please generate a report first.');
        return;
      }
      
      // Create a temporary element with the content
      const element = document.createElement('div');
      element.innerHTML = `
        <div style="font-family: Arial, sans-serif; margin: 20px; font-size: 12px;">
          ${content}
        </div>
      `;
      
      // Configure html2pdf options
      const options = {
        margin: 10,
        filename: 'student_report_form.pdf',
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
      };
      
      // Generate and save PDF directly to desktop
      html2pdf().set(options).from(element).save();
    } else {
      // Fallback to print method if html2pdf is not available
      alert('PDF library not loaded. This may be due to a network issue. Please check your internet connection and try again. As a fallback, you can use the Print option to save as PDF.');
      console.error('html2pdf library not available - falling back to print method');
      
      // Try alternative method to save as PDF using browser's print functionality
      try {
        window.print();
      } catch (printError) {
        console.error('Error with print fallback:', printError);
        alert('Unable to generate PDF. Please ensure you have an active internet connection and try refreshing the page.');
      }
    }  } catch (error) {
    console.error('Error downloading PDF report:', error);
    alert('Error downloading PDF report: ' + error.message);
  }
}

// Export functions to global scope
window.printReportForm = printReportForm;
window.downloadReportAsPDF = downloadReportAsPDF;
window.downloadReportAsExcel = downloadReportAsExcel;
window.downloadMeritListAsExcel = downloadMeritListAsExcel;
window.downloadMeritListAsPDF = downloadMeritListAsPDF;
window.downloadReportFormToDesktop = downloadReportFormToDesktop; // Add new function
window.printReportDirect = printReportDirect; // Add direct print function

// Export the new functions to global scope
window.makeChartsStatic = makeChartsStatic;

// Add library check function
window.checkDownloadLibraries = function() {
  const libraries = {
    html2pdf: typeof html2pdf !== 'undefined',
    XLSX: typeof XLSX !== 'undefined'
  };
  console.log('Download libraries status:', libraries);
  
  if (!libraries.html2pdf) {
    console.error('html2pdf library not loaded');
  }
  
  if (!libraries.XLSX) {
    console.error('XLSX library not loaded');
  }
  
  return libraries;
};

})();
