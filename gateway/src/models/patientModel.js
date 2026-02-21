const pool = require("../config/db").default;

async function findPatientByUserId(userId) {
  const result = await pool.query(
    "SELECT * FROM patients WHERE user_id = $1",
    [userId]
  );
  return result.rows[0];
}

async function createPatient({ userId, firstName, lastName, dateOfBirth, emergencyContact }) {
  const result = await pool.query(
    `INSERT INTO patients (user_id, first_name, last_name, date_of_birth, emergency_contact)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [userId, firstName, lastName, dateOfBirth, emergencyContact]
  );
  return result.rows[0];
}

async function updatePatient(userId, { firstName, lastName, dateOfBirth, emergencyContact }) {
  const result = await pool.query(
    `UPDATE patients
     SET first_name = COALESCE($2, first_name),
         last_name = COALESCE($3, last_name),
         date_of_birth = COALESCE($4, date_of_birth),
         emergency_contact = COALESCE($5, emergency_contact)
     WHERE user_id = $1
     RETURNING *`,
    [userId, firstName, lastName, dateOfBirth, emergencyContact]
  );
  return result.rows[0];
}

module.exports = {
  findPatientByUserId,
  createPatient,
  updatePatient
};