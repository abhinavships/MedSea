import apiClient from "./api.js";

export async function getRecords(params) {
  try { return await apiClient.get('/api/medical-records', { params }); } catch (err) { throw err; }
}

export async function createRecord(payload) {
  try {
    
    if (payload?.audio instanceof File) {
      const form = new FormData();
      Object.keys(payload).forEach(k => {
        if (k === 'audio') form.append('audio', payload.audio);
        else form.append(k, typeof payload[k] === 'object' ? JSON.stringify(payload[k]) : payload[k]);
      });
      
      // backend uses /api/medical-records - create endpoint expected on server
      return await apiClient.post('/api/medical-records', { body: form, headers: { /* fetch will set multipart boundary */ } });
    }
    return await apiClient.post('/api/medical-records', { body: payload });
  } catch (err) { throw err; }
}


let _recorder = null;

export async function startRecording() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('Recording not supported');
  if (_recorder && _recorder.media && _recorder.media.state === 'recording') return;
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const media = new MediaRecorder(stream);
  const chunks = [];
  media.ondataavailable = (e) => chunks.push(e.data);
  _recorder = { media, stream, chunks };
  media.start();
  return;
}

export async function stopRecording() {
  if (!_recorder) return null;
  const { media, stream, chunks } = _recorder;
  return new Promise((resolve, reject) => {
    try {
      media.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/webm' });
        const file = new File([blob], `conversation-${Date.now()}.webm`, { type: blob.type });
        const url = URL.createObjectURL(blob);
        // stop tracks
        try { stream.getTracks().forEach(t => t.stop()); } catch (e) {}
        _recorder = null;
        resolve({ file, url, blob });
      };
      media.stop();
    } catch (err) { reject(err); }
  });
}

export async function deleteRecord(id) {
  try { return await apiClient.del(`/api/records/${id}`); } catch (err) { throw err; }
}

export async function updateRecord(id, payload) {
  try { return await apiClient.put(`/api/records/${id}`, { body: payload }); } catch (err) { throw err; }
}

export default { getRecords, createRecord };
