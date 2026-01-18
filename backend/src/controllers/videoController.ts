import { Request, Response } from "express";
import * as youtubeService from "../services/youtubeService";
import { logEvent } from "../middleware/logger";

// Get video details
export const getVideoDetails = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const videoId = req.params.videoId as string;
    const video = await youtubeService.getVideoDetails(videoId);

    await logEvent(req, {
      eventType: "VIDEO",
      eventAction: "Fetched video details",
      resourceType: "video",
      resourceId: videoId,
    });

    res.json({ success: true, data: video });
  } catch (error: any) {
    console.error("Error fetching video:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Failed to fetch video details",
    });
  }
};

// Update video title and description
export const updateVideo = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const videoId = req.params.videoId as string;
    const { title, description } = req.body;

    if (!title || !description) {
      res
        .status(400)
        .json({ success: false, error: "Title and description are required" });
      return;
    }

    const video = await youtubeService.updateVideo(videoId, title, description);

    await logEvent(req, {
      eventType: "VIDEO",
      eventAction: "Updated video",
      resourceType: "video",
      resourceId: videoId,
      details: { title, description },
    });

    res.json({ success: true, data: video });
  } catch (error: any) {
    console.error("Error updating video:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Failed to update video",
    });
  }
};

// Get user's uploaded videos
export const getMyVideos = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const videos = await youtubeService.getMyVideos();

    await logEvent(req, {
      eventType: "VIDEO",
      eventAction: "Fetched user videos list",
      resourceType: "videos",
      resourceId: undefined,
      details: { count: videos.length },
    });

    res.json({ success: true, data: videos });
  } catch (error: any) {
    console.error("Error fetching videos:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Failed to fetch videos",
    });
  }
};
