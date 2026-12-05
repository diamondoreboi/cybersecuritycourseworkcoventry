const db = require("../db/db");

async function findUserByUsername(username) {
  const result = await db.query(
    `SELECT u.id, u.username, u.password_hash AS "passwordHash", r.name AS role
     FROM users u
     JOIN roles r ON u.role_id = r.id
     WHERE u.username = $1`,
    [username]
  );
  return result.rows[0] || null;
}

async function createUser(username, passwordHash) {
  const result = await db.query(
    `WITH inserted AS (
       INSERT INTO users (username, password_hash, role_id)
       VALUES ($1, $2, (SELECT id FROM roles WHERE name = 'user'))
       RETURNING id, username, role_id
     )
     SELECT i.id, i.username, r.name AS role
     FROM inserted i
     JOIN roles r ON i.role_id = r.id`,
    [username, passwordHash]
  );
  return result.rows[0];
}

async function getUserPermissions(userId) {
  const result = await db.query(
    `SELECT p.name
     FROM users u
     JOIN roles r ON u.role_id = r.id
     JOIN role_permissions rp ON r.id = rp.role_id
     JOIN permissions p ON rp.permission_id = p.id
     WHERE u.id = $1`,
    [userId]
  );
  return result.rows.map((row) => row.name);
}

async function listUsers() {
  const result = await db.query(
    `SELECT u.id, u.username, r.name AS role, u.created_at AS "createdAt"
     FROM users u
     JOIN roles r ON u.role_id = r.id
     ORDER BY u.username ASC`
  );
  return result.rows;
}

async function updateUserRole(userId, roleName) {
  const result = await db.query(
    `WITH updated AS (
       UPDATE users
       SET role_id = (SELECT id FROM roles WHERE name = $2)
       WHERE id = $1
         AND EXISTS (SELECT 1 FROM roles WHERE name = $2)
       RETURNING id, username, role_id
     )
     SELECT u.id, u.username, r.name AS role
     FROM updated u
     JOIN roles r ON u.role_id = r.id`,
    [userId, roleName]
  );
  return result.rows[0] || null;
}

module.exports = {
  findUserByUsername,
  createUser,
  getUserPermissions,
  listUsers,
  updateUserRole
};