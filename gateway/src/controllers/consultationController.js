const {
  createConsultation,
  findConsultationById,
  findConsultationsByPatientId,
  findConsultationsByClinicianId,
  updateConsultationStatus,
  verifyConsultationAccess
} = require("../models/consultationModel");
const {
  createMedicalRecord,
  updateAudioUrl,
  updateWithMLResults
} = require("../models/medicalRecordModel");
const { findClinicianByUserId } = require("../models/clinicianModel");
const { findPatientByUserId } = require("../models/patientModel");
const { uploadAudioToGCS } = require("../services/storageService");
const { processAudioWithML } = require("../services/mlWorkerService");

/**
 * POST /api/consultation/start
 * Clinician starts consultation with a patient
 */
const startConsultation = async (req, res) => {
  const { patientId } = req.body;

  if (!patientId) {
    return res.status(400).json({ error: "Patient ID is required." });
  }

  try {
    const clinician = await findClinicianByUserId(req.user.id);
    if (!clinician) {
      return res.status(404).json({ error: "Clinician profile not found." });
    }

    const consultation = await createConsultation({
      clinicianId: clinician.id,
      patientId,
      type: "CLINICIAN_LED"
    });

    await createMedicalRecord({
      consultationId: consultation.id
    });

    res.status(201).json({
      message: "Consultation started.",
      consultation
    });
  } catch (err) {
    console.error("Start consultation error:", err);
    res.status(500).json({ error: "Failed to start consultation." });
  }
};

/**
 * POST /api/consultation/self-start
 * Patient starts self-consultation (emergency)
 */
const startSelfConsultation = async (req, res) => {
  try {
    const patient = await findPatientByUserId(req.user.id);
    if (!patient) {
      return res.status(404).json({ error: "Patient profile not found." });
    }

    const consultation = await createConsultation({
      clinicianId: null,
      patientId: patient.id,
      type: "SELF_CONSULTATION"
    });

    await createMedicalRecord({
      consultationId: consultation.id
    });

    res.status(201).json({
      message: "Self-consultation started.",
      consultation
    });
  } catch (err) {
    console.error("Start self-consultation error:", err);
    res.status(500).json({ error: "Failed to start self-consultation." });
  }
};

/**
 * GET /api/consultation/:consultationId
 * Get consultation details
 */
const getConsultation = async (req, res) => {
  const { consultationId } = req.params;

  try {
    const hasAccess = await verifyConsultationAccess(consultationId, req.user.id, req.user.role);
    if (!hasAccess) {
      return res.status(403).json({ error: "Access denied to this consultation." });
    }

    const consultation = await findConsultationById(consultationId);
    if (!consultation) {
      return res.status(404).json({ error: "Consultation not found." });
    }

    res.json({ consultation });
  } catch (err) {
    console.error("Get consultation error:", err);
    res.status(500).json({ error: "Failed to fetch consultation." });
  }
};

/**
 * GET /api/consultation
 * Get user's consultations
 */
const getMyConsultations = async (req, res) => {
  try {
    let consultations;

    if (req.user.role === "CLINICIAN") {
      const clinician = await findClinicianByUserId(req.user.id);
      if (!clinician) {
        return res.status(404).json({ error: "Clinician profile not found." });
      }
      consultations = await findConsultationsByClinicianId(clinician.id);
    } else if (req.user.role === "PATIENT") {
      const patient = await findPatientByUserId(req.user.id);
      if (!patient) {
        return res.status(404).json({ error: "Patient profile not found." });
      }
      consultations = await findConsultationsByPatientId(patient.id);
    } else {
      return res.status(403).json({ error: "Invalid role." });
    }

    res.json({ consultations });
  } catch (err) {
    console.error("Get consultations error:", err);
    res.status(500).json({ error: "Failed to fetch consultations." });
  }
};

/**
 * POST /api/consultation/:consultationId/upload-audio
 * Upload audio and process with ML
 * This is the main endpoint that handles the entire flow
 */
const uploadAudioAndProcess = async (req, res) => {
  const { consultationId } = req.params;

  try {
    // 1. Verify access
    const hasAccess = await verifyConsultationAccess(consultationId, req.user.id, req.user.role);
    if (!hasAccess) {
      return res.status(403).json({ error: "Access denied to this consultation." });
    }

    // 2. Check if file was uploaded
    if (!req.file) {
      return res.status(400).json({ error: "No audio file provided." });
    }

    // 3. Get consultation to determine type
    const consultation = await findConsultationById(consultationId);
    if (!consultation) {
      return res.status(404).json({ error: "Consultation not found." });
    }

    if (consultation.status === "COMPLETED") {
      return res.status(400).json({ error: "Consultation already completed." });
    }

    // 4. Update status to PROCESSING
    await updateConsultationStatus(consultationId, "PROCESSING");

    // 5. Upload audio to GCP Cloud Storage
    console.log(`[Consultation] Uploading audio for ${consultationId}`);
    const { url: audioFileUrl } = await uploadAudioToGCS(
      req.file.buffer,
      req.file.originalname,
      consultationId
    );

    // 6. Update medical record with audio URL
    await updateAudioUrl(consultationId, audioFileUrl, req.body.duration);

    // 7. Process with ML Worker
    console.log(`[Consultation] Processing with ML Worker`);
    const useCase = consultation.type === "SELF_CONSULTATION" 
      ? "patient_self_report" 
      : "general_practice";

    const mlResult = await processAudioWithML(
      req.file.buffer,
      req.file.originalname,
      useCase
    );

    // 8. Check for ML processing error
    const hasError = mlResult.error || mlResult.ml_extracted_entities?.error;

    // 9. Update medical record with ML results
    await updateWithMLResults(consultationId, {
      transcript: mlResult.transcript,
      mlEntities: mlResult.ml_extracted_entities,
      ragGrounding: mlResult.rag_grounding_codes,
      clinicalSoap: mlResult.clinical_documentation,
      patientPlan: mlResult.patient_translation,
      processingError: hasError ? (mlResult.error || mlResult.ml_extracted_entities?.error) : null
    });

    // 10. Update consultation status
    const finalStatus = hasError ? "FAILED" : "COMPLETED";
    await updateConsultationStatus(consultationId, finalStatus);

    // 11. Fetch updated consultation
    const updatedConsultation = await findConsultationById(consultationId);

    // 12. Return results
    res.json({
      message: hasError ? "Consultation processed with errors." : "Consultation processed successfully!",
      consultation: updatedConsultation,
      results: {
        audioFileUrl,
        entities: mlResult.ml_extracted_entities,
        diagnosis: mlResult.rag_grounding_codes,
        soapNote: mlResult.clinical_documentation,
        patientSummary: mlResult.patient_translation
      }
    });

  } catch (err) {
    console.error("Upload and process error:", err);

    // Update status to FAILED
    try {
      await updateConsultationStatus(consultationId, "FAILED");
      await updateWithMLResults(consultationId, {
        processingError: err.message
      });
    } catch (updateErr) {
      console.error("Failed to update error status:", updateErr);
    }

    res.status(500).json({ error: "Failed to process consultation." });
  }
};

/**
 * PATCH /api/consultation/:consultationId/status
 * Update consultation status
 */
const updateStatus = async (req, res) => {
  const { consultationId } = req.params;
  const { status } = req.body;

  const validStatuses = ["IN_PROGRESS", "PENDING_REVIEW", "PROCESSING", "COMPLETED", "FAILED"];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ error: "Invalid status." });
  }

  try {
    const hasAccess = await verifyConsultationAccess(consultationId, req.user.id, req.user.role);
    if (!hasAccess) {
      return res.status(403).json({ error: "Access denied." });
    }

    const consultation = await updateConsultationStatus(consultationId, status);
    res.json({ consultation });
  } catch (err) {
    console.error("Update status error:", err);
    res.status(500).json({ error: "Failed to update status." });
  }
};

module.exports = {
  startConsultation,
  startSelfConsultation,
  getConsultation,
  getMyConsultations,
  uploadAudioAndProcess,
  updateStatus
};