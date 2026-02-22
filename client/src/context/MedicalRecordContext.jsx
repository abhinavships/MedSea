import { createContext, useContext } from 'react';
import { useMedicalRecord as useMedicalRecordHook } from '../hooks/useMedicalRecord';

const MedicalRecordContext = createContext(null);

export function MedicalRecordProvider({ children }) {
  const medicalRecordState = useMedicalRecordHook();

  return (
    <MedicalRecordContext.Provider value={medicalRecordState}>
      {children}
    </MedicalRecordContext.Provider>
  );
}

export function useMedicalRecordContext() {
  const context = useContext(MedicalRecordContext);
  if (!context) {
    throw new Error('useMedicalRecordContext must be used within a MedicalRecordProvider');
  }
  return context;
}