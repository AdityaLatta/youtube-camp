import { Request, Response } from "express";
import * as aiService from "../services/aiService";
import { logEvent } from "../middleware/logger";

// Generate AI title suggestions
export const suggestTitles = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { currentTitle, description } = req.body;

    if (!currentTitle) {
      res
        .status(400)
        .json({ success: false, error: "Current title is required" });
      return;
    }

    const suggestions = await aiService.generateTitleSuggestions(
      currentTitle,
      description || "",
    );

    await logEvent(req, {
      eventType: "AI",
      eventAction: "Generated title suggestions",
      details: { currentTitle, suggestionsCount: suggestions.length },
    });

    res.json({ success: true, data: suggestions });
  } catch (error: any) {
    console.error("Error generating suggestions:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Failed to generate suggestions",
    });
  }
};
