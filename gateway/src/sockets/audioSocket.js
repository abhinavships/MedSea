const { verifyToken } = require("../utils/jwt");
const { verifyConsultationAccess, findConsultationById } = require("../models/consultationModel");
const { createMedicalRecord, updateMedicalRecordWithMLResults, updateTranscript } = require("../models/medicalRecordModel");
const axios = require("axios");

const audioBuffers = new Map();

const ML_WORKER_URL = process.env.ML_WORKER_URL || "http://localhost:8000";

const handleAudioStream = (io) => {
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.split(" ")[1];
      
      if (!token) {
        return next(new Error("Auth required"));
      }

      const decoded = verifyToken(token);
      socket.user = decoded;
      next();
    } catch (err) {
      next(new Error("Invalid token"));
    }
  });

  io.on("connection", (socket) => {
    const { role, id: userId } = socket.user;
    console.log(`Socket connected: ${role} - ${userId}`);

    // Listen
    socket.on("start_consultation", async ({ consultationId }) => {
      try {
        const hasAccess = await verifyConsultationAccess(consultationId, userId, role);
        if (!hasAccess) {
          socket.emit("error", { 
            message: "Access denied to this consultation" 
        });
          return;
        }

        const consultation = await findConsultationById(consultationId);
        if (!consultation) {
          socket.emit("error", { message: "Consultation not found" });
          return;
        }

        if (consultation.status !== "IN_PROGRESS") {
          socket.emit("error", { message: "Consultation is not active" });
          return;
        }

        socket.join(consultationId);
        socket.activeConsultation = consultationId;

        // Init audio buffer
        if (!audioBuffers.has(consultationId)) {
          audioBuffers.set(consultationId, {
            chunks: [],
            transcript: "",
            startedAt: Date.now()
          });
        }

        socket.emit("consultation_joined", { 
          consultationId,
          message: "Successfully joined consultation" 
        });

        console.log(`User ${userId} joined consultation ${consultationId}`);
      } catch (err) {
        console.error("Start consultation error:", err);
        socket.emit("error", { 
            message: "Failed to join consultation" 
        });
      }
    });

    socket.on("audio_data", async ({ consultationId, chunk, timestamp }) => {
      try {
        if (socket.activeConsultation !== consultationId) {
          socket.emit("error", { 
            message: "Not in this consultation" 
        });
          return;
        }

        const buffer = audioBuffers.get(consultationId);
        if (!buffer) {
          socket.emit("error", { 
            message: "Consultation buffer not found" 
        });
          return;
        }

        buffer.chunks.push({
          data: chunk,
          timestamp: timestamp || Date.now()
        });

        socket.to(consultationId).emit("audio_chunk", {
          chunk,
          timestamp,
          senderId: userId
        });

        socket.emit("chunk_received", { 
          timestamp,
          totalChunks: buffer.chunks.length 
        });

      } catch (err) {
        console.error("Audio data error:", err);
        socket.emit("error", { 
            message: "Failed to process audio data" 
        });
      }
    });

    socket.on("transcript_update", async ({ consultationId, partialTranscript }) => {
      try {
        if (socket.activeConsultation !== consultationId) return;

        const buffer = audioBuffers.get(consultationId);
        if (buffer) {
          buffer.transcript = partialTranscript;
        }

        // Broadcast
        io.to(consultationId).emit("live_transcript", {
          transcript: partialTranscript,
          timestamp: Date.now()
        });

      } catch (err) {
        console.error("Transcript update error:", err);
      }
    });

    socket.on("end_consultation", async ({ consultationId }) => {
      try {
        if (socket.activeConsultation !== consultationId) {
          socket.emit("error", { 
            message: "Not in this consultation" 
        });
          return;
        }

        if (role !== "CLINICIAN") {
          socket.emit("error", { 
            message: "Only clinician can end consultation" 
        });
          return;
        }

        const buffer = audioBuffers.get(consultationId);
        if (!buffer) {
          socket.emit("error", { 
            message: "No audio data found" 
        });
          return;
        }

        io.to(consultationId).emit("consultation_ending", {
          message: "Processing consultation...",
          timestamp: Date.now()
        });

        const audioData = combineAudioChunks(buffer.chunks);

        const audioFileUrl = await uploadAudioToStorage(consultationId, audioData);

        await updateTranscript(consultationId, buffer.transcript || "");

        io.to(consultationId).emit("ml_processing", { 
            status: "started" 
        });

        const mlResult = await processWithMLWorker(consultationId, audioFileUrl);

        await updateMedicalRecordWithMLResults(consultationId, {
          mlEntities: mlResult.ml_extracted_entities,
          ragGrounding: mlResult.rag_grounding_codes,
          clinicalSoap: mlResult.clinical_documentation,
          patientPlan: mlResult.patient_translation
        });

        io.to(consultationId).emit("consultation_complete", {
          message: "Consultation processed successfully",
          results: mlResult,
          timestamp: Date.now()
        });

        audioBuffers.delete(consultationId);
        socket.leave(consultationId);
        socket.activeConsultation = null;

        console.log(`Consultation ${consultationId} completed`);

      } catch (err) {
        console.error("End consultation error:", err);
        socket.emit("error", { message: "Failed to process consultation" });
      }
    });

    socket.on("leave_consultation", ({ consultationId }) => {
      if (socket.activeConsultation === consultationId) {
        socket.leave(consultationId);
        socket.activeConsultation = null;
        socket.emit("left_consultation", { consultationId });
      }
    });

    socket.on("disconnect", () => {
      console.log(`Socket disconnected: ${role} - ${userId}`);
      if (socket.activeConsultation) {
        socket.to(socket.activeConsultation).emit("participant_left", {
          userId,
          role
        });
      }
    });
  });
};

function combineAudioChunks(chunks) {
  chunks.sort((a, b) => a.timestamp - b.timestamp);
  
  const totalLength = chunks.reduce((acc, chunk) => acc + chunk.data.length, 0);
  const combined = Buffer.alloc(totalLength);
  
  let offset = 0;
  for (const chunk of chunks) {
    const data = Buffer.isBuffer(chunk.data) ? chunk.data : Buffer.from(chunk.data);
    data.copy(combined, offset);
    offset += data.length;
  }
  
  return combined;
}

async function uploadAudioToStorage(consultationId, audioData) {
  // For now, local saving
  const fs = require("fs").promises;
  const path = require("path");
  
  const audioDir = path.join(__dirname, "../../uploads/audio");
  await fs.mkdir(audioDir, { recursive: true });
  
  const filename = `${consultationId}_${Date.now()}.webm`;
  const filepath = path.join(audioDir, filename);
  
  await fs.writeFile(filepath, audioData);
  
  return `/uploads/audio/${filename}`;
}

// Helper: Process with ML Worker
async function processWithMLWorker(consultationId, audioFileUrl) {
  try {
    const FormData = require("form-data");
    const fs = require("fs");
    const path = require("path");

    const form = new FormData();
    
    if (audioFileUrl.startsWith("/uploads")) {
      const localPath = path.join(__dirname, "../..", audioFileUrl);
      form.append("audio_file", fs.createReadStream(localPath));
    } else {
      const response = await axios.get(audioFileUrl, { responseType: "arraybuffer" });
      form.append("audio_file", Buffer.from(response.data), "audio.webm");
    }
    
    form.append("use_case", "general_practice");

    const mlResponse = await axios.post(
      `${ML_WORKER_URL}/api/process-consultation`,
      form,
      { headers: form.getHeaders() }
    );

    return mlResponse.data;
  } catch (err) {
    console.error("ML Worker error- ", err);
    
    return {
      ml_extracted_entities: { symptoms: [], diseases: [], medications: [] },
      rag_grounding_codes: { differential_diagnosis: [], recommended_treatment: [] },
      clinical_documentation: { soap_note: "Processing failed" },
      patient_translation: { summary: "Please consult your doctor" }
    };
  }
}

module.exports = { 
    handleAudioStream 
};