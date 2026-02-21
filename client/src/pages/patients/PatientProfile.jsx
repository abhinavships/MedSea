import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { usePatients } from '../../context/PatientContext';

export default function PatientProfile() {
  const { id } = useParams();
  const { getPatient } = usePatients();
  const patient = getPatient(id);

  if (!patient) return (
    <div style={{ padding: 28 }}>
      <h3>Patient not found</h3>
      <p>The patient record could not be found.</p>
      <Link to="/app/patients" className="btn">Back to patients</Link>
    </div>
  );

  const handleDownloadSummary = () => {
    const text = `Patient Summary\n\nName: ${patient.name}\nAge: ${patient.age}\nGender: ${patient.gender}\nBlood: ${patient.blood}\nCondition: ${patient.condition}\nLast Visit: ${patient.lastVisit}`;
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${patient.name.replace(/\s+/g,'_')}_summary.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f8f9fb', padding: 28 }}>
      {/* Header Section */}
      <div className="fade-up" style={{ marginBottom: 28 }}>
        <div style={{ background: '#fff', borderRadius: 12, padding: 24, boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
          <div style={{ display: 'flex', flexDirection: 'row', gap: 20, alignItems: 'start', flexWrap: 'wrap' }}>
            <div style={{ width: 100, height: 100, borderRadius: '50%', background: patient.avatar || '#999', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 40, flexShrink: 0 }}>
              {patient.name[0]}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <h2 style={{ margin: 0, fontSize: 28 }}>{patient.name}</h2>
              <div style={{ color: 'var(--text-muted)', marginTop: 6, display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                <span>{patient.age} years</span>
                <span>{patient.gender}</span>
                <span>{patient.blood}</span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
              <button className="btn" onClick={handleDownloadSummary}>Download Summary</button>
              <Link to={`/app/patients/${patient.id}/history`} className="btn btn-outline" style={{ textDecoration: 'none' }}>View History</Link>
            </div>
          </div>
        </div>
      </div>

      {/* Two Column Layout - Responsive */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}>
        {/* Demographics Card */}
        <div className="card fade-up" style={{ padding: 24 }}>
          <div className="section-title" style={{ marginBottom: 18 }}>Demographics</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>Full Name</div>
              <div style={{ fontWeight: 500 }}>{patient.name}</div>
            </div>
            <div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>Age</div>
              <div style={{ fontWeight: 500 }}>{patient.age} years old</div>
            </div>
            <div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>Gender</div>
              <div style={{ fontWeight: 500 }}>{patient.gender === 'F' ? 'Female' : patient.gender === 'M' ? 'Male' : 'Other'}</div>
            </div>
            <div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>Blood Type</div>
              <div style={{ fontWeight: 500 }}>{patient.blood}</div>
            </div>
          </div>
        </div>

        {/* Clinical Card */}
        <div className="card fade-up" style={{ padding: 24 }}>
          <div className="section-title" style={{ marginBottom: 18 }}>Clinical Information</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>Condition/Diagnosis</div>
              <div style={{ fontWeight: 500 }}>{patient.condition}</div>
            </div>
            <div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>Status</div>
              <div style={{ fontWeight: 500, display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className={`chip badge-${patient.status}`}>{patient.status}</span>
              </div>
            </div>
            <div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>Last Visit</div>
              <div style={{ fontWeight: 500 }}>{patient.lastVisit}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Notes Section */}
      <div className="card fade-up" style={{ marginTop: 20, padding: 24 }}>
        <div className="section-title" style={{ marginBottom: 18 }}>Additional Notes</div>
        <p style={{ color: 'var(--text-muted)', margin: 0, lineHeight: 1.6 }}>
          No additional notes yet. Use the history page to review clinical records and reports. For urgent matters, contact your healthcare provider directly.
        </p>
      </div>
    </div>
  );
}
