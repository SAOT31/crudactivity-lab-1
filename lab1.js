// 1. DATA COLLECTION
// I use prompt to stop execution and request data one by one.
// The entered values always arrive as text (String)
const fullName = prompt("1. Enter your Full Name:");
const ageInput = prompt("2. Enter your Age:");
const roleInput = prompt("3. Enter your Role (Coder, Tutor, Visitor):");
const rulesInput = prompt("4. Do you accept the lab rules? (yes/no):");
const hoursInput = prompt("5. Hours available for today (1-12):");

// 2. DATA MODELING
// I group all information into a 'user' object to maintain order.
// In this step I also clean the data (removing spaces) and convert the types.
const user = {
    // If the name is empty, I save an empty string.
    // .trim() removes whitespace from the start and end.
    name: fullName ? fullName.trim() : "", 
    
    // I convert the age input to Number type.
    // If the user entered text, the result will be NaN (Not a Number),
    // which will serve to detect validation errors.
    age: Number(ageInput), 
    
    // I normalize the role to lowercase to facilitate later comparison.
    role: roleInput ? roleInput.toLowerCase().trim() : "unknown", 
    
    // Boolean conversion: it is only true if the answer is exactly "yes".
    acceptedRules: rulesInput && rulesInput.toLowerCase().trim() === "yes",
    
    hours: Number(hoursInput)
};

// 3. PROGRESS LOGS
const systemSteps = ["Validating data...", "Calculating risk score...", "Generating decision..."];

console.log("--- SYSTEM LOG ---");
for (let i = 0; i < systemSteps.length; i++) {
    console.log(`Step ${i + 1}: ${systemSteps[i]}`);
}

// 4. FUNCTIONS (SYSTEM LOGIC)

// Initial validation function.
// Checks if there are empty fields or if the numeric conversion failed (NaN).
function getValidationError(u) {
    if (u.name === "") return "Name is required.";
    
    // isNaN checks if the value is not a valid number.
    if (isNaN(u.age)) return "Age must be a valid number.";
    if (isNaN(u.hours)) return "Hours must be a valid number.";
    
    // Validates that hours are within the allowed logical range (1-12).
    if (u.hours < 1 || u.hours > 12) return "Hours must be between 1 and 12.";
    
    return null; // Returns null if there are no errors.
}

// Checks if the user is of legal age (18+).
function isAdult(u) { return u.age >= 18; }

// Checks if the entered role exists within the list of allowed roles.
function isValidRole(u) { 
    const allowedRoles = ["coder", "tutor", "visitor"];
    // .includes() returns true if the role is in the array.
    return allowedRoles.includes(u.role);
}

// Algorithm to calculate risk level.
// Starts at 0 and adds or subtracts points according to the user profile.
function calculateRiskScore(u) {
    let score = 0;
    
    // Conditions that increase risk.
    if (u.hours < 2) score++; // Little time available.
    if (u.role === "visitor") score++; // External role.
    if (u.age >= 18 && u.age <= 20) score++; // Young age range.
    
    // Conditions that reduce risk.
    // Only applies to coders with sufficient time available.
    if (u.role === "coder" && u.hours >= 4) score--;
    
    // Ensures the final score is not negative.
    if (score < 0) score = 0;
    
    return score;
}

// Main decision-making function.
// Evaluates errors, mandatory rules, and risk score in hierarchical order.
function makeDecision(u, score, validationError) {
    // 1. If there are validation errors (invalid data), reject immediately.
    if (validationError) return "DENY";

    // 2. Strict Rules (Hard Rules).
    // If age, rules, or role fail, access is denied.
    if (!isAdult(u)) return "DENY";
    if (!u.acceptedRules) return "DENY";
    if (!isValidRole(u)) return "DENY";

    // 3. Risk Rule (Soft Rule).
    // If rules are met but score is high (2 or more), passes to review.
    if (score >= 2) return "REVIEW";

    // 4. If all filters pass, access is granted.
    return "ALLOW";
}

// 5. EXECUTION
// Sequential call to the functions to process the user.
const inputError = getValidationError(user);
const riskScore = calculateRiskScore(user);
const decision = makeDecision(user, riskScore, inputError);

// 6. FINAL RESULT
// Prints the final object and the decision in the console for verification.
console.log("--- USER DATA ---");
console.log("User Object:", user);
console.log("Final Decision:", decision);

// VISUAL PART (ALERTS)
// setTimeout delays the appearance of the alert to avoid visual conflicts
// with the closing of the browser prompts.
setTimeout(() => {
    
    // Variables to configure the title, icon, and message of the alert.
    let titleMsg = "";
    let iconType = "";
    let bodyMsg = "";

    // Configuration for DENIED case.
    if (decision === "DENY") {
        titleMsg = "ACCESS DENIED";
        iconType = "error"; 
        
        // Identifies the specific reason for rejection to show in the alert.
        let reason = "Unknown";
        if (inputError) reason = inputError;
        else if (!isAdult(user)) reason = "User is under 18.";
        else if (!user.acceptedRules) reason = "Rules not accepted.";
        else if (!isValidRole(user)) reason = "Invalid role.";
        
        bodyMsg = `Role: ${user.role} | Reason: ${reason}`;

    // Configuration for REVIEW case.
    } else if (decision === "REVIEW") {
        titleMsg = "ACCESS UNDER REVIEW";
        iconType = "warning";
        bodyMsg = `Role: ${user.role}. Risk Score: ${riskScore}. Please wait.`;

    // Configuration for APPROVED case.
    } else {
        titleMsg = `Welcome, ${user.name}!`;
        iconType = "success";
        
        // Adds an extra personalized message based on role.
        let welcomeExtra = "Enjoy your visit!";
        if (user.role === "coder") welcomeExtra = "Happy hacking!";
        if (user.role === "tutor") welcomeExtra = "Thanks for teaching!";
        
        bodyMsg = `Access Granted. ${welcomeExtra}`;
    }

    // Displays the visual alert using the SweetAlert2 library.
    Swal.fire({
        icon: iconType,
        title: titleMsg,
        text: bodyMsg
    });

}, 200);