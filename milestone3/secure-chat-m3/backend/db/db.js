const { Pool } = require("pg");

const pool = new Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD
});

function query(text, params) {
  return pool.query(text, params);
}

async function testConnection() {
  try {
    const result = await pool.query("SELECT NOW() AS now");
    console.log("Connected to PostgreSQL at", result.rows[0].now);
  } catch (err) {
    console.error("Database connection failed:", err.message);
    console.error("Check: PostgreSQL is running, the database exists, and your .env values are correct.");
  }
}

module.exports = { query, testConnection, pool };
