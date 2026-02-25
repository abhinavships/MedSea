const express = require("express");
const multer = require("multer");
const router = express.Router();
const {
  startConsultation,
  startSelfConsultation,
  getConsultation,
  getMyConsultations,
  uploadAudioAndProcess,
  updateStatus
} = require("../controllers/consultationController");
const { authenticate, authorize } = require("../middleware/auth");
const { ROLES } = require("../constants/roles");

// Configure multer for memory storage
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 100 * 1024 * 1024 // 100MB max
  },
  fileFilter: (req, file, cb) => {
    const allowedMimes = [
      "audio/webm",
      "audio/wav",
      "audio/wave",
      "audio/x-wav",
      "audio/mpeg",
      "audio/mp3",
      "audio/mp4",
      "audio/m4a",
      "audio/ogg",
      "video/webm" // WebM can contain audio-only
    ];
    
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error(`Invalid file type: ${file.mimetype}`), false);
    }
  }
});

router.use(authenticate);

router.post("/start", authorize(ROLES.CLINICIAN), startConsultation);

router.post("/self-start", authorize(ROLES.PATIENT), startSelfConsultation);

router.get("/", getMyConsultations);

router.get("/:consultationId", getConsultation);

router.post(
  "/:consultationId/upload-audio",
  upload.single("audio"),
  uploadAudioAndProcess
);

router.patch("/:consultationId/status", updateStatus);

module.exports = router;