// Role-specific navigation configurations

export const PATIENT_NAV = [
  // Patient-facing routes (single-user scope)
  { to: "/app/patient/dashboard", label: "Dashboard", icon: "dash", group: "Main" },
  { to: "/app/patient/profile",   label: "My Profile", icon: "users", group: "Main" },
  { to: "/app/patient/records",   label: "My Records",  icon: "records", group: "Main" },
  { to: "/app/patient/appointments", label: "My Appointments", icon: "appt", group: "Clinical" },
  { to: "/app/patient/conversations", label: "Messages", icon: "chat", group: "Communication" },
  { to: "/app/doctors", label: "My Doctors", icon: "patients", group: "Communication" },
];

export const DOCTOR_NAV = [
  { to: "/app/dashboard", label: "Dashboard", icon: "dash", group: "Main" },
  { to: "/app/patients", label: "All Patients", icon: "patients", group: "Main" },
  { to: "/app/my-patients", label: "My Patients", icon: "patients", group: "Main" },
  { to: "/app/conversations", label: "Conversations", icon: "chat", group: "Doctors" },
  { to: "/app/appointments", label: "Appointments", icon: "appt", group: "Clinical" },
  { to: "/app/records", label: "Records", icon: "records", group: "Clinical" },
  { to: "/app/icd", label: "ICD Codes", icon: "icd", group: "Clinical" },
  { to: "/app/conversations", label: "Messages", icon: "chat", group: "Communication" },
];

export const ADMIN_NAV = [
  { to: "/app/admin/dashboard", label: "Dashboard", icon: "dash", group: "Main" },
  { to: "/app/patients", label: "Patients", icon: "patients", group: "Main" },
  { to: "/app/users", label: "User Management", icon: "users", group: "Admin" },
  { to: "/app/appointments", label: "Appointments", icon: "appt", group: "Clinical" },
  { to: "/app/records", label: "Records", icon: "records", group: "Clinical" },
  { to: "/app/conversations", label: "Messages", icon: "chat", group: "Communication" },
];

export const getNavByRole = (role) => {
  const r = String(role || '').toLowerCase();
  if (['patient', 'pat', 'p'].some(k => r.includes(k))) return PATIENT_NAV;
  if (['doctor', 'physician', 'clinician', 'dr'].some(k => r.includes(k))) return DOCTOR_NAV;
  if (['admin', 'super', 'super_admin', 'super admin'].some(k => r.includes(k))) return ADMIN_NAV;
  // fallback: if role is uppercase schema like 'PATIENT' or 'CLINICIAN'
  if (r === 'patient') return PATIENT_NAV;
  if (r === 'clinician' || r === 'physician') return DOCTOR_NAV;
  if (r === 'super_admin' || r === 'admin') return ADMIN_NAV;
  // final fallback
  return DOCTOR_NAV;
};
