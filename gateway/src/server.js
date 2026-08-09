const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
require("dotenv").config({ path: ".env.local" });
require("dotenv").config(); // fallback to .env

const app = express();

// Allowed origins for CORS
const allowedOrigins = [
  process.env.CLIENT_URL,
  "http://localhost:5173",
  "http://localhost:3000"
].filter(Boolean);

// Middleware
app.use(cors({
  origin: allowedOrigins,
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(helmet());
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// Health check
app.get("/", (req, res) => {
  res.json({ status: "ok", service: "gateway", timestamp: new Date().toISOString() });
});

app.get("/health", (req, res) => {
  res.json({ status: "healthy" });
});

// Import routes
const authRoutes = require("./routes/authRoutes");
const patientRoutes = require("./routes/patientRoutes");
const clinicianRoutes = require("./routes/clinicianRoutes");
const consultationRoutes = require("./routes/consultationRoutes");
const medicalRecordRoutes = require("./routes/medicalRecordRoutes");
const adminRoutes = require("./routes/adminRoutes");

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/patient", patientRoutes);
app.use("/api/clinician", clinicianRoutes);
app.use("/api/consultation", consultationRoutes);
app.use("/api/medical-record", medicalRecordRoutes);
app.use("/api/admin", adminRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error("Server error:", err);
  res.status(err.status || 500).json({ 
    error: err.message || "Internal server error" 
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Not found" });
});

// Start server
const PORT = process.env.PORT || 8080;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Gateway server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV}`);
});