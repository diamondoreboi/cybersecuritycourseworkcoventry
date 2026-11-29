function checkPasswordStrength(password) {
  if (typeof password !== "string" || password.trim() === "") {
    return {
      score: 0,
      strength: "weak",
      feedback: ["Password cannot be empty"]
    };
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
  if (score === 5) strength = "strong";
  else if (score >= 3) strength = "medium";

  return { score, strength, feedback };
}

module.exports = { checkPasswordStrength };