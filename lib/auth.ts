// Remove unused import
import crypto from 'crypto';
import pool from "./db";

// Verify session using cookie-based authentication
export async function verifySession(sessionId: string) {
  try {
    const [rows] = await pool.execute(
      "SELECT user_id FROM sessions WHERE session_id = ? AND expires_at > NOW()",
      [sessionId]
    );

    return Array.isArray(rows) && rows.length > 0;
  } catch (error) {
    console.error("Session verification error:", error);
    // Check if it's a table doesn't exist error
    if (error instanceof Error && error.message.includes('sessions')) {
      console.error("Sessions table may not exist. Please run the database setup script.");
    }
    return false;
  }
}

// Get user by session ID
export async function getUserBySession(sessionId: string) {
  try {
    const [rows] = await pool.execute(
      `SELECT u.id, u.name, u.email, u.role
       FROM users u
       JOIN sessions s ON u.id = s.user_id
       WHERE s.session_id = ? AND s.expires_at > NOW()`,
      [sessionId]
    );

    if (Array.isArray(rows) && rows.length > 0) {
      return rows[0];
    }
    return null;
  } catch (error) {
    console.error("Get user by session error:", error);
    // Check if it's a table doesn't exist error
    if (error instanceof Error && error.message.includes('sessions')) {
      console.error("Sessions table may not exist. Please run the database setup script.");
    }
    return null;
  }
}

// Create session for a user
export async function createSession(userId: number) {
  try {
    const sessionId = crypto.randomUUID();
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

    // Format date to MySQL DATETIME format (YYYY-MM-DD HH:MM:SS)
    const mysqlDateTime = expiresAt.toISOString().slice(0, 19).replace('T', ' ');

    await pool.execute(
      "INSERT INTO sessions (session_id, user_id, expires_at) VALUES (?, ?, ?)",
      [sessionId, userId, mysqlDateTime]
    );

    return sessionId;
  } catch (error) {
    console.error("Create session error:", error);
    return null;
  }
}

// Destroy session
export async function destroySession(sessionId: string) {
  try {
    await pool.execute(
      "DELETE FROM sessions WHERE session_id = ?",
      [sessionId]
    );
  } catch (error) {
    console.error("Destroy session error:", error);
    // Check if it's a table doesn't exist error
    if (error instanceof Error && error.message.includes('sessions')) {
      console.error("Sessions table may not exist. Please run the database setup script.");
    }
  }
}