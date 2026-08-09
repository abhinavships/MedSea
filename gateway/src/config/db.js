require("dotenv").config({ path: ".env.local" });
require("dotenv").config(); // fallback to .env
const { Pool } = require("pg");

// Support both TCP (local/remote) and Unix socket (GCP Cloud Run) connections
const poolConfig = process.env.DB_SOCKET_PATH
  ? {
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      host: process.env.DB_SOCKET_PATH,
    }
  : {
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      host: process.env.DB_HOST || "localhost",
      port: parseInt(process.env.DB_PORT) || 5432,
    };

const pool = new Pool(poolConfig);

module.exports = pool;