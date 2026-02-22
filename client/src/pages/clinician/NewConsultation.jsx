import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MagnifyingGlassIcon,
  UserPlusIcon,
  UserGroupIcon,
  ChevronRightIcon,
  CheckCircleIcon,
  XMarkIcon,
  CalendarIcon,
  ClockIcon
} from '@heroicons/react/24/outline';
import { useClinician } from '../../context/ClinicianContext';
import { useConsultation } from '../../context/ConsultationContext';
import { useUI } from '../../context/UIContext';
import { useDebounce } from '../../hooks/useDebounce';

export function NewConsultation() {
  const navigate = useNavigate();
  const location = useLocation();
  const { patients, searchResults, fetchPatients, searchPatients, clearSearchResults, loading: patientsLoading } = useClinician();
  const { startConsultation, loading: consultationLoading } = useConsultation();
  const { showError, showSuccess } = useUI();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [step, setStep] = useState(1);
  const [consultationType, setConsultationType] = useState('general');
  const [notes, setNotes] = useState('');
  
  const debouncedSearch = useDebounce(searchQuery, 300);

  useEffect(() => {
    fetchPatients().catch(err => showError(err.message));
  }, []);

  useEffect(() => {
    if (location.state?.selectedPatientId) {
      const patient = patients.find(p => p.id === location.state.selectedPatientId);
      if (patient) {
        setSelectedPatient(patient);
        setStep(2);
      }
    }
  }, [location.state, patients]);

  useEffect(() => {
    if (debouncedSearch.length >= 2) {
      searchPatients(debouncedSearch);
    } else {
      clearSearchResults();
    }
  }, [debouncedSearch]);

  const displayedPatients = searchQuery.length >= 2 ? searchResults : patients.slice(0, 10);

  const handleStartConsultation = async () => {
    if (!selectedPatient) {
      showError('Please select a patient');
      return;
    }

    try {
      const consultation = await startConsultation(selectedPatient.id);
      showSuccess('Consultation started successfully');
      navigate(`/room/${consultation.id}`);
    } catch (err) {
      showError(err.message);
    }
  };

  const consultationTypes = [
    { id: 'general', label: 'General Consultation', description: 'Standard medical consultation', duration: '15-30 min' },
    { id: 'followup', label: 'Follow-up Visit', description: 'Review previous treatment', duration: '10-15 min' },
    { id: 'specialist', label: 'Specialist Consultation', description: 'Detailed specialist review', duration: '30-45 min' },
    { id: 'emergency', label: 'Urgent Care', description: 'Immediate medical attention', duration: 'Variable' }
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Progress Steps */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex items-center justify-between">
          {[
            { num: 1, label: 'Select Patient' },
            { num: 2, label: 'Consultation Type' },
            { num: 3, label: 'Start Session' }
          ].map((s, index) => (
            <div key={s.num} className="flex items-center">
              <div className={`flex items-center gap-3 ${index !== 0 ? 'ml-4' : ''}`}>
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-colors ${
                  step >= s.num 
                    ? 'bg-primary-600 text-white' 
                    : 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
                }`}>
                  {step > s.num ? <CheckCircleIcon className="w-6 h-6" /> : s.num}
                </div>
                <span className={`hidden sm:block font-medium ${
                  step >= s.num ? 'text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400'
                }`}>
                  {s.label}
                </span>
              </div>
              {index < 2 && (
                <div className={`hidden sm:block w-16 lg:w-24 h-1 mx-4 rounded-full ${
                  step > s.num ? 'bg-primary-600' : 'bg-gray-200 dark:bg-gray-700'
                }`} />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Step Content */}
      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div
            key="step1"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            {/* Search */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Select a Patient</h2>
              
              <div className="relative">
                <MagnifyingGlassIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search patients by name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                />
              </div>
            </div>

            {/* Patient List */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
              <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                <h3 className="font-medium text-gray-700 dark:text-gray-300">
                  {searchQuery ? 'Search Results' : 'Recent Patients'}
                </h3>
              </div>

              <div className="max-h-96 overflow-y-auto divide-y divide-gray-200 dark:divide-gray-700">
                {patientsLoading ? (
                  <div className="p-8 text-center">
                    <div className="inline-block w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
                  </div>
                ) : displayedPatients.length === 0 ? (
                  <div className="p-8 text-center">
                    <UserGroupIcon className="w-12 h-12 mx-auto text-gray-300 dark:text-gray-600 mb-3" />
                    <p className="text-gray-500 dark:text-gray-400">
                      {searchQuery ? 'No patients found' : 'No recent patients'}
                    </p>
                  </div>
                ) : (
                  displayedPatients.map((patient) => (
                    <button
                      key={patient.id}
                      onClick={() => {
                        setSelectedPatient(patient);
                        setStep(2);
                      }}
                      className="w-full p-4 flex items-center gap-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors text-left"
                    >
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-bold flex-shrink-0">
                        {patient.first_name?.[0]}{patient.last_name?.[0]}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-gray-900 dark:text-white">
                          {patient.first_name} {patient.last_name}
                        </h4>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          DOB: {new Date(patient.date_of_birth).toLocaleDateString()} • {patient.consultation_count || 0} visits
                        </p>
                      </div>
                      <ChevronRightIcon className="w-5 h-5 text-gray-400" />
                    </button>
                  ))
                )}
              </div>
            </div>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div
            key="step2"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            {/* Selected Patient */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white text-lg font-bold">
                    {selectedPatient?.first_name?.[0]}{selectedPatient?.last_name?.[0]}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      {selectedPatient?.first_name} {selectedPatient?.last_name}
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Patient selected for consultation
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setSelectedPatient(null);
                    setStep(1);
                  }}
                  className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <XMarkIcon className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Consultation Type */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Consultation Type</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {consultationTypes.map((type) => (
                  <button
                    key={type.id}
                    onClick={() => setConsultationType(type.id)}
                    className={`p-4 rounded-xl border-2 text-left transition-all ${
                      consultationType === type.id
                        ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className={`font-medium ${
                          consultationType === type.id 
                            ? 'text-primary-700 dark:text-primary-400' 
                            : 'text-gray-900 dark:text-white'
                        }`}>
                          {type.label}
                        </h4>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{type.description}</p>
                      </div>
                      {consultationType === type.id && (
                        <CheckCircleIcon className="w-6 h-6 text-primary-600 dark:text-primary-400" />
                      )}
                    </div>
                    <div className="flex items-center gap-1 mt-3 text-sm text-gray-500 dark:text-gray-400">
                      <ClockIcon className="w-4 h-4" />
                      {type.duration}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Notes */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Initial Notes (Optional)</h2>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={4}
                placeholder="Add any initial notes or reason for visit..."
                className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none transition-all"
              />
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between">
              <button
                onClick={() => setStep(1)}
                className="px-6 py-3 text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors"
              >
                Back
              </button>
              <button
                onClick={() => setStep(3)}
                className="px-8 py-3 bg-primary-600 text-white font-medium rounded-xl hover:bg-primary-700 transition-colors"
              >
                Continue
              </button>
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div
            key="step3"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            {/* Summary */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">Consultation Summary</h2>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between py-3 border-b border-gray-200 dark:border-gray-700">
                  <span className="text-gray-500 dark:text-gray-400">Patient</span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {selectedPatient?.first_name} {selectedPatient?.last_name}
                  </span>
                </div>
                <div className="flex items-center justify-between py-3 border-b border-gray-200 dark:border-gray-700">
                  <span className="text-gray-500 dark:text-gray-400">Type</span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {consultationTypes.find(t => t.id === consultationType)?.label}
                  </span>
                </div>
                <div className="flex items-center justify-between py-3 border-b border-gray-200 dark:border-gray-700">
                  <span className="text-gray-500 dark:text-gray-400">Date & Time</span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {new Date().toLocaleString('en-US', {
                      weekday: 'long',
                      month: 'long',
                      day: 'numeric',
                      hour: 'numeric',
                      minute: '2-digit',
                      hour12: true
                    })}
                  </span>
                </div>
                {notes && (
                  <div className="py-3">
                    <span className="text-gray-500 dark:text-gray-400 block mb-2">Initial Notes</span>
                    <p className="text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-900 rounded-xl p-4">
                      {notes}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Info Box */}
            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-2xl border border-blue-200 dark:border-blue-800 p-6">
              <h3 className="font-medium text-blue-800 dark:text-blue-300 mb-2">Before you start</h3>
              <ul className="text-sm text-blue-700 dark:text-blue-400 space-y-2">
                <li className="flex items-start gap-2">
                  <CheckCircleIcon className="w-5 h-5 flex-shrink-0 mt-0.5" />
                  Audio recording will start automatically when you begin
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircleIcon className="w-5 h-5 flex-shrink-0 mt-0.5" />
                  Live transcription will be displayed in real-time
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircleIcon className="w-5 h-5 flex-shrink-0 mt-0.5" />
                  AI will generate medical notes after the session ends
                </li>
              </ul>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between">
              <button
                onClick={() => setStep(2)}
                className="px-6 py-3 text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors"
              >
                Back
              </button>
              <button
                onClick={handleStartConsultation}
                disabled={consultationLoading}
                className="px-8 py-3 bg-green-600 text-white font-medium rounded-xl hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {consultationLoading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Starting...
                  </>
                ) : (
                  <>
                    <CheckCircleIcon className="w-5 h-5" />
                    Start Consultation
                  </>
                )}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}