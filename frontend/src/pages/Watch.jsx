import React, { useState, useRef, useEffect } from "react";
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
  Download,
  Check,
  Maximize,
  Sliders,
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

  const [downloading, setDownloading] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const [downloadOpen, setDownloadOpen] = useState(false);
  const [shareToast, setShareToast] = useState("");

  const videoRef = useRef(null);
  const containerRef = useRef(null);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [speedMenuOpen, setSpeedMenuOpen] = useState(false);

  // Keyboard Shortcuts: Space, J, L, M, F
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
      const v = videoRef.current;
      if (!v) return;

      if (e.key === " " || e.key === "k") {
        e.preventDefault();
        v.paused ? v.play() : v.pause();
      } else if (e.key === "j" || e.key === "ArrowLeft") {
        e.preventDefault();
        v.currentTime = Math.max(0, v.currentTime - 10);
      } else if (e.key === "l" || e.key === "ArrowRight") {
        e.preventDefault();
        v.currentTime = Math.min(v.duration, v.currentTime + 10);
      } else if (e.key === "m") {
        e.preventDefault();
        v.muted = !v.muted;
      } else if (e.key === "f") {
        e.preventDefault();
        if (document.fullscreenElement) {
          document.exitFullscreen();
        } else {
          containerRef.current?.requestFullscreen();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const changeSpeed = (speed) => {
    setPlaybackSpeed(speed);
    if (videoRef.current) {
      videoRef.current.playbackRate = speed;
    }
    setSpeedMenuOpen(false);
  };

  const togglePiP = async () => {
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else if (videoRef.current) {
        await videoRef.current.requestPictureInPicture();
      }
    } catch (err) {
      console.warn("PiP not supported or failed:", err);
    }
  };

  const toggleFullscreen = () => {
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      containerRef.current?.requestFullscreen();
    }
  };

  const handleDownload = async (format = "mp4") => {
    if (!video?.videoFile) return;
    setDownloading(true);
    setDownloadOpen(false);

    try {
      let downloadUrl = video.videoFile;
      if (downloadUrl.includes("/upload/")) {
        const flag = format === "mp3" ? "fl_attachment,f_mp3" : "fl_attachment";
        downloadUrl = downloadUrl.replace("/upload/", `/upload/${flag}/`);
        if (format === "mp3") {
          downloadUrl = downloadUrl.replace(/\.[^/.]+$/, ".mp3");
        }
      }

      const response = await fetch(downloadUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const safeTitle = (video.title || "video").replace(/[^a-zA-Z0-9_-]/g, "_");
      a.download = `${safeTitle}.${format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);

      setDownloadSuccess(true);
      setTimeout(() => setDownloadSuccess(false), 3000);
    } catch {
      const fallbackUrl = video.videoFile.includes("/upload/")
        ? video.videoFile.replace("/upload/", "/upload/fl_attachment/")
        : video.videoFile;
      window.open(fallbackUrl, "_blank");
    } finally {
      setDownloading(false);
    }
  };

  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: video?.title || "Streamly Video",
          url: shareUrl,
        });
      } catch {}
    } else {
      navigator.clipboard.writeText(shareUrl);
      setShareToast("Link copied to clipboard! 🚀");
      setTimeout(() => setShareToast(""), 3000);
    }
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
        {/* High Performance Video Player Container */}
        <div
          ref={containerRef}
          className="aspect-video w-full rounded-2xl overflow-hidden bg-black border border-border/70 shadow-2xl relative group"
        >
          <video
            ref={videoRef}
            src={video.videoFile}
            controls
            autoPlay
            poster={video.thumbnail}
            className="w-full h-full object-contain"
          />

          {/* Quick Player Bar (Speed, PiP, Fullscreen) */}
          <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-2 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10 text-white z-20">
            {/* Speed Selector */}
            <div className="relative">
              <button
                onClick={() => setSpeedMenuOpen(!speedMenuOpen)}
                className="text-xs font-semibold hover:text-accent transition px-1.5 py-0.5 rounded cursor-pointer flex items-center gap-1"
                title="Playback Speed"
              >
                <span>{playbackSpeed}x</span>
              </button>

              {speedMenuOpen && (
                <div
                  onMouseLeave={() => setSpeedMenuOpen(false)}
                  className="absolute right-0 mt-2 w-24 bg-[#14151B] border border-border rounded-xl shadow-2xl py-1 z-30 animate-fade-in flex flex-col"
                >
                  {[0.5, 0.75, 1, 1.25, 1.5, 2].map((s) => (
                    <button
                      key={s}
                      onClick={() => changeSpeed(s)}
                      className={`px-3 py-1 text-xs text-left transition ${
                        playbackSpeed === s
                          ? "text-accent font-bold bg-accent/10"
                          : "text-gray-300 hover:bg-white/5"
                      }`}
                    >
                      {s}x
                    </button>
                  ))}
                </div>
              )}
            </div>

            <span className="text-white/20">|</span>

            {/* Picture in Picture */}
            <button
              onClick={togglePiP}
              className="text-xs hover:text-accent transition px-1 cursor-pointer"
              title="Picture in Picture"
            >
              PiP
            </button>

            {/* Fullscreen */}
            <button
              onClick={toggleFullscreen}
              className="hover:text-accent transition px-1 cursor-pointer"
              title="Toggle Fullscreen (F)"
            >
              <Maximize className="w-3.5 h-3.5" />
            </button>
          </div>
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
          <div className="flex items-center gap-2 relative">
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

            <button
              onClick={handleShare}
              className="flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-semibold bg-card border border-border text-gray-300 hover:text-white hover:border-white/20 transition cursor-pointer"
            >
              <Share2 className="w-4 h-4" />
              <span className="hidden sm:inline">Share</span>
            </button>

            {/* Download Button & Dropdown */}
            <div className="relative">
              <button
                onClick={() => setDownloadOpen(!downloadOpen)}
                disabled={downloading}
                className="flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-semibold bg-gradient-to-r from-accent to-pink-500 hover:from-accent-hover hover:to-pink-600 text-white shadow-md shadow-accent/20 transition cursor-pointer disabled:opacity-50"
              >
                {downloading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : downloadSuccess ? (
                  <>
                    <Check className="w-4 h-4 text-green-300" />
                    <span>Downloaded!</span>
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    <span className="hidden sm:inline">Download</span>
                  </>
                )}
              </button>

              {downloadOpen && (
                <div className="absolute right-0 mt-2 w-48 rounded-2xl bg-[#14151B] border border-border shadow-2xl py-2 px-2 z-50 animate-fade-in flex flex-col gap-1">
                  <button
                    onClick={() => handleDownload("mp4")}
                    className="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-white hover:bg-white/10 transition text-left"
                  >
                    <span>Full HD Video</span>
                    <span className="text-[10px] text-accent font-bold uppercase">MP4</span>
                  </button>
                  <button
                    onClick={() => handleDownload("mp3")}
                    className="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-gray-200 hover:bg-white/10 transition text-left"
                  >
                    <span>Audio Only</span>
                    <span className="text-[10px] text-pink-400 font-bold uppercase">MP3</span>
                  </button>
                </div>
              )}
            </div>

            <button className="flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-semibold bg-card border border-border text-gray-300 hover:text-white transition">
              <BookmarkPlus className="w-4 h-4" />
              <span className="hidden sm:inline">Save</span>
            </button>
          </div>
        </div>

        {/* Share Toast Notification */}
        {shareToast && (
          <div className="p-3 rounded-xl bg-accent/20 border border-accent/40 text-accent text-xs font-semibold flex items-center gap-2 animate-fade-in">
            <CheckCircle2 className="w-4 h-4" />
            <span>{shareToast}</span>
          </div>
        )}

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
