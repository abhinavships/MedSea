// Role-specific navigation configurations

export const PATIENT_NAV = [
  { to: "/app/patient/dashboard", label: "Dashboard", icon: "dash", group: "Main" },
  { to: "/app/patients/1/profile", label: "My Profile", icon: "user", group: "Main" },
  { to: "/app/patients/1/history", label: "My History", icon: "records", group: "Main" },
  { to: "/app/conversations", label: "Messages", icon: "chat", group: "Communication" },
  { to: "/app/doctors", label: "My Doctors", icon: "patients", group: "Communication" },
];

export const DOCTOR_NAV = [
  { to: "/app/dashboard", label: "Dashboard", icon: "dash", group: "Main" },
  { to: "/app/patients", label: "Patients", icon: "patients", group: "Main" },
  { to: "/app/appointments", label: "Appointments", icon: "appt", group: "Clinical" },
  { to: "/app/records", label: "Records", icon: "records", group: "Clinical" },
  { to: "/app/icd", label: "ICD Codes", icon: "icd", group: "Clinical" },
];

export const ADMIN_NAV = [
  { to: "/app/admin/dashboard", label: "Dashboard", icon: "dash", group: "Main" },
  { to: "/app/patients", label: "Patients", icon: "patients", group: "Main" },
  { to: "/app/users", label: "User Management", icon: "users", group: "Admin" },
  { to: "/app/appointments", label: "Appointments", icon: "appt", group: "Clinical" },
  { to: "/app/records", label: "Records", icon: "records", group: "Clinical" },
];

export const getNavByRole = (role) => {
  const roleMap = {
    "Patient": PATIENT_NAV,
    "Doctor": DOCTOR_NAV,
    "Admin": ADMIN_NAV,
  };
  return roleMap[role] || DOCTOR_NAV;
};
