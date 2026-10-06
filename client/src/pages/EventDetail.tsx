import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "../lib/api.js";
import { useAuth } from "../context/AuthContext.js";
import { Forum } from "../components/Forum.js";
import { ConnectModal } from "../components/ConnectModal.js";
import {
  Calendar,
  MapPin,
  Users,
  Check,
  Flame,
  ArrowLeft,
  Sparkles,
  ExternalLink,
  Shield,
  Clock,
  Lock,
  UserPlus,
  Eye,
  EyeOff,
  UserCheck,
} from "lucide-react";

export const EventDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();

  const [event, setEvent] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  // Connect modal for Go Together
  const [connectTarget, setConnectTarget] = useState<any | null>(null);

  // RSVP settings popover
  const [showRsvpSettings, setShowRsvpSettings] = useState(false);
  const [rsvpVisibility, setRsvpVisibility] = useState<"PUBLIC" | "CONNECTIONS" | "HIDDEN">("PUBLIC");
  const [lookingForCompany, setLookingForCompany] = useState(false);

  const loadData = () => {
    if (!id) return;
    setLoading(true);
    api<any>(`/events/${id}`)
      .then((ev) => {
        setEvent(ev);
        setRsvpVisibility(ev.myVisibility || "PUBLIC");
        setLookingForCompany(ev.myLookingForCompany || false);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, [id]);

  const handleUpdateRsvp = async (
    targetStatus: "GOING" | "INTERESTED" | null,
    vis: string = rsvpVisibility,
    comp: boolean = lookingForCompany
  ) => {
    try {
      await api(`/events/${id}/rsvp`, {
        method: "POST",
        body: JSON.stringify({
          status: targetStatus,
          visibility: vis,
          lookingForCompany: comp,
        }),
      });
      loadData();
      setShowRsvpSettings(false);
    } catch (err: any) {
      alert(err?.message || "Failed to update RSVP");
    }
  };

  if (loading || !event) {
    return <div className="py-20 text-center text-xs text-slate-400">Loading event details...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20 animate-in fade-in duration-300">
      {/* Back button */}
      <div className="flex items-center justify-between">
        <Link
          to="/events"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Events Calendar
        </Link>
      </div>

      {/* Main Event Card */}
      <div className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-sm">
        {/* Poster / Header Banner */}
        {event.posterUrl ? (
          <div className="h-52 w-full overflow-hidden bg-slate-900 relative">
            <img
              src={event.posterUrl}
              alt={event.title}
              className="w-full h-full object-cover opacity-80"
            />
            <div className="absolute top-4 left-4 flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur-md text-white text-[10px] font-extrabold uppercase tracking-wider">
                {event.kind}
              </span>
              {event.isHackathon && (
                <span className="px-2.5 py-1 rounded-lg bg-rose-600/90 text-white text-[10px] font-extrabold uppercase tracking-wider">
                  Hackathon
                </span>
              )}
            </div>
          </div>
        ) : (
          <div className="h-28 w-full bg-gradient-to-r from-indigo-700 via-indigo-800 to-slate-900 p-6 flex items-start justify-between">
            <span className="px-2.5 py-1 rounded-lg bg-black/40 backdrop-blur-md text-white text-[10px] font-extrabold uppercase tracking-wider">
              {event.kind}
            </span>
          </div>
        )}

        <div className="p-6 sm:p-8 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-1">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">{event.title}</h1>
              {event.club && (
                <Link
                  to={`/clubs/${event.club.slug}`}
                  className="text-xs font-bold text-indigo-600 hover:underline inline-flex items-center gap-1"
                >
                  <span>Organized by {event.club.name}</span>
                  <ExternalLink className="w-3 h-3" />
                </Link>
              )}
              {event.hostCommunity && (
                <Link
                  to={`/c/${event.hostCommunity.slug}`}
                  className="text-xs font-bold text-indigo-600 hover:underline inline-flex items-center gap-1"
                >
                  <span>Hosted in {event.hostCommunity.name}</span>
                  <ExternalLink className="w-3 h-3" />
                </Link>
              )}
            </div>

            {/* RSVP Controls with Privacy & Looking for Company */}
            <div className="flex flex-col items-end gap-2 flex-shrink-0">
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() =>
                    handleUpdateRsvp(
                      event.myStatus === "GOING" ? null : "GOING",
                      rsvpVisibility,
                      lookingForCompany
                    )
                  }
                  className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all ${
                    event.myStatus === "GOING"
                      ? "bg-emerald-600 text-white shadow-md shadow-emerald-200"
                      : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                  }`}
                >
                  {event.myStatus === "GOING" ? (
                    <span className="inline-flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" />
                      <span>Going</span>
                    </span>
                  ) : (
                    "Going"
                  )}
                </button>

                <button
                  onClick={() =>
                    handleUpdateRsvp(
                      event.myStatus === "INTERESTED" ? null : "INTERESTED",
                      rsvpVisibility,
                      lookingForCompany
                    )
                  }
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                    event.myStatus === "INTERESTED"
                      ? "bg-amber-100 text-amber-900 font-extrabold"
                      : "text-slate-500 hover:bg-slate-100"
                  }`}
                >
                  Interested
                </button>
              </div>

              {/* RSVP Privacy & Go Together settings toggle */}
              {event.myStatus && (
                <button
                  onClick={() => setShowRsvpSettings(!showRsvpSettings)}
                  className="text-[11px] font-bold text-indigo-600 hover:text-indigo-800 underline"
                >
                  RSVP Options & Privacy
                </button>
              )}
            </div>
          </div>

          {/* Expanded RSVP Settings Card */}
          {showRsvpSettings && (
            <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-200 space-y-3 text-xs animate-in slide-in-from-top-1">
              <div className="font-extrabold text-indigo-900">RSVP Attendance Preferences</div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Visibility */}
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Attendee List Visibility</label>
                  <select
                    value={rsvpVisibility}
                    onChange={(e) => {
                      const v = e.target.value as any;
                      setRsvpVisibility(v);
                      handleUpdateRsvp(event.myStatus, v, lookingForCompany);
                    }}
                    className="w-full px-3 py-1.5 rounded-xl border border-slate-200 bg-white font-bold"
                  >
                    <option value="PUBLIC">Public (Name listed)</option>
                    <option value="CONNECTIONS">Connections Only</option>
                    <option value="HIDDEN">Private (Counted anonymously)</option>
                  </select>
                </div>

                {/* Looking for company toggle */}
                <div className="flex flex-col justify-end">
                  <label className="flex items-center gap-2 p-2 rounded-xl bg-white border border-slate-200 cursor-pointer font-bold text-slate-800">
                    <input
                      type="checkbox"
                      checked={lookingForCompany}
                      onChange={(e) => {
                        const c = e.target.checked;
                        setLookingForCompany(c);
                        handleUpdateRsvp(event.myStatus, rsvpVisibility, c);
                      }}
                      className="w-4 h-4 text-indigo-600 rounded"
                    />
                    <span>Looking for company to attend with</span>
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* Description */}
          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed border-t border-slate-100 pt-4 whitespace-pre-line">
            {event.description}
          </p>

          {/* Schedule & Venue Card */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-slate-50 p-4 rounded-2xl border border-slate-100">
            <div className="flex items-center gap-2.5">
              <Calendar className="w-4 h-4 text-indigo-600 flex-shrink-0" />
              <div>
                <div className="text-[10px] text-slate-400 font-bold uppercase">Date & Time</div>
                <div className="font-bold text-slate-800">
                  {new Date(event.startsAt).toLocaleString([], {
                    weekday: "short",
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <MapPin className="w-4 h-4 text-rose-600 flex-shrink-0" />
              <div>
                <div className="text-[10px] text-slate-400 font-bold uppercase">Venue / Campus</div>
                <div className="font-bold text-slate-800">{event.location}</div>
              </div>
            </div>
          </div>

          {/* External registration button if present */}
          {event.registrationUrl && (
            <div className="pt-2">
              <a
                href={event.registrationUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs shadow-sm transition-colors"
              >
                <span>Register on External Portal</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          )}
        </div>
      </div>

      {/* "GO TOGETHER" MATCHING PANEL */}
      {event.goTogether && event.goTogether.length > 0 && (
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <h2 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-600" />
                Go Together Matching Pool ({event.goTogether.length})
              </h2>
              <p className="text-xs text-slate-500">
                These students are attending alone and turned on "Looking for company". Connect and coordinate to go together!
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {event.goTogether.map((item: any) => (
              <div
                key={item.user.id}
                className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col justify-between space-y-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <div
                        className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-xs font-extrabold flex-shrink-0"
                        style={{ backgroundColor: item.user.avatarColor || "#6366f1" }}
                      >
                        {item.user.name[0]}
                      </div>
                      <div className="min-w-0 flex-1">
                        <Link
                          to={`/u/${item.user.id}`}
                          className="font-extrabold text-xs text-slate-900 hover:text-indigo-600 block truncate"
                          title={item.user.name}
                        >
                          {item.user.name}
                        </Link>
                        <span className="text-[10px] text-slate-400 block truncate">
                          {item.user.department} • Sem {item.user.semester}
                        </span>
                      </div>
                    </div>

                    <span className="text-[10px] font-extrabold text-indigo-700 bg-indigo-50 border border-indigo-200 px-1.5 py-0.5 rounded flex-shrink-0 whitespace-nowrap">
                      {item.matchScore}% Match
                    </span>
                  </div>

                  {item.sharedInterests && item.sharedInterests.length > 0 && (
                    <div className="text-[11px] text-slate-600 bg-white p-2 rounded-xl border border-slate-200/60 leading-snug">
                      Shared: {item.sharedInterests.slice(0, 3).join(", ")}
                    </div>
                  )}
                </div>

                <button
                  onClick={() => setConnectTarget(item.user)}
                  className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px] transition-colors"
                >
                  <UserPlus className="w-3 h-3" />
                  <span>Ask to Go Together</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SEPARATE ATTENDEE LISTS: GOING vs INTERESTED */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-6">
        {/* Connections going banner */}
        {event.connectionsGoing && event.connectionsGoing.length > 0 && (
          <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between text-xs text-emerald-900 font-bold">
            <div className="flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-emerald-600" />
              <span>
                {event.connectionsGoing.length} of your connections are confirmed going!
              </span>
            </div>
            <div className="flex -space-x-1.5">
              {event.connectionsGoing.slice(0, 4).map((c: any) => (
                <div
                  key={c.id}
                  className="w-6 h-6 rounded-full border-2 border-white flex items-center justify-center text-white text-[9px] font-bold"
                  style={{ backgroundColor: c.avatarColor || "#6366f1" }}
                  title={c.name}
                >
                  {c.name[0]}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 1. Confirmed Going List */}
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs font-extrabold uppercase tracking-wider text-slate-700">
            <span>Confirmed Going ({event.goingCount})</span>
            {event.hiddenGoingCount > 0 && (
              <span className="text-slate-400 font-medium normal-case">
                +{event.hiddenGoingCount} others attending privately
              </span>
            )}
          </div>

          {event.going && event.going.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {event.going.map((att: any) => (
                <Link
                  key={att.id}
                  to={`/u/${att.id}`}
                  className="inline-flex items-center gap-2 p-1.5 pr-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-800 hover:bg-slate-100 transition-colors"
                >
                  <div
                    className="w-6 h-6 rounded-xl flex items-center justify-center text-white text-[10px] font-extrabold"
                    style={{ backgroundColor: att.avatarColor || "#6366f1" }}
                  >
                    {att.name[0]}
                  </div>
                  <span className="font-bold">{att.name}</span>
                  {att.lookingForCompany && (
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-indigo-100 text-indigo-700 font-bold">
                      Looking for company
                    </span>
                  )}
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400">No public attendees confirmed yet.</p>
          )}
        </div>

        {/* 2. Interested List */}
        <div className="space-y-3 pt-4 border-t border-slate-100">
          <div className="flex items-center justify-between text-xs font-extrabold uppercase tracking-wider text-slate-700">
            <span>Interested Students ({event.interestedCount})</span>
            {event.hiddenInterestedCount > 0 && (
              <span className="text-slate-400 font-medium normal-case">
                +{event.hiddenInterestedCount} private
              </span>
            )}
          </div>

          {event.interested && event.interested.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {event.interested.map((att: any) => (
                <Link
                  key={att.id}
                  to={`/u/${att.id}`}
                  className="inline-flex items-center gap-2 p-1.5 pr-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors"
                >
                  <div
                    className="w-6 h-6 rounded-xl flex items-center justify-center text-white text-[10px] font-extrabold"
                    style={{ backgroundColor: att.avatarColor || "#6366f1" }}
                  >
                    {att.name[0]}
                  </div>
                  <span>{att.name}</span>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400">No students marked interested yet.</p>
          )}
        </div>
      </div>

      {/* EVENT DISCUSSION FORUM (Using Shared Reddit-style Forum Component) */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-4">
        <h2 className="text-base font-extrabold text-slate-900">Event Discussion Forum</h2>
        <Forum eventId={event.id} />
      </div>

      {/* Connect Modal for Go Together */}
      {connectTarget && (
        <ConnectModal
          userId={connectTarget.id}
          userName={connectTarget.name}
          defaultReason="EVENT"
          defaultMessage={`Hey ${connectTarget.name.split(" ")[0]}! Saw you're also going to ${event.title} and looking for company. Want to go together?`}
          onClose={() => setConnectTarget(null)}
          onSuccess={() => {
            setConnectTarget(null);
            alert("Connection request sent!");
          }}
        />
      )}
    </div>
  );
};
