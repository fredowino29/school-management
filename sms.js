/* ========================================
   SMS MANAGEMENT FUNCTIONALITY
   Kenya Education Analytics - 8-4-4 System
======================================== */

// ------------------------------
// SMS INITIALIZATION
// ------------------------------
document.addEventListener('DOMContentLoaded', function() {
    if (document.getElementById('smsPage') || document.querySelector('.sms-grid')) {
        initializeSMSPage();
    }
});

function initializeSMSPage() {
    console.log('Initializing SMS page...');
    
    // Add character counter for SMS message
    const smsMessage = document.getElementById('smsMessage');
    if (smsMessage) {
        smsMessage.addEventListener('input', updateCharacterCount);
        // Initialize character count
        updateCharacterCount();
    }
    
    // Add instruction for multiple selection
    const smsRecipients = document.getElementById('smsRecipients');
    if (smsRecipients) {
        smsRecipients.addEventListener('focus', function() {
            const hint = this.parentElement.querySelector('.form-hint');
            if (hint) {
                hint.style.color = 'var(--primary-green)';
                hint.style.fontWeight = '500';
            }
        });
        
        smsRecipients.addEventListener('blur', function() {
            const hint = this.parentElement.querySelector('.form-hint');
            if (hint) {
                hint.style.color = 'var(--gray-500)';
                hint.style.fontWeight = 'normal';
            }
        });
    }
    
    // Load SMS history if function exists
    if (typeof loadSMSHistory === 'function') {
        loadSMSHistory();
    }
}

// ------------------------------
// SMS CHARACTER COUNT
// ------------------------------
function updateCharacterCount() {
    const message = document.getElementById('smsMessage');
    const charCount = document.getElementById('charCount');
    const count = message ? message.value.length : 0;
    
    if (!charCount) return;
    
    charCount.textContent = count;
    
    // Add warning class if approaching limit
    if (count > 140) {
        charCount.parentElement.classList.add('warning');
    } else {
        charCount.parentElement.classList.remove('warning');
    }
    
    // Add error class if exceeded limit
    if (count > 160) {
        charCount.parentElement.classList.add('error');
    } else {
        charCount.parentElement.classList.remove('error');
    }
}

// ------------------------------
// SEND SMS FUNCTION
// ------------------------------

// Function to load students from localStorage for SMS functionality
function loadStudentsForSMS() {
    try {
        const studentsData = localStorage.getItem('studentsData');
        if (studentsData) {
            const students = JSON.parse(studentsData);
            console.log('Loaded students for SMS:', students);
            return students;
        }
    } catch (error) {
        console.error('Error loading students for SMS:', error);
    }
    return [];
}

// Function to get parent contacts for SMS sending
function getParentContacts() {
    const students = loadStudentsForSMS();
    const contacts = [];
    
    students.forEach(student => {
        if (student.parentContact) {
            contacts.push({
                name: `${student.firstName} ${student.lastName}`,
                contact: student.parentContact,
                class: student.class || student.className,
                admNo: student.admNo
            });
        }
    });
    
    return contacts;
}

// Enhanced sendSMS function that uses actual student data
function sendSMS() {
    const recipients = document.getElementById('smsRecipients');
    const message = document.getElementById('smsMessage');
    
    // Validate inputs
    if (!recipients || !message) {
        showAlert('SMS form elements not found', 'error');
        return;
    }
    
    const selectedRecipients = Array.from(recipients.selectedOptions).map(option => option.value);
    const messageText = message.value.trim();
    
    if (selectedRecipients.length === 0) {
        showAlert('Please select at least one recipient group', 'warning');
        return;
    }
    
    if (messageText === '') {
        showAlert('Please enter a message', 'warning');
        return;
    }
    
    if (messageText.length > 160) {
        showAlert('Message exceeds 160 characters limit', 'warning');
        return;
    }
    
    // Get actual student data for selected recipients
    const studentData = loadStudentsForSMS();
    const parentContacts = getParentContacts();
    
    // In a real implementation, this would send the SMS
    // For now, we'll just simulate the sending process
    simulateSMSSending(selectedRecipients, messageText, studentData, parentContacts);
}

// Enhanced simulateSMSSending function that uses actual student data
function simulateSMSSending(recipients, message, studentData, parentContacts) {
    // Show loading state
    const sendButton = document.querySelector('.form-actions .btn');
    if (!sendButton) return;
    
    const originalText = sendButton.innerHTML;
    sendButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
    sendButton.disabled = true;
    
    // Simulate API call delay
    setTimeout(() => {
        // Restore button
        sendButton.innerHTML = originalText;
        sendButton.disabled = false;
        
        // Show success message with actual count
        let recipientCount = 0;
        
        // Calculate actual recipient count based on selections
        if (recipients.includes('allParents') && parentContacts.length > 0) {
            recipientCount = parentContacts.length;
        } else if (recipients.includes('allStudents') && studentData.length > 0) {
            recipientCount = studentData.length;
        } else {
            // Count students in selected classes
            recipients.forEach(recipient => {
                if (recipient.startsWith('form')) {
                    const formStudents = studentData.filter(student => 
                        (student.class || student.className) === recipient.replace('form', 'Form '));
                    recipientCount += formStudents.length;
                }
            });
        }
        
        showAlert(`SMS sent successfully to ${recipientCount} recipient(s)!`, 'success');
        
        // Add to history
        addToSMSHistory(recipients, message);
        
        // Clear form
        if (document.getElementById('smsMessage')) {
            document.getElementById('smsMessage').value = '';
        }
        if (document.getElementById('charCount')) {
            document.getElementById('charCount').textContent = '0';
        }
        if (document.getElementById('smsRecipients')) {
            document.getElementById('smsRecipients').selectedIndex = -1;
        }
    }, 2000);
}

// ------------------------------
// SMS HISTORY MANAGEMENT
// ------------------------------
function addToSMSHistory(recipients, message) {
    // In a real implementation, this would be stored in localStorage or a database
    const historyTable = document.getElementById('smsHistoryTableBody');
    
    if (historyTable) {
        // Check if we have the "no history" row and remove it
        if (historyTable.querySelector('td[colspan="4"]')) {
            historyTable.innerHTML = '';
        }
        
        // Add new row to history
        const now = new Date();
        const dateStr = now.toLocaleDateString() + ' ' + now.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
        const recipientsStr = recipients.join(', ');
        
        const newRow = document.createElement('tr');
        newRow.innerHTML = `
            <td>${dateStr}</td>
            <td>${recipientsStr}</td>
            <td>${message}</td>
            <td><span class="status-badge success">Sent</span></td>
        `;
        
        // Add to top of table
        historyTable.insertBefore(newRow, historyTable.firstChild);
    }
}

function loadSMSHistory() {
    // In a real implementation, this would load from localStorage or a database
    console.log('Loading SMS history...');
    // For now, we'll just leave the placeholder message
}

// ------------------------------
// SHOW ALERT FUNCTION
// ------------------------------
// This is a simplified version - in a real implementation, you might want to use the existing showAlert function
function showAlert(message, type) {
    // Create alert element
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'warning' ? 'exclamation-triangle' : 'exclamation-circle'}"></i>
        ${message}
        <span class="close-alert" onclick="this.parentElement.remove()" style="float: right; cursor: pointer;">&times;</span>
    `;
    
    // Add close button styling
    alert.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        z-index: 1000;
        padding: 15px;
        border-radius: 5px;
        box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        max-width: 400px;
        margin-bottom: 10px;
    `;
    
    // Add type-specific styling
    if (type === 'success') {
        alert.style.backgroundColor = '#d4edda';
        alert.style.color = '#155724';
        alert.style.borderColor = '#c3e6cb';
    } else if (type === 'warning') {
        alert.style.backgroundColor = '#fff3cd';
        alert.style.color = '#856404';
        alert.style.borderColor = '#ffeaa7';
    } else if (type === 'error') {
        alert.style.backgroundColor = '#f8d7da';
        alert.style.color = '#721c24';
        alert.style.borderColor = '#f5c6cb';
    }
    
    // Add to page
    document.body.appendChild(alert);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (alert.parentElement) {
            alert.remove();
        }
    }, 5000);
}