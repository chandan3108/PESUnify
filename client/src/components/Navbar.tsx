import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.js";
import { useTheme, GradientTheme } from "../context/ThemeContext.js";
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
  Award,
  Calendar,
  Layers,
  FileText,
  Edit3,
  Palette,
  Sun,
  Moon,
  Check,
} from "lucide-react";

export const Navbar: React.FC = () => {
  const { user, logout, switchUser } = useAuth();
  const { mode, setMode, gradient, setGradient } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const [searchQuery, setSearchQuery] = useState("");
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showSwitchMenu, setShowSwitchMenu] = useState(false);
  const [showAppearanceMenu, setShowAppearanceMenu] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);

  const appearanceRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const switchRef = useRef<HTMLDivElement>(null);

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

  // Click outside listener to dismiss popovers
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (appearanceRef.current && !appearanceRef.current.contains(target)) {
        setShowAppearanceMenu(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(target)) {
        setShowUserMenu(false);
      }
      if (notifRef.current && !notifRef.current.contains(target)) {
        setShowNotifications(false);
      }
      if (switchRef.current && !switchRef.current.contains(target)) {
        setShowSwitchMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const gradientThemes: {
    id: GradientTheme;
    name: string;
    description: string;
    swatchClass: string;
    colorDot: string;
  }[] = [
    {
      id: "green",
      name: "Emerald & Mint",
      description: "Radiant emerald and mint mesh",
      swatchClass: "bg-gradient-to-br from-emerald-400 via-teal-400 to-green-500",
      colorDot: "bg-emerald-500",
    },
    {
      id: "sunset",
      name: "Sunset Coral",
      description: "Warm red / orange amber mesh",
      swatchClass: "bg-gradient-to-br from-amber-400 via-orange-500 to-rose-500",
      colorDot: "bg-orange-500",
    },
    {
      id: "blue",
      name: "Ocean Cobalt",
      description: "Deep oceanic cobalt & cyan mesh",
      swatchClass: "bg-gradient-to-br from-sky-400 via-blue-500 to-indigo-600",
      colorDot: "bg-blue-500",
    },
    {
      id: "pink",
      name: "Rose Velvet",
      description: "Velvet rose & fuchsia mesh",
      swatchClass: "bg-gradient-to-br from-pink-400 via-rose-500 to-fuchsia-600",
      colorDot: "bg-pink-500",
    },
  ];

  const currentTheme = gradientThemes.find((t) => t.id === gradient) || gradientThemes[2];

  const navLinks = [
    { label: "Dashboard", href: "/", icon: Compass },
    { label: "Find Your People", href: "/find", icon: Sparkles, highlight: true },
    { label: "Clubs", href: "/clubs", icon: Award },
    { label: "Events", href: "/events", icon: Calendar },
    { label: "Hackathon Hub", href: "/hackathon", icon: Flame },
    { label: "People", href: "/people", icon: Users },
    { label: "Communities", href: "/communities", icon: Layers },
    { label: "Resources", href: "/resources", icon: BookOpen },
    { label: "Leaderboard", href: "/leaderboard", icon: Trophy },
  ];

  if (!user) return null;

  return (
    <header className="sticky top-0 z-50 bg-white/85 dark:bg-slate-900/85 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 flex-shrink-0 group">
            <img
              src="/pesunify-icon.png"
              alt="PESUnify"
              className="w-10 h-10 object-contain drop-shadow-sm group-hover:scale-105 transition-transform"
            />
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-lg tracking-tight">
                  <span className="text-[#0066ff] dark:text-[#388bfd]">PESU</span>
                  <span className="text-[#ff6b00]">nify</span>
                </span>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                  PESU Verified
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Intent-driven campus network</p>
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
              className="w-full pl-10 pr-4 py-2 text-sm bg-slate-100/80 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800 focus:bg-white dark:focus:bg-slate-900 rounded-full border border-transparent focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-900/40 transition-all placeholder:text-slate-400 dark:placeholder:text-slate-500 text-slate-900 dark:text-slate-100"
            />
          </form>

          {/* Right Action Icons, Appearance & Persona Switcher */}
          <div className="flex items-center gap-2">
            {/* Quick Persona Switcher for Presentation Demo */}
            <div className="relative" ref={switchRef}>
              <button
                type="button"
                onClick={() => {
                  setShowSwitchMenu(!showSwitchMenu);
                  setShowAppearanceMenu(false);
                  setShowNotifications(false);
                  setShowUserMenu(false);
                }}
                className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 border border-amber-200 dark:border-amber-800/80 hover:bg-amber-100 dark:hover:bg-amber-900/50 transition-colors"
                title="Switch demo persona instantly"
              >
                <span>Demo:</span>
                <span className="underline decoration-amber-400 font-bold">{user.name.split(" ")[0]}</span>
                <ChevronDown className="w-3 h-3 text-amber-700 dark:text-amber-400" />
              </button>

              {showSwitchMenu && (
                <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-200 dark:border-slate-800 py-1.5 z-50 text-xs">
                  <div className="px-3 py-1 font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider text-[10px]">
                    Switch Demo Persona
                  </div>
                  <button
                    onClick={() => { switchUser("chandu@pesu.pes.edu"); setShowSwitchMenu(false); }}
                    className={`w-full text-left px-3 py-2 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors ${user.email === "chandu@pesu.pes.edu" ? "bg-indigo-50 dark:bg-indigo-950/50 font-bold text-indigo-700 dark:text-indigo-300" : "text-slate-700 dark:text-slate-200"}`}
                  >
                    <span>Chandu (Window L - AI / Games)</span>
                    <span className="text-[10px] text-slate-400">CSE S4</span>
                  </button>
                  <button
                    onClick={() => { switchUser("aarav@pesu.pes.edu"); setShowSwitchMenu(false); }}
                    className={`w-full text-left px-3 py-2 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors ${user.email === "aarav@pesu.pes.edu" ? "bg-indigo-50 dark:bg-indigo-950/50 font-bold text-indigo-700 dark:text-indigo-300" : "text-slate-700 dark:text-slate-200"}`}
                  >
                    <span>Aarav (Window R - 84% Match)</span>
                    <span className="text-[10px] text-slate-400">Unity</span>
                  </button>
                  <button
                    onClick={() => { switchUser("priya@pesu.pes.edu"); setShowSwitchMenu(false); }}
                    className={`w-full text-left px-3 py-2 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors ${user.email === "priya@pesu.pes.edu" ? "bg-indigo-50 dark:bg-indigo-950/50 font-bold text-indigo-700 dark:text-indigo-300" : "text-slate-700 dark:text-slate-200"}`}
                  >
                    <span>Priya (Teammate - UI/UX)</span>
                    <span className="text-[10px] text-slate-400">ECE S4</span>
                  </button>
                  <button
                    onClick={() => { switchUser("admin@pesu.pes.edu"); setShowSwitchMenu(false); }}
                    className={`w-full text-left px-3 py-2 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors ${user.email === "admin@pesu.pes.edu" ? "bg-indigo-50 dark:bg-indigo-950/50 font-bold text-indigo-700 dark:text-indigo-300" : "text-slate-700 dark:text-slate-200"}`}
                  >
                    <span className="text-violet-700 dark:text-violet-400 font-semibold">Campus Admin (Moderation)</span>
                    <span className="text-[10px] text-violet-500 dark:text-violet-400">Staff</span>
                  </button>
                </div>
              )}
            </div>

            {/* Chat Icon */}
            <Link
              to="/chat"
              className="p-2 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors relative"
              title="Chat"
            >
              <MessageSquare className="w-5 h-5" />
            </Link>

            {/* Notifications Popover */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => {
                  setShowNotifications(!showNotifications);
                  setShowAppearanceMenu(false);
                  setShowUserMenu(false);
                  setShowSwitchMenu(false);
                }}
                className="p-2 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors relative"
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
                <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-200 dark:border-slate-800 py-2 z-50">
                  <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <span className="font-bold text-sm text-slate-800 dark:text-slate-100">Notifications</span>
                    <span className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer">Mark all read</span>
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                    {notifications.length === 0 ? (
                      <div className="py-6 text-center text-xs text-slate-400 dark:text-slate-500">No new notifications</div>
                    ) : (
                      notifications.map((n) => (
                        <Link
                          key={n.id}
                          to={n.link || "/connections"}
                          onClick={() => setShowNotifications(false)}
                          className="block px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                        >
                          <p className="text-xs font-medium text-slate-800 dark:text-slate-200">{n.text}</p>
                          <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 block">
                            {new Date(n.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                          </span>
                        </Link>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Appearance Section (beside profile top right) */}
            <div className="relative" ref={appearanceRef}>
              <button
                type="button"
                onClick={() => {
                  setShowAppearanceMenu(!showAppearanceMenu);
                  setShowUserMenu(false);
                  setShowNotifications(false);
                  setShowSwitchMenu(false);
                }}
                className={`p-2 rounded-full transition-all relative flex items-center justify-center border ${
                  showAppearanceMenu
                    ? "bg-indigo-50 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800"
                    : "text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800 border-transparent"
                }`}
                title="Appearance & Themes"
                aria-label="Appearance & Themes"
              >
                <Palette className="w-5 h-5" />
                <span
                  className={`absolute bottom-1 right-1 w-2.5 h-2.5 rounded-full ring-2 ring-white dark:ring-slate-900 ${currentTheme.colorDot}`}
                />
              </button>

              {showAppearanceMenu && (
                <div className="absolute right-0 mt-2 w-72 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 p-4 z-50 text-xs">
                  {/* Header */}
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
                        <Palette className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-extrabold text-slate-900 dark:text-white text-xs">Appearance</div>
                        <div className="text-[10px] text-slate-400 dark:text-slate-500">Theme mode & gradient mesh</div>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 uppercase tracking-wider">
                      {mode}
                    </span>
                  </div>

                  {/* Mode Toggle (Light / Dark segmented control) */}
                  <div className="mt-3.5 space-y-1.5">
                    <label className="text-[11px] font-bold text-slate-600 dark:text-slate-300 block">
                      Display Mode
                    </label>
                    <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl">
                      <button
                        type="button"
                        onClick={() => setMode("light")}
                        className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg font-semibold text-xs transition-all ${
                          mode === "light"
                            ? "bg-white text-slate-900 shadow-sm"
                            : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
                        }`}
                      >
                        <Sun className="w-4 h-4 text-amber-500" />
                        <span>Light</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setMode("dark")}
                        className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg font-semibold text-xs transition-all ${
                          mode === "dark"
                            ? "bg-slate-900 dark:bg-slate-950 text-white shadow-sm ring-1 ring-slate-700"
                            : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
                        }`}
                      >
                        <Moon className="w-4 h-4 text-indigo-400" />
                        <span>Dark</span>
                      </button>
                    </div>
                  </div>

                  {/* Gradient Themes Selection */}
                  <div className="mt-4 space-y-2">
                    <label className="text-[11px] font-bold text-slate-600 dark:text-slate-300 block">
                      Gradient Palette
                    </label>
                    <div className="grid grid-cols-1 gap-2">
                      {gradientThemes.map((g) => {
                        const isSelected = gradient === g.id;
                        return (
                          <button
                            key={g.id}
                            type="button"
                            onClick={() => setGradient(g.id)}
                            className={`flex items-center justify-between p-2.5 rounded-xl border text-left transition-all ${
                              isSelected
                                ? "border-indigo-600 dark:border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/50 ring-1 ring-indigo-500 dark:ring-indigo-400"
                                : "border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50"
                            }`}
                          >
                            <div className="flex items-center gap-2.5">
                              <div
                                className={`w-7 h-7 rounded-lg shadow-sm flex items-center justify-center flex-shrink-0 ${g.swatchClass}`}
                              >
                                {isSelected && <Check className="w-3.5 h-3.5 text-white stroke-[3]" />}
                              </div>
                              <div>
                                <div className="font-bold text-slate-900 dark:text-white text-xs">
                                  {g.name}
                                </div>
                                <div className="text-[10px] text-slate-500 dark:text-slate-400">
                                  {g.description}
                                </div>
                              </div>
                            </div>
                            <span
                              className={`w-2 h-2 rounded-full ${isSelected ? "bg-indigo-600 dark:bg-indigo-400" : "bg-transparent"}`}
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* User Avatar Menu (profile button) */}
            <div className="relative" ref={userMenuRef}>
              <button
                onClick={() => {
                  setShowUserMenu(!showUserMenu);
                  setShowAppearanceMenu(false);
                  setShowNotifications(false);
                  setShowSwitchMenu(false);
                }}
                className="flex items-center gap-2 p-1 pl-2 pr-2.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors border border-slate-200 dark:border-slate-700"
              >
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold"
                  style={{ backgroundColor: user.avatarColor || "#6366f1" }}
                >
                  {user.name[0]}
                </div>
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 hidden sm:inline">
                  {user.name.split(" ")[0]}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {showUserMenu && (
                <div className="absolute right-0 mt-2 w-52 bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-200 dark:border-slate-800 py-1.5 z-50 text-sm">
                  <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-800">
                    <div className="font-bold text-slate-800 dark:text-slate-100">{user.name}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{user.email}</div>
                    <div className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-400 mt-0.5">
                      {user.department} • Semester {user.semester} • {user.campus} Campus
                    </div>
                  </div>

                  <Link
                    to={`/u/${user.id}`}
                    onClick={() => setShowUserMenu(false)}
                    className="flex items-center gap-2.5 px-4 py-2 hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-200 text-xs transition-colors"
                  >
                    <UserIcon className="w-4 h-4 text-slate-400" />
                    My Public Profile
                  </Link>

                  <Link
                    to="/profile/edit"
                    onClick={() => setShowUserMenu(false)}
                    className="flex items-center gap-2.5 px-4 py-2 hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-200 text-xs transition-colors"
                  >
                    <Edit3 className="w-4 h-4 text-slate-400" />
                    Edit Profile & Skills
                  </Link>

                  <Link
                    to="/applications"
                    onClick={() => setShowUserMenu(false)}
                    className="flex items-center gap-2.5 px-4 py-2 hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-200 text-xs transition-colors"
                  >
                    <FileText className="w-4 h-4 text-slate-400" />
                    My Club Applications
                  </Link>

                  <Link
                    to="/connections"
                    onClick={() => setShowUserMenu(false)}
                    className="flex items-center gap-2.5 px-4 py-2 hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-200 text-xs transition-colors"
                  >
                    <Users className="w-4 h-4 text-slate-400" />
                    Connections & Requests
                  </Link>

                  <Link
                    to="/settings"
                    onClick={() => setShowUserMenu(false)}
                    className="flex items-center gap-2.5 px-4 py-2 hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-200 text-xs transition-colors"
                  >
                    <Settings className="w-4 h-4 text-slate-400" />
                    Privacy & Account
                  </Link>

                  {(user.role === "ADMIN" || user.role === "MODERATOR") && (
                    <Link
                      to="/admin"
                      onClick={() => setShowUserMenu(false)}
                      className="flex items-center gap-2.5 px-4 py-2 bg-violet-50 dark:bg-violet-950/50 text-violet-800 dark:text-violet-300 text-xs font-semibold hover:bg-violet-100 dark:hover:bg-violet-900/60 transition-colors"
                    >
                      <ShieldAlert className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                      Moderation Dashboard
                    </Link>
                  )}

                  <div className="border-t border-slate-100 dark:border-slate-800 my-1" />

                  <button
                    onClick={() => {
                      logout();
                      navigate("/login");
                    }}
                    className="flex items-center gap-2.5 px-4 py-2 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 w-full text-left text-xs transition-colors"
                  >
                    <LogOut className="w-4 h-4 text-rose-500 dark:text-rose-400" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Secondary Navigation Row */}
        <nav className="flex items-center gap-1 overflow-x-auto py-2 border-t border-slate-100 dark:border-slate-800 text-xs no-scrollbar">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const active = location.pathname === link.href;
            return (
              <Link
                key={link.href}
                to={link.href}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-all whitespace-nowrap ${
                  active
                    ? "bg-indigo-600 text-white shadow-sm shadow-indigo-200 dark:shadow-none"
                    : link.highlight
                    ? "bg-gradient-to-r from-amber-100 via-rose-100 to-indigo-100 dark:from-amber-950/70 dark:via-rose-950/70 dark:to-indigo-950/70 text-indigo-950 dark:text-amber-200 font-bold hover:shadow-sm"
                    : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${active ? "text-white" : link.highlight ? "text-amber-600 dark:text-amber-400" : "text-slate-400"}`} />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
