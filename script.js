/* ========================================
   MAIN APPLICATION LOGIC
   Kenya Education Analytics - 8-4-4 System
   Dynamic Navigation, Login, Dashboard
======================================== */

// ------------------------------
// Global Initialization
// ------------------------------
document.addEventListener('DOMContentLoaded', () => {
  initializeApp();
});

// ------------------------------
// APP INITIALIZATION
// ------------------------------
function initializeApp() {
  console.log('Initializing Kenya Education Analytics...');
  
  // Load or initialize data
  if (typeof DataStoreWrapper !== 'undefined') {
    DataStoreWrapper.loadAllData();
  }

  // Populate navigation dynamically
  console.log('About to call populateSidebar from initializeApp');
  populateSidebar();
  console.log('Finished calling populateSidebar from initializeApp');

  // Display dashboard stats
  updateDashboardStats();

  // Activate tab switching
  setupLoginTabs();

  // Ensure forms and filters reset
  resetFilters();
  
  // Populate subjects grid if on student management page
  if (typeof populateSubjectsGrid !== 'undefined') {
    populateSubjectsGrid();
  }
  
  // Load exams table if on exams page
  if (typeof loadExamsTable !== 'undefined') {
    loadExamsTable();
  }
  
  // Load exams into selects
  if (typeof loadExamsIntoSelects !== 'undefined') {
    loadExamsIntoSelects();
  }
  
  // Populate results selects
  if (typeof populateResultsSelects !== 'undefined') {
    populateResultsSelects();
  }
}

// ------------------------------
// LOGIN HANDLING
// ------------------------------
function handleLogin(event, type) {
  event.preventDefault();

  if (type === 'pin') {
    const pin = document.getElementById('pinInput').value.trim();
    if (pin === '9876') {
      loginSuccess('Admin (PIN)');
    } else {
      showAlert('Invalid PIN. Please try again.', 'error');
    }
  } else if (type === 'password') {
    const email = document.getElementById('emailInput').value.trim();
    const password = document.getElementById('passwordInput').value.trim();

    if (email === 'admin@school.edu' && password === 'Admin2024!') {
      loginSuccess('Admin (Password)');
    } else {
      showAlert('Invalid email or password.', 'error');
    }
  }
}

function loginSuccess(user) {
  console.log('Login successful:', user);
  document.getElementById('loginScreen').style.display = 'none';
  document.getElementById('mainApp').style.display = 'flex';
  showAlert(`Welcome, ${user}!`, 'success');
  updateDashboardStats();
}

// ------------------------------
// LOGOUT
// ------------------------------
function logout() {
  document.getElementById('mainApp').style.display = 'none';
  document.getElementById('loginScreen').style.display = 'flex';
  document.getElementById('pinInput').value = '';
  document.getElementById('emailInput').value = '';
  document.getElementById('passwordInput').value = '';
  showAlert('You have been logged out successfully.', 'info');
}

// ------------------------------
// SIDEBAR NAVIGATION
// ------------------------------
function populateSidebar() {
  console.log('populateSidebar function called');
  const sidebarNav = document.getElementById('sidebarNav');
  if (!sidebarNav) {
    console.log('Sidebar navigation element not found');
    return;
  }
  
  console.log('Sidebar navigation element found');

  const pages = [
    { id: 'dashboardPage', label: 'Dashboard', icon: 'fa-home' },
    { id: 'studentsPage', label: 'Students', icon: 'fa-users' },
    { id: 'myClassPage', label: 'My Class', icon: 'fa-chalkboard' }, // Added My Class button
    { id: 'teachersPage', label: 'Teachers', icon: 'fa-chalkboard-teacher' },
    { id: 'examsPage', label: 'Exams', icon: 'fa-clipboard-list' },
    { id: 'smsPage', label: 'SMS', icon: 'fa-sms' },
    { id: 'financePage', label: 'Finance', icon: 'fa-money-bill-wave' },
    { id: 'libraryPage', label: 'Library', icon: 'fa-book' },
    { id: 'settingsPage', label: 'Settings', icon: 'fa-cog' }
  ];

  sidebarNav.innerHTML = pages.map(
    page => `
    <button class="nav-btn" onclick="showPage('${page.id}')">
      <i class="fas ${page.icon}"></i>
      <span>${page.label}</span>
    </button>`
  ).join('');
  
  console.log('Sidebar populated with', pages.length, 'items');
}

// Mobile menu toggle function
function toggleMobileMenu() {
    const sidebarNav = document.getElementById('sidebarNav');
    const hamburgerMenu = document.querySelector('.hamburger-menu');
    
    if (sidebarNav && hamburgerMenu) {
        sidebarNav.classList.toggle('active');
        hamburgerMenu.classList.toggle('active');
        
        // Improve accessibility
        const isExpanded = sidebarNav.classList.contains('active');
        hamburgerMenu.setAttribute('aria-expanded', isExpanded);
        
        // Focus first link when menu opens
        if (isExpanded) {
            setTimeout(() => {
                const firstLink = sidebarNav.querySelector('.nav-btn');
                if (firstLink) firstLink.focus();
            }, 100);
        }
    }
}

// Close mobile menu when clicking outside
document.addEventListener('click', function(event) {
    const sidebar = document.querySelector('.sidebar');
    const hamburgerMenu = document.querySelector('.hamburger-menu');
    const sidebarNav = document.getElementById('sidebarNav');
    
    if (sidebar && hamburgerMenu && sidebarNav &&
        !sidebar.contains(event.target) && 
        !hamburgerMenu.contains(event.target) &&
        sidebarNav.classList.contains('active')) {
        sidebarNav.classList.remove('active');
        hamburgerMenu.classList.remove('active');
        hamburgerMenu.setAttribute('aria-expanded', 'false');
    }
});

// Close mobile menu when resizing to desktop
window.addEventListener('resize', function() {
    const sidebarNav = document.getElementById('sidebarNav');
    const hamburgerMenu = document.querySelector('.hamburger-menu');
    
    // Ensure sidebar is visible on desktop
    if (window.innerWidth > 768 && sidebarNav && hamburgerMenu) {
        sidebarNav.classList.remove('active');
        hamburgerMenu.classList.remove('active');
        hamburgerMenu.setAttribute('aria-expanded', 'false');
    }
});

// Close mobile menu when escape key is pressed
document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape') {
        const sidebarNav = document.getElementById('sidebarNav');
        const hamburgerMenu = document.querySelector('.hamburger-menu');
        
        if (sidebarNav && hamburgerMenu && sidebarNav.classList.contains('active')) {
            sidebarNav.classList.remove('active');
            hamburgerMenu.classList.remove('active');
            hamburgerMenu.setAttribute('aria-expanded', 'false');
            
            // Focus the hamburger menu button
            hamburgerMenu.focus();
        }
    }
});

// ------------------------------
// PAGE NAVIGATION
// ------------------------------
function showPage(pageId) {
    // Special handling for finance page - open in new tab directly
    if (pageId === 'financePage') {
        window.open('finance.html', '_blank');
        return;
    }
    
    // Special handling for SMS page - open in new tab directly
    if (pageId === 'smsPage') {
        window.open('sms.html', '_blank');
        return;
    }
    
    // Special handling for Library page - open in new tab directly
    if (pageId === 'libraryPage') {
        window.open('library.html', '_blank');
        return;
    }
    
    // Hide all pages
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    
    // Remove active class from all nav buttons
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Show selected page
    const pageElement = document.getElementById(pageId);
    if (pageElement) {
        pageElement.classList.add('active');
    }
    
    // Add active class to clicked button
    const activeButton = event ? event.target.closest('.nav-btn') : 
                         document.querySelector(`.nav-btn[onclick="showPage('${pageId}')"]`);
    if (activeButton) {
        activeButton.classList.add('active');
    }
    
    // Load page-specific data
    switch(pageId) {
        case 'dashboardPage':
            updateDashboardStats();
            break;
        case 'studentsPage':
            if (typeof loadStudentsTable !== 'undefined') {
                loadStudentsTable();
            }
            break;
        case 'teachersPage':
            if (typeof loadTeachersTable !== 'undefined') {
                loadTeachersTable();
            }
            break;
        case 'examsPage':
            if (typeof loadExamsTable !== 'undefined') {
                loadExamsTable();
            }
            break;
        case 'smsPage':
            if (typeof loadSmsHistory !== 'undefined') {
                loadSmsHistory();
            }
            break;
        case 'settingsPage':
            if (typeof loadSchoolSettings !== 'undefined') {
                loadSchoolSettings();
            }
            break;
    }
}

// ------------------------------
// DASHBOARD STATISTICS
// ------------------------------
function updateDashboardStats() {
  const students = DataManager.getStudents ? DataManager.getStudents() : [];
  const teachers = DataManager.getTeachers ? DataManager.getTeachers() : [];
  const exams = DataManager.getExams ? DataManager.getExams() : [];

  document.getElementById('totalStudents').innerText = students.length;
  document.getElementById('totalTeachers').innerText = teachers.length;
  document.getElementById('totalExams').innerText = exams.length;

  const completedExams = exams.filter(e => e.status === 'Completed').length;
  document.getElementById('completedExams').innerText = completedExams;

  // Populate recent exams
  const recentExamsList = document.getElementById('recentExamsList');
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
  const ctx = document.getElementById('performanceChart');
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
          }
        },
        scales: {
          y: {
            beginAtZero: false,
            min: 50,
            max: 100,
            grid: {
              color: 'rgba(0, 0, 0, 0.05)'
            },
            ticks: {
              color: '#6b7280'
            }
          },
          x: {
            grid: {
              display: false
            },
            ticks: {
              color: '#6b7280'
            }
          }
        }
      }
    });
  } catch (e) {
    console.error('Error creating dashboard chart:', e);
  }
}

// Initialize subject performance chart
function initializeSubjectPerformanceChart(exams) {
  const ctx = document.getElementById('subjectPerformanceChart');
  if (!ctx) {
    console.error('Subject performance chart canvas not found');
    return;
  }

  // Sample data - in a real app, this would come from actual exam data
  const subjects = ['Mathematics', 'English', 'Kiswahili', 'Physics', 'Chemistry', 'Biology'];
  const performance = [85, 78, 82, 76, 88, 88]; // Mock performance percentages

  // Check if a chart instance already exists and destroy it
  if (window.subjectPerformanceChart) {
    try {
      window.subjectPerformanceChart.destroy();
      console.log('Previous subject performance chart destroyed');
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
          label: 'Performance (%)',
          data: performance,
          backgroundColor: [
            'rgba(16, 185, 129, 0.7)',
            'rgba(59, 130, 246, 0.7)',
            'rgba(245, 158, 11, 0.7)',
            'rgba(139, 92, 246, 0.7)',
            'rgba(239, 68, 68, 0.7)',
            'rgba(8, 145, 178, 0.7)'
          ],
          borderColor: [
            'rgba(16, 185, 129, 1)',
            'rgba(59, 130, 246, 1)',
            'rgba(245, 158, 11, 1)',
            'rgba(139, 92, 246, 1)',
            'rgba(239, 68, 68, 1)',
            'rgba(8, 145, 178, 1)'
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
            },
            ticks: {
              color: '#6b7280'
            }
          },
          x: {
            grid: {
              display: false
            },
            ticks: {
              color: '#6b7280'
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
  const ctx = document.getElementById('gradeDistributionChart');
  if (!ctx) {
    console.error('Grade distribution chart canvas not found');
    return;
  }

  // Sample data - in a real app, this would come from actual exam data
  const grades = ['A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D+', 'D', 'D-', 'E'];
  const distribution = [5, 8, 12, 15, 18, 20, 15, 10, 8, 5, 3, 2]; // Mock distribution

  // Check if a chart instance already exists and destroy it
  if (window.gradeDistributionChart) {
    try {
      window.gradeDistributionChart.destroy();
      console.log('Previous grade distribution chart destroyed');
      window.gradeDistributionChart = null;
    } catch (e) {
      console.error('Error destroying previous grade distribution chart:', e);
    }
  }

  // Create new chart
  try {
    window.gradeDistributionChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: grades,
        datasets: [{
          label: 'Number of Students',
          data: distribution,
          backgroundColor: 'rgba(16, 185, 129, 0.7)',
          borderColor: 'rgba(16, 185, 129, 1)',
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
            grid: {
              color: 'rgba(0, 0, 0, 0.05)'
            },
            ticks: {
              color: '#6b7280'
            }
          },
          x: {
            grid: {
              display: false
            },
            ticks: {
              color: '#6b7280'
            }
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
  const ctx = document.getElementById('genderPerformanceDashboardChart');
  if (!ctx) {
    console.error('Gender performance chart canvas not found');
    return;
  }

  // Sample data - in a real app, this would come from actual exam data
  const categories = ['Boys', 'Girls'];
  const performance = [78, 82]; // Mock performance percentages

  // Check if a chart instance already exists and destroy it
  if (window.genderPerformanceDashboardChart) {
    try {
      window.genderPerformanceDashboardChart.destroy();
      console.log('Previous gender performance chart destroyed');
      window.genderPerformanceDashboardChart = null;
    } catch (e) {
      console.error('Error destroying previous gender performance chart:', e);
    }
  }

  // Create new chart
  try {
    window.genderPerformanceDashboardChart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: categories,
        datasets: [{
          data: performance,
          backgroundColor: [
            'rgba(59, 130, 246, 0.7)',
            'rgba(245, 158, 11, 0.7)'
          ],
          borderColor: [
            'rgba(59, 130, 246, 1)',
            'rgba(245, 158, 11, 1)'
          ],
          borderWidth: 1
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom'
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
  const ctx = document.getElementById('examTrendChart');
  if (!ctx) {
    console.error('Exam trend chart canvas not found');
    return;
  }

  // Sample data - in a real app, this would come from actual exam data
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
  const trends = [75, 78, 80, 82, 85, 88]; // Mock performance trends

  // Check if a chart instance already exists and destroy it
  if (window.examTrendChart) {
    try {
      window.examTrendChart.destroy();
      console.log('Previous exam trend chart destroyed');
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
        labels: months,
        datasets: [{
          label: 'Performance Trend',
          data: trends,
          borderColor: '#8b5cf6',
          backgroundColor: 'rgba(139, 92, 246, 0.1)',
          borderWidth: 3,
          pointBackgroundColor: '#8b5cf6',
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
          }
        },
        scales: {
          y: {
            beginAtZero: false,
            min: 50,
            max: 100,
            grid: {
              color: 'rgba(0, 0, 0, 0.05)'
            },
            ticks: {
              color: '#6b7280'
            }
          },
          x: {
            grid: {
              display: false
            },
            ticks: {
              color: '#6b7280'
            }
          }
        }
      }
    });
  } catch (e) {
    console.error('Error creating exam trend chart:', e);
  }
}

// ------------------------------
// UTILITY FUNCTIONS
// ------------------------------

// Setup login tabs
function setupLoginTabs() {
    // This function would handle tab switching in the login form
    // Implementation depends on your specific login form structure
}

// Reset filters
function resetFilters() {
    // This function would reset any active filters in the application
    // Implementation depends on your specific filter structure
}

// Add table interactivity
function addTableInteractivity(tableId) {
    // This function would add interactive features to tables
    // Implementation depends on your specific table structure
}

// Show alert message
function showAlert(message, type = 'info') {
    // Create alert element
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.innerHTML = `
        <span>${message}</span>
        <button class="alert-close" onclick="this.parentElement.remove()">&times;</button>
    `;
    
    // Add to alerts container
    const container = document.getElementById('alertsContainer') || document.body;
    container.appendChild(alert);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (alert.parentElement) {
            alert.remove();
        }
    }, 5000);
}

// Populate subjects grid
function populateSubjectsGrid() {
    // This function would populate a grid of subjects for selection
    // Implementation depends on your specific subjects structure
}

// Load exams into selects
function loadExamsIntoSelects() {
    // Get all exams from DataStore
    const exams = DataStoreWrapper.getExams();
    
    // Update exam selects in different sections
    const examSelects = [
        'examSelect',           // Marks entry page
        'resultsExamSelect',    // Results page
        'reportExamSelect'      // Reports page
    ];
    
    examSelects.forEach(selectId => {
        const selectElement = document.getElementById(selectId);
        if (selectElement) {
            // Clear existing options except the first one (placeholder)
            selectElement.innerHTML = '<option value="">Select Exam</option>';
            
            // Add exam options
            exams.forEach(exam => {
                const option = document.createElement('option');
                option.value = exam.id;
                option.textContent = `${exam.name} (${exam.class || 'All Classes'}) - ${exam.year}`;
                selectElement.appendChild(option);
            });
        }
    });
}

// Populate results selects
function populateResultsSelects() {
    // This function would populate results dropdowns
    // Implementation depends on your specific results structure
}

// Open Library in new tab
function openLibraryInNewTab() {
    window.open('library.html', '_blank');
}

// Open Finance in new tab
function openFinanceInNewTab() {
    window.open('finance.html', '_blank');
}

// Close modal function
function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none';
    }
}

// Function to save subject teacher assignment
function saveSubjectTeacherAssignment(event) {
  event.preventDefault();
  
  const subjectName = document.getElementById('assignSubjectName').value;
  const className = document.getElementById('assignClassName').value;
  const teacherId = document.getElementById('assignSubjectTeacherSelect').value;
  
  if (!subjectName || !className || !teacherId) {
    showAlert('Please select a teacher.', 'error');
    return;
  }
  
  try {
    // Get the selected teacher
    const teacher = DataStoreWrapper.getTeachers().find(t => t.id === teacherId);
    if (!teacher) {
      showAlert('Teacher not found.', 'error');
      return;
    }
    
    // Update teacher with assigned subject and class
    const updatedTeacher = {
      ...teacher,
      subjects: teacher.subjects ? [...new Set([...teacher.subjects, subjectName])] : [subjectName],
      classes: teacher.classes ? [...new Set([...teacher.classes, className])] : [className]
    };
    
    // Save the updated teacher
    DataStoreWrapper.updateTeacher(teacherId, updatedTeacher);
    
    // Close modal and show success message
    closeModal('assignSubjectTeacherModal');
    showAlert(`Subject teacher assigned successfully for ${subjectName} in ${className}.`, 'success');
    
    // Refresh the subjects table if on My Class page
    if (typeof loadMyClassData === 'function') {
      loadMyClassData();
    }
  } catch (error) {
    console.error('Error assigning subject teacher:', error);
    showAlert('Error assigning subject teacher: ' + error.message, 'error');
  }
}

// Function to show assign subject teacher modal
function showAssignSubjectTeacherModal(subjectName, className) {
  // Set hidden fields
  document.getElementById('assignSubjectName').value = subjectName;
  document.getElementById('assignClassName').value = className;
  
  // Populate teacher select
  const teacherSelect = document.getElementById('assignSubjectTeacherSelect');
  const teachers = DataStoreWrapper.getTeachers();
  
  // Clear existing options
  teacherSelect.innerHTML = '<option value="">Select a Teacher</option>';
  
  // Add teachers as options
  teachers.forEach(teacher => {
    const option = document.createElement('option');
    option.value = teacher.id;
    option.textContent = `${teacher.name} (${teacher.tscNumber})`;
    teacherSelect.appendChild(option);
  });
  
  // Show the modal
  document.getElementById('assignSubjectTeacherModal').style.display = 'flex';
}

// Ensure sidebar is populated even if there are conflicts
window.addEventListener('load', function() {
    console.log('Window load event fired');
    // Small delay to ensure all scripts are loaded
    setTimeout(function() {
        try {
            console.log('Checking if sidebar needs to be populated');
            const sidebarNav = document.getElementById('sidebarNav');
            if (sidebarNav) {
                console.log('SidebarNav element found, innerHTML length:', sidebarNav.innerHTML.length);
                if (sidebarNav.innerHTML.trim() === '') {
                    console.log('Sidebar is empty, calling populateSidebar');
                    populateSidebar();
                    console.log('Sidebar populated on window load');
                } else {
                    console.log('Sidebar already has content');
                }
            } else {
                console.log('SidebarNav element not found');
            }
        } catch (e) {
            console.error('Error populating sidebar on window load:', e);
        }
    }, 500);
});

// Additional debugging to check if sidebar population works
console.log('Script.js loaded and DOMContentLoaded listener registered');

// Ensure sidebar is visible on desktop screens
window.addEventListener('resize', function() {
    const sidebarNav = document.getElementById('sidebarNav');
    if (window.innerWidth > 768 && sidebarNav) {
        // Remove the 'active' class on desktop to ensure normal display
        sidebarNav.classList.remove('active');
        console.log('Removed active class from sidebar on desktop resize');
    }
});

// Also check on initial load
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOMContentLoaded event fired for resize check');
    const sidebarNav = document.getElementById('sidebarNav');
    if (window.innerWidth > 768 && sidebarNav) {
        // Remove the 'active' class on desktop to ensure normal display
        sidebarNav.classList.remove('active');
        console.log('Removed active class from sidebar on desktop load');
    }
});

// Direct call to ensure sidebar is populated
console.log('Direct call to populateSidebar');
try {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', populateSidebar);
        console.log('Scheduled populateSidebar for DOMContentLoaded');
    } else {
        populateSidebar();
        console.log('Called populateSidebar immediately');
    }
} catch (e) {
    console.error('Error in direct populateSidebar call:', e);
}
