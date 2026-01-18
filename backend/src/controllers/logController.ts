import { Request, Response } from "express";
import pool from "../config/database";

export const getLogs = async (req: Request, res: Response): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 50;
    const offset = (page - 1) * limit;
    const eventType = req.query.eventType as string | undefined;

    let query = "SELECT * FROM event_logs";
    const params: any[] = [];
    const conditions: string[] = [];

    if (eventType) {
      conditions.push("event_type = $1");
      params.push(eventType);
    }

    if (conditions.length > 0) {
      query += " WHERE " + conditions.join(" AND ");
    }

    // Determine parameter index for limit/offset
    let nextParamIndex = params.length + 1;

    query += ` ORDER BY created_at DESC LIMIT $${nextParamIndex} OFFSET $${nextParamIndex + 1}`;
    params.push(limit, offset);

    const result = await pool.query(query, params);

    // Get total count
    let countQuery = "SELECT COUNT(*) FROM event_logs";
    const countParams: any[] = [];

    if (eventType) {
      countQuery += " WHERE event_type = $1";
      countParams.push(eventType);
    }

    const countResult = await pool.query(countQuery, countParams);
    const total = parseInt(countResult.rows[0].count);

    res.json({
      success: true,
      data: {
        logs: result.rows,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error: any) {
    console.error("Error fetching logs:", error);
    res.status(500).json({ success: false, error: "Failed to fetch logs" });
  }
};
