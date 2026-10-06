import React from "react";
import { Navbar } from "./Navbar.js";
import { useAuth } from "../context/AuthContext.js";
import { AlertTriangle, ShieldCheck } from "lucide-react";

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-slate-900 dark:text-slate-100">
      <Navbar />

      {/* Account Warning / Restriction Banner */}
      {user?.status === "MSG_RESTRICTED" && (
        <div className="bg-amber-500 text-amber-950 px-4 py-2.5 text-xs font-semibold flex items-center justify-center gap-2 border-b border-amber-600 shadow-inner">
          <AlertTriangle className="w-4 h-4 flex-shrink-0" />
          <span>
            Messaging restriction active on your account until{" "}
            {user.statusUntil ? new Date(user.statusUntil).toLocaleDateString() : "further review"} due to community reports.
          </span>
        </div>
      )}

      {user?.latestWarning && user.status === "ACTIVE" && (
        <div className="bg-indigo-900 text-indigo-100 px-4 py-2 text-xs flex items-center justify-between border-b border-indigo-950">
          <div className="flex items-center gap-2">
            <span className="bg-amber-400 text-slate-950 text-[10px] font-black px-1.5 py-0.5 rounded">
              NOTICE
            </span>
            <span>Guideline reminder: {user.latestWarning.reason}</span>
          </div>
          <span className="text-[10px] text-indigo-300">
            Strike count: {user.strikeCount} / 4
          </span>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 py-6 text-xs text-slate-500 dark:text-slate-400 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <img src="/pesunify-icon.png" alt="PESUnify" className="w-5 h-5 object-contain" />
            <span className="font-bold text-slate-700 dark:text-slate-200">PESUnify</span>
            <span>•</span>
            <span className="text-emerald-700 dark:text-emerald-400 font-semibold flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> PES University Verified
            </span>
          </div>
          <div className="text-[11px] text-slate-400 dark:text-slate-500">
            Intent-Based Campus Networking Platform • CIE Project Demo
          </div>
        </div>
      </footer>
    </div>
  );
};
