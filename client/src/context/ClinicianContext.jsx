import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { clinicianService } from '../services/clinicianService';
import { useAuth } from './AuthContext';

const ClinicianContext = createContext(null);

export function ClinicianProvider({ children }) {
  const { isClinician } = useAuth();
  const [profile, setProfile] = useState(null);
  const [patients, setPatients] = useState([]);
  const [consultations, setConsultations] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchProfile = useCallback(async () => {
    if (!isClinician) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const response = await clinicianService.getProfile();
      setProfile(response.profile);
      return response.profile;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [isClinician]);

  const updateProfile = useCallback(async (data) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await clinicianService.updateProfile(data);
      setProfile(response.profile);
      return response.profile;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchPatients = useCallback(async () => {
    if (!isClinician) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const response = await clinicianService.getPatients();
      setPatients(response.patients || []);
      return response.patients;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [isClinician]);

  const searchPatients = useCallback(async (query) => {
    if (!isClinician || !query || query.length < 2) {
      setSearchResults([]);
      return [];
    }
    
    try {
      const response = await clinicianService.searchPatients(query);
      setSearchResults(response.patients || []);
      return response.patients;
    } catch (err) {
      setError(err.message);
      return [];
    }
  }, [isClinician]);

  const fetchConsultations = useCallback(async (status) => {
    if (!isClinician) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const response = await clinicianService.getConsultations(status);
      setConsultations(response.consultations || []);
      return response.consultations;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [isClinician]);

  const clearSearchResults = useCallback(() => setSearchResults([]), []);
  const clearError = useCallback(() => setError(null), []);

  const reset = useCallback(() => {
    setProfile(null);
    setPatients([]);
    setConsultations([]);
    setSearchResults([]);
    setError(null);
  }, []);

  const value = useMemo(() => ({
    profile,
    patients,
    consultations,
    searchResults,
    loading,
    error,
    fetchProfile,
    updateProfile,
    fetchPatients,
    searchPatients,
    fetchConsultations,
    clearSearchResults,
    clearError,
    reset
  }), [
    profile, patients, consultations, searchResults, loading, error,
    fetchProfile, updateProfile, fetchPatients, searchPatients,
    fetchConsultations, clearSearchResults, clearError, reset
  ]);

  return (
    <ClinicianContext.Provider value={value}>
      {children}
    </ClinicianContext.Provider>
  );
}

export function useClinician() {
  const context = useContext(ClinicianContext);
  if (!context) {
    throw new Error('useClinician must be used within a ClinicianProvider');
  }
  return context;
}