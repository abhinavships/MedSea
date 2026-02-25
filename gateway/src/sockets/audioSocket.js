const { verifyToken } = require("../utils/jwt");
const { verifyConsultationAccess, findConsultationById, updateConsultationStatus } = require("../models/consultationModel");
const { updateMedicalRecordWithMLResults, updateTranscript } = require("../models/medicalRecordModel");
const axios = require("axios");
const fs = require("fs");
const fsPromises = require("fs").promises;
const path = require("path");
const FormData = require("form-data");

const audioBuffers = new Map();
const ML_WORKER_URL = process.env.ML_WORKER_URL || "http://ml_worker:8000";

const handleAudioStream = (io) => {
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.split(" ")[1];
      
      if (!token) {
        return next(new Error("Authentication required"));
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
    console.log(`[Socket] Connected: ${role} - ${userId}`);

    socket.on("join_consultation", async ({ consultationId }) => {
      try {
        const hasAccess = await verifyConsultationAccess(consultationId, userId, role);
        if (!hasAccess) {
          socket.emit("error", { message: "Access denied to this consultation" });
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
        socket.consultationType = consultation.type;

        if (!audioBuffers.has(consultationId)) {
          audioBuffers.set(consultationId, {
            chunks: [],
            startedAt: Date.now(),
            participants: new Set(),
            type: consultation.type
          });
        }

        audioBuffers.get(consultationId).participants.add(userId);

        socket.emit("consultation_joined", { 
          consultationId,
          consultation,
          type: consultation.type,
          message: "Successfully joined consultation room"
        });

        socket.to(consultationId).emit("participant_joined", {
          userId,
          role,
          timestamp: Date.now()
        });

        console.log(`[Socket] ${role} ${userId} joined consultation ${consultationId} (${consultation.type})`);
      } catch (err) {
        console.error("[Socket] Join consultation error:", err);
        socket.emit("error", { message: "Failed to join consultation" });
      }
    });

    socket.on("start_recording", async ({ consultationId }) => {
      try {
        if (socket.activeConsultation !== consultationId) {
          socket.emit("error", { message: "Not in this consultation" });
          return;
        }

        const buffer = audioBuffers.get(consultationId);
        if (buffer) {
          buffer.recordingStartedAt = Date.now();
          buffer.isRecording = true;
          buffer.chunks = [];
        }

        io.to(consultationId).emit("recording_started", {
          startedBy: userId,
          role,
          timestamp: Date.now()
        });

        console.log(`[Socket] Recording started for consultation ${consultationId} by ${role}`);
      } catch (err) {
        console.error("[Socket] Start recording error:", err);
        socket.emit("error", { message: "Failed to start recording" });
      }
    });

    socket.on("audio_chunk", async ({ consultationId, chunk, timestamp, mimeType }) => {
      try {
        if (socket.activeConsultation !== consultationId) return;

        const buffer = audioBuffers.get(consultationId);
        if (!buffer || !buffer.isRecording) return;

        const chunkBuffer = Buffer.from(chunk);
        
        buffer.chunks.push({
          data: chunkBuffer,
          timestamp: timestamp || Date.now(),
          senderId: userId,
          senderRole: socket.user.role
        });
        
        socket.emit("chunk_acknowledged", { 
          timestamp,
          totalChunks: buffer.chunks.length
        });

      } catch (err) {
        console.error("[Socket] Audio chunk error:", err);
      }
    });

    // Stop recording (doesn't process yet)
    socket.on("stop_recording", async ({ consultationId }) => {
      try {
        if (socket.activeConsultation !== consultationId) return;

        const buffer = audioBuffers.get(consultationId);
        if (buffer) {
          buffer.isRecording = false;
        }

        io.to(consultationId).emit("recording_stopped", {
          stoppedBy: userId,
          role,
          totalChunks: buffer?.chunks?.length || 0,
          timestamp: Date.now()
        });

        console.log(`[Socket] Recording stopped for consultation ${consultationId}`);
      } catch (err) {
        console.error("[Socket] Stop recording error:", err);
      }
    });

    // End consultation and trigger ML processing
    // This works for BOTH patient self-consultations AND clinician-led consultations
    socket.on("end_consultation", async ({ consultationId }) => {
      try {
        if (socket.activeConsultation !== consultationId) {
          socket.emit("error", { message: "Not in this consultation" });
          return;
        }

        const buffer = audioBuffers.get(consultationId);
        if (!buffer || buffer.chunks.length === 0) {
          socket.emit("error", { message: "No audio data recorded" });
          return;
        }

        // Stop recording if still active
        buffer.isRecording = false;

        // Notify all participants that processing started
        io.to(consultationId).emit("processing_started", {
          message: "Processing your consultation...",
          timestamp: Date.now()
        });

        // Determine use case based on consultation type
        const useCase = buffer.type === 'SELF_CONSULTATION' 
          ? 'patient_self_report' 
          : 'general_practice';

        console.log(`[Socket] Processing consultation ${consultationId} with use_case: ${useCase}`);

        // Combine and save audio
        const audioData = combineAudioChunks(buffer.chunks);
        const audioFilePath = await saveAudioFile(consultationId, audioData);

        // Update status to processing
        await updateConsultationStatus(consultationId, 'PENDING_REVIEW');

        io.to(consultationId).emit("processing_status", { 
          status: "ml_processing",
          message: "Analyzing audio with AI..."
        });

        // Process with ML Worker - SAME ENDPOINT FOR BOTH FLOWS
        const mlResult = await processWithMLWorker(audioFilePath, useCase);

        // Store ML results in database
        await updateMedicalRecordWithMLResults(consultationId, {
          audioFileUrl: `/uploads/audio/${path.basename(audioFilePath)}`,
          mlEntities: mlResult.ml_extracted_entities,
          ragGrounding: mlResult.rag_grounding_codes,
          clinicalSoap: mlResult.clinical_documentation,
          patientPlan: mlResult.patient_translation
        });

        // Update consultation status to completed
        await updateConsultationStatus(consultationId, 'COMPLETED');

        // Send results to all participants
        io.to(consultationId).emit("consultation_complete", {
          message: "Consultation processed successfully!",
          consultationId,
          results: {
            entities: mlResult.ml_extracted_entities,
            diagnosis: mlResult.rag_grounding_codes,
            soapNote: mlResult.clinical_documentation,
            patientSummary: mlResult.patient_translation
          },
          timestamp: Date.now()
        });

        // Cleanup buffer
        audioBuffers.delete(consultationId);
        
        console.log(`[Socket] Consultation ${consultationId} completed successfully`);

      } catch (err) {
        console.error("[Socket] End consultation error:", err);
        
        io.to(consultationId).emit("processing_error", {
          message: "Failed to process consultation. Please try again.",
          error: err.message
        });
      }
    });

    // Leave consultation
    socket.on("leave_consultation", ({ consultationId }) => {
      handleLeaveConsultation(socket, consultationId, userId, socket.user.role);
    });

    // Disconnect handler
    socket.on("disconnect", () => {
      console.log(`[Socket] Disconnected: ${role} - ${userId}`);
      
      if (socket.activeConsultation) {
        handleLeaveConsultation(socket, socket.activeConsultation, userId, role);
      }
    });
  });
};

// Helper: Handle leaving consultation
function handleLeaveConsultation(socket, consultationId, userId, role) {
  const buffer = audioBuffers.get(consultationId);
  if (buffer) {
    buffer.participants.delete(userId);
  }
  
  socket.leave(consultationId);
  socket.activeConsultation = null;
  
  socket.to(consultationId).emit("participant_left", {
    userId,
    role,
    timestamp: Date.now()
  });
}

// Helper: Combine audio chunks into single buffer
function combineAudioChunks(chunks) {
  // Sort by timestamp
  chunks.sort((a, b) => a.timestamp - b.timestamp);
  
  const totalLength = chunks.reduce((acc, chunk) => acc + chunk.data.length, 0);
  const combined = Buffer.alloc(totalLength);
  
  let offset = 0;
  for (const chunk of chunks) {
    chunk.data.copy(combined, offset);
    offset += chunk.data.length;
  }
  
  return combined;
}

// Helper: Save audio file to disk
async function saveAudioFile(consultationId, audioData) {
  const audioDir = path.join(__dirname, "../../uploads/audio");
  await fsPromises.mkdir(audioDir, { recursive: true });
  
  const filename = `${consultationId}_${Date.now()}.webm`;
  const filepath = path.join(audioDir, filename);
  
  await fsPromises.writeFile(filepath, audioData);
  
  console.log(`[Socket] Audio saved: ${filepath} (${audioData.length} bytes)`);
  
  return filepath;
}

// Helper: Process with ML Worker
// THIS IS THE KEY FUNCTION - sends to ML worker's /process-consultation endpoint
async function processWithMLWorker(audioFilePath, useCase) {
  try {
    const form = new FormData();
    
    // Add audio file - this matches ML worker's expected "audio_file" parameter
    form.append("audio_file", fs.createReadStream(audioFilePath), {
      filename: "audio.webm",
      contentType: "audio/webm"
    });
    
    // Add use_case - matches ML worker's Form field
    form.append("use_case", useCase);

    console.log(`[ML Worker] Sending to ${ML_WORKER_URL}/api/process-consultation`);
    console.log(`[ML Worker] Use case: ${useCase}`);

    const response = await axios.post(
      `${ML_WORKER_URL}/api/process-consultation`,
      form,
      { 
        headers: {
          ...form.getHeaders()
        },
        timeout: 180000, // 3 min timeout for ML processing
        maxContentLength: Infinity,
        maxBodyLength: Infinity
      }
    );

    console.log(`[ML Worker] Response received successfully`);
    return response.data;

  } catch (err) {
    console.error("[ML Worker] Error:", err.response?.data || err.message);
    
    // Return fallback response matching expected schema
    return {
      ml_extracted_entities: { 
        symptoms: [], 
        diseases: [], 
        medications: [],
        error: err.message
      },
      rag_grounding_codes: { 
        differential_diagnosis: [], 
        recommended_treatment: [] 
      },
      clinical_documentation: { 
        soap_note: {
          subjective: "Audio processing failed. Manual review required.",
          objective: "",
          assessment: "",
          plan: ""
        }
      },
      patient_translation: { 
        summary: "We encountered an issue processing your consultation. Please consult with a healthcare provider directly."
      }
    };
  }
}

module.exports = { handleAudioStream };