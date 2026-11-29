import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { studioApi } from "../api/studio.api";
import { videoApi } from "../api/video.api";
import { useAuthStore } from "../store/authStore";
import {
  DollarSign,
  TrendingUp,
  Eye,
  Users,
  Film,
  PlusCircle,
  ArrowUpRight,
  Sparkles,
  PieChart,
  ShieldCheck,
} from "lucide-react";

export default function CreatorStudio() {
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState("overview");

  // Fetch channel high-level stats
  const { data: statsData } = useQuery({
    queryKey: ["studio-stats"],
    queryFn: () => studioApi.getChannelStats(),
  });

  // Fetch revenue details
  const { data: revenueData } = useQuery({
    queryKey: ["studio-revenue"],
    queryFn: () => studioApi.getRevenueAnalytics(),
  });

  // Fetch user videos
  const { data: userVideosData } = useQuery({
    queryKey: ["user-videos", user?._id],
    queryFn: () => videoApi.getAllVideos({ userId: user?._id }),
    enabled: !!user?._id,
  });

  const stats = statsData?.data || {
    totalViews: 0,
    totalSubscribers: 0,
    totalVideos: 0,
    estimatedRevenue: 0,
    monthlyViewsGrowth: 12.4,
  };

  const revenue = revenueData?.data || {
    estimatedEarnings: 0,
    rpm: 3.25,
    cpm: 6.8,
    pendingBalance: 0,
    paidBalance: 0,
    sources: [],
  };

  const myVideos = userVideosData?.data?.docs || userVideosData?.data || [];

  return (
    <div className="space-y-8 pb-12">
      {/* Studio Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border/50 pb-5">
        <div>
          <span className="text-xs font-bold text-accent uppercase tracking-wider flex items-center gap-1.5 mb-1">
            <Sparkles className="w-3.5 h-3.5" />
            STREAMLY Creator Suite
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            Creator Studio & Monetization
          </h1>
          <p className="text-xs text-muted mt-0.5">
            Channel overview, audience retention, and verified revenue streams
          </p>
        </div>

        <Link
          to="/upload"
          className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-accent hover:bg-accent-hover text-white text-xs font-bold shadow-lg shadow-accent/25 transition"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Upload New Video</span>
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-3 border-b border-border/40 pb-2">
        {["overview", "monetization", "content"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-xl transition ${
              activeTab === tab
                ? "bg-accent/20 text-accent border border-accent/40"
                : "text-muted hover:text-white"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {activeTab === "overview" && (
        <div className="space-y-8">
          {/* Key Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl glass-panel border border-border/70 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted">Total Views</span>
                <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400">
                  <Eye className="w-4 h-4" />
                </div>
              </div>
              <p className="text-2xl font-bold text-white">
                {stats.totalViews.toLocaleString()}
              </p>
              <div className="flex items-center gap-1 text-xs text-emerald-400">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>+{stats.monthlyViewsGrowth}% vs last 28 days</span>
              </div>
            </div>

            <div className="p-5 rounded-2xl glass-panel border border-border/70 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted">Subscribers</span>
                <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400">
                  <Users className="w-4 h-4" />
                </div>
              </div>
              <p className="text-2xl font-bold text-white">
                {stats.totalSubscribers.toLocaleString()}
              </p>
              <span className="text-xs text-muted">Real-time subscriber count</span>
            </div>

            <div className="p-5 rounded-2xl glass-panel border border-border/70 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted">Active Videos</span>
                <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400">
                  <Film className="w-4 h-4" />
                </div>
              </div>
              <p className="text-2xl font-bold text-white">{myVideos.length || stats.totalVideos}</p>
              <span className="text-xs text-muted">Published to STREAMLY</span>
            </div>

            <div className="p-5 rounded-2xl glass-panel border border-accent/40 bg-accent/5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-accent">Estimated Earnings</span>
                <div className="p-2 rounded-xl bg-accent/20 text-accent">
                  <DollarSign className="w-4 h-4" />
                </div>
              </div>
              <p className="text-2xl font-bold text-white">
                ${stats.estimatedRevenue.toFixed(2)}
              </p>
              <span className="text-xs text-accent">RPM: ${revenue.rpm}</span>
            </div>
          </div>
        </div>
      )}

      {/* Monetization Tab */}
      {activeTab === "monetization" && (
        <div className="space-y-6">
          <div className="p-6 rounded-3xl glass-panel border border-border/70 space-y-6">
            <div className="flex items-center justify-between border-b border-border/40 pb-4">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-accent" />
                  Monetization & Revenue Streams
                </h3>
                <p className="text-xs text-muted mt-0.5">
                  Breakdown by authorized video ads, memberships, and super-chats
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-muted">Estimated Earnings</p>
                <p className="text-xl font-extrabold text-accent">
                  ${revenue.estimatedEarnings.toFixed(2)}
                </p>
              </div>
            </div>

            {/* Income Streams */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {revenue.sources.map((source) => (
                <div
                  key={source.name}
                  className="p-4 rounded-2xl bg-card border border-border/60 flex items-center justify-between"
                >
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-white">{source.name}</p>
                    <p className="text-xs text-muted">{source.percentage}% of total earnings</p>
                  </div>
                  <p className="text-base font-bold text-white">
                    ${source.amount.toFixed(2)}
                  </p>
                </div>
              ))}
            </div>

            {/* Balance Card */}
            <div className="p-5 rounded-2xl bg-gradient-to-r from-accent/20 to-card border border-accent/30 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-accent uppercase tracking-wider">
                  Payout Status
                </p>
                <p className="text-sm text-gray-200 mt-1">
                  Pending Balance: <span className="font-bold text-white">${revenue.pendingBalance}</span> • Paid to Date: <span className="font-bold text-white">${revenue.paidBalance}</span>
                </p>
              </div>
              <button className="px-4 py-2 rounded-full bg-accent hover:bg-accent-hover text-white text-xs font-bold transition">
                Manage Payment Methods
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Content Tab */}
      {activeTab === "content" && (
        <div className="p-6 rounded-3xl glass-panel border border-border/70 space-y-4">
          <h3 className="text-base font-bold text-white">Published Videos</h3>
          {myVideos.length === 0 ? (
            <p className="text-xs text-muted py-6">You haven't uploaded any videos yet.</p>
          ) : (
            <div className="divide-y divide-border/40">
              {myVideos.map((video) => (
                <div
                  key={video._id}
                  className="py-3.5 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={video.thumbnail}
                      alt={video.title}
                      className="w-20 aspect-video rounded-lg object-cover flex-shrink-0"
                    />
                    <div className="min-w-0">
                      <Link
                        to={`/watch/${video._id}`}
                        className="text-sm font-semibold text-white hover:text-accent truncate block"
                      >
                        {video.title}
                      </Link>
                      <p className="text-xs text-muted mt-0.5">
                        {video.views} views • Status: {video.isPublished ? "Public" : "Private"}
                      </p>
                    </div>
                  </div>
                  <Link
                    to={`/watch/${video._id}`}
                    className="p-2 text-muted hover:text-white rounded-lg hover:bg-white/5 transition"
                  >
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
