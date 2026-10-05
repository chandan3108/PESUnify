import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../lib/api.js";
import {
  Users,
  Check,
  X,
  MessageSquare,
  Shield,
  Ban,
  Clock,
  ExternalLink,
} from "lucide-react";

export const Connections: React.FC = () => {
  const navigate = useNavigate();
  const [data, setData] = useState<{
    incoming: any[];
    outgoing: any[];
    connected: any[];
    limit: { perDay: number; usedToday: number };
  } | null>(null);
  const [loading, setLoading] = useState(true);

  const loadConnections = () => {
    setLoading(true);
    api("/connections")
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadConnections();
  }, []);

  const handleAccept = async (connId: string) => {
    try {
      const res = await api(`/connections/${connId}/accept`, { method: "POST" });
      if (res.roomId) navigate(`/chat/${res.roomId}`);
      else loadConnections();
    } catch (err: any) {
      alert(err?.message || "Failed to accept");
    }
  };

  const handleIgnore = async (connId: string) => {
    try {
      await api(`/connections/${connId}/ignore`, { method: "POST" });
      loadConnections();
    } catch (err: any) {
      alert(err?.message || "Failed to ignore");
    }
  };

  const handleChat = async (userId: string) => {
    try {
      const res = await api(`/chat/dm/${userId}`, { method: "POST" });
      navigate(`/chat/${res.roomId}`);
    } catch (err: any) {
      alert(err?.message || "Failed to open chat");
    }
  };

  if (loading || !data) {
    return <div className="py-20 text-center text-xs text-slate-400">Loading connections...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-300">
      {/* Header & Anti-spam Rate Limiter Status */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Connections & Network
          </h1>
          <p className="text-xs text-slate-500">
            Controlled, intent-driven student connections with zero spam DMs.
          </p>
        </div>

        {/* Daily Request Limiter Pill (Concept §36) */}
        <div className="px-3.5 py-2 rounded-2xl bg-white border border-slate-200 text-xs shadow-sm flex items-center gap-2">
          <Shield className="w-4 h-4 text-indigo-600" />
          <div>
            <div className="font-bold text-slate-800">
              Daily Limit: {data.limit.usedToday} / {data.limit.perDay} requests
            </div>
            <div className="text-[10px] text-slate-400">Resets every 24 hours</div>
          </div>
        </div>
      </div>

      {/* SECTION 1: INCOMING REQUESTS */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-amber-100 text-amber-800">
              <Clock className="w-4 h-4" />
            </div>
            <h2 className="text-base font-bold text-slate-900">
              Incoming Connection Requests ({data.incoming.length})
            </h2>
          </div>
        </div>

        {data.incoming.length === 0 ? (
          <p className="text-xs text-slate-400 py-4 text-center">No pending requests right now.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {data.incoming.map((req) => (
              <div key={req.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center text-white text-base font-bold flex-shrink-0"
                    style={{ backgroundColor: req.user.avatarColor || "#6366f1" }}
                  >
                    {req.user.name[0]}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <Link to={`/u/${req.user.id}`} className="font-bold text-sm text-slate-900 hover:text-indigo-600">
                        {req.user.name}
                      </Link>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                        {req.reason.replace("_", " ")}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {req.user.department} Sem {req.user.semester} • {req.user.campus} Campus
                    </div>
                    {req.message && (
                      <p className="text-xs text-slate-700 bg-slate-50 p-2.5 rounded-xl border border-slate-100 mt-2 italic">
                        "{req.message}"
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0 self-end sm:self-center">
                  <button
                    onClick={() => handleAccept(req.id)}
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-200 flex items-center gap-1.5 transition-all"
                  >
                    <Check className="w-3.5 h-3.5" />
                    Accept
                  </button>
                  <button
                    onClick={() => handleIgnore(req.id)}
                    className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-semibold transition-colors"
                    title="Silently ignore (sender never knows)"
                  >
                    Ignore
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* SECTION 2: CONNECTED STUDENTS */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-emerald-100 text-emerald-800">
              <Users className="w-4 h-4" />
            </div>
            <h2 className="text-base font-bold text-slate-900">
              Your Campus Connections ({data.connected.length})
            </h2>
          </div>
        </div>

        {data.connected.length === 0 ? (
          <p className="text-xs text-slate-400 py-4 text-center">
            You haven't connected with any students yet. Try visiting the Discover or Hackathon Hub!
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {data.connected.map((c) => (
              <div
                key={c.id}
                className="p-3.5 rounded-2xl border border-slate-200/80 hover:border-slate-300 flex items-center justify-between gap-3 bg-slate-50/50"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
                    style={{ backgroundColor: c.user.avatarColor || "#6366f1" }}
                  >
                    {c.user.name[0]}
                  </div>
                  <div>
                    <Link to={`/u/${c.user.id}`} className="font-bold text-xs text-slate-900 hover:text-indigo-600 block">
                      {c.user.name}
                    </Link>
                    <div className="text-[10px] text-slate-500">
                      {c.user.department} Sem {c.user.semester} • {c.user.campus}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => handleChat(c.user.id)}
                  className="px-3 py-1.5 rounded-xl bg-white hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 text-indigo-700 text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  Chat
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* SECTION 3: OUTGOING PENDING REQUESTS */}
      {data.outgoing.length > 0 && (
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-3">
          <h2 className="text-sm font-bold text-slate-900">
            Pending Sent Requests ({data.outgoing.length})
          </h2>
          <div className="divide-y divide-slate-100 text-xs">
            {data.outgoing.map((out) => (
              <div key={out.id} className="py-2.5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div
                    className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-xs font-bold"
                    style={{ backgroundColor: out.user.avatarColor || "#6366f1" }}
                  >
                    {out.user.name[0]}
                  </div>
                  <span className="font-semibold text-slate-800">{out.user.name}</span>
                  <span className="text-[10px] text-slate-400">({out.reason})</span>
                </div>
                <span className="text-[11px] text-amber-600 font-semibold">Awaiting acceptance</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
