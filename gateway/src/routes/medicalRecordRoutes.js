const express = require("express");
const router = express.Router();
const {
  getMedicalRecord,
  signOff,
  getMyMedicalHistory
} = require("../controllers/medicalRecordController");
const { authenticate, authorize } = require("../middleware/auth");
const { ROLES } = require("../constants/roles");

router.use(authenticate);

router.get("/history", authorize(ROLES.PATIENT), getMyMedicalHistory);
router.get("/:consultationId", getMedicalRecord);
router.post("/:consultationId/sign-off", authorize(ROLES.CLINICIAN), signOff);

module.exports = router;