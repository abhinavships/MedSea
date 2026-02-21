const { findClinicianByUserId, updateClinician } = require("../models/clinicianModel");
const { findConsultationsByClinicianId } = require("../models/consultationModel");
const pool = require("../config/db");

const getProfile = async (req, res) => {
  try {
    const clinician = await findClinicianByUserId(req.user.id);
    if (!clinician) {
      return res.status(404).json({ error: "Clinician profile not found." });
    }

    res.json({ 
        profile: clinician 
    });
  } catch (err) {
    console.error("Get clinician profile error:", err);
    res.status(500).json({ 
        error: "Failed to fetch profile." 
    });
  }
};

const updateProfile = async (req, res) => {
  const { firstName, lastName, specialty } = req.body;

  try {
    const clinician = await updateClinician(req.user.id, {
      firstName,
      lastName,
      specialty
    });

    if (!clinician) {
      return res.status(404).json({ error: "Clinician profile not found." });
    }

    res.json({
      message: "Profile updated successfully.",
      profile: clinician
    });
  } catch (err) {
    console.error("Update clinician profile error:", err);
    res.status(500).json({ error: "Failed to update profile." });
  }
};

const getMyPatients = async (req, res) => {
  try {
    const clinician = await findClinicianByUserId(req.user.id);
    if (!clinician) {
      return res.status(404).json({ error: "Clinician profile not found." });
    }

    const result = await pool.query(
      `SELECT DISTINCT p.id, p.first_name, p.last_name, p.date_of_birth,
              (SELECT COUNT(*) FROM consultations c2 
               WHERE c2.patient_id = p.id AND c2.clinician_id = $1) as consultation_count,
              (SELECT MAX(c3.started_at) FROM consultations c3 
               WHERE c3.patient_id = p.id AND c3.clinician_id = $1) as last_visit
       FROM patients p
       JOIN consultations c ON p.id = c.patient_id
       WHERE c.clinician_id = $1
       ORDER BY last_visit DESC`,
      [clinician.id]
    );

    res.json({ 
        patients: result.rows 
    });
  } catch (err) {
    console.error("Get patients error:", err);
    res.status(500).json({ 
        error: "Failed to fetch patients." 
    });
  }
};

const getConsultations = async (req, res) => {
  const { status } = req.query;

  try {
    const clinician = await findClinicianByUserId(req.user.id);
    if (!clinician) {
      return res.status(404).json({ 
        error: "Clinician profile not found." 
    });
    }

    let consultations = await findConsultationsByClinicianId(clinician.id);

    if (status) {
      consultations = consultations.filter(c => c.status === status);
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

const searchPatients = async (req, res) => {
  const { query } = req.query;

  if (!query || query.length < 2) {
    return res.status(400).json({ 
        error: "Search query must be at least 2 characters." 
    });
  }

  try {
    const result = await pool.query(
      `SELECT p.id, p.first_name, p.last_name, p.date_of_birth
       FROM patients p
       WHERE LOWER(p.first_name) LIKE LOWER($1) 
          OR LOWER(p.last_name) LIKE LOWER($1)
          OR LOWER(CONCAT(p.first_name, ' ', p.last_name)) LIKE LOWER($1)
       LIMIT 20`,
      [`%${query}%`]
    );

    res.json({ 
        patients: result.rows 
    });
  } catch (err) {
    console.error("Search patients error:", err);
    res.status(500).json({ 
        error: "Failed to search patients." 
    });
  }
};

module.exports = {
  getProfile,
  updateProfile,
  getMyPatients,
  getConsultations,
  searchPatients
};