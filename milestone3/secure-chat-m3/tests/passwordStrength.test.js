const test = require("node:test");
const assert = require("node:assert/strict");

const { checkPasswordStrength } = require("../backend/utils/passwordStrength");

test("a short lowercase password is weak", () => {
  const res = checkPasswordStrength("abc");
  assert.equal(res.strength, "weak");
  assert.ok(res.score < 3);
  assert.ok(res.feedback.length > 0);
});

test("a password meeting 3-4 rules is medium", () => {
  const res = checkPasswordStrength("Abcdef12");
  assert.equal(res.strength, "medium");
  assert.equal(res.score, 4);
  assert.ok(res.feedback.includes("Add a special character"));
});

test("a password meeting all 5 rules is strong", () => {
  const res = checkPasswordStrength("Str0ng!Pass#2026");
  assert.equal(res.strength, "strong");
  assert.equal(res.score, 5);
  assert.equal(res.feedback.length, 0);
});

test("edge cases (empty string, spaces only, non-string) do not crash", () => {
  assert.equal(checkPasswordStrength("").strength, "weak");
  assert.equal(checkPasswordStrength("     ").strength, "weak");
  assert.equal(checkPasswordStrength(null).strength, "weak");
});