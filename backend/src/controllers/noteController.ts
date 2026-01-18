import { Request, Response } from "express";
import * as noteService from "../services/noteService";
import { logEvent } from "../middleware/logger";

// Get notes
export const getNotes = async (req: Request, res: Response): Promise<void> => {
  try {
    const videoId = req.query.videoId as string | undefined;
    const notes = await noteService.getNotes(videoId);
    res.json({ success: true, data: notes });
  } catch (error: any) {
    console.error("Error fetching notes:", error);
    res.status(500).json({ success: false, error: "Failed to fetch notes" });
  }
};

// Create note
export const createNote = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { videoId, content, tags } = req.body;

    if (!content) {
      res.status(400).json({ success: false, error: "Content is required" });
      return;
    }

    const note = await noteService.createNote(videoId, content, tags);

    await logEvent(req, {
      eventType: "NOTE",
      eventAction: "Created note",
      resourceType: "note",
      resourceId: note.id.toString(),
      details: { videoId, tags },
    });

    res.json({ success: true, data: note });
  } catch (error: any) {
    console.error("Error creating note:", error);
    res.status(500).json({ success: false, error: "Failed to create note" });
  }
};

// Update note
export const updateNote = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const noteId = parseInt(req.params.noteId as string);
    const { content, tags } = req.body;

    const note = await noteService.updateNote(noteId, content, tags);

    await logEvent(req, {
      eventType: "NOTE",
      eventAction: "Updated note",
      resourceType: "note",
      resourceId: noteId.toString(),
    });

    res.json({ success: true, data: note });
  } catch (error: any) {
    console.error("Error updating note:", error);
    res.status(500).json({ success: false, error: "Failed to update note" });
  }
};

// Delete note
export const deleteNote = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const noteId = parseInt(req.params.noteId as string);
    await noteService.deleteNote(noteId);

    await logEvent(req, {
      eventType: "NOTE",
      eventAction: "Deleted note",
      resourceType: "note",
      resourceId: noteId.toString(),
    });

    res.json({ success: true });
  } catch (error: any) {
    console.error("Error deleting note:", error);
    res.status(500).json({ success: false, error: "Failed to delete note" });
  }
};

// Search notes
export const searchNotes = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const query = req.query.q as string;
    const videoId = req.query.videoId as string | undefined;

    if (!query) {
      res.status(400).json({ success: false, error: "Query is required" });
      return;
    }

    const notes = await noteService.searchNotes(query, videoId);
    res.json({ success: true, data: notes });
  } catch (error: any) {
    console.error("Error searching notes:", error);
    res.status(500).json({ success: false, error: "Failed to search notes" });
  }
};

// Get all tags
export const getTags = async (req: Request, res: Response): Promise<void> => {
  try {
    const videoId = req.query.videoId as string | undefined;
    const tags = await noteService.getTags(videoId);
    res.json({ success: true, data: tags });
  } catch (error: any) {
    console.error("Error fetching tags:", error);
    res.status(500).json({ success: false, error: "Failed to fetch tags" });
  }
};
