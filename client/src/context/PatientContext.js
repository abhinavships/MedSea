// src/context/PatientContext.js
import { createContext, useContext, useState } from "react";
import { PATIENTS } from "../data/seedData";

const PatientContext = createContext(null);

export function PatientProvider({ children }) {
  const [patients, setPatients] = useState(PATIENTS);

  const addPatient = (patient) => {
    const newPatient = { ...patient, id: Date.now() };
    setPatients((prev) => [newPatient, ...prev]);
    return newPatient;
  };

  const updatePatient = (id, updates) => {
    setPatients((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updates } : p))
    );
  };

  const deletePatient = (id) => {
    setPatients((prev) => prev.filter((p) => p.id !== id));
  };

  const getPatient = (id) => patients.find((p) => p.id === Number(id));

  return (
    <PatientContext.Provider value={{ patients, addPatient, updatePatient, deletePatient, getPatient }}>
      {children}
    </PatientContext.Provider>
  );
}

export const usePatients = () => useContext(PatientContext);
