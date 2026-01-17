// Test function to verify admission number validation
function testAdmNumberValidation() {
    const testCases = [
        { admNo: 1001, expected: true, description: "Valid number" },
        { admNo: "1002", expected: true, description: "Valid string number" },
        { admNo: "NaN", expected: false, description: "NaN string" },
        { admNo: NaN, expected: false, description: "NaN value" },
        { admNo: null, expected: false, description: "Null value" },
        { admNo: undefined, expected: false, description: "Undefined value" },
        { admNo: "", expected: false, description: "Empty string" },
        { admNo: " ", expected: false, description: "Whitespace string" },
        { admNo: 0, expected: true, description: "Zero" },
        { admNo: -1, expected: true, description: "Negative number" },
        { admNo: "0", expected: true, description: "Zero as string" },
        { admNo: "abc", expected: false, description: "Non-numeric string" }
    ];
    
    console.log("Testing admission number validation:");
    console.log("=====================================");
    
    let passed = 0;
    let failed = 0;
    
    testCases.forEach(testCase => {
        const admNo = testCase.admNo;
        const isValid = admNo !== null && admNo !== undefined && admNo !== '' && !isNaN(Number(admNo)) && isFinite(Number(admNo));
        const result = isValid === testCase.expected ? "PASS" : "FAIL";
        
        if (result === "PASS") {
            passed++;
        } else {
            failed++;
        }
        
        console.log(`${result}: ${testCase.description} (${admNo}) => ${isValid}`);
    });
    
    console.log("=====================================");
    console.log(`Results: ${passed} passed, ${failed} failed`);
    
    return failed === 0;
}

// Run the test
testAdmNumberValidation();