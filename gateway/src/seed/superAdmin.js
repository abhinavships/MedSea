const bcrypt = require('bcrypt');
const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const SUPER_ADMIN = {
  email: 'admin@gmail.com',
  password: "test@123",  // Change this in production!
  firstName: 'Super',
  lastName: 'Admin'
};

async function seedSuperAdmin() {
  const client = await pool.connect();
  
  try {
    console.log('🔄 Starting Super Admin seeding...\n');
    
    await client.query('BEGIN');

    // Check if super admin already exists
    const existingUser = await client.query(
      'SELECT id, email, role FROM users WHERE email = $1',
      [SUPER_ADMIN.email]
    );

    if (existingUser.rows.length > 0) {
      const user = existingUser.rows[0];
      
      if (user.role === 'SUPER_ADMIN') {
        console.log('✅ Super Admin already exists:', user.email);
        console.log('   User ID:', user.id);
        await client.query('ROLLBACK');
        return;
      }
      
      // Update existing user to SUPER_ADMIN
      await client.query(
        'UPDATE users SET role = $1 WHERE id = $2',
        ['SUPER_ADMIN', user.id]
      );
      
      console.log('✅ Updated existing user to SUPER_ADMIN:', user.email);
      console.log('   User ID:', user.id);
      
    } else {
      // Hash password
      const saltRounds = 10;
      const passwordHash = await bcrypt.hash(SUPER_ADMIN.password, saltRounds);

      // Create new super admin user
      const userResult = await client.query(
        `INSERT INTO users (email, password_hash, role, created_at)
         VALUES ($1, $2, 'SUPER_ADMIN', NOW())
         RETURNING id, email, role`,
        [SUPER_ADMIN.email, passwordHash]
      );

      const newUser = userResult.rows[0];
      console.log('✅ Created Super Admin user');
      console.log('   Email:', newUser.email);
      console.log('   User ID:', newUser.id);
      console.log('   Role:', newUser.role);
    }

    await client.query('COMMIT');
    
    console.log('\n========================================');
    console.log('🎉 Super Admin seeding complete!');
    console.log('========================================');
    console.log('\n📧 Login credentials:');
    console.log(`   Email:    ${SUPER_ADMIN.email}`);
    console.log(`   Password: ${SUPER_ADMIN.password}`);
    console.log('\n⚠️  Please change the password after first login!\n');

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Error seeding Super Admin:', error.message);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

// Run the seeder
seedSuperAdmin()
  .then(() => {
    process.exit(0);
  })
  .catch((error) => {
    console.error('Seeding failed:', error);
    process.exit(1);
  });