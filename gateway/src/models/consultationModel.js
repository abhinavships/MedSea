const pool = require("../config/db");

/**
 * Create a new consultation
 */
const createConsultation = async ({ clinicianId, patientId, type = "CLINICIAN_LED" }) => {
  const result = await pool.query(
    `INSERT INTO consultations (clinician_id, patient_id, type, status, started_at)
     VALUES ($1, $2, $3, 'IN_PROGRESS', NOW())
     RETURNING *`,
    [clinicianId, patientId, type]
  );
  return result.rows[0];
};

/**
 * Find consultation by ID with related data
 */
const findConsultationById = async (id) => {
  const result = await pool.query(
    `SELECT 
       c.*,
       p.first_name as patient_first_name, 
       p.last_name as patient_last_name,
       p.date_of_birth as patient_dob,
       cl.first_name as clinician_first_name, 
       cl.last_name as clinician_last_name,
       cl.specialty as clinician_specialty,
       mr.id as medical_record_id,
       mr.audio_file_url,
       mr.transcript,
       mr.ml_entities,
       mr.rag_grounding,
       mr.clinical_soap,
       mr.patient_plan,
       mr.processing_error
     FROM consultations c
     LEFT JOIN patients p ON c.patient_id = p.id
     LEFT JOIN clinicians cl ON c.clinician_id = cl.id
     LEFT JOIN medical_records mr ON mr.consultation_id = c.id
     WHERE c.id = $1`,
    [id]
  );
  return result.rows[0];
};

/**
 * Find consultations by patient ID
 */
const findConsultationsByPatientId = async (patientId) => {
  const result = await pool.query(
    `SELECT 
       c.*,
       cl.first_name as clinician_first_name,
       cl.last_name as clinician_last_name,
       cl.specialty as clinician_specialty,
       mr.audio_file_url,
       mr.ml_entities,
       mr.clinical_soap,
       mr.patient_plan
     FROM consultations c
     LEFT JOIN clinicians cl ON c.clinician_id = cl.id
     LEFT JOIN medical_records mr ON mr.consultation_id = c.id
     WHERE c.patient_id = $1
     ORDER BY c.started_at DESC`,
    [patientId]
  );
  return result.rows;
};

/**
 * Find consultations by clinician ID
 */
const findConsultationsByClinicianId = async (clinicianId) => {
  const result = await pool.query(
    `SELECT 
       c.*,
       p.first_name as patient_first_name,
       p.last_name as patient_last_name,
       p.date_of_birth as patient_dob,
       mr.audio_file_url,
       mr.ml_entities,
       mr.clinical_soap
     FROM consultations c
     JOIN patients p ON c.patient_id = p.id
     LEFT JOIN medical_records mr ON mr.consultation_id = c.id
     WHERE c.clinician_id = $1
     ORDER BY c.started_at DESC`,
    [clinicianId]
  );
  return result.rows;
};

/**
 * Update consultation status
 */
const updateConsultationStatus = async (id, status) => {
  const result = await pool.query(
    `UPDATE consultations 
     SET status = $1, 
         ended_at = ${["COMPLETED", "FAILED"].includes(status) ? "NOW()" : "ended_at"},
         updated_at = NOW()
     WHERE id = $2
     RETURNING *`,
    [status, id]
  );
  return result.rows[0];
};

/**
 * Verify user has access to consultation
 */
const verifyConsultationAccess = async (consultationId, userId, role) => {
  // SUPER_ADMIN can access all consultations
  if (role === "SUPER_ADMIN") {
    return true;
  }

  let query;
  let params;

  if (role === "CLINICIAN") {
    query = `
      SELECT c.id FROM consultations c
      JOIN clinicians cl ON c.clinician_id = cl.id
      WHERE c.id = $1 AND cl.user_id = $2
    `;
    params = [consultationId, userId];
  } else if (role === "PATIENT") {
    query = `
      SELECT c.id FROM consultations c
      JOIN patients p ON c.patient_id = p.id
      WHERE c.id = $1 AND p.user_id = $2
    `;
    params = [consultationId, userId];
  } else {
    return false;
  }

  const result = await pool.query(query, params);
  return result.rows.length > 0;
};

module.exports = {
  createConsultation,
  findConsultationById,
  findConsultationsByPatientId,
  findConsultationsByClinicianId,
  updateConsultationStatus,
  verifyConsultationAccess
};