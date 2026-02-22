import React, { createContext, useContext, useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { io } from 'socket.io-client';
import { consultationService } from '../services/consultationService';
import { medicalRecordService } from '../services/medicalRecordService';
import { useAuth } from './AuthContext';

const ConsultationContext = createContext(null);

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:8080';

export function ConsultationProvider({ children }) {
  const { token, isAuthenticated } = useAuth();
  const [activeConsultation, setActiveConsultation] = useState(null);
  const [consultations, setConsultations] = useState([]);
  const [medicalRecord, setMedicalRecord] = useState(null);
  const [transcript, setTranscript] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState('disconnected');
  const [mlProcessing, setMlProcessing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const socketRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  // Initialize socket connection
  useEffect(() => {
    if (!isAuthenticated || !token) {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
      setConnectionStatus('disconnected');
      return;
    }

    socketRef.current = io(SOCKET_URL, {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000
    });

    socketRef.current.on('connect', () => {
      setConnectionStatus('connected');
      console.log('Socket connected');
    });

    socketRef.current.on('disconnect', () => {
      setConnectionStatus('disconnected');
      console.log('Socket disconnected');
    });

    socketRef.current.on('connect_error', (err) => {
      setConnectionStatus('error');
      console.error('Socket connection error:', err);
    });

    socketRef.current.on('consultation_joined', (data) => {
      console.log('Joined consultation:', data);
    });

    socketRef.current.on('live_transcript', (data) => {
      setTranscript(data.transcript);
    });

    socketRef.current.on('ml_processing', (data) => {
      setMlProcessing(data.status === 'started');
    });

    socketRef.current.on('consultation_complete', (data) => {
      setMlProcessing(false);
      setMedicalRecord(prev => ({
        ...prev,
        ...data.results
      }));
    });

    socketRef.current.on('error', (data) => {
      setError(data.message);
    });

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    };
  }, [isAuthenticated, token]);

  const fetchConsultations = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await consultationService.getMyConsultations();
      setConsultations(response.consultations || []);
      return response.consultations;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchConsultation = useCallback(async (consultationId) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await consultationService.getConsultation(consultationId);
      setActiveConsultation(response.consultation);
      return response.consultation;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const startConsultation = useCallback(async (patientId) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await consultationService.startConsultation(patientId);
      setActiveConsultation(response.consultation);
      
      // Join socket room
      if (socketRef.current) {
        socketRef.current.emit('start_consultation', { 
          consultationId: response.consultation.id 
        });
      }
      
      return response.consultation;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const joinConsultation = useCallback((consultationId) => {
    if (socketRef.current && connectionStatus === 'connected') {
      socketRef.current.emit('start_consultation', { consultationId });
    }
  }, [connectionStatus]);

  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      mediaRecorderRef.current = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus'
      });
      
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0 && socketRef.current && activeConsultation) {
          audioChunksRef.current.push(event.data);
          
          // Send audio chunk via socket
          const reader = new FileReader();
          reader.onloadend = () => {
            socketRef.current.emit('audio_data', {
              consultationId: activeConsultation.id,
              chunk: reader.result,
              timestamp: Date.now()
            });
          };
          reader.readAsArrayBuffer(event.data);
        }
      };

      mediaRecorderRef.current.start(1000); // Send chunks every second
      setIsRecording(true);
    } catch (err) {
      setError('Failed to start recording: ' + err.message);
    }
  }, [activeConsultation]);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
      setIsRecording(false);
    }
  }, [isRecording]);

  const updateTranscript = useCallback((newTranscript) => {
    if (socketRef.current && activeConsultation) {
      socketRef.current.emit('transcript_update', {
        consultationId: activeConsultation.id,
        partialTranscript: newTranscript
      });
    }
    setTranscript(newTranscript);
  }, [activeConsultation]);

  const endConsultation = useCallback(async () => {
    if (!activeConsultation) return;
    
    setLoading(true);
    setError(null);
    
    try {
      stopRecording();
      
      if (socketRef.current) {
        socketRef.current.emit('end_consultation', {
          consultationId: activeConsultation.id
        });
      }
      
      const response = await consultationService.endConsultation(activeConsultation.id);
      setActiveConsultation(response.consultation);
      
      return response.consultation;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [activeConsultation, stopRecording]);

  const leaveConsultation = useCallback(() => {
    if (socketRef.current && activeConsultation) {
      socketRef.current.emit('leave_consultation', {
        consultationId: activeConsultation.id
      });
    }
    stopRecording();
    setActiveConsultation(null);
    setTranscript('');
    setMedicalRecord(null);
  }, [activeConsultation, stopRecording]);

  const fetchMedicalRecord = useCallback(async (consultationId) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await medicalRecordService.getMedicalRecord(consultationId);
      setMedicalRecord(response.record);
      return response.record;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const signOffRecord = useCallback(async (consultationId) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await medicalRecordService.signOff(consultationId);
      setMedicalRecord(response.record);
      return response.record;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const clearError = useCallback(() => setError(null), []);

  const reset = useCallback(() => {
    leaveConsultation();
    setConsultations([]);
    setError(null);
  }, [leaveConsultation]);

  const value = useMemo(() => ({
    activeConsultation,
    consultations,
    medicalRecord,
    transcript,
    isRecording,
    connectionStatus,
    mlProcessing,
    loading,
    error,
    fetchConsultations,
    fetchConsultation,
    startConsultation,
    joinConsultation,
    startRecording,
    stopRecording,
    updateTranscript,
    endConsultation,
    leaveConsultation,
    fetchMedicalRecord,
    signOffRecord,
    clearError,
    reset
  }), [
    activeConsultation, consultations, medicalRecord, transcript,
    isRecording, connectionStatus, mlProcessing, loading, error,
    fetchConsultations, fetchConsultation, startConsultation, joinConsultation,
    startRecording, stopRecording, updateTranscript, endConsultation,
    leaveConsultation, fetchMedicalRecord, signOffRecord, clearError, reset
  ]);

  return (
    <ConsultationContext.Provider value={value}>
      {children}
    </ConsultationContext.Provider>
  );
}

export function useConsultation() {
  const context = useContext(ConsultationContext);
  if (!context) {
    throw new Error('useConsultation must be used within a ConsultationProvider');
  }
  return context;
}