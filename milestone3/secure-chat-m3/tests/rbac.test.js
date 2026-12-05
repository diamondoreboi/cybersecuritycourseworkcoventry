const test = require("node:test");
const assert = require("node:assert/strict");

const { hasPermission } = require("../backend/middleware/auth");

const USER = ["read_messages", "send_message"];
const MODERATOR = ["read_messages", "send_message", "delete_any_message"];
const ADMIN = ["read_messages", "send_message", "delete_any_message", "manage_users"];

test("a normal user can send and read messages", () => {
  assert.equal(hasPermission(USER, "read_messages"), true);
  assert.equal(hasPermission(USER, "send_message"), true);
});

test("a normal user cannot delete messages or manage users", () => {
  assert.equal(hasPermission(USER, "delete_any_message"), false);
  assert.equal(hasPermission(USER, "manage_users"), false);
});

test("a moderator can delete messages but cannot manage users", () => {
  assert.equal(hasPermission(MODERATOR, "delete_any_message"), true);
  assert.equal(hasPermission(MODERATOR, "manage_users"), false);
});

test("an admin has all permissions including manage_users", () => {
  assert.equal(hasPermission(ADMIN, "manage_users"), true);
  assert.equal(hasPermission(ADMIN, "delete_any_message"), true);
});

test("missing, empty, or invalid permission lists (return false)", () => {
  assert.equal(hasPermission([], "read_messages"), false);
  assert.equal(hasPermission(undefined, "read_messages"), false);
  assert.equal(hasPermission(null, "read_messages"), false);
  assert.equal(hasPermission("manage_users", "manage_users"), false);
});