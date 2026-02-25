require('dotenv').config();
const { Client } = require('pg');
const bcrypt = require('bcrypt');

const doctorsData = [
  { "name": "Dr. Aditi Kulkarni", "email": "aditi.kulkarni@medmail.com", "phone": "9876543210", "hospital_name": "Ruby Care Hospital", "type": "Cardiologist", "rating": 4.8 },
  { "name": "Dr. Rohan Patil", "email": "rohan.patil@healthmail.com", "phone": "9823456712", "hospital_name": "Sahyadri Hospital", "type": "Orthopedic", "rating": 4.6 },
  { "name": "Dr. Neha Shah", "email": "neha.shah@clinicmail.com", "phone": "9811122233", "hospital_name": "Jehangir Hospital", "type": "Dermatologist", "rating": 4.7 },
  { "name": "Dr. Kunal Deshmukh", "email": "kunal.deshmukh@medmail.com", "phone": "9765432190", "hospital_name": "Deenanath Mangeshkar Hospital", "type": "Neurologist", "rating": 4.9 },
  { "name": "Dr. Sneha Joshi", "email": "sneha.joshi@healthmail.com", "phone": "9898989898", "hospital_name": "Apollo Clinic", "type": "Pediatrician", "rating": 4.5 },
  { "name": "Dr. Amit Bhosale", "email": "amit.bhosale@docmail.com", "phone": "9000011111", "hospital_name": "Noble Hospital", "type": "General Physician", "rating": 4.4 },
  { "name": "Dr. Meera Iyer", "email": "meera.iyer@medmail.com", "phone": "9123456789", "hospital_name": "Columbia Asia Hospital", "type": "Gynecologist", "rating": 4.8 },
  { "name": "Dr. Saurabh Gupta", "email": "saurabh.gupta@clinicmail.com", "phone": "9988776655", "hospital_name": "Aditya Birla Hospital", "type": "ENT Specialist", "rating": 4.6 },
  { "name": "Dr. Kavya Nair", "email": "kavya.nair@healthmail.com", "phone": "9090909090", "hospital_name": "Lifepoint Hospital", "type": "Dentist", "rating": 4.3 },
  { "name": "Dr. Arjun Rao", "email": "arjun.rao@medmail.com", "phone": "9871234567", "hospital_name": "Medipoint Hospital", "type": "Psychiatrist", "rating": 4.7 },
  { "name": "Dr. Priyanka More", "email": "priyanka.more@docmail.com", "phone": "9761112233", "hospital_name": "Lokmanya Hospital", "type": "Physiotherapist", "rating": 4.5 },
  { "name": "Dr. Vikram Sinha", "email": "vikram.sinha@healthmail.com", "phone": "9812345678", "hospital_name": "Jupiter Hospital", "type": "Cardiologist", "rating": 4.9 },
  { "name": "Dr. Tanvi Phadke", "email": "tanvi.phadke@clinicmail.com", "phone": "9900112233", "hospital_name": "CityCare Clinic", "type": "General Physician", "rating": 4.2 },
  { "name": "Dr. Nikhil Jain", "email": "nikhil.jain@medmail.com", "phone": "9876541230", "hospital_name": "Wellness Multispeciality Hospital", "type": "Diabetologist", "rating": 4.6 },
  { "name": "Dr. Rahul Chavan", "email": "rahul.chavan@docmail.com", "phone": "9898123456", "hospital_name": "CarePlus Hospital", "type": "Surgeon", "rating": 4.8 }
];

async function seedDatabase() {
    const client = new Client({
        host: process.env.DB_HOST,
        port: process.env.DB_PORT,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
    });

    try {
        await client.connect();
        console.log('Connected to the database.');

        // 1. Safely alter the schema to include the missing fields
        console.log('Altering clinicians table to add rating, phone, and hospital_name...');
        await client.query(`
            ALTER TABLE clinicians 
            ADD COLUMN IF NOT EXISTS rating NUMERIC(3, 1),
            ADD COLUMN IF NOT EXISTS phone VARCHAR(20),
            ADD COLUMN IF NOT EXISTS hospital_name VARCHAR(255);
        `);

        // 2. Hash the universal password
        const plainPassword = 'doctor@123';
        const saltRounds = 10;
        const passwordHash = await bcrypt.hash(plainPassword, saltRounds);

        console.log('Starting seed process...');

        for (const doc of doctorsData) {
            // Strip "Dr." and split name into First and Last
            const cleanName = doc.name.replace('Dr. ', '').trim();
            const nameParts = cleanName.split(' ');
            const firstName = nameParts[0];
            const lastName = nameParts.slice(1).join(' ') || '';

            // Wrap each insert in a transaction to prevent partial records
            await client.query('BEGIN');

            try {
                // Check if user already exists to make the script idempotent
                const checkUser = await client.query('SELECT id FROM users WHERE email = $1', [doc.email]);
                let userId;

                if (checkUser.rows.length > 0) {
                    userId = checkUser.rows[0].id;
                    console.log(`User ${doc.email} exists. Skipping users table...`);
                } else {
                    // Create the Auth record in the users table
                    const userRes = await client.query(`
                        INSERT INTO users (email, password_hash, role)
                        VALUES ($1, $2, 'CLINICIAN')
                        RETURNING id;
                    `, [doc.email, passwordHash]);
                    userId = userRes.rows[0].id;
                }

                // Check if clinician profile exists
                const checkClinician = await client.query('SELECT id FROM clinicians WHERE user_id = $1', [userId]);

                if (checkClinician.rows.length === 0) {
                    // Map "type" to "specialty" and insert profile
                    await client.query(`
                        INSERT INTO clinicians (user_id, first_name, last_name, specialty, phone, hospital_name, rating)
                        VALUES ($1, $2, $3, $4, $5, $6, $7);
                    `, [userId, firstName, lastName, doc.type, doc.phone, doc.hospital_name, doc.rating]);
                    console.log(`Seeded profile: ${doc.name}`);
                }

                await client.query('COMMIT');
            } catch (err) {
                await client.query('ROLLBACK');
                console.error(`Failed to seed ${doc.name}:`, err.message);
            }
        }

        console.log('Database seeding completed successfully!');
    } catch (error) {
        console.error('Fatal error during database operations:', error);
    } finally {
        await client.end();
    }
}

seedDatabase();