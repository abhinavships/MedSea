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
    <div style={{ minHeight: '100vh', background: '#f8f9fb', padding: 28 }}>
      {/* Header */}
      <div className="fade-up" style={{ marginBottom: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, justifyContent: 'space-between', flexWrap: 'wrap' }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 26 }}>{patient.name}</h2>
            <p style={{ margin: '8px 0 0', color: 'var(--text-muted)' }}>Medical History & Records ({total} reports)</p>
          </div>
          <Link to={`/app/patients/${patient.id}/profile`} className="btn btn-outline" style={{ textDecoration: 'none' }}>Back to profile</Link>
        </div>
      </div>

      {/* Responsive Grid - Sidebar on desktop, stacked on mobile */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 20 }}>
        {/* Statistics Panel */}
        <div className="card fade-up" style={{ padding: 20, minHeight: 300 }}>
          <div className="section-title" style={{ marginBottom: 16 }}>Statistics</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: 12 }}>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>Total Reports</div>
              <div style={{ fontSize: 24, fontWeight: 700 }}>{total}</div>
            </div>
            <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: 12 }}>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>Last Visit</div>
              <div style={{ fontSize: 14, fontWeight: 500 }}>{patient.lastVisit}</div>
            </div>

            <div>
              <div className="section-title" style={{ fontSize: 14, marginBottom: 12 }}>Report Breakdown</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {Object.entries(byType).map(([k, v]) => (
                  <div key={k}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <span style={{ fontSize: 12 }}>{k}</span>
                      <span style={{ fontSize: 12, fontWeight: 500 }}>{v}</span>
                    </div>
                    <div style={{ width: '100%', background: '#f1f5f9', height: 8, borderRadius: 4 }}>
                      <div style={{ width: `${Math.min(100, v * 25)}%`, height: '100%', background: 'var(--s600)', borderRadius: 4, transition: 'width .3s' }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Records Table - Responsive */}
        <div className="card fade-up" style={{ padding: 20, gridColumn: 'auto / span 1', minHeight: 300 }}>
          <div className="section-title" style={{ marginBottom: 16 }}>Medical Records</div>
          {records.length === 0 ? (
            <div className="empty-state"><div className="empty-icon">📄</div><p>No reports available for this patient.</p></div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className="data-table" style={{ fontSize: '13px' }}>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Type</th>
                    <th style={{ minWidth: '150px' }}>Diagnosis</th>
                    <th>Doctor</th>
                    <th style={{ textAlign: 'center' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {records.map(r => (
                    <tr key={`${r.id}-${r.date}`}>
                      <td><strong>{r.date}</strong></td>
                      <td><span className="chip chip-blue" style={{ fontSize: 11 }}>{r.type}</span></td>
                      <td>{r.diagnosis}</td>
                      <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>{r.doctor}</td>
                      <td style={{ textAlign: 'center' }}>
                        <button className="btn btn-outline btn-sm" onClick={() => downloadReport(patient.name, r)} style={{ fontSize: 11 }}>
                          Download
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
