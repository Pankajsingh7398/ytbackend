import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Search,
  Video,
  Bell,
  Menu,
  LayoutDashboard,
} from "lucide-react";
import {
  Show,
  SignInButton,
  SignUpButton,
  UserButton,
} from "@clerk/react";

export default function Navbar({ onToggleSidebar }) {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/?search=${encodeURIComponent(query.trim())}`);
    }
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
        <Show when="signed-in">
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

          {/* Clerk User Button */}
          <div className="flex items-center ml-2">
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
  );
}
