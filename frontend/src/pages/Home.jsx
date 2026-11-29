import React, { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { videoApi } from "../api/video.api";
import VideoCard from "../components/VideoCard";
import { Sparkles, Compass, AlertCircle, Loader2 } from "lucide-react";

const CATEGORIES = [
  "All",
  "Technology & AI",
  "Web Development",
  "Gaming",
  "Podcasts",
  "Music",
  "Productivity",
  "Design",
];

export default function Home() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get("search") || "";

  const { data, isLoading, error } = useQuery({
    queryKey: ["videos", searchQuery, selectedCategory],
    queryFn: () =>
      videoApi.getAllVideos({
        query: searchQuery || (selectedCategory !== "All" ? selectedCategory : undefined),
        limit: 12,
      }),
  });

  const videos = data?.data?.docs || data?.data || [];

  return (
    <div className="space-y-6">
      {/* Category Pills Header */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {CATEGORIES.map((category) => (
          <button
            key={category}
            onClick={() => setSelectedCategory(category)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition ${
              selectedCategory === category
                ? "bg-accent text-white shadow-md shadow-accent/20"
                : "bg-card border border-border text-muted hover:text-white hover:border-accent/40"
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {/* Featured Banner / Hero */}
      {!searchQuery && selectedCategory === "All" && (
        <div className="relative rounded-3xl overflow-hidden p-8 border border-accent/20 bg-gradient-to-r from-purple-950/40 via-card to-background shadow-2xl">
          <div className="relative z-10 max-w-xl space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent/20 text-accent text-xs font-semibold border border-accent/30">
              <Sparkles className="w-3.5 h-3.5" />
              Creator Powered Video Platform
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
              Share Your Story on <span className="text-accent">STREAMLY</span>
            </h1>
            <p className="text-sm text-muted leading-relaxed">
              Watch high-bitrate video streams, connect with verified creators, and track your revenue growth with full-stack analytics.
            </p>
          </div>
          <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-gradient-to-l from-accent/10 to-transparent pointer-events-none" />
        </div>
      )}

      {/* Videos Section */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Compass className="w-5 h-5 text-accent" />
            {searchQuery ? `Search results for "${searchQuery}"` : "Recommended For You"}
          </h2>
          <span className="text-xs text-muted">
            {videos.length} videos available
          </span>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 text-muted">
            <Loader2 className="w-8 h-8 text-accent animate-spin mb-3" />
            <p className="text-sm">Streaming latest video feed...</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-16 text-muted border border-border/50 rounded-2xl bg-card/40">
            <AlertCircle className="w-8 h-8 text-red-400 mb-2" />
            <p className="text-sm text-gray-300">Unable to reach video server</p>
            <p className="text-xs text-muted mt-1">{error?.message || "Please check backend connection"}</p>
          </div>
        ) : videos.length === 0 ? (
          <div className="text-center py-16 border border-dashed border-border rounded-2xl bg-card/30">
            <Compass className="w-10 h-10 text-muted mx-auto mb-3 opacity-60" />
            <h3 className="text-base font-semibold text-white">No videos found</h3>
            <p className="text-xs text-muted max-w-sm mx-auto mt-1">
              Be the first to publish a video on STREAMLY! Head over to the upload studio to upload your content.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {videos.map((video) => (
              <VideoCard key={video._id} video={video} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
