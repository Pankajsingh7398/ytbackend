import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Search,
  Video,
  Bell,
  Menu,
  LayoutDashboard,
  Plus,
  Zap,
  Radio,
  Clock,
  Trash2,
  Check,
  CheckCheck,
  Sun,
  Moon,
  X,
  Sparkles,
} from "lucide-react";
import {
  Show,
  SignInButton,
  SignUpButton,
  UserButton,
} from "@clerk/react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { notificationApi } from "../api/notification.api";
import { searchApi } from "../api/search.api";
import GoLiveModal from "./GoLiveModal";

export default function Navbar({ onToggleSidebar }) {
  const [query, setQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [createMenuOpen, setCreateMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [goLiveOpen, setGoLiveOpen] = useState(false);
  const [isLightMode, setIsLightMode] = useState(false);

  const searchInputRef = useRef(null);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Keyboard shortcut Ctrl+K / Cmd+K
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Theme Toggle Effect
  useEffect(() => {
    const savedTheme = localStorage.getItem("streamly_theme");
    if (savedTheme === "light") {
      setIsLightMode(true);
      document.documentElement.classList.add("light");
    }
  }, []);

  const toggleTheme = () => {
    if (isLightMode) {
      document.documentElement.classList.remove("light");
      localStorage.setItem("streamly_theme", "dark");
      setIsLightMode(false);
    } else {
      document.documentElement.classList.add("light");
      localStorage.setItem("streamly_theme", "light");
      setIsLightMode(true);
    }
  };

  // Search suggestions query
  const { data: suggestionsData } = useQuery({
    queryKey: ["searchSuggestions", query],
    queryFn: () => searchApi.getSuggestions(query),
    enabled: query.trim().length > 1,
  });
  const suggestions = suggestionsData?.data || [];

  // Search history query
  const { data: historyData } = useQuery({
    queryKey: ["searchHistory"],
    queryFn: () => searchApi.getHistory(),
  });
  const searchHistory = historyData?.data || [];

  // Notifications queries
  const { data: unreadData } = useQuery({
    queryKey: ["unreadCount"],
    queryFn: () => notificationApi.getUnreadCount(),
    refetchInterval: 15000,
  });
  const unreadCount = unreadData?.data?.unreadCount || 0;

  const { data: notificationsData } = useQuery({
    queryKey: ["notifications"],
    queryFn: () => notificationApi.getNotifications(),
    enabled: notificationsOpen,
  });
  const notifications = notificationsData?.data || [];

  const markAllReadMutation = useMutation({
    mutationFn: () => notificationApi.markAllAsRead(),
    onSuccess: () => {
      queryClient.invalidateQueries(["notifications"]);
      queryClient.invalidateQueries(["unreadCount"]);
    },
  });

  const markReadMutation = useMutation({
    mutationFn: (id) => notificationApi.markAsRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries(["notifications"]);
      queryClient.invalidateQueries(["unreadCount"]);
    },
  });

  const clearHistoryMutation = useMutation({
    mutationFn: () => searchApi.clearHistory(),
    onSuccess: () => {
      queryClient.invalidateQueries(["searchHistory"]);
    },
  });

  const handleSearchSubmit = (e) => {
    e?.preventDefault();
    if (query.trim()) {
      searchApi.saveQuery(query.trim());
      setSearchFocused(false);
      navigate(`/?search=${encodeURIComponent(query.trim())}`);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 h-16 w-full glass-nav flex items-center justify-between px-4 lg:px-6">
        {/* Brand & Menu Toggle */}
        <div className="flex items-center gap-4">
          <button
            onClick={onToggleSidebar}
            className="p-2 text-muted hover:text-white rounded-lg hover:bg-white/5 transition"
            aria-label="Toggle Navigation"
          >
            <Menu className="w-5 h-5" />
          </button>
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-accent to-accent-light flex items-center justify-center shadow-lg shadow-accent/20 group-hover:scale-105 transition-transform">
              <Video className="w-5 h-5 text-white" />
            </div>
            <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
              STREAMLY
            </span>
          </Link>
        </div>

        {/* Central Smart Search Bar with Cmd+K */}
        <div className="relative hidden sm:flex items-center flex-1 max-w-md mx-6">
          <form onSubmit={handleSearchSubmit} className="w-full relative">
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Search videos, creators, shorts..."
              value={query}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setTimeout(() => setSearchFocused(false), 250)}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full bg-[#14151B] border border-border text-white text-sm rounded-full pl-11 pr-16 py-2 focus:outline-none focus:border-accent transition placeholder:text-muted"
            />
            <Search className="w-4 h-4 text-muted absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <kbd className="hidden lg:inline-block absolute right-4 top-1/2 -translate-y-1/2 text-[10px] text-muted font-mono bg-white/5 px-1.5 py-0.5 rounded border border-white/10 pointer-events-none">
              ⌘K
            </kbd>
          </form>

          {/* Autocomplete & History Dropdown */}
          {searchFocused && (
            <div className="absolute top-12 left-0 right-0 rounded-2xl bg-[#14151B] border border-border shadow-2xl p-3 z-50 animate-fade-in space-y-2">
              {query.trim().length > 1 ? (
                // Suggestions
                <div>
                  <p className="text-[10px] uppercase font-bold text-muted px-2 mb-1">
                    Suggestions
                  </p>
                  {suggestions.length === 0 ? (
                    <p className="text-xs text-muted px-2 py-1">No matching suggestions</p>
                  ) : (
                    suggestions.map((s, idx) => (
                      <button
                        key={idx}
                        onMouseDown={() => {
                          setQuery(s.text);
                          navigate(`/?search=${encodeURIComponent(s.text)}`);
                        }}
                        className="w-full text-left px-3 py-1.5 rounded-lg text-xs text-white hover:bg-white/5 flex items-center justify-between transition"
                      >
                        <div className="flex items-center gap-2">
                          <Search className="w-3.5 h-3.5 text-accent" />
                          <span>{s.text}</span>
                        </div>
                        <span className="text-[10px] text-muted capitalize bg-white/5 px-1.5 py-0.5 rounded">
                          {s.type}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              ) : (
                // Recent History
                <div>
                  <div className="flex items-center justify-between px-2 mb-1">
                    <p className="text-[10px] uppercase font-bold text-muted">Recent Searches</p>
                    {searchHistory.length > 0 && (
                      <button
                        onMouseDown={() => clearHistoryMutation.mutate()}
                        className="text-[10px] text-muted hover:text-red-400 flex items-center gap-1"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Clear</span>
                      </button>
                    )}
                  </div>
                  {searchHistory.length === 0 ? (
                    <p className="text-xs text-muted px-2 py-1">No recent searches</p>
                  ) : (
                    searchHistory.map((item) => (
                      <button
                        key={item._id}
                        onMouseDown={() => {
                          setQuery(item.query);
                          navigate(`/?search=${encodeURIComponent(item.query)}`);
                        }}
                        className="w-full text-left px-3 py-1.5 rounded-lg text-xs text-white hover:bg-white/5 flex items-center gap-2 transition"
                      >
                        <Clock className="w-3.5 h-3.5 text-muted" />
                        <span>{item.query}</span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* Theme Toggle Button */}
          <button
            onClick={toggleTheme}
            className="p-2 text-muted hover:text-white rounded-full hover:bg-white/5 transition"
            title="Toggle theme"
          >
            {isLightMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5" />}
          </button>

          <Show when="signed-in">
            {/* Create Menu Dropdown */}
            <div className="relative">
              <button
                onClick={() => setCreateMenuOpen(!createMenuOpen)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-accent hover:bg-accent-hover text-white text-xs font-bold shadow-md shadow-accent/25 transition cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">Create</span>
              </button>

              {createMenuOpen && (
                <div
                  onMouseLeave={() => setCreateMenuOpen(false)}
                  className="absolute right-0 mt-2 w-48 rounded-2xl bg-[#14151B] border border-border shadow-2xl p-2 z-50 animate-fade-in flex flex-col gap-1"
                >
                  <Link
                    to="/upload?type=video"
                    onClick={() => setCreateMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-white hover:bg-white/10 transition"
                  >
                    <Video className="w-4 h-4 text-accent" />
                    <span>Upload Video</span>
                  </Link>
                  <Link
                    to="/upload?type=short"
                    onClick={() => setCreateMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-white hover:bg-white/10 transition"
                  >
                    <Zap className="w-4 h-4 text-pink-500" />
                    <span>Drop a Short</span>
                  </Link>
                  <button
                    onClick={() => {
                      setCreateMenuOpen(false);
                      setGoLiveOpen(true);
                    }}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-white hover:bg-white/10 transition text-left"
                  >
                    <Radio className="w-4 h-4 text-red-500" />
                    <span>Go Live Studio</span>
                  </button>
                </div>
              )}
            </div>

            {/* Notifications Bell & Dropdown */}
            <div className="relative">
              <button
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                className="p-2 text-muted hover:text-white rounded-full hover:bg-white/5 transition relative cursor-pointer"
                aria-label="Notifications"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-background">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </button>

              {notificationsOpen && (
                <div
                  onMouseLeave={() => setNotificationsOpen(false)}
                  className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-[#14151B] border border-border shadow-2xl p-4 z-50 animate-fade-in space-y-3"
                >
                  <div className="flex items-center justify-between pb-2 border-b border-border/50">
                    <span className="text-sm font-bold text-white">Notifications</span>
                    {unreadCount > 0 && (
                      <button
                        onClick={() => markAllReadMutation.mutate()}
                        className="text-xs text-accent hover:underline flex items-center gap-1 font-semibold"
                      >
                        <CheckCheck className="w-3.5 h-3.5" />
                        <span>Mark all read</span>
                      </button>
                    )}
                  </div>

                  <div className="max-h-80 overflow-y-auto space-y-2.5 pr-1">
                    {notifications.length === 0 ? (
                      <p className="text-xs text-muted text-center py-6">
                        No notifications yet. You're all caught up! ✨
                      </p>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n._id}
                          onClick={() => {
                            if (!n.isRead) markReadMutation.mutate(n._id);
                            if (n.video?._id) navigate(`/watch/${n.video._id}`);
                          }}
                          className={`p-2.5 rounded-xl transition flex gap-3 items-start cursor-pointer ${
                            n.isRead ? "bg-card/40 opacity-75" : "bg-accent/10 border border-accent/30"
                          }`}
                        >
                          <img
                            src={
                              n.sender?.avatar ||
                              "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80"
                            }
                            alt=""
                            className="w-8 h-8 rounded-full object-cover shrink-0 mt-0.5"
                          />
                          <div className="flex-1 text-left">
                            <p className="text-xs text-white leading-snug">{n.message}</p>
                            <span className="text-[10px] text-muted block mt-1">
                              {new Date(n.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          {!n.isRead && (
                            <span className="w-2 h-2 rounded-full bg-accent mt-2 shrink-0" />
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Clerk User Button */}
            <div className="flex items-center ml-1">
              <UserButton afterSignOutUrl="/" />
            </div>
          </Show>

          <Show when="signed-out">
            <div className="flex items-center gap-2">
              <SignInButton mode="modal">
                <button className="px-4 py-1.5 text-sm font-medium text-gray-300 hover:text-white transition cursor-pointer">
                  Sign In
                </button>
              </SignInButton>
              <SignUpButton mode="modal">
                <button className="px-4 py-1.5 text-sm font-semibold bg-accent hover:bg-accent-hover text-white rounded-full transition shadow-md shadow-accent/20 cursor-pointer">
                  Sign Up
                </button>
              </SignUpButton>
            </div>
          </Show>
        </div>
      </header>

      {/* Go Live Studio Modal */}
      <GoLiveModal isOpen={goLiveOpen} onClose={() => setGoLiveOpen(false)} />
    </>
  );
}
