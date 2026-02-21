const pool = require("../config/db").default;

async function findClinicianByUserId(userId) {
  const result = await pool.query(
    "SELECT * FROM clinicians WHERE user_id = $1",
    [userId]
  );
  return result.rows[0];
}

async function createClinician({ userId, firstName, lastName, specialty }) {
  const result = await pool.query(
    `INSERT INTO clinicians (user_id, first_name, last_name, specialty)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [userId, firstName, lastName, specialty]
  );
  return result.rows[0];
}

async function updateClinician(userId, { firstName, lastName, specialty }) {
  const result = await pool.query(
    `UPDATE clinicians
     SET first_name = COALESCE($2, first_name),
         last_name = COALESCE($3, last_name),
         specialty = COALESCE($4, specialty)
     WHERE user_id = $1
     RETURNING *`,
    [userId, firstName, lastName, specialty]
  );
  return result.rows[0];
}

module.exports = {
  findClinicianByUserId,
  createClinician,
  updateClinician
};