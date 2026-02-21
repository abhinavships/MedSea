// src/pages/patients/PatientsPage.jsx
import { useState } from "react";
import { Link } from "react-router-dom";
import { usePatients } from "../../context/PatientContext";
import { useUI }       from "../../context/UIContext";
import { usePagination } from "../../hooks/usePagination";
import Pagination from "../../components/ui/Pagination";
import Icon from "../../components/ui/Icon";

const TABS = ["all", "active", "new", "critical"];
const AVATARS = ["#1ea08e","#f06b5d","#f5a623","#5b7fa6","#2dbdaa","#116659","#8e44ad","#c0392b"];

export default function PatientsPage() {
  const { patients, addPatient, deletePatient } = usePatients();
  const { toast } = useUI();
  const [search, setSearch]   = useState("");
  const [tab, setTab]         = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm]       = useState({ name:"", age:"", gender:"F", blood:"A+", condition:"", status:"active" });

  const filtered = patients.filter(p => {
    const q = search.toLowerCase();
    const matchSearch = p.name.toLowerCase().includes(q) || p.condition.toLowerCase().includes(q);
    const matchTab    = tab === "all" || p.status === tab;
    return matchSearch && matchTab;
  });

  const { page, setPage, paged, totalPages, reset } = usePagination(filtered, 5);

  const handleTabChange = (t) => { setTab(t); reset(); };
  const handleSearch    = (v) => { setSearch(v); reset(); };

  const handleAdd = (e) => {
    e.preventDefault();
    addPatient({
      ...form,
      age: Number(form.age),
      lastVisit: new Date().toLocaleDateString("en-US", { month:"short", day:"numeric", year:"numeric" }),
      avatar: AVATARS[Math.floor(Math.random() * AVATARS.length)],
    });
    toast("Patient added successfully!");
    setShowForm(false);
    setForm({ name:"", age:"", gender:"F", blood:"A+", condition:"", status:"active" });
  };

  const handleDelete = (id, name) => {
    if (window.confirm(`Remove ${name}?`)) {
      deletePatient(id);
      toast(`${name} removed.`, "info");
    }
  };

  return (
    <div className="fade-up">
      {/* Topbar */}
      <div className="topbar">
        <div>
          <div className="page-title">Patients</div>
          <div className="page-sub">{patients.length} total patients registered</div>
        </div>
        <div className="topbar-actions">
          <div className="search-box">
            <Icon name="search" size={14} color="var(--text-muted)" />
            <input placeholder="Search patients…" value={search} onChange={e => handleSearch(e.target.value)} />
          </div>
          <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
            <Icon name="plus" size={14} /> Add Patient
          </button>
        </div>
      </div>

      {/* Add patient form */}
      {showForm && (
        <div className="card fade-up" style={{ marginBottom: 20 }}>
          <div className="section-title">New Patient</div>
          <form onSubmit={handleAdd} className="form-grid">
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input className="form-input" required value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="María González" />
            </div>
            <div className="form-group">
              <label className="form-label">Age *</label>
              <input className="form-input" required type="number" min="0" max="130" value={form.age} onChange={e => setForm({...form, age: e.target.value})} />
            </div>
            <div className="form-group">
              <label className="form-label">Gender</label>
              <select className="form-input" value={form.gender} onChange={e => setForm({...form, gender: e.target.value})}>
                <option value="F">Female</option>
                <option value="M">Male</option>
                <option value="O">Other</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Blood Type</label>
              <select className="form-input" value={form.blood} onChange={e => setForm({...form, blood: e.target.value})}>
                {["A+","A-","B+","B-","AB+","AB-","O+","O-"].map(b => <option key={b}>{b}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Condition / Diagnosis</label>
              <input className="form-input" value={form.condition} onChange={e => setForm({...form, condition: e.target.value})} placeholder="e.g. Hypertension" />
            </div>
            <div className="form-group">
              <label className="form-label">Status</label>
              <select className="form-input" value={form.status} onChange={e => setForm({...form, status: e.target.value})}>
                <option value="active">Active</option>
                <option value="new">New</option>
                <option value="critical">Critical</option>
              </select>
            </div>
            <div className="form-group full" style={{ display:"flex", gap:10, justifyContent:"flex-end" }}>
              <button type="button" className="btn btn-outline" onClick={() => setShowForm(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Save Patient</button>
            </div>
          </form>
        </div>
      )}

      {/* Table */}
      <div className="card">
        <div className="tabs">
          {TABS.map(t => (
            <div key={t} className={`tab ${tab === t ? "active" : ""}`} onClick={() => handleTabChange(t)}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
              <span style={{ marginLeft:6, fontSize:10, opacity:.7 }}>
                ({t === "all" ? patients.length : patients.filter(p=>p.status===t).length})
              </span>
            </div>
          ))}
        </div>

        {paged.length === 0 ? (
          <div className="empty-state"><div className="empty-icon">🔍</div><p>No patients found</p></div>
        ) : (
          <table className="data-table">
            <thead>
              <tr><th>Patient</th><th>Age / Sex</th><th>Blood</th><th>Condition</th><th>Last Visit</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {paged.map(p => (
                <tr key={p.id}>
                  <td>
                    <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                      <div className="p-avatar" style={{ background:p.avatar, width:32, height:32, fontSize:12 }}>{p.name[0]}</div>
                      <span style={{ fontWeight:600 }}>{p.name}</span>
                    </div>
                  </td>
                  <td>{p.age} / {p.gender}</td>
                  <td><span className="chip chip-blue">{p.blood}</span></td>
                  <td>{p.condition}</td>
                  <td style={{ color:"var(--text-muted)", fontSize:12 }}>{p.lastVisit}</td>
                  <td><span className={`chip badge-${p.status}`}>{p.status}</span></td>
                  <td>
                    <div style={{ display:"flex", gap:6 }}>
                      <Link to={`/app/patients/${p.id}/profile`} className="btn btn-outline btn-sm" style={{ display: 'inline-flex', alignItems: 'center' }}>
                        <Icon name="eye"  size={12} />
                      </Link>
                      <Link to={`/app/patients/${p.id}/history`} className="btn btn-outline btn-sm" style={{ display: 'inline-flex', alignItems: 'center' }}>
                        <Icon name="file" size={12} />
                      </Link>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p.id, p.name)}>
                        <Icon name="trash" size={12} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        <Pagination page={page} totalPages={totalPages} onPage={setPage} />
      </div>
    </div>
  );
}
