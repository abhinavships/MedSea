const { Storage } = require('@google-cloud/storage');
const path = require('path');

const storage = new Storage();
const bucketName = process.env.GCS_BUCKET_NAME || 'your-audio-bucket-name';
const bucket = storage.bucket(bucketName);

const uploadToGCS = async (fileBuffer, originalName, consultationId) => {
  try {
    const ext = path.extname(originalName) || '.webm';
    const fileName = `consultations/${consultationId}_${Date.now()}${ext}`;
    const file = bucket.file(fileName);

    await file.save(fileBuffer, {
      contentType: 'audio/webm',
      resumable: false,
    });

        // Make it public if needed, or just return the gs:// link
        // await file.makePublic(); 
        // const publicUrl = `https://storage.googleapis.com/${bucketName}/${fileName}`;

    const gcsUri = `gs://${bucketName}/${fileName}`;
    console.log(`[GCS] File uploaded to ${gcsUri}`);
    return gcsUri;
  } catch (error) {
    console.error('[GCS] Upload Error:', error);
    throw new Error('Failed to upload audio to Cloud Storage');
  }
};

module.exports = { uploadToGCS };