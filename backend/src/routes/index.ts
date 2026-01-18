import { Router } from "express";
import * as authController from "../controllers/authController";
import * as videoController from "../controllers/videoController";
import * as commentController from "../controllers/commentController";
import * as noteController from "../controllers/noteController";
import * as aiController from "../controllers/aiController";
import * as logController from "../controllers/logController";

const router = Router();

// ============ Auth Routes ============
router.get("/auth/youtube", authController.getAuthUrl);
router.get("/auth/callback", authController.handleAuthCallback);
router.get("/auth/status", authController.checkAuthStatus);

// ============ Video Routes ============
router.get("/videos", videoController.getMyVideos);
router.get("/videos/:videoId", videoController.getVideoDetails);
router.put("/videos/:videoId", videoController.updateVideo);

// ============ Comment Routes ============
router.get("/videos/:videoId/comments", commentController.getComments);
router.post("/videos/:videoId/comments", commentController.addComment);
router.post("/comments/:commentId/replies", commentController.replyToComment);
router.delete("/comments/:commentId", commentController.deleteComment);

// ============ Notes Routes ============
router.get("/notes", noteController.getNotes);
router.post("/notes", noteController.createNote);
router.put("/notes/:noteId", noteController.updateNote);
router.delete("/notes/:noteId", noteController.deleteNote);
router.get("/notes/search", noteController.searchNotes);
router.get("/notes/tags", noteController.getTags);

// ============ AI Routes ============
router.post("/ai/suggest-titles", aiController.suggestTitles);

// ============ Logs Routes ============
router.get("/logs", logController.getLogs);

export default router;
