import { useEffect, useState } from "react";
import AppLayout from "../../components/layout/AppLayout";
import { groupService, reportService } from "../../services";

const CATEGORIES = [
  { id: "split", label: "Split Non-Payment", icon: "payments" },
  { id: "conduct", label: "Harassment & Conduct", icon: "report" },
  { id: "fraud", label: "Suspected Fraud", icon: "gpp_maybe" },
  { id: "receipt", label: "Receipt Tampering", icon: "receipt_long" },
  { id: "support", label: "Support Request", icon: "support_agent" },
  { id: "other", label: "Other Incident", icon: "flag" },
];

const fmtDate = (d) => {
  if (!d) return "—";
  const date = new Date(d);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
};

export default function ReportIncident() {
  const [groups, setGroups] = useState([]);
  const [members, setMembers] = useState([]);
  const [groupId, setGroupId] = useState("");
  const [accused, setAccused] = useState("");
  const [category, setCategory] = useState("other");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [mine, setMine] = useState([]);

  const loadMine = () => {
    reportService.mine().then(setMine).catch(() => setMine([]));
  };

  useEffect(() => {
    groupService.list().then(setGroups).catch(() => setGroups([]));
    loadMine();
  }, []);

  useEffect(() => {
    if (!groupId) { setMembers([]); setAccused(""); return; }
    let active = true;
    groupService.members(groupId)
      .then((ms) => { if (active) setMembers(Array.isArray(ms) ? ms : []); })
      .catch(() => { if (active) setMembers([]); });
    return () => { active = false; };
  }, [groupId]);

  const notify = (m) => { setToast(m); setTimeout(() => setToast(""), 3200); };

  const submit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      setError("Add a title and describe what happened.");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      await reportService.create({
        title: title.trim(),
        description: description.trim(),
        category,
        groupId: groupId || null,
        accused: accused || null,
      });
      setTitle("");
      setDescription("");
      setCategory("other");
      setGroupId("");
      setAccused("");
      notify("Report submitted. Our Trust & Safety team will review it.");
      loadMine();
    } catch (err) {
      setError(err?.response?.data?.message || "Could not submit the report.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppLayout>
      <div className="bg-[#FAF8F5] min-h-screen p-4 sm:p-6 lg:p-8">
        <div className="max-w-5xl mx-auto flex flex-col gap-6">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">Trust &amp; Safety</span>
            </div>
            <h1 className="text-[32px] leading-10 font-extrabold tracking-tight text-[#18181B]">Report an Incident</h1>
            <p className="text-sm text-zinc-500 max-w-xl">
              Tell us what happened. Reports are reviewed by our Trust &amp; Safety team and may result in account action.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            <form onSubmit={submit} className="lg:col-span-2 bg-white rounded-3xl border border-[#EFECE6] p-6 shadow-sm flex flex-col gap-4">
              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1.5">Category</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {CATEGORIES.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setCategory(c.id)}
                      className={`flex items-center gap-2 p-2.5 rounded-xl text-sm transition-all ${
                        category === c.id ? "bg-emerald-50 text-emerald-700 font-semibold" : "bg-zinc-50 text-zinc-600 hover:bg-zinc-100"
                      }`}
                    >
                      <span className="material-symbols-outlined text-[18px]">{c.icon}</span>
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1.5">Title</label>
                <input
                  className="w-full bg-zinc-50 rounded-xl px-3 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="Short summary of the incident"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-700 mb-1.5">What happened?</label>
                <textarea
                  className="w-full bg-zinc-50 rounded-xl px-3 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
                  placeholder="Include names, amounts, dates, and any receipt or settlement details."
                  rows={5}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1.5">Group (optional)</label>
                  <select
                    className="w-full bg-zinc-50 rounded-xl px-3 py-2.5 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    value={groupId}
                    onChange={(e) => setGroupId(e.target.value)}
                  >
                    <option value="">No group</option>
                    {groups.map((g) => (
                      <option key={g._id} value={g._id}>{g.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-700 mb-1.5">Person involved (optional)</label>
                  <select
                    className="w-full bg-zinc-50 rounded-xl px-3 py-2.5 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    value={accused}
                    onChange={(e) => setAccused(e.target.value)}
                    disabled={!groupId}
                  >
                    <option value="">Not specified</option>
                    {members.map((m) => (
                      <option key={m.id} value={m.id}>{m.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {error && <div className="px-3 py-2 rounded-xl bg-rose-50 text-rose-700 text-sm font-semibold">{error}</div>}
              {toast && <div className="px-3 py-2 rounded-xl bg-emerald-50 text-emerald-700 text-sm font-semibold">{toast}</div>}

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 rounded-xl bg-emerald-500 text-white text-sm font-semibold shadow-sm hover:bg-emerald-600 transition-all disabled:opacity-60 flex items-center gap-2"
                >
                  <span className="material-symbols-outlined text-[18px]">verified</span>
                  <span>{submitting ? "Submitting..." : "Submit Report"}</span>
                </button>
              </div>
            </form>

            <div className="bg-white rounded-3xl border border-[#EFECE6] p-6 shadow-sm flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h2 className="text-[20px] leading-7 font-semibold text-zinc-900">My Reports</h2>
                <span className="px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-500 text-[11px] font-bold">{mine.length}</span>
              </div>
              {mine.length === 0 && <p className="text-sm text-zinc-500">You have not submitted any reports.</p>}
              <div className="flex flex-col gap-2">
                {mine.map((r) => (
                  <div key={r._id} className="p-3 rounded-xl bg-zinc-50 flex flex-col gap-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-zinc-900 truncate">{r.title}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${r.status === "open" ? "bg-amber-50 text-amber-700" : "bg-emerald-50 text-emerald-700"}`}>{r.status}</span>
                    </div>
                    <span className="text-[11px] text-zinc-500">{fmtDate(r.createdAt)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}