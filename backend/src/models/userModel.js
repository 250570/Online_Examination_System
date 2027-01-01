import pool from "../config/db.js";

export async function createUsersTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      username VARCHAR(100) UNIQUE,
      email VARCHAR(255) UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role VARCHAR(20) NOT NULL DEFAULT 'student'
        CHECK (role IN ('admin', 'teacher', 'student')),
      status VARCHAR(20) NOT NULL DEFAULT 'active'
        CHECK (status IN ('active', 'inactive')),
      reset_token_hash TEXT,
      reset_token_expires TIMESTAMP,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);

  await pool.query(`
    ALTER TABLE users
      ADD COLUMN IF NOT EXISTS username VARCHAR(100) UNIQUE,
      ADD COLUMN IF NOT EXISTS status VARCHAR(20) NOT NULL DEFAULT 'active',
      ADD COLUMN IF NOT EXISTS avatar_path TEXT,
      ADD COLUMN IF NOT EXISTS active_session_id TEXT,
      ADD COLUMN IF NOT EXISTS reset_token_hash TEXT,
      ADD COLUMN IF NOT EXISTS reset_token_expires TIMESTAMP
  `);

  await pool.query(`
    UPDATE users u
    SET username = CASE
      WHEN EXISTS (
        SELECT 1 FROM users other
        WHERE LOWER(other.username) = LOWER(SPLIT_PART(u.email, '@', 1))
          AND other.id <> u.id
      )
      OR (
        SELECT COUNT(*) FROM users dup
        WHERE dup.username IS NULL
          AND LOWER(SPLIT_PART(dup.email, '@', 1)) = LOWER(SPLIT_PART(u.email, '@', 1))
          AND dup.id < u.id
      ) > 0
      THEN LOWER(SPLIT_PART(u.email, '@', 1)) || u.id::text
      ELSE LOWER(SPLIT_PART(u.email, '@', 1))
    END
    WHERE u.username IS NULL
  `);
}

const PUBLIC_COLUMNS = "id, name, username, email, role, status, avatar_path, created_at";

export async function findByEmail(email) {
  const result = await pool.query("SELECT * FROM users WHERE LOWER(email) = LOWER($1)", [
    email,
  ]);
  return result.rows[0];
}

export async function findByUsername(username) {
  const result = await pool.query("SELECT * FROM users WHERE LOWER(username) = LOWER($1)", [
    username,
  ]);
  return result.rows[0];
}

export async function findByIdentifier(identifier) {
  const result = await pool.query(
    `SELECT * FROM users
     WHERE LOWER(email) = LOWER($1) OR LOWER(username) = LOWER($1)
     LIMIT 1`,
    [identifier],
  );
  return result.rows[0];
}

export async function findById(id) {
  const result = await pool.query(
    `SELECT ${PUBLIC_COLUMNS} FROM users WHERE id = $1`,
    [id],
  );
  return result.rows[0];
}

export async function hasAnyAdmin() {
  const result = await pool.query(
    "SELECT EXISTS(SELECT 1 FROM users WHERE role = 'admin') AS exists",
  );
  return Boolean(result.rows[0]?.exists);
}

export async function listUsers({ role, search } = {}) {
  const conditions = [];
  const params = [];

  if (role && role !== "all") {
    params.push(role);
    conditions.push(`role = $${params.length}`);
  }

  if (search && search.trim()) {
    params.push(`%${search.trim()}%`);
    conditions.push(
      `(name ILIKE $${params.length} OR email ILIKE $${params.length} OR COALESCE(username, '') ILIKE $${params.length})`,
    );
  }

  const whereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const result = await pool.query(
    `SELECT ${PUBLIC_COLUMNS} FROM users ${whereClause} ORDER BY created_at DESC, id DESC`,
    params,
  );
  return result.rows;
}

export async function createManagedUser({
  name,
  username,
  email,
  passwordHash,
  role,
  status = "active",
  avatarPath = null,
}) {
  const result = await pool.query(
    `INSERT INTO users (name, username, email, password_hash, role, status, avatar_path)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING ${PUBLIC_COLUMNS}`,
    [name, username || null, email, passwordHash, role, status, avatarPath],
  );
  return result.rows[0];
}

export async function findAuthStateById(id) {
  const result = await pool.query(
    "SELECT id, role, status, avatar_path, active_session_id FROM users WHERE id = $1",
    [id],
  );
  return result.rows[0];
}

export async function setActiveSession(id, sessionId) {
  await pool.query("UPDATE users SET active_session_id = $1 WHERE id = $2", [
    sessionId,
    id,
  ]);
}

export async function setAvatar(id, avatarPath) {
  const result = await pool.query(
    `UPDATE users SET avatar_path = $1 WHERE id = $2 RETURNING ${PUBLIC_COLUMNS}`,
    [avatarPath, id],
  );
  return result.rows[0];
}

export async function updateManagedUser(id, { name, username, email, role, status }) {
  const result = await pool.query(
    `UPDATE users
     SET name = $1,
         username = $2,
         email = $3,
         role = $4,
         status = $5
     WHERE id = $6
     RETURNING ${PUBLIC_COLUMNS}`,
    [name, username || null, email, role, status, id],
  );
  return result.rows[0];
}

export async function deleteManagedUser(id) {
  const result = await pool.query(
    `DELETE FROM users WHERE id = $1 RETURNING ${PUBLIC_COLUMNS}`,
    [id],
  );
  return result.rows[0];
}

export async function countAdmins() {
  const result = await pool.query(
    "SELECT COUNT(*)::int AS count FROM users WHERE role = 'admin' AND status = 'active'",
  );
  return result.rows[0]?.count ?? 0;
}

export async function findPasswordHashById(id) {
  const result = await pool.query(
    "SELECT password_hash FROM users WHERE id = $1",
    [id],
  );
  return result.rows[0];
}

export async function updatePassword(id, passwordHash) {
  await pool.query(
    `UPDATE users
     SET password_hash = $1,
         reset_token_hash = NULL,
         reset_token_expires = NULL
     WHERE id = $2`,
    [passwordHash, id],
  );
}

export async function saveResetToken(id, tokenHash, expiresAt) {
  await pool.query(
    `UPDATE users
     SET reset_token_hash = $1,
         reset_token_expires = $2
     WHERE id = $3`,
    [tokenHash, expiresAt, id],
  );
}

export async function findUserByResetToken(tokenHash) {
  const result = await pool.query(
    `SELECT id FROM users
     WHERE reset_token_hash = $1
     AND reset_token_expires > NOW()`,
    [tokenHash],
  );

  return result.rows[0];
}
