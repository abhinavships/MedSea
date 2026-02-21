// src/pages/records/RecordsPage.jsx
import { useState } from "react";
import { useRecords }   from "../../context/RecordContext";
import { usePatients }  from "../../context/PatientContext";
import { useAuth }      from "../../context/AuthContext";
import { useUI }        from "../../context/UIContext";
import { ICD_LIST }     from "../../data/seedData";
import Icon from "../../components/ui/Icon";

const TYPES = ["Consultation","Follow-up","Lab Review","Procedure","Emergency"];

export default function RecordsPage() {
  const { records, addRecord, deleteRecord } = useRecords();
  const { patients }   = usePatients();
  const { currentUser } = useAuth();
  const { toast }       = useUI();

  const [search, setSearch]   = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ patient:"", type:"Consultation", icd:"", diagnosis:"", notes:"" });

  const filtered = records.filter(r =>
    r.patient.toLowerCase().includes(search.toLowerCase()) ||
    r.diagnosis.toLowerCase().includes(search.toLowerCase()) ||
    r.icd.toLowerCase().includes(search.toLowerCase())
  );

  const handleAdd = (e) => {
    e.preventDefault();
    addRecord({
      ...form,
      date: new Date().toLocaleDateString("en-US", { month:"short", day:"numeric" }),
      doctor: currentUser?.name || "Unknown",
    });
    toast("Record created!");
    setShowForm(false);
    setForm({ patient:"", type:"Consultation", icd:"", diagnosis:"", notes:"" });
  };

  return (
    <div className="fade-up">
      <div className="topbar">
        <div>
          <div className="page-title">Medical Records</div>
          <div className="page-sub">{records.length} records total</div>
        </div>
        <div className="topbar-actions">
          <div className="search-box">
            <Icon name="search" size={14} color="var(--text-muted)" />
            <input placeholder="Search records…" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
            <Icon name="plus" size={14} /> New Record
          </button>
        </div>
      </div>

      {showForm && (
        <div className="card fade-up" style={{ marginBottom: 20 }}>
          <div className="section-title">New Medical Record</div>
          <form onSubmit={handleAdd} className="form-grid">
            <div className="form-group">
              <label className="form-label">Patient *</label>
              <select className="form-input" required value={form.patient} onChange={e => setForm({...form, patient:e.target.value})}>
                <option value="">Select patient…</option>
                {patients.map(p => <option key={p.id} value={p.name}>{p.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Record Type</label>
              <select className="form-input" value={form.type} onChange={e => setForm({...form, type:e.target.value})}>
                {TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">ICD-10 Code</label>
              <select className="form-input" value={form.icd} onChange={e => setForm({...form, icd:e.target.value})}>
                <option value="">Select code…</option>
                {ICD_LIST.map(i => <option key={i.code} value={i.code}>{i.code} — {i.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Diagnosis *</label>
              <input className="form-input" required value={form.diagnosis} onChange={e => setForm({...form, diagnosis:e.target.value})} placeholder="e.g. Essential Hypertension" />
            </div>
            <div className="form-group full">
              <label className="form-label">Clinical Notes</label>
              <textarea className="form-input" rows={3} value={form.notes} onChange={e => setForm({...form, notes:e.target.value})} placeholder="Observations, treatment plan…" />
            </div>
            <div className="form-group full" style={{ display:"flex", gap:10, justifyContent:"flex-end" }}>
              <button type="button" className="btn btn-outline" onClick={() => setShowForm(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Save Record</button>
            </div>
          </form>
        </div>
      )}

      <div className="card">
        <table className="data-table">
          <thead>
            <tr><th>Patient</th><th>Date</th><th>Type</th><th>ICD</th><th>Diagnosis</th><th>Doctor</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {filtered.map(r => (
              <tr key={r.id}>
                <td style={{ fontWeight:600 }}>{r.patient}</td>
                <td style={{ color:"var(--text-muted)", fontSize:12 }}>{r.date}</td>
                <td>{r.type}</td>
                <td><span className="chip chip-green">{r.icd}</span></td>
                <td>{r.diagnosis}</td>
                <td style={{ color:"var(--text-muted)", fontSize:12 }}>{r.doctor}</td>
                <td>
                  <div style={{ display:"flex", gap:6 }}>
                    <button className="btn btn-outline btn-sm"><Icon name="eye"  size={12} /></button>
                    <button className="btn btn-danger btn-sm" onClick={() => { deleteRecord(r.id); toast("Record deleted.", "info"); }}>
                      <Icon name="trash" size={12} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="empty-state"><div className="empty-icon">📋</div><p>No records found</p></div>
        )}
      </div>
    </div>
  );
}
