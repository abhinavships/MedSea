import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  DocumentTextIcon, 
  CalendarIcon, 
  UserIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  ArrowDownTrayIcon,
  EyeIcon,
  ClipboardDocumentListIcon,
  HeartIcon,
  BeakerIcon,
  DocumentArrowDownIcon
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid';
import { usePatient } from '../../context/PatientContext';
import { useUI } from '../../context/UIContext';

export function PatientMedicalHistory() {
  const { medicalHistory, fetchMedicalHistory, loading } = usePatient();
  const { showError } = useUI();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [expandedRecords, setExpandedRecords] = useState(new Set());
  const [sortOrder, setSortOrder] = useState('newest');

  useEffect(() => {
    fetchMedicalHistory().catch(err => showError(err.message));
  }, []);

  const toggleExpanded = (recordId) => {
    setExpandedRecords(prev => {
      const next = new Set(prev);
      if (next.has(recordId)) {
        next.delete(recordId);
      } else {
        next.add(recordId);
      }
      return next;
    });
  };

  const filteredHistory = medicalHistory
    .filter(record => {
      const matchesSearch = 
        record.diagnosis?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        record.clinician_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        record.symptoms?.some(s => s.toLowerCase().includes(searchQuery.toLowerCase()));
      
      if (filterType === 'all') return matchesSearch;
      return matchesSearch && record.record_type === filterType;
    })
    .sort((a, b) => {
      const dateA = new Date(a.created_at);
      const dateB = new Date(b.created_at);
      return sortOrder === 'newest' ? dateB - dateA : dateA - dateB;
    });

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getRecordTypeStyles = (type) => {
    const styles = {
      consultation: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
      lab_result: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
      prescription: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
      imaging: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
      default: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
    };
    return styles[type] || styles.default;
  };

  const getRecordIcon = (type) => {
    const icons = {
      consultation: ClipboardDocumentListIcon,
      lab_result: BeakerIcon,
      prescription: DocumentTextIcon,
      imaging: EyeIcon
    };
    return icons[type] || DocumentTextIcon;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Medical History
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            View and manage your complete medical records
          </p>
        </div>
        <button className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors">
          <ArrowDownTrayIcon className="w-5 h-5" />
          Export Records
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Records', value: medicalHistory.length, icon: DocumentTextIcon, color: 'blue' },
          { label: 'Consultations', value: medicalHistory.filter(r => r.record_type === 'consultation').length, icon: ClipboardDocumentListIcon, color: 'green' },
          { label: 'Lab Results', value: medicalHistory.filter(r => r.record_type === 'lab_result').length, icon: BeakerIcon, color: 'purple' },
          { label: 'This Year', value: medicalHistory.filter(r => new Date(r.created_at).getFullYear() === new Date().getFullYear()).length, icon: CalendarIcon, color: 'orange' }
        ].map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white dark:bg-gray-800 rounded-2xl p-5 border border-gray-200 dark:border-gray-700"
          >
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-xl bg-${stat.color}-100 dark:bg-${stat.color}-900/30`}>
                <stat.icon className={`w-6 h-6 text-${stat.color}-600 dark:text-${stat.color}-400`} />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">{stat.label}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-4">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search */}
          <div className="relative flex-1">
            <MagnifyingGlassIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search records, diagnoses, doctors..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
            />
          </div>

          {/* Type Filter */}
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            <option value="all">All Types</option>
            <option value="consultation">Consultations</option>
            <option value="lab_result">Lab Results</option>
            <option value="prescription">Prescriptions</option>
            <option value="imaging">Imaging</option>
          </select>

          {/* Sort */}
          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            className="px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
          </select>
        </div>
      </div>

      {/* Records List */}
      <div className="space-y-4">
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 animate-pulse">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-gray-200 dark:bg-gray-700 rounded-xl" />
                  <div className="flex-1 space-y-3">
                    <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded w-1/3" />
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-2/3" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : filteredHistory.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-16 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700"
          >
            <DocumentTextIcon className="w-16 h-16 mx-auto text-gray-300 dark:text-gray-600 mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              No Records Found
            </h3>
            <p className="text-gray-500 dark:text-gray-400 max-w-sm mx-auto">
              {searchQuery ? "No records match your search criteria" : "Your medical history will appear here after consultations"}
            </p>
          </motion.div>
        ) : (
          <AnimatePresence>
            {filteredHistory.map((record, index) => {
              const RecordIcon = getRecordIcon(record.record_type);
              const isExpanded = expandedRecords.has(record.id);
              
              return (
                <motion.div
                  key={record.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ delay: index * 0.05 }}
                  className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-lg transition-all duration-300"
                >
                  <button
                    onClick={() => toggleExpanded(record.id)}
                    className="w-full p-6 text-left"
                  >
                    <div className="flex items-start gap-4">
                      <div className={`p-3 rounded-xl ${getRecordTypeStyles(record.record_type)}`}>
                        <RecordIcon className="w-6 h-6" />
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <h3 className="font-semibold text-gray-900 dark:text-white">
                              {record.diagnosis || record.title || 'Medical Record'}
                            </h3>
                            <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-gray-500 dark:text-gray-400">
                              <span className="flex items-center gap-1">
                                <CalendarIcon className="w-4 h-4" />
                                {formatDate(record.created_at)}
                              </span>
                              {record.clinician_name && (
                                <span className="flex items-center gap-1">
                                  <UserIcon className="w-4 h-4" />
                                  Dr. {record.clinician_name}
                                </span>
                              )}
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-3">
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${getRecordTypeStyles(record.record_type)}`}>
                              {record.record_type?.replace('_', ' ') || 'Record'}
                            </span>
                            <ChevronDownIcon 
                              className={`w-5 h-5 text-gray-400 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`} 
                            />
                          </div>
                        </div>

                        {/* Symptoms Tags */}
                        {record.symptoms && record.symptoms.length > 0 && (
                          <div className="flex flex-wrap gap-2 mt-3">
                            {record.symptoms.slice(0, isExpanded ? undefined : 3).map((symptom, idx) => (
                              <span
                                key={idx}
                                className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-xs rounded-lg"
                              >
                                {symptom}
                              </span>
                            ))}
                            {!isExpanded && record.symptoms.length > 3 && (
                              <span className="px-2 py-1 text-gray-500 text-xs">
                                +{record.symptoms.length - 3} more
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </button>

                  {/* Expanded Content */}
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="border-t border-gray-200 dark:border-gray-700"
                      >
                        <div className="p-6 space-y-4">
                          {/* Summary */}
                          {record.summary && (
                            <div>
                              <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Summary</h4>
                              <p className="text-gray-600 dark:text-gray-400">{record.summary}</p>
                            </div>
                          )}

                          {/* Prescriptions */}
                          {record.prescriptions && record.prescriptions.length > 0 && (
                            <div>
                              <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Prescriptions</h4>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {record.prescriptions.map((prescription, idx) => (
                                  <div
                                    key={idx}
                                    className="p-3 bg-green-50 dark:bg-green-900/20 rounded-xl border border-green-200 dark:border-green-800"
                                  >
                                    <p className="font-medium text-green-800 dark:text-green-300">{prescription.medication}</p>
                                    <p className="text-sm text-green-600 dark:text-green-400">{prescription.dosage} - {prescription.frequency}</p>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Actions */}
                          <div className="flex flex-wrap gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                            <Link
                              to={`/consultation/${record.consultation_id}`}
                              className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors text-sm font-medium"
                            >
                              <EyeIcon className="w-4 h-4" />
                              View Full Record
                            </Link>
                            <button className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors text-sm font-medium">
                              <DocumentArrowDownIcon className="w-4 h-4" />
                              Download PDF
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
} 