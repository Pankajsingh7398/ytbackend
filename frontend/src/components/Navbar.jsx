import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Search,
  Video,
  Bell,
  Menu,
  User as UserIcon,
  LayoutDashboard,
  LogOut,
  SlidersHorizontal,
} from "lucide-react";
import { useAuthStore } from "../store/authStore";

export default function Navbar({ onToggleSidebar }) {
  const [query, setQuery] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/?search=${encodeURIComponent(query.trim())}`);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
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

      {/* Central Search Bar */}
      <form
        onSubmit={handleSearch}
        className="hidden sm:flex items-center flex-1 max-w-md mx-6"
      >
        <div className="relative w-full">
          <input
            type="text"
            placeholder="Search videos, creators, topics..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-[#14151B] border border-border text-white text-sm rounded-full pl-11 pr-4 py-2 focus:outline-none focus:border-accent transition placeholder:text-muted"
          />
          <Search className="w-4 h-4 text-muted absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>
      </form>

      {/* Right Controls */}
      <div className="flex items-center gap-3">
        {isAuthenticated ? (
          <>
            <Link
              to="/studio"
              className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg border border-accent/40 bg-accent/10 text-accent text-sm font-medium hover:bg-accent/20 transition"
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Studio</span>
            </Link>

            <Link
              to="/upload"
              className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-accent hover:bg-accent-hover text-white text-sm font-semibold shadow-md shadow-accent/25 transition"
            >
              <Video className="w-4 h-4" />
              <span className="hidden sm:inline">Upload</span>
            </Link>

            <button className="p-2 text-muted hover:text-white rounded-full hover:bg-white/5 transition relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-accent ring-2 ring-background"></span>
            </button>

            {/* User Dropdown */}
            <div className="relative">
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="w-9 h-9 rounded-full ring-2 ring-accent/30 overflow-hidden flex items-center justify-center bg-card hover:ring-accent transition"
              >
                {user?.avatar ? (
                  <img
                    src={user.avatar}
                    alt={user.fullName || "User"}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <UserIcon className="w-5 h-5 text-muted" />
                )}
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-xl glass-panel p-2 shadow-2xl z-50 flex flex-col gap-1 border border-border">
                  <div className="px-3 py-2 border-b border-border/50">
                    <p className="text-sm font-semibold truncate text-white">
                      {user?.fullName || "Creator"}
                    </p>
                    <p className="text-xs text-muted truncate">
                      @{user?.username || "channel"}
                    </p>
                  </div>
                  <Link
                    to={`/c/${user?.username}`}
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-gray-200 hover:bg-white/5 transition"
                  >
                    <UserIcon className="w-4 h-4 text-accent" />
                    <span>Your Channel</span>
                  </Link>
                  <Link
                    to="/studio"
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-gray-200 hover:bg-white/5 transition"
                  >
                    <LayoutDashboard className="w-4 h-4 text-accent" />
                    <span>Creator Studio</span>
                  </Link>
                  <Link
                    to="/settings"
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-gray-200 hover:bg-white/5 transition"
                  >
                    <SlidersHorizontal className="w-4 h-4 text-accent" />
                    <span>Settings</span>
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-red-400 hover:bg-red-500/10 transition text-left mt-1 border-t border-border/50"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="flex items-center gap-2">
            <Link
              to="/login"
              className="px-4 py-1.5 text-sm font-medium text-gray-300 hover:text-white transition"
            >
              Sign In
            </Link>
            <Link
              to="/signup"
              className="px-4 py-1.5 text-sm font-semibold bg-accent hover:bg-accent-hover text-white rounded-full transition shadow-md shadow-accent/20"
            >
              Sign Up
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
