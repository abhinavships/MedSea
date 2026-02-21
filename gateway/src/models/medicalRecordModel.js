const pool = require("../config/db");

async function createMedicalRecord({ consultationId, audioFileUrl, transcript }) {
  const result = await pool.query(
    `INSERT INTO medical_records (consultation_id, audio_file_url, transcript)
     VALUES ($1, $2, $3)
     ON CONFLICT (consultation_id) DO UPDATE
     SET audio_file_url = COALESCE($2, medical_records.audio_file_url),
         transcript = COALESCE($3, medical_records.transcript)
     RETURNING *`,
    [consultationId, audioFileUrl, transcript]
  );
  return result.rows[0];
}

async function findMedicalRecordByConsultationId(consultationId) {
  const result = await pool.query(
    `SELECT mr.*, c.started_at, c.ended_at, c.status,
            p.first_name as patient_first_name, p.last_name as patient_last_name,
            cl.first_name as clinician_first_name, cl.last_name as clinician_last_name
     FROM medical_records mr
     JOIN consultations c ON mr.consultation_id = c.id
     JOIN patients p ON c.patient_id = p.id
     JOIN clinicians cl ON c.clinician_id = cl.id
     WHERE mr.consultation_id = $1`,
    [consultationId]
  );
  return result.rows[0];
}

async function updateTranscript(consultationId, transcript) {
  const result = await pool.query(
    `UPDATE medical_records
     SET transcript = $2
     WHERE consultation_id = $1
     RETURNING *`,
    [consultationId, transcript]
  );
  return result.rows[0];
}

async function updateMedicalRecordWithMLResults(consultationId, { mlEntities, ragGrounding, clinicalSoap, patientPlan }) {
  const result = await pool.query(
    `UPDATE medical_records
     SET ml_entities = $2,
         rag_grounding = $3,
         clinical_soap = $4,
         patient_plan = $5
     WHERE consultation_id = $1
     RETURNING *`,
    [consultationId, mlEntities, ragGrounding, clinicalSoap, patientPlan]
  );
  return result.rows[0];
}

async function signOffMedicalRecord(consultationId) {
  const client = await pool.connect();
  
  try {
    await client.query("BEGIN");
    
    const recordResult = await client.query(
      `UPDATE medical_records
       SET signed_off_at = CURRENT_TIMESTAMP
       WHERE consultation_id = $1
       RETURNING *`,
      [consultationId]
    );
    
    await client.query(
      `UPDATE consultations
       SET status = 'COMPLETED'
       WHERE id = $1`,
      [consultationId]
    );
    
    await client.query("COMMIT");
    return recordResult.rows[0];
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

async function getPatientMedicalHistory(patientId) {
  const result = await pool.query(
    `SELECT mr.*, c.started_at, c.ended_at, c.status,
            cl.first_name as clinician_first_name,
            cl.last_name as clinician_last_name,
            cl.specialty
     FROM medical_records mr
     JOIN consultations c ON mr.consultation_id = c.id
     JOIN clinicians cl ON c.clinician_id = cl.id
     WHERE c.patient_id = $1
     ORDER BY c.started_at DESC`,
    [patientId]
  );
  return result.rows;
}

async function updateAudioFileUrl(consultationId, audioFileUrl) {
  const result = await pool.query(
    `UPDATE medical_records
     SET audio_file_url = $2
     WHERE consultation_id = $1
     RETURNING *`,
    [consultationId, audioFileUrl]
  );
  return result.rows[0];
}

module.exports = {
  createMedicalRecord,
  findMedicalRecordByConsultationId,
  updateTranscript,
  updateMedicalRecordWithMLResults,
  signOffMedicalRecord,
  getPatientMedicalHistory,
  updateAudioFileUrl
};