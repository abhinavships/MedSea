import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MagnifyingGlassIcon,
  ChatBubbleLeftRightIcon,
  CalendarIcon,
  ClockIcon,
  ChevronRightIcon,
  PlusIcon,
  FunnelIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
  PlayCircleIcon,
  DocumentTextIcon
} from '@heroicons/react/24/outline';
import { useClinician } from '../../context/ClinicianContext';
import { useUI } from '../../context/UIContext';

export function ClinicianConsultations() {
  const navigate = useNavigate();
  const { consultations, fetchConsultations, loading } = useClinician();
  const { showError } = useUI();
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchConsultations().catch(err => showError(err.message));
  }, []);

  const statuses = [
    { id: 'all', label: 'All', count: consultations.length },
    { id: 'IN_PROGRESS', label: 'In Progress', count: consultations.filter(c => c.status === 'IN_PROGRESS').length },
    { id: 'PENDING_REVIEW', label: 'Pending Review', count: consultations.filter(c => c.status === 'PENDING_REVIEW').length },
    { id: 'COMPLETED', label: 'Completed', count: consultations.filter(c => c.status === 'COMPLETED').length }
  ];

  const filteredConsultations = consultations
    .filter(consultation => {
      const matchesStatus = statusFilter === 'all' || consultation.status === statusFilter;
      const matchesSearch = 
        consultation.patient_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        consultation.diagnosis?.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesStatus && matchesSearch;
    })
    .sort((a, b) => new Date(b.started_at) - new Date(a.started_at));

  const getStatusConfig = (status) => {
    const configs = {
      IN_PROGRESS: {
        label: 'In Progress',
        icon: PlayCircleIcon,
        className: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
      },
      PENDING_REVIEW: {
        label: 'Pending Review',
        icon: ExclamationCircleIcon,
        className: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
      },
      COMPLETED: {
        label: 'Completed',
        icon: CheckCircleIcon,
        className: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
      }
    };
    return configs[status] || configs.PENDING_REVIEW;
  };

  const formatDateTime = (dateString) => {
    return new Date(dateString).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const getDuration = (startedAt, endedAt) => {
    if (!endedAt) return 'Ongoing';
    const start = new Date(startedAt);
    const end = new Date(endedAt);
    const diff = Math.round((end - start) / (1000 * 60));
    return `${diff} min`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Consultations</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            View and manage all your consultation sessions
          </p>
        </div>
        <Link
          to="/new-consultation"
          className="inline-flex items-center gap-2 px-6 py-3 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-all shadow-lg shadow-primary-600/25 font-medium"
        >
          <PlusIcon className="w-5 h-5" />
          New Consultation
        </Link>
      </div>

      {/* Status Tabs */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-2">
        <div className="flex overflow-x-auto gap-2">
          {statuses.map(status => (
            <button
              key={status.id}
              onClick={() => setStatusFilter(status.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm whitespace-nowrap transition-all ${
                statusFilter === status.id
                  ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              {status.label}
              <span className={`px-2 py-0.5 rounded-full text-xs ${
                statusFilter === status.id
                  ? 'bg-primary-200 dark:bg-primary-800 text-primary-800 dark:text-primary-300'
                  : 'bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300'
              }`}>
                {status.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <MagnifyingGlassIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type="text"
          placeholder="Search by patient name or diagnosis..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-12 pr-4 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
        />
      </div>

      {/* Consultations List */}
      <div className="space-y-4">
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 animate-pulse">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gray-200 dark:bg-gray-700 rounded-xl" />
                  <div className="flex-1 space-y-2">
                    <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded w-1/3" />
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : filteredConsultations.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-16 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700"
          >
            <ChatBubbleLeftRightIcon className="w-16 h-16 mx-auto text-gray-300 dark:text-gray-600 mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              No Consultations Found
            </h3>
            <p className="text-gray-500 dark:text-gray-400 max-w-sm mx-auto mb-6">
              {searchQuery || statusFilter !== 'all' 
                ? 'Try adjusting your filters' 
                : 'Start your first consultation to see it here'}
            </p>
            <Link
              to="/new-consultation"
              className="inline-flex items-center gap-2 px-6 py-3 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors"
            >
              <PlusIcon className="w-5 h-5" />
              Start Consultation
            </Link>
          </motion.div>
        ) : (
          <AnimatePresence mode="popLayout">
            {filteredConsultations.map((consultation, index) => {
              const statusConfig = getStatusConfig(consultation.status);
              const StatusIcon = statusConfig.icon;
              
              return (
                <motion.div
                  key={consultation.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ delay: index * 0.05 }}
                  className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 hover:shadow-lg transition-all"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                    {/* Patient Info */}
                    <div className="flex items-center gap-4 flex-1">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-bold">
                        {consultation.patient_name?.split(' ').map(n => n[0]).join('') || '?'}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-semibold text-gray-900 dark:text-white truncate">
                          {consultation.patient_name || 'Unknown Patient'}
                        </h3>
                        <div className="flex flex-wrap items-center gap-3 text-sm text-gray-500 dark:text-gray-400 mt-1">
                          <span className="flex items-center gap-1">
                            <CalendarIcon className="w-4 h-4" />
                            {formatDateTime(consultation.started_at)}
                          </span>
                          <span className="flex items-center gap-1">
                            <ClockIcon className="w-4 h-4" />
                            {getDuration(consultation.started_at, consultation.ended_at)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Status & Actions */}
                    <div className="flex items-center gap-4">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium ${statusConfig.className}`}>
                        <StatusIcon className="w-4 h-4" />
                        {statusConfig.label}
                      </span>

                      {consultation.status === 'IN_PROGRESS' ? (
                        <Link
                          to={`/room/${consultation.id}`}
                          className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors text-sm font-medium"
                        >
                          <PlayCircleIcon className="w-5 h-5" />
                          Continue
                        </Link>
                      ) : consultation.status === 'PENDING_REVIEW' ? (
                        <Link
                          to={`/consultation/${consultation.id}`}
                          className="inline-flex items-center gap-2 px-4 py-2 bg-amber-600 text-white rounded-xl hover:bg-amber-700 transition-colors text-sm font-medium"
                        >
                          <DocumentTextIcon className="w-5 h-5" />
                          Review
                        </Link>
                      ) : (
                        <Link
                          to={`/consultation/${consultation.id}`}
                          className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors text-sm font-medium"
                        >
                          View Details
                          <ChevronRightIcon className="w-4 h-4" />
                        </Link>
                      )}
                    </div>
                  </div>

                  {/* Diagnosis Preview */}
                  {consultation.diagnosis && (
                    <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        <span className="font-medium text-gray-700 dark:text-gray-300">Diagnosis: </span>
                        {consultation.diagnosis}
                      </p>
                    </div>
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}