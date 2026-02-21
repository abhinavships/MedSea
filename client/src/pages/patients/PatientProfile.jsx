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
    <div style={{ padding: 28 }}>
      <div style={{ display: 'flex', gap: 20, alignItems: 'center' }}>
        <div style={{ width: 84, height: 84, borderRadius: '50%', background: patient.avatar || '#999', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 28 }}>{patient.name[0]}</div>
        <div>
          <h2 style={{ margin: 0 }}>{patient.name}</h2>
          <div style={{ color: 'var(--text-muted)', marginTop: 6 }}>{patient.age} years · {patient.gender} · {patient.blood}</div>
        </div>
        <div style={{ marginLeft: 'auto' }}>
          <button className="btn" onClick={handleDownloadSummary}>Download Summary</button>
          <Link to={`/app/patients/${patient.id}/history`} className="btn btn-outline" style={{ marginLeft: 8 }}>View History</Link>
        </div>
      </div>

      <div className="card" style={{ marginTop: 18 }}>
        <div className="section-title">Demographics</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div><strong>Full name</strong><div style={{ color: 'var(--text-muted)' }}>{patient.name}</div></div>
          <div><strong>Last visit</strong><div style={{ color: 'var(--text-muted)' }}>{patient.lastVisit}</div></div>
          <div><strong>Condition</strong><div style={{ color: 'var(--text-muted)' }}>{patient.condition}</div></div>
          <div><strong>Status</strong><div style={{ color: 'var(--text-muted)' }}>{patient.status}</div></div>
        </div>
      </div>

      <div className="card" style={{ marginTop: 18 }}>
        <div className="section-title">Notes</div>
        <p style={{ color: 'var(--text-muted)' }}>No additional notes yet. Use the history page to review clinical records and reports.</p>
      </div>
    </div>
  );
}
