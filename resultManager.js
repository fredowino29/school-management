/**
 * Results Manager Module
 * Handles the display and management of exam results
 */

// Create ResultsManager object
const ResultsManager = {
  // Initialize the results manager
  init: function() {
    console.log('Initializing ResultsManager');
    // No need to render the page since it's now static HTML
    // Just populate the exam select
    this.populateExamSelect();
  },

  // Populate exam select dropdown
  populateExamSelect: function() {
    const examSelect = document.getElementById('resultsExamSelect');
    if (!examSelect) return;

    // Clear existing options
    examSelect.innerHTML = '<option value="">Select Exam</option>';

    // Get exams from DataStoreWrapper
    if (typeof DataStoreWrapper !== 'undefined' && typeof DataStoreWrapper.getExams === 'function') {
      const exams = DataStoreWrapper.getExams();
      console.log('Populating exam select with exams:', exams);
      exams.forEach(exam => {
        const option = document.createElement('option');
        option.value = exam.id;
        option.textContent = exam.name + ' (Term ' + exam.term + ' ' + exam.year + ')';
        examSelect.appendChild(option);
      });
    }
  },

  // Refresh exam list
  refreshExamList: function() {
    console.log('Refreshing exam list...');
    this.populateExamSelect();
  },

  // View results dashboard
  viewResultsDashboard: function() {
    console.log('Viewing results dashboard...');
    const selectedExam = document.getElementById('resultsExamSelect').value;
    const selectedClass = document.getElementById('resultsClassSelect').value;
    const selectedStream = document.getElementById('resultsStreamSelect').value;
    
    console.log('Selected values - Exam:', selectedExam, 'Class:', selectedClass, 'Stream:', selectedStream);
    
    if (!selectedExam) {
      alert('Please select an exam first.');
      return;
    }
    
    if (!selectedClass) {
      alert('Please select a class first.');
      return;
    }
    
    // Load the view results content dynamically
    this.loadViewResults(selectedExam, selectedClass, selectedStream);
  },

  // Load view results content
  loadViewResults: function(examId, classId, streamId) {
    console.log('Loading view results with parameters - Exam:', examId, 'Class:', classId, 'Stream:', streamId);
    // Call the renderViewResults function from viewResult.js with all selected parameters
    if (typeof renderViewResults === 'function') {
      renderViewResults(examId, classId, streamId);
    } else {
      // If viewResult.js functionality is not available, show a message
      const container = document.getElementById('resultsContainer');
      if (container) {
        container.innerHTML = `
          <div class="table-card">
            <h3>Results View</h3>
            <p>Results viewing functionality is not available.</p>
          </div>
        `;
      }
    }
  }

};

// Auto-initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
  // Check if we're on the results page
  const resultsPage = document.getElementById('resultsPage');
  if (resultsPage) {
    // Initialize ResultsManager when results page is active
    const observer = new MutationObserver(function(mutations) {
      mutations.forEach(function(mutation) {
        if (mutation.type === 'attributes' && mutation.attributeName === 'class') {
          if (resultsPage.classList.contains('active')) {
            ResultsManager.init();
          }
        }
      });
    });

    // Observe class attribute changes
    observer.observe(resultsPage, {
      attributes: true,
      attributeFilter: ['class']
    });

    // Also initialize if already active
    if (resultsPage.classList.contains('active')) {
      ResultsManager.init();
    }
  }
});