const express = require("express");
const router = express.Router();
const { authenticate, authorize } = require("../middleware/auth");
const { ROLES } = require("../constants/roles");
const pool = require("../config/db");

// All admin routes require SUPER_ADMIN role
router.use(authenticate);
router.use(authorize(ROLES.SUPER_ADMIN));

// Get dashboard stats
router.get("/stats", async (req, res) => {
  try {
    const usersResult = await pool.query("SELECT COUNT(*) FROM users");
    const cliniciansResult = await pool.query("SELECT COUNT(*) FROM clinicians");
    const patientsResult = await pool.query("SELECT COUNT(*) FROM patients");
    const consultationsResult = await pool.query("SELECT COUNT(*) FROM consultations");

    // Recent activity
    const recentActivityResult = await pool.query(`
      SELECT 
        'consultation' as type,
        'New consultation created' as description,
        created_at as timestamp
      FROM consultations
      ORDER BY created_at DESC
      LIMIT 10
    `);

    res.json({
      stats: {
        totalUsers: parseInt(usersResult.rows[0].count),
        totalClinicians: parseInt(cliniciansResult.rows[0].count),
        totalPatients: parseInt(patientsResult.rows[0].count),
        totalConsultations: parseInt(consultationsResult.rows[0].count),
      },
      recentActivity: recentActivityResult.rows
    });
  } catch (error) {
    console.error("Admin stats error:", error);
    res.status(500).json({ message: "Failed to fetch stats" });
  }
});

// Get all users
router.get("/users", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        u.id,
        u.email,
        u.role,
        u.created_at,
        COALESCE(p.first_name, c.first_name) as first_name,
        COALESCE(p.last_name, c.last_name) as last_name
      FROM users u
      LEFT JOIN patients p ON u.id = p.user_id
      LEFT JOIN clinicians c ON u.id = c.user_id
      ORDER BY u.created_at DESC
    `);

    res.json({ users: result.rows });
  } catch (error) {
    console.error("Get users error:", error);
    res.status(500).json({ message: "Failed to fetch users" });
  }
});

// Update user role
router.patch("/users/:userId/role", async (req, res) => {
  const { userId } = req.params;
  const { role } = req.body;

  if (!["PATIENT", "CLINICIAN", "SUPER_ADMIN"].includes(role)) {
    return res.status(400).json({ message: "Invalid role" });
  }

  try {
    await pool.query("UPDATE users SET role = $1 WHERE id = $2", [role, userId]);
    res.json({ message: "Role updated successfully" });
  } catch (error) {
    console.error("Update role error:", error);
    res.status(500).json({ message: "Failed to update role" });
  }
});

// Delete user
router.delete("/users/:userId", async (req, res) => {
  const { userId } = req.params;

  try {
    // Check if trying to delete a super admin
    const userResult = await pool.query("SELECT role FROM users WHERE id = $1", [userId]);
    if (userResult.rows[0]?.role === "SUPER_ADMIN") {
      return res.status(403).json({ message: "Cannot delete super admin" });
    }

    await pool.query("DELETE FROM users WHERE id = $1", [userId]);
    res.json({ message: "User deleted successfully" });
  } catch (error) {
    console.error("Delete user error:", error);
    res.status(500).json({ message: "Failed to delete user" });
  }
});

// Get all clinicians
router.get("/clinicians", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        c.*,
        u.email,
        (SELECT COUNT(*) FROM consultations WHERE clinician_id = c.id) as consultation_count
      FROM clinicians c
      JOIN users u ON c.user_id = u.id
      ORDER BY c.created_at DESC
    `);

    res.json({ clinicians: result.rows });
  } catch (error) {
    console.error("Get clinicians error:", error);
    res.status(500).json({ message: "Failed to fetch clinicians" });
  }
});

// Get all patients
router.get("/patients", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        p.*,
        u.email,
        (SELECT COUNT(*) FROM consultations WHERE patient_id = p.id) as consultation_count,
        (SELECT MAX(created_at) FROM consultations WHERE patient_id = p.id) as last_consultation
      FROM patients p
      JOIN users u ON p.user_id = u.id
      ORDER BY p.created_at DESC
    `);

    res.json({ patients: result.rows });
  } catch (error) {
    console.error("Get patients error:", error);
    res.status(500).json({ message: "Failed to fetch patients" });
  }
});

// Get system analytics
router.get("/analytics", async (req, res) => {
  try {
    // Consultations by status
    const statusResult = await pool.query(`
      SELECT status, COUNT(*) as count
      FROM consultations
      GROUP BY status
    `);

    // Consultations by day (last 30 days)
    const dailyResult = await pool.query(`
      SELECT 
        DATE(created_at) as date,
        COUNT(*) as count
      FROM consultations
      WHERE created_at > NOW() - INTERVAL '30 days'
      GROUP BY DATE(created_at)
      ORDER BY date
    `);

    // Top clinicians
    const topCliniciansResult = await pool.query(`
      SELECT 
        c.first_name,
        c.last_name,
        c.specialty,
        COUNT(cons.id) as consultation_count
      FROM clinicians c
      LEFT JOIN consultations cons ON c.id = cons.clinician_id
      GROUP BY c.id, c.first_name, c.last_name, c.specialty
      ORDER BY consultation_count DESC
      LIMIT 5
    `);

    res.json({
      byStatus: statusResult.rows,
      byDay: dailyResult.rows,
      topClinicians: topCliniciansResult.rows
    });
  } catch (error) {
    console.error("Analytics error:", error);
    res.status(500).json({ message: "Failed to fetch analytics" });
  }
});

module.exports = router;