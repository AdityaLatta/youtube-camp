import { Request, Response } from "express";
import * as youtubeService from "../services/youtubeService";
import { logEvent } from "../middleware/logger";

// Get YouTube OAuth URL
export const getAuthUrl = (req: Request, res: Response): void => {
  try {
    const url = youtubeService.getAuthUrl();
    res.json({ success: true, url });
  } catch (error: any) {
    console.error("Error generating auth URL:", error);
    res
      .status(500)
      .json({ success: false, error: "Failed to generate auth URL" });
  }
};

// Handle OAuth callback
export const handleAuthCallback = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const code = req.query.code as string;
    if (!code) {
      res.status(400).json({ success: false, error: "No code provided" });
      return;
    }

    await youtubeService.exchangeCodeForTokens(code);

    await logEvent(req, {
      eventType: "AUTH",
      eventAction: "Authenticated with YouTube",
    });

    // Redirect to frontend with success param
    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:3000";
    res.redirect(`${frontendUrl}?auth=success`);
  } catch (error: any) {
    console.error("Auth callback error:", error);
    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:3000";
    res.redirect(`${frontendUrl}?auth=error`);
  }
};

// Check auth status
export const checkAuthStatus = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const authenticated = await youtubeService.loadTokens();
    res.json({ success: true, data: { authenticated } });
  } catch (error) {
    console.error("Error checking auth status:", error);
    res
      .status(500)
      .json({ success: false, error: "Failed to check auth status" });
  }
};
