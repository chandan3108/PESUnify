import React, { useEffect, useState } from "react";
import { api } from "../lib/api.js";
import {
  BookOpen,
  Star,
  Upload,
  Download,
  AlertTriangle,
  FolderTree,
  ExternalLink,
  ChevronRight,
  Filter,
} from "lucide-react";

export const Resources: React.FC = () => {
  const [resources, setResources] = useState<any[]>([]);
  const [tree, setTree] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  // Filters
  const [selectedDept, setSelectedDept] = useState("CSE");
  const [selectedSem, setSelectedSem] = useState("3");
  const [selectedSubject, setSelectedSubject] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  // Upload modal state
  const [showUpload, setShowUpload] = useState(false);
  const [title, setTitle] = useState("");
  const [kind, setKind] = useState("CHEATSHEET");
  const [desc, setDesc] = useState("");
  const [dept, setDept] = useState("CSE");
  const [sem, setSem] = useState("3");
  const [subject, setSubject] = useState("Operating Systems");
  const [unit, setUnit] = useState("Unit 2: CPU Scheduling");
  const [url, setUrl] = useState("https://pesu.pes.edu");

  // Rate Modal State
  const [ratingResourceId, setRatingResourceId] = useState<string | null>(null);
  const [stars, setStars] = useState(5);
  const [flag, setFlag] = useState<string>("");

  const loadResources = () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (selectedDept) params.set("department", selectedDept);
    if (selectedSem) params.set("semester", selectedSem);
    if (selectedSubject) params.set("subject", selectedSubject);
    if (searchQuery) params.set("q", searchQuery);

    api(`/resources?${params.toString()}`)
      .then(setResources)
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    api("/resources/tree").then((res) => {
      setTree(res.academic);
    });
  }, []);

  useEffect(() => {
    loadResources();
  }, [selectedDept, selectedSem, selectedSubject, searchQuery]);

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api("/resources", {
        method: "POST",
        body: JSON.stringify({
          title,
          kind,
          description: desc,
          department: dept,
          semester: Number(sem),
          subject,
          unit,
          url,
        }),
      });
      setShowUpload(false);
      setTitle("");
      setDesc("");
      loadResources();
    } catch (err: any) {
      alert(err?.message || "Failed to upload resource");
    }
  };

  const handleRateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ratingResourceId) return;
    try {
      await api(`/resources/${ratingResourceId}/rate`, {
        method: "POST",
        body: JSON.stringify({
          stars,
          flag: flag || null,
        }),
      });
      setRatingResourceId(null);
      setFlag("");
      loadResources();
    } catch (err: any) {
      alert(err?.message || "Failed to submit rating");
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Campus Academic Resource Database
          </h1>
          <p className="text-xs text-slate-500">
            Curated notes, PYQ solutions, cheat sheets, and lab manuals organized by unit.
          </p>
        </div>

        <button
          onClick={() => setShowUpload(true)}
          className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-2 shadow-md shadow-indigo-200 transition-all self-start sm:self-auto"
        >
          <Upload className="w-4 h-4" />
          <span>Upload Notes / Cheatsheet</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-sm flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-bold text-slate-700 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5 text-indigo-600" /> Department:
          </span>
          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="p-1.5 rounded-lg border border-slate-200 bg-slate-50 font-semibold"
          >
            <option value="CSE">CSE</option>
            <option value="AIML">AIML</option>
            <option value="ECE">ECE</option>
          </select>

          <span className="font-bold text-slate-700 ml-2">Semester:</span>
          <select
            value={selectedSem}
            onChange={(e) => setSelectedSem(e.target.value)}
            className="p-1.5 rounded-lg border border-slate-200 bg-slate-50 font-semibold"
          >
            <option value="3">Sem 3</option>
            <option value="4">Sem 4</option>
            <option value="5">Sem 5</option>
            <option value="6">Sem 6</option>
          </select>

          <span className="font-bold text-slate-700 ml-2">Subject:</span>
          <select
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            className="p-1.5 rounded-lg border border-slate-200 bg-slate-50 font-semibold"
          >
            <option value="">All Subjects</option>
            <option value="Operating Systems">Operating Systems</option>
            <option value="Data Structures">Data Structures</option>
          </select>
        </div>

        <input
          type="text"
          placeholder="Search by topic or keyword..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 outline-none focus:bg-white text-xs w-full sm:w-56"
        />
      </div>

      {/* Resources Cards Grid */}
      {loading ? (
        <div className="py-20 text-center text-xs text-slate-400">Loading resources...</div>
      ) : resources.length === 0 ? (
        <div className="py-16 text-center text-xs text-slate-400 bg-white rounded-2xl border border-slate-200">
          No resources found for this filter. Be the first to upload!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {resources.map((r) => {
            const hasFlags = Object.keys(r.flags).length > 0;
            return (
              <div
                key={r.id}
                className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 uppercase border border-indigo-100">
                      {r.kind}
                    </span>

                    <div className="flex items-center gap-1 text-xs font-bold text-amber-600">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      <span>{r.avg || "5.0"}</span>
                      <span className="text-[10px] text-slate-400 font-normal">
                        ({r.ratingCount})
                      </span>
                    </div>
                  </div>

                  <h3 className="font-extrabold text-slate-900 text-sm mb-1 leading-snug">
                    {r.title}
                  </h3>

                  <div className="text-[11px] text-indigo-600 font-bold mb-2">
                    {r.subject} • {r.unit || "General Unit"}
                  </div>

                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed mb-3">
                    {r.description}
                  </p>

                  {/* Outdated / Flag warning if flagged by community */}
                  {hasFlags && (
                    <div className="p-2 bg-amber-50 rounded-lg border border-amber-200 text-[10px] text-amber-800 font-semibold mb-2 flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3 text-amber-600" />
                      <span>Flagged by peers: {Object.keys(r.flags).join(", ")}</span>
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-[10px] text-slate-400">
                    Uploaded by {r.uploader.name}
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setRatingResourceId(r.id)}
                      className="px-2.5 py-1 text-slate-600 hover:text-indigo-600 hover:bg-slate-100 rounded-lg font-semibold text-[11px]"
                    >
                      Rate / Flag
                    </button>
                    {r.url && (
                      <a
                        href={r.url}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px] flex items-center gap-1"
                      >
                        <span>Access</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* RATING & SELF-CLEANING FLAG MODAL (Feature #21) */}
      {ratingResourceId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-sm w-full shadow-2xl border border-slate-200 p-6 space-y-4">
            <h3 className="font-bold text-slate-900 text-base">Rate & Review Resource</h3>
            <form onSubmit={handleRateSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-2">
                  Usefulness Rating
                </label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button
                      type="button"
                      key={s}
                      onClick={() => setStars(s)}
                      className="p-1 focus:outline-none"
                    >
                      <Star
                        className={`w-6 h-6 ${
                          s <= stars ? "fill-amber-400 text-amber-400" : "text-slate-300"
                        }`}
                      />
                    </button>
                  ))}
                  <span className="text-xs font-bold text-slate-700 ml-2">{stars} / 5</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Community Quality Flag (Optional)
                </label>
                <select
                  value={flag}
                  onChange={(e) => setFlag(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-white"
                >
                  <option value="">No flag (resource is accurate)</option>
                  <option value="OUTDATED">Outdated Syllabus / Old Scheme</option>
                  <option value="INCORRECT">Incorrect Math / Factual Error</option>
                  <option value="DUPLICATE">Duplicate Upload</option>
                </select>
                <p className="text-[10px] text-slate-400 mt-1">
                  Heavily flagged resources automatically sink down in search results.
                </p>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRatingResourceId(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold bg-indigo-600 text-white rounded-xl"
                >
                  Save Feedback
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* UPLOAD MODAL */}
      {showUpload && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-200 p-6 space-y-4">
            <h3 className="font-bold text-slate-900 text-base">Share Academic Resource</h3>
            <form onSubmit={handleUploadSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. CPU Scheduling Formulas & Solved Numericals"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Type</label>
                  <select
                    value={kind}
                    onChange={(e) => setKind(e.target.value)}
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-white"
                  >
                    <option value="CHEATSHEET">Cheat Sheet</option>
                    <option value="NOTES">Notes</option>
                    <option value="PYQ">Previous Question Paper</option>
                    <option value="SLIDES">Slides</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Subject</label>
                  <input
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Unit / Chapter</label>
                <input
                  type="text"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Link / Drive URL</label>
                <input
                  type="url"
                  required
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Description</label>
                <textarea
                  rows={2}
                  value={desc}
                  onChange={(e) => setDesc(e.target.value)}
                  placeholder="What is covered in this document?"
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowUpload(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold bg-indigo-600 text-white rounded-xl"
                >
                  Upload
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
