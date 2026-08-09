// src/services/consultationService.js
import api from "./api";

export const consultationService = {
  /**
   * Start a new consultation (Clinician)
   */
  startConsultation: async (patientId) => {
    const response = await api.post("/consultation/start", { patientId });
    return response.data;
  },

  /**
   * Start a self-consultation (Patient)
   */
  startSelfConsultation: async () => {
    const response = await api.post("/consultation/self-start");
    return response.data;
  },

  /**
   * Get consultation by ID
   */
  getConsultation: async (consultationId) => {
    const response = await api.get(`/consultation/${consultationId}`);
    return response.data;
  },

  /**
   * Get all user's consultations
   */
  getMyConsultations: async () => {
    try {
      const response = await api.get("/consultation");
      return response.data;
    } catch (err) {
      return { consultations: [] };
    }
  },

  /**
   * Upload audio and process consultation
   * This is the main endpoint for submitting recorded audio
   */
  uploadAudioAndProcess: async (consultationId, audioBlob, duration) => {
    const formData = new FormData();
    formData.append("audio", audioBlob, "recording.webm");
    if (duration) {
      formData.append("duration", Math.round(duration));
    }

    const response = await api.post(
      `/consultation/${consultationId}/upload-audio`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data"
        },
        timeout: 300000 // 5 min timeout for upload + processing
      }
    );
    return response.data;
  },

  /**
   * Update consultation status
   */
  updateStatus: async (consultationId, status) => {
    const response = await api.patch(`/consultation/${consultationId}/status`, { status });
    return response.data;
  },

  /**
   * Poll consultation status until completed
   */
  pollUntilComplete: async (consultationId, onStatusChange, maxAttempts = 60) => {
    let attempts = 0;
    
    return new Promise((resolve, reject) => {
      const poll = async () => {
        try {
          const { consultation } = await consultationService.getConsultation(consultationId);
          
          if (onStatusChange) {
            onStatusChange(consultation.status);
          }

          if (consultation.status === "COMPLETED") {
            resolve(consultation);
          } else if (consultation.status === "FAILED") {
            reject(new Error(consultation.processing_error || "Processing failed"));
          } else if (attempts >= maxAttempts) {
            reject(new Error("Polling timeout"));
          } else {
            attempts++;
            setTimeout(poll, 3000); // Poll every 3 seconds
          }
        } catch (err) {
          reject(err);
        }
      };

      poll();
    });
  }
};

export default consultationService;