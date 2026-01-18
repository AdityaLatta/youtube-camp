import { Request, Response } from "express";
import * as youtubeService from "../services/youtubeService";
import { logEvent } from "../middleware/logger";

// Get comments for a video
export const getComments = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const videoId = req.params.videoId as string;
    const comments = await youtubeService.getVideoComments(videoId);

    await logEvent(req, {
      eventType: "COMMENT",
      eventAction: "Fetched comments",
      resourceType: "video",
      resourceId: videoId,
      details: { count: comments.length },
    });

    res.json({ success: true, data: comments });
  } catch (error: any) {
    console.error("Error fetching comments:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Failed to fetch comments",
    });
  }
};

// Add a comment
export const addComment = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const videoId = req.params.videoId as string;
    const { text } = req.body;

    if (!text) {
      res
        .status(400)
        .json({ success: false, error: "Comment text is required" });
      return;
    }

    const comment = await youtubeService.addComment(videoId, text);

    await logEvent(req, {
      eventType: "COMMENT",
      eventAction: "Added comment",
      resourceType: "video",
      resourceId: videoId,
    });

    res.json({ success: true, data: comment });
  } catch (error: any) {
    console.error("Error adding comment:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Failed to add comment",
    });
  }
};

// Reply to a comment
export const replyToComment = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const commentId = req.params.commentId as string;
    const { text } = req.body;

    if (!text) {
      res.status(400).json({ success: false, error: "Reply text is required" });
      return;
    }

    const reply = await youtubeService.replyToComment(commentId, text);

    await logEvent(req, {
      eventType: "COMMENT",
      eventAction: "Replied to comment",
      resourceType: "comment",
      resourceId: commentId,
    });

    res.json({ success: true, data: reply });
  } catch (error: any) {
    console.error("Error replying to comment:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Failed to reply to comment",
    });
  }
};

// Delete a comment
export const deleteComment = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const commentId = req.params.commentId as string;
    await youtubeService.deleteComment(commentId);

    await logEvent(req, {
      eventType: "COMMENT",
      eventAction: "Deleted comment",
      resourceType: "comment",
      resourceId: commentId,
    });

    res.json({ success: true });
  } catch (error: any) {
    console.error("Error deleting comment:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Failed to delete comment",
    });
  }
};
