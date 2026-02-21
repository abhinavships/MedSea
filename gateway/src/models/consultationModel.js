const pool = require("../config/db");

async function createConsultation({ clinicianId, patientId }) {
  const result = await pool.query(
    `INSERT INTO consultations (clinician_id, patient_id, status)
     VALUES ($1, $2, 'IN_PROGRESS')
     RETURNING *`,
    [clinicianId, patientId]
  );
  return result.rows[0];
}

async function findConsultationById(consultationId) {
  const result = await pool.query(
    `SELECT c.*, 
            p.first_name as patient_first_name, 
            p.last_name as patient_last_name,
            cl.first_name as clinician_first_name,
            cl.last_name as clinician_last_name,
            cl.specialty
     FROM consultations c
     JOIN patients p ON c.patient_id = p.id
     JOIN clinicians cl ON c.clinician_id = cl.id
     WHERE c.id = $1`,
    [consultationId]
  );
  return result.rows[0];
}

async function findConsultationsByPatientId(patientId) {
  const result = await pool.query(
    `SELECT c.*, 
            cl.first_name as clinician_first_name,
            cl.last_name as clinician_last_name,
            cl.specialty
     FROM consultations c
     JOIN clinicians cl ON c.clinician_id = cl.id
     WHERE c.patient_id = $1
     ORDER BY c.started_at DESC`,
    [patientId]
  );
  return result.rows;
}

async function findConsultationsByClinicianId(clinicianId) {
  const result = await pool.query(
    `SELECT c.*, 
            p.first_name as patient_first_name,
            p.last_name as patient_last_name,
            p.date_of_birth
     FROM consultations c
     JOIN patients p ON c.patient_id = p.id
     WHERE c.clinician_id = $1
     ORDER BY c.started_at DESC`,
    [clinicianId]
  );
  return result.rows;
}

async function updateConsultationStatus(consultationId, status) {
  const updates = { status };
  if (status === 'COMPLETED') {
    updates.ended_at = new Date();
  }
  
  const result = await pool.query(
    `UPDATE consultations
     SET status = $2, ended_at = COALESCE($3, ended_at)
     WHERE id = $1
     RETURNING *`,
    [consultationId, status, updates.ended_at || null]
  );
  return result.rows[0];
}

async function endConsultation(consultationId) {
  const result = await pool.query(
    `UPDATE consultations
     SET status = 'PENDING_REVIEW', ended_at = CURRENT_TIMESTAMP
     WHERE id = $1
     RETURNING *`,
    [consultationId]
  );
  return result.rows[0];
}

async function getActiveConsultation(clinicianId) {
  const result = await pool.query(
    `SELECT c.*, 
            p.first_name as patient_first_name,
            p.last_name as patient_last_name
     FROM consultations c
     JOIN patients p ON c.patient_id = p.id
     WHERE c.clinician_id = $1 AND c.status = 'IN_PROGRESS'
     LIMIT 1`,
    [clinicianId]
  );
  return result.rows[0];
}

async function verifyConsultationAccess(consultationId, userId, role) {
  let query;
  if (role === 'CLINICIAN') {
    query = `
      SELECT c.id FROM consultations c
      JOIN clinicians cl ON c.clinician_id = cl.id
      WHERE c.id = $1 AND cl.user_id = $2
    `;
  } else if (role === 'PATIENT') {
    query = `
      SELECT c.id FROM consultations c
      JOIN patients p ON c.patient_id = p.id
      WHERE c.id = $1 AND p.user_id = $2
    `;
  } else {
    return true; // Super_Admin
  }
  
  const result = await pool.query(query, [consultationId, userId]);
  return result.rows.length > 0;
}

module.exports = {
  createConsultation,
  findConsultationById,
  findConsultationsByPatientId,
  findConsultationsByClinicianId,
  updateConsultationStatus,
  endConsultation,
  getActiveConsultation,
  verifyConsultationAccess
};