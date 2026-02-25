require("dotenv").config();
const { Pool } = require("pg");
const bcrypt = require("bcrypt");

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl: process.env.DB_SSL === "true" ? { rejectUnauthorized: false } : false,
});

async function seed() {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Hash passwords
    const adminPass = await bcrypt.hash("admin123", 10);
    const doctorPass = await bcrypt.hash("doctor123", 10);
    const patientPass = await bcrypt.hash("patient123", 10);

    // 1️⃣ SUPER ADMIN
    await client.query(
      `
      INSERT INTO users (email, password_hash, role)
      VALUES ($1, $2, 'SUPER_ADMIN')
      ON CONFLICT (email) DO NOTHING
      `,
      ["admin@cavista.com", adminPass]
    );

    // 2️⃣ CLINICIAN USER
    const clinicianUser = await client.query(
      `
      INSERT INTO users (email, password_hash, role)
      VALUES ($1, $2, 'CLINICIAN')
      ON CONFLICT (email) DO UPDATE SET email = EXCLUDED.email
      RETURNING id
      `,
      ["doctor@cavista.com", doctorPass]
    );

    const clinicianUserId =
      clinicianUser.rows[0]?.id ||
      (
        await client.query("SELECT id FROM users WHERE email = $1", [
          "doctor@cavista.com",
        ])
      ).rows[0].id;

    // Clinician profile
    await client.query(
      `
      INSERT INTO clinicians (
        user_id, first_name, last_name, specialty, rating, phone, hospital_name
      )
      VALUES ($1, 'Aman', 'Morghade', 'Cardiology', 4.8, '+91-9999999999', 'Apollo Hospital')
      ON CONFLICT (user_id) DO NOTHING
      `,
      [clinicianUserId]
    );

    // 3️⃣ PATIENT USER
    const patientUser = await client.query(
      `
      INSERT INTO users (email, password_hash, role)
      VALUES ($1, $2, 'PATIENT')
      ON CONFLICT (email) DO UPDATE SET email = EXCLUDED.email
      RETURNING id
      `,
      ["patient@cavista.com", patientPass]
    );

    const patientUserId =
      patientUser.rows[0]?.id ||
      (
        await client.query("SELECT id FROM users WHERE email = $1", [
          "patient@cavista.com",
        ])
      ).rows[0].id;

    // Patient profile
    await client.query(
      `
      INSERT INTO patients (
        user_id, first_name, last_name, date_of_birth, emergency_contact
      )
      VALUES ($1, 'Test', 'Patient', '1995-05-20', '+91-8888888888')
      ON CONFLICT (user_id) DO NOTHING
      `,
      [patientUserId]
    );

    // Get clinician + patient ids
    const clinicianId = (
      await client.query(
        "SELECT id FROM clinicians WHERE user_id = $1",
        [clinicianUserId]
      )
    ).rows[0].id;

    const patientId = (
      await client.query(
        "SELECT id FROM patients WHERE user_id = $1",
        [patientUserId]
      )
    ).rows[0].id;

    // 4️⃣ CONSULTATION
    const consultation = await client.query(
      `
      INSERT INTO consultations (clinician_id, patient_id, status)
      VALUES ($1, $2, 'IN_PROGRESS')
      RETURNING id
      `,
      [clinicianId, patientId]
    );

    const consultationId = consultation.rows[0].id;

    // 5️⃣ MEDICAL RECORD
    await client.query(
      `
      INSERT INTO medical_records (
        consultation_id,
        transcript,
        ml_entities,
        clinical_soap,
        patient_plan
      )
      VALUES (
        $1,
        'Patient reports mild chest pain for 2 days.',
        '{"symptoms":["chest pain"],"duration":"2 days"}',
        '{"S":"Chest pain","O":"Vitals stable","A":"Possible angina","P":"ECG recommended"}',
        '{"medications":["Aspirin"],"follow_up":"1 week"}'
      )
      ON CONFLICT (consultation_id) DO NOTHING
      `,
      [consultationId]
    );

    await client.query("COMMIT");
    console.log("Database seeded successfully");
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("Seeding failed:", err);
  } finally {
    client.release();
    await pool.end();
  }
}

seed();