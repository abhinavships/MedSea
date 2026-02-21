import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../../components/ui/Icon';

const HEALTH_METRICS = [
  { label: 'Blood Pressure', value: '120/80', unit: 'mmHg', status: 'normal', icon: '' },
  { label: 'Heart Rate', value: '72', unit: 'bpm', status: 'normal', icon: '' },
  { label: 'Weight', value: '68', unit: 'kg', status: 'normal', icon: '' },
  { label: 'Temperature', value: '36.5', unit: '°C', status: 'normal', icon: '' },
];

const UPCOMING_APPOINTMENTS = [
  { id: 1, doctor: 'Dr. Alejandro Rios', specialty: 'Internal Medicine', date: 'Feb 25, 2025', time: '10:00 AM', status: 'confirmed' },
  { id: 2, doctor: 'Dr. Laura Fuentes', specialty: 'Cardiology', date: 'Mar 01, 2025', time: '02:30 PM', status: 'pending' },
];

export default function PatientDashboard() {
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [bookingForm, setBookingForm] = useState({ doctor: '', date: '', time: '' });
  const navigate = useNavigate();

  const handleBookAppointment = (e) => {
    e.preventDefault();
    setShowBookingModal(false);
    setBookingForm({ doctor: '', date: '', time: '' });
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f8f9fb', padding: '28px 28px' }}>
      {/* Header */}
      <div className="fade-up" style={{ marginBottom: 28 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 28 }}>Welcome back, María! </h1>
            <p style={{ margin: '8px 0 0', color: 'var(--text-muted)' }}>Here's your health overview for today</p>
          </div>
          <button className="btn btn-primary" onClick={() => setShowBookingModal(true)} style={{ fontSize: 14 }}>
            <Icon name="plus" size={14} /> Book Appointment
          </button>
        </div>
      </div>

      {/* Health Metrics */}
      <div className="fade-up" style={{ marginBottom: 28 }}>
        <div style={{ marginBottom: 16 }}>
          <h3 style={{ margin: 0, fontSize: 18 }}>Today's Health Metrics</h3>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
          {HEALTH_METRICS.map((metric, idx) => (
            <div key={idx} className="card" style={{ padding: 18 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: 12 }}>
                <div>
                  <p style={{ margin: '0 0 4px', fontSize: 12, color: 'var(--text-muted)' }}>{metric.label}</p>
                  <div style={{ fontSize: 24, fontWeight: 700 }}>{metric.value} <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{metric.unit}</span></div>
                </div>
                <span style={{ fontSize: 28 }}>{metric.icon}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: metric.status === 'normal' ? '#10b981' : '#f59e0b' }} />
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                  {metric.status === 'normal' ? 'Normal' : 'Attention needed'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="fade-up" style={{ marginBottom: 28, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14 }}>
        <div className="card" style={{ padding: 16, textAlign: 'center', cursor: 'pointer', transition: 'all .2s' }} onClick={() => navigate('/app/patients/1/profile')} onMouseEnter={e => e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.12)'}>
          <div style={{ fontSize: 32, marginBottom: 10 }}></div>
          <h4 style={{ margin: 0, fontSize: 14 }}>My Profile</h4>
          <p style={{ margin: '4px 0 0', fontSize: 11, color: 'var(--text-muted)' }}>View your details</p>
        </div>
        <div className="card" style={{ padding: 16, textAlign: 'center', cursor: 'pointer', transition: 'all .2s' }} onClick={() => navigate('/app/patients/1/history')} onMouseEnter={e => e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.12)'}>
          <div style={{ fontSize: 32, marginBottom: 10 }}></div>
          <h4 style={{ margin: 0, fontSize: 14 }}>My History</h4>
          <p style={{ margin: '4px 0 0', fontSize: 11, color: 'var(--text-muted)' }}>Medical records</p>
        </div>
        <div className="card" style={{ padding: 16, textAlign: 'center', cursor: 'pointer', transition: 'all .2s' }} onClick={() => navigate('/app/doctors')} onMouseEnter={e => e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.12)'}>
          <div style={{ fontSize: 32, marginBottom: 10 }}></div>
          <h4 style={{ margin: 0, fontSize: 14 }}>My Doctors</h4>
          <p style={{ margin: '4px 0 0', fontSize: 11, color: 'var(--text-muted)' }}>Healthcare team</p>
        </div>
        <div className="card" style={{ padding: 16, textAlign: 'center', cursor: 'pointer', transition: 'all .2s' }} onClick={() => navigate('/app/conversations')} onMouseEnter={e => e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.12)'}>
          <div style={{ fontSize: 32, marginBottom: 10 }}></div>
          <h4 style={{ margin: 0, fontSize: 14 }}>Messages</h4>
          <p style={{ margin: '4px 0 0', fontSize: 11, color: 'var(--text-muted)' }}>Chat with doctors</p>
        </div>
      </div>

      {/* Upcoming Appointments */}
      <div className="fade-up" style={{ marginBottom: 28 }}>
        <div style={{ marginBottom: 16 }}>
          <h3 style={{ margin: 0, fontSize: 18 }}>Upcoming Appointments</h3>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16 }}>
          {UPCOMING_APPOINTMENTS.map(appt => (
            <div key={appt.id} className="card" style={{ padding: 18 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: 12 }}>
                <div>
                  <h4 style={{ margin: 0, fontSize: 14 }}>{appt.doctor}</h4>
                  <p style={{ margin: '4px 0 0', fontSize: 12, color: 'var(--text-muted)' }}>{appt.specialty}</p>
                </div>
                <span className={`chip ${appt.status === 'confirmed' ? 'chip-green' : 'chip-yellow'}`}>
                  {appt.status === 'confirmed' ? '✓ Confirmed' : '⏳ Pending'}
                </span>
              </div>
              <div style={{ display: 'flex', gap: 16, fontSize: 13, color: 'var(--text-muted)', marginBottom: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Icon name="calendar" size={14} /> {appt.date}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Icon name="clock" size={14} /> {appt.time}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-outline btn-sm" style={{ flex: 1 }}>Reschedule</button>
                <button className="btn btn-primary btn-sm" style={{ flex: 1 }}>Join Video</button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Medical Insights */}
      <div className="fade-up">
        <div style={{ marginBottom: 16 }}>
          <h3 style={{ margin: 0, fontSize: 18 }}>Medical Insights</h3>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 16 }}>
          <div className="card" style={{ padding: 18, background: 'linear-gradient(135deg, rgba(30,160,142,0.1) 0%, rgba(30,160,142,0.05) 100%)' }}>
            <h4 style={{ margin: '0 0 8px', fontSize: 14 }}>💊 Medications</h4>
            <p style={{ margin: 0, fontSize: 12, color: 'var(--text-muted)' }}>You have 3 active medications. Take your evening dose at 08:00 PM.</p>
          </div>
          <div className="card" style={{ padding: 18, background: 'linear-gradient(135deg, rgba(79,70,229,0.1) 0%, rgba(79,70,229,0.05) 100%)' }}>
            <h4 style={{ margin: '0 0 8px', fontSize: 14 }}>✅ Last Checkup</h4>
            <p style={{ margin: 0, fontSize: 12, color: 'var(--text-muted)' }}>February 18, 2025 with Dr. Rios. Results are good.</p>
          </div>
          <div className="card" style={{ padding: 18, background: 'linear-gradient(135deg, rgba(245,124,0,0.1) 0%, rgba(245,124,0,0.05) 100%)' }}>
            <h4 style={{ margin: '0 0 8px', fontSize: 14 }}>🎯 Goals</h4>
            <p style={{ margin: 0, fontSize: 12, color: 'var(--text-muted)' }}>Continue daily walks and maintain hydration habits.</p>
          </div>
        </div>
      </div>

      {/* Booking Appointment Modal */}
      {showBookingModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 60, padding: 20 }}>
          <div style={{ width: '100%', maxWidth: 420, background: '#fff', borderRadius: 12, padding: 24, boxShadow: '0 10px 40px rgba(0,0,0,0.25)' }}>
            <h3 style={{ margin: '0 0 16px', fontSize: 18 }}>Book an Appointment</h3>
            <form onSubmit={handleBookAppointment} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="form-group">
                <label className="form-label">Select Doctor</label>
                <select className="form-input" value={bookingForm.doctor} onChange={e => setBookingForm({...bookingForm, doctor: e.target.value})} required>
                  <option value="">-- Choose a doctor --</option>
                  <option value="Dr. Alejandro Rios">Dr. Alejandro Rios (Internal Medicine)</option>
                  <option value="Dr. Laura Fuentes">Dr. Laura Fuentes (Cardiology)</option>
                  <option value="Nurse Carmen Ortiz">Nurse Carmen Ortiz (Nursing Care)</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Preferred Date</label>
                <input className="form-input" type="date" value={bookingForm.date} onChange={e => setBookingForm({...bookingForm, date: e.target.value})} required />
              </div>
              <div className="form-group">
                <label className="form-label">Preferred Time</label>
                <select className="form-input" value={bookingForm.time} onChange={e => setBookingForm({...bookingForm, time: e.target.value})} required>
                  <option value="">-- Choose time --</option>
                  <option value="09:00 AM">09:00 AM</option>
                  <option value="10:00 AM">10:00 AM</option>
                  <option value="02:00 PM">02:00 PM</option>
                  <option value="03:00 PM">03:00 PM</option>
                </select>
              </div>
              <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
                <button type="button" className="btn btn-outline" onClick={() => setShowBookingModal(false)} style={{ flex: 1 }}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Book</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
