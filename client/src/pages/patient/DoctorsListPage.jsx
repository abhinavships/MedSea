import React from 'react';
import Icon from '../../components/ui/Icon';

const DOCTORS = [
  { id: 1, name: "Dr. Alejandro Rios", specialty: "Internal Medicine", status: "online", lastVisit: "Feb 18, 2025", color: "#1ea08e" },
  { id: 2, name: "Dr. Laura Fuentes", specialty: "Cardiology", status: "offline", lastVisit: "Feb 15, 2025", color: "#f5a623" },
  { id: 3, name: "Nurse Carmen Ortiz", specialty: "Nursing Care", status: "online", lastVisit: "Feb 20, 2025", color: "#5b7fa6" },
];

export default function DoctorsListPage() {
  return (
    <div style={{ minHeight: 'calc(100vh - 120px)', background: '#f8f9fb', padding: 28 }}>
      <div>
        <h2 style={{ margin: 0, fontSize: 22 }}>My Healthcare Team</h2>
        <p style={{ color: 'var(--text-muted)', marginTop: 4, fontSize: 14 }}>Your assigned doctors and healthcare providers</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 18, marginTop: 20 }}>
        {DOCTORS.map(doc => (
          <div key={doc.id} className="card" style={{ display: 'flex', flexDirection: 'column', padding: 18, background: '#fff', borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
            <div style={{ display: 'flex', alignItems: 'start', gap: 12, marginBottom: 14 }}>
              <div style={{
                width: 56,
                height: 56,
                borderRadius: '50%',
                background: doc.color,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff',
                fontSize: 24,
                flexShrink: 0,
              }}>
                👨‍⚕️
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <h3 style={{ margin: 0, fontSize: 15, fontWeight: 600 }}>{doc.name}</h3>
                <p style={{ margin: '4px 0 0', fontSize: 12, color: 'var(--text-muted)' }}>{doc.specialty}</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 6 }}>
                  <div style={{
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    background: doc.status === 'online' ? '#10b981' : '#9ca3af',
                    flexShrink: 0,
                  }} />
                  <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{doc.status}</span>
                </div>
              </div>
            </div>

            <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12, marginBottom: 12, fontSize: 12, color: 'var(--text-muted)' }}>
              Last visit: {doc.lastVisit}
            </div>

            <div style={{ display: 'flex', gap: 10, flexDirection: 'row' }}>
              <button className="btn btn-outline" style={{ flex: 1, padding: '10px 12px', fontSize: 12 }}>
                <Icon name="chat" size={12} /> Message
              </button>
              <button className="btn btn-primary" style={{ flex: 1, padding: '10px 12px', fontSize: 12 }}>
                <Icon name="phone" size={12} /> Call
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
