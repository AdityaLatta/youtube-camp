import pool from "../config/database";

interface Note {
  id: number;
  video_id: string;
  content: string;
  tags: string[];
  created_at: string;
  updated_at: string;
}

export const getNotes = async (videoId?: string): Promise<Note[]> => {
  let query = "SELECT * FROM notes";
  const params: string[] = [];

  if (videoId) {
    query += " WHERE video_id = $1";
    params.push(videoId);
  }

  query += " ORDER BY updated_at DESC";

  const result = await pool.query(query, params);
  return result.rows;
};

export const createNote = async (
  videoId: string,
  content: string,
  tags: string[] = [],
): Promise<Note> => {
  const result = await pool.query(
    `INSERT INTO notes (video_id, content, tags)
     VALUES ($1, $2, $3)
     RETURNING *`,
    [videoId, content, tags],
  );
  return result.rows[0];
};

export const updateNote = async (
  noteId: number,
  content: string,
  tags: string[],
): Promise<Note> => {
  const result = await pool.query(
    `UPDATE notes
     SET content = $1, tags = $2, updated_at = CURRENT_TIMESTAMP
     WHERE id = $3
     RETURNING *`,
    [content, tags, noteId],
  );

  if (result.rows.length === 0) {
    throw new Error("Note not found");
  }

  return result.rows[0];
};

export const deleteNote = async (noteId: number): Promise<void> => {
  const result = await pool.query("DELETE FROM notes WHERE id = $1", [noteId]);
  if (result.rowCount === 0) {
    throw new Error("Note not found");
  }
};

export const searchNotes = async (
  query: string,
  videoId?: string,
): Promise<Note[]> => {
  let sql = `
    SELECT * FROM notes 
    WHERE (content ILIKE $1 OR EXISTS (SELECT 1 FROM unnest(tags) tag WHERE tag ILIKE $1))
  `;
  const params: any[] = [`%${query}%`];

  if (videoId) {
    sql += " AND video_id = $2";
    params.push(videoId);
  }

  sql += " ORDER BY updated_at DESC";

  const result = await pool.query(sql, params);
  return result.rows;
};

export const getTags = async (videoId?: string): Promise<string[]> => {
  let query = "SELECT DISTINCT unnest(tags) as tag FROM notes";
  const params: string[] = [];

  if (videoId) {
    query += " WHERE video_id = $1";
    params.push(videoId);
  }

  query += " ORDER BY tag";

  const result = await pool.query(query, params);
  return result.rows.map((row) => row.tag);
};
