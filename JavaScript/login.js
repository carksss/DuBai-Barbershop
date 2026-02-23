// Predefined admin credentials (REPLACE WITH FIREBASE AUTHENTICATION)
const ADMIN_CREDENTIALS = {
    username: "admin",
    password: "admin123"  // NEVER HARDCODE CREDENTIALS IN PRODUCTION
};

// Add event listener to handle login form submission
document.getElementById("loginForm").addEventListener("submit", function(e) {
    e.preventDefault(); // Prevent page refresh

    // Get entered username and password
    const enteredUsername = document.getElementById("username").value;
    const enteredPassword = document.getElementById("password").value;

    // Check credentials
    if (enteredUsername === ADMIN_CREDENTIALS.username && enteredPassword === ADMIN_CREDENTIALS.password) {
        window.location.href = "admin.html"; // Redirect to admin page
    } else {
        document.getElementById("error-msg").style.display = "block";
        document.getElementById("username").value = ""; // Clear username field
        document.getElementById("password").value = ""; // Clear password field
    }
});