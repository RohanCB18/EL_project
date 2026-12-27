import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, ".env") });

import authRoutes from "./matchmaking/routes/auth.routes.js";
import matchmakingRoutes from "./matchmaking/routes/matchmaking.routes.js";
import studentRoutes from "./matchmaking/routes/student.routes.js";
import notificationRoutes from "./matchmaking/routes/notification.routes.js";
import projectRoutes from "./matchmaking/routes/project.routes.js";
import opportunityRoutes from "./matchmaking/routes/opportunity.routes.js";
import adminRoutes from "./matchmaking/routes/admin.routes.js";

const app = express();

// Allowed Frontend Origins
const allowedOrigins = [
  "http://localhost:3000",
  "http://127.0.0.1:3000",
];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      if (
        allowedOrigins.includes(origin) ||
        /^http:\/\/(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+):3000$/.test(origin)
      ) {
        return callback(null, true);
      }
      return callback(null, true); // Allow during development
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.options("*", cors());
app.use(express.json());

// Health check
app.get("/", (req, res) => {
  res.send("CampusConnect AIML Backend Running");
});

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    platform: "CampusConnect",
    version: "2.0.0",
    database: "campusconnect_db"
  });
});

// Student & Platform Routes
app.use("/api/auth", authRoutes);
app.use("/api/matchmaking", matchmakingRoutes);
app.use("/api/student", studentRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/opportunities", opportunityRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/admin", adminRoutes);

export default app;
