import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { UIProvider } from './context/UIContext';
import { PatientProvider } from './context/PatientContext';
import { ClinicianProvider } from './context/ClinicianContext';
import { ConsultationProvider } from './context/ConsultationContext';
import { MedicalRecordProvider } from './context/MedicalRecordContext';
// 1. Import the ThemeProvider
import { ThemeProvider } from './context/ThemeContext'; 
import { AppRouter } from './routers/AppRouter';
import './styles/global.css';

export default function App() {
  return (
    <BrowserRouter basename="/MedSea">
      {/* 2. Wrap everything in ThemeProvider */}
      <ThemeProvider> 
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
                      }}
                    />
                  </MedicalRecordProvider>
                </ConsultationProvider>
              </ClinicianProvider>
            </PatientProvider>
          </UIProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}