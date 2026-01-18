import { Request, Response, NextFunction } from "express";
import pool from "../config/database";

// Basic request logger middleware
export const requestLogger = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  console.log(`${req.method} ${req.originalUrl}`);
  next();
};

// Log event to database
export const logEvent = async (
  req: Request,
  data: {
    eventType: string;
    eventAction: string;
    resourceType?: string | null;
    resourceId?: string | null;
    details?: any;
  },
) => {
  try {
    const ipAddress = req.ip || req.socket.remoteAddress || "UNKNOWN";
    const userAgent = req.get("User-Agent") || "UNKNOWN";

    await pool.query(
      `INSERT INTO event_logs 
       (event_type, event_action, resource_type, resource_id, details, ip_address, user_agent, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, CURRENT_TIMESTAMP)`,
      [
        data.eventType,
        data.eventAction,
        data.resourceType || null,
        data.resourceId || null,
        data.details ? JSON.stringify(data.details) : null,
        ipAddress,
        userAgent,
      ],
    );
  } catch (error) {
    console.error("Failed to log event:", error);
    // Don't block the request if logging fails
  }
};
