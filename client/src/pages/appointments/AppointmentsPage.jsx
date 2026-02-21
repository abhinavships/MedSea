// src/pages/appointments/AppointmentsPage.jsx
import { useState } from "react";
import { useAppointments } from "../../context/AppointmentContext";
import { usePatients }     from "../../context/PatientContext";
import { useUI }           from "../../context/UIContext";
import Icon from "../../components/ui/Icon";

const DOCTORS = ["Dr. Alejandro Rios", "Dr. Laura Fuentes"];
const TYPES   = ["Consultation", "Follow-up", "Lab Review", "Procedure", "New Patient", "Emergency"];

export default function AppointmentsPage() {
  const { appointments, addAppointment, deleteAppointment, confirmAppointment } = useAppointments();
  const { patients } = usePatients();
  const { toast }    = useUI();

  const [filter, setFilter] = useState("all");
  const [form, setForm] = useState({ patient:"", doctor: DOCTORS[0], date:"", time:"09:00", type:"Consultation", notes:"" });

  const filtered = appointments.filter(a => filter === "all" || a.status === filter);

  const handleBook = (e) => {
    e.preventDefault();
    const [hours, mins] = form.time.split(":");
    const h = parseInt(hours, 10);
    addAppointment({
      ...form,
      time: `${h > 12 ? h - 12 : h}:${mins}`,
      ampm: h >= 12 ? "PM" : "AM",
      color: "#1ea08e",
    });
    toast("Appointment booked!");
    setForm({ patient:"", doctor: DOCTORS[0], date:"", time:"09:00", type:"Consultation", notes:"" });
  };

  const handleDelete = (id) => {
    deleteAppointment(id);
    toast("Appointment removed.", "info");
  };

  const handleConfirm = (id) => {
    confirmAppointment(id);
    toast("Appointment confirmed!");
  };

  return (
    <div className="fade-up">
      <div className="topbar">
        <div>
          <div className="page-title">Appointments</div>
          <div className="page-sub">{appointments.length} total · {appointments.filter(a=>a.status==="confirmed").length} confirmed</div>
        </div>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 340px", gap:20 }}>
        {/* Table */}
        <div className="card">
          <div className="tabs">
            {["all","confirmed","pending"].map(t => (
              <div key={t} className={`tab ${filter===t?"active":""}`} onClick={() => setFilter(t)}>
                {t.charAt(0).toUpperCase()+t.slice(1)}
              </div>
            ))}
          </div>

          {filtered.length === 0 ? (
            <div className="empty-state"><div className="empty-icon">📅</div><p>No appointments found</p></div>
          ) : (
            <table className="data-table">
              <thead>
                <tr><th>Time</th><th>Patient</th><th>Type</th><th>Doctor</th><th>Status</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {filtered.map(a => (
                  <tr key={a.id}>
                    <td><strong>{a.time} {a.ampm}</strong></td>
                    <td>{a.patient}</td>
                    <td style={{ fontSize:12, color:"var(--text-muted)" }}>{a.type}</td>
                    <td style={{ fontSize:12, color:"var(--text-muted)" }}>{a.doctor}</td>
                    <td><span className={`chip ${a.status==="confirmed"?"chip-green":"chip-yellow"}`}>{a.status}</span></td>
                    <td>
                      <div style={{ display:"flex", gap:6 }}>
                        {a.status === "pending" && (
                          <button className="btn btn-outline btn-sm" onClick={() => handleConfirm(a.id)} title="Confirm">
                            <Icon name="check" size={12} />
                          </button>
                        )}
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(a.id)}>
                          <Icon name="trash" size={12} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Quick book */}
        <div className="card">
          <div className="section-title">Book Appointment</div>
          <form onSubmit={handleBook} style={{ display:"flex", flexDirection:"column", gap:12 }}>
            <div className="form-group">
              <label className="form-label">Patient *</label>
              <select className="form-input" required value={form.patient} onChange={e => setForm({...form, patient:e.target.value})}>
                <option value="">Select patient…</option>
                {patients.map(p => <option key={p.id} value={p.name}>{p.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Doctor</label>
              <select className="form-input" value={form.doctor} onChange={e => setForm({...form, doctor:e.target.value})}>
                {DOCTORS.map(d => <option key={d}>{d}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Date *</label>
              <input type="date" className="form-input" required value={form.date} onChange={e => setForm({...form, date:e.target.value})} />
            </div>
            <div className="form-group">
              <label className="form-label">Time</label>
              <input type="time" className="form-input" value={form.time} onChange={e => setForm({...form, time:e.target.value})} />
            </div>
            <div className="form-group">
              <label className="form-label">Type</label>
              <select className="form-input" value={form.type} onChange={e => setForm({...form, type:e.target.value})}>
                {TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Notes</label>
              <textarea className="form-input" rows={3} placeholder="Optional notes…" value={form.notes} onChange={e => setForm({...form, notes:e.target.value})} />
            </div>
            <button type="submit" className="btn btn-primary" style={{ justifyContent:"center" }}>Confirm Booking</button>
          </form>
        </div>
      </div>
    </div>
  );
}
