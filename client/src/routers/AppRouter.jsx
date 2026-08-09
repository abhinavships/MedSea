import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Layouts
import { DashboardLayout } from '../components/layouts/DashboardLayout';

// Public Pages
import { LandingPage } from '../pages/public/LandingPage';
import { LoginPage } from '../pages/auth/LoginPage';
import { RegisterPage } from '../pages/auth/RegisterPage';
import { ForgotPasswordPage } from '../pages/auth/ForgotPasswordPage';

// Dashboard Pages
import { PatientDashboard } from '../pages/patient/PatientDashboard';
import { ClinicianDashboard } from '../pages/clinician/ClinicianDashboard';

// Patient Pages
import { PatientConsultations } from '../pages/patient/PatientConsultations';
import { PatientMedicalHistory } from '../pages/patient/PatientMedicalHistory';
import { PatientProfile } from '../pages/patient/PatientProfile';
import { PatientRecordingPage } from '../pages/patient/PatientRecordingPage';

// Clinician Pages
import { ClinicianPatients } from '../pages/clinician/ClinicianPatients';
import { ClinicianConsultations } from '../pages/clinician/ClinicianConsultations';
import { NewConsultation } from '../pages/clinician/NewConsultation';
import { ConsultationRoom } from '../pages/clinician/ConsultationRoom';
import { ClinicianProfile } from '../pages/clinician/ClinicianProfile';

// Shared Pages
import { ConsultationDetail } from '../pages/shared/ConsultationDetail';
import { NotFoundPage } from '../pages/public/NotFoundPage';

// Loading Component
import { LoadingScreen } from '../components/ui/LoadingScreen';
import AdminDashboard from '../pages/admin/AdminDashboard';
import AdminUsers from '../pages/admin/AdminUsers';
import ConsultationDetailPage from '../pages/patient/ConsultationDetailPage';

function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return <LoadingScreen />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

function PublicRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <LoadingScreen />;
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

function DashboardRedirect() {
  const { user } = useAuth();
  
  if (user?.role === 'SUPER_ADMIN') {
    return <Navigate to="/admin/dashboard" replace />;
  }
  if (user?.role === 'CLINICIAN') {
    return <ClinicianDashboard />;
  }
  return <PatientDashboard />;
}

export function AppRouter() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />
      <Route path="/forgot-password" element={<PublicRoute><ForgotPasswordPage /></PublicRoute>} />

      {/* Protected Dashboard Routes */}
      <Route path="/" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
        <Route path="dashboard" element={<DashboardRedirect />} />
        
        {/* Patient Routes */}
        <Route path="consultations" element={<ProtectedRoute allowedRoles={['PATIENT']}><PatientConsultations /></ProtectedRoute>} />
        <Route path="medical-history" element={<ProtectedRoute allowedRoles={['PATIENT']}><PatientMedicalHistory /></ProtectedRoute>} />
        <Route path="record" element={<ProtectedRoute allowedRoles={['PATIENT']}><PatientRecordingPage /></ProtectedRoute>} />
        
        {/* Clinician Routes */}
        <Route path="clinician/dashboard" element={<ProtectedRoute allowedRoles={['CLINICIAN']}><ClinicianDashboard /></ProtectedRoute>} />
        <Route path="patients" element={<ProtectedRoute allowedRoles={['CLINICIAN']}><ClinicianPatients /></ProtectedRoute>} />
        <Route path="clinician/consultations" element={<ProtectedRoute allowedRoles={['CLINICIAN']}><ClinicianConsultations /></ProtectedRoute>} />
        <Route path="new-consultation" element={<ProtectedRoute allowedRoles={['CLINICIAN']}><NewConsultation /></ProtectedRoute>} />
        <Route path="consultation/:id" element={<ProtectedRoute><ConsultationDetailPage /></ProtectedRoute>} />
        
        {/* Admin Routes */}
        <Route path="admin/dashboard" element={<ProtectedRoute allowedRoles={['SUPER_ADMIN']}><AdminDashboard /></ProtectedRoute>} />
        <Route path="admin/users" element={<ProtectedRoute allowedRoles={['SUPER_ADMIN']}><AdminUsers /></ProtectedRoute>} />
        <Route path="admin/clinicians" element={<ProtectedRoute allowedRoles={['SUPER_ADMIN']}><AdminUsers /></ProtectedRoute>} />
        <Route path="admin/patients" element={<ProtectedRoute allowedRoles={['SUPER_ADMIN']}><AdminUsers /></ProtectedRoute>} />
        <Route path="admin/analytics" element={<ProtectedRoute allowedRoles={['SUPER_ADMIN']}><AdminDashboard /></ProtectedRoute>} />
        <Route path="admin/settings" element={<ProtectedRoute allowedRoles={['SUPER_ADMIN']}><AdminDashboard /></ProtectedRoute>} />

        {/* Shared Routes */}
        <Route path="profile" element={<ProtectedRoute allowedRoles={['PATIENT']}><PatientProfile /></ProtectedRoute>} />
        <Route path="clinician/profile" element={<ProtectedRoute allowedRoles={['CLINICIAN']}><ClinicianProfile /></ProtectedRoute>} />
      </Route>

      {/* Consultation Room - Full Screen */}
      <Route path="/room/:id" element={<ProtectedRoute allowedRoles={['CLINICIAN']}><ConsultationRoom /></ProtectedRoute>} />

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}