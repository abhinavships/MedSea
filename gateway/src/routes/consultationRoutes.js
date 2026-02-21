const express = require("express");
const router = express.Router();
const {
  startConsultation,
  getConsultation,
  getMyConsultations,
  stopConsultation,
  updateStatus
} = require("../controllers/consultationController");
const { authenticate, authorize } = require("../middleware/auth");
const { ROLES } = require("../constants/roles");

router.use(authenticate);

router.post("/start", authorize(ROLES.CLINICIAN), startConsultation);
router.get("/", getMyConsultations);
router.get("/:consultationId", getConsultation);
router.post("/:consultationId/end", authorize(ROLES.CLINICIAN), stopConsultation);
router.patch("/:consultationId/status", authorize(ROLES.CLINICIAN), updateStatus);

module.exports = router;