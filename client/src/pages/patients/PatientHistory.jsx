import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { usePatients } from '../../context/PatientContext';
import { RECORDS } from '../../data/seedData';

function downloadReport(patientName, record) {
  const content = `Report for ${patientName}\n\nDate: ${record.date}\nType: ${record.type}\nDiagnosis: ${record.diagnosis}\nDoctor: ${record.doctor}`;
  const blob = new Blob([content], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${patientName.replace(/\s+/g,'_')}_${record.date.replace(/\s+/g,'_')}_report.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export default function PatientHistory() {
  const { id } = useParams();
  const { getPatient } = usePatients();
  const patient = getPatient(id);

  if (!patient) return (
    <div style={{ padding: 28 }}>
      <h3>Patient not found</h3>
      <Link to="/app/patients" className="btn">Back to patients</Link>
    </div>
  );

  const records = RECORDS.filter(r => r.patient === patient.name);
  const total = records.length;
  const byType = records.reduce((acc, r) => { acc[r.type] = (acc[r.type]||0)+1; return acc; }, {});

  return (
    <div style={{ padding: 28 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <h2 style={{ margin: 0 }}>{patient.name} — History</h2>
        <div style={{ color: 'var(--text-muted)' }}>{total} reports</div>
        <Link to={`/app/patients/${patient.id}/profile`} className="btn btn-outline" style={{ marginLeft: 'auto' }}>Back to profile</Link>
      </div>

      <div style={{ display: 'flex', gap: 18, marginTop: 18 }}>
        <div style={{ width: 320 }}>
          <div className="card">
            <div className="section-title">Statistics</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div><strong>Total reports</strong><div style={{ color: 'var(--text-muted)' }}>{total}</div></div>
              <div><strong>Last visit</strong><div style={{ color: 'var(--text-muted)' }}>{patient.lastVisit}</div></div>
              {Object.keys(byType).map(t => (
                <div key={t}><strong>{t}</strong><div style={{ color: 'var(--text-muted)' }}>{byType[t]}</div></div>
              ))}
            </div>
          </div>

          <div className="card" style={{ marginTop: 12 }}>
            <div className="section-title">Report Types</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {Object.entries(byType).map(([k,v]) => (
                <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 100 }}>{k}</div>
                  <div style={{ flex: 1, background: '#f1f5f9', height: 10, borderRadius: 6 }}>
                    <div style={{ width: `${Math.min(100, v*25)}%`, height: '100%', background: 'var(--s600)', borderRadius: 6 }} />
                  </div>
                  <div style={{ width: 28, textAlign: 'right' }}>{v}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div style={{ flex: 1 }}>
          <div className="card">
            <div className="section-title">Reports</div>
            {records.length === 0 ? (
              <div className="empty-state"><div className="empty-icon">📄</div><p>No reports available for this patient.</p></div>
            ) : (
              <table className="data-table">
                <thead><tr><th>Date</th><th>Type</th><th>Diagnosis</th><th>Doctor</th><th>Actions</th></tr></thead>
                <tbody>
                  {records.map(r => (
                    <tr key={`${r.id}-${r.date}`}>
                      <td>{r.date}</td>
                      <td>{r.type}</td>
                      <td>{r.diagnosis}</td>
                      <td>{r.doctor}</td>
                      <td>
                        <button className="btn btn-outline btn-sm" onClick={() => downloadReport(patient.name, r)}>Download</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
