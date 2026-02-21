// src/data/seedData.js
export const PATIENTS = [
  { id: 1, name: "María González",  age: 34, gender: "F", blood: "A+",  status: "active",   condition: "Hypertension",       lastVisit: "Feb 18, 2025", avatar: "#1ea08e" },
  { id: 2, name: "Carlos Ramírez",  age: 52, gender: "M", blood: "O+",  status: "critical", condition: "Diabetes T2",         lastVisit: "Feb 19, 2025", avatar: "#f06b5d" },
  { id: 3, name: "Ana Torres",      age: 28, gender: "F", blood: "B-",  status: "new",      condition: "Migraine",            lastVisit: "Feb 20, 2025", avatar: "#f5a623" },
  { id: 4, name: "Luis Mendoza",    age: 61, gender: "M", blood: "AB+", status: "active",   condition: "Osteoarthritis",      lastVisit: "Feb 15, 2025", avatar: "#5b7fa6" },
  { id: 5, name: "Sofia Vargas",    age: 45, gender: "F", blood: "O-",  status: "active",   condition: "Anxiety Disorder",    lastVisit: "Feb 10, 2025", avatar: "#2dbdaa" },
  { id: 6, name: "Javier Cruz",     age: 39, gender: "M", blood: "A-",  status: "new",      condition: "Asthma",              lastVisit: "Feb 21, 2025", avatar: "#116659" },
  { id: 7, name: "Elena Morales",   age: 55, gender: "F", blood: "B+",  status: "active",   condition: "Chronic Kidney Dis.", lastVisit: "Feb 12, 2025", avatar: "#8e44ad" },
  { id: 8, name: "Roberto Castillo",age: 48, gender: "M", blood: "O+",  status: "critical", condition: "Heart Failure",       lastVisit: "Feb 21, 2025", avatar: "#c0392b" },
];

export const APPOINTMENTS = [
  { id: 1, time: "08:30", ampm: "AM", patient: "María González",   type: "Follow-up",    doctor: "Dr. Rios",    color: "#1ea08e", status: "confirmed" },
  { id: 2, time: "09:15", ampm: "AM", patient: "Carlos Ramírez",   type: "Lab Review",   doctor: "Dr. Rios",    color: "#f06b5d", status: "confirmed" },
  { id: 3, time: "10:00", ampm: "AM", patient: "Ana Torres",       type: "New Patient",  doctor: "Dr. Fuentes", color: "#f5a623", status: "pending"   },
  { id: 4, time: "11:30", ampm: "AM", patient: "Luis Mendoza",     type: "Procedure",    doctor: "Dr. Rios",    color: "#5b7fa6", status: "confirmed" },
  { id: 5, time: "02:00", ampm: "PM", patient: "Sofia Vargas",     type: "Consultation", doctor: "Dr. Fuentes", color: "#2dbdaa", status: "pending"   },
  { id: 6, time: "03:30", ampm: "PM", patient: "Roberto Castillo", type: "Emergency",    doctor: "Dr. Rios",    color: "#c0392b", status: "confirmed" },
];

export const RECORDS = [
  { id: 1, patient: "María González",   date: "Feb 18", type: "Consultation", icd: "I10",    diagnosis: "Essential Hypertension",        doctor: "Dr. Rios"    },
  { id: 2, patient: "Carlos Ramírez",   date: "Feb 19", type: "Lab Review",   icd: "E11.9",  diagnosis: "Type 2 Diabetes",               doctor: "Dr. Rios"    },
  { id: 3, patient: "Ana Torres",       date: "Feb 20", type: "Emergency",    icd: "G43.9",  diagnosis: "Migraine, unspecified",          doctor: "Dr. Fuentes" },
  { id: 4, patient: "Luis Mendoza",     date: "Feb 15", type: "Follow-up",    icd: "M19.90", diagnosis: "Osteoarthritis, unspecified",    doctor: "Dr. Fuentes" },
  { id: 5, patient: "Sofia Vargas",     date: "Feb 10", type: "Consultation", icd: "F41.1",  diagnosis: "Generalized Anxiety Disorder",   doctor: "Dr. Rios"    },
  { id: 6, patient: "Roberto Castillo", date: "Feb 21", type: "Emergency",    icd: "I50.9",  diagnosis: "Heart Failure, unspecified",     doctor: "Dr. Rios"    },
];

export const ICD_LIST = [
  { code: "I10",    name: "Essential (primary) hypertension" },
  { code: "E11.9",  name: "Type 2 diabetes mellitus without complications" },
  { code: "J06.9",  name: "Acute upper respiratory infection, unspecified" },
  { code: "G43.9",  name: "Migraine, unspecified" },
  { code: "M19.90", name: "Unspecified osteoarthritis, unspecified site" },
  { code: "F41.1",  name: "Generalized anxiety disorder" },
  { code: "J45.9",  name: "Asthma, unspecified" },
  { code: "K21.0",  name: "Gastro-esophageal reflux disease with oesophagitis" },
  { code: "N39.0",  name: "Urinary tract infection, site not specified" },
  { code: "L30.9",  name: "Dermatitis, unspecified" },
  { code: "I50.9",  name: "Heart failure, unspecified" },
  { code: "N18.3",  name: "Chronic kidney disease, stage 3" },
];

export const USERS = [
  { id: 1, name: "Dr. Alejandro Rios",   role: "Physician", email: "a.rios@medsea.com",    status: "active",   patients: 128 },
  { id: 2, name: "Dr. Laura Fuentes",    role: "Physician", email: "l.fuentes@medsea.com",  status: "active",   patients: 94  },
  { id: 3, name: "Nurse Carmen Ortiz",   role: "Nurse",     email: "c.ortiz@medsea.com",    status: "active",   patients: 0   },
  { id: 4, name: "Admin Petra Salas",    role: "Admin",     email: "p.salas@medsea.com",    status: "inactive", patients: 0   },
];

// JS representations of the PostgreSQL schema for development/testing/demo.
export const DB_USERS = [
  {
    id: '6f1c2b8a-3f4a-4d6a-9a1b-111111111111',
    email: 'a.rios@medsea.com',
    password_hash: '<hashed_password_placeholder>',
    role: 'CLINICIAN',
    created_at: '2025-02-01T10:00:00Z',
    updated_at: '2025-02-20T12:00:00Z'
  },
  {
    id: '6f1c2b8a-3f4a-4d6a-9a1b-222222222222',
    email: 'patient1@medsea.com',
    password_hash: '<hashed_password_placeholder>',
    role: 'PATIENT',
    created_at: '2025-02-10T09:00:00Z',
    updated_at: '2025-02-10T09:00:00Z'
  },
  {
    id: '6f1c2b8a-3f4a-4d6a-9a1b-333333333333',
    email: 'admin@medsea.com',
    password_hash: '<hashed_password_placeholder>',
    role: 'SUPER_ADMIN',
    created_at: '2025-01-15T08:00:00Z',
    updated_at: '2025-02-18T07:30:00Z'
  }
];

export const DB_CLINICIANS = [
  {
    id: '9a2e4c6d-1111-4444-aaaa-123456789abc',
    user_id: '6f1c2b8a-3f4a-4d6a-9a1b-111111111111',
    first_name: 'Alejandro',
    last_name: 'Rios',
    specialty: 'Internal Medicine'
  }
];

export const DB_PATIENTS = [
  {
    id: '2b3d4f5a-2222-5555-bbbb-abcdef123456',
    user_id: '6f1c2b8a-3f4a-4d6a-9a1b-222222222222',
    first_name: 'María',
    last_name: 'González',
    date_of_birth: '1991-07-12',
    emergency_contact: '+1234567890'
  }
];

export const DB_CONSULTATIONS = [
  {
    id: '3c4d5e6f-3333-6666-cccc-fedcba654321',
    clinician_id: '9a2e4c6d-1111-4444-aaaa-123456789abc',
    patient_id: '2b3d4f5a-2222-5555-bbbb-abcdef123456',
    status: 'IN_PROGRESS',
    started_at: '2026-02-20T09:30:00Z',
    ended_at: null
  }
];

export const DB_MEDICAL_RECORDS = [
  {
    id: '4d5e6f7a-4444-7777-dddd-112233445566',
    consultation_id: '3c4d5e6f-3333-6666-cccc-fedcba654321',
    audio_file_url: null,
    transcript: 'Patient presented with elevated blood pressure and headaches.',
    ml_entities: { medications: [], conditions: ['Hypertension'] },
    rag_grounding: { sources: [] },
    clinical_soap: { subjective: 'Headache', objective: { bp: '150/95' }, assessment: ['Hypertension'], plan: ['Start ACE inhibitor'] },
    patient_plan: { follow_up: '2 weeks' },
    signed_off_at: null,
    created_at: '2026-02-20T10:15:00Z'
  }
];
