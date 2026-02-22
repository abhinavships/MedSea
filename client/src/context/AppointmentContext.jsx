// src/context/AppointmentContext.js
import { createContext, useContext, useState, useEffect } from "react";
import appointmentService from "../services/appointmentService.js";

const AppointmentContext = createContext(null);

export function AppointmentProvider({ children }) {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await appointmentService.getAppointments();
        // backend may return { consultations } or an array; handle both
        const data = res?.consultations ?? res ?? [];
        if (mounted) setAppointments(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Failed to load appointments", err);
        if (mounted) setError(err);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  const addAppointment = async (payload) => {
    const res = await appointmentService.createAppointment(payload);
    // result may be { consultation } or { consultation: {...} }
    const created = res?.consultation ?? res;
    if (created) setAppointments((prev) => [created, ...prev]);
    return created;
  };

  const updateAppointment = async (id, updates) => {
    const res = await appointmentService.updateAppointment(id, updates);
    const updated = res?.consultation ?? res;
    if (updated) setAppointments((prev) => prev.map(a => (a.id === updated.id ? updated : a)));
    return updated;
  };

  const deleteAppointment = async (id) => {
    await appointmentService.deleteAppointment(id);
    setAppointments((prev) => prev.filter((a) => a.id !== id));
  };

  const confirmAppointment = async (id) => {
    return updateAppointment(id, { status: 'confirmed' });
  };

  return (
    <AppointmentContext.Provider value={{ appointments, loading, error, addAppointment, updateAppointment, deleteAppointment, confirmAppointment }}>
      {children}
    </AppointmentContext.Provider>
  );
}

export const useAppointments = () => useContext(AppointmentContext);