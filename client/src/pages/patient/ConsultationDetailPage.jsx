import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { consultationService } from '../../services/consultationService';
import {
  ArrowLeft,
  Calendar,
  Clock,
  User,
  FileText,
  Activity,
  Heart,
  Download,
  Printer,
  Loader2,
  AlertCircle,
  CheckCircle,
  Play,
  Shield
} from 'lucide-react';

export function ConsultationDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [consultation, setConsultation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchConsultation = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await consultationService.getConsultationById(id);
        setConsultation(response.consultation || response);
      } catch (err) {
        console.error('Failed to fetch consultation:', err);
        setError(err.message || 'Failed to load consultation details');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchConsultation();
    }
  }, [id]);

  const handlePrint = () => {
    window.print();
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatTime = (dateString) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader2 className="w-10 h-10 text-teal-500 animate-spin mx-auto mb-4" />
          <p className="text-slate-600 dark:text-slate-400">Loading consultation...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="card p-8 text-center">
          <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-8 h-8 text-red-500" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
            Consultation Not Found
          </h2>
          <p className="text-slate-600 dark:text-slate-400 mb-6">
            {error}
          </p>
          <button
            onClick={() => navigate('/consultations')}
            className="px-6 py-3 bg-teal-500 hover:bg-teal-600 text-white font-medium rounded-xl transition-colors"
          >
            View All Consultations
          </button>
        </div>
      </div>
    );
  }

  if (!consultation) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="card p-8 text-center">
          <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
            <FileText className="w-8 h-8 text-slate-400" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
            No Data Available
          </h2>
          <p className="text-slate-600 dark:text-slate-400 mb-6">
            This consultation doesn't have any data yet.
          </p>
          <button
            onClick={() => navigate('/consultations')}
            className="px-6 py-3 bg-teal-500 hover:bg-teal-600 text-white font-medium rounded-xl transition-colors"
          >
            View All Consultations
          </button>
        </div>
      </div>
    );
  }

  const { entities, diagnosis, soapNote, patientSummary, transcription, audioFileUrl } = consultation;

  return (
    <div className="max-w-4xl mx-auto">
      {/* Print Styles */}
      <style>{`
        @media print {
          @page { size: A4; margin: 20mm; }
          body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          .no-print { display: none !important; }
          .card { box-shadow: none !important; border: 1px solid #e2e8f0 !important; }
        }
      `}</style>

      {/* Header */}
      <div className="mb-6 no-print">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors mb-4"
        >
          <ArrowLeft className="w-5 h-5" />
          Back
        </button>
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              Consultation Details
            </h1>
            <p className="mt-1 text-slate-600 dark:text-slate-400">
              {formatDate(consultation.createdAt || new Date())}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="p-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-xl transition-colors"
              title="Print report"
            >
              <Printer className="w-5 h-5 text-slate-600 dark:text-slate-400" />
            </button>
            {audioFileUrl && (
              <a
                href={audioFileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-xl transition-colors"
                title="Download audio"
              >
                <Download className="w-5 h-5 text-slate-600 dark:text-slate-400" />
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Status Badge */}
      <div className="card p-4 mb-6 flex items-center gap-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
          consultation.status === 'COMPLETED' 
            ? 'bg-emerald-100 dark:bg-emerald-900/30' 
            : 'bg-amber-100 dark:bg-amber-900/30'
        }`}>
          {consultation.status === 'COMPLETED' ? (
            <CheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          ) : (
            <Clock className="w-5 h-5 text-amber-600 dark:text-amber-400" />
          )}
        </div>
        <div>
          <p className="font-semibold text-slate-900 dark:text-white">
            {consultation.status === 'COMPLETED' ? 'Analysis Complete' : consultation.status}
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Consultation ID: {id.slice(0, 8).toUpperCase()}
          </p>
        </div>
      </div>

      {/* Transcription */}
      {transcription && (
        <div className="card p-6 mb-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-slate-100 dark:bg-slate-800 rounded-xl flex items-center justify-center">
              <FileText className="w-5 h-5 text-slate-600 dark:text-slate-400" />
            </div>
            <h2 className="font-semibold text-lg text-slate-900 dark:text-white">
              Transcription
            </h2>
          </div>
          <p className="text-slate-700 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl">
            {transcription}
          </p>
        </div>
      )}

      {/* Health Summary */}
      {patientSummary?.summary && (
        <div className="card p-6 mb-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-teal-100 dark:bg-teal-900/30 rounded-xl flex items-center justify-center">
              <Heart className="w-5 h-5 text-teal-600 dark:text-teal-400" />
            </div>
            <h2 className="font-semibold text-lg text-slate-900 dark:text-white">
              Health Summary
            </h2>
          </div>
          <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
            {patientSummary.summary}
          </p>
          
          {patientSummary.recommendations?.length > 0 && (
            <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-700">
              <p className="font-medium text-slate-900 dark:text-white mb-3">Recommendations</p>
              <ul className="space-y-2">
                {patientSummary.recommendations.map((rec, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-slate-600 dark:text-slate-400">
                    <CheckCircle className="w-4 h-4 text-teal-500 mt-0.5 flex-shrink-0" />
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Symptoms */}
      {entities?.symptoms?.length > 0 && (
        <div className="card p-6 mb-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-amber-100 dark:bg-amber-900/30 rounded-xl flex items-center justify-center">
              <Activity className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            </div>
            <h2 className="font-semibold text-lg text-slate-900 dark:text-white">
              Detected Symptoms
            </h2>
            <span className="px-2.5 py-1 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 text-xs font-bold rounded-full">
              {entities.symptoms.length}
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {entities.symptoms.map((symptom, idx) => (
              <span
                key={idx}
                className="px-4 py-2 bg-amber-50 dark:bg-amber-900/20 text-amber-800 dark:text-amber-200 rounded-lg text-sm font-medium border border-amber-200 dark:border-amber-800"
              >
                {typeof symptom === 'string' ? symptom : symptom.name || JSON.stringify(symptom)}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Diagnosis */}
      {diagnosis?.differential_diagnosis?.length > 0 && (
        <div className="card p-6 mb-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-xl flex items-center justify-center">
              <FileText className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            </div>
            <h2 className="font-semibold text-lg text-slate-900 dark:text-white">
              Differential Diagnosis
            </h2>
          </div>
          <div className="space-y-3">
            {diagnosis.differential_diagnosis.map((condition, idx) => (
              <div 
                key={idx} 
                className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-xl border border-purple-100 dark:border-purple-800"
              >
                <p className="font-semibold text-purple-900 dark:text-purple-100">
                  {typeof condition === 'string' ? condition : condition.name || condition.description || JSON.stringify(condition)}
                </p>
                {condition.icd10 && (
                  <p className="text-xs text-purple-600 dark:text-purple-400 mt-1 font-mono">
                    ICD-10: {condition.icd10}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SOAP Note */}
      {soapNote?.soap_note && (
        <div className="card p-6 mb-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-slate-100 dark:bg-slate-800 rounded-xl flex items-center justify-center">
              <FileText className="w-5 h-5 text-slate-600 dark:text-slate-400" />
            </div>
            <h2 className="font-semibold text-lg text-slate-900 dark:text-white">
              SOAP Clinical Note
            </h2>
          </div>
          <div className="space-y-4">
            {soapNote.soap_note.subjective && (
              <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
                <p className="font-semibold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
                  <span className="w-6 h-6 bg-blue-100 dark:bg-blue-900/30 rounded flex items-center justify-center text-blue-600 dark:text-blue-400 text-xs font-bold">S</span>
                  Subjective
                </p>
                <p className="text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                  {typeof soapNote.soap_note.subjective === 'string' 
                    ? soapNote.soap_note.subjective 
                    : JSON.stringify(soapNote.soap_note.subjective, null, 2)}
                </p>
              </div>
            )}
            {soapNote.soap_note.objective && (
              <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
                <p className="font-semibold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
                  <span className="w-6 h-6 bg-green-100 dark:bg-green-900/30 rounded flex items-center justify-center text-green-600 dark:text-green-400 text-xs font-bold">O</span>
                  Objective
                </p>
                <p className="text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                  {typeof soapNote.soap_note.objective === 'string' 
                    ? soapNote.soap_note.objective 
                    : JSON.stringify(soapNote.soap_note.objective, null, 2)}
                </p>
              </div>
            )}
            {soapNote.soap_note.assessment && (
              <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
                <p className="font-semibold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
                  <span className="w-6 h-6 bg-amber-100 dark:bg-amber-900/30 rounded flex items-center justify-center text-amber-600 dark:text-amber-400 text-xs font-bold">A</span>
                  Assessment
                </p>
                <p className="text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                  {typeof soapNote.soap_note.assessment === 'string' 
                    ? soapNote.soap_note.assessment 
                    : JSON.stringify(soapNote.soap_note.assessment, null, 2)}
                </p>
              </div>
            )}
            {soapNote.soap_note.plan && (
              <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
                <p className="font-semibold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
                  <span className="w-6 h-6 bg-purple-100 dark:bg-purple-900/30 rounded flex items-center justify-center text-purple-600 dark:text-purple-400 text-xs font-bold">P</span>
                  Plan
                </p>
                <p className="text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                  {typeof soapNote.soap_note.plan === 'string' 
                    ? soapNote.soap_note.plan 
                    : JSON.stringify(soapNote.soap_note.plan, null, 2)}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Disclaimer */}
      <div className="card p-4 mb-6">
        <div className="flex items-start gap-3">
          <Shield className="w-5 h-5 text-slate-400 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            <span className="font-semibold">Medical Disclaimer:</span> This report is AI-generated for informational purposes only. 
            It does not constitute medical advice. Always consult a qualified healthcare provider for diagnosis and treatment.
          </p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3 no-print">
        <button
          onClick={() => navigate('/record')}
          className="flex-1 px-6 py-3 bg-teal-500 hover:bg-teal-600 text-white font-medium rounded-xl transition-colors"
        >
          New Consultation
        </button>
        <button
          onClick={() => navigate('/consultations')}
          className="flex-1 px-6 py-3 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-medium rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
        >
          All Consultations
        </button>
      </div>
    </div>
  );
}

export default ConsultationDetailPage;