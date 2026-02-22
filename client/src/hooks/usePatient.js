import { useState, useCallback } from 'react';
import { patientService } from '../services/patientService';

export function usePatient() {
  const [profile, setProfile] = useState(null);
  const [medicalHistory, setMedicalHistory] = useState([]);
  const [consultations, setConsultations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // GET /patient/profile
  const fetchProfile = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await patientService.getProfile();
      setProfile(response.profile);
      return response.profile;
    } catch (err) {
      setError(err.message || 'Failed to fetch profile');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // PATCH /patient/profile
  const updateProfile = useCallback(async (data) => {
    setLoading(true);
    setError(null);
    try {
      const response = await patientService.updateProfile(data);
      setProfile(response.profile);
      return response.profile;
    } catch (err) {
      setError(err.message || 'Failed to update profile');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // GET /patient/history
  const fetchMedicalHistory = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await patientService.getMedicalHistory();
      setMedicalHistory(response.history || []);
      return response.history;
    } catch (err) {
      setError(err.message || 'Failed to fetch medical history');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // GET /patient/consultations
  const fetchConsultations = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await patientService.getConsultations();
      setConsultations(response.consultations || []);
      return response.consultations;
    } catch (err) {
      setError(err.message || 'Failed to fetch consultations');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    // State
    profile,
    medicalHistory,
    consultations,
    loading,
    error,
    // Actions
    fetchProfile,
    updateProfile,
    fetchMedicalHistory,
    fetchConsultations,
    clearError
  };
}

export default usePatient;