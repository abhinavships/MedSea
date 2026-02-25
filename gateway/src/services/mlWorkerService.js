const axios = require("axios");
const FormData = require("form-data");

const ML_WORKER_URL = process.env.ML_WORKER_URL || "http://ml_worker:8000";

/**
 * Process audio with ML Worker
 * @param {Buffer} audioBuffer - Audio file buffer
 * @param {string} filename - Original filename
 * @param {string} useCase - 'general_practice' or 'patient_self_report'
 * @returns {Promise<Object>} ML processing results
 */
async function processAudioWithML(audioBuffer, filename, useCase = "general_practice") {
  const form = new FormData();
  
  // Append audio file
  form.append("audio_file", audioBuffer, {
    filename: filename || "audio.webm",
    contentType: "audio/webm"
  });
  
  // Append use case
  form.append("use_case", useCase);

  console.log(`[ML Worker] Processing audio (${audioBuffer.length} bytes) with use_case: ${useCase}`);

  try {
    const response = await axios.post(
      `${ML_WORKER_URL}/api/process-consultation`,
      form,
      {
        headers: {
          ...form.getHeaders()
        },
        timeout: 300000, // 5 min timeout for ML processing
        maxContentLength: Infinity,
        maxBodyLength: Infinity
      }
    );

    console.log("[ML Worker] Processing complete");
    return response.data;

  } catch (err) {
    console.error("[ML Worker] Error:", err.response?.data || err.message);
    
    // Return error response matching expected schema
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
        summary: "We encountered an issue processing your consultation. Please consult with a healthcare provider.",
        recommendations: []
      },
      error: err.message
    };
  }
}

/**
 * Check ML Worker health
 */
async function checkMLWorkerHealth() {
  try {
    const response = await axios.get(`${ML_WORKER_URL}/health`, { timeout: 5000 });
    return response.data;
  } catch (err) {
    return { status: "unhealthy", error: err.message };
  }
}

module.exports = {
  processAudioWithML,
  checkMLWorkerHealth
};