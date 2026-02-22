import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { patientService } from '../services/patientService';
import { useAuth } from './AuthContext';

const PatientContext = createContext(null);

export function PatientProvider({ children }) {
  const { isPatient } = useAuth();
  const [profile, setProfile] = useState(null);
  const [medicalHistory, setMedicalHistory] = useState([]);
  const [consultations, setConsultations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchProfile = useCallback(async () => {
    if (!isPatient) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const response = await patientService.getProfile();
      setProfile(response.profile);
      return response.profile;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [isPatient]);

  const updateProfile = useCallback(async (data) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await patientService.updateProfile(data);
      setProfile(response.profile);
      return response.profile;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchMedicalHistory = useCallback(async () => {
    if (!isPatient) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const response = await patientService.getMedicalHistory();
      setMedicalHistory(response.history || []);
      return response.history;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [isPatient]);

  const fetchConsultations = useCallback(async () => {
    if (!isPatient) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const response = await patientService.getConsultations();
      setConsultations(response.consultations || []);
      return response.consultations;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [isPatient]);

  const clearError = useCallback(() => setError(null), []);

  const reset = useCallback(() => {
    setProfile(null);
    setMedicalHistory([]);
    setConsultations([]);
    setError(null);
  }, []);

  const value = useMemo(() => ({
    profile,
    medicalHistory,
    consultations,
    loading,
    error,
    fetchProfile,
    updateProfile,
    fetchMedicalHistory,
    fetchConsultations,
    clearError,
    reset
  }), [
    profile, medicalHistory, consultations, loading, error,
    fetchProfile, updateProfile, fetchMedicalHistory, fetchConsultations, clearError, reset
  ]);

  return (
    <PatientContext.Provider value={value}>
      {children}
    </PatientContext.Provider>
  );
}

export function usePatient() {
  const context = useContext(PatientContext);
  if (!context) {
    throw new Error('usePatient must be used within a PatientProvider');
  }
  return context;
}