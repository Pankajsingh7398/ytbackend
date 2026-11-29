import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  CheckCircle2,
  Clock,
  MoreVertical,
  Eye,
  Share2,
  Download,
  BookmarkPlus,
  Check,
} from "lucide-react";

export default function VideoCard({ video }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const navigate = useNavigate();

  const formatDuration = (seconds) => {
    if (!seconds) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  const formatViews = (views = 0) => {
    if (views >= 1000000) return `${(views / 1000000).toFixed(1)}M`;
    if (views >= 1000) return `${(views / 1000).toFixed(1)}K`;
    return views.toString();
  };

  const handleShare = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const url = `${window.location.origin}/watch/${video._id}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => {
      setCopied(false);
      setMenuOpen(false);
    }, 2000);
  };

  const handleDownload = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setMenuOpen(false);
    if (!video.videoFile) return;
    const downloadUrl = video.videoFile.includes("/upload/")
      ? video.videoFile.replace("/upload/", "/upload/fl_attachment/")
      : video.videoFile;
    window.open(downloadUrl, "_blank");
  };

  return (
    <div className="group flex flex-col gap-3 relative">
      {/* Thumbnail Container */}
      <Link
        to={`/watch/${video._id}`}
        className="relative aspect-video w-full rounded-2xl overflow-hidden bg-card border border-border/50 group-hover:border-accent/40 transition duration-300"
      >
        <img
          src={video.thumbnail || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80"}
          alt={video.title}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
          loading="lazy"
        />
        {/* Duration badge */}
        <span className="absolute bottom-2.5 right-2.5 bg-black/80 backdrop-blur-md text-white text-xs font-semibold px-2 py-0.5 rounded-md border border-white/10 flex items-center gap-1">
          <Clock className="w-3 h-3 text-accent" />
          {formatDuration(video.duration)}
        </span>
      </Link>

      {/* Info Row */}
      <div className="flex gap-3 px-0.5">
        <Link
          to={`/c/${video.owner?.username || "creator"}`}
          className="flex-shrink-0"
        >
          <img
            src={video.owner?.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80"}
            alt={video.owner?.fullName || "Creator"}
            className="w-9 h-9 rounded-full object-cover ring-2 ring-transparent group-hover:ring-accent/50 transition"
          />
        </Link>

        <div className="flex-1 min-w-0">
          <Link to={`/watch/${video._id}`}>
            <h3 className="text-sm font-semibold text-white line-clamp-2 leading-snug group-hover:text-accent transition">
              {video.title}
            </h3>
          </Link>

          <Link
            to={`/c/${video.owner?.username || "creator"}`}
            className="flex items-center gap-1 mt-1 text-xs text-muted hover:text-white transition"
          >
            <span className="truncate">{video.owner?.fullName || "STREAMLY Creator"}</span>
            <CheckCircle2 className="w-3.5 h-3.5 text-accent flex-shrink-0" />
          </Link>

          <div className="flex items-center gap-2 text-xs text-muted/80 mt-0.5">
            <span className="flex items-center gap-1">
              <Eye className="w-3 h-3" />
              {formatViews(video.views)} views
            </span>
            <span>•</span>
            <span>{video.createdAt ? new Date(video.createdAt).toLocaleDateString() : "Recent"}</span>
          </div>
        </div>

        {/* More options menu */}
        <div className="relative">
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="opacity-0 group-hover:opacity-100 p-1 text-muted hover:text-white rounded-lg transition self-start cursor-pointer"
            title="Video options"
          >
            <MoreVertical className="w-4 h-4" />
          </button>

          {menuOpen && (
            <div
              onMouseLeave={() => setMenuOpen(false)}
              className="absolute right-0 mt-1 w-44 rounded-xl bg-[#14151B] border border-border shadow-2xl py-1 px-1 z-30 animate-fade-in flex flex-col gap-0.5"
            >
              <button
                onClick={handleShare}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium text-gray-200 hover:bg-white/10 transition text-left"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Share2 className="w-3.5 h-3.5 text-accent" />}
                <span>{copied ? "Link Copied!" : "Share Link"}</span>
              </button>
              <button
                onClick={handleDownload}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium text-gray-200 hover:bg-white/10 transition text-left"
              >
                <Download className="w-3.5 h-3.5 text-pink-400" />
                <span>Download MP4</span>
              </button>
              <button
                onClick={() => {
                  setMenuOpen(false);
                  navigate(`/watch/${video._id}`);
                }}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium text-gray-200 hover:bg-white/10 transition text-left"
              >
                <BookmarkPlus className="w-3.5 h-3.5 text-accent" />
                <span>Watch Later</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
