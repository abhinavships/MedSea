const pool = require("../config/db");

/**
 * Create a new medical record
 */
const createMedicalRecord = async ({ consultationId, audioFileUrl = null, transcript = null }) => {
  const result = await pool.query(
    `INSERT INTO medical_records (consultation_id, audio_file_url, transcript, created_at)
     VALUES ($1, $2, $3, NOW())
     RETURNING *`,
    [consultationId, audioFileUrl, transcript]
  );
  return result.rows[0];
};

/**
 * Find medical record by consultation ID
 */
const findMedicalRecordByConsultationId = async (consultationId) => {
  const result = await pool.query(
    `SELECT * FROM medical_records WHERE consultation_id = $1`,
    [consultationId]
  );
  return result.rows[0];
};

/**
 * Update medical record with audio URL
 */
const updateAudioUrl = async (consultationId, audioFileUrl, audioDurationSeconds = null) => {
  const result = await pool.query(
    `UPDATE medical_records 
     SET audio_file_url = $1,
         audio_duration_seconds = $2,
         updated_at = NOW()
     WHERE consultation_id = $3
     RETURNING *`,
    [audioFileUrl, audioDurationSeconds, consultationId]
  );
  return result.rows[0];
};

/**
 * Update medical record with ML processing results
 */
const updateWithMLResults = async (consultationId, {
  transcript,
  mlEntities,
  ragGrounding,
  clinicalSoap,
  patientPlan,
  processingError = null
}) => {
  const result = await pool.query(
    `UPDATE medical_records 
     SET transcript = COALESCE($1, transcript),
         ml_entities = $2,
         rag_grounding = $3,
         clinical_soap = $4,
         patient_plan = $5,
         processing_error = $6,
         updated_at = NOW()
     WHERE consultation_id = $7
     RETURNING *`,
    [
      transcript,
      JSON.stringify(mlEntities),
      JSON.stringify(ragGrounding),
      JSON.stringify(clinicalSoap),
      JSON.stringify(patientPlan),
      processingError,
      consultationId
    ]
  );
  return result.rows[0];
};

/**
 * Sign off medical record (clinician approval)
 */
const signOffMedicalRecord = async (consultationId, clinicianId) => {
  const result = await pool.query(
    `UPDATE medical_records 
     SET signed_off = TRUE,
         signed_off_at = NOW(),
         signed_off_by = $1,
         updated_at = NOW()
     WHERE consultation_id = $2
     RETURNING *`,
    [clinicianId, consultationId]
  );
  return result.rows[0];
};

/**
 * Get patient's medical history
 */
const getPatientMedicalHistory = async (patientId) => {
  const result = await pool.query(
    `SELECT 
       mr.*,
       c.started_at,
       c.ended_at,
       c.status,
       c.type,
       cl.first_name as clinician_first_name,
       cl.last_name as clinician_last_name,
       cl.specialty as clinician_specialty
     FROM medical_records mr
     JOIN consultations c ON mr.consultation_id = c.id
     LEFT JOIN clinicians cl ON c.clinician_id = cl.id
     WHERE c.patient_id = $1 AND c.status = 'COMPLETED'
     ORDER BY c.started_at DESC`,
    [patientId]
  );
  return result.rows;
};

module.exports = {
  createMedicalRecord,
  findMedicalRecordByConsultationId,
  updateAudioUrl,
  updateWithMLResults,
  signOffMedicalRecord,
  getPatientMedicalHistory
};