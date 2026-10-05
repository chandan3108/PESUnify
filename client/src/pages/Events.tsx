import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api.js";
import { Calendar, MapPin, Users, Check, Flame, ArrowRight } from "lucide-react";

export const Events: React.FC = () => {
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadEvents = () => {
    setLoading(true);
    api("/events")
      .then(setEvents)
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const handleRsvp = async (id: string, currentStatus: string | null, targetStatus: "GOING" | "INTERESTED") => {
    const nextStatus = currentStatus === targetStatus ? null : targetStatus;
    try {
      await api(`/events/${id}/rsvp`, {
        method: "POST",
        body: JSON.stringify({ status: nextStatus }),
      });
      loadEvents();
    } catch (err: any) {
      alert(err?.message || "Failed to RSVP");
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          Campus Events & Hackathons
        </h1>
        <p className="text-xs text-slate-500">
          Discover club workshops, gaming tournaments, screenings, and official college hackathons.
        </p>
      </div>

      {loading ? (
        <div className="py-20 text-center text-xs text-slate-400">Loading campus calendar...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {events.map((e) => (
            <div
              key={e.id}
              className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200">
                    {e.isHackathon ? "🔥 Hackathon" : "Campus Event"}
                  </span>
                  <span className="text-xs text-slate-400 font-semibold">
                    {e.going + e.interested} interested
                  </span>
                </div>

                <Link to={`/events/${e.id}`} className="font-extrabold text-base text-slate-900 hover:text-indigo-600 block mb-1">
                  {e.title}
                </Link>

                <p className="text-xs text-slate-600 line-clamp-2 mb-4 leading-relaxed">
                  {e.description}
                </p>

                <div className="space-y-1.5 text-xs text-slate-500 mb-4 bg-slate-50 p-3 rounded-2xl border border-slate-100">
                  <div className="flex items-center gap-2 font-medium">
                    <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                    <span>
                      {new Date(e.startsAt).toLocaleDateString([], {
                        weekday: "short",
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 font-medium">
                    <MapPin className="w-3.5 h-3.5 text-rose-500" />
                    <span>{e.location}</span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                <div className="flex gap-1.5">
                  <button
                    onClick={() => handleRsvp(e.id, e.myStatus, "GOING")}
                    className={`px-3 py-1.5 rounded-xl font-bold transition-all ${
                      e.myStatus === "GOING"
                        ? "bg-emerald-600 text-white shadow-sm"
                        : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                    }`}
                  >
                    {e.myStatus === "GOING" ? "Going ✓" : "Going"}
                  </button>
                  <button
                    onClick={() => handleRsvp(e.id, e.myStatus, "INTERESTED")}
                    className={`px-3 py-1.5 rounded-xl font-semibold transition-all ${
                      e.myStatus === "INTERESTED"
                        ? "bg-amber-100 text-amber-900 font-bold"
                        : "text-slate-500 hover:bg-slate-100"
                    }`}
                  >
                    Interested
                  </button>
                </div>

                <Link to={`/events/${e.id}`} className="font-bold text-indigo-600 hover:underline">
                  Discussion →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
