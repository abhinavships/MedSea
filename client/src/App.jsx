import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { UIProvider } from './context/UIContext';
import { PatientProvider } from './context/PatientContext';
import { ClinicianProvider } from './context/ClinicianContext';
import { ConsultationProvider } from './context/ConsultationContext';
import { MedicalRecordProvider } from './context/MedicalRecordContext';
import { AppRouter } from './routers/AppRouter';
import './styles/global.css';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <UIProvider>
          <PatientProvider>
            <ClinicianProvider>
              <ConsultationProvider>
                <MedicalRecordProvider>
          <AppRouter />
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#1f2937',
                color: '#f9fafb',
                borderRadius: '12px',
                padding: '16px',
              },
              success: {
                iconTheme: {
                  primary: '#10b981',
                  secondary: '#f9fafb',
                },
              },
              error: {
                iconTheme: {
                  primary: '#ef4444',
                  secondary: '#f9fafb',
                },
              },
            }}
          />
                  </MedicalRecordProvider>
              </ConsultationProvider>
            </ClinicianProvider>
          </PatientProvider>
        </UIProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}