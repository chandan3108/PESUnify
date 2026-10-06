import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../lib/api.js";
import {
  Award,
  Shield,
  Upload,
  Paperclip,
  X,
  ArrowLeft,
  FileText,
  Building,
  CheckCircle2,
} from "lucide-react";

export const CreateClub: React.FC = () => {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [tagline, setTagline] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<
    "TECH" | "CULTURAL" | "SPORTS" | "SOCIAL" | "LITERARY" | "ENTREPRENEURSHIP"
  >("TECH");
  const [campus, setCampus] = useState<"RR" | "EC" | "ALL">("RR");
  const [facultyName, setFacultyName] = useState("");
  const [facultyEmail, setFacultyEmail] = useState("");
  const [instagram, setInstagram] = useState("");
  const [website, setWebsite] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [coverUrl, setCoverUrl] = useState("");
  const [accentColor, setAccentColor] = useState("#4f46e5");

  // Proof files for verification
  const [proofUrls, setProofUrls] = useState<string[]>([]);
  const [uploadingProof, setUploadingProof] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Auto-slugify when name changes if slug wasn't manually edited
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setName(val);
    const generated = val
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    setSlug(generated);
  };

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
    if (!name.trim() || !slug.trim()) {
      alert("Please provide both club name and a unique slug handle.");
      return;
    }
    setSubmitting(true);
    try {
      const club = await api<any>("/clubs", {
        method: "POST",
        body: JSON.stringify({
          name: name.trim(),
          slug: slug.trim(),
          tagline: tagline.trim(),
          description: description.trim(),
          category,
          campus,
          facultyName: facultyName.trim() || null,
          facultyEmail: facultyEmail.trim() || null,
          instagram: instagram.trim() || null,
          website: website.trim() || null,
          logoUrl: logoUrl.trim() || null,
          coverUrl: coverUrl.trim() || null,
          accentColor,
          proofUrls,
        }),
      });

      if (club.verified) {
        alert("Club successfully registered and verified!");
      } else {
        alert(
          "Club registered! Your application has been routed to the Moderator Desk with your attached proofs for official verification."
        );
      }
      navigate(`/clubs/${club.slug}`);
    } catch (err: any) {
      alert(err?.message || "Failed to register club");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-20 animate-in fade-in duration-300">
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate("/clubs")}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Clubs Directory
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Club Details */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-4 text-xs">
          <div className="space-y-1">
            <h1 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
              <Award className="w-5 h-5 text-indigo-600" />
              Register an On-Campus Club or Society
            </h1>
            <p className="text-slate-500">
              Submit your club profile and charter. Provide faculty authorization proofs for the moderator verification desk.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Club Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={handleNameChange}
                placeholder="e.g. Distributed Computing Society"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 font-bold focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Slug / Handle</label>
              <div className="flex items-center rounded-xl border border-slate-200 px-3 py-2 bg-slate-50">
                <span className="text-slate-400 font-bold mr-1">/clubs/</span>
                <input
                  type="text"
                  required
                  value={slug}
                  onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
                  placeholder="dcs-pesu"
                  className="w-full bg-transparent font-bold focus:outline-none text-slate-900"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 font-bold"
              >
                <option value="TECH">Technical</option>
                <option value="CULTURAL">Cultural & Arts</option>
                <option value="SPORTS">Sports</option>
                <option value="SOCIAL">Social & Community</option>
                <option value="LITERARY">Literary & Quizzing</option>
                <option value="ENTREPRENEURSHIP">Entrepreneurship</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Campus</label>
              <select
                value={campus}
                onChange={(e) => setCampus(e.target.value as any)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 font-bold"
              >
                <option value="RR">Ring Road Campus (RR)</option>
                <option value="EC">Electronic City Campus (EC)</option>
                <option value="ALL">All Campuses</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Tagline</label>
            <input
              type="text"
              required
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              placeholder="e.g. Advancing systems engineering and distributed consensus on campus"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 font-medium focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Full Description</label>
            <textarea
              required
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Mission, domain structure, annual fests, and regular activities..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 font-medium focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        {/* Faculty Advisor & Verification Proof */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-4 text-xs">
          <div className="space-y-1">
            <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <Shield className="w-4 h-4 text-emerald-600" />
              Official Recognition & Verification Proof
            </h2>
            <p className="text-slate-500">
              Attach faculty authorization letters or department approval letters for verification badge.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Faculty Advisor Name</label>
              <input
                type="text"
                value={facultyName}
                onChange={(e) => setFacultyName(e.target.value)}
                placeholder="e.g. Dr. Ramesh Kumar"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 font-medium focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Faculty Advisor PES Email</label>
              <input
                type="email"
                value={facultyEmail}
                onChange={(e) => setFacultyEmail(e.target.value)}
                placeholder="e.g. rameshk@pesu.pes.edu"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 font-medium focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Proof Upload */}
          <div className="space-y-2 pt-2">
            <label className="block font-bold text-slate-700">Proof Documents (PDF / Images)</label>
            <div className="border border-dashed border-slate-300 rounded-2xl p-4 text-center bg-slate-50 hover:bg-slate-100/60 transition-colors">
              <input
                type="file"
                multiple
                accept="image/*,application/pdf"
                id="club-proof-upload"
                onChange={handleProofUpload}
                disabled={uploadingProof}
                className="hidden"
              />
              <label
                htmlFor="club-proof-upload"
                className="cursor-pointer flex flex-col items-center justify-center gap-1.5"
              >
                <Upload className="w-5 h-5 text-slate-400" />
                <span className="font-bold text-indigo-600">
                  {uploadingProof ? "Uploading proofs..." : "Click to attach authorization letter"}
                </span>
                <span className="text-[11px] text-slate-400">PDF, PNG, JPG accepted</span>
              </label>
            </div>

            {proofUrls.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-2">
                {proofUrls.map((url, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 border border-slate-200 text-slate-700 text-[11px] font-bold"
                  >
                    <Paperclip className="w-3.5 h-3.5 text-slate-500" />
                    <span>Proof Attachment #{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() => setProofUrls(proofUrls.filter((_, i) => i !== idx))}
                      className="text-slate-400 hover:text-slate-600 ml-1"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Media & Brand */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-4 text-xs">
          <h2 className="text-sm font-extrabold text-slate-900">Brand Identity & Socials</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Logo Image URL</label>
              <input
                type="url"
                value={logoUrl}
                onChange={(e) => setLogoUrl(e.target.value)}
                placeholder="https://..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 font-medium"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Cover Image URL</label>
              <input
                type="url"
                value={coverUrl}
                onChange={(e) => setCoverUrl(e.target.value)}
                placeholder="https://..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 font-medium"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Official Website</label>
              <input
                type="url"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://dcs.pes.edu"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 font-medium"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Instagram URL</label>
              <input
                type="url"
                value={instagram}
                onChange={(e) => setInstagram(e.target.value)}
                placeholder="https://instagram.com/dcs_pesu"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 font-medium"
              />
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate("/clubs")}
            className="px-5 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md shadow-indigo-200 transition-all disabled:opacity-50"
          >
            {submitting ? "Submitting..." : "Submit Club Registration"}
          </button>
        </div>
      </form>
    </div>
  );
};
