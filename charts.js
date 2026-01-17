/**
 * Chart.js functionality for Kenya Education Analytics System
 * Consolidated chart functions in one file for better maintenance
 */

// Ensure Chart.js is available
if (typeof Chart === 'undefined') {
    console.error('Chart.js library not loaded. Please check CDN connection.');
}

// Global chart instances to prevent memory leaks
window.chartInstances = {};

/**
 * Destroy existing chart instance if it exists
 * @param {string} chartId - The ID of the chart instance to destroy
 */
function destroyChart(chartId) {
    if (window.chartInstances[chartId]) {
        try {
            window.chartInstances[chartId].destroy();
            delete window.chartInstances[chartId];
            console.log(`Destroyed chart instance: ${chartId}`);
        } catch (e) {
            console.error(`Error destroying chart ${chartId}:`, e);
        }
    }
}

/**
 * Initialize dashboard charts
 */
function initializeDashboardCharts() {
    if (typeof Chart === 'undefined') {
        console.error('Chart.js library not loaded');
        return;
    }
    
    // Performance Chart (Vertical)
    const performanceCtx = document.getElementById('performanceChart');
    if (performanceCtx) {
        destroyChart('performanceChart');
        try {
            window.chartInstances['performanceChart'] = new Chart(performanceCtx, {
                type: 'bar',
                data: {
                    labels: ['Form 1', 'Form 2', 'Form 3', 'Form 4'],
                    datasets: [{
                        label: 'Average Score',
                        data: [72, 68, 75, 80],
                        backgroundColor: 'rgba(16, 185, 129, 0.7)',
                        borderColor: 'rgba(16, 185, 129, 1)',
                        borderWidth: 1
                    }]
                },
                options: {
                    indexAxis: 'y', // This makes the bar chart horizontal
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            display: false
                        },
                        tooltip: {
                            callbacks: {
                                label: function(context) {
                                    return `${context.dataset.label}: ${context.raw}`;
                                }
                            }
                        }
                    },
                    scales: {
                        x: {
                            beginAtZero: true,
                            max: 100,
                            title: {
                                display: true,
                                text: 'Average Score'
                            }
                        },
                        y: {
                            title: {
                                display: true,
                                text: 'Classes'
                            }
                        }
                    }
                }
            });
        } catch (e) {
            console.error('Error creating performance chart:', e);
        }
    }
    
    // Subject Performance Chart (Vertical)
    const subjectCtx = document.getElementById('subjectPerformanceChart');
    if (subjectCtx) {
        destroyChart('subjectPerformanceChart');
        try {
            window.chartInstances['subjectPerformanceChart'] = new Chart(subjectCtx, {
                type: 'bar',
                data: {
                    labels: ['Math', 'English', 'Kiswahili', 'Physics', 'Chemistry', 'Biology'],
                    datasets: [{
                        label: 'Average Score',
                        data: [78, 75, 72, 68, 70, 74],
                        backgroundColor: 'rgba(54, 162, 235, 0.7)',
                        borderColor: 'rgba(54, 162, 235, 1)',
                        borderWidth: 1
                    }]
                },
                options: {
                    indexAxis: 'y', // This makes the bar chart horizontal
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            display: false
                        },
                        tooltip: {
                            callbacks: {
                                label: function(context) {
                                    return `${context.dataset.label}: ${context.raw}`;
                                }
                            }
                        }
                    },
                    scales: {
                        x: {
                            beginAtZero: true,
                            max: 100,
                            title: {
                                display: true,
                                text: 'Average Score'
                            }
                        },
                        y: {
                            title: {
                                display: true,
                                text: 'Subjects'
                            }
                        }
                    }
                }
            });
        } catch (e) {
            console.error('Error creating subject performance chart:', e);
        }
    }
    
    // Grade Distribution Chart
    const gradeCtx = document.getElementById('gradeDistributionChart');
    if (gradeCtx) {
        destroyChart('gradeDistributionChart');
        try {
            window.chartInstances['gradeDistributionChart'] = new Chart(gradeCtx, {
                type: 'doughnut',
                data: {
                    labels: ['A', 'A-', 'B+', 'B', 'B-', 'C+', 'C'],
                    datasets: [{
                        data: [5, 8, 10, 12, 7, 6, 4],
                        backgroundColor: [
                            'rgba(16, 185, 129, 0.7)',
                            'rgba(54, 162, 235, 0.7)',
                            'rgba(255, 206, 86, 0.7)',
                            'rgba(255, 159, 64, 0.7)',
                            'rgba(255, 99, 132, 0.7)',
                            'rgba(153, 102, 255, 0.7)',
                            'rgba(75, 192, 192, 0.7)'
                        ],
                        borderColor: [
                            'rgba(16, 185, 129, 1)',
                            'rgba(54, 162, 235, 1)',
                            'rgba(255, 206, 86, 1)',
                            'rgba(255, 159, 64, 1)',
                            'rgba(255, 99, 132, 1)',
                            'rgba(153, 102, 255, 1)',
                            'rgba(75, 192, 192, 1)'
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
            console.error('Error creating grade distribution chart:', e);
        }
    }
    
    // Gender Performance Chart (Vertical)
    const genderCtx = document.getElementById('genderPerformanceDashboardChart');
    if (genderCtx) {
        destroyChart('genderPerformanceDashboardChart');
        try {
            window.chartInstances['genderPerformanceDashboardChart'] = new Chart(genderCtx, {
                type: 'bar',
                data: {
                    labels: ['Boys', 'Girls'],
                    datasets: [{
                        label: 'Average Score',
                        data: [72, 78],
                        backgroundColor: [
                            'rgba(54, 162, 235, 0.7)',
                            'rgba(255, 99, 132, 0.7)'
                        ],
                        borderColor: [
                            'rgba(54, 162, 235, 1)',
                            'rgba(255, 99, 132, 1)'
                        ],
                        borderWidth: 1
                    }]
                },
                options: {
                    indexAxis: 'y', // This makes the bar chart horizontal
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            display: false
                        },
                        tooltip: {
                            callbacks: {
                                label: function(context) {
                                    return `${context.dataset.label}: ${context.raw}`;
                                }
                            }
                        }
                    },
                    scales: {
                        x: {
                            beginAtZero: true,
                            max: 100,
                            title: {
                                display: true,
                                text: 'Average Score'
                            }
                        },
                        y: {
                            title: {
                                display: true,
                                text: 'Gender'
                            }
                        }
                    }
                }
            });
        } catch (e) {
            console.error('Error creating gender performance chart:', e);
        }
    }
    
    // Exam Trend Chart (Vertical)
    const trendCtx = document.getElementById('examTrendChart');
    if (trendCtx) {
        destroyChart('examTrendChart');
        try {
            window.chartInstances['examTrendChart'] = new Chart(trendCtx, {
                type: 'bar',
                data: {
                    labels: ['Exam 1', 'Exam 2', 'Exam 3', 'Exam 4'],
                    datasets: [{
                        label: 'Class Average',
                        data: [65, 70, 75, 78],
                        backgroundColor: 'rgba(16, 185, 129, 0.7)',
                        borderColor: 'rgba(16, 185, 129, 1)',
                        borderWidth: 1
                    }]
                },
                options: {
                    indexAxis: 'y', // This makes the bar chart horizontal
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            display: false
                        },
                        tooltip: {
                            callbacks: {
                                label: function(context) {
                                    return `${context.dataset.label}: ${context.raw}`;
                                }
                            }
                        }
                    },
                    scales: {
                        x: {
                            beginAtZero: true,
                            max: 100,
                            title: {
                                display: true,
                                text: 'Class Average'
                            }
                        },
                        y: {
                            title: {
                                display: true,
                                text: 'Exams'
                            }
                        }
                    }
                }
            });
        } catch (e) {
            console.error('Error creating exam trend chart:', e);
        }
    }
}

/**
 * Initialize My Class charts
 */
function initializeMyClassCharts() {
    if (typeof Chart === 'undefined') {
        console.error('Chart.js library not loaded');
        return;
    }
    
    // Grade distribution chart
    const gradeCtx = document.getElementById('myClassGradeDistributionChart');
    if (gradeCtx) {
        destroyChart('myClassGradeDistributionChart');
        try {
            window.chartInstances['myClassGradeDistributionChart'] = new Chart(gradeCtx, {
                type: 'bar',
                data: {
                    labels: ['A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D+', 'D', 'D-', 'E'],
                    datasets: [{
                        label: 'Number of Students',
                        data: [3, 5, 4, 6, 3, 2, 1, 0, 1, 0, 0, 0],
                        backgroundColor: 'rgba(16, 185, 129, 0.7)',
                        borderColor: 'rgba(16, 185, 129, 1)',
                        borderWidth: 1
                    }]
                },
                options: {
                    indexAxis: 'y', // This makes the bar chart horizontal
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            display: false
                        },
                        tooltip: {
                            callbacks: {
                                label: function(context) {
                                    return `Students: ${context.raw}`;
                                }
                            }
                        }
                    },
                    scales: {
                        x: {
                            beginAtZero: true,
                            ticks: {
                                stepSize: 1,
                                precision: 0
                            },
                            title: {
                                display: true,
                                text: 'Number of Students'
                            }
                        },
                        y: {
                            title: {
                                display: true,
                                text: 'Grades'
                            }
                        }
                    }
                }
            });
        } catch (e) {
            console.error('Error creating grade distribution chart:', e);
        }
    }
    
    // Gender performance chart
    const genderCtx = document.getElementById('myClassGenderPerformanceChart');
    if (genderCtx) {
        destroyChart('myClassGenderPerformanceChart');
        try {
            window.chartInstances['myClassGenderPerformanceChart'] = new Chart(genderCtx, {
                type: 'doughnut',
                data: {
                    labels: ['Boys', 'Girls'],
                    datasets: [{
                        data: [12, 13],
                        backgroundColor: [
                            'rgba(54, 162, 235, 0.7)',
                            'rgba(255, 99, 132, 0.7)'
                        ],
                        borderColor: [
                            'rgba(54, 162, 235, 1)',
                            'rgba(255, 99, 132, 1)'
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
}

/**
 * Initialize Results Analysis charts
 */
function initializeResultsAnalysisCharts(results) {
    if (typeof Chart === 'undefined') {
        console.error('Chart.js library not loaded');
        return;
    }
    
    // Gender Performance Chart for Results
function initializeGenderPerformanceChart(results) {
    const genderCtx = document.getElementById('genderPerformanceChart');
    if (genderCtx) {
        destroyChart('genderPerformanceChart');
        
        // Calculate gender distribution from results
        const genderData = results.reduce((acc, result) => {
            const gender = result.gender || 'Unknown';
            acc[gender] = (acc[gender] || 0) + 1;
            return acc;
        }, {});
        
        const labels = Object.keys(genderData);
        const data = Object.values(genderData);
        
        try {
            window.chartInstances['genderPerformanceChart'] = new Chart(genderCtx, {
                type: 'doughnut',
                data: {
                    labels: labels,
                    datasets: [{
                        data: data,
                        backgroundColor: [
                            'rgba(54, 162, 235, 0.7)',
                            'rgba(255, 99, 132, 0.7)',
                            'rgba(255, 206, 86, 0.7)'
                        ],
                        borderColor: [
                            'rgba(54, 162, 235, 1)',
                            'rgba(255, 99, 132, 1)',
                            'rgba(255, 206, 86, 1)'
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
                        },
                        tooltip: {
                            callbacks: {
                                label: function(context) {
                                    const label = context.label || '';
                                    const value = context.raw || 0;
                                    const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                    const percentage = Math.round((value / total) * 100);
                                    return `${label}: ${value} (${percentage}%)`;
                                }
                            }
                        }
                    }
                }
            });
        } catch (e) {
            console.error('Error creating results gender performance chart:', e);
        }
    }
}

// Grade Distribution Chart for Results
function initializeGradeDistributionChart(results) {
    const gradeCtx = document.getElementById('resultsGradeDistributionChart');
    if (gradeCtx) {
        destroyChart('resultsGradeDistributionChart');
        
        // Calculate grade distribution from results
        const gradeData = results.reduce((acc, result) => {
            const grade = result.grade || 'N/A';
            acc[grade] = (acc[grade] || 0) + 1;
            return acc;
        }, {});
        
        // Sort grades in proper order
        const gradeOrder = ['A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D+', 'D', 'D-', 'E'];
        const sortedGrades = Object.keys(gradeData).sort((a, b) => {
            const indexA = gradeOrder.indexOf(a);
            const indexB = gradeOrder.indexOf(b);
            // Handle unknown grades
            if (indexA === -1 && indexB === -1) return 0;
            if (indexA === -1) return 1;
            if (indexB === -1) return -1;
            return indexA - indexB;
        });
        
        const labels = sortedGrades;
        const data = sortedGrades.map(grade => gradeData[grade]);
        
        try {
            window.chartInstances['resultsGradeDistributionChart'] = new Chart(gradeCtx, {
                type: 'bar',
                data: {
                    labels: labels,
                    datasets: [{
                        label: 'Number of Students',
                        data: data,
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
                        },
                        tooltip: {
                            callbacks: {
                                label: function(context) {
                                    return `Students: ${context.raw}`;
                                }
                            }
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            ticks: {
                                stepSize: 1,
                                precision: 0
                            },
                            title: {
                                display: true,
                                text: 'Number of Students'
                            }
                        },
                        x: {
                            title: {
                                display: true,
                                text: 'Grades'
                            }
                        }
                    }
                }
            });
        } catch (e) {
            console.error('Error creating results grade distribution chart:', e);
        }
    }
}

// Subject Average Scores Chart for Results
function initializeSubjectAverageScoresChart(results) {
    const subjectCtx = document.getElementById('subjectAverageScoresChart');
    if (subjectCtx) {
        destroyChart('subjectAverageScoresChart');
        
        // Aggregate subject data
        const subjectMap = {};
        results.forEach(result => {
            result.subjects.forEach(subject => {
                if (!subjectMap[subject.subject]) {
                    subjectMap[subject.subject] = [];
                }
                subjectMap[subject.subject].push(Number(subject.marks || 0));
            });
        });
        
        // Calculate averages
        const subjects = Object.keys(subjectMap);
        const averages = subjects.map(subject => {
            const marks = subjectMap[subject];
            const sum = marks.reduce((a, b) => a + b, 0);
            return marks.length ? (sum / marks.length) : 0;
        });
        
        try {
            window.chartInstances['subjectAverageScoresChart'] = new Chart(subjectCtx, {
                type: 'bar',
                data: {
                    labels: subjects,
                    datasets: [{
                        label: 'Average Score',
                        data: averages,
                        backgroundColor: 'rgba(54, 162, 235, 0.7)',
                        borderColor: 'rgba(54, 162, 235, 1)',
                        borderWidth: 1
                    }]
                },
                options: {
                    indexAxis: 'y', // This makes the bar chart horizontal
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            display: false
                        },
                        tooltip: {
                            callbacks: {
                                label: function(context) {
                                    return `Average: ${context.raw.toFixed(1)}`;
                                }
                            }
                        }
                    },
                    scales: {
                        x: {
                            beginAtZero: true,
                            max: 100,
                            title: {
                                display: true,
                                text: 'Average Score'
                            }
                        },
                        y: {
                            title: {
                                display: true,
                                text: 'Subjects'
                            }
                        }
                    }
                }
            });
        } catch (e) {
            console.error('Error creating subject average scores chart:', e);
        }
    }
}
}

/**
 * Create student report chart
 */
function createStudentReportChart(rows, container) {
    if (typeof Chart === 'undefined') {
        console.error('Chart.js library not loaded');
        return;
    }
    
    const chartsArea = document.createElement('div');
    chartsArea.className = 'chart-section';
    chartsArea.style.marginTop = '8px';
    container.appendChild(chartsArea);
    
    const canvas = document.createElement('canvas');
    canvas.width = 600;
    canvas.height = 150;
    chartsArea.appendChild(canvas);
    
    const labels = rows.map(r => r.subject);
    const data = rows.map(r => Number(r.marks || 0));
    
    // Generate colors based on performance
    const backgroundColors = data.map(marks => {
        if (marks >= 80) return 'rgba(76, 175, 80, 0.7)'; // Green for A grades
        if (marks >= 65) return 'rgba(255, 193, 7, 0.7)';  // Yellow for B grades
        if (marks >= 50) return 'rgba(255, 152, 0, 0.7)';  // Orange for C grades
        return 'rgba(244, 67, 54, 0.7)';                   // Red for D/E grades
    });
    
    const borderColors = data.map(marks => {
        if (marks >= 80) return 'rgba(76, 175, 80, 1)';
        if (marks >= 65) return 'rgba(255, 193, 7, 1)';
        if (marks >= 50) return 'rgba(255, 152, 0, 1)';
        return 'rgba(244, 67, 54, 1)';
    });
    
    destroyChart('studentReportChart');
    try {
        window.chartInstances['studentReportChart'] = new Chart(canvas, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Marks',
                    data: data,
                    backgroundColor: backgroundColors,
                    borderColor: borderColors,
                    borderWidth: 1
                }]
            },
            options: {
                indexAxis: 'y', // This makes the bar chart horizontal
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const marks = context.raw;
                                const grade = getGrade(marks); // Assuming getGrade function exists
                                return `${context.dataset.label}: ${marks} (${grade})`;
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        beginAtZero: true,
                        max: 100,
                        title: {
                            display: true,
                            text: 'Marks'
                        }
                    },
                    y: {
                        title: {
                            display: true,
                            text: 'Subjects'
                        }
                    }
                }
            }
        });
    } catch (e) {
        console.error('Error creating student report chart:', e);
    }
}

/**
 * Make charts static for download
 */
function makeChartsStatic() {
    // Convert all canvas elements to static images for easier downloading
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

// Expose functions globally
window.initializeDashboardCharts = initializeDashboardCharts;
window.initializeMyClassCharts = initializeMyClassCharts;
window.initializeResultsAnalysisCharts = initializeResultsAnalysisCharts;
window.createStudentReportChart = createStudentReportChart;
window.makeChartsStatic = makeChartsStatic;
window.destroyChart = destroyChart;

// Auto-initialize dashboard charts when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Small delay to ensure Chart.js is loaded
    setTimeout(() => {
        if (document.getElementById('dashboardPage') && 
            document.getElementById('dashboardPage').classList.contains('active')) {
            initializeDashboardCharts();
        }
    }, 500);
});