import { useState } from "react";
import Icon from "../../components/ui/Icon.jsx";

// ─── Mock Data ────────────────────────────────────────────────────────────────
const INITIAL_STAFF = [
  { id: 1, name: "Dr. Alejandro Rios",  role: "Clinician",      email: "a.rios@clinic.com",    status: "active",   joined: "2022-03-12" },
  { id: 2, name: "Dr. Laura Fuentes",   role: "Clinician",      email: "l.fuentes@clinic.com", status: "active",   joined: "2021-07-01" },
  { id: 3, name: "Marco Delgado",       role: "Receptionist",   email: "m.delgado@clinic.com", status: "active",   joined: "2023-01-15" },
  { id: 4, name: "Sofia Herrera",       role: "Nurse",          email: "s.herrera@clinic.com", status: "inactive", joined: "2020-09-30" },
  { id: 5, name: "James Park",          role: "Administrator",  email: "j.park@clinic.com",    status: "active",   joined: "2019-11-22" },
];

const ROLES = ["Clinician", "Administrator","Patient"];

const STATS = [
  { label: "Total Appointments",  value: "1,284", delta: "+12%",  positive: true,  icon: "calendar" },
  { label: "Active Patients",     value: "342",   delta: "+5%",   positive: true,  icon: "users" },
  { label: "Staff Members",       value: "5",     delta: "0%",    positive: true,  icon: "user" },
  { label: "Avg. Wait Time",      value: "8 min", delta: "-2 min",positive: true,  icon: "clock" },
];

const MONTHLY = [
  { month: "Aug", appts: 80,  revenue: 12400 },
  { month: "Sep", appts: 95,  revenue: 14800 },
  { month: "Oct", appts: 110, revenue: 17200 },
  { month: "Nov", appts: 102, revenue: 15900 },
  { month: "Dec", appts: 88,  revenue: 13700 },
  { month: "Jan", appts: 120, revenue: 18600 },
];

const ROLE_COLORS = {
  Clinician:      "#1ea08e",
  Nurse:          "#3b82f6",
  Receptionist:   "#f59e0b",
  Administrator:  "#8b5cf6",
  "Lab Technician":"#ec4899",
};

const EMPTY_FORM = { name: "", role: ROLES[0], email: "", status: "active" };


const maxAppts   = Math.max(...MONTHLY.map(m => m.appts));
const maxRevenue = Math.max(...MONTHLY.map(m => m.revenue));

function initials(name) {
  return name.split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase();
}

export default function AdminPage() {
  const [staff, setStaff]         = useState(INITIAL_STAFF);
  const [search, setSearch]       = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [form, setForm]           = useState(EMPTY_FORM);
  const [editId, setEditId]       = useState(null);
  const [showForm, setShowForm]   = useState(false);
  const [activeTab, setActiveTab] = useState("analytics"); // "analytics" | "staff"
  const [chartMetric, setChartMetric] = useState("appts"); // "appts" | "revenue"

  const filtered = staff.filter(s => {
    const matchSearch = s.name.toLowerCase().includes(search.toLowerCase()) ||
                        s.email.toLowerCase().includes(search.toLowerCase());
    const matchRole   = roleFilter === "all" || s.role === roleFilter;
    return matchSearch && matchRole;
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editId !== null) {
      setStaff(prev => prev.map(s => s.id === editId ? { ...s, ...form } : s));
      setEditId(null);
    } else {
      setStaff(prev => [...prev, { ...form, id: Date.now(), joined: new Date().toISOString().slice(0,10) }]);
    }
    setForm(EMPTY_FORM);
    setShowForm(false);
  };

  const handleEdit = (member) => {
    setForm({ name: member.name, role: member.role, email: member.email, status: member.status });
    setEditId(member.id);
    setShowForm(true);
  };

  const handleDelete = (id) => setStaff(prev => prev.filter(s => s.id !== id));

  const handleToggleStatus = (id) => {
    setStaff(prev => prev.map(s =>
      s.id === id ? { ...s, status: s.status === "active" ? "inactive" : "active" } : s
    ));
  };

  const cancelForm = () => { setForm(EMPTY_FORM); setEditId(null); setShowForm(false); };

  const activeCount   = staff.filter(s => s.status === "active").length;
  const inactiveCount = staff.filter(s => s.status === "inactive").length;

  return (
    <div className="fade-up">
      {/* ── Header ── */}
      <div className="topbar" style={{ marginBottom: 20 }}>
        <div>
          <div className="page-title">Admin Dashboard</div>
          <div className="page-sub">Manage staff, roles, and clinic analytics</div>
        </div>
        {activeTab === "staff" && (
          <button className="btn btn-primary" onClick={() => { cancelForm(); setShowForm(true); }}>
            + Add Staff
          </button>
        )}
      </div>

      {/* ── Tabs ── */}
      <div className="tabs" style={{ marginBottom: 20 }}>
        {[["analytics", "Analytics"], ["staff", "Staff Management"]].map(([key, label]) => (
          <div
            key={key}
            className={`tab ${activeTab === key ? "active" : ""}`}
            onClick={() => setActiveTab(key)}
          >
            {label}
          </div>
        ))}
      </div>

      {/* ════════════════ ANALYTICS TAB ════════════════ */}
      {activeTab === "analytics" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

          {/* Stat Cards */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
            {STATS.map(stat => (
              <div key={stat.label} className="card" style={{ padding: "20px 22px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div>
                    <div style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 6 }}>{stat.label}</div>
                    <div style={{ fontSize: 26, fontWeight: 800, letterSpacing: "-0.5px" }}>{stat.value}</div>
                  </div>
                  <div style={{
                    width: 38, height: 38, borderRadius: 10,
                    background: "var(--primary-light, rgba(30,160,142,0.12))",
                    display: "flex", alignItems: "center", justifyContent: "center",
                  }}>
                    <Icon name={stat.icon} size={18} color="var(--primary, #1ea08e)" />
                  </div>
                </div>
                <div style={{
                  marginTop: 10, fontSize: 12, fontWeight: 600,
                  color: stat.positive ? "#1ea08e" : "#ef4444",
                }}>
                  {stat.delta} <span style={{ color: "var(--text-muted)", fontWeight: 400 }}>vs last month</span>
                </div>
              </div>
            ))}
          </div>

          {/* Chart */}
          <div className="card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <div className="section-title" style={{ margin: 0 }}>Monthly Overview</div>
              <div style={{ display: "flex", gap: 8 }}>
                {[["appts", "Appointments"], ["revenue", "Revenue"]].map(([key, label]) => (
                  <button
                    key={key}
                    className={`btn btn-sm ${chartMetric === key ? "btn-primary" : "btn-outline"}`}
                    onClick={() => setChartMetric(key)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Bar chart */}
            <div style={{ display: "flex", alignItems: "flex-end", gap: 12, height: 160 }}>
              {MONTHLY.map(m => {
                const val    = chartMetric === "appts" ? m.appts   : m.revenue;
                const maxVal = chartMetric === "appts" ? maxAppts  : maxRevenue;
                const pct    = (val / maxVal) * 100;
                const label  = chartMetric === "revenue" ? `$${(val/1000).toFixed(1)}k` : val;
                return (
                  <div key={m.month} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                    <div style={{ fontSize: 11, color: "var(--text-muted)", fontWeight: 600 }}>{label}</div>
                    <div style={{
                      width: "100%", height: `${pct}%`, minHeight: 4,
                      background: "linear-gradient(180deg, #1ea08e, #15756a)",
                      borderRadius: "6px 6px 0 0",
                      transition: "height 0.4s ease",
                    }} />
                    <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{m.month}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Role breakdown + staff summary */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
            {/* Role breakdown */}
            <div className="card">
              <div className="section-title">Staff by Role</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 4 }}>
                {ROLES.map(role => {
                  const count = staff.filter(s => s.role === role).length;
                  if (!count) return null;
                  const pct = Math.round((count / staff.length) * 100);
                  return (
                    <div key={role}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 4 }}>
                        <span style={{ fontWeight: 600 }}>{role}</span>
                        <span style={{ color: "var(--text-muted)" }}>{count} ({pct}%)</span>
                      </div>
                      <div style={{ height: 6, background: "var(--border-color, #e5e7eb)", borderRadius: 99 }}>
                        <div style={{
                          height: "100%", width: `${pct}%`,
                          background: ROLE_COLORS[role] || "#1ea08e",
                          borderRadius: 99, transition: "width 0.4s ease",
                        }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Staff status summary */}
            <div className="card">
              <div className="section-title">Staff Status</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 8 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>Active</div>
                    <div style={{ fontSize: 12, color: "var(--text-muted)" }}>Currently working</div>
                  </div>
                  <span className="chip chip-green">{activeCount}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>Inactive</div>
                    <div style={{ fontSize: 12, color: "var(--text-muted)" }}>On leave / offboarded</div>
                  </div>
                  <span className="chip chip-yellow">{inactiveCount}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600 }}>Total</div>
                    <div style={{ fontSize: 12, color: "var(--text-muted)" }}>All staff records</div>
                  </div>
                  <span className="chip">{staff.length}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ════════════════ STAFF TAB ════════════════ */}
      {activeTab === "staff" && (
        <div style={{ display: "grid", gridTemplateColumns: showForm ? "1fr 340px" : "1fr", gap: 20 }}>

          {/* Table */}
          <div className="card">
            {/* Filters */}
            <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
              <input
                className="form-input"
                style={{ flex: 1 }}
                placeholder="Search by name or email…"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
              <select className="form-input" style={{ width: 160 }} value={roleFilter} onChange={e => setRoleFilter(e.target.value)}>
                <option value="all">All Roles</option>
                {ROLES.map(r => <option key={r}>{r}</option>)}
              </select>
            </div>

            {filtered.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">👥</div>
                <p>No staff members found</p>
              </div>
            ) : (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Role</th>
                    <th>Email</th>
                    <th>Status</th>
                    <th>Joined</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(member => (
                    <tr key={member.id}>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <div style={{
                            width: 32, height: 32, borderRadius: "50%",
                            background: ROLE_COLORS[member.role] || "#1ea08e",
                            display: "flex", alignItems: "center", justifyContent: "center",
                            fontSize: 11, fontWeight: 700, color: "#fff", flexShrink: 0,
                          }}>
                            {initials(member.name)}
                          </div>
                          <strong style={{ fontSize: 13 }}>{member.name}</strong>
                        </div>
                      </td>
                      <td>
                        <span style={{
                          fontSize: 11, fontWeight: 600, padding: "2px 8px", borderRadius: 99,
                          background: `${ROLE_COLORS[member.role]}22`,
                          color: ROLE_COLORS[member.role] || "#1ea08e",
                        }}>
                          {member.role}
                        </span>
                      </td>
                      <td style={{ fontSize: 12, color: "var(--text-muted)" }}>{member.email}</td>
                      <td>
                        <span className={`chip ${member.status === "active" ? "chip-green" : "chip-yellow"}`}>
                          {member.status}
                        </span>
                      </td>
                      <td style={{ fontSize: 12, color: "var(--text-muted)" }}>{member.joined}</td>
                      <td>
                        <div style={{ display: "flex", gap: 6 }}>
                          <button
                            className="btn btn-outline btn-sm"
                            title={member.status === "active" ? "Deactivate" : "Activate"}
                            onClick={() => handleToggleStatus(member.id)}
                          >
                            <Icon name={member.status === "active" ? "x" : "check"} size={12} />
                          </button>
                          <button className="btn btn-outline btn-sm" title="Edit" onClick={() => handleEdit(member)}>
                            <Icon name="edit" size={12} />
                          </button>
                          <button className="btn btn-danger btn-sm" title="Delete" onClick={() => handleDelete(member.id)}>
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

          {/* Add / Edit Form */}
          {showForm && (
            <div className="card">
              <div className="section-title">{editId !== null ? "Edit Staff Member" : "Add Staff Member"}</div>
              <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <div className="form-group">
                  <label className="form-label">Full Name *</label>
                  <input
                    className="form-input"
                    required
                    placeholder="e.g. Dr. Jane Smith"
                    value={form.name}
                    onChange={e => setForm({ ...form, name: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Role</label>
                  <select className="form-input" value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
                    {ROLES.map(r => <option key={r}>{r}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Email *</label>
                  <input
                    className="form-input"
                    type="email"
                    required
                    placeholder="name@clinic.com"
                    value={form.email}
                    onChange={e => setForm({ ...form, email: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Status</label>
                  <select className="form-input" value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
                <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
                  <button type="submit" className="btn btn-primary" style={{ flex: 1, justifyContent: "center" }}>
                    {editId !== null ? "Save Changes" : "Add Member"}
                  </button>
                  <button type="button" className="btn btn-outline" onClick={cancelForm}>
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      )}
    </div>
  );
}