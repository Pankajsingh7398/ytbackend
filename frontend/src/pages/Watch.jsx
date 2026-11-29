import React, { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { videoApi } from "../api/video.api";
import { likeApi } from "../api/like.api";
import { commentApi } from "../api/comment.api";
import { subscriptionApi } from "../api/subscription.api";
import { useAuthStore } from "../store/authStore";
import {
  ThumbsUp,
  Share2,
  BookmarkPlus,
  Send,
  Loader2,
  CheckCircle2,
  MessageSquare,
  Eye,
} from "lucide-react";

export default function Watch() {
  const { videoId } = useParams();
  const queryClient = useQueryClient();
  const { user, isAuthenticated } = useAuthStore();
  const [commentText, setCommentText] = useState("");

  // Video details query
  const { data: videoData, isLoading: videoLoading } = useQuery({
    queryKey: ["video", videoId],
    queryFn: () => videoApi.getVideoById(videoId),
    enabled: !!videoId,
  });

  // Comments query
  const { data: commentsData, isLoading: commentsLoading } = useQuery({
    queryKey: ["comments", videoId],
    queryFn: () => commentApi.getVideoComments(videoId),
    enabled: !!videoId,
  });

  // Like video mutation
  const likeMutation = useMutation({
    mutationFn: () => likeApi.toggleVideoLike(videoId),
    onSuccess: () => {
      queryClient.invalidateQueries(["video", videoId]);
    },
  });

  // Subscribe mutation
  const subscribeMutation = useMutation({
    mutationFn: (channelId) => subscriptionApi.toggleSubscription(channelId),
    onSuccess: () => {
      queryClient.invalidateQueries(["video", videoId]);
    },
  });

  // Add comment mutation
  const commentMutation = useMutation({
    mutationFn: (text) => commentApi.addComment(videoId, text),
    onSuccess: () => {
      setCommentText("");
      queryClient.invalidateQueries(["comments", videoId]);
    },
  });

  const video = videoData?.data;
  const comments = commentsData?.data?.docs || commentsData?.data || [];

  const handleCommentSubmit = (e) => {
    e.preventDefault();
    if (!commentText.trim() || !isAuthenticated) return;
    commentMutation.mutate(commentText);
  };

  if (videoLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-28 text-muted">
        <Loader2 className="w-9 h-9 text-accent animate-spin mb-3" />
        <p className="text-sm">Loading media stream...</p>
      </div>
    );
  }

  if (!video) {
    return (
      <div className="text-center py-20">
        <h2 className="text-xl font-bold text-white">Video not found</h2>
        <Link to="/" className="text-sm text-accent hover:underline mt-2 inline-block">
          Return to home feed
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Primary Video Column (2 spans on desktop) */}
      <div className="lg:col-span-2 space-y-5">
        {/* HTML5 Native / Cloudinary Video Player */}
        <div className="aspect-video w-full rounded-2xl overflow-hidden bg-black border border-border/70 shadow-2xl relative">
          <video
            src={video.videoFile}
            controls
            autoPlay
            poster={video.thumbnail}
            className="w-full h-full object-contain"
          />
        </div>

        {/* Video Title */}
        <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight leading-snug">
          {video.title}
        </h1>

        {/* Creator Channel Bar & Actions */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border/50">
          <div className="flex items-center gap-3">
            <Link to={`/c/${video.owner?.username}`}>
              <img
                src={video.owner?.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80"}
                alt={video.owner?.fullName || "Creator"}
                className="w-11 h-11 rounded-full object-cover ring-2 ring-accent/30"
              />
            </Link>
            <div>
              <Link
                to={`/c/${video.owner?.username}`}
                className="font-bold text-white text-sm hover:text-accent transition flex items-center gap-1.5"
              >
                <span>{video.owner?.fullName || "STREAMLY Creator"}</span>
                <CheckCircle2 className="w-3.5 h-3.5 text-accent" />
              </Link>
              <p className="text-xs text-muted">
                {video.owner?.subscribersCount || 0} subscribers
              </p>
            </div>

            <button
              onClick={() => subscribeMutation.mutate(video.owner?._id)}
              disabled={subscribeMutation.isPending || !isAuthenticated}
              className={`ml-3 px-4 py-2 rounded-full text-xs font-bold transition shadow-md ${
                video.owner?.isSubscribed
                  ? "bg-card border border-border text-white hover:bg-white/10"
                  : "bg-accent hover:bg-accent-hover text-white shadow-accent/20"
              }`}
            >
              {video.owner?.isSubscribed ? "Subscribed" : "Subscribe"}
            </button>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => likeMutation.mutate()}
              disabled={!isAuthenticated || likeMutation.isPending}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold border transition ${
                video.isLiked
                  ? "bg-accent/20 text-accent border-accent/40"
                  : "bg-card border-border text-gray-300 hover:text-white hover:border-white/20"
              }`}
            >
              <ThumbsUp className={`w-4 h-4 ${video.isLiked ? "fill-accent" : ""}`} />
              <span>{video.likesCount || 0}</span>
            </button>

            <button className="flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-semibold bg-card border border-border text-gray-300 hover:text-white transition">
              <Share2 className="w-4 h-4" />
              <span className="hidden sm:inline">Share</span>
            </button>

            <button className="flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-semibold bg-card border border-border text-gray-300 hover:text-white transition">
              <BookmarkPlus className="w-4 h-4" />
              <span className="hidden sm:inline">Save</span>
            </button>
          </div>
        </div>

        {/* Description Box */}
        <div className="p-4 rounded-2xl bg-card border border-border/50 text-sm space-y-2">
          <div className="flex items-center gap-3 text-xs font-semibold text-gray-300">
            <span className="flex items-center gap-1">
              <Eye className="w-3.5 h-3.5 text-accent" />
              {video.views || 0} views
            </span>
            <span>•</span>
            <span>Published on STREAMLY</span>
          </div>
          <p className="text-gray-300 leading-relaxed whitespace-pre-wrap text-xs sm:text-sm">
            {video.description}
          </p>
        </div>

        {/* Comments Section */}
        <div className="space-y-4 pt-2">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-accent" />
            {comments.length} Comments
          </h3>

          {/* Add Comment Input */}
          {isAuthenticated ? (
            <form onSubmit={handleCommentSubmit} className="flex gap-3 items-start">
              <img
                src={user?.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80"}
                alt="Avatar"
                className="w-9 h-9 rounded-full object-cover ring-1 ring-border"
              />
              <div className="flex-1 flex gap-2">
                <input
                  type="text"
                  placeholder="Add a constructive comment..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  className="w-full bg-card border border-border rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-accent transition placeholder:text-muted"
                />
                <button
                  type="submit"
                  disabled={!commentText.trim() || commentMutation.isPending}
                  className="px-4 py-2 rounded-xl bg-accent hover:bg-accent-hover disabled:opacity-50 text-white text-xs font-semibold transition flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Post</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="p-3 rounded-xl border border-border/40 bg-card text-xs text-muted">
              <Link to="/login" className="text-accent font-semibold hover:underline">
                Sign in
              </Link>{" "}
              to join the discussion and post comments.
            </div>
          )}

          {/* Comments List */}
          {commentsLoading ? (
            <div className="py-6 text-center text-muted text-xs">Loading comments...</div>
          ) : comments.length === 0 ? (
            <p className="text-xs text-muted py-4">No comments yet. Start the conversation!</p>
          ) : (
            <div className="space-y-4">
              {comments.map((comment) => (
                <div key={comment._id} className="flex gap-3 text-sm">
                  <img
                    src={comment.owner?.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80"}
                    alt={comment.owner?.fullName || "User"}
                    className="w-8 h-8 rounded-full object-cover flex-shrink-0"
                  />
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-xs text-white">
                        {comment.owner?.fullName || "Community Member"}
                      </span>
                      <span className="text-muted text-[10px]">
                        @{comment.owner?.username || "user"}
                      </span>
                    </div>
                    <p className="text-xs text-gray-300 leading-normal">
                      {comment.content}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Up Next Column (Right Side) */}
      <div className="space-y-4">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider text-muted">
          Up Next
        </h3>
        <p className="text-xs text-muted">More videos from STREAMLY ecosystem.</p>
      </div>
    </div>
  );
}
