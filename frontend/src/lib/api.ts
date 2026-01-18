const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api";

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<ApiResponse<T>> {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });

    const data = await response.json();
    return data;
  } catch (error) {
    console.error("API Error:", error);
    return { success: false, error: "Network error" };
  }
}

// Auth API
export const authApi = {
  getAuthUrl: () => apiRequest<{ url: string }>("/auth/youtube"),
  checkStatus: () => apiRequest<{ authenticated: boolean }>("/auth/status"),
};

// Video API
export interface VideoDetails {
  id: string;
  title: string;
  description: string;
  thumbnails: Record<string, { url: string; width: number; height: number }>;
  publishedAt: string;
  channelTitle: string;
  viewCount: string;
  likeCount: string;
  commentCount: string;
}

export interface VideoSummary {
  id: string;
  title: string;
  thumbnail: string;
  publishedAt: string;
  viewCount: string;
  likeCount: string;
}

export const videoApi = {
  getMyVideos: () => apiRequest<VideoSummary[]>("/videos"),

  getDetails: (videoId: string) =>
    apiRequest<VideoDetails>(`/videos/${videoId}`),

  update: (videoId: string, title: string, description: string) =>
    apiRequest<VideoDetails>(`/videos/${videoId}`, {
      method: "PUT",
      body: JSON.stringify({ title, description }),
    }),
};

// Comments API
export interface Comment {
  id: string;
  textDisplay: string;
  authorDisplayName: string;
  authorProfileImageUrl: string;
  likeCount: number;
  publishedAt: string;
  updatedAt: string;
  canReply: boolean;
  totalReplyCount: number;
  replies?: Reply[];
}

export interface Reply {
  id: string;
  textDisplay: string;
  authorDisplayName: string;
  authorProfileImageUrl: string;
  likeCount: number;
  publishedAt: string;
}

export const commentsApi = {
  getComments: (videoId: string) =>
    apiRequest<Comment[]>(`/videos/${videoId}/comments`),

  addComment: (videoId: string, text: string) =>
    apiRequest<Comment>(`/videos/${videoId}/comments`, {
      method: "POST",
      body: JSON.stringify({ text }),
    }),

  replyToComment: (commentId: string, text: string) =>
    apiRequest<Reply>(`/comments/${commentId}/replies`, {
      method: "POST",
      body: JSON.stringify({ text }),
    }),

  deleteComment: (commentId: string) =>
    apiRequest<void>(`/comments/${commentId}`, {
      method: "DELETE",
    }),
};

// Notes API
export interface Note {
  id: number;
  video_id: string;
  content: string;
  tags: string[];
  created_at: string;
  updated_at: string;
}

export const notesApi = {
  getNotes: (videoId?: string) =>
    apiRequest<Note[]>(`/notes${videoId ? `?videoId=${videoId}` : ""}`),

  createNote: (videoId: string, content: string, tags: string[] = []) =>
    apiRequest<Note>("/notes", {
      method: "POST",
      body: JSON.stringify({ videoId, content, tags }),
    }),

  updateNote: (noteId: number, content: string, tags: string[] = []) =>
    apiRequest<Note>(`/notes/${noteId}`, {
      method: "PUT",
      body: JSON.stringify({ content, tags }),
    }),

  deleteNote: (noteId: number) =>
    apiRequest<void>(`/notes/${noteId}`, {
      method: "DELETE",
    }),

  searchNotes: (query: string, videoId?: string) =>
    apiRequest<Note[]>(
      `/notes/search?q=${encodeURIComponent(query)}${videoId ? `&videoId=${videoId}` : ""}`,
    ),

  getTags: (videoId?: string) =>
    apiRequest<string[]>(`/notes/tags${videoId ? `?videoId=${videoId}` : ""}`),
};

// AI API
export interface TitleSuggestion {
  title: string;
  reason: string;
}

export const aiApi = {
  suggestTitles: (currentTitle: string, description: string) =>
    apiRequest<TitleSuggestion[]>("/ai/suggest-titles", {
      method: "POST",
      body: JSON.stringify({ currentTitle, description }),
    }),
};

// Logs API
export interface EventLog {
  id: number;
  event_type: string;
  event_action: string;
  resource_type: string | null;
  resource_id: string | null;
  details: Record<string, unknown> | null;
  ip_address: string;
  user_agent: string;
  created_at: string;
}

export interface LogsResponse {
  logs: EventLog[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export const logsApi = {
  getLogs: (page: number = 1, limit: number = 50, eventType?: string) =>
    apiRequest<LogsResponse>(
      `/logs?page=${page}&limit=${limit}${eventType ? `&eventType=${eventType}` : ""}`,
    ),
};
