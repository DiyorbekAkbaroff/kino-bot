import pool from "../config/db.js";
import logger from "../utils/logger.js";

async function registerUser({ user_id, first_name, last_name, username }) {
  try {
    await pool.query(
      `INSERT INTO users (user_id, first_name, last_name, username) 
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (user_id) DO UPDATE SET
         first_name = EXCLUDED.first_name,
         last_name = EXCLUDED.last_name,
         username = EXCLUDED.username,
         updated_at = NOW()`,
      [user_id, first_name, last_name, username]
    );
  } catch (error) {
    logger.error('Error registering user:', error);
    throw error;
  }
}

async function addUser(user_id, username) {
  await pool.query(
    `INSERT INTO users (user_id, username) VALUES ($1, $2)
     ON CONFLICT (user_id) DO NOTHING`,
    [user_id, username]
  );
}

async function countUsers() {
  try {
    const { rows } = await pool.query("SELECT COUNT(*) FROM users");
    return parseInt(rows[0].count, 10);
  } catch (error) {
    logger.error('Error counting users:', error);
    return 0;
  }
}

async function getAllUsers() {
  try {
    const { rows } = await pool.query("SELECT user_id FROM users");
    return rows;
  } catch (error) {
    logger.error('Error getting all users:', error);
    return [];
  }
}

async function getUserById(user_id) {
  try {
    const { rows } = await pool.query("SELECT * FROM users WHERE user_id = $1", [user_id]);
    return rows[0];
  } catch (error) {
    logger.error('Error getting user by ID:', error);
    return null;
  }
}

export default { registerUser, addUser, countUsers, getAllUsers, getUserById };
