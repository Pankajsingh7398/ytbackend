import React from "react";
import { NavLink } from "react-router-dom";
import {
  Home,
  Zap,
  Compass,
  Flame,
  Tv,
  History,
  ThumbsUp,
  Film,
  Clock,
  LayoutDashboard,
  Settings,
  DollarSign,
  HelpCircle,
} from "lucide-react";

export default function Sidebar({ isCollapsed }) {
  const mainNav = [
    { to: "/", icon: Home, label: "Home" },
    { to: "/shorts", icon: Zap, label: "Shorts", badge: "HOT" },
    { to: "/explore", icon: Compass, label: "Explore" },
    { to: "/trending", icon: Flame, label: "Trending" },
    { to: "/subscriptions", icon: Tv, label: "Subscriptions" },
  ];

  const libraryNav = [
    { to: "/history", icon: History, label: "History" },
    { to: "/liked", icon: ThumbsUp, label: "Liked Videos" },
    { to: "/playlists", icon: Film, label: "Playlists" },
    { to: "/watch-later", icon: Clock, label: "Watch Later" },
  ];

  const studioNav = [
    { to: "/studio", icon: LayoutDashboard, label: "Creator Studio" },
    { to: "/monetization", icon: DollarSign, label: "Monetization" },
    { to: "/settings", icon: Settings, label: "Settings" },
  ];

  return (
    <aside
      className={`fixed top-16 left-0 bottom-0 z-30 bg-[#0C0D12] border-r border-border/70 flex flex-col transition-all duration-300 ${
        isCollapsed ? "w-16" : "w-60"
      }`}
    >
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {/* Main Section */}
        <div className="space-y-1">
          {mainNav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-4 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                  isActive
                    ? "bg-accent text-white shadow-lg shadow-accent/20"
                    : "text-muted hover:text-white hover:bg-white/5"
                } ${isCollapsed ? "justify-center px-0" : ""}`
              }
              title={item.label}
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              {!isCollapsed && (
                <div className="flex items-center justify-between flex-1">
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded-full bg-gradient-to-r from-red-500 to-pink-500 text-white tracking-wider animate-pulse">
                      {item.badge}
                    </span>
                  )}
                </div>
              )}
            </NavLink>
          ))}
        </div>

        {/* Library Section */}
        <div className="space-y-1 border-t border-border/40 pt-4">
          {!isCollapsed && (
            <p className="px-3 text-xs font-semibold text-muted uppercase tracking-wider mb-2">
              Library
            </p>
          )}
          {libraryNav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-4 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                  isActive
                    ? "bg-accent text-white shadow-lg shadow-accent/20"
                    : "text-muted hover:text-white hover:bg-white/5"
                } ${isCollapsed ? "justify-center px-0" : ""}`
              }
              title={item.label}
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              {!isCollapsed && (
                <div className="flex items-center justify-between flex-1">
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded-full bg-gradient-to-r from-red-500 to-pink-500 text-white tracking-wider animate-pulse">
                      {item.badge}
                    </span>
                  )}
                </div>
              )}
            </NavLink>
          ))}
        </div>

        {/* Creator Studio Section */}
        <div className="space-y-1 border-t border-border/40 pt-4">
          {!isCollapsed && (
            <p className="px-3 text-xs font-semibold text-accent uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <span>Creator</span>
            </p>
          )}
          {studioNav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-4 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                  isActive
                    ? "bg-accent/20 text-accent border border-accent/30"
                    : "text-muted hover:text-white hover:bg-white/5"
                } ${isCollapsed ? "justify-center px-0" : ""}`
              }
              title={item.label}
            >
              <item.icon className="w-5 h-5 flex-shrink-0 text-accent" />
              {!isCollapsed && <span>{item.label}</span>}
            </NavLink>
          ))}
        </div>
      </div>

      {/* Footer Info */}
      {!isCollapsed && (
        <div className="p-4 border-t border-border/40 text-xs text-muted/60 space-y-1">
          <p>© 2026 STREAMLY Inc.</p>
          <p>Full-Stack Video Ecosystem</p>
        </div>
      )}
    </aside>
  );
}
