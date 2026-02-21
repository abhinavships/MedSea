// src/context/RecordContext.js
import { createContext, useContext, useState } from "react";
import { RECORDS } from "../data/seedData";

const RecordContext = createContext(null);

export function RecordProvider({ children }) {
  const [records, setRecords] = useState(RECORDS);

  const addRecord = (record) => {
    const newRecord = { ...record, id: Date.now() };
    setRecords((prev) => [newRecord, ...prev]);
    return newRecord;
  };

  const updateRecord = (id, updates) => {
    setRecords((prev) =>
      prev.map((r) => (r.id === id ? { ...r, ...updates } : r))
    );
  };

  const deleteRecord = (id) => {
    setRecords((prev) => prev.filter((r) => r.id !== id));
  };

  const getRecordsByPatient = (patientName) =>
    records.filter((r) => r.patient === patientName);

  return (
    <RecordContext.Provider value={{ records, addRecord, updateRecord, deleteRecord, getRecordsByPatient }}>
      {children}
    </RecordContext.Provider>
  );
}

export const useRecords = () => useContext(RecordContext);
