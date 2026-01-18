"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { Comment, commentsApi } from "@/lib/api";

interface CommentsSectionProps {
  videoId: string;
}

export default function CommentsSection({ videoId }: CommentsSectionProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [newComment, setNewComment] = useState("");
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fetchComments = useCallback(async () => {
    setIsLoading(true);
    const response = await commentsApi.getComments(videoId);
    if (response.success && response.data) {
      setComments(response.data);
    }
    setIsLoading(false);
  }, [videoId]);

  useEffect(() => {
    fetchComments();
  }, [fetchComments]);

  const handleAddComment = async () => {
    if (!newComment.trim()) return;

    setSubmitting(true);
    const response = await commentsApi.addComment(videoId, newComment);
    if (response.success && response.data) {
      setComments([response.data, ...comments]);
      setNewComment("");
    }
    setSubmitting(false);
  };

  const handleReply = async (commentId: string) => {
    if (!replyText.trim()) return;

    setSubmitting(true);
    const response = await commentsApi.replyToComment(commentId, replyText);
    if (response.success && response.data) {
      setComments(
        comments.map((comment) => {
          if (comment.id === commentId) {
            return {
              ...comment,
              replies: [...(comment.replies || []), response.data!],
              totalReplyCount: comment.totalReplyCount + 1,
            };
          }
          return comment;
        }),
      );
      setReplyingTo(null);
      setReplyText("");
    }
    setSubmitting(false);
  };

  const handleDelete = async (commentId: string) => {
    if (!confirm("Are you sure you want to delete this comment?")) return;

    const response = await commentsApi.deleteComment(commentId);
    if (response.success) {
      setComments(comments.filter((c) => c.id !== commentId));
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  if (isLoading) {
    return (
      <div className="bg-linear-to-br from-slate-900 to-slate-800 rounded-2xl p-6 border border-slate-700/50">
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-4 border-purple-500 border-t-transparent"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-linear-to-br from-slate-900 to-slate-800 rounded-2xl p-6 border border-slate-700/50">
      <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
        <svg
          className="w-6 h-6 text-purple-400"
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path
            fillRule="evenodd"
            d="M18 5v8a2 2 0 01-2 2h-5l-5 4v-4H4a2 2 0 01-2-2V5a2 2 0 012-2h12a2 2 0 012 2zM7 8H5v2h2V8zm2 0h2v2H9V8zm6 0h-2v2h2V8z"
            clipRule="evenodd"
          />
        </svg>
        Comments ({comments.length})
      </h3>

      {/* Add Comment */}
      <div className="mb-6">
        <textarea
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder="Add a comment..."
          rows={3}
          className="w-full px-4 py-3 bg-slate-800 border border-slate-600 rounded-xl text-white placeholder-slate-400 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all resize-none"
        />
        <div className="flex justify-end mt-3">
          <button
            onClick={handleAddComment}
            disabled={!newComment.trim() || submitting}
            className="px-6 py-2 bg-linear-to-r from-purple-600 to-pink-600 text-white rounded-xl font-medium hover:from-purple-700 hover:to-pink-700 transition-all disabled:opacity-50"
          >
            {submitting ? "Posting..." : "Post Comment"}
          </button>
        </div>
      </div>

      {/* Comments List */}
      <div className="space-y-4 max-h-125 overflow-y-auto pr-2">
        {comments.map((comment) => (
          <div key={comment.id} className="bg-slate-800/50 rounded-xl p-4">
            <div className="flex gap-3">
              <Image
                src={comment.authorProfileImageUrl}
                alt={comment.authorDisplayName}
                width={40}
                height={40}
                className="w-10 h-10 rounded-full shrink-0"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-medium text-white">
                    {comment.authorDisplayName}
                  </span>
                  <span
                    className="text-xs text-slate-500"
                    suppressHydrationWarning
                  >
                    {formatDate(comment.publishedAt)}
                  </span>
                </div>
                <p
                  className="text-slate-300 text-sm mb-3"
                  dangerouslySetInnerHTML={{ __html: comment.textDisplay }}
                  suppressHydrationWarning
                />

                <div className="flex items-center gap-4 text-xs text-slate-400">
                  <span className="flex items-center gap-1">
                    <svg
                      className="w-4 h-4"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path d="M2 10.5a1.5 1.5 0 113 0v6a1.5 1.5 0 01-3 0v-6zM6 10.333v5.43a2 2 0 001.106 1.79l.05.025A4 4 0 008.943 18h5.416a2 2 0 001.962-1.608l1.2-6A2 2 0 0015.56 8H12V4a2 2 0 00-2-2 1 1 0 00-1 1v.667a4 4 0 01-.8 2.4L6.8 7.933a4 4 0 00-.8 2.4z" />
                    </svg>
                    {comment.likeCount}
                  </span>
                  {comment.canReply && (
                    <button
                      onClick={() =>
                        setReplyingTo(
                          replyingTo === comment.id ? null : comment.id,
                        )
                      }
                      className="hover:text-purple-400 transition-colors"
                    >
                      Reply
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(comment.id)}
                    className="hover:text-red-400 transition-colors"
                  >
                    Delete
                  </button>
                </div>

                {/* Reply Form */}
                {replyingTo === comment.id && (
                  <div className="mt-4">
                    <textarea
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Write a reply..."
                      rows={2}
                      className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white text-sm placeholder-slate-400 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all resize-none"
                    />
                    <div className="flex justify-end gap-2 mt-2">
                      <button
                        onClick={() => setReplyingTo(null)}
                        className="px-4 py-1.5 text-sm text-slate-400 hover:text-white transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => handleReply(comment.id)}
                        disabled={!replyText.trim() || submitting}
                        className="px-4 py-1.5 bg-purple-600 text-white text-sm rounded-lg hover:bg-purple-700 transition-all disabled:opacity-50"
                      >
                        Reply
                      </button>
                    </div>
                  </div>
                )}

                {/* Replies */}
                {comment.replies && comment.replies.length > 0 && (
                  <div className="mt-4 pl-4 border-l-2 border-slate-700 space-y-3">
                    {comment.replies.map((reply) => (
                      <div key={reply.id} className="flex gap-2">
                        <Image
                          src={reply.authorProfileImageUrl}
                          alt={reply.authorDisplayName}
                          width={32}
                          height={32}
                          className="w-8 h-8 rounded-full shrink-0"
                        />
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium text-white text-sm">
                              {reply.authorDisplayName}
                            </span>
                            <span
                              className="text-xs text-slate-500"
                              suppressHydrationWarning
                            >
                              {formatDate(reply.publishedAt)}
                            </span>
                          </div>
                          <p
                            className="text-slate-300 text-sm"
                            dangerouslySetInnerHTML={{
                              __html: reply.textDisplay,
                            }}
                            suppressHydrationWarning
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}

        {comments.length === 0 && (
          <div className="text-center py-8 text-slate-400">
            No comments yet. Be the first to comment!
          </div>
        )}
      </div>
    </div>
  );
}
