import { useState, useCallback } from 'react';
import { medicalRecordService } from '../services/medicalRecordService';

export function useMedicalRecord() {
  const [record, setRecord] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // GET /medical-record/:consultationId
  const fetchMedicalRecord = useCallback(async (consultationId) => {
    setLoading(true);
    setError(null);
    try {
      const response = await medicalRecordService.getMedicalRecord(consultationId);
      setRecord(response.record);
      return response.record;
    } catch (err) {
      setError(err.message || 'Failed to fetch medical record');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // POST /medical-record/:consultationId/sign-off
  const signOffRecord = useCallback(async (consultationId) => {
    setLoading(true);
    setError(null);
    try {
      const response = await medicalRecordService.signOff(consultationId);
      setRecord(response.record);
      return response.record;
    } catch (err) {
      setError(err.message || 'Failed to sign off medical record');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // GET /medical-record/history
  const fetchMyHistory = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await medicalRecordService.getMyHistory();
      setHistory(response.history || []);
      return response.history;
    } catch (err) {
      setError(err.message || 'Failed to fetch medical history');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const clearRecord = useCallback(() => {
    setRecord(null);
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    // State
    record,
    history,
    loading,
    error,
    // Actions
    fetchMedicalRecord,
    signOffRecord,
    fetchMyHistory,
    clearRecord,
    clearError
  };
}

export default useMedicalRecord;