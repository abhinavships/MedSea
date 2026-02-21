const express = require("express");
const router = express.Router();
const {
  getProfile,
  updateProfile,
  getMedicalHistory,
  getConsultations
} = require("../controllers/patientController");
const { authenticate, authorize } = require("../middleware/auth");
const { ROLES } = require("../constants/roles");

router.use(authenticate);
router.use(authorize(ROLES.PATIENT));

router.get("/profile", getProfile);
router.patch("/profile", updateProfile);
router.get("/history", getMedicalHistory);
router.get("/consultations", getConsultations);

module.exports = router;