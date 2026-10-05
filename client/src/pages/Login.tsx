import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.js";
import { api } from "../lib/api.js";
import { ShieldCheck, Sparkles, ArrowRight, CheckCircle2, AlertCircle } from "lucide-react";

export const Login: React.FC = () => {
  const { login, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState<"login" | "signup" | "verify">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [srn, setSrn] = useState("");
  const [name, setName] = useState("");
  const [department, setDepartment] = useState("CSE");
  const [semester, setSemester] = useState(4);
  const [campus, setCampus] = useState("RR");
  const [otp, setOtp] = useState("");
  const [demoOtpNotice, setDemoOtpNotice] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleQuickLogin = async (demoEmail: string) => {
    setLoading(true);
    setError(null);
    try {
      await login(demoEmail, "demo1234");
      navigate("/");
    } catch (err: any) {
      setError(err?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await login(email, password);
      if (res.needsVerification) {
        setDemoOtpNotice(res.demoOtp || "Check your email");
        if (res.demoOtp) setOtp(res.demoOtp);
        setMode("verify");
      } else {
        navigate("/");
      }
    } catch (err: any) {
      setError(err?.message || "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await api("/auth/signup", {
        method: "POST",
        body: JSON.stringify({
          name,
          email,
          srn,
          password,
          department,
          semester,
          campus,
        }),
      });
      if (res.demoOtp) {
        setDemoOtpNotice(res.demoOtp);
        setOtp(res.demoOtp);
      }
      setMode("verify");
    } catch (err: any) {
      setError(err?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await api("/auth/verify", {
        method: "POST",
        body: JSON.stringify({ email, otp }),
      });
      await refreshUser();
      navigate("/onboarding");
    } catch (err: any) {
      setError(err?.message || "Invalid OTP code");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-950 text-white flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center px-4">
        {/* Brand Header */}
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-500 to-violet-600 flex items-center justify-center text-3xl mx-auto shadow-xl shadow-indigo-500/20 mb-4 border border-indigo-400/30">
          🎓
        </div>
        <h2 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-indigo-200 bg-clip-text text-transparent">
          CampusConnect
        </h2>
        <p className="mt-2 text-sm text-slate-400 max-w-sm mx-auto">
          The verified campus community network for purposeful peer connection & collaboration.
        </p>

        {/* Quick Demo Switcher Cards (Ideal for CIE Presentation) */}
        <div className="mt-6 p-4 rounded-2xl bg-slate-800/60 border border-slate-700/80 backdrop-blur-md text-left">
          <div className="flex items-center justify-between text-xs font-bold text-amber-300 uppercase tracking-wider mb-2.5">
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              One-Click Demo Personas
            </span>
            <span className="text-[10px] text-slate-400 font-normal">Password: demo1234</span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <button
              onClick={() => handleQuickLogin("chandu@pesu.pes.edu")}
              className="p-2.5 rounded-xl bg-slate-900/80 hover:bg-indigo-900/60 border border-slate-700 hover:border-indigo-500 text-left transition-all group"
            >
              <div className="font-bold text-indigo-300 group-hover:text-white flex items-center justify-between">
                <span>Chandu</span>
                <span className="text-[10px] text-slate-400">Window L</span>
              </div>
              <div className="text-[10px] text-slate-400">AI / Game Dev • Sem 4</div>
            </button>

            <button
              onClick={() => handleQuickLogin("aarav@pesu.pes.edu")}
              className="p-2.5 rounded-xl bg-slate-900/80 hover:bg-teal-900/60 border border-slate-700 hover:border-teal-500 text-left transition-all group"
            >
              <div className="font-bold text-teal-300 group-hover:text-white flex items-center justify-between">
                <span>Aarav</span>
                <span className="text-[10px] text-teal-400">84% Match</span>
              </div>
              <div className="text-[10px] text-slate-400">Unity • Window R</div>
            </button>

            <button
              onClick={() => handleQuickLogin("priya@pesu.pes.edu")}
              className="p-2.5 rounded-xl bg-slate-900/80 hover:bg-pink-900/60 border border-slate-700 hover:border-pink-500 text-left transition-all group"
            >
              <div className="font-bold text-pink-300 group-hover:text-white flex items-center justify-between">
                <span>Priya</span>
                <span className="text-[10px] text-pink-400">Designer</span>
              </div>
              <div className="text-[10px] text-slate-400">UI/UX • Figma • React</div>
            </button>

            <button
              onClick={() => handleQuickLogin("admin@pesu.pes.edu")}
              className="p-2.5 rounded-xl bg-slate-900/80 hover:bg-violet-900/60 border border-slate-700 hover:border-violet-500 text-left transition-all group"
            >
              <div className="font-bold text-violet-300 group-hover:text-white flex items-center justify-between">
                <span>Admin</span>
                <span className="text-[10px] text-violet-400">Staff</span>
              </div>
              <div className="text-[10px] text-slate-400">Campus Moderation</div>
            </button>
          </div>
        </div>
      </div>

      {/* Main Auth Card */}
      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md px-4">
        <div className="bg-white text-slate-900 py-8 px-6 sm:px-10 rounded-3xl shadow-2xl border border-slate-100">
          {/* Mode Switcher */}
          <div className="flex border-b border-slate-200 mb-6 text-sm font-bold">
            <button
              onClick={() => { setMode("login"); setError(null); }}
              className={`pb-3 flex-1 text-center transition-colors ${
                mode === "login"
                  ? "border-b-2 border-indigo-600 text-indigo-600"
                  : "text-slate-400 hover:text-slate-700"
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => { setMode("signup"); setError(null); }}
              className={`pb-3 flex-1 text-center transition-colors ${
                mode === "signup"
                  ? "border-b-2 border-indigo-600 text-indigo-600"
                  : "text-slate-400 hover:text-slate-700"
              }`}
            >
              Student Verification
            </button>
            {mode === "verify" && (
              <button
                className="pb-3 flex-1 text-center border-b-2 border-indigo-600 text-indigo-600"
              >
                OTP
              </button>
            )}
          </div>

          {error && (
            <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* MODE: LOGIN */}
          {mode === "login" && (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  College Email
                </label>
                <input
                  type="email"
                  required
                  placeholder="e.g. chandu@pesu.pes.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full text-sm p-3 rounded-xl border border-slate-200 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Password
                </label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full text-sm p-3 rounded-xl border border-slate-200 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-bold rounded-xl shadow-lg shadow-indigo-200 text-sm transition-all"
              >
                {loading ? "Authenticating..." : "Sign In to CampusConnect"}
              </button>
            </form>
          )}

          {/* MODE: SIGNUP */}
          {mode === "signup" && (
            <form onSubmit={handleSignupSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Chandan N."
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full text-sm p-2.5 rounded-xl border border-slate-200 focus:border-indigo-600 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Student SRN
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="PES1UG23CS123"
                    value={srn}
                    onChange={(e) => setSrn(e.target.value.toUpperCase())}
                    className="w-full text-sm p-2.5 rounded-xl border border-slate-200 focus:border-indigo-600 outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    College Email
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="@pesu.pes.edu"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full text-sm p-2.5 rounded-xl border border-slate-200 focus:border-indigo-600 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Dept
                  </label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-white"
                  >
                    <option value="CSE">CSE</option>
                    <option value="AIML">AIML</option>
                    <option value="ECE">ECE</option>
                    <option value="ME">ME</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Sem
                  </label>
                  <select
                    value={semester}
                    onChange={(e) => setSemester(Number(e.target.value))}
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-white"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                      <option key={s} value={s}>
                        Sem {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Campus
                  </label>
                  <select
                    value={campus}
                    onChange={(e) => setCampus(e.target.value)}
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-white"
                  >
                    <option value="RR">RR</option>
                    <option value="EC">EC</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Choose Password
                </label>
                <input
                  type="password"
                  required
                  placeholder="At least 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full text-sm p-2.5 rounded-xl border border-slate-200 focus:border-indigo-600 outline-none"
                />
              </div>

              <div className="p-3 bg-indigo-50/60 rounded-xl border border-indigo-100 text-[11px] text-indigo-950 flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-indigo-600 flex-shrink-0 mt-0.5" />
                <span>
                  <strong>Privacy Guard:</strong> Your raw SRN is hashed via SHA-256 and never stored or displayed to peers.
                </span>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-bold rounded-xl shadow-lg shadow-indigo-200 text-sm transition-all"
              >
                {loading ? "Verifying..." : "Verify & Send OTP"}
              </button>
            </form>
          )}

          {/* MODE: VERIFY OTP */}
          {mode === "verify" && (
            <form onSubmit={handleVerifySubmit} className="space-y-4">
              <div className="text-center">
                <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
                <h4 className="font-bold text-slate-800 text-sm">Enter 6-Digit OTP</h4>
                <p className="text-xs text-slate-500 mt-1">
                  A verification code was sent to <strong>{email}</strong>.
                </p>
                {demoOtpNotice && (
                  <div className="mt-2 p-2 bg-amber-50 border border-amber-200 rounded-lg text-amber-800 text-xs font-mono font-bold">
                    Demo Mode OTP: {demoOtpNotice}
                  </div>
                )}
              </div>

              <div>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="123456"
                  className="w-full text-center tracking-widest font-mono text-2xl font-bold p-3 rounded-xl border border-slate-200 focus:border-indigo-600 outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-sm transition-all"
              >
                {loading ? "Verifying..." : "Complete Verification"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
