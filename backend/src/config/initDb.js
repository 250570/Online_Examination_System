import bcrypt from "bcryptjs";
import { ensureDatabase, testConnection } from "./db.js";
import {
  createUsersTable,
  hasAnyAdmin,
  createManagedUser,
} from "../models/userModel.js";
import {
  createExamSystemTables,
  logActivity,
} from "../models/examSystemModel.js";

export async function ensureInitialAdmin() {
  const adminExists = await hasAnyAdmin();
  if (adminExists) return null;

  const username = process.env.ADMIN_USERNAME?.trim().toLowerCase();
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME?.trim() || "System Administrator";

  if (!username || !email || !password) {
    console.log(
      "No admin yet - set ADMIN_USERNAME, ADMIN_EMAIL, and ADMIN_PASSWORD in .env and run npm run seed:admin",
    );
    return null;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const admin = await createManagedUser({
    name,
    username,
    email,
    passwordHash,
    role: "admin",
    status: "active",
  });

  await logActivity({
    action: "Default admin initialized",
    userName: admin.name,
    entityType: "system",
  });

  if (process.env.NODE_ENV !== "production") {
    console.log(
      `Initial admin created -> username: "${username}", email: "${email}"`,
    );
  }
  return admin;
}

export async function initDb() {
  await ensureDatabase();
  await testConnection();
  await createUsersTable();
  await createExamSystemTables();
  await ensureInitialAdmin();
}
