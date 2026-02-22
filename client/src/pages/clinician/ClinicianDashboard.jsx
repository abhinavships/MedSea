import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useClinician } from '../../context/ClinicianContext';
import {
  Users,
  FileText,
  Calendar,
  Clock,
  Plus,
  ArrowRight,
  TrendingUp,
  Activity,
  CheckCircle,
  AlertCircle,
  Stethoscope,
  ChevronRight,
  BarChart3,
  User
} from 'lucide-react';

export function ClinicianDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { patients, consultations, fetchPatients, fetchConsultations, loading } = useClinician();
  
  const [stats, setStats] = useState({
    totalPatients: 0,
    totalConsultations: 0,
    pendingReviews: 0,
    todayConsultations: 0
  });

  useEffect(() => {
    fetchPatients();
    fetchConsultations();
  }, [fetchPatients, fetchConsultations]);

  useEffect(() => {
    if (patients && consultations) {
      const today = new Date().toDateString();
      setStats({
        totalPatients: patients.length,
        totalConsultations: consultations.length,
        pendingReviews: consultations.filter(c => c.status === 'PENDING_REVIEW' || c.status === 'pending_review').length,
        todayConsultations: consultations.filter(c => new Date(c.created_at).toDateString() === today).length
      });
    }
  }, [patients, consultations]);

  const recentConsultations = consultations
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 5);

  const getStatusBadge = (status) => {
    const statusConfig = {
      'IN_PROGRESS': { bg: 'bg-blue-100', text: 'text-blue-700', label: 'In Progress' },
      'in_progress': { bg: 'bg-blue-100', text: 'text-blue-700', label: 'In Progress' },
      'PENDING_REVIEW': { bg: 'bg-amber-100', text: 'text-amber-700', label: 'Pending Review' },
      'pending_review': { bg: 'bg-amber-100', text: 'text-amber-700', label: 'Pending Review' },
      'COMPLETED': { bg: 'bg-emerald-100', text: 'text-emerald-700', label: 'Completed' },
      'completed': { bg: 'bg-emerald-100', text: 'text-emerald-700', label: 'Completed' }
    };
    const config = statusConfig[status] || statusConfig['PENDING_REVIEW'];
    return (
      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
        {config.label}
      </span>
    );
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-blue-600 via-blue-500 to-indigo-600 rounded-2xl p-6 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2" />
        
        <div className="relative z-10">
          <p className="text-blue-100 mb-1">{getGreeting()},</p>
          <h1 className="text-2xl font-bold mb-2">
            Dr. {user?.firstName || user?.email?.split('@')[0] || 'Doctor'}
          </h1>
          <p className="text-blue-100 text-sm mb-4">
            You have {stats.pendingReviews} consultations pending review
          </p>
          <button
            onClick={() => navigate('/new-consultation')}
            className="inline-flex items-center gap-2 px-4 py-2 bg-white text-blue-600 rounded-xl font-medium hover:bg-blue-50 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Start New Consultation
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-lg hover:border-blue-200 transition-all">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
            <span className="flex items-center gap-1 text-emerald-600 text-sm font-medium">
              <TrendingUp className="w-4 h-4" />
              +12%
            </span>
          </div>
          <p className="text-3xl font-bold text-slate-900">{stats.totalPatients}</p>
          <p className="text-slate-500 text-sm mt-1">Total Patients</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-lg hover:border-emerald-200 transition-all">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center">
              <FileText className="w-6 h-6 text-emerald-600" />
            </div>
            <span className="flex items-center gap-1 text-emerald-600 text-sm font-medium">
              <TrendingUp className="w-4 h-4" />
              +8%
            </span>
          </div>
          <p className="text-3xl font-bold text-slate-900">{stats.totalConsultations}</p>
          <p className="text-slate-500 text-sm mt-1">Total Consultations</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-lg hover:border-amber-200 transition-all">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
              <Clock className="w-6 h-6 text-amber-600" />
            </div>
            {stats.pendingReviews > 0 && (
              <span className="flex items-center gap-1 text-amber-600 text-sm font-medium">
                <AlertCircle className="w-4 h-4" />
                Action needed
              </span>
            )}
          </div>
          <p className="text-3xl font-bold text-slate-900">{stats.pendingReviews}</p>
          <p className="text-slate-500 text-sm mt-1">Pending Reviews</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 hover:shadow-lg hover:border-purple-200 transition-all">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
              <Calendar className="w-6 h-6 text-purple-600" />
            </div>
          </div>
          <p className="text-3xl font-bold text-slate-900">{stats.todayConsultations}</p>
          <p className="text-slate-500 text-sm mt-1">Today's Consultations</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent Consultations */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="flex items-center justify-between p-5 border-b border-slate-100">
            <h2 className="text-lg font-semibold text-slate-900">Recent Consultations</h2>
            <Link
              to="/clinician/consultations"
              className="text-blue-600 text-sm font-medium hover:text-blue-700 flex items-center gap-1"
            >
              View all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          
          <div className="divide-y divide-slate-100">
            {loading && recentConsultations.length === 0 ? (
              <div className="p-8 text-center">
                <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                <p className="text-slate-500">Loading consultations...</p>
              </div>
            ) : recentConsultations.length === 0 ? (
              <div className="p-8 text-center">
                <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <FileText className="w-6 h-6 text-slate-400" />
                </div>
                <p className="text-slate-500 mb-3">No consultations yet</p>
                <button
                  onClick={() => navigate('/new-consultation')}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700"
                >
                  <Plus className="w-4 h-4" />
                  Start First Consultation
                </button>
              </div>
            ) : (
              recentConsultations.map((consultation) => (
                <Link
                  key={consultation.id}
                  to={`/consultation/${consultation.id}`}
                  className="flex items-center justify-between p-4 hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center text-white font-semibold text-sm">
                      {consultation.patient_name?.[0] || 'P'}
                    </div>
                    <div>
                      <p className="font-medium text-slate-900">
                        {consultation.patient_name || 'Patient'}
                      </p>
                      <p className="text-sm text-slate-500">{formatDate(consultation.created_at)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {getStatusBadge(consultation.status)}
                    <ChevronRight className="w-5 h-5 text-slate-300" />
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>

        {/* Quick Actions & Stats */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Quick Actions</h2>
            <div className="space-y-3">
              <button
                onClick={() => navigate('/new-consultation')}
                className="w-full flex items-center gap-3 p-3 bg-blue-50 rounded-xl hover:bg-blue-100 transition-colors text-left"
              >
                <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                  <Stethoscope className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="font-medium text-slate-900">New Consultation</p>
                  <p className="text-xs text-slate-500">Start a patient consultation</p>
                </div>
              </button>
              
              <button
                onClick={() => navigate('/patients')}
                className="w-full flex items-center gap-3 p-3 bg-emerald-50 rounded-xl hover:bg-emerald-100 transition-colors text-left"
              >
                <div className="w-10 h-10 bg-emerald-600 rounded-lg flex items-center justify-center">
                  <Users className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="font-medium text-slate-900">View Patients</p>
                  <p className="text-xs text-slate-500">Manage patient records</p>
                </div>
              </button>
              
              <button
                onClick={() => navigate('/clinician/consultations')}
                className="w-full flex items-center gap-3 p-3 bg-purple-50 rounded-xl hover:bg-purple-100 transition-colors text-left"
              >
                <div className="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center">
                  <FileText className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="font-medium text-slate-900">All Consultations</p>
                  <p className="text-xs text-slate-500">Review consultation history</p>
                </div>
              </button>
            </div>
          </div>

          {/* Activity Summary */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">This Week</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-emerald-500 rounded-full" />
                  <span className="text-sm text-slate-600">Completed</span>
                </div>
                <span className="font-semibold text-slate-900">
                  {consultations.filter(c => c.status === 'COMPLETED' || c.status === 'completed').length}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-blue-500 rounded-full" />
                  <span className="text-sm text-slate-600">In Progress</span>
                </div>
                <span className="font-semibold text-slate-900">
                  {consultations.filter(c => c.status === 'IN_PROGRESS' || c.status === 'in_progress').length}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-amber-500 rounded-full" />
                  <span className="text-sm text-slate-600">Pending Review</span>
                </div>
                <span className="font-semibold text-slate-900">{stats.pendingReviews}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}