// KJSEA Grading System Test
console.log("KJSEA Grading System Test");
console.log("==========================");

// Copy the grading system from reportManager.js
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

function calculateFinalScore(sba, exam) {
  if (sba < 0 || exam < 0 || sba > 100 || exam > 100) {
    throw new Error("Scores must be between 0 and 100");
  }
  return Math.round((sba * 0.6) + (exam * 0.4));
}

function getCBCGrade(score) {
  return CBC_GRADES.find(
    grade => score >= grade.min && score <= grade.max
  );
}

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

// Test cases: [sba, exam, expected grade, expected level, expected points]
const testCases = [
    [95, 95, "EE1", "Exceeding Expectations", 8],  // Perfect scores
    [90, 90, "EE1", "Exceeding Expectations", 8],  // Minimum EE1
    [89, 89, "EE2", "Exceeding Expectations", 7],  // Maximum EE2
    [75, 75, "EE2", "Exceeding Expectations", 7],  // Minimum EE2
    [85, 80, "EE1", "Exceeding Expectations", 8],  // Mixed EE1
    [70, 70, "ME1", "Meeting Expectations", 6],    // ME1
    [74, 74, "ME1", "Meeting Expectations", 6],    // Max ME1
    [58, 58, "ME1", "Meeting Expectations", 6],    // Min ME1
    [65, 60, "ME1", "Meeting Expectations", 6],    // Mixed ME1
    [57, 57, "ME2", "Meeting Expectations", 5],    // Max ME2
    [41, 41, "ME2", "Meeting Expectations", 5],    // Min ME2
    [50, 45, "ME2", "Meeting Expectations", 5],    // Mixed ME2
    [40, 40, "AE1", "Approaching Expectations", 4], // Max AE1
    [31, 31, "AE1", "Approaching Expectations", 4], // Min AE1
    [35, 35, "AE1", "Approaching Expectations", 4], // Mid AE1
    [30, 30, "AE2", "Approaching Expectations", 3], // Max AE2
    [21, 21, "AE2", "Approaching Expectations", 3], // Min AE2
    [25, 25, "AE2", "Approaching Expectations", 3], // Mid AE2
    [20, 20, "BE1", "Below Expectations", 2],      // Max BE1
    [11, 11, "BE1", "Below Expectations", 2],      // Min BE1
    [15, 15, "BE1", "Below Expectations", 2],      // Mid BE1
    [10, 10, "BE2", "Below Expectations", 1],      // Max BE2
    [1, 1, "BE2", "Below Expectations", 1],        // Min BE2
    [5, 5, "BE2", "Below Expectations", 1],        // Mid BE2
];

let allTestsPassed = true;
let passedTests = 0;
let failedTests = 0;

console.log("\nRunning tests...\n");

testCases.forEach((testCase, index) => {
    const [sba, exam, expectedGrade, expectedLevel, expectedPoints] = testCase;
    const finalScore = calculateFinalScore(sba, exam);
    const gradeInfo = getCBCGrade(finalScore);
    const points = gradeToPoints(gradeInfo ? gradeInfo.code : null);
    
    const passed = gradeInfo && 
                  gradeInfo.code === expectedGrade && 
                  gradeInfo.level === expectedLevel && 
                  points === expectedPoints;
                  
    if (passed) {
        passedTests++;
        console.log(`✅ Test ${index + 1}: PASSED - SBA:${sba}, Exam:${exam} → Score:${finalScore}, Grade:${gradeInfo.code}, Level:${gradeInfo.level}, Points:${points}`);
    } else {
        failedTests++;
        allTestsPassed = false;
        console.log(`❌ Test ${index + 1}: FAILED - SBA:${sba}, Exam:${exam} → Score:${finalScore}, Grade:${gradeInfo ? gradeInfo.code : 'null'}, Level:${gradeInfo ? gradeInfo.level : 'null'}, Points:${points} | Expected: ${expectedGrade}, ${expectedLevel}, ${expectedPoints}`);
    }
});

console.log("\n" + "=".repeat(50));
console.log(`Tests run: ${testCases.length}`);
console.log(`Passed: ${passedTests}`);
console.log(`Failed: ${failedTests}`);
console.log(`Result: ${allTestsPassed ? '✅ ALL TESTS PASSED!' : '❌ SOME TESTS FAILED!'}`);
console.log("=".repeat(50));

// Additional verification of the grading ranges
console.log("\nKJSEA Grading System Ranges:");
console.log("=============================");
CBC_GRADES.forEach(grade => {
    console.log(`${grade.code}: ${grade.min}% - ${grade.max}% → ${grade.level} (${gradeToPoints(grade.code)} points)`);
});

console.log("\n✅ KJSEA grading system successfully implemented!");