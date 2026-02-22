// src/hooks/useConsultationRecording.js
import { useState, useRef, useCallback } from 'react';
import consultationService from '../services/consultationService';

export function useConsultationRecording() {
  const [consultationId, setConsultationId] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [status, setStatus] = useState('idle'); // idle, recording, processing, completed, error
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);
  const [duration, setDuration] = useState(0);

  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);

  const startSelfConsultation = async () => {
    try {
      setStatus('joining');
      const data = await consultationService.startSelfConsultation();
      setConsultationId(data.consultation.id);
      setStatus('joined');
      return data.consultation.id;
    } catch (err) {
      setError(err.response?.data?.error || err.message);
      setStatus('error');
      throw err;
    }
  };

  const startRecording = async () => {
    try {
      setError(null);
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      
      const mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mediaRecorder.start(250); // gather chunks every 250ms
      setIsRecording(true);
      setIsPaused(false);
      setStatus('recording');

      // Start duration timer
      timerRef.current = setInterval(() => {
        setDuration((prev) => prev + 1);
      }, 1000);

    } catch (err) {
      setError("Microphone access denied or error occurred.");
      setStatus('error');
    }
  };

  const pauseRecording = () => {
    if (mediaRecorderRef.current?.state === 'recording') {
      mediaRecorderRef.current.pause();
      setIsPaused(true);
      clearInterval(timerRef.current);
    }
  };

  const resumeRecording = () => {
    if (mediaRecorderRef.current?.state === 'paused') {
      mediaRecorderRef.current.resume();
      setIsPaused(false);
      timerRef.current = setInterval(() => {
        setDuration((prev) => prev + 1);
      }, 1000);
    }
  };

  const stopAndProcess = useCallback(async () => {
    if (!mediaRecorderRef.current) return;

    return new Promise((resolve) => {
      mediaRecorderRef.current.onstop = async () => {
        clearInterval(timerRef.current);
        setIsRecording(false);
        setStatus('processing');
        
        // Stop all microphone tracks
        if (streamRef.current) {
          streamRef.current.getTracks().forEach(track => track.stop());
        }

        const audioBlob = new Blob(chunksRef.current, { type: 'audio/webm' });
        
        try {
          // Send HTTP POST request
          const response = await consultationService.uploadAndProcessAudio(consultationId, audioBlob);
          setResults(response.results);
          setStatus('completed');
          resolve(response.results);
        } catch (err) {
          setError(err.response?.data?.error || "Error processing audio");
          setStatus('error');
        }
      };

      mediaRecorderRef.current.stop();
    });
  }, [consultationId]);

  const leaveConsultation = () => {
    setConsultationId(null);
    setResults(null);
    setStatus('idle');
    setDuration(0);
    setError(null);
  };

  const formatDuration = (seconds) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  return {
    consultationId,
    isRecording,
    isPaused,
    formattedDuration: formatDuration(duration),
    status,
    results,
    error,
    startSelfConsultation,
    startRecording,
    stopRecording: stopAndProcess,
    pauseRecording,
    resumeRecording,
    leaveConsultation
  };
}