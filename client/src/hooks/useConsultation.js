import { useState, useCallback } from 'react';
import { consultationService } from '../services/consultationService';

export function useConsultation() {
  const [consultation, setConsultation] = useState(null);
  const [consultations, setConsultations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // POST /consultation/start
  const startConsultation = useCallback(async (patientId) => {
    setLoading(true);
    setError(null);
    try {
      const response = await consultationService.startConsultation(patientId);
      setConsultation(response.consultation);
      return response.consultation;
    } catch (err) {
      setError(err.message || 'Failed to start consultation');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // GET /consultation/:consultationId
  const fetchConsultation = useCallback(async (consultationId) => {
    setLoading(true);
    setError(null);
    try {
      const response = await consultationService.getConsultation(consultationId);
      setConsultation(response.consultation);
      return response.consultation;
    } catch (err) {
      setError(err.message || 'Failed to fetch consultation');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // GET /consultation/
  const fetchMyConsultations = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await consultationService.getMyConsultations();
      setConsultations(response.consultations || []);
      return response.consultations;
    } catch (err) {
      setError(err.message || 'Failed to fetch consultations');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // POST /consultation/:consultationId/end
  const endConsultation = useCallback(async (consultationId) => {
    setLoading(true);
    setError(null);
    try {
      const response = await consultationService.endConsultation(consultationId);
      setConsultation(response.consultation);
      return response.consultation;
    } catch (err) {
      setError(err.message || 'Failed to end consultation');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // PATCH /consultation/:consultationId/status
  const updateStatus = useCallback(async (consultationId, status) => {
    setLoading(true);
    setError(null);
    try {
      const response = await consultationService.updateStatus(consultationId, status);
      setConsultation(response.consultation);
      return response.consultation;
    } catch (err) {
      setError(err.message || 'Failed to update consultation status');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const clearConsultation = useCallback(() => {
    setConsultation(null);
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    // State
    consultation,
    consultations,
    loading,
    error,
    // Actions
    startConsultation,
    fetchConsultation,
    fetchMyConsultations,
    endConsultation,
    updateStatus,
    clearConsultation,
    clearError
  };
}

export default useConsultation;