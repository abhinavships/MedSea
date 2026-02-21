const pool = require("../config/db").default;
const { ROLES } = require("../constants/roles").default;

async function findUserById(userId) {
  const result = await pool.query(
    "SELECT * FROM users WHERE id = $1",
    [userId]
  );
  return result.rows[0];
}

async function findUserByEmail(email) {
  const result = await pool.query(
    "SELECT * FROM users WHERE email = $1",
    [email]
  );
  return result.rows[0];
}

async function findUserByGoogleId(googleId) {
  const result = await pool.query(
    "SELECT * FROM users WHERE google_id = $1",
    [googleId]
  );
  return result.rows[0];
}

async function createUserWithProfile({ email, passwordHash, role, profileData }) {
  const client = await pool.connect();
  
  try {
    await client.query("BEGIN");

    const userResult = await client.query(
      `INSERT INTO users (email, password_hash, role) 
       VALUES ($1, $2, $3) 
       RETURNING id, email, role, created_at`,
      [email, passwordHash, role]
    );
    const user = userResult.rows[0];

    if (role === ROLES.CLINICIAN) {
      await client.query(
        `INSERT INTO clinicians (user_id, first_name, last_name, specialty) 
         VALUES ($1, $2, $3, $4)`,
        [user.id, profileData.firstName, profileData.lastName, profileData.specialty]
      );
    } else if (role === ROLES.PATIENT) {
      await client.query(
        `INSERT INTO patients (user_id, first_name, last_name, date_of_birth, emergency_contact) 
         VALUES ($1, $2, $3, $4, $5)`,
        [user.id, profileData.firstName, profileData.lastName, profileData.dateOfBirth || null, profileData.emergencyContact || null]
      );
    }

    await client.query("COMMIT");
    return user;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

async function deleteUserByEmail(email) {
  const result = await pool.query(
    "DELETE FROM users WHERE email = $1 RETURNING id",
    [email]
  );
  return result.rows[0];
}

async function updateUserRole(userId, newRole) {
  const result = await pool.query(
    `UPDATE users 
     SET role = $2, updated_at = CURRENT_TIMESTAMP 
     WHERE id = $1 
     RETURNING id, email, role`,
    [userId, newRole]
  );
  return result.rows[0];
}

async function updatePassword(userId, passwordHash) {
  const result = await pool.query(
    `UPDATE users
     SET password_hash = $2, updated_at = CURRENT_TIMESTAMP
     WHERE id = $1
     RETURNING id, email`,
    [userId, passwordHash]
  );
  return result.rows[0];
}

async function setPasswordResetToken(userId, tokenHash, expiresAt) {
  await pool.query(
    `UPDATE users
     SET reset_token_hash = $2, reset_token_expires_at = $3, updated_at = CURRENT_TIMESTAMP
     WHERE id = $1`,
    [userId, tokenHash, expiresAt]
  );
}

async function findUserByResetToken(tokenHash) {
  const result = await pool.query(
    `SELECT * FROM users
     WHERE reset_token_hash = $1 AND reset_token_expires_at > CURRENT_TIMESTAMP`,
    [tokenHash]
  );
  return result.rows[0];
}

async function clearResetToken(userId) {
  await pool.query(
    `UPDATE users
     SET reset_token_hash = NULL, reset_token_expires_at = NULL, updated_at = CURRENT_TIMESTAMP
     WHERE id = $1`,
    [userId]
  );
}

async function resetPasswordAndClearToken(userId, passwordHash) {
  const client = await pool.connect();
  
  try {
    await client.query("BEGIN");
    
    await client.query(
      `UPDATE users
       SET password_hash = $2, updated_at = CURRENT_TIMESTAMP
       WHERE id = $1`,
      [userId, passwordHash]
    );
    
    await client.query(
      `UPDATE users
       SET reset_token_hash = NULL, reset_token_expires_at = NULL
       WHERE id = $1`,
      [userId]
    );
    
    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

async function linkGoogleAccount(userId, googleId) {
  const result = await pool.query(
    `UPDATE users
     SET google_id = $2, updated_at = CURRENT_TIMESTAMP
     WHERE id = $1
     RETURNING id, email, google_id`,
    [userId, googleId]
  );
  return result.rows[0];
}

async function getUserWithProfile(userId) {
  const userResult = await pool.query(
    "SELECT id, email, role, created_at FROM users WHERE id = $1",
    [userId]
  );
  
  if (!userResult.rows[0]) return null;
  
  const user = userResult.rows[0];
  let profile = null;
  
  if (user.role === ROLES.CLINICIAN) {
    const profileResult = await pool.query(
      "SELECT id, first_name, last_name, specialty FROM clinicians WHERE user_id = $1",
      [userId]
    );
    profile = profileResult.rows[0] || null;
  } else if (user.role === ROLES.PATIENT) {
    const profileResult = await pool.query(
      "SELECT id, first_name, last_name, date_of_birth, emergency_contact FROM patients WHERE user_id = $1",
      [userId]
    );
    profile = profileResult.rows[0] || null;
  }
  
  return { ...user, profile };
}

module.exports = {
  findUserById,
  findUserByEmail,
  findUserByGoogleId,
  createUserWithProfile,
  deleteUserByEmail,
  updateUserRole,
  updatePassword,
  setPasswordResetToken,
  findUserByResetToken,
  clearResetToken,
  resetPasswordAndClearToken,
  linkGoogleAccount,
  getUserWithProfile
};