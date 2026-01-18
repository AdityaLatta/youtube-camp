import { youtube, oauth2Client } from "../config/youtube";
import pool from "../config/database";

interface VideoDetails {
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

interface Comment {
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

interface Reply {
  id: string;
  textDisplay: string;
  authorDisplayName: string;
  authorProfileImageUrl: string;
  likeCount: number;
  publishedAt: string;
}

// Store tokens in database
export const saveTokens = async (tokens: {
  access_token?: string | null;
  refresh_token?: string | null;
  expiry_date?: number | null;
}): Promise<void> => {
  const query = `
    INSERT INTO youtube_tokens (access_token, refresh_token, expiry_date, updated_at)
    VALUES ($1, $2, $3, CURRENT_TIMESTAMP)
    ON CONFLICT (id) DO UPDATE SET
      access_token = EXCLUDED.access_token,
      refresh_token = COALESCE(EXCLUDED.refresh_token, youtube_tokens.refresh_token),
      expiry_date = EXCLUDED.expiry_date,
      updated_at = CURRENT_TIMESTAMP
  `;

  // For simplicity, we'll use id=1 for single-user setup
  await pool.query(
    `
    INSERT INTO youtube_tokens (id, access_token, refresh_token, expiry_date)
    VALUES (1, $1, $2, $3)
    ON CONFLICT (id) DO UPDATE SET
      access_token = EXCLUDED.access_token,
      refresh_token = COALESCE(EXCLUDED.refresh_token, youtube_tokens.refresh_token),
      expiry_date = EXCLUDED.expiry_date,
      updated_at = CURRENT_TIMESTAMP
  `,
    [tokens.access_token, tokens.refresh_token, tokens.expiry_date],
  );
};

// Load tokens from database
export const loadTokens = async (): Promise<boolean> => {
  try {
    const result = await pool.query(
      "SELECT * FROM youtube_tokens WHERE id = 1",
    );
    if (result.rows.length > 0) {
      const tokens = result.rows[0];
      oauth2Client.setCredentials({
        access_token: tokens.access_token,
        refresh_token: tokens.refresh_token,
        expiry_date: parseInt(tokens.expiry_date),
      });
      return true;
    }
    return false;
  } catch (error) {
    console.error("Failed to load tokens:", error);
    return false;
  }
};

// Generate OAuth URL
export const getAuthUrl = (): string => {
  const scopes = [
    "https://www.googleapis.com/auth/youtube.readonly",
    "https://www.googleapis.com/auth/youtube.force-ssl",
  ];

  return oauth2Client.generateAuthUrl({
    access_type: "offline",
    scope: scopes,
    prompt: "consent",
  });
};

// Exchange code for tokens
export const exchangeCodeForTokens = async (code: string): Promise<void> => {
  const { tokens } = await oauth2Client.getToken(code);
  oauth2Client.setCredentials(tokens);
  await saveTokens(tokens);
};

// Get video details
export const getVideoDetails = async (
  videoId: string,
): Promise<VideoDetails> => {
  await loadTokens();

  const response = await youtube.videos.list({
    part: ["snippet", "statistics"],
    id: [videoId],
  });

  const video = response.data.items?.[0];
  if (!video) {
    throw new Error("Video not found");
  }

  return {
    id: video.id || "",
    title: video.snippet?.title || "",
    description: video.snippet?.description || "",
    thumbnails: video.snippet?.thumbnails as Record<
      string,
      { url: string; width: number; height: number }
    >,
    publishedAt: video.snippet?.publishedAt || "",
    channelTitle: video.snippet?.channelTitle || "",
    viewCount: video.statistics?.viewCount || "0",
    likeCount: video.statistics?.likeCount || "0",
    commentCount: video.statistics?.commentCount || "0",
  };
};

// Update video title and description
export const updateVideo = async (
  videoId: string,
  title: string,
  description: string,
): Promise<VideoDetails> => {
  await loadTokens();

  // First get the current video to preserve category
  const currentVideo = await youtube.videos.list({
    part: ["snippet"],
    id: [videoId],
  });

  const categoryId = currentVideo.data.items?.[0]?.snippet?.categoryId || "22";

  await youtube.videos.update({
    part: ["snippet"],
    requestBody: {
      id: videoId,
      snippet: {
        title,
        description,
        categoryId,
      },
    },
  });

  return getVideoDetails(videoId);
};

// Get video comments
export const getVideoComments = async (videoId: string): Promise<Comment[]> => {
  await loadTokens();

  const response = await youtube.commentThreads.list({
    part: ["snippet", "replies"],
    videoId,
    maxResults: 50,
    order: "time",
  });

  return (response.data.items || []).map((item) => {
    const topComment = item.snippet?.topLevelComment?.snippet;
    const replies = item.replies?.comments || [];

    return {
      id: item.id || "",
      textDisplay: topComment?.textDisplay || "",
      authorDisplayName: topComment?.authorDisplayName || "",
      authorProfileImageUrl: topComment?.authorProfileImageUrl || "",
      likeCount: topComment?.likeCount || 0,
      publishedAt: topComment?.publishedAt || "",
      updatedAt: topComment?.updatedAt || "",
      canReply: item.snippet?.canReply || false,
      totalReplyCount: item.snippet?.totalReplyCount || 0,
      replies: replies.map((reply) => ({
        id: reply.id || "",
        textDisplay: reply.snippet?.textDisplay || "",
        authorDisplayName: reply.snippet?.authorDisplayName || "",
        authorProfileImageUrl: reply.snippet?.authorProfileImageUrl || "",
        likeCount: reply.snippet?.likeCount || 0,
        publishedAt: reply.snippet?.publishedAt || "",
      })),
    };
  });
};

// Add comment to video
export const addComment = async (
  videoId: string,
  text: string,
): Promise<Comment> => {
  await loadTokens();

  const response = await youtube.commentThreads.insert({
    part: ["snippet"],
    requestBody: {
      snippet: {
        videoId,
        topLevelComment: {
          snippet: {
            textOriginal: text,
          },
        },
      },
    },
  });

  const item = response.data;
  const topComment = item.snippet?.topLevelComment?.snippet;

  return {
    id: item.id || "",
    textDisplay: topComment?.textDisplay || "",
    authorDisplayName: topComment?.authorDisplayName || "",
    authorProfileImageUrl: topComment?.authorProfileImageUrl || "",
    likeCount: topComment?.likeCount || 0,
    publishedAt: topComment?.publishedAt || "",
    updatedAt: topComment?.updatedAt || "",
    canReply: true,
    totalReplyCount: 0,
    replies: [],
  };
};

// Reply to a comment
export const replyToComment = async (
  parentId: string,
  text: string,
): Promise<Reply> => {
  await loadTokens();

  const response = await youtube.comments.insert({
    part: ["snippet"],
    requestBody: {
      snippet: {
        parentId,
        textOriginal: text,
      },
    },
  });

  const item = response.data;

  return {
    id: item.id || "",
    textDisplay: item.snippet?.textDisplay || "",
    authorDisplayName: item.snippet?.authorDisplayName || "",
    authorProfileImageUrl: item.snippet?.authorProfileImageUrl || "",
    likeCount: item.snippet?.likeCount || 0,
    publishedAt: item.snippet?.publishedAt || "",
  };
};

// Delete a comment
export const deleteComment = async (commentId: string): Promise<void> => {
  await loadTokens();
  await youtube.comments.delete({ id: commentId });
};

// Video summary for list view
interface VideoSummary {
  id: string;
  title: string;
  thumbnail: string;
  publishedAt: string;
  viewCount: string;
  likeCount: string;
}

// Get user's uploaded videos
export const getMyVideos = async (
  maxResults: number = 20,
): Promise<VideoSummary[]> => {
  await loadTokens();

  // Get the authenticated user's channel
  const channelResponse = await youtube.channels.list({
    part: ["contentDetails"],
    mine: true,
  });

  const channel = channelResponse.data.items?.[0];
  if (!channel) {
    throw new Error("Channel not found");
  }

  // Get the uploads playlist ID
  const uploadsPlaylistId =
    channel.contentDetails?.relatedPlaylists?.uploads;
  if (!uploadsPlaylistId) {
    throw new Error("Uploads playlist not found");
  }

  // Get videos from the uploads playlist
  const playlistResponse = await youtube.playlistItems.list({
    part: ["snippet", "contentDetails"],
    playlistId: uploadsPlaylistId,
    maxResults,
  });

  const videoIds =
    playlistResponse.data.items
      ?.map((item) => item.contentDetails?.videoId)
      .filter((id): id is string => !!id) || [];

  if (videoIds.length === 0) {
    return [];
  }

  // Get video statistics
  const videosResponse = await youtube.videos.list({
    part: ["statistics"],
    id: videoIds,
  });

  const statsMap = new Map<
    string,
    { viewCount: string; likeCount: string }
  >();
  videosResponse.data.items?.forEach((video) => {
    if (video.id) {
      statsMap.set(video.id, {
        viewCount: video.statistics?.viewCount || "0",
        likeCount: video.statistics?.likeCount || "0",
      });
    }
  });

  // Combine playlist items with statistics
  return (playlistResponse.data.items || []).map((item) => {
    const videoId = item.contentDetails?.videoId || "";
    const stats = statsMap.get(videoId) || { viewCount: "0", likeCount: "0" };

    return {
      id: videoId,
      title: item.snippet?.title || "",
      thumbnail:
        item.snippet?.thumbnails?.medium?.url ||
        item.snippet?.thumbnails?.default?.url ||
        "",
      publishedAt: item.snippet?.publishedAt || "",
      viewCount: stats.viewCount,
      likeCount: stats.likeCount,
    };
  });
};
