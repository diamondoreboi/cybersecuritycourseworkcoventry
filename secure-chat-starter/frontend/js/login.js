/*
 * login.js
 * ------------------------------------------------------------
 * YOUR WORK: make the login form talk to the backend.
 *
 * Steps:
 *   1. Listen for the "submit" event of #login-form and call
 *      event.preventDefault() so the page does not reload.
 *   2. Read and trim the values of #username and #password.
 *   3. Basic checks (empty fields). Show errors in #form-message
 *      using showMessage(text, "error").
 *   4. Send the data with fetch():
 *
 *        const response = await fetch("/api/auth/login", {
 *          method: "POST",
 *          headers: { "Content-Type": "application/json" },
 *          body: JSON.stringify({ username, password })
 *        });
 *        const data = await response.json();
 *
 *   5. If response.ok is true:
 *        localStorage.setItem("username", data.username);
 *        window.location.href = "chat.html";
 *      Otherwise show data.error in #form-message.
 *
 * Look at js/chat.js to see a complete working example of fetch().
 */

const loginForm = document.getElementById("login-form");
const usernameInput = document.getElementById("username");
const passwordInput = document.getElementById("password");
const togglePassword = document.getElementById("toggle-password");
const formMessage = document.getElementById("form-message");

// Helper: show a message under the form. type is "error" or "success".
function showMessage(text, type) {
  formMessage.textContent = text;
  formMessage.className = "form-message " + type;
}

togglePassword.addEventListener("change", () => {
  passwordInput.type = togglePassword.checked ? "text" : "password";
});

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const username = usernameInput.value.trim();
  const password = passwordInput.value;

  if (username === "" || password === "") {
    showMessage("Please enter both username and password", "error");
    return;
  }

  try {
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password })
    });
    const data = await response.json();

    if (response.ok) {
      localStorage.setItem("username", data.username);
      window.location.href = "chat.html";
    } else {
      showMessage(data.error || "Invalid username or password", "error");
    }
  } catch (err) {
    showMessage("Could not connect to server", "error");
  }
});