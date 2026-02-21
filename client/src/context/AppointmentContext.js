// src/context/AppointmentContext.js
import { createContext, useContext, useState } from "react";
import { APPOINTMENTS } from "../data/seedData";

const AppointmentContext = createContext(null);

export function AppointmentProvider({ children }) {
  const [appointments, setAppointments] = useState(APPOINTMENTS);

  const addAppointment = (appt) => {
    const newAppt = { ...appt, id: Date.now(), status: "pending" };
    setAppointments((prev) => [...prev, newAppt]);
    return newAppt;
  };

  const updateAppointment = (id, updates) => {
    setAppointments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, ...updates } : a))
    );
  };

  const deleteAppointment = (id) => {
    setAppointments((prev) => prev.filter((a) => a.id !== id));
  };

  const confirmAppointment = (id) => updateAppointment(id, { status: "confirmed" });

  return (
    <AppointmentContext.Provider value={{ appointments, addAppointment, updateAppointment, deleteAppointment, confirmAppointment }}>
      {children}
    </AppointmentContext.Provider>
  );
}

export const useAppointments = () => useContext(AppointmentContext);
