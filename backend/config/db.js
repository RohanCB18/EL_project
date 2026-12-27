import pkg from "pg";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, "../.env") });

const { Pool } = pkg;

export const pool = new Pool({
  host: process.env.PG_HOST || process.env.MM_DB_HOST || "localhost",
  port: parseInt(process.env.PG_PORT || process.env.MM_DB_PORT || "5432", 10),
  database: process.env.PG_DATABASE || process.env.MM_DB_NAME || "campusconnect_db",
  user: process.env.PG_USER || process.env.MM_DB_USER || "postgres",
  password: process.env.PG_PASSWORD || process.env.MM_DB_PASSWORD,
});

// Alias for existing codebase compatibility
export const matchmakingPool = pool;

pool.on("connect", () => {
  // Connected to campusconnect_db
});

pool.on("error", (err) => {
  console.error("CampusConnect DB Pool Error:", err.message);
});

export default pool;
