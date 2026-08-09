const {
    findMedicalRecordByConsultationId,
    signOffMedicalRecord,
    getPatientMedicalHistory
  } = require("../models/medicalRecordModel");
  const { verifyConsultationAccess } = require("../models/consultationModel");
  const { findPatientByUserId } = require("../models/patientModel");
  const { findClinicianByUserId } = require("../models/clinicianModel");
  

  const getMedicalRecord = async (req, res) => {
    const { consultationId } = req.params;
  
    try {
      const hasAccess = await verifyConsultationAccess(consultationId, req.user.id, req.user.role);
      if (!hasAccess) {
        return res.status(403).json({ 
          error: "Access denied." 
        });
      }
  
      const record = await findMedicalRecordByConsultationId(consultationId);

      if (!record) {
        return res.status(404).json({ 
          error: "Medical record not found." 
        });
      }
  
      res.json({ 
        record 
      });
    } catch (err) {
      console.error("Get medical record error:", err);
      res.status(500).json({ 
        error: "Failed to fetch medical record." 
      });
    }
  };
  
  const signOff = async (req, res) => {
    const { consultationId } = req.params;
  
    try {
      const hasAccess = await verifyConsultationAccess(consultationId, req.user.id, req.user.role);
      if (!hasAccess) {
        return res.status(403).json({ 
          error: "Access denied." 
        });
      }

      // Look up clinician ID from authenticated user
      const clinician = await findClinicianByUserId(req.user.id);
      if (!clinician) {
        return res.status(404).json({ error: "Clinician profile not found." });
      }
  
      const record = await signOffMedicalRecord(consultationId, clinician.id);
  
      res.json({
        message: "Medical record signed off successfully.",
        record
      });
    } catch (err) {
      console.error("Sign off error:", err);
      res.status(500).json({ 
        error: "Failed to sign off medical record."
      });
    }
  };
  
  const getMyMedicalHistory = async (req, res) => {
    try {
      const patient = await findPatientByUserId(req.user.id);
      if (!patient) {
        return res.status(404).json({ 
          error: "Patient profile not found." 
        });
      }
  
      const history = await getPatientMedicalHistory(patient.id);
  
      res.json({ history });
    } catch (err) {
      console.error("Get history error:", err);
      res.status(500).json({ 
        error: "Failed to fetch medical history." 
      });
    }
  };
  
  module.exports = {
    getMedicalRecord,
    signOff,
    getMyMedicalHistory
  };