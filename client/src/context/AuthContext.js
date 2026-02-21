// src/context/AuthContext.js
import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);

  const login = (email, password, role = "doctor") => {
    // Replace with real API call
    const roleMap = {
      patient: { name: "María González", role: "Patient", initials: "MG" },
      doctor:  { name: "Dr. Alejandro Rios", role: "Doctor", initials: "DR" },
      admin:   { name: "Admin Petra Salas", role: "Admin", initials: "PS" },
    };
    const roleData = roleMap[role] || roleMap.doctor;
    const user = {
      id: 1,
      name: roleData.name,
      role: roleData.role,
      email,
      initials: roleData.initials,
    };
    setCurrentUser(user);
    return user;
  };

  const register = (name, email, password, role = "patient") => {
    // Replace with real API call/validation
    const roleMap = {
      patient: { role: "Patient" },
      doctor:  { role: "Doctor" },
      admin:   { role: "Admin" },
    };
    const roleData = roleMap[role] || roleMap.patient;
    const newUser = {
      id: Math.floor(Math.random() * 10000) + 2,
      name: name || "New User",
      role: roleData.role,
      email,
      initials: (name || "NU").split(" ").map(s => s[0]).join("").toUpperCase().slice(0,2),
    };
    setCurrentUser(newUser);
    return newUser;
  };

  const logout = () => setCurrentUser(null);

  return (
    <AuthContext.Provider value={{ currentUser, login, logout, register }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
