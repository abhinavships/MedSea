// src/App.jsx
import "./styles/global.css";
import { AuthProvider }        from "./context/AuthContext";
import { PatientProvider }     from "./context/PatientContext";
import { AppointmentProvider } from "./context/AppointmentContext";
import { RecordProvider }      from "./context/RecordContext";
import { UIProvider }          from "./context/UIContext";
import AppRouter               from "./routers/AppRouter";

export default function App() {
  return (
    <AuthProvider>
      <UIProvider>
        <PatientProvider>
          <AppointmentProvider>
            <RecordProvider>
              <AppRouter />
            </RecordProvider>
          </AppointmentProvider>
        </PatientProvider>
      </UIProvider>
    </AuthProvider>
  );
}
