import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { videoApi } from "../api/video.api";
import { likeApi } from "../api/like.api";
import { commentApi } from "../api/comment.api";
import { subscriptionApi } from "../api/subscription.api";
import { useAuthStore } from "../store/authStore";
import {
  Heart,
  MessageCircle,
  Share2,
  Volume2,
  VolumeX,
  Play,
  Pause,
  Music,
  Plus,
  Send,
  X,
  Loader2,
  Flame,
  CheckCircle,
  Sparkles,
  Download,
} from "lucide-react";

export default function Shorts() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, isAuthenticated } = useAuthStore();

  const [activeIndex, setActiveIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [showHeartBurst, setShowHeartBurst] = useState(false);
  const [activeCommentsShortId, setActiveCommentsShortId] = useState(null);
  const [newComment, setNewComment] = useState("");
  const [shareToast, setShareToast] = useState("");
  const [downloadingId, setDownloadingId] = useState(null);

  const containerRef = useRef(null);
  const videoRefs = useRef([]);

  // Fetch Shorts Feed
  const { data: shortsData, isLoading } = useQuery({
    queryKey: ["shortsFeed"],
    queryFn: () => videoApi.getShortsFeed({ page: 1, limit: 20 }),
  });

  const shorts = shortsData?.data?.docs || shortsData?.data || [];

  // Toggle Like Mutation
  const likeMutation = useMutation({
    mutationFn: (shortId) => likeApi.toggleVideoLike(shortId),
    onSuccess: () => {
      queryClient.invalidateQueries(["shortsFeed"]);
    },
  });

  // Toggle Subscribe Mutation
  const subscribeMutation = useMutation({
    mutationFn: (creatorId) => subscriptionApi.toggleSubscription(creatorId),
    onSuccess: () => {
      queryClient.invalidateQueries(["shortsFeed"]);
    },
  });

  // Comments Query for Drawer
  const { data: commentsData, isLoading: commentsLoading } = useQuery({
    queryKey: ["comments", activeCommentsShortId],
    queryFn: () => commentApi.getVideoComments(activeCommentsShortId),
    enabled: !!activeCommentsShortId,
  });

  // Add Comment Mutation
  const commentMutation = useMutation({
    mutationFn: ({ shortId, text }) => commentApi.addComment(shortId, text),
    onSuccess: () => {
      setNewComment("");
      queryClient.invalidateQueries(["comments", activeCommentsShortId]);
      queryClient.invalidateQueries(["shortsFeed"]);
    },
  });

  // Handle Double Tap to Like
  const handleDoubleTap = (shortId) => {
    setShowHeartBurst(true);
    setTimeout(() => setShowHeartBurst(false), 900);
    likeMutation.mutate(shortId);
  };

  // Keyboard navigation: Up / Down arrow
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (activeCommentsShortId) return; // Don't hijack when typing
      if (e.key === "ArrowDown" || e.key === "j") {
        if (activeIndex < shorts.length - 1) {
          scrollToIndex(activeIndex + 1);
        }
      } else if (e.key === "ArrowUp" || e.key === "k") {
        if (activeIndex > 0) {
          scrollToIndex(activeIndex - 1);
        }
      } else if (e.key === " ") {
        e.preventDefault();
        togglePlayPause();
      } else if (e.key === "m") {
        setIsMuted((prev) => !prev);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeIndex, shorts.length, activeCommentsShortId, isPlaying]);

  const scrollToIndex = (index) => {
    setActiveIndex(index);
    const target = videoRefs.current[index];
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  // Autoplay current short, pause others
  useEffect(() => {
    videoRefs.current.forEach((videoEl, idx) => {
      if (!videoEl) return;
      if (idx === activeIndex) {
        videoEl.currentTime = 0;
        videoEl.play().catch(() => {});
        setIsPlaying(true);
      } else {
        videoEl.pause();
      }
    });
  }, [activeIndex, shorts]);

  const togglePlayPause = () => {
    const currentVideo = videoRefs.current[activeIndex];
    if (currentVideo) {
      if (currentVideo.paused) {
        currentVideo.play();
        setIsPlaying(true);
      } else {
        currentVideo.pause();
        setIsPlaying(false);
      }
    }
  };

  const handleShare = async (short) => {
    const shareUrl = `${window.location.origin}/watch/${short._id}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: short.title,
          url: shareUrl,
        });
      } catch {}
    } else {
      navigator.clipboard.writeText(shareUrl);
      setShareToast("Link copied to clipboard! 🔥");
      setTimeout(() => setShareToast(""), 3000);
    }
  };

  const handleDownloadShort = async (short) => {
    if (!short?.videoFile) return;
    setDownloadingId(short._id);

    try {
      let downloadUrl = short.videoFile;
      if (downloadUrl.includes("/upload/")) {
        downloadUrl = downloadUrl.replace("/upload/", "/upload/fl_attachment/");
      }

      const response = await fetch(downloadUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const safeTitle = (short.title || "short").replace(/[^a-zA-Z0-9_-]/g, "_");
      a.download = `${safeTitle}.mp4`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);

      setShareToast("Short saved to your device! 📥");
      setTimeout(() => setShareToast(""), 3000);
    } catch {
      const fallbackUrl = short.videoFile.includes("/upload/")
        ? short.videoFile.replace("/upload/", "/upload/fl_attachment/")
        : short.videoFile;
      window.open(fallbackUrl, "_blank");
    } finally {
      setDownloadingId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="h-[calc(100vh-6rem)] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-10 h-10 text-accent animate-spin" />
        <p className="text-sm text-muted">Loading viral shorts feed...</p>
      </div>
    );
  }

  if (shorts.length === 0) {
    return (
      <div className="h-[calc(100vh-6rem)] flex flex-col items-center justify-center text-center p-6 space-y-5">
        <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-accent to-pink-500 flex items-center justify-center shadow-2xl shadow-accent/40 animate-bounce">
          <Flame className="w-10 h-10 text-white" />
        </div>
        <div className="space-y-2 max-w-md">
          <h2 className="text-2xl font-black text-white">No Shorts Published Yet</h2>
          <p className="text-sm text-muted">
            Be the very first creator to drop a viral vertical short on STREAMLY!
          </p>
        </div>
        <button
          onClick={() => navigate("/upload?type=short")}
          className="px-6 py-3 rounded-full bg-gradient-to-r from-accent to-pink-500 hover:from-accent-hover hover:to-pink-600 text-white font-bold shadow-xl shadow-accent/30 flex items-center gap-2 transform active:scale-95 transition"
        >
          <Sparkles className="w-5 h-5" />
          <span>Upload First Short</span>
        </button>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="h-[calc(100vh-5.5rem)] overflow-y-scroll snap-y snap-mandatory flex flex-col items-center scrollbar-none py-2"
    >
      {/* Toast Notification */}
      {shareToast && (
        <div className="fixed top-20 z-50 px-5 py-2.5 rounded-full bg-accent text-white font-semibold text-sm shadow-2xl shadow-accent/50 animate-fade-in flex items-center gap-2">
          <CheckCircle className="w-4 h-4" />
          {shareToast}
        </div>
      )}

      {shorts.map((short, idx) => {
        const isActive = idx === activeIndex;
        const comments = commentsData?.data?.docs || commentsData?.data || [];

        return (
          <div
            key={short._id}
            className="snap-center shrink-0 h-full w-full max-w-sm sm:max-w-md flex items-center justify-center relative my-2 px-2"
          >
            {/* 9:16 Vertical Video Frame */}
            <div className="relative w-full h-[95%] rounded-3xl overflow-hidden bg-black border border-white/10 shadow-2xl flex items-center justify-center group">
              <video
                ref={(el) => (videoRefs.current[idx] = el)}
                src={short.videoFile}
                loop
                playsInline
                muted={isMuted}
                onClick={togglePlayPause}
                onDoubleClick={() => handleDoubleTap(short._id)}
                className="w-full h-full object-cover cursor-pointer select-none"
              />

              {/* Play / Pause Animated Overlay */}
              {!isPlaying && isActive && (
                <div
                  onClick={togglePlayPause}
                  className="absolute inset-0 flex items-center justify-center bg-black/30 cursor-pointer"
                >
                  <div className="w-16 h-16 rounded-full bg-black/60 backdrop-blur-md flex items-center justify-center text-white scale-110 shadow-2xl transition">
                    <Play className="w-8 h-8 ml-1" />
                  </div>
                </div>
              )}

              {/* Double-Tap Heart Burst */}
              {showHeartBurst && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-30">
                  <Heart className="w-24 h-24 text-red-500 fill-red-500 animate-ping opacity-90 drop-shadow-2xl" />
                </div>
              )}

              {/* Sound Mute/Unmute Overlay */}
              <button
                onClick={() => setIsMuted(!isMuted)}
                className="absolute top-4 left-4 p-2.5 rounded-full bg-black/40 backdrop-blur-md text-white hover:bg-black/60 transition z-20"
                aria-label="Toggle Mute"
              >
                {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5 text-accent" />}
              </button>

              {/* Creator & Caption Overlay (Bottom Left) */}
              <div className="absolute bottom-4 left-4 right-16 z-20 space-y-3 pointer-events-auto text-left">
                {/* Creator info */}
                <div className="flex items-center gap-3">
                  <Link
                    to={`/c/${short.owner?.username}`}
                    className="relative group/avatar"
                  >
                    <img
                      src={
                        short.owner?.avatar ||
                        "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80"
                      }
                      alt={short.owner?.fullName}
                      className="w-10 h-10 rounded-full object-cover ring-2 ring-accent"
                    />
                  </Link>

                  <div className="leading-tight">
                    <Link
                      to={`/c/${short.owner?.username}`}
                      className="font-bold text-white text-sm hover:underline flex items-center gap-1"
                    >
                      <span>@{short.owner?.username || "creator"}</span>
                    </Link>
                  </div>

                  <button
                    onClick={() => subscribeMutation.mutate(short.owner?._id)}
                    className="px-3 py-1 rounded-full text-xs font-bold bg-white text-black hover:bg-accent hover:text-white transition shadow-md"
                  >
                    Follow
                  </button>
                </div>

                {/* Caption / Title */}
                <p className="text-sm text-gray-100 font-medium line-clamp-2 drop-shadow">
                  {short.title}
                </p>

                {/* Sound / Music Badge with Spinning Vinyl */}
                <div className="flex items-center gap-2 text-xs text-gray-300 bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full w-fit max-w-[85%] border border-white/10">
                  <Music className="w-3.5 h-3.5 text-accent animate-pulse" />
                  <span className="truncate">
                    {short.soundTitle || "Original Audio"} • {short.soundArtist || short.owner?.fullName || "Streamly"}
                  </span>
                </div>
              </div>

              {/* Vertical Action Bar (Bottom Right) */}
              <div className="absolute bottom-6 right-3 z-20 flex flex-col items-center gap-5">
                {/* Creator Avatar with Follow Plus Badge */}
                <div className="relative mb-2">
                  <Link to={`/c/${short.owner?.username}`}>
                    <img
                      src={
                        short.owner?.avatar ||
                        "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80"
                      }
                      alt={short.owner?.fullName}
                      className="w-11 h-11 rounded-full object-cover ring-2 ring-pink-500 shadow-xl"
                    />
                  </Link>
                  <button
                    onClick={() => subscribeMutation.mutate(short.owner?._id)}
                    className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-5 h-5 rounded-full bg-pink-500 hover:bg-pink-600 text-white flex items-center justify-center text-xs shadow-lg"
                  >
                    <Plus className="w-3 h-3 stroke-[3]" />
                  </button>
                </div>

                {/* Like Button */}
                <button
                  onClick={() => likeMutation.mutate(short._id)}
                  className="flex flex-col items-center gap-1 group/btn"
                >
                  <div
                    className={`w-11 h-11 rounded-full flex items-center justify-center backdrop-blur-md transition transform active:scale-75 shadow-lg ${
                      short.isLiked
                        ? "bg-red-500/20 text-red-500"
                        : "bg-black/40 text-white hover:bg-black/60"
                    }`}
                  >
                    <Heart
                      className={`w-6 h-6 transition ${
                        short.isLiked ? "fill-red-500 text-red-500 scale-110" : ""
                      }`}
                    />
                  </div>
                  <span className="text-xs font-bold text-white drop-shadow">
                    {short.likesCount || 0}
                  </span>
                </button>

                {/* Comments Button */}
                <button
                  onClick={() =>
                    setActiveCommentsShortId(
                      activeCommentsShortId === short._id ? null : short._id
                    )
                  }
                  className="flex flex-col items-center gap-1 group/btn"
                >
                  <div className="w-11 h-11 rounded-full bg-black/40 hover:bg-black/60 backdrop-blur-md flex items-center justify-center text-white transition shadow-lg">
                    <MessageCircle className="w-6 h-6" />
                  </div>
                  <span className="text-xs font-bold text-white drop-shadow">
                    {short.commentsCount || 0}
                  </span>
                </button>

                {/* Share Button */}
                <button
                  onClick={() => handleShare(short)}
                  className="flex flex-col items-center gap-1 group/btn"
                >
                  <div className="w-11 h-11 rounded-full bg-black/40 hover:bg-black/60 backdrop-blur-md flex items-center justify-center text-white transition shadow-lg">
                    <Share2 className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-bold text-white drop-shadow">Share</span>
                </button>

                {/* Download / Save Button */}
                <button
                  onClick={() => handleDownloadShort(short)}
                  disabled={downloadingId === short._id}
                  className="flex flex-col items-center gap-1 group/btn"
                >
                  <div className="w-11 h-11 rounded-full bg-black/40 hover:bg-black/60 backdrop-blur-md flex items-center justify-center text-white transition shadow-lg">
                    {downloadingId === short._id ? (
                      <Loader2 className="w-5 h-5 animate-spin text-accent" />
                    ) : (
                      <Download className="w-5 h-5 group-hover/btn:text-accent transition" />
                    )}
                  </div>
                  <span className="text-xs font-bold text-white drop-shadow">Save</span>
                </button>

                {/* Spinning Vinyl Disc */}
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-gray-900 to-black border-2 border-white/20 flex items-center justify-center shadow-xl animate-spin [animation-duration:4s]">
                  <div className="w-3.5 h-3.5 rounded-full bg-accent ring-2 ring-black" />
                </div>
              </div>

              {/* Sliding Comments Drawer */}
              {activeCommentsShortId === short._id && (
                <div className="absolute inset-x-0 bottom-0 h-[65%] rounded-t-3xl bg-[#14151B]/95 backdrop-blur-2xl border-t border-border z-30 flex flex-col p-4 shadow-2xl animate-slide-up">
                  {/* Drawer Header */}
                  <div className="flex items-center justify-between pb-3 border-b border-border/50">
                    <span className="text-sm font-bold text-white">
                      Comments ({comments.length})
                    </span>
                    <button
                      onClick={() => setActiveCommentsShortId(null)}
                      className="p-1 rounded-full text-muted hover:text-white hover:bg-white/10"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Comments List */}
                  <div className="flex-1 overflow-y-auto py-3 space-y-3 pr-1">
                    {commentsLoading ? (
                      <div className="flex justify-center py-6">
                        <Loader2 className="w-6 h-6 text-accent animate-spin" />
                      </div>
                    ) : comments.length === 0 ? (
                      <p className="text-xs text-muted text-center py-8">
                        No comments yet. Say something friendly! 👋
                      </p>
                    ) : (
                      comments.map((comment) => (
                        <div key={comment._id} className="flex gap-2.5 text-left">
                          <img
                            src={comment.owner?.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80"}
                            alt={comment.owner?.fullName}
                            className="w-7 h-7 rounded-full object-cover shrink-0 mt-0.5"
                          />
                          <div className="flex-1">
                            <span className="text-xs font-bold text-white mr-2">
                              @{comment.owner?.username}
                            </span>
                            <p className="text-xs text-gray-200 mt-0.5 leading-relaxed">
                              {comment.content}
                            </p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Add Comment Input */}
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (newComment.trim()) {
                        commentMutation.mutate({
                          shortId: short._id,
                          text: newComment.trim(),
                        });
                      }
                    }}
                    className="pt-2 border-t border-border/50 flex gap-2"
                  >
                    <input
                      type="text"
                      placeholder="Add a comment..."
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      className="flex-1 bg-black/50 border border-border rounded-full px-4 py-2 text-xs text-white placeholder:text-muted focus:outline-none focus:border-accent"
                    />
                    <button
                      type="submit"
                      disabled={commentMutation.isPending || !newComment.trim()}
                      className="p-2 rounded-full bg-accent hover:bg-accent-hover text-white disabled:opacity-40 transition"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
