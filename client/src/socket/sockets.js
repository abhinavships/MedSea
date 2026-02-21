import { io } from 'socket.io-client';

const SERVER_URL = 'YOUR_SERVER_URL'; 
const socket = io(SERVER_URL);

let mediaRecorder = null;
let chunks = [];
let stream = null;

export const startRecording = async () => {
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    mediaRecorder = new MediaRecorder(stream);
    
    mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };
    
    mediaRecorder.onstop = () => {
      const audioBlob = new Blob(chunks, { type: 'audio/webm' });
      // Send to your server URL via socket
      const formData = new FormData();
      formData.append('audio', audioBlob, 'recording.webm');
      socket.emit('audio-upload', formData); // Server listens for this event
      
      // Cleanup
      chunks = [];
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
        stream = null;
      }
    };
    
    mediaRecorder.start();
    return true; // Success
  } catch (error) {
    console.error('Start recording error:', error);
    return false;
  }
};

export const stopRecording = () => {
  if (mediaRecorder && mediaRecorder.state === 'recording') {
    mediaRecorder.stop();
    return true;
  }
  return false;
};

// Optional: Check if recording
export const isRecording = () => mediaRecorder?.state === 'recording';

export default socket;
