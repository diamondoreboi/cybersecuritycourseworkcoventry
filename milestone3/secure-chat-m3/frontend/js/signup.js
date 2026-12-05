const signupForm = document.getElementById("signup-form");
const usernameInput = document.getElementById("username");
const passwordInput = document.getElementById("password");
const confirmInput = document.getElementById("confirm-password");
const togglePassword = document.getElementById("toggle-password");
const strengthMeter = document.getElementById("strength-meter");
const strengthFill = document.getElementById("strength-bar-fill");
const strengthText = document.getElementById("strength-text");
const strengthFeedback = document.getElementById("strength-feedback");
const formMessage = document.getElementById("form-message");

function showMessage(text, type) {
  formMessage.textContent = text;
  formMessage.className = "form-message " + type;
}

togglePassword.addEventListener("change", () => {
  const inputType = togglePassword.checked ? "text" : "password";
  passwordInput.type = inputType;
  confirmInput.type = inputType;
});

passwordInput.addEventListener("input", () => {
  const password = passwordInput.value;

  if (password.trim() === "") {
    strengthFill.style.width = "0%";
    strengthMeter.className = "strength-meter";
    strengthText.textContent = "Strength: -";
    strengthFeedback.replaceChildren();
    return;
  }

  let hasLower = false;
  let hasUpper = false;
  let hasNumber = false;
  let hasSpecial = false;

  for (let i = 0; i < password.length; i++) {
    const ch = password[i];
    if (ch >= "a" && ch <= "z") hasLower = true;
    else if (ch >= "A" && ch <= "Z") hasUpper = true;
    else if (ch >= "0" && ch <= "9") hasNumber = true;
    else hasSpecial = true;
  }

  let score = 0;
  const feedback = [];

  if (password.length >= 8) score++;
  else feedback.push("At least 8 characters");

  if (hasLower) score++;
  else feedback.push("Add a lowercase letter");

  if (hasUpper) score++;
  else feedback.push("Add an uppercase letter");

  if (hasNumber) score++;
  else feedback.push("Add a number");

  if (hasSpecial) score++;
  else feedback.push("Add a special character");

  let strength = "weak";
  let label = "Weak";
  if (score === 5) {
    strength = "strong";
    label = "Strong";
  } else if (score >= 3) {
    strength = "medium";
    label = "Medium";
  }

  strengthFill.style.width = (score / 5) * 100 + "%";
  strengthMeter.className = "strength-meter " + strength;
  strengthText.textContent = "Strength: " + label;

  strengthFeedback.replaceChildren();
  feedback.forEach((rule) => {
    const li = document.createElement("li");
    li.textContent = rule;
    strengthFeedback.appendChild(li);
  });
});

signupForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const username = usernameInput.value.trim();
  const password = passwordInput.value;
  const confirmPassword = confirmInput.value;

  if (username === "" || password === "") {
    showMessage("Please fill in all fields", "error");
    return;
  }

  if (password !== confirmPassword) {
    showMessage("Passwords do not match", "error");
    return;
  }

  try {
    const response = await fetch("/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password })
    });
    const data = await response.json();

    if (!response.ok) {
      showMessage(data.error || "Signup failed", "error");
      return;
    }

    showMessage("Account created! Redirecting to login...", "success");
    setTimeout(() => {
      window.location.href = "index.html";
    }, 1000);
  } catch (err) {
    showMessage("Could not connect to server", "error");
  }
});