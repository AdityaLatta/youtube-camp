"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { authApi, videoApi, VideoDetails, VideoSummary } from "@/lib/api";
import VideoCard from "@/components/VideoCard";
import CommentsSection from "@/components/CommentsSection";
import NotesPanel from "@/components/NotesPanel";
import EventLogs from "@/components/EventLogs";

export default function Home() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [myVideos, setMyVideos] = useState<VideoSummary[]>([]);
  const [videosLoading, setVideosLoading] = useState(false);
  const [video, setVideo] = useState<VideoDetails | null>(null);
  const [videoLoading, setVideoLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchMyVideos = useCallback(async () => {
    setVideosLoading(true);
    setError("");
    const response = await videoApi.getMyVideos();
    if (response.success && response.data) {
      setMyVideos(response.data);
    } else {
      setError(response.error || "Failed to fetch your videos");
    }
    setVideosLoading(false);
  }, []);

  useEffect(() => {
    const init = async () => {
      // Check auth status
      const response = await authApi.checkStatus();
      const authenticated = response.success && response.data?.authenticated;
      setIsAuthenticated(authenticated || false);
      setIsLoading(false);

      // Check URL params for auth callback
      const params = new URLSearchParams(window.location.search);
      if (params.get("auth") === "success") {
        setIsAuthenticated(true);
        window.history.replaceState({}, "", "/");
      }

      // Fetch videos if authenticated
      if (authenticated || params.get("auth") === "success") {
        await fetchMyVideos();
      }
    };

    init();
  }, [fetchMyVideos]);

  const handleLogin = async () => {
    try {
      const response = await authApi.getAuthUrl();
      const url =
        response.data?.url || (response as unknown as { url?: string }).url;
      if (response.success && url) {
        window.location.assign(url);
      } else {
        alert(
          "Failed to get YouTube authorization URL. Please check if the backend is running.",
        );
      }
    } catch {
      alert(
        "Error connecting to YouTube. Please check if the backend is running.",
      );
    }
  };

  const handleSelectVideo = async (videoId: string) => {
    setVideoLoading(true);
    setError("");
    const response = await videoApi.getDetails(videoId);
    if (response.success && response.data) {
      setVideo(response.data);
    } else {
      setError(response.error || "Failed to load video details");
    }
    setVideoLoading(false);
  };

  const formatNumber = (num: string) => {
    return parseInt(num).toLocaleString();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-linear-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-purple-500 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-xl sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-linear-to-br from-red-500 to-pink-600 rounded-xl flex items-center justify-center">
                <svg
                  className="w-6 h-6 text-white"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">
                  YouTube Companion
                </h1>
                <p className="text-xs text-slate-400">
                  Manage your videos with ease
                </p>
              </div>
            </div>

            {isAuthenticated ? (
              <div className="flex items-center gap-2 px-3 py-1.5 bg-green-500/20 text-green-400 rounded-full text-sm">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                Connected
              </div>
            ) : (
              <button
                onClick={handleLogin}
                className="px-4 py-2 bg-linear-to-r from-red-500 to-pink-600 text-white rounded-xl font-medium hover:from-red-600 hover:to-pink-700 transition-all"
              >
                Connect YouTube
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!isAuthenticated ? (
          /* Auth Required */
          <div className="text-center py-24">
            <div className="w-24 h-24 mx-auto mb-8 bg-linear-to-br from-red-500/20 to-pink-600/20 rounded-3xl flex items-center justify-center">
              <svg
                className="w-12 h-12 text-red-400"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
              </svg>
            </div>
            <h2 className="text-3xl font-bold text-white mb-4">
              Connect Your YouTube Account
            </h2>
            <p className="text-slate-400 mb-8 max-w-md mx-auto">
              Connect your YouTube account to manage your videos, comments, and
              get AI-powered title suggestions.
            </p>
            <button
              onClick={handleLogin}
              className="px-8 py-4 bg-linear-to-r from-red-500 to-pink-600 text-white rounded-2xl font-semibold text-lg hover:from-red-600 hover:to-pink-700 transition-all shadow-lg shadow-red-500/25"
            >
              Connect with YouTube
            </button>
          </div>
        ) : !video ? (
          /* Videos Grid */
          <div className="py-8">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl font-bold text-white mb-2">
                  Your Videos
                </h2>
                <p className="text-slate-400">
                  Select a video to manage comments, edit details, or get AI
                  suggestions
                </p>
              </div>
              <button
                onClick={fetchMyVideos}
                disabled={videosLoading}
                className="px-4 py-2 bg-slate-700 text-white rounded-xl hover:bg-slate-600 transition-all disabled:opacity-50 flex items-center gap-2"
              >
                <svg
                  className={`w-4 h-4 ${videosLoading ? "animate-spin" : ""}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                  />
                </svg>
                Refresh
              </button>
            </div>

            {error && (
              <div className="mb-6 px-4 py-3 bg-red-500/20 border border-red-500/30 rounded-xl text-red-400 text-sm">
                {error}
              </div>
            )}

            {videosLoading ? (
              <div className="flex items-center justify-center py-16">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-purple-500 border-t-transparent"></div>
              </div>
            ) : myVideos.length === 0 ? (
              <div className="text-center py-16 bg-linear-to-br from-slate-900 to-slate-800 rounded-2xl border border-slate-700/50">
                <div className="w-16 h-16 mx-auto mb-4 bg-slate-800 rounded-full flex items-center justify-center">
                  <svg
                    className="w-8 h-8 text-slate-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-white mb-2">
                  No videos found
                </h3>
                <p className="text-slate-400">
                  Upload a video to YouTube to see it here
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {myVideos.map((vid) => (
                  <button
                    key={vid.id}
                    onClick={() => handleSelectVideo(vid.id)}
                    disabled={videoLoading}
                    className="bg-linear-to-br from-slate-900 to-slate-800 rounded-2xl overflow-hidden border border-slate-700/50 hover:border-purple-500/50 transition-all group text-left disabled:opacity-50"
                  >
                    <div className="relative aspect-video bg-slate-800">
                      <Image
                        src={vid.thumbnail}
                        alt={vid.title}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-linear-to-t from-slate-900/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                    <div className="p-4">
                      <h3 className="font-medium text-white mb-2 line-clamp-2 group-hover:text-purple-400 transition-colors">
                        {vid.title}
                      </h3>
                      <div className="flex items-center gap-4 text-xs text-slate-400">
                        <span
                          className="flex items-center gap-1"
                          suppressHydrationWarning
                        >
                          <svg
                            className="w-3.5 h-3.5"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                            <path
                              fillRule="evenodd"
                              d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z"
                              clipRule="evenodd"
                            />
                          </svg>
                          {formatNumber(vid.viewCount)}
                        </span>
                        <span
                          className="flex items-center gap-1"
                          suppressHydrationWarning
                        >
                          <svg
                            className="w-3.5 h-3.5"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path d="M2 10.5a1.5 1.5 0 113 0v6a1.5 1.5 0 01-3 0v-6zM6 10.333v5.43a2 2 0 001.106 1.79l.05.025A4 4 0 008.943 18h5.416a2 2 0 001.962-1.608l1.2-6A2 2 0 0015.56 8H12V4a2 2 0 00-2-2 1 1 0 00-1 1v.667a4 4 0 01-.8 2.4L6.8 7.933a4 4 0 00-.8 2.4z" />
                          </svg>
                          {formatNumber(vid.likeCount)}
                        </span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          /* Dashboard */
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              <div className="flex items-center justify-between">
                <button
                  onClick={() => setVideo(null)}
                  className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors"
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M10 19l-7-7m0 0l7-7m-7 7h18"
                    />
                  </svg>
                  Back
                </button>
              </div>

              <VideoCard video={video} onUpdate={setVideo} />
              <CommentsSection videoId={video.id} />
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1">
              <NotesPanel videoId={video.id} />
            </div>
          </div>
        )}
      </main>

      {/* Event Logs Toggle */}
      <EventLogs />
    </div>
  );
}
