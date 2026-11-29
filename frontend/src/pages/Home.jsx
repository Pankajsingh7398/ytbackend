import React, { useState, useRef } from "react";
import { useSearchParams, Link, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { videoApi } from "../api/video.api";
import { studioApi } from "../api/studio.api";
import { subscriptionApi } from "../api/subscription.api";
import VideoCard from "../components/VideoCard";
import {
  Sparkles,
  Compass,
  AlertCircle,
  Loader2,
  Zap,
  ChevronRight,
  ChevronLeft,
  Users,
  CheckCircle2,
  Play,
  ArrowRight,
  Plus,
} from "lucide-react";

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
  const shortsScrollRef = useRef(null);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Videos Query
  const { data, isLoading, error } = useQuery({
    queryKey: ["videos", searchQuery, selectedCategory],
    queryFn: () =>
      videoApi.getAllVideos({
        query: searchQuery || (selectedCategory !== "All" ? selectedCategory : undefined),
        limit: 12,
      }),
  });
  const videos = data?.data?.docs || data?.data || [];

  // Trending Shorts Query
  const { data: shortsData } = useQuery({
    queryKey: ["homeShorts"],
    queryFn: () => videoApi.getShortsFeed({ limit: 10 }),
  });
  const homeShorts = shortsData?.data?.docs || shortsData?.data || [];

  // Popular Creators Query
  const { data: creatorsData } = useQuery({
    queryKey: ["popularCreators"],
    queryFn: () => studioApi.getPopularCreators(),
  });
  const popularCreators = creatorsData?.data || [];

  // Subscribe mutation for popular creators shelf
  const subscribeMutation = useMutation({
    mutationFn: (creatorId) => subscriptionApi.toggleSubscription(creatorId),
    onSuccess: () => {
      queryClient.invalidateQueries(["popularCreators"]);
    },
  });

  const scrollShorts = (direction) => {
    if (shortsScrollRef.current) {
      const scrollAmount = direction === "left" ? -400 : 400;
      shortsScrollRef.current.scrollBy({ left: scrollAmount, behavior: "smooth" });
    }
  };

  return (
    <div className="space-y-8">
      {/* Category Pills Header */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {CATEGORIES.map((category) => (
          <button
            key={category}
            onClick={() => setSelectedCategory(category)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
              selectedCategory === category
                ? "bg-accent text-white shadow-md shadow-accent/20"
                : "bg-card border border-border text-muted hover:text-white hover:border-accent/40"
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {/* Optimized Compact Hero Banner */}
      {!searchQuery && selectedCategory === "All" && (
        <div className="relative rounded-3xl overflow-hidden p-6 sm:p-8 border border-accent/20 bg-gradient-to-r from-purple-950/40 via-[#14151B] to-background shadow-2xl">
          <div className="relative z-10 max-w-xl space-y-3.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent/20 text-accent text-xs font-bold border border-accent/30 tracking-wide uppercase">
              <Sparkles className="w-3.5 h-3.5" />
              Creator Powered Ecosystem
            </span>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight leading-snug">
              Share Your Story on <span className="bg-gradient-to-r from-accent to-pink-500 bg-clip-text text-transparent">STREAMLY</span>
            </h1>
            <p className="text-xs sm:text-sm text-gray-300 leading-relaxed">
              Watch high-bitrate video streams, discover trending vertical Shorts, and connect with verified creators across the globe.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                onClick={() => {
                  document.getElementById("videos-grid")?.scrollIntoView({ behavior: "smooth" });
                }}
                className="px-5 py-2.5 rounded-full bg-accent hover:bg-accent-hover text-white text-xs font-bold shadow-lg shadow-accent/25 transition flex items-center gap-2 cursor-pointer"
              >
                <span>Explore Videos</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => navigate("/upload")}
                className="px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/15 transition flex items-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Start Creating</span>
              </button>
            </div>
          </div>
          <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-gradient-to-l from-accent/15 to-transparent pointer-events-none" />
        </div>
      )}

      {/* Trending Shorts Carousel with Next/Prev Controls */}
      {!searchQuery && homeShorts.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-xl bg-pink-500/20 text-pink-500 shadow-md shadow-pink-500/10">
                <Zap className="w-4 h-4 fill-pink-500" />
              </span>
              <h2 className="text-lg font-bold text-white tracking-tight">Trending Shorts</h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => scrollShorts("left")}
                className="p-1.5 rounded-full bg-card border border-border text-muted hover:text-white hover:bg-white/10 transition cursor-pointer"
                aria-label="Scroll left"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => scrollShorts("right")}
                className="p-1.5 rounded-full bg-card border border-border text-muted hover:text-white hover:bg-white/10 transition cursor-pointer"
                aria-label="Scroll right"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <Link
                to="/shorts"
                className="text-xs font-semibold text-accent hover:text-accent-hover flex items-center gap-1 group ml-2"
              >
                <span>View All</span>
                <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition" />
              </Link>
            </div>
          </div>

          <div
            ref={shortsScrollRef}
            className="flex gap-4 overflow-x-auto scrollbar-none pb-2 scroll-smooth"
          >
            {homeShorts.map((short) => (
              <Link
                key={short._id}
                to="/shorts"
                className="group relative flex-shrink-0 w-36 sm:w-44 aspect-[9/16] rounded-2xl overflow-hidden bg-card border border-border/80 hover:border-pink-500/60 shadow-lg hover:shadow-pink-500/20 transition-all transform hover:-translate-y-1"
              >
                <img
                  src={short.thumbnail || short.videoFile?.replace(/\.[^/.]+$/, ".jpg")}
                  alt={short.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                {/* Play indicator hover */}
                <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                  <div className="w-10 h-10 rounded-full bg-pink-500/80 backdrop-blur-md flex items-center justify-center text-white shadow-xl">
                    <Play className="w-5 h-5 ml-0.5 fill-white" />
                  </div>
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent flex flex-col justify-end p-3 text-left">
                  <p className="text-xs font-bold text-white line-clamp-2 leading-snug drop-shadow">
                    {short.title}
                  </p>
                  <p className="text-[10px] text-pink-400 font-semibold mt-1">
                    {short.views || 0} views
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Popular Creators Shelf */}
      {!searchQuery && selectedCategory === "All" && popularCreators.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-xl bg-accent/20 text-accent">
              <Users className="w-4 h-4" />
            </span>
            <h2 className="text-lg font-bold text-white tracking-tight">Popular Creators</h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
            {popularCreators.map((creator) => (
              <div
                key={creator._id}
                className="p-4 rounded-2xl bg-card/60 border border-border/70 hover:border-accent/40 transition flex flex-col items-center text-center space-y-2.5 shadow-lg group"
              >
                <Link to={`/c/${creator.username}`} className="relative">
                  <img
                    src={creator.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80"}
                    alt={creator.fullName}
                    className="w-14 h-14 rounded-full object-cover ring-2 ring-transparent group-hover:ring-accent transition shadow-md"
                  />
                </Link>
                <div className="min-w-0 w-full">
                  <Link
                    to={`/c/${creator.username}`}
                    className="text-xs font-bold text-white truncate block hover:text-accent transition flex items-center justify-center gap-1"
                  >
                    <span className="truncate">{creator.fullName || "Creator"}</span>
                    <CheckCircle2 className="w-3 h-3 text-accent flex-shrink-0" />
                  </Link>
                  <p className="text-[10px] text-muted truncate">@{creator.username}</p>
                </div>
                <button
                  onClick={() => subscribeMutation.mutate(creator._id)}
                  disabled={subscribeMutation.isPending}
                  className={`w-full py-1.5 rounded-full text-[11px] font-bold transition shadow-sm cursor-pointer ${
                    creator.isSubscribed
                      ? "bg-white/10 text-gray-300 hover:bg-white/20"
                      : "bg-accent hover:bg-accent-hover text-white shadow-accent/20"
                  }`}
                >
                  {creator.isSubscribed ? "Following" : "Follow"}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recommended Videos Section */}
      <div id="videos-grid" className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Compass className="w-5 h-5 text-accent" />
            <span>{searchQuery ? `Search results for "${searchQuery}"` : "Recommended For You"}</span>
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
          <div className="text-center py-16 border border-dashed border-border rounded-2xl bg-card/30 space-y-2">
            <Compass className="w-10 h-10 text-muted mx-auto opacity-60" />
            <h3 className="text-base font-semibold text-white">No videos found</h3>
            <p className="text-xs text-muted max-w-sm mx-auto">
              Be the first to publish a video on STREAMLY! Head over to the studio to upload your content.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {videos.map((video) => (
              <VideoCard key={video._id} video={video} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
