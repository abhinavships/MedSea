const {
    createConsultation,
    findConsultationById,
    findConsultationsByPatientId,
    findConsultationsByClinicianId,
    updateConsultationStatus,
    endConsultation,
    verifyConsultationAccess
  } = require("../models/consultationModel");
  const { findClinicianByUserId } = require("../models/clinicianModel");
  const { findPatientByUserId } = require("../models/patientModel");
  const { createMedicalRecord } = require("../models/medicalRecordModel");
  
  const startConsultation = async (req, res) => {
    const { patientId } = req.body;
  
    if (!patientId) {
      return res.status(400).json({ 
        error: "Patient ID is required." 
    });
    }
  
    try {
      const clinician = await findClinicianByUserId(req.user.id);
      if (!clinician) {
        return res.status(404).json({ 
            error: "Clinician profile not found." 
        });
      }
  
      const consultation = await createConsultation({
        clinicianId: clinician.id,
        patientId
      });
  
      await createMedicalRecord({
        consultationId: consultation.id,
        audioFileUrl: null,
        transcript: ''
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
  
  const getConsultation = async (req, res) => {
    const { consultationId } = req.params;
  
    try {
      const hasAccess = await verifyConsultationAccess(consultationId, req.user.id, req.user.role);
      if (!hasAccess) {
        return res.status(403).json({ error: "Access denied to this consultation." });
      }
  
      const consultation = await findConsultationById(consultationId);
      if (!consultation) {
        return res.status(404).json({ 
            error: "Consultation not found." 
        });
      }
  
      res.json({ 
        consultation 
    });
    } catch (err) {
      console.error("Get consultation error:", err);
      res.status(500).json({ 
        error: "Failed to fetch consultation." 
    });
    }
  };
  
  const getMyConsultations = async (req, res) => {
    try {
      let consultations;
  
      if (req.user.role === 'CLINICIAN') {
        const clinician = await findClinicianByUserId(req.user.id);
        if (!clinician) {
          return res.status(404).json({ 
            error: "Clinician profile not found." 
        });
        }
        consultations = await findConsultationsByClinicianId(clinician.id);
      } else if (req.user.role === 'PATIENT') {
        const patient = await findPatientByUserId(req.user.id);
        if (!patient) {
          return res.status(404).json({ 
            error: "Patient profile not found." 
        });
        }
        consultations = await findConsultationsByPatientId(patient.id);
      } else {
        return res.status(403).json({ 
            error: "Invalid role for this operation." 
        });
      }
  
      res.json({ 
        consultations 
    });
    } catch (err) {
      console.error("Get consultations error:", err);
      res.status(500).json({ 
        error: "Failed to fetch consultations." 
    });
    }
  };
  
  const stopConsultation = async (req, res) => {
    const { consultationId } = req.params;
  
    try {
      const hasAccess = await verifyConsultationAccess(consultationId, req.user.id, req.user.role);
      if (!hasAccess) {
        return res.status(403).json({ error: "Access denied to this consultation." });
      }
  
      const consultation = await endConsultation(consultationId);
  
      res.json({
        message: "Consultation ended. Pending review.",
        consultation
      });
    } catch (err) {
      console.error("End consultation error:", err);
      res.status(500).json({ 
        error: "Failed to end consultation." 
    });
    }
  };
  
  const updateStatus = async (req, res) => {
    const { consultationId } = req.params;
    const { status } = req.body;
  
    const validStatuses = ['IN_PROGRESS', 'PENDING_REVIEW', 'COMPLETED'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: "Invalid status." });
    }
  
    try {
      const hasAccess = await verifyConsultationAccess(consultationId, req.user.id, req.user.role);
      if (!hasAccess) {
        return res.status(403).json({ error: "Access denied to this consultation." });
      }
  
      const consultation = await updateConsultationStatus(consultationId, status);
  
      res.json({ 
        consultation 
    });
    } catch (err) {
      console.error("Update status error:", err);
      res.status(500).json({ 
        error: "Failed to update status." 
    });
    }
  };
  
  module.exports = {
    startConsultation,
    getConsultation,
    getMyConsultations,
    stopConsultation,
    updateStatus
  };