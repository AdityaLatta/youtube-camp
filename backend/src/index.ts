import express from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";
import pool from "./config/database";
import routes from "./routes";
import { requestLogger } from "./middleware/logger";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler";
import fs from "fs";
import path from "path";

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(helmet());
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use(requestLogger);

// API Routes
app.use("/api", routes);

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

// Run migrations
const runMigrations = async (): Promise<void> => {
  try {
    // In production, migrations are in dist/migrations; in dev, they're in migrations
    const migrationPath = path.join(
      __dirname,
      "..",
      "migrations",
      "001_initial.sql",
    );
    const migrationSQL = fs.readFileSync(migrationPath, "utf-8");
    await pool.query(migrationSQL);
    console.log("Database migrations completed");
  } catch (error) {
    console.error("Migration error:", error);
    throw error;
  }
};

// Start server
const startServer = async (): Promise<void> => {
  try {
    // Test database connection
    await pool.query("SELECT NOW()");
    console.log("Database connected successfully");

    // Run migrations
    await runMigrations();

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
      console.log(
        `Frontend URL: ${process.env.FRONTEND_URL || "http://localhost:3000"}`,
      );
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

startServer();

export default app;
