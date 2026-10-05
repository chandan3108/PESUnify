import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.js";
import { api } from "../lib/api.js";
import {
  Search,
  Bell,
  MessageSquare,
  Sparkles,
  Users,
  Compass,
  Trophy,
  BookOpen,
  ShieldAlert,
  LogOut,
  Settings,
  User as UserIcon,
  ChevronDown,
  ExternalLink,
  Flame,
} from "lucide-react";

export const Navbar: React.FC = () => {
  const { user, logout, switchUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [searchQuery, setSearchQuery] = useState("");
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showSwitchMenu, setShowSwitchMenu] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);

  useEffect(() => {
    if (showNotifications) {
      api<any[]>("/notifications")
        .then((data) => {
          setNotifications(data);
          api("/notifications/read", { method: "POST" });
        })
        .catch(() => {});
    }
  }, [showNotifications]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const navLinks = [
    { label: "Dashboard", href: "/", icon: Compass },
    { label: "Find Your People", href: "/find", icon: Sparkles, highlight: true },
    { label: "Hackathon Hub", href: "/hackathon", icon: Flame },
    { label: "People", href: "/people", icon: Users },
    { label: "Communities", href: "/communities", icon: Users },
    { label: "Resources", href: "/resources", icon: BookOpen },
    { label: "Leaderboard", href: "/leaderboard", icon: Trophy },
  ];

  if (!user) return null;

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 flex-shrink-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-800 flex items-center justify-center text-white shadow-md shadow-indigo-200">
              <span className="text-xl">🎓</span>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-indigo-700 to-violet-700 bg-clip-text text-transparent">
                  CampusConnect
                </span>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                  PESU ✓
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium">Intent-driven campus network</p>
            </div>
          </Link>

          {/* Global Search Bar */}
          <form onSubmit={handleSearchSubmit} className="hidden md:flex flex-1 max-w-md relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search people, Blender, Unity, OS notes, teams..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-sm bg-slate-100/80 hover:bg-slate-100 focus:bg-white rounded-full border border-transparent focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100 transition-all placeholder:text-slate-400"
            />
          </form>

          {/* Right Action Icons & Persona Switcher */}
          <div className="flex items-center gap-2.5">
            {/* Quick Persona Switcher for Presentation Demo */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowSwitchMenu(!showSwitchMenu)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100 transition-colors"
                title="Switch demo persona instantly"
              >
                <span>Demo:</span>
                <span className="underline decoration-amber-400 font-bold">{user.name.split(" ")[0]}</span>
                <ChevronDown className="w-3 h-3 text-amber-700" />
              </button>

              {showSwitchMenu && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 z-50 text-xs">
                  <div className="px-3 py-1 font-bold text-slate-400 uppercase tracking-wider text-[10px]">
                    Switch Demo Persona
                  </div>
                  <button
                    onClick={() => { switchUser("chandu@pesu.pes.edu"); setShowSwitchMenu(false); }}
                    className={`w-full text-left px-3 py-2 flex items-center justify-between hover:bg-slate-50 ${user.email === "chandu@pesu.pes.edu" ? "bg-indigo-50 font-bold text-indigo-700" : ""}`}
                  >
                    <span>Chandu (Window L - AI / Games)</span>
                    <span className="text-[10px] text-slate-400">CSE S4</span>
                  </button>
                  <button
                    onClick={() => { switchUser("aarav@pesu.pes.edu"); setShowSwitchMenu(false); }}
                    className={`w-full text-left px-3 py-2 flex items-center justify-between hover:bg-slate-50 ${user.email === "aarav@pesu.pes.edu" ? "bg-indigo-50 font-bold text-indigo-700" : ""}`}
                  >
                    <span>Aarav (Window R - 84% Match)</span>
                    <span className="text-[10px] text-slate-400">Unity</span>
                  </button>
                  <button
                    onClick={() => { switchUser("priya@pesu.pes.edu"); setShowSwitchMenu(false); }}
                    className={`w-full text-left px-3 py-2 flex items-center justify-between hover:bg-slate-50 ${user.email === "priya@pesu.pes.edu" ? "bg-indigo-50 font-bold text-indigo-700" : ""}`}
                  >
                    <span>Priya (Teammate - UI/UX)</span>
                    <span className="text-[10px] text-slate-400">ECE S4</span>
                  </button>
                  <button
                    onClick={() => { switchUser("admin@pesu.pes.edu"); setShowSwitchMenu(false); }}
                    className={`w-full text-left px-3 py-2 flex items-center justify-between hover:bg-slate-50 ${user.email === "admin@pesu.pes.edu" ? "bg-indigo-50 font-bold text-indigo-700" : ""}`}
                  >
                    <span className="text-violet-700 font-semibold">Campus Admin (Moderation)</span>
                    <span className="text-[10px] text-violet-500">Staff</span>
                  </button>
                </div>
              )}
            </div>

            {/* Chat Icon */}
            <Link
              to="/chat"
              className="p-2 text-slate-600 hover:text-indigo-600 hover:bg-slate-100 rounded-full transition-colors relative"
              title="Chat"
            >
              <MessageSquare className="w-5 h-5" />
            </Link>

            {/* Notifications Popover */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2 text-slate-600 hover:text-indigo-600 hover:bg-slate-100 rounded-full transition-colors relative"
                title="Notifications"
              >
                <Bell className="w-5 h-5" />
                {user.unread > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse">
                    {user.unread}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50">
                  <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between">
                    <span className="font-bold text-sm text-slate-800">Notifications</span>
                    <span className="text-xs text-indigo-600 hover:underline cursor-pointer">Mark all read</span>
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                    {notifications.length === 0 ? (
                      <div className="py-6 text-center text-xs text-slate-400">No new notifications</div>
                    ) : (
                      notifications.map((n) => (
                        <Link
                          key={n.id}
                          to={n.link || "/connections"}
                          onClick={() => setShowNotifications(false)}
                          className="block px-4 py-3 hover:bg-slate-50 transition-colors"
                        >
                          <p className="text-xs font-medium text-slate-800">{n.text}</p>
                          <span className="text-[10px] text-slate-400 mt-1 block">
                            {new Date(n.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                          </span>
                        </Link>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* User Avatar Menu */}
            <div className="relative">
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center gap-2 p-1 pl-2 pr-2.5 rounded-full hover:bg-slate-100 transition-colors border border-slate-200"
              >
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold"
                  style={{ backgroundColor: user.avatarColor || "#6366f1" }}
                >
                  {user.name[0]}
                </div>
                <span className="text-xs font-semibold text-slate-700 hidden sm:inline">
                  {user.name.split(" ")[0]}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {showUserMenu && (
                <div className="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 z-50 text-sm">
                  <div className="px-4 py-2 border-b border-slate-100">
                    <div className="font-bold text-slate-800">{user.name}</div>
                    <div className="text-[11px] text-slate-500 truncate">{user.email}</div>
                    <div className="text-[10px] font-semibold text-indigo-600 mt-0.5">
                      {user.department} • Semester {user.semester} • {user.campus} Campus
                    </div>
                  </div>

                  <Link
                    to={`/u/${user.id}`}
                    onClick={() => setShowUserMenu(false)}
                    className="flex items-center gap-2.5 px-4 py-2 hover:bg-slate-50 text-slate-700 text-xs"
                  >
                    <UserIcon className="w-4 h-4 text-slate-400" />
                    My Public Profile
                  </Link>

                  <Link
                    to="/connections"
                    onClick={() => setShowUserMenu(false)}
                    className="flex items-center gap-2.5 px-4 py-2 hover:bg-slate-50 text-slate-700 text-xs"
                  >
                    <Users className="w-4 h-4 text-slate-400" />
                    Connections & Requests
                  </Link>

                  <Link
                    to="/settings"
                    onClick={() => setShowUserMenu(false)}
                    className="flex items-center gap-2.5 px-4 py-2 hover:bg-slate-50 text-slate-700 text-xs"
                  >
                    <Settings className="w-4 h-4 text-slate-400" />
                    Privacy & Account
                  </Link>

                  {(user.role === "ADMIN" || user.role === "MODERATOR") && (
                    <Link
                      to="/admin"
                      onClick={() => setShowUserMenu(false)}
                      className="flex items-center gap-2.5 px-4 py-2 bg-violet-50 text-violet-800 text-xs font-semibold hover:bg-violet-100"
                    >
                      <ShieldAlert className="w-4 h-4 text-violet-600" />
                      Moderation Dashboard
                    </Link>
                  )}

                  <div className="border-t border-slate-100 my-1" />

                  <button
                    onClick={() => {
                      logout();
                      navigate("/login");
                    }}
                    className="flex items-center gap-2.5 px-4 py-2 text-rose-600 hover:bg-rose-50 w-full text-left text-xs"
                  >
                    <LogOut className="w-4 h-4 text-rose-500" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Secondary Navigation Row */}
        <nav className="flex items-center gap-1 overflow-x-auto py-2 border-t border-slate-100 text-xs no-scrollbar">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const active = location.pathname === link.href;
            return (
              <Link
                key={link.href}
                to={link.href}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-all whitespace-nowrap ${
                  active
                    ? "bg-indigo-600 text-white shadow-sm shadow-indigo-200"
                    : link.highlight
                    ? "bg-gradient-to-r from-amber-100 via-rose-100 to-indigo-100 text-indigo-950 font-bold hover:shadow-sm"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${active ? "text-white" : link.highlight ? "text-amber-600" : "text-slate-400"}`} />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
