import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext.js";
import { api } from "../lib/api.js";
import {
  Flame,
  Users,
  Plus,
  CheckCircle2,
  Calendar,
  Sparkles,
  ArrowRight,
  Shield,
  Layers,
  MapPin,
  X,
  ChevronDown,
  UserCheck,
  Send,
  UserPlus,
} from "lucide-react";

export const HackathonHub: React.FC = () => {
  const navigate = useNavigate();
  const { id: paramEventId } = useParams<{ id?: string }>();
  const { user } = useAuth();

  const [hackathons, setHackathons] = useState<any[]>([]);
  const [selectedHackathonId, setSelectedHackathonId] = useState<string>("");
  const [hub, setHub] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [showCreateTeam, setShowCreateTeam] = useState(false);

  // Free agent toggle state
  const [isLookingForTeam, setIsLookingForTeam] = useState(false);
  const [teamRole, setTeamRole] = useState("");
  const [teamBio, setTeamBio] = useState("");
  const [savingFreeAgent, setSavingFreeAgent] = useState(false);

  // Quick invite modal state
  const [inviteTargetUser, setInviteTargetUser] = useState<any | null>(null);
  const [selectedTeamId, setSelectedTeamId] = useState<string>("");
  const [selectedSlotId, setSelectedSlotId] = useState<string>("");
  const [sendingInvite, setSendingInvite] = useState(false);

  // New Team Form State
  const [teamName, setTeamName] = useState("");
  const [projectTitle, setProjectTitle] = useState("");
  const [description, setDescription] = useState("");
  const [slots, setSlots] = useState<Array<{ role: string; skills: string[]; needed: number }>>([
    { role: "Frontend Developer", skills: ["React", "UI/UX"], needed: 1 },
    { role: "Backend Architect", skills: ["Node.js", "Python"], needed: 1 },
  ]);

  const loadHubForEvent = (eventId: string) => {
    setLoading(true);
    api<any>(`/hackathons/${eventId}/hub`)
      .then((data) => {
        setHub(data);
        setIsLookingForTeam(data.myLookingForTeam || false);
        setTeamRole(data.myTeamRole || "");
        setTeamBio(data.myTeamBio || "");
      })
      .catch((err) => {
        console.error(err);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    api<any[]>("/hackathons").then((list) => {
      setHackathons(list || []);
      const targetId = paramEventId || list?.[0]?.id;
      if (targetId) {
        setSelectedHackathonId(targetId);
        loadHubForEvent(targetId);
      } else {
        setLoading(false);
      }
    });
  }, [paramEventId]);

  const handleSelectHackathon = (eventId: string) => {
    setSelectedHackathonId(eventId);
    navigate(`/hackathon/${eventId}`);
    loadHubForEvent(eventId);
  };

  const handleAddSlot = () => {
    setSlots([...slots, { role: "ML Engineer", skills: ["Machine Learning", "Python"], needed: 1 }]);
  };

  const handleCreateTeamSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hub) return;
    try {
      const res = await api<any>("/teams", {
        method: "POST",
        body: JSON.stringify({
          name: teamName,
          project: projectTitle,
          description,
          tags: ["AI", "Hackathons"],
          eventId: hub.event.id,
          slots,
        }),
      });
      setShowCreateTeam(false);
      navigate(`/teams/${res.id}`);
    } catch (err: any) {
      alert(err?.message || "Failed to create team");
    }
  };

  const handleSaveFreeAgentStatus = async () => {
    if (!hub) return;
    setSavingFreeAgent(true);
    try {
      await api(`/hackathons/${hub.event.id}/looking-for-team`, {
        method: "POST",
        body: JSON.stringify({
          lookingForTeam: isLookingForTeam,
          teamRole: isLookingForTeam ? teamRole : null,
          teamBio: isLookingForTeam ? teamBio : null,
        }),
      });
      alert(
        isLookingForTeam
          ? "You are now flagged as a Free Agent looking for teams!"
          : "Free Agent status updated."
      );
      loadHubForEvent(hub.event.id);
    } catch (err: any) {
      alert(err?.message || "Failed to update Free Agent status");
    } finally {
      setSavingFreeAgent(false);
    }
  };

  const openQuickInviteModal = (candidate: any) => {
    setInviteTargetUser(candidate);
    const myTeamsWithSlots = (hub?.myLedTeams || []).filter(
      (t: any) => t.openSlots && t.openSlots.length > 0
    );
    if (myTeamsWithSlots.length > 0) {
      setSelectedTeamId(myTeamsWithSlots[0].id);
      setSelectedSlotId(myTeamsWithSlots[0].openSlots[0].id);
    }
  };

  const handleSendQuickInvite = async () => {
    if (!selectedTeamId || !selectedSlotId || !inviteTargetUser) return;
    setSendingInvite(true);
    try {
      await api(`/teams/${selectedTeamId}/invite`, {
        method: "POST",
        body: JSON.stringify({
          userId: inviteTargetUser.id,
          slotId: selectedSlotId,
        }),
      });
      alert(`Quick invitation sent to ${inviteTargetUser.name}!`);
      setInviteTargetUser(null);
    } catch (err: any) {
      alert(err?.message || "Failed to send invitation");
    } finally {
      setSendingInvite(false);
    }
  };

  if (loading || !hub) {
    return (
      <div className="py-20 text-center text-xs text-slate-400">
        Loading Hackathon Hub & Active Competitions...
      </div>
    );
  }

  const myTeams = hub.myLedTeams || [];
  const hasTeamsWithOpenSlots = myTeams.some(
    (t: any) => t.openSlots && t.openSlots.length > 0
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-300 pb-20">
      {/* Hackathon Switcher Bar */}
      {hackathons.length > 1 && (
        <div className="bg-white rounded-2xl border border-slate-200/90 p-3 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 font-bold text-slate-700">
            <Flame className="w-4 h-4 text-amber-500" />
            <span>Select Hackathon:</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {hackathons.map((h) => (
              <button
                key={h.id}
                onClick={() => handleSelectHackathon(h.id)}
                className={`px-3.5 py-1.5 rounded-xl font-bold transition-all ${
                  h.id === hub.event.id
                    ? "bg-slate-900 text-white shadow-sm"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {h.title}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Hackathon Hero Banner */}
      <div className="bg-gradient-to-r from-violet-950 via-indigo-900 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30 text-xs font-black">
            <Flame className="w-3.5 h-3.5 text-amber-400" />
            <span>Official Campus Flagship Hackathon</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            {hub.event.title}
          </h1>

          <p className="text-xs sm:text-sm text-indigo-200 leading-relaxed">
            {hub.event.description}
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-slate-300">
            <span className="flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-indigo-400" />
              <span>
                {new Date(hub.event.startsAt).toLocaleDateString([], {
                  weekday: "short",
                  month: "short",
                  day: "numeric",
                })}
              </span>
            </span>
            <span>•</span>
            <span className="flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-indigo-400" />
              <span>{hub.event.location}</span>
            </span>
            <span>•</span>
            <span className="text-emerald-400 font-bold">
              {hub.participants} students registered
            </span>
            {hub.event.club && (
              <>
                <span>•</span>
                <span className="text-indigo-300 font-semibold">
                  Hosted by {hub.event.club.name}
                </span>
              </>
            )}
          </div>

          <div className="pt-4 flex flex-wrap gap-3">
            <button
              onClick={() => setShowCreateTeam(true)}
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs flex items-center gap-2 shadow-lg shadow-indigo-600/30 transition-transform active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>Create Hackathon Team</span>
            </button>

            {hub.myTeam && (
              <Link
                to={`/teams/${hub.myTeam.id}`}
                className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-white/20 flex items-center gap-2"
              >
                <span>My Team: {hub.myTeam.name} →</span>
              </Link>
            )}
          </div>
        </div>

        {/* Ambient Glow */}
        <div className="absolute right-0 top-0 -mt-8 -mr-8 w-72 h-72 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* FREE AGENT / LOOKING FOR TEAM STATUS CARD */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-indigo-600" />
              <h2 className="text-base font-extrabold text-slate-900">
                Your Free Agent / Teammate Availability
              </h2>
            </div>
            <p className="text-xs text-slate-500">
              Flag yourself as looking for a team so hackathon leaders can quick-invite you into their rosters.
            </p>
          </div>

          <label className="inline-flex items-center gap-2.5 cursor-pointer bg-slate-50 border border-slate-200 px-4 py-2 rounded-2xl">
            <input
              type="checkbox"
              checked={isLookingForTeam}
              onChange={(e) => setIsLookingForTeam(e.target.checked)}
              className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500"
            />
            <span className="text-xs font-bold text-slate-800">
              {isLookingForTeam ? "Looking for Team (Active)" : "Not Looking for Team"}
            </span>
          </label>
        </div>

        {isLookingForTeam && (
          <div className="p-4 rounded-2xl bg-indigo-50/50 border border-indigo-100 space-y-3 text-xs animate-in fade-in duration-200">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Desired Role / Domain
                </label>
                <input
                  type="text"
                  placeholder="e.g. Frontend Engineer, ML Engineer, UI/UX Designer"
                  value={teamRole}
                  onChange={(e) => setTeamRole(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 font-bold bg-white text-slate-900 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Pitch Note for Leaders
                </label>
                <input
                  type="text"
                  placeholder="e.g. 2nd year CSE, proficient in React and Python, ready to grind 36h"
                  value={teamBio}
                  onChange={(e) => setTeamBio(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 font-medium bg-white text-slate-900 focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={handleSaveFreeAgentStatus}
                disabled={savingFreeAgent}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md shadow-indigo-200 disabled:opacity-50 transition-all"
              >
                {savingFreeAgent ? "Saving..." : "Save Availability"}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* TEAMS DIRECTORY */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-indigo-100 text-indigo-700">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Hackathon Teams ({hub.teams.length})
              </h2>
              <p className="text-xs text-slate-500">
                Teams forming right now with open complementary skill slots.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {hub.teams.map((t: any) => (
            <div
              key={t.id}
              className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">{t.name}</h3>
                    <p className="text-xs font-semibold text-slate-500 line-clamp-1">
                      {t.project}
                    </p>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                    {t.members.length} member{t.members.length > 1 ? "s" : ""}
                  </span>
                </div>

                <p className="text-xs text-slate-600 line-clamp-2 mb-3">
                  {t.description}
                </p>

                {/* Role Slots Breakdown */}
                <div className="space-y-2 mb-4">
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Role Slots
                  </div>
                  <div className="space-y-1.5">
                    {t.slots.map((s: any) => {
                      const isFull = s.filled >= s.needed;
                      return (
                        <div
                          key={s.id}
                          className="flex items-center justify-between text-xs p-2 rounded-xl bg-slate-50 border border-slate-100"
                        >
                          <span className="font-semibold text-slate-700 truncate max-w-[150px]">
                            {s.role}
                          </span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              isFull
                                ? "bg-slate-200 text-slate-500"
                                : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            }`}
                          >
                            {isFull ? "Filled" : "Open"}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <Link
                to={`/teams/${t.id}`}
                className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs text-center flex items-center justify-center gap-1.5 transition-colors"
              >
                <span>View Team & Apply</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* STUDENTS LOOKING FOR TEAMS / FREE AGENTS */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-emerald-100 text-emerald-700">
              <Users className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Students Looking for Teams ({hub.lookingForTeam.length})
              </h2>
              <p className="text-xs text-slate-500">
                Free agents ready to join teams. Team leaders can send quick invites directly.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {hub.lookingForTeam.map((st: any) => (
            <div
              key={st.id}
              className={`bg-white rounded-2xl border p-4 shadow-sm flex flex-col justify-between transition-all ${
                st.lookingForTeam
                  ? "border-emerald-300 ring-1 ring-emerald-200"
                  : "border-slate-200/90"
              }`}
            >
              <div>
                <div className="flex items-start gap-3 mb-2">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
                    style={{ backgroundColor: st.avatarColor || "#6366f1" }}
                  >
                    {st.name[0]}
                  </div>
                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/u/${st.id}`}
                      className="font-bold text-xs text-slate-900 hover:text-indigo-600 truncate block"
                    >
                      {st.name}
                    </Link>
                    <div className="text-[10px] text-slate-400">
                      {st.department} Sem {st.semester}
                    </div>
                  </div>
                </div>

                {st.lookingForTeam && (
                  <div className="mb-2 p-2 rounded-xl bg-emerald-50 border border-emerald-100 text-[11px] space-y-0.5">
                    <span className="font-extrabold text-emerald-800 block">
                      Role: {st.teamRole || "Free Agent"}
                    </span>
                    {st.teamBio && (
                      <p className="text-emerald-700 text-[10px] italic leading-tight">
                        "{st.teamBio}"
                      </p>
                    )}
                  </div>
                )}

                {/* Skills */}
                <div className="flex flex-wrap gap-1 mb-3">
                  {(st.skills || []).slice(0, 3).map((sk: any) => (
                    <span
                      key={sk.name || sk}
                      className="text-[10px] bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded font-medium"
                    >
                      {sk.name || sk}
                    </span>
                  ))}
                </div>
              </div>

              {/* Actions: Quick Invite for Team Leaders */}
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                <Link
                  to={`/u/${st.id}`}
                  className="text-[11px] font-bold text-slate-600 hover:text-slate-900"
                >
                  Profile
                </Link>

                {hasTeamsWithOpenSlots && st.id !== user?.id && (
                  <button
                    onClick={() => openQuickInviteModal(st)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold shadow-sm transition-colors"
                  >
                    <UserPlus className="w-3 h-3" />
                    <span>Quick Invite</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* QUICK INVITE MODAL */}
      {inviteTargetUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-200 p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
                <UserPlus className="w-4 h-4 text-indigo-600" />
                Quick Invite {inviteTargetUser.name}
              </h3>
              <button
                onClick={() => setInviteTargetUser(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-slate-600">
              Select which of your hackathon teams and open role slots to invite {inviteTargetUser.name} into:
            </p>

            <div className="space-y-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Select Team</label>
                <select
                  value={selectedTeamId}
                  onChange={(e) => {
                    setSelectedTeamId(e.target.value);
                    const selected = myTeams.find((t: any) => t.id === e.target.value);
                    if (selected && selected.openSlots.length > 0) {
                      setSelectedSlotId(selected.openSlots[0].id);
                    }
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 font-bold bg-white text-slate-800"
                >
                  {myTeams.map((t: any) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.openSlots.length} open slots)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Select Role Slot</label>
                <select
                  value={selectedSlotId}
                  onChange={(e) => setSelectedSlotId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 font-bold bg-white text-slate-800"
                >
                  {(myTeams.find((t: any) => t.id === selectedTeamId)?.openSlots || []).map(
                    (s: any) => (
                      <option key={s.id} value={s.id}>
                        {s.role}
                      </option>
                    )
                  )}
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setInviteTargetUser(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-bold hover:bg-slate-200"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSendQuickInvite}
                disabled={sendingInvite}
                className="px-4 py-2 rounded-xl bg-indigo-600 text-white font-bold hover:bg-indigo-700 shadow-md shadow-indigo-200 disabled:opacity-50"
              >
                {sendingInvite ? "Inviting..." : "Send Quick Invite"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CREATE TEAM MODAL */}
      {showCreateTeam && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900 text-base">Create Hackathon Team</h3>
                <p className="text-xs text-slate-500">
                  Define your project and specify the roles needed.
                </p>
              </div>
              <button
                onClick={() => setShowCreateTeam(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateTeamSubmit} className="p-6 space-y-4 overflow-y-auto flex-1">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Team Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. PixelMind"
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:border-indigo-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Project Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Accessible Voice Agent for Campus Navigation"
                  value={projectTitle}
                  onChange={(e) => setProjectTitle(e.target.value)}
                  className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:border-indigo-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What are you building and what is your tech vision?"
                  className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:border-indigo-500 outline-none"
                />
              </div>

              {/* Roles needed builder */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Role Slots Needed
                  </span>
                  <button
                    type="button"
                    onClick={handleAddSlot}
                    className="text-xs font-bold text-indigo-600 hover:underline"
                  >
                    + Add Slot
                  </button>
                </div>

                {slots.map((s, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2"
                  >
                    <input
                      type="text"
                      value={s.role}
                      onChange={(e) => {
                        const copy = [...slots];
                        copy[idx].role = e.target.value;
                        setSlots(copy);
                      }}
                      className="text-xs font-bold p-1.5 rounded border border-slate-200 bg-white"
                    />
                    <span className="text-[11px] text-slate-400">1 seat</span>
                  </div>
                ))}
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateTeam(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-md shadow-indigo-200"
                >
                  Launch Team
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
