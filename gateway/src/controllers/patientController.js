const { findPatientByUserId, updatePatient } = require("../models/patientModel");
const { getPatientMedicalHistory } = require("../models/medicalRecordModel");
const { findConsultationsByPatientId } = require("../models/consultationModel");

const getProfile = async (req, res) => {
  try {
    const patient = await findPatientByUserId(req.user.id);
    if (!patient) {
      return res.status(404).json({ 
        error: "Patient profile not found." 
    });
    }

    res.json({ 
        profile: patient 
    });
  } catch (err) {
    console.error("Get patient profile error:", err);
    res.status(500).json({ 
        error: "Failed to fetch profile." 
    });
  }
};

const updateProfile = async (req, res) => {
  const { firstName, lastName, dateOfBirth, emergencyContact } = req.body;

  try {
    const patient = await updatePatient(req.user.id, {
      firstName,
      lastName,
      dateOfBirth,
      emergencyContact
    });

    if (!patient) {
      return res.status(404).json({ 
        error: "Patient profile not found." 
    });
    }

    res.json({
      message: "Profile updated successfully.",
      profile: patient
    });
  } catch (err) {
    console.error("Update patient profile error:", err);
    res.status(500).json({ 
        error: "Failed to update profile." 
    });
  }
};

const getMedicalHistory = async (req, res) => {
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
    console.error("Get medical history error:", err);
    res.status(500).json({ 
        error: "Failed to fetch medical history." 
    });
  }
};

const getConsultations = async (req, res) => {
  try {
    const patient = await findPatientByUserId(req.user.id);
    if (!patient) {
      return res.status(404).json({ 
        error: "Patient profile not found." 
    });
    }

    const consultations = await findConsultationsByPatientId(patient.id);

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

module.exports = {
  getProfile,
  updateProfile,
  getMedicalHistory,
  getConsultations
};