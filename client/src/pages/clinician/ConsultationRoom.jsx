import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MicrophoneIcon,
  StopIcon,
  ArrowLeftIcon,
  ClockIcon,
  UserIcon,
  DocumentTextIcon,
  SignalIcon,
  SignalSlashIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  PauseIcon,
  PlayIcon,
  SpeakerWaveIcon,
  CpuChipIcon
} from '@heroicons/react/24/outline';
import { MicrophoneIcon as MicrophoneSolidIcon } from '@heroicons/react/24/solid';
import { useConsultation } from '../../context/ConsultationContext';
import { useUI } from '../../context/UIContext';

export function ConsultationRoom() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { 
    activeConsultation, 
    transcript, 
    isRecording, 
    connectionStatus,
    mlProcessing,
    fetchConsultation,
    joinConsultation,
    startRecording,
    stopRecording,
    endConsultation,
    leaveConsultation,
    loading 
  } = useConsultation();
  const { showError, showSuccess } = useUI();
  
  const [elapsedTime, setElapsedTime] = useState(0);
  const [showEndConfirm, setShowEndConfirm] = useState(false);
  const [isEnding, setIsEnding] = useState(false);
  const transcriptRef = useRef(null);

  useEffect(() => {
    const loadConsultation = async () => {
      try {
        await fetchConsultation(id);
        joinConsultation(id);
      } catch (err) {
        showError(err.message);
        navigate('/clinician/consultations');
      }
    };
    loadConsultation();

    return () => {
      leaveConsultation();
    };
  }, [id]);

  // Timer
  useEffect(() => {
    if (!activeConsultation?.started_at || activeConsultation?.ended_at) return;

    const startTime = new Date(activeConsultation.started_at).getTime();
    
    const updateTimer = () => {
      const now = Date.now();
      setElapsedTime(Math.floor((now - startTime) / 1000));
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    
    return () => clearInterval(interval);
  }, [activeConsultation]);

  // Auto-scroll transcript
  useEffect(() => {
    if (transcriptRef.current) {
      transcriptRef.current.scrollTop = transcriptRef.current.scrollHeight;
    }
  }, [transcript]);

  const formatTime = (seconds) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hrs > 0) {
      return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleEndConsultation = async () => {
    setIsEnding(true);
    try {
      await endConsultation();
      showSuccess('Consultation ended. Processing with AI...');
      navigate(`/consultation/${id}`);
    } catch (err) {
      showError(err.message);
      setIsEnding(false);
    }
  };

  const toggleRecording = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  if (loading || !activeConsultation) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-white text-lg">Loading consultation...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-gray-900/80 backdrop-blur-xl border-b border-gray-700/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setShowEndConfirm(true)}
                className="p-2 text-gray-400 hover:text-white hover:bg-gray-700/50 rounded-lg transition-colors"
              >
                <ArrowLeftIcon className="w-5 h-5" />
              </button>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-bold">
                  {activeConsultation.patient_name?.split(' ').map(n => n[0]).join('') || '?'}
                </div>
                <div>
                  <h1 className="text-white font-semibold">
                    {activeConsultation.patient_name || 'Patient'}
                  </h1>
                  <p className="text-gray-400 text-sm">Consultation in Progress</p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-6">
              {/* Timer */}
              <div className="flex items-center gap-2 px-4 py-2 bg-gray-800/50 rounded-xl">
                <ClockIcon className="w-5 h-5 text-gray-400" />
                <span className="text-white font-mono text-lg">{formatTime(elapsedTime)}</span>
              </div>

              {/* Connection Status */}
              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm ${
                connectionStatus === 'connected' 
                  ? 'bg-green-500/20 text-green-400' 
                  : connectionStatus === 'error'
                  ? 'bg-red-500/20 text-red-400'
                  : 'bg-yellow-500/20 text-yellow-400'
              }`}>
                {connectionStatus === 'connected' ? (
                  <SignalIcon className="w-4 h-4" />
                ) : (
                  <SignalSlashIcon className="w-4 h-4" />
                )}
                {connectionStatus === 'connected' ? 'Connected' : connectionStatus === 'error' ? 'Error' : 'Connecting...'}
              </div>

              {/* End Button */}
              <button
                onClick={() => setShowEndConfirm(true)}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-xl transition-colors"
              >
                End Session
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="pt-24 pb-32 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Transcript Panel */}
          <div className="lg:col-span-2">
            <div className="bg-gray-800/50 backdrop-blur-sm rounded-3xl border border-gray-700/50 h-[calc(100vh-250px)] flex flex-col">
              <div className="p-4 border-b border-gray-700/50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <DocumentTextIcon className="w-5 h-5 text-primary-400" />
                  <h2 className="text-white font-semibold">Live Transcript</h2>
                </div>
                {isRecording && (
                  <span className="flex items-center gap-2 px-3 py-1 bg-red-500/20 text-red-400 rounded-full text-sm">
                    <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                    Recording
                  </span>
                )}
              </div>

              <div 
                ref={transcriptRef}
                className="flex-1 p-6 overflow-y-auto"
              >
                {transcript ? (
                  <div className="prose prose-invert max-w-none">
                    <p className="text-gray-300 leading-relaxed text-lg whitespace-pre-wrap">
                      {transcript}
                    </p>
                    {isRecording && (
                      <span className="inline-block w-2 h-5 bg-primary-500 animate-pulse ml-1" />
                    )}
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center">
                    <MicrophoneIcon className="w-16 h-16 text-gray-600 mb-4" />
                    <p className="text-gray-400 text-lg mb-2">
                      {isRecording ? 'Listening...' : 'No transcript yet'}
                    </p>
                    <p className="text-gray-500 text-sm">
                      {isRecording 
                        ? 'Speak clearly into your microphone'
                        : 'Start recording to begin transcription'}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Side Panel */}
          <div className="space-y-6">
            {/* Recording Controls */}
            <div className="bg-gray-800/50 backdrop-blur-sm rounded-3xl border border-gray-700/50 p-6">
              <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                <SpeakerWaveIcon className="w-5 h-5 text-primary-400" />
                Audio Controls
              </h3>

              <div className="flex flex-col items-center">
                <button
                  onClick={toggleRecording}
                  disabled={connectionStatus !== 'connected'}
                  className={`w-24 h-24 rounded-full flex items-center justify-center transition-all duration-300 ${
                    isRecording
                      ? 'bg-red-600 hover:bg-red-700 shadow-lg shadow-red-600/30'
                      : 'bg-primary-600 hover:bg-primary-700 shadow-lg shadow-primary-600/30'
                  } disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                  {isRecording ? (
                    <StopIcon className="w-10 h-10 text-white" />
                  ) : (
                    <MicrophoneSolidIcon className="w-10 h-10 text-white" />
                  )}
                </button>
                <p className="text-gray-400 mt-4 text-sm">
                  {isRecording ? 'Click to pause recording' : 'Click to start recording'}
                </p>
              </div>

              {/* Audio Level Indicator */}
              {isRecording && (
                <div className="mt-6">
                  <div className="flex items-center justify-center gap-1">
                    {[...Array(20)].map((_, i) => (
                      <div
                        key={i}
                        className="w-1 bg-primary-500 rounded-full animate-pulse"
                        style={{
                          height: `${Math.random() * 30 + 10}px`,
                          animationDelay: `${i * 0.05}s`
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Patient Info */}
            <div className="bg-gray-800/50 backdrop-blur-sm rounded-3xl border border-gray-700/50 p-6">
              <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                <UserIcon className="w-5 h-5 text-primary-400" />
                Patient Details
              </h3>

              <div className="space-y-3">
                <div>
                  <p className="text-gray-500 text-sm">Name</p>
                  <p className="text-white">{activeConsultation.patient_name || 'Unknown'}</p>
                </div>
                <div>
                  <p className="text-gray-500 text-sm">Consultation ID</p>
                  <p className="text-white font-mono text-sm">{id}</p>
                </div>
                <div>
                  <p className="text-gray-500 text-sm">Started At</p>
                  <p className="text-white">
                    {new Date(activeConsultation.started_at).toLocaleTimeString()}
                  </p>
                </div>
              </div>
            </div>

            {/* AI Processing Status */}
            {mlProcessing && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-purple-500/10 backdrop-blur-sm rounded-3xl border border-purple-500/30 p-6"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-500/20 rounded-xl">
                    <CpuChipIcon className="w-6 h-6 text-purple-400 animate-pulse" />
                  </div>
                  <div>
                    <h3 className="text-purple-300 font-semibold">AI Processing</h3>
                    <p className="text-purple-400/70 text-sm">Generating medical notes...</p>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </main>

      {/* End Confirmation Modal */}
      <AnimatePresence>
        {showEndConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => setShowEndConfirm(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-gray-800 rounded-3xl p-8 max-w-md w-full border border-gray-700"
            >
              <div className="text-center">
                <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <ExclamationTriangleIcon className="w-8 h-8 text-red-500" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">End Consultation?</h3>
                <p className="text-gray-400 mb-6">
                  This will stop recording and trigger AI processing to generate medical notes. 
                  This action cannot be undone.
                </p>

                <div className="flex gap-4">
                  <button
                    onClick={() => setShowEndConfirm(false)}
                    className="flex-1 py-3 px-4 bg-gray-700 text-white font-medium rounded-xl hover:bg-gray-600 transition-colors"
                  >
                    Continue Session
                  </button>
                  <button
                    onClick={handleEndConsultation}
                    disabled={isEnding}
                    className="flex-1 py-3 px-4 bg-red-600 text-white font-medium rounded-xl hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {isEnding ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Ending...
                      </>
                    ) : (
                      'End Session'
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}