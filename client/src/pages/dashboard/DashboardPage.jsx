// src/pages/dashboard/DashboardPage.jsx
import { useNavigate } from "react-router-dom";
import { useAuth }         from "../../context/AuthContext";
import { usePatients }     from "../../context/PatientContext";
import { useAppointments } from "../../context/AppointmentContext";
import { useRecords }      from "../../context/RecordContext";
import Icon from "../../components/ui/Icon";

function StatCard({ icon, num, label, delta, color }) {
  return (
    <div className={`stat-card ${color}`}>
      <div className={`stat-icon ${color}`}>{icon}</div>
      <div className="stat-num">{num}</div>
      <div className="stat-lbl">{label}</div>
      {delta && <div className={`stat-delta ${delta.startsWith("-") ? "neg" : ""}`}>{delta} this month</div>}
    </div>
  );
}

export default function DashboardPage() {
  const { currentUser } = useAuth();
  const { patients }     = usePatients();
  const { appointments } = useAppointments();
  const { records }      = useRecords();
  const navigate = useNavigate();

  const criticalCount = patients.filter(p => p.status === "critical").length;
  const todayAppts    = appointments.filter(a => a.status === "confirmed" || a.status === "pending");

  return (
    <div className="fade-up">
      {/* Topbar */}
      <div className="topbar">
        <div>
          <div className="page-title">Good Morning, {currentUser?.name} 👋</div>
          <div className="page-sub">Here's your clinical overview for today</div>
        </div>
        <button className="btn btn-primary" onClick={() => navigate("/app/appointments")}>
          <Icon name="plus" size={14} /> New Appointment
        </button>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <StatCard color="teal"   icon="🧑‍⚕️" num={patients.length}     label="Total Patients"       delta="+12" />
        <StatCard color="coral"  icon="📅"   num={appointments.length}   label="Today's Appointments" delta="+3" />
        <StatCard color="amber"  icon="📋"   num={records.length}         label="Records Created"      delta="+5" />
        <StatCard color="indigo" icon="⚠️"   num={criticalCount}          label="Critical Cases"       delta="-2" />
      </div>

      {/* Main grid */}
      <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr", gap: 20 }}>
        {/* Recent patients */}
          <div className="card">
          <div className="section-title">
            Recent Patients
            <span onClick={() => navigate("/app/patients")}>View all →</span>
          </div>
          {patients.slice(0, 6).map(p => (
            <div key={p.id} className="patient-row">
              <div className="p-avatar" style={{ background: p.avatar }}>{p.name[0]}</div>
              <div>
                <div className="p-name">{p.name}</div>
                <div className="p-meta">{p.age}y · {p.gender} · {p.condition}</div>
              </div>
              <span className={`p-badge badge-${p.status}`}>{p.status}</span>
            </div>
          ))}
        </div>

        {/* Today's schedule */}
          <div className="card">
          <div className="section-title">
            Today's Schedule
            <span onClick={() => navigate("/app/appointments")}>View all →</span>
          </div>
          {todayAppts.slice(0, 5).map(a => (
            <div key={a.id} className="appt-item">
              <div className="appt-time-block">
                <div className="appt-hour">{a.time}</div>
                <div className="appt-ampm">{a.ampm}</div>
              </div>
              <div className="appt-dot" style={{ background: a.color }} />
              <div style={{ flex: 1 }}>
                <div className="p-name">{a.patient}</div>
                <div className="appt-doc">{a.type} · {a.doctor}</div>
              </div>
              <span className={`chip ${a.status === "confirmed" ? "chip-green" : "chip-yellow"}`}>{a.status}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
