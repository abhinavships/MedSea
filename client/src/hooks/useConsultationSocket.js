import { useState, useEffect, useCallback, useRef } from 'react';
import socketService from '../services/socketService';

export function useConsultationSocket(consultationId) {
  const [connected, setConnected] = useState(false);
  const [joined, setJoined] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [mlStatus, setMlStatus] = useState(null);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;

    const init = async () => {
      if (!consultationId) return;

      try {
        await socketService.connect();
        if (!mountedRef.current) return;
        
        setConnected(true);
        await socketService.joinConsultation(consultationId);
        
        if (!mountedRef.current) return;
        setJoined(true);
      } catch (err) {
        if (mountedRef.current) {
          setError(err.message);
        }
      }
    };

    init();

    // Set up listeners
    const unsubscribers = [
      socketService.on('live_transcript', ({ transcript }) => {
        if (mountedRef.current) setTranscript(transcript);
      }),
      socketService.on('ml_processing', ({ status, step }) => {
        if (mountedRef.current) setMlStatus({ status, step });
      }),
      socketService.on('consultation_complete', ({ results }) => {
        if (mountedRef.current) {
          setResults(results);
          setMlStatus({ status: 'complete' });
        }
      }),
      socketService.on('error', ({ message }) => {
        if (mountedRef.current) setError(message);
      })
    ];

    return () => {
      mountedRef.current = false;
      if (consultationId) {
        socketService.leaveConsultation(consultationId);
      }
      unsubscribers.forEach(unsub => unsub?.());
    };
  }, [consultationId]);

  const sendAudio = useCallback((audioData) => {
    if (consultationId && connected) {
      socketService.sendAudioChunk(consultationId, audioData);
    }
  }, [consultationId, connected]);

  const endConsultation = useCallback(async () => {
    if (!consultationId) return;
    
    setMlStatus({ status: 'processing', step: 'Initializing...' });
    
    try {
      const result = await socketService.endConsultation(consultationId);
      return result;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, [consultationId]);

  return {
    connected,
    joined,
    transcript,
    mlStatus,
    results,
    error,
    sendAudio,
    endConsultation
  };
}