import { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useAudioRecorder } from "../../hooks/useAudioRecorder";
import { consultationService } from "../../services/consultationService";
import {
  Mic,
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
  Printer,
  ChevronDown,
  ChevronUp,
  Calendar,
  User,
  Clock,
  Shield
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

  const [consultationId, setConsultationId] = useState(null);
  const [status, setStatus] = useState("idle");
  const [processingMessage, setProcessingMessage] = useState("");
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);

  const handleStartRecording = async () => {
    try {
      setError(null);
      setStatus("starting");

      const response = await consultationService.startSelfConsultation();
      setConsultationId(response.consultation.id);

      await startRecording();
      setStatus("recording");
    } catch (err) {
      console.error("[Recording] Start error:", err);
      setError(err.message || "Failed to start recording");
      setStatus("error");
    }
  };

  const handleStopRecording = () => {
    stopRecording();
    setStatus("stopped");
  };

  const handleSubmitForProcessing = useCallback(async () => {
    if (!audioBlob || !consultationId) {
      setError("No recording available");
      return;
    }

    try {
      setStatus("uploading");
      setProcessingMessage("Uploading your recording...");

      await new Promise(resolve => setTimeout(resolve, 500));

      setProcessingMessage("Analyzing with AI...");
      setStatus("processing");

      const response = await consultationService.uploadAudioAndProcess(
        consultationId,
        audioBlob,
        duration
      );

      setResults(response.results);
      setStatus("completed");
    } catch (err) {
      console.error("[Recording] Processing error:", err);
      setError(err.message || "Failed to process recording");
      setStatus("error");
    }
  }, [audioBlob, consultationId, duration]);

  useEffect(() => {
    if (status === "stopped" && audioBlob) {
      handleSubmitForProcessing();
    }
  }, [status, audioBlob, handleSubmitForProcessing]);

  const handleRetry = () => {
    resetRecording();
    setConsultationId(null);
    setStatus("idle");
    setResults(null);
    setError(null);
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8 no-print">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Health Consultation
        </h1>
        <p className="mt-1 text-slate-600 dark:text-slate-400">
          Describe your symptoms for AI-powered health insights
        </p>
      </div>

      {status !== "completed" ? (
        <div className="card overflow-hidden">
          <div className="relative bg-gradient-to-br from-teal-500 via-teal-600 to-teal-700 p-12 text-center">
            {/* Animated background rings */}
            {isRecording && !isPaused && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                {[...Array(4)].map((_, i) => (
                  <div
                    key={i}
                    className="absolute rounded-full border-2 border-white/10"
                    style={{
                      width: `${120 + i * 60}px`,
                      height: `${120 + i * 60}px`,
                      animation: `ping ${2 + i * 0.5}s cubic-bezier(0, 0, 0.2, 1) infinite`,
                      animationDelay: `${i * 0.3}s`
                    }}
                  />
                ))}
              </div>
            )}

            <div className="relative z-10">
              {/* Recording button with glow effect */}
              <div className="relative inline-block mb-6">
                <div
                  className={`
                    absolute inset-0 rounded-full transition-all duration-500
                    ${isRecording && !isPaused 
                      ? 'bg-red-500 blur-xl opacity-60 scale-110' 
                      : 'bg-white/20 blur-lg opacity-0'
                    }
                  `}
                />
                <div
                  className={`
                    relative w-28 h-28 mx-auto rounded-full flex items-center justify-center
                    transition-all duration-300 ease-out
                    ${isRecording && !isPaused 
                      ? 'bg-red-500 shadow-2xl shadow-red-500/50 scale-110' 
                      : 'bg-white/20 hover:bg-white/30 scale-100'
                    }
                  `}
                >
                  <Mic 
                    className={`
                      w-12 h-12 text-white transition-all duration-300
                      ${isRecording && !isPaused ? 'animate-pulse scale-110' : ''}
                    `} 
                  />
                </div>
              </div>

              <p className="text-5xl font-mono font-light text-white mb-4 tracking-wider">
                {formattedDuration}
              </p>

              <div className="flex items-center justify-center gap-2 text-white/90">
                {status === "processing" || status === "uploading" ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span className="text-sm font-medium">{processingMessage}</span>
                  </>
                ) : isRecording ? (
                  <>
                    <div className={`w-2.5 h-2.5 rounded-full ${isPaused ? 'bg-amber-400' : 'bg-red-400 animate-pulse'}`} />
                    <span className="text-sm font-medium">{isPaused ? 'Paused' : 'Recording in progress...'}</span>
                  </>
                ) : (
                  <span className="text-sm font-medium text-white/70">Tap to start recording</span>
                )}
              </div>
            </div>
          </div>

          <div className="p-8 bg-slate-50 dark:bg-slate-800/50">
            {status === "processing" || status === "uploading" ? (
              <div className="text-center py-6">
                <div className="relative inline-block mb-5">
                  <div className="absolute inset-0 bg-teal-500 rounded-full blur-lg opacity-30 animate-pulse" />
                  <div className="relative w-16 h-16 rounded-full bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center">
                    <Loader2 className="w-8 h-8 text-white animate-spin" />
                  </div>
                </div>
                <p className="font-semibold text-slate-900 dark:text-white text-lg">
                  {processingMessage}
                </p>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
                  Our AI is carefully analyzing your symptoms
                </p>
                <div className="mt-4 flex justify-center gap-1">
                  {[...Array(3)].map((_, i) => (
                    <div
                      key={i}
                      className="w-2 h-2 bg-teal-500 rounded-full animate-bounce"
                      style={{ animationDelay: `${i * 0.15}s` }}
                    />
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center gap-4">
                {!isRecording && status === "idle" ? (
                  <button
                    onClick={handleStartRecording}
                    className="group relative flex items-center gap-3 px-8 py-4 bg-teal-500 hover:bg-teal-600 text-white font-semibold rounded-2xl transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-teal-500/25"
                  >
                    <div className="absolute inset-0 rounded-2xl bg-teal-400 opacity-0 group-hover:opacity-20 transition-opacity" />
                    <Mic className="w-5 h-5" />
                    Start Recording
                  </button>
                ) : isRecording ? (
                  <>
                    <button
                      onClick={isPaused ? resumeRecording : pauseRecording}
                      className="group p-4 bg-white dark:bg-slate-700 border-2 border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-600 transition-all duration-300 hover:scale-105 hover:shadow-lg"
                    >
                      {isPaused ? <Play className="w-6 h-6" /> : <Pause className="w-6 h-6" />}
                    </button>
                    <button
                      onClick={handleStopRecording}
                      className="group relative flex items-center gap-3 px-8 py-4 bg-teal-500 hover:bg-teal-600 text-white font-semibold rounded-2xl transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-teal-500/25"
                    >
                      <Square className="w-5 h-5" />
                      Stop & Analyze
                    </button>
                  </>
                ) : status === "error" ? (
                  <button
                    onClick={handleRetry}
                    className="flex items-center gap-3 px-8 py-4 bg-slate-600 hover:bg-slate-700 text-white font-semibold rounded-2xl transition-all duration-300 hover:scale-105"
                  >
                    <RefreshCw className="w-5 h-5" />
                    Try Again
                  </button>
                ) : null}
              </div>
            )}

            {(error || recorderError) && (
              <div className="mt-6 p-5 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl flex items-start gap-4">
                <div className="w-10 h-10 bg-red-100 dark:bg-red-900/50 rounded-xl flex items-center justify-center flex-shrink-0">
                  <AlertCircle className="w-5 h-5 text-red-500" />
                </div>
                <div>
                  <p className="font-semibold text-red-700 dark:text-red-400">Recording Error</p>
                  <p className="text-sm text-red-600 dark:text-red-300 mt-1">{error || recorderError}</p>
                </div>
              </div>
            )}
          </div>

          <div className="p-6 border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 mb-3">
              For for best results
            </p>
            <ul className="text-sm text-slate-600 dark:text-slate-400 space-y-2">
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-teal-500 mt-0.5 flex-shrink-0" />
                <span>Speak clearly and at a normal pace</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-teal-500 mt-0.5 flex-shrink-0" />
                <span>Describe your symptoms, when they started, and their severity</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-teal-500 mt-0.5 flex-shrink-0" />
                <span>Mention any medications you're currently taking</span>
              </li>
            </ul>
          </div>
        </div>
      ) : (
        <ClinicalReport
          results={results}
          consultationId={consultationId}
          user={user}
          onNewConsultation={handleRetry}
        />
      )}
    </div>
  );
}

// Helper function to sanitize and render field values
function renderField(value) {
  if (value === null || value === undefined) {
    return "N/A";
  }
  
  if (typeof value === 'string') {
    return value.trim() || "N/A";
  }
  
  if (Array.isArray(value)) {
    if (value.length === 0) return "N/A";
    return value.map((item, idx) => {
      if (typeof item === 'string') return item;
      if (typeof item === 'object') {
        return item.name || item.description || item.value || JSON.stringify(item);
      }
      return String(item);
    }).join(", ");
  }
  
  if (typeof value === 'object') {
    // Flatten object into readable format
    const entries = Object.entries(value)
      .filter(([_, v]) => v !== null && v !== undefined && v !== '')
      .map(([key, v]) => {
        const label = key.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
        const val = typeof v === 'object' ? JSON.stringify(v) : String(v);
        return `${label}: ${val}`;
      });
    return entries.length > 0 ? entries.join('\n') : "N/A";
  }
  
  return String(value);
}

function ClinicalReport({ results, consultationId, user, onNewConsultation }) {
  const navigate = useNavigate();
  const reportRef = useRef(null);
  const [expandedSections, setExpandedSections] = useState({
    summary: true,
    symptoms: true,
    diagnosis: true,
    soap: true
  });

  if (!results) return null;

  const { entities, diagnosis, soapNote, patientSummary, audioFileUrl } = results;

  const toggleSection = (section) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const handlePrint = () => {
    window.print();
  };

  const formatDate = () => {
    return new Date().toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const hasSymptoms = entities?.symptoms?.length > 0;
  const hasDiagnosis = diagnosis?.differential_diagnosis?.length > 0;
  const hasSoapNote = soapNote?.soap_note;

  return (
    <div className="space-y-6" ref={reportRef}>
      {/* Print Styles */}
      <style>{`
        @media print {
          @page {
            size: A4;
            margin: 20mm;
          }
          body {
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .no-print {
            display: none !important;
          }
          .print-break {
            page-break-after: always;
          }
          .card {
            box-shadow: none !important;
            border: 1px solid #e2e8f0 !important;
          }
        }
      `}</style>

      {/* Success Banner - No Print */}
      <div className="card p-6 border-teal-200 dark:border-teal-800 bg-gradient-to-r from-teal-50 to-emerald-50 dark:from-teal-900/20 dark:to-emerald-900/20 no-print">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-teal-100 dark:bg-teal-900/50 rounded-xl flex items-center justify-center flex-shrink-0">
            <CheckCircle className="w-6 h-6 text-teal-600 dark:text-teal-400" />
          </div>
          <div className="flex-1">
            <h2 className="text-lg font-semibold text-teal-800 dark:text-teal-200">
              Analysis Complete
            </h2>
            <p className="text-sm text-teal-600 dark:text-teal-400 mt-1">
              Your clinical report has been generated. You can print or download it below.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="p-2.5 bg-teal-100 hover:bg-teal-200 dark:bg-teal-900/50 dark:hover:bg-teal-900 rounded-xl transition-colors"
              title="Print report"
            >
              <Printer className="w-5 h-5 text-teal-600 dark:text-teal-400" />
            </button>
            <button
              onClick={handlePrint}
              className="p-2.5 bg-teal-100 hover:bg-teal-200 dark:bg-teal-900/50 dark:hover:bg-teal-900 rounded-xl transition-colors"
              title="Download PDF"
            >
              <Download className="w-5 h-5 text-teal-600 dark:text-teal-400" />
            </button>
          </div>
        </div>
      </div>

      {/* Clinical Report Document */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
        {/* Report Header */}
        <div className="bg-gradient-to-r from-slate-800 to-slate-900 dark:from-slate-950 dark:to-black px-8 py-6 text-white">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="font-serif text-2xl font-bold tracking-tight">
                Clinical Consultation Report
              </h1>
              <p className="text-slate-300 text-sm mt-1">
                AI-Assisted Health Assessment
              </p>
            </div>
            <div className="text-right">
              <div className="text-xl font-bold text-teal-400">MediSea</div>
              <p className="text-xs text-slate-400 mt-1">Intelligent Healthcare Platform</p>
            </div>
          </div>
          
          {/* Patient & Report Info */}
          <div className="mt-6 pt-4 border-t border-slate-700 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-slate-400" />
              <div>
                <p className="text-slate-400 text-xs">Patient</p>
                <p className="font-medium">{user?.firstName} {user?.lastName || 'Patient'}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-slate-400" />
              <div>
                <p className="text-slate-400 text-xs">Date</p>
                <p className="font-medium">{new Date().toLocaleDateString()}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-slate-400" />
              <div>
                <p className="text-slate-400 text-xs">Time</p>
                <p className="font-medium">{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-slate-400" />
              <div>
                <p className="text-slate-400 text-xs">Report ID</p>
                <p className="font-medium font-mono text-xs">{consultationId?.slice(0, 8).toUpperCase()}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Report Body */}
        <div className="p-8 space-y-8">
          {/* Health Summary Section */}
          <section>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-teal-100 dark:bg-teal-900/30 rounded-xl flex items-center justify-center">
                <Heart className="w-5 h-5 text-teal-600 dark:text-teal-400" />
              </div>
              <h2 className="font-serif text-xl font-bold text-slate-900 dark:text-white">
                Health Summary
              </h2>
            </div>
            <div className="pl-13 ml-[52px]">
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed text-base">
                {patientSummary?.summary || "Your consultation has been recorded and analyzed. Please consult with a healthcare professional for personalized medical advice."}
              </p>
              
              {patientSummary?.recommendations?.length > 0 && (
                <div className="mt-6 p-5 bg-teal-50 dark:bg-teal-900/20 rounded-xl border border-teal-100 dark:border-teal-800">
                  <p className="font-semibold text-teal-800 dark:text-teal-200 mb-3 flex items-center gap-2">
                    <CheckCircle className="w-4 h-4" />
                    Recommendations
                  </p>
                  <ul className="space-y-2">
                    {patientSummary.recommendations.map((rec, idx) => (
                      <li key={idx} className="flex items-start gap-3 text-teal-700 dark:text-teal-300">
                        <span className="w-5 h-5 bg-teal-200 dark:bg-teal-800 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </section>

          {/* Detected Symptoms */}
          {hasSymptoms && (
            <section>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-amber-100 dark:bg-amber-900/30 rounded-xl flex items-center justify-center">
                  <Activity className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                </div>
                <h2 className="font-serif text-xl font-bold text-slate-900 dark:text-white">
                  Detected Symptoms
                </h2>
                <span className="px-2.5 py-1 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 text-xs font-bold rounded-full">
                  {entities.symptoms.length} identified
                </span>
              </div>
              <div className="pl-13 ml-[52px]">
                <div className="flex flex-wrap gap-2">
                  {entities.symptoms.map((symptom, idx) => (
                    <span
                      key={idx}
                      className="px-4 py-2 bg-amber-50 dark:bg-amber-900/20 text-amber-800 dark:text-amber-200 rounded-lg text-sm font-medium border border-amber-200 dark:border-amber-800"
                    >
                      {typeof symptom === 'string' ? symptom : renderField(symptom)}
                    </span>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* Differential Diagnosis */}
          {hasDiagnosis && (
            <section>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-xl flex items-center justify-center">
                  <FileText className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                </div>
                <h2 className="font-serif text-xl font-bold text-slate-900 dark:text-white">
                  Differential Diagnosis
                </h2>
              </div>
              <div className="pl-13 ml-[52px]">
                <div className="space-y-3">
                  {diagnosis.differential_diagnosis.map((condition, idx) => {
                    const conditionName = typeof condition === "string" 
                      ? condition 
                      : condition.name || condition.code || condition.description || renderField(condition);
                    
                    return (
                      <div 
                        key={idx} 
                        className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-xl border border-purple-100 dark:border-purple-800"
                      >
                        <div className="flex items-start gap-3">
                          <span className="w-6 h-6 bg-purple-200 dark:bg-purple-800 rounded-full flex items-center justify-center text-xs font-bold text-purple-800 dark:text-purple-200 flex-shrink-0">
                            {idx + 1}
                          </span>
                          <div>
                            <p className="font-semibold text-purple-900 dark:text-purple-100">
                              {conditionName}
                            </p>
                            {condition.icd10 && (
                              <p className="text-xs text-purple-600 dark:text-purple-400 mt-1 font-mono">
                                ICD-10: {condition.icd10}
                              </p>
                            )}
                            {condition.probability && (
                              <p className="text-xs text-purple-600 dark:text-purple-400 mt-1">
                                Probability: {condition.probability}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          )}

          {/* SOAP Note - Clinical Documentation */}
          {hasSoapNote && (
            <section className="print-break">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-slate-100 dark:bg-slate-800 rounded-xl flex items-center justify-center">
                  <FileText className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                </div>
                <h2 className="font-serif text-xl font-bold text-slate-900 dark:text-white">
                  SOAP Clinical Note
                </h2>
              </div>
              <div className="pl-13 ml-[52px]">
                <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
                  {/* Subjective */}
                  <div className="p-5 border-b border-slate-200 dark:border-slate-700">
                    <h3 className="font-serif font-bold text-lg text-slate-900 dark:text-white mb-2 flex items-center gap-2">
                      <span className="w-7 h-7 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center text-blue-600 dark:text-blue-400 text-sm font-bold">S</span>
                      Subjective
                    </h3>
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                      {renderField(soapNote.soap_note.subjective)}
                    </p>
                  </div>
                  
                  {/* Objective */}
                  <div className="p-5 border-b border-slate-200 dark:border-slate-700">
                    <h3 className="font-serif font-bold text-lg text-slate-900 dark:text-white mb-2 flex items-center gap-2">
                      <span className="w-7 h-7 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center text-green-600 dark:text-green-400 text-sm font-bold">O</span>
                      Objective
                    </h3>
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                      {renderField(soapNote.soap_note.objective)}
                    </p>
                  </div>
                  
                  {/* Assessment */}
                  <div className="p-5 border-b border-slate-200 dark:border-slate-700">
                    <h3 className="font-serif font-bold text-lg text-slate-900 dark:text-white mb-2 flex items-center gap-2">
                      <span className="w-7 h-7 bg-amber-100 dark:bg-amber-900/30 rounded-lg flex items-center justify-center text-amber-600 dark:text-amber-400 text-sm font-bold">A</span>
                      Assessment
                    </h3>
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                      {renderField(soapNote.soap_note.assessment)}
                    </p>
                  </div>
                  
                  {/* Plan */}
                  <div className="p-5">
                    <h3 className="font-serif font-bold text-lg text-slate-900 dark:text-white mb-2 flex items-center gap-2">
                      <span className="w-7 h-7 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center text-purple-600 dark:text-purple-400 text-sm font-bold">P</span>
                      Plan
                    </h3>
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                      {renderField(soapNote.soap_note.plan)}
                    </p>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* Disclaimer */}
          <section className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-700">
            <div className="flex items-start gap-3 p-4 bg-slate-100 dark:bg-slate-800 rounded-xl">
              <Shield className="w-5 h-5 text-slate-500 flex-shrink-0 mt-0.5" />
              <div className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                <p className="font-semibold text-slate-700 dark:text-slate-300 mb-1">Medical Disclaimer</p>
                <p>
                  This report is generated by an AI-assisted system and is intended for informational purposes only. 
                  It does not constitute medical advice, diagnosis, or treatment. Always seek the advice of a qualified 
                  healthcare provider with any questions you may have regarding a medical condition. Never disregard 
                  professional medical advice or delay in seeking it because of information contained in this report.
                </p>
              </div>
            </div>
          </section>

          {/* Report Footer */}
          <footer className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-700 text-center">
            <p className="text-xs text-slate-500 dark:text-slate-500">
              Generated by MediSea AI Health Platform • {formatDate()}
            </p>
            <p className="text-xs text-slate-400 dark:text-slate-600 mt-1">
              Report ID: {consultationId}
            </p>
          </footer>
        </div>
      </div>

      {/* Action Buttons - No Print */}
      <div className="flex flex-col sm:flex-row gap-3 no-print">
        <button
          onClick={() => navigate(`/consultation/${consultationId}`)}
          className="flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-teal-500 hover:bg-teal-600 text-white font-semibold rounded-xl transition-all duration-300 hover:scale-[1.02] hover:shadow-lg hover:shadow-teal-500/25"
        >
          View Full Details
          <ArrowRight className="w-5 h-5" />
        </button>
        <button
          onClick={onNewConsultation}
          className="flex-1 flex items-center justify-center gap-2 px-6 py-4 border-2 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-semibold rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-all duration-300 hover:scale-[1.02]"
        >
          <RefreshCw className="w-5 h-5" />
          New Consultation
        </button>
        {audioFileUrl && (
          <a
            href={audioFileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 px-6 py-4 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-all duration-300 hover:scale-[1.02]"
          >
            <Download className="w-5 h-5" />
            Audio
          </a>
        )}
      </div>
    </div>
  );
}

function formatDate() {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export default PatientRecordingPage;