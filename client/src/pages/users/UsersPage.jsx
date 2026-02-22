// src/pages/users/UsersPage.jsx
import { useState } from "react";
import { USERS } from "../../data/seedData.js";
import { useUI } from "../../context/UIContext.jsx";
import Icon from "../../components/ui/Icon";

export default function UsersPage() {
  const { toast } = useUI();
  const [users, setUsers] = useState(USERS);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name:"", role:"Nurse", email:"", status:"active" });

  const handleAdd = (e) => {
    e.preventDefault();
    setUsers(prev => [...prev, { ...form, id: Date.now(), patients: 0 }]);
    toast("User added!");
    setShowForm(false);
    setForm({ name:"", role:"Nurse", email:"", status:"active" });
  };

  const handleToggleStatus = (id) => {
    setUsers(prev => prev.map(u =>
      u.id === id ? { ...u, status: u.status === "active" ? "inactive" : "active" } : u
    ));
    toast("User status updated.", "info");
  };

  const handleDelete = (id, name) => {
    if (window.confirm(`Remove user ${name}?`)) {
      setUsers(prev => prev.filter(u => u.id !== id));
      toast(`${name} removed.`, "info");
    }
  };

  const initials = (name) => name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();

  return (
    <div className="fade-up">
      <div className="topbar">
        <div>
          <div className="page-title">User List</div>
          <div className="page-sub">{users.length} system users · {users.filter(u=>u.status==="active").length} active</div>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          <Icon name="plus" size={14} /> Add User
        </button>
      </div>

      {showForm && (
        <div className="card fade-up" style={{ marginBottom: 20 }}>
          <div className="section-title">New User</div>
          <form onSubmit={handleAdd} className="form-grid">
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input className="form-input" required value={form.name} onChange={e => setForm({...form, name:e.target.value})} placeholder="Dr. Jane Smith" />
            </div>
            <div className="form-group">
              <label className="form-label">Email *</label>
              <input className="form-input" required type="email" value={form.email} onChange={e => setForm({...form, email:e.target.value})} placeholder="user@medsea.com" />
            </div>
            <div className="form-group">
              <label className="form-label">Role</label>
              <select className="form-input" value={form.role} onChange={e => setForm({...form, role:e.target.value})}>
                {["Physician","Nurse","Admin","Lab Technician","Receptionist"].map(r => <option key={r}>{r}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Status</label>
              <select className="form-input" value={form.status} onChange={e => setForm({...form, status:e.target.value})}>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
            <div className="form-group full" style={{ display:"flex", gap:10, justifyContent:"flex-end" }}>
              <button type="button" className="btn btn-outline" onClick={() => setShowForm(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Create User</button>
            </div>
          </form>
        </div>
      )}

      <div className="card">
        <table className="data-table">
          <thead>
            <tr><th>Name</th><th>Role</th><th>Email</th><th>Patients</th><th>Status</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id}>
                <td>
                  <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                    <div style={{ width:32, height:32, borderRadius:"50%", background:"var(--s500)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:12, fontWeight:700, color:"#fff", flexShrink:0 }}>
                      {initials(u.name)}
                    </div>
                    <span style={{ fontWeight:600 }}>{u.name}</span>
                  </div>
                </td>
                <td>
                  <span className="chip chip-blue">{u.role}</span>
                </td>
                <td style={{ color:"var(--text-muted)", fontSize:12 }}>{u.email}</td>
                <td>{u.patients > 0 ? u.patients : "—"}</td>
                <td>
                  <span className={`chip ${u.status==="active"?"chip-green":"chip-gray"}`}>{u.status}</span>
                </td>
                <td>
                  <div style={{ display:"flex", gap:6 }}>
                    <button className="btn btn-outline btn-sm" onClick={() => handleToggleStatus(u.id)} title="Toggle status">
                      <Icon name="check" size={12} />
                    </button>
                    <button className="btn btn-outline btn-sm"><Icon name="edit" size={12} /></button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(u.id, u.name)}>
                      <Icon name="trash" size={12} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
