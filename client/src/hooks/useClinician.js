import { useState, useCallback } from 'react';
import { clinicianService } from '../services/clinicianService';

export function useClinician() {
  const [profile, setProfile] = useState(null);
  const [patients, setPatients] = useState([]);
  const [consultations, setConsultations] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // GET /clinician/profile
  const fetchProfile = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await clinicianService.getProfile();
      setProfile(response.profile);
      return response.profile;
    } catch (err) {
      setError(err.message || 'Failed to fetch profile');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // PATCH /clinician/profile
  const updateProfile = useCallback(async (data) => {
    setLoading(true);
    setError(null);
    try {
      const response = await clinicianService.updateProfile(data);
      setProfile(response.profile);
      return response.profile;
    } catch (err) {
      setError(err.message || 'Failed to update profile');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // GET /clinician/patients
  const fetchPatients = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await clinicianService.getPatients();
      setPatients(response.patients || []);
      return response.patients;
    } catch (err) {
      setError(err.message || 'Failed to fetch patients');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // GET /clinician/patients/search?query=
  const searchPatients = useCallback(async (query) => {
    if (!query || query.length < 2) {
      setSearchResults([]);
      return [];
    }
    
    setLoading(true);
    setError(null);
    try {
      const response = await clinicianService.searchPatients(query);
      setSearchResults(response.patients || []);
      return response.patients;
    } catch (err) {
      setError(err.message || 'Failed to search patients');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // GET /clinician/consultations
  const fetchConsultations = useCallback(async (status = null) => {
    setLoading(true);
    setError(null);
    try {
      const response = await clinicianService.getConsultations(status);
      setConsultations(response.consultations || []);
      return response.consultations;
    } catch (err) {
      setError(err.message || 'Failed to fetch consultations');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const clearSearchResults = useCallback(() => {
    setSearchResults([]);
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    // State
    profile,
    patients,
    consultations,
    searchResults,
    loading,
    error,
    // Actions
    fetchProfile,
    updateProfile,
    fetchPatients,
    searchPatients,
    fetchConsultations,
    clearSearchResults,
    clearError
  };
}

export default useClinician;