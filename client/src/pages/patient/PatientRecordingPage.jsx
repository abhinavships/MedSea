import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "../../context/AuthContext";
import { useAudioRecorder } from "../../hooks/useAudioRecorder";
import { consultationService } from "../../services/consultationService";
import {
  Mic,
  MicOff,
  Square,
  Pause,
  Play,
  Loader2,
  AlertCircle,
  CheckCircle,
  Activity,
  FileText,
  Download,
  ArrowRight,
  Heart,
  RefreshCw,
  Upload
} from "lucide-react";

export function PatientRecordingPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    isRecording,
    isPaused,
    duration,
    formattedDuration,
    error: recorderError,
    audioBlob,
    startRecording,
    stopRecording,
    pauseRecording,
    resumeRecording,
    resetRecording
  } = useAudioRecorder();

  // State
  const [consultationId, setConsultationId] = useState(null);
  const [status, setStatus] = useState("idle"); // idle, recording, uploading, processing, completed, error
  const [processingMessage, setProcessingMessage] = useState("");
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);

  // Handle start recording
  const handleStartRecording = async () => {
    try {
      setError(null);
      setStatus("starting");

      // 1. Create consultation first
      const response = await consultationService.startSelfConsultation();
      setConsultationId(response.consultation.id);
      console.log("[Recording] Consultation created:", response.consultation.id);

      // 2. Start recording
      await startRecording();
      setStatus("recording");
    } catch (err) {
      console.error("[Recording] Start error:", err);
      setError(err.message || "Failed to start recording");
      setStatus("error");
    }
  };

  // Handle stop recording
  const handleStopRecording = () => {
    stopRecording();
    setStatus("stopped");
  };

  // Handle submit for processing
  const handleSubmitForProcessing = useCallback(async () => {
    if (!audioBlob || !consultationId) {
      setError("No recording available");
      return;
    }

    try {
      setStatus("uploading");
      setProcessingMessage("Uploading audio...");

      // Upload and process
      setProcessingMessage("Processing with AI...");
      setStatus("processing");

      const response = await consultationService.uploadAudioAndProcess(
        consultationId,
        audioBlob,
        duration
      );

      console.log("[Recording] Processing complete:", response);

      setResults(response.results);
      setStatus("completed");
    } catch (err) {
      console.error("[Recording] Processing error:", err);
      setError(err.message || "Failed to process recording");
      setStatus("error");
    }
  }, [audioBlob, consultationId, duration]);

  // Auto-submit when recording stops and we have audio
  useEffect(() => {
    if (status === "stopped" && audioBlob) {
      handleSubmitForProcessing();
    }
  }, [status, audioBlob, handleSubmitForProcessing]);

  // Handle retry
  const handleRetry = () => {
    resetRecording();
    setConsultationId(null);
    setStatus("idle");
    setResults(null);
    setError(null);
  };

  // Get status display
  const getStatusDisplay = () => {
    switch (status) {
      case "idle":
        return { text: "Ready to record", color: "text-slate-500", icon: Mic };
      case "starting":
        return { text: "Initializing...", color: "text-blue-500", icon: Loader2 };
      case "recording":
        return { text: "Recording...", color: "text-red-500", icon: Mic };
      case "stopped":
        return { text: "Recording stopped", color: "text-slate-500", icon: Square };
      case "uploading":
        return { text: "Uploading...", color: "text-blue-500", icon: Upload };
      case "processing":
        return { text: "Analyzing with AI...", color: "text-amber-500", icon: Loader2 };
      case "completed":
        return { text: "Analysis complete!", color: "text-emerald-500", icon: CheckCircle };
      case "error":
        return { text: "Error occurred", color: "text-red-500", icon: AlertCircle };
      default:
        return { text: status, color: "text-slate-500", icon: Mic };
    }
  };

  const statusDisplay = getStatusDisplay();
  const StatusIcon = statusDisplay.icon;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">
            Health Consultation
          </h1>
          <p className="text-slate-600">
            Describe your symptoms and we'll provide AI-powered health insights
          </p>
        </div>

        {/* Main Content */}
        {status !== "completed" ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden"
          >
            {/* Recording Visualization */}
            <div className="p-8 bg-gradient-to-br from-blue-500 to-indigo-600 text-white text-center relative overflow-hidden">
              {/* Pulse animation when recording */}
              {isRecording && !isPaused && (
                <div className="absolute inset-0 flex items-center justify-center">
                  {[...Array(3)].map((_, i) => (
                    <motion.div
                      key={i}
                      className="absolute w-32 h-32 border-4 border-white/30 rounded-full"
                      animate={{
                        scale: [1, 2, 2],
                        opacity: [0.5, 0.2, 0]
                      }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                        delay: i * 0.6
                      }}
                    />
                  ))}
                </div>
              )}

              <div className="relative z-10">
                {/* Microphone Icon */}
                <div
                  className={`w-24 h-24 mx-auto rounded-full flex items-center justify-center mb-4 ${
                    isRecording && !isPaused
                      ? "bg-red-500 animate-pulse"
                      : "bg-white/20"
                  }`}
                >
                  {isRecording && !isPaused ? (
                    <Mic className="w-12 h-12 text-white" />
                  ) : isPaused ? (
                    <Pause className="w-12 h-12 text-white" />
                  ) : (
                    <MicOff className="w-12 h-12 text-white/60" />
                  )}
                </div>

                {/* Duration */}
                <p className="text-4xl font-mono font-bold mb-2">{formattedDuration}</p>
                
                {/* Status */}
                <div className="flex items-center justify-center gap-2">
                  <StatusIcon
                    className={`w-4 h-4 ${statusDisplay.color} ${
                      ["starting", "uploading", "processing"].includes(status)
                        ? "animate-spin"
                        : ""
                    }`}
                  />
                  <span className={`text-sm font-medium ${statusDisplay.color}`}>
                    {processingMessage || statusDisplay.text}
                  </span>
                </div>
              </div>
            </div>

            {/* Controls */}
            <div className="p-6">
              {status === "processing" || status === "uploading" ? (
                <div className="text-center py-8">
                  <Loader2 className="w-12 h-12 text-blue-500 animate-spin mx-auto mb-4" />
                  <p className="text-slate-700 font-medium">
                    {processingMessage || "Processing your consultation..."}
                  </p>
                  <p className="text-slate-500 text-sm mt-2">
                    This may take up to a minute
                  </p>
                </div>
              ) : (
                <div className="flex items-center justify-center gap-4">
                  {!isRecording && status === "idle" ? (
                    <button
                      onClick={handleStartRecording}
                      className="flex items-center gap-3 px-8 py-4 bg-red-500 text-white rounded-2xl font-semibold hover:bg-red-600 transition-all shadow-lg shadow-red-500/30"
                    >
                      <Mic className="w-6 h-6" />
                      Start Recording
                    </button>
                  ) : isRecording ? (
                    <>
                      {/* Pause/Resume */}
                      <button
                        onClick={isPaused ? resumeRecording : pauseRecording}
                        className="p-4 bg-slate-100 text-slate-700 rounded-xl hover:bg-slate-200 transition-colors"
                      >
                        {isPaused ? (
                          <Play className="w-6 h-6" />
                        ) : (
                          <Pause className="w-6 h-6" />
                        )}
                      </button>

                      {/* Stop & Process */}
                      <button
                        onClick={handleStopRecording}
                        className="flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-2xl font-semibold hover:from-blue-600 hover:to-indigo-600 transition-all shadow-lg shadow-blue-500/30"
                      >
                        <Square className="w-5 h-5" />
                        Stop & Analyze
                      </button>
                    </>
                  ) : status === "error" ? (
                    <button
                      onClick={handleRetry}
                      className="flex items-center gap-3 px-8 py-4 bg-slate-600 text-white rounded-2xl font-semibold hover:bg-slate-700 transition-all"
                    >
                      <RefreshCw className="w-5 h-5" />
                      Try Again
                    </button>
                  ) : null}
                </div>
              )}

              {/* Error Display */}
              {(error || recorderError) && (
                <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-red-700">Error</p>
                    <p className="text-sm text-red-600">{error || recorderError}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Tips */}
            <div className="px-6 pb-6">
              <div className="bg-blue-50 rounded-xl p-4">
                <p className="text-sm font-medium text-blue-800 mb-2">
                  Tips for best results:
                </p>
                <ul className="text-sm text-blue-700 space-y-1">
                  <li>• Speak clearly and at a normal pace</li>
                  <li>• Describe your symptoms in detail</li>
                  <li>• Mention when symptoms started and their severity</li>
                  <li>• Include any medications you're currently taking</li>
                </ul>
              </div>
            </div>
          </motion.div>
        ) : (
          /* Results Display */
          <ConsultationResults
            results={results}
            consultationId={consultationId}
            onNewConsultation={handleRetry}
          />
        )}
      </div>
    </div>
  );
}

// Results Component
function ConsultationResults({ results, consultationId, onNewConsultation }) {
  const navigate = useNavigate();

  if (!results) return null;

  const { entities, diagnosis, soapNote, patientSummary, audioFileUrl } = results;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Success Header */}
      <div className="bg-emerald-500 rounded-2xl p-6 text-white text-center">
        <CheckCircle className="w-16 h-16 mx-auto mb-4" />
        <h2 className="text-2xl font-bold mb-2">Analysis Complete!</h2>
        <p className="text-emerald-100">Your health consultation has been analyzed</p>
      </div>

      {/* Patient Summary */}
      <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
            <Heart className="w-5 h-5 text-blue-600" />
          </div>
          <h3 className="text-lg font-semibold text-slate-900">Health Summary</h3>
        </div>
        <p className="text-slate-700 leading-relaxed">
          {patientSummary?.summary || "No summary available"}
        </p>

        {patientSummary?.recommendations?.length > 0 && (
          <div className="mt-4 pt-4 border-t border-slate-100">
            <p className="font-medium text-slate-900 mb-2">Recommendations:</p>
            <ul className="space-y-2">
              {patientSummary.recommendations.map((rec, idx) => (
                <li key={idx} className="flex items-start gap-2 text-slate-700">
                  <CheckCircle className="w-4 h-4 text-emerald-500 mt-1 flex-shrink-0" />
                  {rec}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Detected Symptoms */}
      {entities?.symptoms?.length > 0 && (
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center">
              <Activity className="w-5 h-5 text-amber-600" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900">Detected Symptoms</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {entities.symptoms.map((symptom, idx) => (
              <span
                key={idx}
                className="px-3 py-1.5 bg-amber-50 text-amber-700 rounded-lg text-sm font-medium"
              >
                {symptom}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Possible Conditions */}
      {diagnosis?.differential_diagnosis?.length > 0 && (
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
              <FileText className="w-5 h-5 text-purple-600" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900">Possible Conditions</h3>
          </div>
          <div className="space-y-3">
            {diagnosis.differential_diagnosis.map((condition, idx) => (
              <div key={idx} className="p-3 bg-purple-50 rounded-xl">
                <p className="font-medium text-purple-900">
                  {typeof condition === "string" ? condition : condition.name || condition.code}
                </p>
              </div>
            ))}
          </div>
          <p className="mt-4 text-sm text-slate-500 italic">
            Note: This is not a medical diagnosis. Please consult a healthcare professional.
          </p>
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-4">
        <button
          onClick={() => navigate(`/patient/consultations/${consultationId}`)}
          className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors"
        >
          View Full Report
          <ArrowRight className="w-5 h-5" />
        </button>
        <button
          onClick={onNewConsultation}
          className="flex-1 flex items-center justify-center gap-2 px-6 py-3 border-2 border-slate-200 text-slate-700 rounded-xl font-semibold hover:bg-slate-50 transition-colors"
        >
          New Consultation
        </button>
        {audioFileUrl && (
          <a
            href={audioFileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 px-6 py-3 bg-slate-100 text-slate-700 rounded-xl font-semibold hover:bg-slate-200 transition-colors"
          >
            <Download className="w-5 h-5" />
            Audio
          </a>
        )}
      </div>
    </motion.div>
  );
}

export default PatientRecordingPage;