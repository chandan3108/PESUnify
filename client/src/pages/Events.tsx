import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api.js";
import {
  Calendar,
  MapPin,
  Users,
  Check,
  ArrowRight,
  Plus,
  Shield,
  Clock,
} from "lucide-react";

export const Events: React.FC = () => {
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [kindFilter, setKindFilter] = useState<string>("ALL");

  const loadEvents = () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (kindFilter !== "ALL") params.set("kind", kindFilter);

    api<any[]>(`/events?${params.toString()}`)
      .then((data) => setEvents(data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadEvents();
  }, [kindFilter]);

  const handleRsvp = async (id: string, currentStatus: string | null, targetStatus: "GOING" | "INTERESTED") => {
    const nextStatus = currentStatus === targetStatus ? null : targetStatus;
    try {
      await api(`/events/${id}/rsvp`, {
        method: "POST",
        body: JSON.stringify({ status: nextStatus, visibility: "PUBLIC", lookingForCompany: false }),
      });
      loadEvents();
    } catch (err: any) {
      alert(err?.message || "Failed to update RSVP");
    }
  };

  const filters = [
    { key: "ALL", label: "Official Campus Events" },
    { key: "OFFICIAL", label: "Club Fests" },
    { key: "RECRUITMENT", label: "Recruitment Drives" },
    { key: "HACKATHON", label: "Hackathons" },
    { key: "MEETUP", label: "My Community Meetups" },
  ];

  return (
    <div className="space-y-6 pb-20 animate-in fade-in duration-300">
      {/* Header */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-bold">
            <Calendar className="w-3.5 h-3.5" />
            <span>Verified Campus Calendar</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Campus Events & Student Meetups
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Official campus events hosted by PES University clubs, plus unofficial meetups from your joined communities.
          </p>
        </div>

        <Link
          to="/events/new"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold shadow-md shadow-indigo-200 transition-all flex-shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Create Event</span>
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto text-xs no-scrollbar">
        {filters.map((f) => (
          <button
            key={f.key}
            onClick={() => setKindFilter(f.key)}
            className={`px-3.5 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all ${
              kindFilter === f.key
                ? "bg-slate-900 text-white shadow-sm"
                : "bg-white border border-slate-200 hover:bg-slate-50 text-slate-700"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="py-20 text-center text-xs text-slate-400">Loading campus calendar...</div>
      ) : events.length === 0 ? (
        kindFilter === "MEETUP" ? (
          <div className="bg-white rounded-3xl border border-slate-200/90 p-12 text-center text-xs text-slate-500 font-semibold shadow-sm space-y-2">
            <p className="font-bold text-slate-800">No meetups currently scheduled in your joined communities.</p>
            <p className="text-slate-400">Student meetups are specific to communities you join. Members can plan one anytime!</p>
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-slate-200/90 p-12 text-center text-xs text-slate-500 font-semibold shadow-sm">
            No official campus events found for this filter.
          </div>
        )
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {events.map((e) => (
            <div
              key={e.id}
              className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between group"
            >
              <div>
                {/* Poster / Header Accent */}
                {e.posterUrl ? (
                  <div className="h-36 w-full overflow-hidden bg-slate-900 relative">
                    <img
                      src={e.posterUrl}
                      alt={e.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-80"
                    />
                    <div className="absolute top-3 left-3 flex items-center gap-1.5">
                      <span className="px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur-md text-white text-[10px] font-extrabold uppercase tracking-wider">
                        {e.kind}
                      </span>
                      {e.isHackathon && (
                        <span className="px-2.5 py-1 rounded-lg bg-rose-600/90 text-white text-[10px] font-extrabold uppercase tracking-wider">
                          Hackathon
                        </span>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="h-24 w-full bg-gradient-to-r from-indigo-700 to-slate-900 p-4 flex items-start justify-between">
                    <span className="px-2.5 py-1 rounded-lg bg-black/40 backdrop-blur-md text-white text-[10px] font-extrabold uppercase tracking-wider">
                      {e.kind}
                    </span>
                  </div>
                )}

                <div className="p-5 space-y-3">
                  {/* Status Banner if pending */}
                  {e.status === "PENDING" && (
                    <div className="p-2 rounded-xl bg-amber-50 border border-amber-200 text-[11px] font-bold text-amber-800 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-amber-600" />
                      <span>Pending Moderator Review</span>
                    </div>
                  )}

                  <div className="flex items-center justify-between text-[11px] font-extrabold text-slate-400">
                    <span className="text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                      {e.goingCount} going
                    </span>
                    <span>{e.interestedCount} interested</span>
                  </div>

                  <Link
                    to={`/events/${e.id}`}
                    className="font-extrabold text-base text-slate-900 hover:text-indigo-600 line-clamp-1 block transition-colors"
                  >
                    {e.title}
                  </Link>

                  {/* Host Attribution: Club or Community */}
                  {e.club && (
                    <div className="flex items-center gap-1.5 text-xs">
                      <span className="text-slate-400 font-medium text-[11px]">Hosted by</span>
                      <Link
                        to={`/clubs/${e.club.slug}`}
                        className="font-bold text-slate-800 hover:text-indigo-600 hover:underline inline-flex items-center gap-1 group/club"
                      >
                        <Shield className="w-3.5 h-3.5 text-indigo-600 flex-shrink-0" />
                        <span className="truncate">{e.club.name}</span>
                      </Link>
                    </div>
                  )}

                  {e.hostCommunity && !e.club && (
                    <div className="flex items-center gap-1.5 text-xs">
                      <span className="text-slate-400 font-medium text-[11px]">Community Squad ·</span>
                      <Link
                        to={`/c/${e.hostCommunity.slug}`}
                        className="font-bold text-slate-800 hover:text-indigo-600 hover:underline inline-flex items-center gap-1"
                      >
                        <Users className="w-3.5 h-3.5 text-indigo-600 flex-shrink-0" />
                        <span className="truncate">{e.hostCommunity.name}</span>
                      </Link>
                    </div>
                  )}

                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {e.description}
                  </p>

                  <div className="space-y-1.5 text-xs text-slate-500 bg-slate-50 p-3 rounded-2xl border border-slate-100">
                    <div className="flex items-center gap-2 font-medium">
                      <Calendar className="w-3.5 h-3.5 text-indigo-500 flex-shrink-0" />
                      <span className="truncate">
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
                      <MapPin className="w-3.5 h-3.5 text-rose-500 flex-shrink-0" />
                      <span className="truncate">{e.location}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Toolbar */}
              <div className="p-5 pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                <div className="flex gap-1.5">
                  <button
                    onClick={() => handleRsvp(e.id, e.myStatus, "GOING")}
                    className={`px-3 py-1.5 rounded-xl font-bold transition-all ${
                      e.myStatus === "GOING"
                        ? "bg-emerald-600 text-white shadow-sm"
                        : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                    }`}
                  >
                    {e.myStatus === "GOING" ? (
                      <span className="inline-flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" />
                        <span>Going</span>
                      </span>
                    ) : (
                      "Going"
                    )}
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

                <Link
                  to={`/events/${e.id}`}
                  className="font-extrabold text-indigo-600 hover:underline inline-flex items-center gap-1"
                >
                  <span>Details</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
