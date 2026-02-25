const { Storage } = require("@google-cloud/storage");
const path = require("path");
const { v4: uuidv4 } = require("uuid");

// Initialize GCP Storage
const storage = new Storage({
  projectId: process.env.GCP_PROJECT_ID
});

const bucketName = process.env.GCP_BUCKET_NAME || "cavista-audio-files";
const bucket = storage.bucket(bucketName);

/**
 * Upload audio file to GCP Cloud Storage
 * @param {Buffer} fileBuffer - Audio file buffer
 * @param {string} originalName - Original filename
 * @param {string} consultationId - Consultation ID for organizing files
 * @returns {Promise<{url: string, filename: string}>}
 */
async function uploadAudioToGCS(fileBuffer, originalName, consultationId) {
  const timestamp = Date.now();
  const extension = path.extname(originalName) || ".webm";
  const filename = `consultations/${consultationId}/${timestamp}_${uuidv4()}${extension}`;
  
  const file = bucket.file(filename);
  
  const stream = file.createWriteStream({
    metadata: {
      contentType: getContentType(extension),
      metadata: {
        consultationId,
        uploadedAt: new Date().toISOString()
      }
    },
    resumable: false
  });

  return new Promise((resolve, reject) => {
    stream.on("error", (err) => {
      console.error("[GCS] Upload error:", err);
      reject(new Error("Failed to upload audio file"));
    });

    stream.on("finish", async () => {
        try {
          await file.makePublic();
          const publicUrl = `https://storage.googleapis.com/${bucketName}/${filename}`;
          
          console.log(`[GCS] File uploaded: ${publicUrl}`);
          resolve({
            url: publicUrl,
            filename: filename
          });
        } catch (err) {
          console.log(`[GCS] makePublic failed, attempting signed URL`);
          
          try {
            const [signedUrl] = await file.getSignedUrl({
              action: "read",
              expires: Date.now() + 365 * 24 * 60 * 60 * 1000 // 1 year
            });
            
            console.log(`[GCS] File uploaded with signed URL`);
            resolve({
              url: signedUrl,
              filename: filename
            });
          } catch (signErr) {
            console.error("[GCS] Failed to generate signed URL:", signErr);
            reject(new Error("Storage permissions missing: Cannot make public or sign URL."));
          }
        }
      });

    stream.end(fileBuffer);
  });
}

/**
 * Delete audio file from GCP Cloud Storage
 * @param {string} filename - File path in bucket
 */
async function deleteAudioFromGCS(filename) {
  try {
    await bucket.file(filename).delete();
    console.log(`[GCS] File deleted: ${filename}`);
  } catch (err) {
    console.error(`[GCS] Delete error:`, err);
  }
}

/**
 * Get content type from extension
 */
function getContentType(extension) {
  const types = {
    ".webm": "audio/webm",
    ".wav": "audio/wav",
    ".mp3": "audio/mpeg",
    ".m4a": "audio/mp4",
    ".ogg": "audio/ogg"
  };
  return types[extension.toLowerCase()] || "audio/webm";
}

module.exports = {
  uploadAudioToGCS,
  deleteAudioFromGCS
};