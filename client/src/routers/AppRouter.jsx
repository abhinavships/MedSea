// src/routers/AppRouter.jsx
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AppLayout from "../components/layout/AppLayout";
import LoginPage       from "../pages/login/LoginPage";
import DashboardPage   from "../pages/dashboard/DashboardPage";
import PatientsPage    from "../pages/patients/PatientsPage";
import AppointmentsPage from "../pages/appointments/AppointmentsPage";
import RecordsPage     from "../pages/records/RecordsPage";
import IcdPage         from "../pages/icd/IcdPage";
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
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard"    element={<DashboardPage />} />
          <Route path="patients"     element={<PatientsPage />} />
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
