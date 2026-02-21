const express = require("express");
const router = express.Router();
const {
  getProfile,
  updateProfile,
  getMyPatients,
  getConsultations,
  searchPatients
} = require("../controllers/clinicianController");
const { authenticate, authorize } = require("../middleware/auth");
const { ROLES } = require("../constants/roles");

router.use(authenticate);
router.use(authorize(ROLES.CLINICIAN));

router.get("/profile", getProfile);
router.patch("/profile", updateProfile);
router.get("/patients", getMyPatients);
router.get("/patients/search", searchPatients);
router.get("/consultations", getConsultations);

module.exports = router;