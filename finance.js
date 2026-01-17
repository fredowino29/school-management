/* ========================================
   FINANCIAL MANAGEMENT SYSTEM
   Kenya Education Analytics - 8-4-4 System
======================================== */

// Students data will be loaded from local storage
let students = [];

// Initialize the Ledger instance
let ledger = null;

// Function to ensure ledger is properly initialized
function initializeLedger() {
    if (!ledger) {
        try {
            ledger = new Ledger();
            console.log('Ledger initialized:', ledger);
            
            // Test if ledger methods exist
            console.log('Ledger methods check:');
            console.log('- getBalance:', typeof ledger.getBalance);
            console.log('- getTotalIncome:', typeof ledger.getTotalIncome);
            console.log('- getTotalExpenses:', typeof ledger.getTotalExpenses);
            console.log('- getTransactions:', typeof ledger.getTransactions);
            console.log('- addTransaction:', typeof ledger.addTransaction);
            
            // Load ledger data from localStorage if available
            loadLedgerFromStorage();
        } catch (error) {
            console.error('Error initializing ledger:', error);
            // Fallback to basic initialization
            ledger = {
                transactions: [],
                balance: 0,
                addTransaction: function(type, amount, description, category, date) {
                    const transaction = {
                        id: this.transactions.length + 1,
                        type,
                        amount,
                        description,
                        category,
                        date: date || new Date()
                    };
                    this.transactions.push(transaction);
                    if (type === 'income') {
                        this.balance += amount;
                    } else {
                        this.balance -= amount;
                    }
                    return transaction;
                },
                getTransactions: function() {
                    return [...this.transactions];
                },
                getBalance: function() {
                    return this.balance;
                },
                getTotalIncome: function() {
                    return this.transactions
                        .filter(t => t.type === 'income')
                        .reduce((sum, t) => sum + t.amount, 0);
                },
                getTotalExpenses: function() {
                    return this.transactions
                        .filter(t => t.type === 'expense')
                        .reduce((sum, t) => sum + t.amount, 0);
                },
                exportData: function() {
                    return {
                        transactions: this.transactions,
                        balance: this.balance
                    };
                },
                importData: function(data) {
                    this.transactions = data.transactions || [];
                    this.balance = data.balance || 0;
                }
            };
        }
    }
    return ledger;
}

// Ensure ledger is initialized
initializeLedger();

// Function to convert student data from DataStoreWrapper format to finance system format
// Function to convert student data from DataStoreWrapper format to finance system format
function convertStudentData(student) {
    // Calculate ATP based on class fee structure
    let atp = 0;
    const classFeeStructure = feeStructures[student.class] || {};
    for (const amount of Object.values(classFeeStructure)) {
        atp += amount;
    }
    
    // Handle admission number properly - keep as string if it's a valid non-empty string, otherwise use 0
    let admNo = 0;
    if (student.admNo !== undefined && student.admNo !== null && student.admNo !== '') {
        // If it's already a number, use it as is
        if (typeof student.admNo === 'number') {
            admNo = student.admNo;
        } 
        // If it's a string that can be converted to a valid number, convert it
        else if (typeof student.admNo === 'string' && student.admNo.trim() !== '' && !isNaN(Number(student.admNo))) {
            admNo = Number(student.admNo);
        }
        // Otherwise keep it as is (might be a string)
        else {
            admNo = student.admNo;
        }
    }
    
    return {
        admNo: admNo,
        name: `${student.firstName || ''} ${student.lastName || ''}`.trim() || 'Unnamed Student',
        class: student.class || 'Form 1',
        stream: student.stream || 'North',
        bbf: student.bbf || 0,  // Balance Brought Forward
        atp: atp,  // Amount To Pay
        payments: student.payments || [],
        parentContact: student.parentContact || ''  // Add parent contact for SMS functionality
    };
}

// Function to load students from local storage
function loadStudentsFromLocalStorage() {
    try {
        // Check if DataStoreWrapper is available
        if (typeof DataStoreWrapper !== 'undefined' && DataStoreWrapper.getStudents) {
            const storedStudents = DataStoreWrapper.getStudents();
            
            // Convert students to finance system format
            students = storedStudents.map(convertStudentData);
            
            console.log(`Loaded ${students.length} students from local storage`);
        } else {
            console.warn('DataStoreWrapper not available, using demo data');
            // Fallback to demo data if DataStoreWrapper is not available
            students = [
                { admNo: 1001, name: "John Kamau", class: "Form 1", stream: "North", bbf: 5000, atp: 43000, payments: [] },
                { admNo: 1002, name: "Mary Wangari", class: "Form 1", stream: "South", bbf: 0, atp: 43000, payments: [] },
                { admNo: 1003, name: "Peter Ochieng", class: "Form 2", stream: "East", bbf: 2000, atp: 45000, payments: [] },
                { admNo: 1004, name: "Grace Njeri", class: "Form 2", stream: "West", bbf: 0, atp: 45000, payments: [] },
                { admNo: 1005, name: "James Mwangi", class: "Form 3", stream: "North", bbf: 1500, atp: 47000, payments: [] },
                { admNo: 1006, name: "Susan Achieng", class: "Form 3", stream: "South", bbf: 0, atp: 47000, payments: [] },
                { admNo: 1007, name: "David Kimani", class: "Form 4", stream: "East", bbf: 3000, atp: 49000, payments: [] },
                { admNo: 1008, name: "Ann Wambui", class: "Form 4", stream: "West", bbf: 0, atp: 49000, payments: [] }
            ];
        }
    } catch (error) {
        console.error('Error loading students from local storage:', error);
        // Fallback to demo data in case of error
        students = [
            { admNo: 1001, name: "John Kamau", class: "Form 1", stream: "North", bbf: 5000, atp: 43000, payments: [] },
            { admNo: 1002, name: "Mary Wangari", class: "Form 1", stream: "South", bbf: 0, atp: 43000, payments: [] },
            { admNo: 1003, name: "Peter Ochieng", class: "Form 2", stream: "East", bbf: 2000, atp: 45000, payments: [] },
            { admNo: 1004, name: "Grace Njeri", class: "Form 2", stream: "West", bbf: 0, atp: 45000, payments: [] },
            { admNo: 1005, name: "James Mwangi", class: "Form 3", stream: "North", bbf: 1500, atp: 47000, payments: [] },
            { admNo: 1006, name: "Susan Achieng", class: "Form 3", stream: "South", bbf: 0, atp: 47000, payments: [] },
            { admNo: 1007, name: "David Kimani", class: "Form 4", stream: "East", bbf: 3000, atp: 49000, payments: [] },
            { admNo: 1008, name: "Ann Wambui", class: "Form 4", stream: "West", bbf: 0, atp: 49000, payments: [] }
        ];
    }
}

// Create a map of students by admission number for quick lookup
function createStudentMap(studentArray) {
    const studentMap = {};
    studentArray.forEach(student => {
        studentMap[student.admNo] = student;
    });
    return studentMap;
}

// Get a student by admission number
function getStudentByAdmNo(admNo) {
    // Create a map if it doesn't exist or if students array has changed
    if (!getStudentByAdmNo.studentMap) {
        getStudentByAdmNo.studentMap = createStudentMap(students);
    }
    
    // Handle admission number properly for lookup
    let lookupAdmNo = 0;
    if (admNo !== undefined && admNo !== null && admNo !== '') {
        if (typeof admNo === 'number') {
            lookupAdmNo = admNo;
        } else if (typeof admNo === 'string' && admNo.trim() !== '' && !isNaN(Number(admNo))) {
            lookupAdmNo = Number(admNo);
        } else {
            lookupAdmNo = admNo;
        }
    }
    
    // Return the student with the matching admission number
    return getStudentByAdmNo.studentMap[lookupAdmNo] || null;
}

// Function to save student data back to local storage
function saveStudentsToLocalStorage() {
    try {
        // Check if DataStoreWrapper is available
        if (typeof DataStoreWrapper !== 'undefined' && DataStoreWrapper.getStudents && DataStoreWrapper.saveAll) {
            // Get original students from DataStoreWrapper
            const originalStudents = DataStoreWrapper.getStudents();
            
            // Create a map of finance students by admission number for quick lookup
            const financeStudentsMap = createStudentMap(students);
            
            // Update payment information for each student
            const updatedStudents = originalStudents.map(originalStudent => {
                // Find matching finance student by admission number
                // Handle admission number properly for comparison
                let admNo = 0;
                if (originalStudent.admNo !== undefined && originalStudent.admNo !== null && originalStudent.admNo !== '') {
                    if (typeof originalStudent.admNo === 'number') {
                        admNo = originalStudent.admNo;
                    } else if (typeof originalStudent.admNo === 'string' && originalStudent.admNo.trim() !== '' && !isNaN(Number(originalStudent.admNo))) {
                        admNo = Number(originalStudent.admNo);
                    } else {
                        admNo = originalStudent.admNo;
                    }
                }
                
                const financeStudent = financeStudentsMap[admNo];
                
                if (financeStudent) {
                    // Update the payments for this student
                    return {
                        ...originalStudent,
                        payments: [...(financeStudent.payments || [])]
                    };
                }
                
                return originalStudent;
            });
            
            // Save updated students back to local storage
            DataStoreWrapper.saveAll('STUDENTS', updatedStudents);
            console.log('Student payment data saved to local storage');
        }
        
        // Also update the global payments array to ensure consistency
        updateGlobalPaymentsArray();
    } catch (error) {
        console.error('Error saving student data to local storage:', error);
    }
}

// Update global payments array from student payments
function updateGlobalPaymentsArray() {
    payments = [];
    students.forEach(student => {
        if (student.payments && student.payments.length > 0) {
            student.payments.forEach(payment => {
                payments.push({
                    ...payment,
                    admNo: student.admNo,
                    studentName: student.name,
                    class: student.class
                });
            });
        }
    });
}

// Function to initialize the finance system and preserve existing payment data
function initializeFinanceSystemWithPayments() {
    // First, save any existing payment data if we have students
    const currentPayments = {};
    if (students && students.length > 0) {
        // Store current payment data temporarily, keyed by admission number
        students.forEach(student => {
            currentPayments[student.admNo] = [...(student.payments || [])];
        });
    }
    
    // Load fresh student data
    loadStudentsFromLocalStorage();
    
    // Restore payment data to the newly loaded students
    if (Object.keys(currentPayments).length > 0) {
        students = students.map(student => {
            // Check if this student had previous payments
            if (currentPayments.hasOwnProperty(student.admNo)) {
                return {
                    ...student,
                    payments: currentPayments[student.admNo]
                };
            }
            // If no previous payments, return student as is
            return student;
        });
    }
    
    // Update global payments array
    updateGlobalPaymentsArray();
}

let payments = [];
let feeStructures = {
    "Form 1": {
        "Tuition Fees": 20000,
        "Boarding Fees": 15000,
        "Library Fees": 3000,
        "Exam Fees": 5000
    },
    "Form 2": {
        "Tuition Fees": 22000,
        "Boarding Fees": 16000,
        "Library Fees": 3000,
        "Exam Fees": 5000
    },
    "Form 3": {
        "Tuition Fees": 24000,
        "Boarding Fees": 17000,
        "Library Fees": 3000,
        "Exam Fees": 5000
    },
    "Form 4": {
        "Tuition Fees": 25000,
        "Boarding Fees": 18000,
        "Library Fees": 3000,
        "Exam Fees": 5000
    }
};

let voteHeads = [
    { name: "Tuition Fees", description: "Academic instruction fees" },
    { name: "Boarding Fees", description: "Accommodation and meals" },
    { name: "Library Fees", description: "Library and learning resources" },
    { name: "Exam Fees", description: "Examination and assessment fees" },
    { name: "Transport Fees", description: "School transport services" }
];

// Predefined categories for income and expenses
let predefinedIncomeCategories = [
    "Tuition Fees",
    "Boarding Fees",
    "Library Fees",
    "Exam Fees",
    "Transport Fees",
    "Donations",
    "Government Grants",
    "Investment Income",
    "Other Income"
];

let predefinedExpenseCategories = [
    "Salaries",
    "Utilities",
    "Maintenance",
    "Supplies",
    "Equipment",
    "Insurance",
    "Marketing",
    "Professional Services",
    "Other Expenses"
];

// Combined categories for backward compatibility
let predefinedCategories = [
    ...predefinedIncomeCategories,
    ...predefinedExpenseCategories
];

// Load categories from localStorage if available
function loadCategoriesFromStorage() {
    try {
        const savedIncomeCategories = localStorage.getItem('financeIncomeCategories');
        const savedExpenseCategories = localStorage.getItem('financeExpenseCategories');
        
        if (savedIncomeCategories) {
            predefinedIncomeCategories = JSON.parse(savedIncomeCategories);
            console.log('Income categories loaded from localStorage');
        }
        
        if (savedExpenseCategories) {
            predefinedExpenseCategories = JSON.parse(savedExpenseCategories);
            console.log('Expense categories loaded from localStorage');
        }
        
        // Update combined categories
        predefinedCategories = [
            ...predefinedIncomeCategories,
            ...predefinedExpenseCategories
        ];
    } catch (error) {
        console.error('Error loading categories from localStorage:', error);
    }
}

// Save categories to localStorage
function saveCategoriesToStorage() {
    try {
        localStorage.setItem('financeIncomeCategories', JSON.stringify(predefinedIncomeCategories));
        localStorage.setItem('financeExpenseCategories', JSON.stringify(predefinedExpenseCategories));
        console.log('Categories saved to localStorage');
    } catch (error) {
        console.error('Error saving categories to localStorage:', error);
    }
}

// Initialize categories
loadCategoriesFromStorage();

// Function to initialize the finance system from the main app
function initFinanceSystem() {
    console.log('Initializing Financial System...');
    
    // Ensure ledger is properly initialized
    initializeLedger();
    
    // Load students from local storage while preserving payment data
    initializeFinanceSystemWithPayments();
    
    // Check if we're in an iframe (embedded in main app)
    if (window.self !== window.top) {
        // We're in an iframe, so we need to communicate with the parent
        try {
            // Notify parent that finance system is loaded
            window.parent.postMessage({type: 'FINANCE_SYSTEM_LOADED'}, '*');
        } catch (e) {
            console.log('Could not communicate with parent window');
        }
    }
    
    // Load initial data
    loadDashboard();
    loadStudents();
    loadPayments();
    loadVoteHeads();
    loadFeeStructure();
    loadLedger(); // Load ledger data
    
    // Set up event listeners
    document.getElementById('studentSearch').addEventListener('keyup', filterStudents);
    document.getElementById('classFilter').addEventListener('change', filterStudents);
    document.getElementById('streamFilter').addEventListener('change', filterStudents);
    
    document.getElementById('paymentSearch').addEventListener('keyup', filterPayments);
    document.getElementById('paymentClassFilter').addEventListener('change', filterPayments);
    document.getElementById('paymentStreamFilter').addEventListener('change', filterPayments);
    document.getElementById('paymentDateFilter').addEventListener('change', filterPayments);
}

// Modify the existing initializeFinanceSystem function
function initializeFinanceSystem() {
    console.log('Initializing Financial System...');
    
    // Load students from local storage while preserving payment data
    initializeFinanceSystemWithPayments();
    
    // Load initial data
    loadDashboard();
    loadStudents();
    loadPayments();
    loadVoteHeads();
    loadFeeStructure();
    loadLedger(); // Load ledger data
    
    // Set up event listeners
    document.getElementById('studentSearch').addEventListener('keyup', filterStudents);
    document.getElementById('classFilter').addEventListener('change', filterStudents);
    document.getElementById('streamFilter').addEventListener('change', filterStudents);
    
}

// Function to check if user is authenticated
function checkFinanceAuthStatus() {
    // Since we removed login, always return true
    return true;
}

// Function to handle messages from the parent application
function handleParentMessage(event) {
    // Check if the message is from our parent application
    if (event.data && event.data.type) {
        switch (event.data.type) {
            case 'CHECK_AUTH_STATUS':
                // Respond with authentication status
                try {
                    event.source.postMessage({
                        type: 'AUTH_STATUS_RESPONSE',
                        isAuthenticated: checkFinanceAuthStatus()
                    }, event.origin);
                } catch (e) {
                    console.log('Could not respond to auth status check');
                }
                break;
            case 'TRIGGER_LOGIN':
                // Since we removed login, do nothing
                break;
            // Add more message types as needed
        }
    }
}

// Add event listener for messages from the parent application
window.addEventListener('message', handleParentMessage);

// ===============================
// AUTHENTICATION FUNCTIONS
// ===============================
function handleFinanceLogin(event, loginType) {
    event.preventDefault();
    
    if (loginType === 'pin') {
        const pin = document.getElementById('financePinInput').value;
        // In a real application, you would validate the PIN against a database
        if (pin === '1234') { // Sample PIN for demo
            document.getElementById('loginScreen').style.display = 'none';
            document.getElementById('financeApp').style.display = 'flex';
        } else {
            alert('Invalid PIN. Please try again.');
        }
    } else {
        const email = document.getElementById('financeEmailInput').value;
        const password = document.getElementById('financePasswordInput').value;
        // In a real application, you would validate credentials against a database
        if (email === 'finance@school.edu' && password === 'finance123') {
            document.getElementById('loginScreen').style.display = 'none';
            document.getElementById('financeApp').style.display = 'flex';
        } else {
            alert('Invalid credentials. Please try again.');
        }
    }
}

function logoutFinance() {
    document.getElementById('financeApp').style.display = 'none';
    document.getElementById('loginScreen').style.display = 'flex';
    
    // Reset form fields
    document.getElementById('financePinInput').value = '';
    document.getElementById('financeEmailInput').value = '';
    document.getElementById('financePasswordInput').value = '';
}

function switchLoginTab(tab) {
    // Hide all forms
    document.querySelectorAll('.login-form').forEach(form => {
        form.classList.remove('active');
    });
    
    // Remove active class from all tabs
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Show selected form
    if (tab === 'pin') {
        document.getElementById('pinLoginForm').classList.add('active');
        event.target.classList.add('active');
    } else {
        document.getElementById('passwordLoginForm').classList.add('active');
        event.target.classList.add('active');
    }
}

// ===============================
// NAVIGATION FUNCTIONS
// ===============================
function showFinancePage(pageId) {
    // Hide all pages
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    
    // Remove active class from all nav buttons
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    // Show selected page
    document.getElementById('finance' + pageId.charAt(0).toUpperCase() + pageId.slice(1) + 'Page').classList.add('active');
    
    // Add active class to clicked button
    event.target.closest('.nav-btn').classList.add('active');
    
    // Load data for the page
    switch(pageId) {
        case 'dashboard':
            loadDashboard();
            break;
        case 'students':
            loadStudents();
            break;
        case 'payments':
            loadPayments();
            break;
        case 'ledger':
            loadLedger();
            break;
        case 'reports':
            // Reports page doesn't need initial loading
            break;
        case 'settings':
            loadVoteHeads();
            loadFeeStructure();
            loadCategorySettings();
            break;
    }
}

// ===============================
// DASHBOARD FUNCTIONS
// ===============================
function loadDashboard() {
    // Calculate dashboard statistics
    const totalStudents = students.length;
    let totalRevenue = 0;
    let pendingPayments = 0;
    let totalExpected = 0;
    
    students.forEach(student => {
        const totalATP = student.atp + student.bbf;
        const totalPaid = student.payments.reduce((sum, payment) => sum + payment.amount, 0);
        const balance = totalATP - totalPaid;
        
        totalRevenue += totalPaid;
        totalExpected += totalATP;
        
        if (balance > 0) {
            pendingPayments++;
        }
    });
    
    const collectionRate = totalExpected > 0 ? Math.round((totalRevenue / totalExpected) * 100) : 0;
    
    // Update dashboard elements
    document.getElementById('totalRevenue').textContent = 'KES ' + totalRevenue.toLocaleString();
    document.getElementById('pendingPayments').textContent = pendingPayments;
    document.getElementById('totalStudents').textContent = totalStudents;
    document.getElementById('collectionRate').textContent = collectionRate + '%';
    
    // Load recent payments
    loadRecentPayments();
    
    // Load outstanding balances
    loadOutstandingBalances();
    
    // Render charts
    renderRevenueChart();
    renderClassPaymentChart();
}

function loadRecentPayments() {
    const tbody = document.getElementById('recentPaymentsTableBody');
    tbody.innerHTML = '';
    
    // Get all payments and sort by date (newest first)
    let allPayments = [];
    students.forEach(student => {
        student.payments.forEach(payment => {
            allPayments.push({
                date: payment.date,
                studentName: student.name,
                amount: payment.amount,
                voteHead: payment.voteHead
            });
        });
    });
    
    allPayments.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    // Display the 5 most recent payments
    const recentPayments = allPayments.slice(0, 5);
    
    if (recentPayments.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" class="text-center">No recent payments</td></tr>';
        return;
    }
    
    recentPayments.forEach(payment => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${formatDate(payment.date)}</td>
            <td>${payment.studentName}</td>
            <td>KES ${payment.amount.toLocaleString()}</td>
            <td>${payment.voteHead}</td>
        `;
        tbody.appendChild(row);
    });
}

function loadOutstandingBalances() {
    const tbody = document.getElementById('outstandingBalancesTableBody');
    tbody.innerHTML = '';
    
    // Get students with outstanding balances
    let outstandingStudents = [];
    students.forEach(student => {
        const totalATP = student.atp + student.bbf;
        const totalPaid = student.payments.reduce((sum, payment) => sum + payment.amount, 0);
        const balance = totalATP - totalPaid;
        
        if (balance > 0) {
            outstandingStudents.push({
                name: student.name,
                class: student.class,
                balance: balance
            });
        }
    });
    
    // Sort by balance (highest first)
    outstandingStudents.sort((a, b) => b.balance - a.balance);
    
    // Display the 5 students with highest balances
    const topOutstanding = outstandingStudents.slice(0, 5);
    
    if (topOutstanding.length === 0) {
        tbody.innerHTML = '<tr><td colspan="3" class="text-center">No outstanding balances</td></tr>';
        return;
    }
    
    topOutstanding.forEach(student => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${student.name}</td>
            <td>${student.class}</td>
            <td>KES ${student.balance.toLocaleString()}</td>
        `;
        tbody.appendChild(row);
    });
}

function renderRevenueChart() {
    const ctx = document.getElementById('revenueChart').getContext('2d');
    
    // Sample data for monthly revenue
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    const revenueData = [120000, 150000, 180000, 200000, 170000, 190000];
    
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: months,
            datasets: [{
                label: 'Monthly Revenue (KES)',
                data: revenueData,
                borderColor: '#10b981',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                tension: 0.3,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return 'KES ' + value.toLocaleString();
                        }
                    }
                }
            }
        }
    });
}

function renderClassPaymentChart() {
    const ctx = document.getElementById('classPaymentChart').getContext('2d');
    
    // Calculate payments by class
    const classPayments = {};
    students.forEach(student => {
        if (!classPayments[student.class]) {
            classPayments[student.class] = 0;
        }
        classPayments[student.class] += student.payments.reduce((sum, payment) => sum + payment.amount, 0);
    });
    
    const classes = Object.keys(classPayments);
    const payments = Object.values(classPayments);
    
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: classes,
            datasets: [{
                label: 'Total Payments (KES)',
                data: payments,
                backgroundColor: [
                    'rgba(16, 185, 129, 0.7)',
                    'rgba(59, 130, 246, 0.7)',
                    'rgba(245, 158, 11, 0.7)',
                    'rgba(139, 92, 246, 0.7)'
                ],
                borderColor: [
                    'rgba(16, 185, 129, 1)',
                    'rgba(59, 130, 246, 1)',
                    'rgba(245, 158, 11, 1)',
                    'rgba(139, 92, 246, 1)'
                ],
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return 'KES ' + value.toLocaleString();
                        }
                    }
                }
            }
        }
    });
}

// ===============================
// STUDENT FUNCTIONS
// ===============================
function loadStudents() {
    const tbody = document.getElementById('studentsFinanceTableBody');
    tbody.innerHTML = '';
    
    // Invalidate the student map cache
    delete getStudentByAdmNo.studentMap;
    
    if (students.length === 0) {
        tbody.innerHTML = '<tr><td colspan="10" class="text-center">No students found. Please add students in the main application.</td></tr>';
        return;
    }
    
    students.forEach(student => {
        const totalATP = student.atp + student.bbf;
        const totalPaid = student.payments.reduce((sum, payment) => sum + payment.amount, 0);
        const balance = totalATP - totalPaid;
        
        const row = document.createElement('tr');
        // Ensure admission number is properly formatted for onclick handlers
        const admNoValue = typeof student.admNo === 'string' ? `'${student.admNo}'` : student.admNo;
        row.innerHTML = `
            <td>${student.admNo}</td>
            <td>${student.name}</td>
            <td>${student.class}</td>
            <td>${student.stream}</td>
            <td>KES ${student.bbf.toLocaleString()}</td>
            <td>KES ${student.atp.toLocaleString()}</td>
            <td>KES ${totalATP.toLocaleString()}</td>
            <td>KES ${totalPaid.toLocaleString()}</td>
            <td class="${balance > 0 ? 'text-danger' : 'text-success'}">KES ${balance.toLocaleString()}</td>
            <td class="actions">
                <button class="btn btn-sm btn-primary" onclick="showFeeStructure(${admNoValue})">
                    <i class="fas fa-file-invoice"></i>
                </button>
                <button class="btn btn-sm btn-info" onclick="showPaymentHistory(${admNoValue})">
                    <i class="fas fa-history"></i>
                </button>
                <button class="btn btn-sm btn-success" onclick="showMakePayment(${admNoValue})">
                    <i class="fas fa-plus-circle"></i>
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function filterStudents() {
    const searchTerm = document.getElementById('studentSearch').value.toLowerCase();
    const classFilter = document.getElementById('classFilter').value;
    const streamFilter = document.getElementById('streamFilter').value;
    
    const tbody = document.getElementById('studentsFinanceTableBody');
    tbody.innerHTML = '';
    
    // Invalidate the student map cache
    delete getStudentByAdmNo.studentMap;
    
    if (students.length === 0) {
        tbody.innerHTML = '<tr><td colspan="10" class="text-center">No students found. Please add students in the main application.</td></tr>';
        return;
    }
    
    students.forEach(student => {
        const totalATP = student.atp + student.bbf;
        const totalPaid = student.payments.reduce((sum, payment) => sum + payment.amount, 0);
        const balance = totalATP - totalPaid;
        
        // Apply filters
        if (searchTerm && 
            !student.name.toLowerCase().includes(searchTerm) && 
            !student.admNo.toString().includes(searchTerm)) {
            return;
        }
        
        if (classFilter && student.class !== classFilter) {
            return;
        }
        
        if (streamFilter && student.stream !== streamFilter) {
            return;
        }
        
        const row = document.createElement('tr');
        // Ensure admission number is properly formatted for onclick handlers
        const admNoValue = typeof student.admNo === 'string' ? `'${student.admNo}'` : student.admNo;
        row.innerHTML = `
            <td>${student.admNo}</td>
            <td>${student.name}</td>
            <td>${student.class}</td>
            <td>${student.stream}</td>
            <td>KES ${student.bbf.toLocaleString()}</td>
            <td>KES ${student.atp.toLocaleString()}</td>
            <td>KES ${totalATP.toLocaleString()}</td>
            <td>KES ${totalPaid.toLocaleString()}</td>
            <td class="${balance > 0 ? 'text-danger' : 'text-success'}">KES ${balance.toLocaleString()}</td>
            <td class="actions">
                <button class="btn btn-sm btn-primary" onclick="showFeeStructure(${admNoValue})">
                    <i class="fas fa-file-invoice"></i>
                </button>
                <button class="btn btn-sm btn-info" onclick="showPaymentHistory(${admNoValue})">
                    <i class="fas fa-history"></i>
                </button>
                <button class="btn btn-sm btn-success" onclick="showMakePayment(${admNoValue})">
                    <i class="fas fa-plus-circle"></i>
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function showFeeStructure(admNo) {
    // Handle both string and number admission numbers
    const student = students.find(s => {
        if (typeof s.admNo === 'string' && typeof admNo === 'number') {
            return Number(s.admNo) === admNo;
        } else if (typeof s.admNo === 'number' && typeof admNo === 'string') {
            return s.admNo === Number(admNo);
        } else {
            return s.admNo === admNo;
        }
    });
    if (!student) return;
    
    const modal = document.getElementById('feeStructureModal');
    const details = document.getElementById('feeStructureDetails');
    
    const feeStructure = feeStructures[student.class] || {};
    let feeStructureHTML = `
        <h3>${student.name} - ${student.class}</h3>
        <div class="table-container">
            <table class="details-table">
                <thead>
                    <tr>
                        <th>Vote Head</th>
                        <th>Amount (KES)</th>
                    </tr>
                </thead>
                <tbody>
    `;
    
    let total = 0;
    for (const [voteHead, amount] of Object.entries(feeStructure)) {
        feeStructureHTML += `
            <tr>
                <td>${voteHead}</td>
                <td>${amount.toLocaleString()}</td>
            </tr>
        `;
        total += amount;
    }
    
    feeStructureHTML += `
                </tbody>
                <tfoot>
                    <tr>
                        <th>Total</th>
                        <th>${total.toLocaleString()}</th>
                    </tr>
                </tfoot>
            </table>
        </div>
        <div class="financial-summary">
            <h4>Financial Summary</h4>
            <p><strong>Balance Brought Forward (BBF):</strong> KES ${student.bbf.toLocaleString()}</p>
            <p><strong>Amount to Pay (ATP):</strong> KES ${student.atp.toLocaleString()}</p>
            <p><strong>Total Amount to Pay (TATP):</strong> KES ${(student.bbf + student.atp).toLocaleString()}</p>
        </div>
    `;
    
    details.innerHTML = feeStructureHTML;
    modal.style.display = 'flex';
}

function showPaymentHistory(admNo) {
    // Handle both string and number admission numbers
    const student = students.find(s => {
        if (typeof s.admNo === 'string' && typeof admNo === 'number') {
            return Number(s.admNo) === admNo;
        } else if (typeof s.admNo === 'number' && typeof admNo === 'string') {
            return s.admNo === Number(admNo);
        } else {
            return s.admNo === admNo;
        }
    });
    if (!student) return;
    
    const modal = document.getElementById('paymentHistoryModal');
    const studentInfo = document.getElementById('studentInfo');
    const tbody = document.getElementById('paymentHistoryTableBody');
    
    // Display student info
    studentInfo.innerHTML = `
        <div class="student-financial-info">
            <h3>${student.name} - Adm No: ${student.admNo}</h3>
            <p><strong>Contact:</strong> ${student.contact || 'N/A'}</p>
            <p><strong>Class:</strong> ${student.class} ${student.stream}</p>
            <div class="financial-summary">
                <p><strong>Balance Brought Forward (BBF):</strong> KES ${student.bbf.toLocaleString()}</p>
                <p><strong>Amount to Pay (ATP):</strong> KES ${student.atp.toLocaleString()}</p>
                <p><strong>Total Amount to Pay (TATP):</strong> KES ${(student.bbf + student.atp).toLocaleString()}</p>
                <p><strong>Amount Paid (AP):</strong> KES ${student.payments.reduce((sum, p) => sum + p.amount, 0).toLocaleString()}</p>
                <p><strong>Outstanding Balance:</strong> KES ${(student.bbf + student.atp - student.payments.reduce((sum, p) => sum + p.amount, 0)).toLocaleString()}</p>
            </div>
        </div>
    `;
    
    // Display payment history
    tbody.innerHTML = '';
    
    if (student.payments.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="text-center">No payment history</td></tr>';
    } else {
        student.payments.forEach(payment => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${formatDate(payment.date)}</td>
                <td>${payment.voteHead}</td>
                <td>KES ${payment.amount.toLocaleString()}</td>
                <td>${payment.receiptNo || 'N/A'}</td>
                <td class="actions">
                    <button class="btn btn-sm btn-primary" onclick="printReceipt('${payment.receiptNo}')" title="Print Receipt">
                        <i class="fas fa-print"></i>
                    </button>
                    <button class="btn btn-sm btn-success" onclick="downloadReceipt('${payment.receiptNo}')" title="Download Receipt">
                        <i class="fas fa-download"></i>
                    </button>
                    <button class="btn btn-sm btn-info" onclick="sendSMSReceipt('${payment.receiptNo}')" title="Send SMS">
                        <i class="fas fa-sms"></i>
                    </button>
                </td>
            `;
            tbody.appendChild(row);
        });
    }
    
    modal.style.display = 'flex';
}

function showMakePayment(admNo) {
    // Handle both string and number admission numbers
    const student = students.find(s => {
        if (typeof s.admNo === 'string' && typeof admNo === 'number') {
            return Number(s.admNo) === admNo;
        } else if (typeof s.admNo === 'number' && typeof admNo === 'string') {
            return s.admNo === Number(admNo);
        } else {
            return s.admNo === admNo;
        }
    });
    if (!student) return;
    
    const modal = document.getElementById('makePaymentModal');
    
    // Populate student info
    document.getElementById('studentAdmNo').value = student.admNo;
    document.getElementById('studentName').value = student.name;
    
    // Populate vote heads
    const voteHeadSelect = document.getElementById('voteHeadSelect');
    voteHeadSelect.innerHTML = '';
    
    voteHeads.forEach(voteHead => {
        const option = document.createElement('option');
        option.value = voteHead.name;
        option.textContent = voteHead.name;
        voteHeadSelect.appendChild(option);
    });
    
    // Reset form fields
    document.getElementById('paymentAmount').value = '';
    document.getElementById('paymentMethod').value = 'Cash';
    document.getElementById('referenceNumber').value = '';
    
    modal.style.display = 'flex';
}

function submitPayment(event) {
    event.preventDefault();
    
    const admNoValue = document.getElementById('studentAdmNo').value;
    // Handle admission number properly
    const admNo = isNaN(Number(admNoValue)) ? admNoValue : Number(admNoValue);
    const voteHead = document.getElementById('voteHeadSelect').value;
    const amount = parseFloat(document.getElementById('paymentAmount').value);
    const paymentMethod = document.getElementById('paymentMethod').value;
    const referenceNumber = document.getElementById('referenceNumber').value;
    
    if (!amount || amount <= 0) {
        alert('Please enter a valid amount');
        return;
    }
    
    const student = getStudentByAdmNo(admNo);
    if (!student) {
        alert('Student not found');
        return;
    }
    
    // Generate receipt number
    const receiptNo = 'R' + Date.now().toString().slice(-6);
    
    // Add payment to student record
    const payment = {
        date: new Date().toISOString().split('T')[0],
        voteHead: voteHead,
        amount: amount,
        paymentMethod: paymentMethod,
        referenceNumber: referenceNumber,
        receiptNo: receiptNo
    };
    
    student.payments.push(payment);
    
    // Update global payments array
    updateGlobalPaymentsArray();
    
    // Save updated student data back to local storage
    saveStudentsToLocalStorage();
    
    // Add payment to ledger as income with vote head as the description
    try {
        console.log('Adding payment to ledger:', {voteHead, amount});
        // Use the vote head directly as the category/description in the ledger
        const category = 'Tuition Fees'; // Default to Tuition Fees for student payments
        const description = `${voteHead} - ${student.name} (${student.admNo})`;
        
        console.log('Mapped category:', category);
        // Ensure ledger is properly initialized
        if (!ledger) {
            ledger = new Ledger();
            console.log('Created new ledger instance');
        }
        
        // Add transaction to ledger
        const result = ledger.addTransaction('income', amount, description, category, new Date());
        console.log('Transaction added to ledger:', result);
        console.log('Current ledger transactions count:', ledger.getTransactions().length);
        
        // Save ledger data to localStorage
        saveLedgerToStorage();
        
        // Reload ledger display to show the new transaction
        loadLedger();
        
        // Also update the dashboard to reflect the new payment
        loadDashboard();
    } catch (error) {
        console.error('Error adding payment to ledger:', error);
        alert('Error adding payment to ledger: ' + error.message);
    }
    
    // Close modal and refresh data
    closeModal('makePaymentModal');
    loadStudents();
    loadDashboard();
    loadPayments(); // Refresh payments table
    
    alert(`Payment of KES ${amount.toLocaleString()} received. Receipt No: ${receiptNo}`);
}

// ===============================
// PAYMENT FUNCTIONS
// ===============================
function loadPayments() {
    const tbody = document.getElementById('paymentsTableBody');
    tbody.innerHTML = '';
    
    // Sort payments by date (newest first)
    const sortedPayments = [...payments].sort((a, b) => new Date(b.date) - new Date(a.date));
    
    if (sortedPayments.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="text-center">No payments recorded</td></tr>';
        return;
    }
    
    sortedPayments.forEach(payment => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${formatDate(payment.date)}</td>
            <td>${payment.admNo}</td>
            <td>${payment.studentName}</td>
            <td>${payment.class}</td>
            <td>${payment.voteHead}</td>
            <td>KES ${payment.amount.toLocaleString()}</td>
            <td>${payment.receiptNo}</td>
            <td class="actions">
                <button class="btn btn-sm btn-primary" onclick="printReceipt('${payment.receiptNo}')" title="Print Receipt">
                    <i class="fas fa-print"></i>
                </button>
                <button class="btn btn-sm btn-success" onclick="downloadReceipt('${payment.receiptNo}')" title="Download Receipt">
                    <i class="fas fa-download"></i>
                </button>
                <button class="btn btn-sm btn-info" onclick="sendSMSReceipt('${payment.receiptNo}')" title="Send SMS">
                    <i class="fas fa-sms"></i>
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function filterPayments() {
    const searchTerm = document.getElementById('paymentSearch').value.toLowerCase();
    const classFilter = document.getElementById('paymentClassFilter').value;
    const streamFilter = document.getElementById('paymentStreamFilter').value;
    const dateFilter = document.getElementById('paymentDateFilter').value;
    
    const tbody = document.getElementById('paymentsTableBody');
    tbody.innerHTML = '';
    
    let filteredPayments = [...payments];
    
    // Apply filters
    if (searchTerm) {
        filteredPayments = filteredPayments.filter(payment => 
            payment.studentName.toLowerCase().includes(searchTerm) || 
            payment.admNo.toString().includes(searchTerm) ||
            payment.receiptNo.includes(searchTerm)
        );
    }
    
    if (classFilter) {
        filteredPayments = filteredPayments.filter(payment => payment.class === classFilter);
    }
    
    if (streamFilter) {
        // In a real app, we would have stream info in payments
        // For now, we'll skip this filter
    }
    
    if (dateFilter) {
        filteredPayments = filteredPayments.filter(payment => payment.date === dateFilter);
    }
    
    // Sort payments by date (newest first)
    filteredPayments.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    if (filteredPayments.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="text-center">No payments match the filters</td></tr>';
        return;
    }
    
    filteredPayments.forEach(payment => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${formatDate(payment.date)}</td>
            <td>${payment.admNo}</td>
            <td>${payment.studentName}</td>
            <td>${payment.class}</td>
            <td>${payment.voteHead}</td>
            <td>KES ${payment.amount.toLocaleString()}</td>
            <td>${payment.receiptNo}</td>
            <td class="actions">
                <button class="btn btn-sm btn-primary" onclick="printReceipt('${payment.receiptNo}')" title="Print Receipt">
                    <i class="fas fa-print"></i>
                </button>
                <button class="btn btn-sm btn-success" onclick="downloadReceipt('${payment.receiptNo}')" title="Download Receipt">
                    <i class="fas fa-download"></i>
                </button>
                <button class="btn btn-sm btn-info" onclick="sendSMSReceipt('${payment.receiptNo}')" title="Send SMS">
                    <i class="fas fa-sms"></i>
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// ===============================
// REPORT FUNCTIONS
// ===============================
function generatePaymentSummaryReport() {
    const reportContainer = document.getElementById('reportContainer');
    
    // Calculate summary data
    const classSummary = {};
    
    if (students.length === 0) {
        reportContainer.innerHTML = '<div class="report-card"><p class="text-center">No student data available. Please add students in the main application.</p></div>';
        return;
    }
    
    students.forEach(student => {
        if (!classSummary[student.class]) {
            classSummary[student.class] = {
                expected: 0,
                collected: 0,
                students: 0
            };
        }
        
        const totalATP = student.atp + student.bbf;
        const totalPaid = student.payments.reduce((sum, payment) => sum + payment.amount, 0);
        
        classSummary[student.class].expected += totalATP;
        classSummary[student.class].collected += totalPaid;
        classSummary[student.class].students += 1;
    });
    
    let reportHTML = `
        <div class="report-card">
            <div class="report-header">
                <h2>Payment Summary Report</h2>
                <p>Generated on: ${new Date().toLocaleDateString()}</p>
            </div>
            
            <div class="table-container">
                <table class="report-table">
                    <thead>
                        <tr>
                            <th>Class</th>
                            <th>Students</th>
                            <th>Expected (KES)</th>
                            <th>Collected (KES)</th>
                            <th>Outstanding (KES)</th>
                            <th>Collection Rate</th>
                        </tr>
                    </thead>
                    <tbody>
    `;
    
    let totalExpected = 0;
    let totalCollected = 0;
    let totalStudents = 0;
    
    for (const [className, data] of Object.entries(classSummary)) {
        const outstanding = data.expected - data.collected;
        const collectionRate = data.expected > 0 ? ((data.collected / data.expected) * 100).toFixed(1) : 0;
        
        reportHTML += `
            <tr>
                <td>${className}</td>
                <td>${data.students}</td>
                <td>${data.expected.toLocaleString()}</td>
                <td>${data.collected.toLocaleString()}</td>
                <td>${outstanding.toLocaleString()}</td>
                <td>${collectionRate}%</td>
            </tr>
        `;
        
        totalExpected += data.expected;
        totalCollected += data.collected;
        totalStudents += data.students;
    }
    
    const totalOutstanding = totalExpected - totalCollected;
    const totalCollectionRate = totalExpected > 0 ? ((totalCollected / totalExpected) * 100).toFixed(1) : 0;
    
    reportHTML += `
                    </tbody>
                    <tfoot>
                        <tr>
                            <th>Total</th>
                            <th>${totalStudents}</th>
                            <th>${totalExpected.toLocaleString()}</th>
                            <th>${totalCollected.toLocaleString()}</th>
                            <th>${totalOutstanding.toLocaleString()}</th>
                            <th>${totalCollectionRate}%</th>
                        </tr>
                    </tfoot>
                </table>
            </div>
        </div>
    `;
    
    reportContainer.innerHTML = reportHTML;
}

function generateOutstandingBalancesReport() {
    const reportContainer = document.getElementById('reportContainer');
    
    if (students.length === 0) {
        reportContainer.innerHTML = '<div class="report-card"><p class="text-center">No student data available. Please add students in the main application.</p></div>';
        return;
    }
    
    // Get students with outstanding balances
    let outstandingStudents = [];
    students.forEach(student => {
        const totalATP = student.atp + student.bbf;
        const totalPaid = student.payments.reduce((sum, payment) => sum + payment.amount, 0);
        const balance = totalATP - totalPaid;
        
        if (balance > 0) {
            outstandingStudents.push({
                admNo: student.admNo,
                name: student.name,
                class: student.class,
                stream: student.stream,
                bbf: student.bbf,
                atp: student.atp,
                tatp: totalATP,
                ap: totalPaid,
                balance: balance
            });
        }
    });
    
    // Sort by balance (highest first)
    outstandingStudents.sort((a, b) => b.balance - a.balance);
    
    let reportHTML = `
        <div class="report-card">
            <div class="report-header">
                <h2>Outstanding Balances Report</h2>
                <p>Generated on: ${new Date().toLocaleDateString()}</p>
            </div>
            
            <div class="table-container">
                <table class="report-table">
                    <thead>
                        <tr>
                            <th>Adm No</th>
                            <th>Name</th>
                            <th>Class</th>
                            <th>Stream</th>
                            <th>BBF (KES)</th>
                            <th>ATP (KES)</th>
                            <th>TATP (KES)</th>
                            <th>AP (KES)</th>
                            <th>Balance (KES)</th>
                        </tr>
                    </thead>
                    <tbody>
    `;
    
    outstandingStudents.forEach(student => {
        reportHTML += `
            <tr>
                <td>${student.admNo}</td>
                <td>${student.name}</td>
                <td>${student.class}</td>
                <td>${student.stream}</td>
                <td>${student.bbf.toLocaleString()}</td>
                <td>${student.atp.toLocaleString()}</td>
                <td>${student.tatp.toLocaleString()}</td>
                <td>${student.ap.toLocaleString()}</td>
                <td class="text-danger">${student.balance.toLocaleString()}</td>
            </tr>
        `;
    });
    
    if (outstandingStudents.length === 0) {
        reportHTML += `
            <tr>
                <td colspan="9" class="text-center">No outstanding balances</td>
            </tr>
        `;
    }
    
    reportHTML += `
                    </tbody>
                </table>
            </div>
        </div>
    `;
    
    reportContainer.innerHTML = reportHTML;
}

function generateRevenueReport() {
    const reportContainer = document.getElementById('reportContainer');
    
    if (students.length === 0) {
        reportContainer.innerHTML = '<div class="report-card"><p class="text-center">No student data available. Please add students in the main application.</p></div>';
        return;
    }
    
    // Calculate revenue by vote head
    const revenueByVoteHead = {};
    students.forEach(student => {
        student.payments.forEach(payment => {
            if (!revenueByVoteHead[payment.voteHead]) {
                revenueByVoteHead[payment.voteHead] = 0;
            }
            revenueByVoteHead[payment.voteHead] += payment.amount;
        });
    });
    
    let reportHTML = `
        <div class="report-card">
            <div class="report-header">
                <h2>Revenue Analysis Report</h2>
                <p>Generated on: ${new Date().toLocaleDateString()}</p>
            </div>
            
            <div class="table-container">
                <table class="report-table">
                    <thead>
                        <tr>
                            <th>Vote Head</th>
                            <th>Revenue (KES)</th>
                            <th>Percentage</th>
                        </tr>
                    </thead>
                    <tbody>
    `;
    
    const totalRevenue = Object.values(revenueByVoteHead).reduce((sum, amount) => sum + amount, 0);
    
    for (const [voteHead, amount] of Object.entries(revenueByVoteHead)) {
        const percentage = totalRevenue > 0 ? ((amount / totalRevenue) * 100).toFixed(1) : 0;
        
        reportHTML += `
            <tr>
                <td>${voteHead}</td>
                <td>${amount.toLocaleString()}</td>
                <td>${percentage}%</td>
            </tr>
        `;
    }
    
    reportHTML += `
                    </tbody>
                    <tfoot>
                        <tr>
                            <th>Total</th>
                            <th>${totalRevenue.toLocaleString()}</th>
                            <th>100%</th>
                        </tr>
                    </tfoot>
                </table>
            </div>
        </div>
    `;
    
    reportContainer.innerHTML = reportHTML;
}

function generateCollectionReport() {
    const reportContainer = document.getElementById('reportContainer');
    
    if (students.length === 0) {
        reportContainer.innerHTML = '<div class="report-card"><p class="text-center">No student data available. Please add students in the main application.</p></div>';
        return;
    }
    
    // Calculate collection rate by class
    const classCollection = {};
    students.forEach(student => {
        if (!classCollection[student.class]) {
            classCollection[student.class] = {
                expected: 0,
                collected: 0,
                students: 0
            };
        }
        
        const totalATP = student.atp + student.bbf;
        const totalPaid = student.payments.reduce((sum, payment) => sum + payment.amount, 0);
        
        classCollection[student.class].expected += totalATP;
        classCollection[student.class].collected += totalPaid;
        classCollection[student.class].students += 1;
    });
    
    let reportHTML = `
        <div class="report-card">
            <div class="report-header">
                <h2>Collection Rate Report</h2>
                <p>Generated on: ${new Date().toLocaleDateString()}</p>
            </div>
            
            <div class="table-container">
                <table class="report-table">
                    <thead>
                        <tr>
                            <th>Class</th>
                            <th>Students</th>
                            <th>Expected (KES)</th>
                            <th>Collected (KES)</th>
                            <th>Outstanding (KES)</th>
                            <th>Collection Rate</th>
                        </tr>
                    </thead>
                    <tbody>
    `;
    
    for (const [className, data] of Object.entries(classCollection)) {
        const outstanding = data.expected - data.collected;
        const collectionRate = data.expected > 0 ? ((data.collected / data.expected) * 100).toFixed(1) : 0;
        
        reportHTML += `
            <tr>
                <td>${className}</td>
                <td>${data.students}</td>
                <td>${data.expected.toLocaleString()}</td>
                <td>${data.collected.toLocaleString()}</td>
                <td>${outstanding.toLocaleString()}</td>
                <td>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${collectionRate}%"></div>
                        <span class="progress-text">${collectionRate}%</span>
                    </div>
                </td>
            </tr>
        `;
    }
    
    reportHTML += `
                    </tbody>
                </table>
            </div>
        </div>
    `;
    
    reportContainer.innerHTML = reportHTML;
}

function generateCustomReport() {
    // For demo purposes, we'll generate a payment summary report
    generatePaymentSummaryReport();
}

function downloadReport() {
    alert('Report download functionality would be implemented here');
}

function printReport() {
    window.print();
}

// ===============================
// SETTINGS FUNCTIONS
// ===============================
function loadVoteHeads() {
    const tbody = document.getElementById('voteHeadsTableBody');
    tbody.innerHTML = '';
    
    voteHeads.forEach(voteHead => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${voteHead.name}</td>
            <td>${voteHead.description}</td>
            <td class="actions">
                <button class="btn btn-sm btn-danger" onclick="removeVoteHead('${voteHead.name}')">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function addVoteHead() {
    const name = document.getElementById('newVoteHead').value.trim();
    const description = document.getElementById('voteHeadDescription').value.trim();
    
    if (!name) {
        alert('Please enter a vote head name');
        return;
    }
    
    // Check if vote head already exists
    if (voteHeads.some(vh => vh.name === name)) {
        alert('Vote head already exists');
        return;
    }
    
    voteHeads.push({ name, description });
    loadVoteHeads();
    
    // Clear form fields
    document.getElementById('newVoteHead').value = '';
    document.getElementById('voteHeadDescription').value = '';
    
    alert('Vote head added successfully');
}

function removeVoteHead(name) {
    if (confirm(`Are you sure you want to remove the vote head "${name}"?`)) {
        voteHeads = voteHeads.filter(vh => vh.name !== name);
        loadVoteHeads();
        alert('Vote head removed successfully');
    }
}

function loadFeeStructure() {
    const classSelect = document.getElementById('feeClassSelect').value || 'Form 1';
    const feeStructure = feeStructures[classSelect] || {};
    
    const container = document.getElementById('feeStructureContainer');
    let feeStructureHTML = `
        <div class="table-container">
            <table class="settings-table">
                <thead>
                    <tr>
                        <th>Vote Head</th>
                        <th>Amount (KES)</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody id="feeStructureTableBody">
    `;
    
    for (const [voteHead, amount] of Object.entries(feeStructure)) {
        feeStructureHTML += `
            <tr>
                <td>${voteHead}</td>
                <td>
                    <input type="number" class="form-control fee-amount" 
                           data-votehead="${voteHead}" 
                           value="${amount}" 
                           onchange="updateFeeAmount('${classSelect}', '${voteHead}', this.value)">
                </td>
                <td>
                    <button class="btn btn-sm btn-danger" onclick="removeFeeItem('${classSelect}', '${voteHead}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `;
    }
    
    feeStructureHTML += `
                </tbody>
            </table>
        </div>
        
        <div class="form-group" style="margin-top: 20px;">
            <label>Add New Fee Item</label>
            <div class="input-group">
                <select id="newFeeVoteHead" class="form-control">
    `;
    
    // Add available vote heads that aren't already in this fee structure
    voteHeads.forEach(voteHead => {
        if (!feeStructure[voteHead.name]) {
            feeStructureHTML += `<option value="${voteHead.name}">${voteHead.name}</option>`;
        }
    });
    
    feeStructureHTML += `
                </select>
                <input type="number" id="newFeeAmount" class="form-control" placeholder="Amount" min="0">
                <button class="btn btn-primary" onclick="addFeeItem('${classSelect}')">
                    <i class="fas fa-plus"></i> Add
                </button>
            </div>
        </div>
    `;
    
    container.innerHTML = feeStructureHTML;
}

function updateFeeAmount(className, voteHead, amount) {
    if (!feeStructures[className]) {
        feeStructures[className] = {};
    }
    
    feeStructures[className][voteHead] = parseFloat(amount) || 0;
    
    // Update student ATP values
    updateStudentATP(className);
}

function removeFeeItem(className, voteHead) {
    if (confirm(`Are you sure you want to remove "${voteHead}" from ${className} fee structure?`)) {
        if (feeStructures[className]) {
            delete feeStructures[className][voteHead];
        }
        
        loadFeeStructure();
        updateStudentATP(className);
    }
}

function addFeeItem(className) {
    const voteHead = document.getElementById('newFeeVoteHead').value;
    const amount = parseFloat(document.getElementById('newFeeAmount').value);
    
    if (!voteHead || isNaN(amount) || amount <= 0) {
        alert('Please enter valid vote head and amount');
        return;
    }
    
    if (!feeStructures[className]) {
        feeStructures[className] = {};
    }
    
    feeStructures[className][voteHead] = amount;
    
    // Clear form fields
    document.getElementById('newFeeAmount').value = '';
    
    loadFeeStructure();
    updateStudentATP(className);
}

function updateStudentATP(className) {
    // Update ATP for all students in this class
    students.forEach(student => {
        if (student.class === className) {
            const feeStructure = feeStructures[className] || {};
            let total = 0;
            
            for (const amount of Object.values(feeStructure)) {
                total += amount;
            }
            
            student.atp = total;
        }
    });
    
    // Save updated student data back to local storage
    saveStudentsToLocalStorage();
    
    // Refresh student table if on students page
    if (document.getElementById('financeStudentsPage').classList.contains('active')) {
        loadStudents();
    }
}

function saveFeeStructure() {
    alert('Fee structure saved successfully');
}

// ===============================
// UTILITY FUNCTIONS
// ===============================
function formatDate(dateString) {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
}

// Function to download receipt as PDF
function downloadReceipt(receiptNo) {
    // Find the payment with the given receipt number
    let payment = null;
    let student = null;
    
    for (const s of students) {
        const foundPayment = s.payments.find(p => p.receiptNo === receiptNo);
        if (foundPayment) {
            payment = foundPayment;
            student = s;
            break;
        }
    }
    
    if (!payment || !student) {
        alert('Receipt not found');
        return;
    }
    
    // Calculate balance
    const totalATP = student.atp + student.bbf;
    const totalPaid = student.payments.reduce((sum, p) => sum + p.amount, 0);
    const balance = totalATP - totalPaid;
    
    // Get school information from localStorage
    const schoolSettings = JSON.parse(localStorage.getItem('schoolSettings') || '{}');
    const schoolName = schoolSettings.name || 'School';
    const schoolAddress = schoolSettings.address || 'School Address';
    const schoolContact = `${schoolSettings.email || ''} | ${schoolSettings.phone || ''}`.trim() || 'School Contact Information';
    
    // Create receipt content
    const receiptContent = `
        ${schoolName}
        School Payment Receipt
        
        School Details:
        ${schoolName}
        ${schoolAddress}
        ${schoolContact}
        
        Receipt No: ${payment.receiptNo}
        Date: ${formatDate(payment.date)}
        Student Name: ${student.name}
        Admission No: ${student.admNo}
        Class: ${student.class} ${student.stream}
        
        Payment Details:
        Vote Head: ${payment.voteHead}
        Amount: KES ${payment.amount.toLocaleString()}
        Payment Method: ${payment.paymentMethod}
        Reference No: ${payment.referenceNumber || 'N/A'}
        
        Financial Summary:
        Balance Brought Forward (BBF): KES ${student.bbf.toLocaleString()}
        Amount to Pay (ATP): KES ${student.atp.toLocaleString()}
        Total Amount to Pay (TATP): KES ${totalATP.toLocaleString()}
        Amount Paid (AP): KES ${totalPaid.toLocaleString()}
        Outstanding Balance: KES ${balance.toLocaleString()}
        
        Thank you for your payment.
    `;
    
    // Create a Blob and download it
    const blob = new Blob([receiptContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `receipt-${payment.receiptNo}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// Function to send SMS receipt
function sendSMSReceipt(receiptNo) {
    // Find the payment with the given receipt number
    let payment = null;
    let student = null;
    
    for (const s of students) {
        const foundPayment = s.payments.find(p => p.receiptNo === receiptNo);
        if (foundPayment) {
            payment = foundPayment;
            student = s;
            break;
        }
    }
    
    if (!payment || !student) {
        alert('Receipt not found');
        return;
    }
    
    // Check if student has parent contact
    if (!student.parentContact) {
        alert('No parent contact information available for this student');
        return;
    }
    
    // Create SMS message
    const message = `Payment Receipt: KES ${payment.amount.toLocaleString()} received for ${student.name} (${student.admNo}). Receipt No: ${payment.receiptNo}. Thank you.`;
    
    // In a real implementation, this would call the SMS API
    // For now, we'll simulate the sending process
    alert(`SMS would be sent to ${student.parentContact} with message: ${message}`);
    
    // In a real implementation, you would call:
    // sendSMSToNumber(student.parentContact, message);
}

// Enhanced printReceipt function with better formatting
function printReceipt(receiptNo) {
    // Find the payment with the given receipt number
    let payment = null;
    let student = null;
    
    for (const s of students) {
        const foundPayment = s.payments.find(p => p.receiptNo === receiptNo);
        if (foundPayment) {
            payment = foundPayment;
            student = s;
            break;
        }
    }
    
    if (!payment || !student) {
        alert('Receipt not found');
        return;
    }
    
    // Calculate balance
    const totalATP = student.atp + student.bbf;
    const totalPaid = student.payments.reduce((sum, p) => sum + p.amount, 0);
    const balance = totalATP - totalPaid;
    
    // Get school information from localStorage
    const schoolSettings = JSON.parse(localStorage.getItem('schoolSettings') || '{}');
    const schoolName = schoolSettings.name || 'School';
    const schoolAddress = schoolSettings.address || 'School Address';
    const schoolEmail = schoolSettings.email || '';
    const schoolPhone = schoolSettings.phone || '';
    const schoolContact = `${schoolEmail} | ${schoolPhone}`.trim() || 'School Contact Information';
    
    // Create a printable receipt
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Payment Receipt - ${payment.receiptNo}</title>
            <style>
                body { font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; }
                .receipt-header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 10px; margin-bottom: 20px; }
                .school-logo { max-width: 100px; max-height: 100px; margin: 0 auto 10px; }
                .receipt-title { font-size: 24px; font-weight: bold; }
                .school-name { font-size: 20px; font-weight: bold; margin: 5px 0; }
                .receipt-details { margin-bottom: 20px; }
                .detail-row { display: flex; justify-content: space-between; margin-bottom: 8px; }
                .detail-label { font-weight: bold; }
                .payment-details { margin-bottom: 20px; }
                .financial-summary { margin-bottom: 20px; background-color: #f8f9fa; padding: 15px; border-radius: 5px; }
                .footer { text-align: center; margin-top: 30px; font-style: italic; }
                .section { margin-bottom: 20px; }
                .section-title { font-weight: bold; border-bottom: 1px solid #ccc; padding-bottom: 5px; margin-bottom: 10px; }
                .balance-positive { color: #28a745; }
                .balance-negative { color: #dc3545; }
            </style>
        </head>
        <body>
            <div class="receipt-header">
                <img src="school-logo.png" alt="School Logo" class="school-logo" onerror="this.style.display='none'">
                <div class="school-name">${schoolName}</div>
                <div class="receipt-title">SCHOOL PAYMENT RECEIPT</div>
                <div>${schoolAddress}</div>
                <div>${schoolContact}</div>
            </div>
            
            <div class="receipt-details">
                <div class="section">
                    <div class="section-title">RECEIPT INFORMATION</div>
                    <div class="detail-row">
                        <span class="detail-label">Receipt No:</span>
                        <span>${payment.receiptNo}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Date:</span>
                        <span>${formatDate(payment.date)}</span>
                    </div>
                </div>
                
                <div class="section">
                    <div class="section-title">STUDENT INFORMATION</div>
                    <div class="detail-row">
                        <span class="detail-label">Name:</span>
                        <span>${student.name}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Admission No:</span>
                        <span>${student.admNo}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Class:</span>
                        <span>${student.class} ${student.stream}</span>
                    </div>
                </div>
            </div>
            
            <div class="payment-details">
                <div class="section">
                    <div class="section-title">PAYMENT DETAILS</div>
                    <div class="detail-row">
                        <span class="detail-label">Vote Head:</span>
                        <span>${payment.voteHead}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Amount:</span>
                        <span>KES ${payment.amount.toLocaleString()}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Payment Method:</span>
                        <span>${payment.paymentMethod}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Reference No:</span>
                        <span>${payment.referenceNumber || 'N/A'}</span>
                    </div>
                </div>
            </div>
            
            <div class="financial-summary">
                <div class="section-title">FINANCIAL SUMMARY</div>
                <div class="detail-row">
                    <span class="detail-label">Balance Brought Forward (BBF):</span>
                    <span>KES ${student.bbf.toLocaleString()}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Amount to Pay (ATP):</span>
                    <span>KES ${student.atp.toLocaleString()}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Total Amount to Pay (TATP):</span>
                    <span>KES ${totalATP.toLocaleString()}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Amount Paid (AP):</span>
                    <span>KES ${totalPaid.toLocaleString()}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Outstanding Balance:</span>
                    <span class="${balance > 0 ? 'balance-negative' : 'balance-positive'}">KES ${balance.toLocaleString()}</span>
                </div>
            </div>
            
            <div class="footer">
                <p>Thank you for your payment.</p>
                <p>This is a computer generated receipt and does not require a signature.</p>
            </div>
        </body>
        </html>
    `);
    printWindow.document.close();
    printWindow.print();
}

function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

function toggleMobileMenu() {
    const sidebarNav = document.getElementById('sidebarNav');
    sidebarNav.classList.toggle('active');
    
    const hamburger = document.querySelector('.hamburger-menu');
    hamburger.classList.toggle('active');
}

// ===============================
// LEDGER FUNCTIONS
// ===============================

// Load ledger data and display in the UI
function loadLedger() {
    console.log('loadLedger called');
    console.log('Ledger object:', ledger);
    console.log('Current ledger transactions:', ledger.getTransactions());
    console.log('Current ledger balance:', ledger.getBalance());
    console.log('Current ledger income:', ledger.getTotalIncome());
    console.log('Current ledger expenses:', ledger.getTotalExpenses());
    
    // Check if ledger methods exist
    if (typeof ledger.getBalance !== 'function') {
        console.error('Ledger getBalance method not found');
        // Initialize ledger if not properly initialized
        if (!ledger || typeof ledger !== 'object') {
            ledger = new Ledger();
            loadLedgerFromStorage();
        }
        return;
    }
    
    // Reset any date filters to ensure all transactions are shown
    resetLedgerDateFilters();
    
    // Update ledger summary statistics (check if elements exist first)
    const ledgerPageBalance = document.getElementById('ledgerPageBalance');
    if (ledgerPageBalance) {
        ledgerPageBalance.textContent = 'KES ' + ledger.getBalance().toLocaleString();
        console.log('Updated ledgerPageBalance:', ledgerPageBalance.textContent);
    }
    
    const ledgerPageIncome = document.getElementById('ledgerPageIncome');
    if (ledgerPageIncome) {
        ledgerPageIncome.textContent = 'KES ' + ledger.getTotalIncome().toLocaleString();
        console.log('Updated ledgerPageIncome:', ledgerPageIncome.textContent);
    }
    
    const ledgerPageExpenses = document.getElementById('ledgerPageExpenses');
    if (ledgerPageExpenses) {
        ledgerPageExpenses.textContent = 'KES ' + ledger.getTotalExpenses().toLocaleString();
        console.log('Updated ledgerPageExpenses:', ledgerPageExpenses.textContent);
    }
    
    const ledgerPageTransactions = document.getElementById('ledgerPageTransactions');
    if (ledgerPageTransactions) {
        ledgerPageTransactions.textContent = ledger.getTransactions().length;
        console.log('Updated ledgerPageTransactions:', ledgerPageTransactions.textContent);
    }
    
    // Update dashboard ledger info (check if elements exist first)
    const ledgerBalance = document.getElementById('ledgerBalance');
    if (ledgerBalance) {
        ledgerBalance.textContent = 'KES ' + ledger.getBalance().toLocaleString();
        console.log('Updated ledgerBalance:', ledgerBalance.textContent);
    }
    
    const totalIncome = document.getElementById('totalIncome');
    if (totalIncome) {
        totalIncome.textContent = 'KES ' + ledger.getTotalIncome().toLocaleString();
        console.log('Updated totalIncome:', totalIncome.textContent);
    }
    
    const totalExpenses = document.getElementById('totalExpenses');
    if (totalExpenses) {
        totalExpenses.textContent = 'KES ' + ledger.getTotalExpenses().toLocaleString();
        console.log('Updated totalExpenses:', totalExpenses.textContent);
    }
    
    // Load ledger transactions
    loadLedgerTransactions();
    
    // Populate category filter
    populateLedgerCategoryFilter();
}

// Reset ledger date filters to ensure all transactions are shown
function resetLedgerDateFilters() {
    // Clear any date filter values that might be set
    const startDateElement = document.getElementById('ledgerStartDateFilter');
    const endDateElement = document.getElementById('ledgerEndDateFilter');
    
    if (startDateElement) {
        startDateElement.value = '';
    }
    
    if (endDateElement) {
        endDateElement.value = '';
    }
    
    console.log('Ledger date filters have been cleared');
}

// Load ledger transactions into the table
function loadLedgerTransactions() {
    console.log('loadLedgerTransactions called');
    const tbody = document.getElementById('ledgerTableBody');
    tbody.innerHTML = '';
    
    const transactions = ledger.getTransactions();
    console.log('Transactions from ledger:', transactions);
    console.log('Transactions count:', transactions.length);
    
    if (transactions.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center">No ledger transactions recorded</td></tr>';
        // Calculate totals for display
        const totalIncome = ledger.getTotalIncome();
        const totalExpenses = ledger.getTotalExpenses();
        const finalBalance = ledger.getBalance();
        
        console.log('Updating ledger totals:', {totalExpenses, totalIncome, finalBalance});
        updateLedgerTotals(totalExpenses, totalIncome, finalBalance);
        return;
    }
    
    // Sort transactions by date (oldest first for proper ledger format)
    transactions.sort((a, b) => new Date(a.date) - new Date(b.date));
    
    let runningBalance = 0;
    let totalIncome = 0;
    let totalExpenses = 0;
    
    transactions.forEach(transaction => {
        const row = document.createElement('tr');
        
        // Calculate running balance and totals
        if (transaction.type === 'income') {
            runningBalance += transaction.amount;
            totalIncome += transaction.amount;
        } else {
            runningBalance -= transaction.amount;
            totalExpenses += transaction.amount;
        }
        
        // Format date
        const formattedDate = formatDate(transaction.date);
        
        // Extract vote head from description if it's a student payment
        let displayDescription = transaction.description;
        let voteHead = '';
        if (transaction.description.includes(' - ') && transaction.category.includes('Fees')) {
            const parts = transaction.description.split(' - ');
            voteHead = parts[0];
            displayDescription = parts.slice(1).join(' - ');
        }
        
        // Create general ledger format row
        row.innerHTML = `
            <td>${formattedDate}</td>
            <td>
                ${voteHead ? '<strong>' + voteHead + '</strong><br>' : ''}
                ${displayDescription} 
                <span class="category-badge ${transaction.type}">(${transaction.category})</span>
            </td>
            <td>${transaction.id}</td>
            <td>${transaction.type === 'expense' ? 'KES ' + transaction.amount.toLocaleString() : ''}</td>
            <td>${transaction.type === 'income' ? 'KES ' + transaction.amount.toLocaleString() : ''}</td>
            <td>KES ${runningBalance.toLocaleString()}</td>
        `;
        tbody.appendChild(row);
    });
    
    // Update totals
    console.log('Updating ledger totals:', {totalExpenses, totalIncome, finalBalance: runningBalance});
    updateLedgerTotals(totalExpenses, totalIncome, runningBalance);
}

// Update ledger totals in the table footer
function updateLedgerTotals(debit = 0, credit = 0, balance = 0) {
    console.log('updateLedgerTotals called with:', {debit, credit, balance});
    
    // Check if elements exist before updating
    const totalDebit = document.getElementById('totalDebit');
    if (totalDebit) {
        totalDebit.textContent = debit.toLocaleString();
    }
    
    const totalCredit = document.getElementById('totalCredit');
    if (totalCredit) {
        totalCredit.textContent = credit.toLocaleString();
    }
    
    const closingBalance = document.getElementById('closingBalance');
    if (closingBalance) {
        closingBalance.textContent = balance.toLocaleString();
        
        // Update balance display with color coding
        if (balance < 0) {
            closingBalance.className = 'ledger-balance-negative';
        } else {
            closingBalance.className = 'ledger-balance-positive';
        }
    }
}

// Update ledger table with filtered transactions
function updateLedgerTable(transactions) {
    const tbody = document.getElementById('ledgerTableBody');
    tbody.innerHTML = '';
    
    if (transactions.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center">No transactions match the filters</td></tr>';
        updateLedgerTotals();
        return;
    }
    
    // Sort transactions by date (oldest first for proper ledger format)
    transactions.sort((a, b) => new Date(a.date) - new Date(b.date));
    
    let runningBalance = 0;
    let totalIncome = 0;
    let totalExpenses = 0;
    
    transactions.forEach(transaction => {
        const row = document.createElement('tr');
        
        // Calculate running balance and totals
        if (transaction.type === 'income') {
            runningBalance += transaction.amount;
            totalIncome += transaction.amount;
        } else {
            runningBalance -= transaction.amount;
            totalExpenses += transaction.amount;
        }
        
        // Format date
        const formattedDate = formatDate(transaction.date);
        
        // Extract vote head from description if it's a student payment
        let displayDescription = transaction.description;
        let voteHead = '';
        if (transaction.description.includes(' - ') && transaction.category.includes('Fees')) {
            const parts = transaction.description.split(' - ');
            voteHead = parts[0];
            displayDescription = parts.slice(1).join(' - ');
        }
        
        // Create general ledger format row
        row.innerHTML = `
            <td>${formattedDate}</td>
            <td>
                ${voteHead ? '<strong>' + voteHead + '</strong><br>' : ''}
                ${displayDescription} 
                <span class="category-badge ${transaction.type}">(${transaction.category})</span>
            </td>
            <td>${transaction.id}</td>
            <td>${transaction.type === 'expense' ? 'KES ' + transaction.amount.toLocaleString() : ''}</td>
            <td>${transaction.type === 'income' ? 'KES ' + transaction.amount.toLocaleString() : ''}</td>
            <td>KES ${runningBalance.toLocaleString()}</td>
        `;
        tbody.appendChild(row);
    });
    
    // Update totals
    updateLedgerTotals(totalExpenses, totalIncome, runningBalance);
}

// Delete a transaction
function deleteTransaction(transactionId) {
    if (confirm('Are you sure you want to delete this transaction? This action cannot be undone.')) {
        try {
            const result = ledger.deleteTransaction(transactionId);
            if (result) {
                loadLedger();
                // Save ledger data to localStorage
                saveLedgerToStorage();
                alert('Transaction deleted successfully');
            } else {
                alert('Transaction not found');
            }
        } catch (error) {
            alert('Error deleting transaction: ' + error.message);
        }
    }
}

// Filter ledger transactions
function filterLedgerTransactions() {
    const categoryFilter = document.getElementById('ledgerCategoryFilter').value;
    const startDateFilter = document.getElementById('ledgerStartDateFilter').value;
    const endDateFilter = document.getElementById('ledgerEndDateFilter').value;
    
    let filteredTransactions = ledger.getTransactions();
    
    // Apply category filter
    if (categoryFilter) {
        filteredTransactions = filteredTransactions.filter(t => t.category === categoryFilter);
    }
    
    // Apply date range filter
    if (startDateFilter) {
        const startDate = new Date(startDateFilter);
        filteredTransactions = filteredTransactions.filter(t => new Date(t.date) >= startDate);
    }
    
    if (endDateFilter) {
        const endDate = new Date(endDateFilter);
        filteredTransactions = filteredTransactions.filter(t => new Date(t.date) <= endDate);
    }
    
    // Update the table with filtered transactions
    updateLedgerTable(filteredTransactions);
    
    // Keep all categories in the dropdown, but maintain the selected value
    populateLedgerCategoryFilter();
}

// Reset ledger filters
function resetLedgerFilters() {
    document.getElementById('ledgerCategoryFilter').value = '';
    document.getElementById('ledgerStartDateFilter').value = '';
    document.getElementById('ledgerEndDateFilter').value = '';
    loadLedger();
}

// Populate category dropdowns with predefined categories based on transaction type
function populateCategoryDropdown(elementId, transactionType) {
    const select = document.getElementById(elementId);
    if (!select) return;
    
    // Clear existing options except the first one
    select.innerHTML = '<option value="">Select Category</option>';
    
    // Add predefined categories based on transaction type
    let categories = [];
    if (transactionType === 'income') {
        categories = predefinedIncomeCategories;
    } else if (transactionType === 'expense') {
        categories = predefinedExpenseCategories;
    } else {
        // For backward compatibility, use all categories
        categories = predefinedCategories;
    }
    
    categories.forEach(category => {
        const option = document.createElement('option');
        option.value = category;
        option.textContent = category;
        select.appendChild(option);
    });
    
    // Add any additional categories from existing transactions
    // This ensures that any new vote heads automatically created are included in dropdowns
    const transactionCategories = {};
    if (ledger && typeof ledger.getTransactions === 'function') {
        ledger.getTransactions().forEach(transaction => {
            // Only add categories that aren't already in our predefined lists
            if (!predefinedCategories.includes(transaction.category)) {
                transactionCategories[transaction.category] = true;
            }
        });
    }
    
    Object.keys(transactionCategories).forEach(category => {
        const option = document.createElement('option');
        option.value = category;
        option.textContent = category;
        select.appendChild(option);
    });
}

// Populate ledger category filter
function populateLedgerCategoryFilter() {
    const select = document.getElementById('ledgerCategoryFilter');
    // Clear existing options except the first one
    select.innerHTML = '<option value="">All Categories</option>';
    
    // Add all predefined categories
    predefinedCategories.forEach(category => {
        const option = document.createElement('option');
        option.value = category;
        option.textContent = category;
        select.appendChild(option);
    });
    
    // Add any additional categories from existing transactions
    // This ensures that any new vote heads automatically created are included
    const transactionCategories = {};
    if (ledger && typeof ledger.getTransactions === 'function') {
        ledger.getTransactions().forEach(transaction => {
            if (!predefinedCategories.includes(transaction.category)) {
                transactionCategories[transaction.category] = true;
            }
        });
    }
    
    Object.keys(transactionCategories).forEach(category => {
        const option = document.createElement('option');
        option.value = category;
        option.textContent = category;
        select.appendChild(option);
    });
    
    // Debug: Log categories to console
    console.log('Available categories:', predefinedCategories.concat(Object.keys(transactionCategories)));
}

// Switch ledger view
function switchLedger(type) {
    console.log('switchLedger called with type:', type);
    // Hide all forms first
    document.getElementById('addExpenseForm').style.display = 'none';
    document.getElementById('addIncomeForm').style.display = 'none';
    
    // Show appropriate form based on type
    if (type === 'expense') {
        document.getElementById('addExpenseForm').style.display = 'block';
        console.log('Showing expense form');
        // Populate category dropdown with expense categories
        populateCategoryDropdown('expenseCategory', 'expense');
    } else if (type === 'income') {
        document.getElementById('addIncomeForm').style.display = 'block';
        console.log('Showing income form');
        // Populate category dropdown with income categories
        populateCategoryDropdown('incomeCategory', 'income');
    } else {
        // For general ledger, hide both forms
        console.log('Hiding both forms');
    }
    
    // Reload ledger data
    loadLedger();
    
    // Scroll to the form section
    const formSection = document.getElementById('addIncomeForm').parentElement;
    if (formSection) {
        formSection.scrollIntoView({ behavior: 'smooth' });
    }
}

// Add expense from form
function addExpenseFromForm(event) {
    console.log('addExpenseFromForm called');
    
    // Prevent default form submission
    if (event && event.preventDefault) {
        event.preventDefault();
    }
    
    const amount = parseFloat(document.getElementById('expenseAmount').value);
    const description = document.getElementById('expenseDescription').value.trim();
    const category = document.getElementById('expenseCategory').value.trim();
    const date = document.getElementById('expenseDate').value;
    
    console.log('Form values:', {amount, description, category, date});
    
    if (!amount || amount <= 0) {
        alert('Please enter a valid amount');
        return false;
    }
    
    if (!description) {
        alert('Please enter a description');
        return false;
    }
    
    if (!category) {
        alert('Please enter a category');
        return false;
    }
    
    // Check if ledger exists and has addTransaction method
    if (!ledger || typeof ledger.addTransaction !== 'function') {
        console.error('Ledger not properly initialized or missing addTransaction method');
        alert('System error: Ledger not properly initialized');
        return false;
    }
    
    try {
        const transactionDate = date ? new Date(date) : new Date();
        console.log('Adding transaction with:', {type: 'expense', amount, description, category, transactionDate});
        const result = ledger.addTransaction('expense', amount, description, category, transactionDate);
        console.log('Transaction added:', result);
        
        // Clear form fields
        document.getElementById('expenseAmount').value = '';
        document.getElementById('expenseDescription').value = '';
        document.getElementById('expenseCategory').value = '';
        document.getElementById('expenseDate').value = '';
        
        // Reload ledger data
        loadLedger();
        
        // Save ledger data to localStorage
        saveLedgerToStorage();
        
        alert('Expense added successfully');
        return false; // Prevent form submission
    } catch (error) {
        console.error('Error adding expense:', error);
        alert('Error adding expense: ' + error.message);
        return false;
    }
}

// Add income from form
function addIncomeFromForm(event) {
    console.log('addIncomeFromForm called');
    
    // Prevent default form submission
    if (event && event.preventDefault) {
        event.preventDefault();
    }
    
    const amount = parseFloat(document.getElementById('incomeAmount').value);
    const description = document.getElementById('incomeDescription').value.trim();
    const category = document.getElementById('incomeCategory').value.trim();
    const date = document.getElementById('incomeDate').value;
    
    console.log('Form values:', {amount, description, category, date});
    
    if (!amount || amount <= 0) {
        alert('Please enter a valid amount');
        return false;
    }
    
    if (!description) {
        alert('Please enter a description');
        return false;
    }
    
    if (!category) {
        alert('Please enter a category');
        return false;
    }
    
    // Check if ledger exists and has addTransaction method
    if (!ledger || typeof ledger.addTransaction !== 'function') {
        console.error('Ledger not properly initialized or missing addTransaction method');
        alert('System error: Ledger not properly initialized');
        return false;
    }
    
    try {
        const transactionDate = date ? new Date(date) : new Date();
        console.log('Adding transaction with:', {type: 'income', amount, description, category, transactionDate});
        const result = ledger.addTransaction('income', amount, description, category, transactionDate);
        console.log('Transaction added:', result);
        
        // Clear form fields
        document.getElementById('incomeAmount').value = '';
        document.getElementById('incomeDescription').value = '';
        document.getElementById('incomeCategory').value = '';
        document.getElementById('incomeDate').value = '';
        
        // Reload ledger data
        loadLedger();
        
        // Save ledger data to localStorage
        saveLedgerToStorage();
        
        alert('Income added successfully');
        return false; // Prevent form submission
    } catch (error) {
        console.error('Error adding income:', error);
        alert('Error adding income: ' + error.message);
        return false;
    }
}



// Update ledger category filter based on available transactions
function updateLedgerCategoryFilter(transactions) {
    const select = document.getElementById('ledgerCategoryFilter');
    const currentValue = select.value;
    
    // Clear existing options except the first one
    select.innerHTML = '<option value="">All Categories</option>';
    
    const categories = {};
    transactions.forEach(transaction => {
        categories[transaction.category] = true;
    });
    
    Object.keys(categories).forEach(category => {
        const option = document.createElement('option');
        option.value = category;
        option.textContent = category;
        if (category === currentValue) {
            option.selected = true;
        }
        select.appendChild(option);
    });
}

// Reset ledger filters
function resetLedgerFilters() {
    document.getElementById('ledgerCategoryFilter').value = '';
    document.getElementById('ledgerStartDateFilter').value = '';
    document.getElementById('ledgerEndDateFilter').value = '';
    
    // Also reset any other filter elements that might exist
    const startDateElement = document.getElementById('ledgerStartDateFilter');
    const endDateElement = document.getElementById('ledgerEndDateFilter');
    
    if (startDateElement) startDateElement.value = '';
    if (endDateElement) endDateElement.value = '';
    
    // Reload all ledger data including category filter
    loadLedger();
    
    // Show a message to confirm filters have been reset
    console.log('Ledger filters have been reset - showing all transactions');
}

// Export ledger
function exportLedger() {
    try {
        const ledgerData = ledger.exportData();
        const dataStr = JSON.stringify(ledgerData, null, 2);
        const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
        
        const exportFileDefaultName = 'ledger-export-' + new Date().toISOString().slice(0, 10) + '.json';
        
        const linkElement = document.createElement('a');
        linkElement.setAttribute('href', dataUri);
        linkElement.setAttribute('download', exportFileDefaultName);
        linkElement.click();
        
        alert('Ledger exported successfully');
    } catch (error) {
        alert('Error exporting ledger: ' + error.message);
    }
}

// Print ledger
function printLedger() {
    window.print();
}

// Add ledger row (for manual entry)
function addLedgerRow() {
    alert('Manual ledger entry functionality would be implemented here');
}

// Save ledger data to localStorage
function saveLedgerToStorage() {
    try {
        const ledgerData = ledger.exportData();
        console.log('Saving ledger data to localStorage:', ledgerData);
        localStorage.setItem('financeLedgerData', JSON.stringify(ledgerData));
        console.log('Ledger data saved to localStorage, transactions count:', ledger.getTransactions().length);
    } catch (error) {
        console.error('Error saving ledger to localStorage:', error);
    }
}

// Load ledger data from localStorage
function loadLedgerFromStorage() {
    try {
        const savedData = localStorage.getItem('financeLedgerData');
        console.log('Loading ledger from localStorage, savedData:', savedData);
        if (savedData) {
            const ledgerData = JSON.parse(savedData);
            console.log('Parsed ledger data:', ledgerData);
            ledger.importData(ledgerData);
            console.log('Ledger data loaded from localStorage, transactions count:', ledger.getTransactions().length);
        } else {
            console.log('No saved ledger data found in localStorage');
        }
    } catch (error) {
        console.error('Error loading ledger from localStorage:', error);
    }
}

// Clear ledger data from localStorage
function clearLedgerStorage() {
    try {
        localStorage.removeItem('financeLedgerData');
        console.log('Ledger data cleared from localStorage');
    } catch (error) {
        console.error('Error clearing ledger from localStorage:', error);
    }
}

// Add a new category
function addCategory(categoryName, categoryType) {
    if (!categoryName.trim()) {
        alert('Please enter a category name');
        return;
    }
    
    let categoriesList = [];
    if (categoryType === 'income') {
        categoriesList = predefinedIncomeCategories;
    } else if (categoryType === 'expense') {
        categoriesList = predefinedExpenseCategories;
    } else {
        // Default to income categories for backward compatibility
        categoriesList = predefinedIncomeCategories;
    }
    
    if (!categoriesList.includes(categoryName.trim())) {
        categoriesList.push(categoryName.trim());
        saveCategoriesToStorage();
        loadCategorySettings();
        alert('Category added successfully');
    } else {
        alert('Category already exists');
    }
}

// Remove a category
function removeCategory(categoryName, categoryType) {
    if (confirm(`Are you sure you want to remove the category "${categoryName}"?`)) {
        if (categoryType === 'income') {
            predefinedIncomeCategories = predefinedIncomeCategories.filter(cat => cat !== categoryName);
        } else if (categoryType === 'expense') {
            predefinedExpenseCategories = predefinedExpenseCategories.filter(cat => cat !== categoryName);
        } else {
            // For backward compatibility, remove from both
            predefinedIncomeCategories = predefinedIncomeCategories.filter(cat => cat !== categoryName);
            predefinedExpenseCategories = predefinedExpenseCategories.filter(cat => cat !== categoryName);
        }
        
        // Update combined categories
        predefinedCategories = [
            ...predefinedIncomeCategories,
            ...predefinedExpenseCategories
        ];
        
        saveCategoriesToStorage();
        loadCategorySettings();
        alert('Category removed successfully');
    }
}

// Load category settings in the settings page
function loadCategorySettings() {
    const container = document.getElementById('categoriesSettingsContainer');
    if (!container) return;
    
    let categoriesHTML = `
        <div class="settings-grid">
            <div class="settings-card">
                <h3><i class="fas fa-arrow-circle-down"></i> Income Categories</h3>
                <div class="table-container">
                    <table class="settings-table">
                        <thead>
                            <tr>
                                <th>Category Name</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
    `;
    
    predefinedIncomeCategories.forEach(category => {
        categoriesHTML += `
            <tr>
                <td>${category}</td>
                <td>
                    <button class="btn btn-danger btn-sm" onclick="removeCategory('${category}', 'income')">
                        <i class="fas fa-trash"></i> Remove
                    </button>
                </td>
            </tr>
        `;
    });
    
    categoriesHTML += `
                        </tbody>
                    </table>
                </div>
                
                <div class="form-group" style="margin-top: 20px;">
                    <label>Add New Income Category</label>
                    <div class="input-group">
                        <input type="text" id="newIncomeCategoryName" class="form-control" placeholder="Category Name">
                        <button class="btn btn-primary" onclick="addCategory(document.getElementById('newIncomeCategoryName').value, 'income')">
                            <i class="fas fa-plus"></i> Add
                        </button>
                    </div>
                </div>
            </div>
            
            <div class="settings-card">
                <h3><i class="fas fa-arrow-circle-up"></i> Expense Categories</h3>
                <div class="table-container">
                    <table class="settings-table">
                        <thead>
                            <tr>
                                <th>Category Name</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
    `;
    
    predefinedExpenseCategories.forEach(category => {
        categoriesHTML += `
            <tr>
                <td>${category}</td>
                <td>
                    <button class="btn btn-danger btn-sm" onclick="removeCategory('${category}', 'expense')">
                        <i class="fas fa-trash"></i> Remove
                    </button>
                </td>
            </tr>
        `;
    });
    
    categoriesHTML += `
                        </tbody>
                    </table>
                </div>
                
                <div class="form-group" style="margin-top: 20px;">
                    <label>Add New Expense Category</label>
                    <div class="input-group">
                        <input type="text" id="newExpenseCategoryName" class="form-control" placeholder="Category Name">
                        <button class="btn btn-primary" onclick="addCategory(document.getElementById('newExpenseCategoryName').value, 'expense')">
                            <i class="fas fa-plus"></i> Add
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    container.innerHTML = categoriesHTML;
}

// Generate balanced trial balance report
function generateTrialBalance() {
    const transactions = ledger.getTransactions();
    
    if (transactions.length === 0) {
        alert('No transactions available to generate trial balance');
        return;
    }
    
    // Group transactions by category
    const categorySummary = {};
    
    transactions.forEach(transaction => {
        if (!categorySummary[transaction.category]) {
            categorySummary[transaction.category] = {
                debit: 0,
                credit: 0
            };
        }
        
        if (transaction.type === 'expense') {
            categorySummary[transaction.category].debit += transaction.amount;
        } else {
            categorySummary[transaction.category].credit += transaction.amount;
        }
    });
    
    // Create trial balance table
    let trialBalanceHTML = `
        <div class="report-card">
            <div class="report-header">
                <h2>Trial Balance</h2>
                <p>As at ${new Date().toLocaleDateString()}</p>
            </div>
            
            <div class="table-container">
                <table class="report-table">
                    <thead>
                        <tr>
                            <th>Account</th>
                            <th>Debit (KES)</th>
                            <th>Credit (KES)</th>
                        </tr>
                    </thead>
                    <tbody>
    `;
    
    let totalDebit = 0;
    let totalCredit = 0;
    
    // Add each category to the trial balance
    Object.keys(categorySummary).forEach(category => {
        const summary = categorySummary[category];
        totalDebit += summary.debit;
        totalCredit += summary.credit;
        
        trialBalanceHTML += `
            <tr>
                <td>${category}</td>
                <td>${summary.debit > 0 ? summary.debit.toLocaleString() : ''}</td>
                <td>${summary.credit > 0 ? summary.credit.toLocaleString() : ''}</td>
            </tr>
        `;
    });
    
    // Add totals row
    trialBalanceHTML += `
                    </tbody>
                    <tfoot>
                        <tr>
                            <th>Total</th>
                            <th>${totalDebit.toLocaleString()}</th>
                            <th>${totalCredit.toLocaleString()}</th>
                        </tr>
                    </tfoot>
                </table>
            </div>
            
            <div class="financial-summary">
                <p><strong>Final Balance:</strong> KES ${Math.abs(totalCredit - totalDebit).toLocaleString()} ${totalCredit > totalDebit ? 'Credit' : 'Debit'}</p>
            </div>
        </div>
    `;
    
    // Display the trial balance in the report container
    document.getElementById('reportContainer').innerHTML = trialBalanceHTML;
    
    // Switch to reports tab
    showFinancePage('reports');
}

// Generate general ledger report
function generateGeneralLedger() {
    const transactions = ledger.getTransactions();
    
    if (transactions.length === 0) {
        alert('No transactions available to generate general ledger');
        return;
    }
    
    // Sort transactions by date
    transactions.sort((a, b) => new Date(a.date) - new Date(b.date));
    
    // Create general ledger table
    let ledgerHTML = `
        <div class="report-card">
            <div class="report-header">
                <h2>General Ledger</h2>
                <p>As at ${new Date().toLocaleDateString()}</p>
            </div>
            
            <div class="table-container">
                <table class="report-table">
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Account/Description</th>
                            <th>Ref</th>
                            <th>Debit (KES)</th>
                            <th>Credit (KES)</th>
                            <th>Balance (KES)</th>
                        </tr>
                    </thead>
                    <tbody>
    `;
    
    let runningBalance = 0;
    
    // Add each transaction to the ledger
    transactions.forEach(transaction => {
        // Calculate running balance
        if (transaction.type === 'income') {
            runningBalance += transaction.amount;
        } else {
            runningBalance -= transaction.amount;
        }
        
        ledgerHTML += `
            <tr>
                <td>${formatDate(transaction.date)}</td>
                <td>${transaction.description} (${transaction.category})</td>
                <td>${transaction.id}</td>
                <td>${transaction.type === 'expense' ? transaction.amount.toLocaleString() : ''}</td>
                <td>${transaction.type === 'income' ? transaction.amount.toLocaleString() : ''}</td>
                <td>${runningBalance.toLocaleString()}</td>
            </tr>
        `;
    });
    
    // Add final balance row
    ledgerHTML += `
                    </tbody>
                    <tfoot>
                        <tr>
                            <th colspan="5">Final Balance</th>
                            <th>${runningBalance.toLocaleString()}</th>
                        </tr>
                    </tfoot>
                </table>
            </div>
        </div>
    `;
    
    // Display the general ledger in the report container
    document.getElementById('reportContainer').innerHTML = ledgerHTML;
    
    // Switch to reports tab
    showFinancePage('reports');
}

