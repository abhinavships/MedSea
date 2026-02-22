import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import {
  ArrowLeft,
  Calendar,
  Clock,
  User,
  FileText,
  Activity,
  Pill,
  AlertCircle,
  CheckCircle,
  Download,
  Play,
  MessageSquare,
  Stethoscope,
  Heart,
  Thermometer,
  Image as ImageIcon,
  ExternalLink
} from 'lucide-react';

const STATUS_CONFIG = {
  IN_PROGRESS: {
    label: 'In Progress',
    color: 'bg-blue-100 text-blue-700 border-blue-200',
    icon: Play
  },
  PENDING_REVIEW: {
    label: 'Pending Review',
    color: 'bg-amber-100 text-amber-700 border-amber-200',
    icon: Clock
  },
  COMPLETED: {
    label: 'Completed',
    color: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    icon: CheckCircle
  }
};

export function ConsultationDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [consultation, setConsultation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchConsultation = async () => {
      try {
        setLoading(true);
        const response = await api.get(`/consultations/${id}`);
        setConsultation(response.data);
      } catch (err) {
        setError(err.message || 'Failed to load consultation');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchConsultation();
    }
  }, [id]);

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
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-600">Loading consultation details...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-8 h-8 text-red-600" />
          </div>
          <h3 className="text-lg font-semibold text-slate-900 mb-2">Failed to load consultation</h3>
          <p className="text-slate-600 mb-4">{error}</p>
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Go Back
          </button>
        </div>
      </div>
    );
  }

  if (!consultation) {
    return null;
  }

  const statusConfig = STATUS_CONFIG[consultation.status] || STATUS_CONFIG.PENDING_REVIEW;
  const StatusIcon = statusConfig.icon;
  const isClinician = user?.role === 'CLINICIAN';

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Back
        </button>
        
        <div className="flex items-center gap-3">
          {isClinician && consultation.status !== 'COMPLETED' && (
            <Link
              to={`/room/${consultation.id}`}
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors font-medium"
            >
              <Play className="w-4 h-4" />
              Continue Session
            </Link>
          )}
          <button className="inline-flex items-center gap-2 px-4 py-2 border border-slate-200 text-slate-700 rounded-xl hover:bg-slate-50 transition-colors">
            <Download className="w-4 h-4" />
            Export PDF
          </button>
        </div>
      </div>

      {/* Main Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Status Banner */}
        <div className={`px-6 py-4 ${statusConfig.color.split(' ')[0]} border-b`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <StatusIcon className="w-5 h-5" />
              <span className="font-semibold">{statusConfig.label}</span>
            </div>
            <span className="text-sm opacity-75">
              ID: {consultation.id?.slice(0, 8)}...
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Date & Time */}
          <div className="flex flex-wrap items-center gap-6 mb-6 pb-6 border-b border-slate-100">
            <div className="flex items-center gap-2 text-slate-600">
              <Calendar className="w-5 h-5 text-slate-400" />
              <span>{formatDate(consultation.created_at)}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-600">
              <Clock className="w-5 h-5 text-slate-400" />
              <span>{formatTime(consultation.created_at)}</span>
            </div>
            {consultation.duration && (
              <div className="flex items-center gap-2 text-slate-600">
                <Activity className="w-5 h-5 text-slate-400" />
                <span>{consultation.duration} minutes</span>
              </div>
            )}
          </div>

          {/* Patient/Clinician Info */}
          <div className="grid md:grid-cols-2 gap-6 mb-6">
            <div className="bg-slate-50 rounded-xl p-4">
              <h4 className="text-sm font-semibold text-slate-500 mb-3 flex items-center gap-2">
                <User className="w-4 h-4" />
                {isClinician ? 'Patient' : 'Clinician'}
              </h4>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center text-white font-semibold">
                  {isClinician 
                    ? `${consultation.patient?.first_name?.[0] || ''}${consultation.patient?.last_name?.[0] || ''}`
                    : `${consultation.clinician?.first_name?.[0] || ''}${consultation.clinician?.last_name?.[0] || ''}`
                  }
                </div>
                <div>
                  <p className="font-semibold text-slate-900">
                    {isClinician 
                      ? `${consultation.patient?.first_name || ''} ${consultation.patient?.last_name || ''}`
                      : `Dr. ${consultation.clinician?.first_name || ''} ${consultation.clinician?.last_name || ''}`
                    }
                  </p>
                  {!isClinician && consultation.clinician?.specialization && (
                    <p className="text-sm text-blue-600">{consultation.clinician.specialization}</p>
                  )}
                </div>
              </div>
            </div>
            
            {consultation.chief_complaint && (
              <div className="bg-slate-50 rounded-xl p-4">
                <h4 className="text-sm font-semibold text-slate-500 mb-3 flex items-center gap-2">
                  <MessageSquare className="w-4 h-4" />
                  Chief Complaint
                </h4>
                <p className="text-slate-900">{consultation.chief_complaint}</p>
              </div>
            )}
          </div>

          {/* Symptoms */}
          {consultation.symptoms && consultation.symptoms.length > 0 && (
            <div className="mb-6">
              <h4 className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
                <Activity className="w-4 h-4 text-blue-600" />
                Reported Symptoms
              </h4>
              <div className="flex flex-wrap gap-2">
                {consultation.symptoms.map((symptom, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1.5 bg-blue-50 text-blue-700 rounded-lg text-sm font-medium"
                  >
                    {symptom}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Diagnosis */}
          {consultation.diagnosis && (
            <div className="mb-6 p-4 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl border border-emerald-200">
              <h4 className="text-sm font-semibold text-emerald-800 mb-2 flex items-center gap-2">
                <Stethoscope className="w-4 h-4" />
                Diagnosis
              </h4>
              <p className="text-emerald-900 font-medium">{consultation.diagnosis}</p>
            </div>
          )}

          {/* AI Analysis */}
          {consultation.ai_analysis && (
            <div className="mb-6 p-4 bg-gradient-to-r from-purple-50 to-indigo-50 rounded-xl border border-purple-200">
              <h4 className="text-sm font-semibold text-purple-800 mb-2 flex items-center gap-2">
                <Activity className="w-4 h-4" />
                AI-Assisted Analysis
              </h4>
              <p className="text-purple-900 text-sm leading-relaxed">{consultation.ai_analysis}</p>
            </div>
          )}

          {/* Prescriptions */}
          {consultation.prescriptions && consultation.prescriptions.length > 0 && (
            <div className="mb-6">
              <h4 className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
                <Pill className="w-4 h-4 text-emerald-600" />
                Prescriptions
              </h4>
              <div className="space-y-2">
                {consultation.prescriptions.map((prescription, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-3 bg-emerald-50 rounded-xl border border-emerald-100"
                  >
                    <div>
                      <p className="font-medium text-emerald-900">{prescription.name}</p>
                      <p className="text-sm text-emerald-700">{prescription.dosage} - {prescription.frequency}</p>
                    </div>
                    <span className="text-sm text-emerald-600">{prescription.duration}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Images */}
          {consultation.images && consultation.images.length > 0 && (
            <div className="mb-6">
              <h4 className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-purple-600" />
                Uploaded Images
              </h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {consultation.images.map((image, idx) => (
                  <div
                    key={idx}
                    className="relative aspect-square rounded-xl overflow-hidden bg-slate-100 group cursor-pointer"
                  >
                    <img
                      src={image.url}
                      alt={`Consultation image ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <ExternalLink className="w-6 h-6 text-white" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Clinical Notes */}
          {consultation.notes && (
            <div className="mb-6">
              <h4 className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
                <FileText className="w-4 h-4 text-slate-600" />
                Clinical Notes
              </h4>
              <div className="p-4 bg-slate-50 rounded-xl">
                <p className="text-slate-700 text-sm leading-relaxed whitespace-pre-wrap">
                  {consultation.notes}
                </p>
              </div>
            </div>
          )}

          {/* Follow-up */}
          {consultation.follow_up_date && (
            <div className="p-4 bg-amber-50 rounded-xl border border-amber-200">
              <h4 className="text-sm font-semibold text-amber-800 mb-1 flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                Follow-up Scheduled
              </h4>
              <p className="text-amber-900">{formatDate(consultation.follow_up_date)}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}