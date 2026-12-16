import "dotenv/config";
import pool from "../config/db.js";
import { initDb } from "../config/initDb.js";

try {
  await initDb();
  console.log("Database and initial admin verified.");
} catch (error) {
  console.error("Failed to seed admin:", error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
