import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { api } from "../lib/api.js";
import {
  Calendar,
  Shield,
  Upload,
  Paperclip,
  X,
  ArrowLeft,
  AlertCircle,
  FileText,
} from "lucide-react";

export const CreateEvent: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [startsAt, setStartsAt] = useState("");
  const [location, setLocation] = useState("");
  const [kind, setKind] = useState<"CAMPUS" | "OFFICIAL" | "MEETUP" | "HACKATHON">(
    (searchParams.get("kind") as any) || "CAMPUS"
  );
  const [clubId, setClubId] = useState(searchParams.get("clubId") || "");
  const [clubs, setClubs] = useState<any[]>([]);
  const [posterUrl, setPosterUrl] = useState("");
  const [registrationMode, setRegistrationMode] = useState<"NONE" | "EXTERNAL" | "IN_APP">("IN_APP");
  const [registrationUrl, setRegistrationUrl] = useState("");
  const [tagsInput, setTagsInput] = useState("");
  const [capacity, setCapacity] = useState<number | "">("");

  // Proof files for moderator review
  const [proofUrls, setProofUrls] = useState<string[]>([]);
  const [uploadingProof, setUploadingProof] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api<any[]>("/clubs")
      .then((data) => setClubs(data || []))
      .catch(() => {});
  }, []);

  const handleProofUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || !files.length) return;
    setUploadingProof(true);
    try {
      const formData = new FormData();
      for (let i = 0; i < files.length; i++) {
        formData.append("files", files[i]);
      }
      const res = await fetch("/api/uploads", {
        method: "POST",
        credentials: "include",
        body: formData,
      });
      const data = await res.json();
      if (data.files) {
        setProofUrls([...proofUrls, ...data.files.map((f: any) => f.url)]);
      }
    } catch (err: any) {
      alert(err?.message || "Proof upload failed");
    } finally {
      setUploadingProof(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (kind === "OFFICIAL" && !clubId) {
      alert("Please select the host club for this official event.");
      return;
    }
    setSubmitting(true);
    try {
      const tags = tagsInput
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);

      const res = await api<any>("/events", {
        method: "POST",
        body: JSON.stringify({
          title,
          description,
          startsAt,
          location,
          kind,
          clubId: clubId || null,
          isHackathon: kind === "HACKATHON",
          posterUrl: posterUrl || null,
          registrationMode,
          registrationUrl: registrationUrl || null,
          proofUrls,
          tags,
          capacity: capacity ? Number(capacity) : null,
        }),
      });

      if (res.status === "PENDING") {
        alert(
          "Event submitted! Since this is a campus/official event, it has been sent to the Moderator Review Desk with your attached proofs."
        );
      } else {
        alert("Event published successfully!");
      }

      navigate(`/events/${res.id}`);
    } catch (err: any) {
      alert(err?.message || "Failed to create event");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-20 animate-in fade-in duration-300">
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate("/events")}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Events
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Details */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-4 text-xs">
          <div className="space-y-1">
            <h1 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-indigo-600" />
              Propose or Schedule an Event
            </h1>
            <p className="text-slate-500">
              Campus and official club events require permission proofs for verification to prevent unauthorized bookings.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Event Type</label>
              <select
                value={kind}
                onChange={(e) => setKind(e.target.value as any)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 font-bold"
              >
                <option value="CAMPUS">Campus Event</option>
                <option value="OFFICIAL">Official Club Fest</option>
                <option value="HACKATHON">Hackathon / Competition</option>
                <option value="MEETUP">Student Meetup</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Host Club {kind === "OFFICIAL" ? <span className="text-rose-500">*</span> : <span className="text-slate-400 font-normal">(Optional)</span>}
              </label>
              <select
                value={clubId}
                onChange={(e) => setClubId(e.target.value)}
                required={kind === "OFFICIAL"}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 font-bold bg-white text-slate-800"
              >
                <option value="">-- None / Independent --</option>
                {clubs.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.campus})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Date & Time</label>
              <input
                type="datetime-local"
                required
                value={startsAt}
                onChange={(e) => setStartsAt(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 font-bold"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Event Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Annual Autonomous Drone Racing / UI/UX Design Sprint"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500 font-bold"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Venue / Campus Location</label>
            <input
              type="text"
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. RR Campus, Tech Park Auditorium / EC Amphitheatre"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Description</label>
            <textarea
              required
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Agenda, prerequisites, judging criteria, and instructions for participants..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Poster Image URL</label>
              <input
                type="url"
                value={posterUrl}
                onChange={(e) => setPosterUrl(e.target.value)}
                placeholder="https://..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 font-medium"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Tags (comma-separated)</label>
              <input
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="AI, Robotics, Design..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 font-medium"
              />
            </div>
          </div>
        </div>

        {/* Registration Setup */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-4 text-xs">
          <h2 className="text-sm font-extrabold text-slate-900">Registration & RSVP Mode</h2>

          <div className="grid grid-cols-3 gap-2">
            {[
              { key: "IN_APP", label: "In-App RSVP", desc: "Students RSVP Going / Interested directly" },
              { key: "EXTERNAL", label: "External Link", desc: "Google Form or Unstop portal" },
              { key: "NONE", label: "Open Entry", desc: "No registration required" },
            ].map((m) => (
              <button
                type="button"
                key={m.key}
                onClick={() => setRegistrationMode(m.key as any)}
                className={`p-3 rounded-2xl border text-left transition-all ${
                  registrationMode === m.key
                    ? "bg-indigo-50 border-indigo-300 text-indigo-900 shadow-sm"
                    : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                }`}
              >
                <div className="font-extrabold">{m.label}</div>
                <div className="text-[10px] text-slate-400 mt-0.5">{m.desc}</div>
              </button>
            ))}
          </div>

          {registrationMode === "EXTERNAL" && (
            <div>
              <label className="block font-bold text-slate-700 mb-1">External Registration URL</label>
              <input
                type="url"
                required
                value={registrationUrl}
                onChange={(e) => setRegistrationUrl(e.target.value)}
                placeholder="https://forms.google.com/..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 font-medium"
              />
            </div>
          )}
        </div>

        {/* Permission Proof Uploads (Required for Mod Approval) */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-4 text-xs">
          <div className="flex items-center gap-2 text-slate-900 font-extrabold text-sm">
            <Shield className="w-4 h-4 text-indigo-600" />
            <span>Auditorium Booking & Faculty Approval Proof</span>
          </div>

          <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200/80 flex items-start gap-2.5 text-amber-900">
            <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
            <p className="text-[11px] leading-relaxed">
              To prevent fake or duplicate events, please upload your campus auditorium booking confirmation, faculty mentor letter, or department sign-off.
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold cursor-pointer transition-colors">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Permission Proof (PDF / Image)</span>
                <input
                  type="file"
                  multiple
                  onChange={handleProofUpload}
                  className="hidden"
                />
              </label>
              {uploadingProof && <span className="text-slate-400">Uploading proof...</span>}
            </div>

            {proofUrls.length > 0 && (
              <div className="space-y-1.5 pt-1">
                {proofUrls.map((url, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 font-semibold"
                  >
                    <div className="flex items-center gap-2 truncate">
                      <FileText className="w-4 h-4 text-indigo-600" />
                      <span className="truncate">{url.split("/").pop()}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setProofUrls(proofUrls.filter((_, i) => i !== idx))}
                      className="text-slate-400 hover:text-rose-600"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Submit */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="px-4 py-2 rounded-xl border border-slate-200 font-bold text-slate-600 hover:bg-slate-50 text-xs"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs shadow-md shadow-indigo-200 disabled:opacity-50"
          >
            {submitting ? "Submitting..." : "Submit Event Proposal"}
          </button>
        </div>
      </form>
    </div>
  );
};
