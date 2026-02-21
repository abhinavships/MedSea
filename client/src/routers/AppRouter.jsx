// src/routers/AppRouter.jsx
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AppLayout from "../components/layout/AppLayout";
import LoginPage       from "../pages/login/LoginPage";
import DashboardPage   from "../pages/dashboard/DashboardPage";
import LandingPage     from "../pages/landing/LandingPage";
import PatientDashboard from "../pages/dashboard/PatientDashboard";
import DoctorDashboard  from "../pages/dashboard/DoctorDashboard";
import AdminDashboard   from "../pages/dashboard/AdminDashboard";
import PatientsPage    from "../pages/patients/PatientsPage";
import AppointmentsPage from "../pages/appointments/AppointmentsPage";
import RecordsPage     from "../pages/records/RecordsPage";
import IcdPage         from "../pages/icd/IcdPage";
import PatientProfile  from "../pages/patients/PatientProfile";
import PatientHistory  from "../pages/patients/PatientHistory";
import ConversationPage from "../pages/patient/ConversationPage";
import DoctorsListPage from "../pages/patient/DoctorsListPage";
import UsersPage       from "../pages/users/UsersPage";
import ErrorPage       from "../pages/error/ErrorPage";

function ProtectedRoute({ children }) {
  const { currentUser } = useAuth();
  return currentUser ? children : <Navigate to="/login" replace />;
}

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login/:role?" element={<LoginPage />} />

        <Route
          path="/app"
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/app/dashboard" replace />} />
          <Route path="dashboard"    element={<DashboardPage />} />
          <Route path="patient/dashboard" element={<PatientDashboard />} />
          <Route path="doctor/dashboard"  element={<DoctorDashboard />} />
          <Route path="admin/dashboard"   element={<AdminDashboard />} />
          <Route path="patients"     element={<PatientsPage />} />
          <Route path="patients/:id/profile" element={<PatientProfile />} />
          <Route path="patients/:id/history" element={<PatientHistory />} />
          <Route path="conversations" element={<ConversationPage />} />
          <Route path="doctors" element={<DoctorsListPage />} />
          <Route path="appointments" element={<AppointmentsPage />} />
          <Route path="records"      element={<RecordsPage />} />
          <Route path="icd"          element={<IcdPage />} />
          <Route path="users"        element={<UsersPage />} />
          <Route path="*"            element={<ErrorPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
