/* ========================================
   DATA STORE WRAPPER
   Provides a unified interface to level-specific DataStores
   Automatically detects which DataStore is available
   ======================================== */

const DataStoreWrapper = (() => {
  // Detect which DataStore is available
  function getActiveDataStore() {
    // Check for level-specific DataStores in order of likelihood
    if (typeof DataStore !== 'undefined') {
      return DataStore;
    }
    
    console.error('No DataStore found! Make sure a level-specific JavaScript file is included.');
    return null;
  }

  // Wrapper functions that delegate to the active DataStore
  return {
    // Students
    getStudents() {
      const ds = getActiveDataStore();
      return ds ? ds.getStudents() : [];
    },
    
    addStudent(student) {
      const ds = getActiveDataStore();
      return ds ? ds.addStudent(student) : null;
    },
    
    updateStudent(id, updates) {
      const ds = getActiveDataStore();
      if (ds) ds.updateStudent(id, updates);
    },
    
    removeStudent(id) {
      const ds = getActiveDataStore();
      if (ds) ds.removeStudent(id);
    },

    // Teachers
    getTeachers() {
      const ds = getActiveDataStore();
      return ds ? ds.getTeachers() : [];
    },
    
    addTeacher(teacher) {
      const ds = getActiveDataStore();
      return ds ? ds.addTeacher(teacher) : null;
    },
    
    updateTeacher(id, updates) {
      const ds = getActiveDataStore();
      if (ds) ds.updateTeacher(id, updates);
    },
    
    removeTeacher(id) {
      const ds = getActiveDataStore();
      if (ds) ds.removeTeacher(id);
    },

    // Exams
    getExams() {
      const ds = getActiveDataStore();
      return ds ? ds.getExams() : [];
    },
    
    addExam(exam) {
      const ds = getActiveDataStore();
      return ds ? ds.addExam(exam) : null;
    },
    
    updateExam(id, updates) {
      const ds = getActiveDataStore();
      if (ds) ds.updateExam(id, updates);
    },
    
    removeExam(id) {
      const ds = getActiveDataStore();
      if (ds) ds.removeExam(id);
    },

    // Marks
    getMarks() {
      const ds = getActiveDataStore();
      return ds ? ds.getMarks() : [];
    },
    
    addMark(mark) {
      const ds = getActiveDataStore();
      return ds ? ds.addMark(mark) : null;
    },
    
    updateMark(id, updates) {
      const ds = getActiveDataStore();
      if (ds) ds.updateMark(id, updates);
    },
    
    removeMark(id) {
      const ds = getActiveDataStore();
      if (ds) ds.removeMark(id);
    },
    
    addOrUpdateMark(mark) {
      const ds = getActiveDataStore();
      if (!ds) return null;
      
      // Check if mark already exists
      const existingMarks = ds.getMarks();
      const existing = existingMarks.find(m => 
        m.examId === mark.examId && 
        m.studentId === mark.studentId && 
        m.subject === mark.subject
      );
      
      if (existing) {
        // Update existing mark
        ds.updateMark(existing.id, mark);
        return existing.id;
      } else {
        // Add new mark
        return ds.addMark(mark);
      }
    },

    // Books
    getBooks() {
      const ds = getActiveDataStore();
      return ds ? ds.getBooks() : [];
    },
    
    addBook(book) {
      const ds = getActiveDataStore();
      return ds ? ds.addBook(book) : null;
    },
    
    updateBook(id, updates) {
      const ds = getActiveDataStore();
      if (ds) ds.updateBook(id, updates);
    },
    
    removeBook(id) {
      const ds = getActiveDataStore();
      if (ds) ds.removeBook(id);
    },

    // Loans
    getLoans() {
      const ds = getActiveDataStore();
      return ds ? ds.getLoans() : [];
    },
    
    addLoan(loan) {
      const ds = getActiveDataStore();
      return ds ? ds.addLoan(loan) : null;
    },
    
    returnLoan(id) {
      const ds = getActiveDataStore();
      if (ds) ds.returnLoan(id);
    },

    // Fees
    getFees() {
      const ds = getActiveDataStore();
      return ds ? ds.getFees() : [];
    },
    
    addFee(fee) {
      const ds = getActiveDataStore();
      return ds ? ds.addFee(fee) : null;
    },
    
    recordPayment(feeId, amount) {
      const ds = getActiveDataStore();
      if (ds) ds.recordPayment(feeId, amount);
    },

    // Staff
    getStaff() {
      const ds = getActiveDataStore();
      return ds ? ds.getStaff() : [];
    },
    
    addStaff(staff) {
      const ds = getActiveDataStore();
      return ds ? ds.addStaff(staff) : null;
    },
    
    updateStaff(id, updates) {
      const ds = getActiveDataStore();
      if (ds) ds.updateStaff(id, updates);
    },
    
    removeStaff(id) {
      const ds = getActiveDataStore();
      if (ds) ds.removeStaff(id);
    },

    // Payroll
    computePayroll(month, year) {
      const ds = getActiveDataStore();
      return ds ? ds.computePayroll(month, year) : [];
    },
    
    getPayroll() {
      const ds = getActiveDataStore();
      return ds ? ds.getPayroll() : [];
    },

    // Activity
    getActivity() {
      const ds = getActiveDataStore();
      return ds ? ds.getActivity() : [];
    },
    
    log(message) {
      const ds = getActiveDataStore();
      if (ds) ds.log(message);
    },
    
    // Data loading (localStorage loads automatically, but this ensures DataStore is initialized)
    loadAllData() {
      const ds = getActiveDataStore();
      if (ds && typeof ds.loadAllData === 'function') {
        ds.loadAllData();
      } else {
        // For localStorage-based stores, data is automatically available
        // This is a no-op but prevents errors
        console.log('DataStore data is automatically available from localStorage');
      }
    },
    
    // Data saving (if needed)
    saveAllData() {
      const ds = getActiveDataStore();
      if (ds && typeof ds.saveAllData === 'function') {
        ds.saveAllData();
      } else {
        // For localStorage-based stores, data is automatically saved
        console.log('DataStore data is automatically saved to localStorage');
      }
    }
  };
})();