import pg from "pg";
import env from "./env.js";
import logger from "../utils/logger.js";

const { Pool } = pg;

const pool = new Pool({
  host: env.DB_HOST,
  port: env.DB_PORT,
  user: env.DB_USER,
  password: env.DB_PASSWORD,
  database: env.DB_NAME,
});

pool.on("connect", () => {
  logger.info("✅ Connected to PostgreSQL");
});

pool.on("error", (err) => {
  logger.error("❌ PostgreSQL error", err);
});

export default pool;
