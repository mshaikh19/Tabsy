import { useEffect, useState } from "react";
import AdminLayout from "../AdminLayout";
import { adminService } from "../../services";

const money = (n, currency = "INR") =>
  `${currency} ${Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
const num = (n) => Number(n || 0).toLocaleString("en-IN");

const SEVERITY = {
  critical: "bg-rose-600 text-white",
  high: "bg-rose-50 text-rose-700",
  medium: "bg-indigo-50 text-indigo-700",
  low: "bg-zinc-100 text-zinc-600",
};
const STATUS = {
  open: "bg-rose-50 text-rose-700",
  resolved: "bg-emerald-50 text-emerald-700",
};
const CATEGORY_LABEL = {
  split: "Split Non-Payment",
  conduct: "Harassment & Conduct",
  fraud: "Suspected Fraud",
  receipt: "Receipt Tampering",
};

const fmtDate = (d) => {
  if (!d) return "—";
  const date = new Date(d);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
};
const ago = (d) => {
  const mins = Math.max(1, Math.round((Date.now() - new Date(d).getTime()) / 60000));
  if (mins < 60) return `${mins}m ago`;
  if (mins < 1440) return `${Math.round(mins / 60)}h ago`;
  return `${Math.round(mins / 1440)}d ago`;
};

export default function Reports() {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [severity, setSeverity] = useState("all");
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [toast, setToast] = useState("");

  useEffect(() => {
    const t = setTimeout(() => { setSearch(searchInput.trim()); setPage(1); }, 300);
    return () => clearTimeout(t);
  }, [searchInput]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    adminService
      .reports({ search, filter, severity, page, limit: 4 })
      .then((d) => {
        if (!active) return;
        setData(d);
        setSelectedId((prev) => prev || d.items?.[0]?.id || null);
      })
      .catch((e) => { if (active) setError(e?.response?.data?.message || "Could not load reports."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [search, filter, severity, page]);

  const notify = (m) => { setToast(m); setTimeout(() => setToast(""), 3200); };
  const selected = data?.items?.find((r) => r.id === selectedId) || data?.items?.[0];
  const k = data?.kpis;

  const runAction = async (action) => {
    if (!selected) return;
    setBusy(action);
    try {
      const res = await adminService.reportAction(selected.id, action, note);
      notify(res?.message || "Done.");
      if (action === "resolve") {
        setNote("");
        setData(await adminService.reports({ search, filter, severity, page, limit: 4 }));
      }
    } catch (e) {
      notify(e?.response?.data?.message || "Action failed.");
    } finally {
      setBusy("");
    }
  };

  const batchResolve = async () => {
    setBusy("batch");
    try {
      const res = await adminService.batchResolveReports();
      notify(res?.message || "Batch resolved.");
      setData(await adminService.reports({ search, filter, severity, page, limit: 4 }));
    } catch (e) {
      notify(e?.response?.data?.message || "Batch resolve failed.");
    } finally {
      setBusy("");
    }
  };

  const exportCsv = () => {
    const rows = data?.items || [];
    const header = ["Ticket", "Subject", "Reporter", "Subject User", "Category", "Severity", "Status", "Created"];
    const body = rows.map((r) =>
      [r.code, r.subject, r.reporter, r.accused, CATEGORY_LABEL[r.category], r.severity, r.status, r.createdAt]
        .map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`)
        .join(","),
    );
    const blob = new Blob([[header.join(","), ...body].join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "tabsy-incident-report.csv";
    a.click();
    URL.revokeObjectURL(url);
    notify("Incident report exported.");
  };

  return (
    <AdminLayout>
      <div className="flex flex-col w-full">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6">
          <div className="flex flex-col">
            <div className="flex items-center gap-1 mb-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">Trust &amp; Safety</span>
              <span className="text-[11px] font-bold text-zinc-400">•</span>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Escalations &amp; Arbitration</span>
            </div>
            <h1 className="text-[32px] leading-10 font-extrabold tracking-tight text-[#18181B]">Reports &amp; Complaints</h1>
            <p className="text-sm text-zinc-500 mt-0.5 max-w-xl">
              Review reported user conduct, split fraud claims, non-payment grievances, and terms violations across live settlement pods.
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <button type="button" onClick={exportCsv} className="px-4 py-2.5 rounded-2xl bg-white text-zinc-800 text-sm font-semibold shadow-sm border border-[#EFECE6] hover:bg-zinc-50 transition-colors flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[18px] text-zinc-500">download</span>
              <span>Export Incident Report (CSV)</span>
            </button>
            <button type="button" onClick={batchResolve} disabled={!!busy} className="px-4 py-2.5 rounded-2xl bg-emerald-500 text-white text-sm font-semibold shadow-sm hover:bg-emerald-600 transition-all flex items-center gap-1.5 disabled:opacity-60">
              <span className="material-symbols-outlined text-[18px]">verified</span>
              <span>Batch Resolve Low Risk</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-[#EFECE6] flex flex-col justify-between">
            <div className="flex items-start justify-between mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">Open Grievances</span>
              <div className="w-10 h-10 rounded-2xl bg-rose-50 text-rose-700 flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]">gpp_maybe</span>
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-[32px] leading-9 font-extrabold text-zinc-900 tabular-nums">{num(k?.open)}</span>
              <span className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 text-[11px] font-bold">{k?.critical} critical</span>
            </div>
            <div className="mt-2 flex items-center gap-1.5 text-xs text-zinc-500">
              <span className="w-2 h-2 rounded-full bg-rose-500" />
              <span>Flagged for immediate triage</span>
            </div>
          </div>
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-[#EFECE6] flex flex-col justify-between">
            <div className="flex items-start justify-between mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">Avg Resolution Time</span>
              <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-700 flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]">timelapse</span>
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-[32px] leading-9 font-extrabold text-zinc-900 tabular-nums">{k?.avgHours || 0}h</span>
              <span className="px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-700 text-[11px] font-bold">Target &lt;6h</span>
            </div>
            <div className="mt-2 flex items-center gap-1.5 text-xs text-zinc-500">
              <span className="material-symbols-outlined text-[16px] text-emerald-600">trending_down</span>
              <span>P95 SLA met on {k?.sla} of cases</span>
            </div>
          </div>
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-[#EFECE6] flex flex-col justify-between">
            <div className="flex items-start justify-between mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">Escrow Dispute Amount</span>
              <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-700 flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]">balance</span>
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-[32px] leading-9 font-extrabold text-zinc-900 tabular-nums">{money(k?.escrow)}</span>
              <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[11px] font-bold">{k?.holds} holds</span>
            </div>
            <div className="mt-2 flex items-center gap-1.5 text-xs text-zinc-500">
              <span className="w-2 h-2 rounded-full bg-indigo-500" />
              <span>Secured via Tabsy Sentinel vault</span>
            </div>
          </div>
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-[#EFECE6] flex flex-col justify-between">
            <div className="flex items-start justify-between mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">Auto-Arbitration Rate</span>
              <div className="w-10 h-10 rounded-2xl bg-zinc-100 text-emerald-600 flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]">smart_toy</span>
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-[32px] leading-9 font-extrabold text-zinc-900 tabular-nums">{k?.autoRate}</span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold">AI triage pass</span>
            </div>
            <div className="mt-2 flex items-center gap-1.5 text-xs text-zinc-500">
              <span className="material-symbols-outlined text-[16px] text-emerald-600">verified_user</span>
              <span>Zero false positives reported</span>
            </div>
          </div>
        </div>

        {error && <div className="mb-4 px-4 py-3 rounded-xl bg-rose-50 text-rose-700 text-sm font-semibold">{error}</div>}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 flex flex-col gap-4">
            <div className="bg-white rounded-3xl p-4 shadow-sm border border-[#EFECE6] flex flex-col gap-2">
              <div className="relative w-full">
                <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500 text-[20px]">search</span>
                <input
                  className="w-full pl-11 pr-4 py-2.5 bg-zinc-50 rounded-2xl text-zinc-900 placeholder:text-zinc-500 text-sm focus:outline-none"
                  placeholder="Search by Ticket ID, Reporter, Subject, or Group Pod..."
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                />
              </div>
              <div className="flex flex-wrap items-center gap-1.5 pb-1 pt-0.5">
                {(data?.filters || []).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => { setFilter(f.id); setPage(1); }}
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-bold uppercase whitespace-nowrap shadow-sm transition-all ${
                      filter === f.id ? "bg-emerald-500 text-white" : "bg-zinc-50 text-zinc-500 hover:bg-zinc-100"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-[11px] font-bold uppercase text-zinc-500 mr-1">Severity:</span>
                {(data?.severities || []).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => { setSeverity(s.id); setPage(1); }}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold uppercase transition-all ${
                      severity === s.id ? SEVERITY[s.id] : "bg-zinc-50 text-zinc-500 hover:bg-zinc-100"
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              {loading && <div className="bg-white rounded-3xl p-4 shadow-sm border border-[#EFECE6] text-sm text-zinc-500">Loading reports...</div>}
              {!loading && (data?.items?.length || 0) === 0 && (
                <div className="bg-white rounded-3xl p-4 shadow-sm border border-[#EFECE6] text-sm text-zinc-500">No reports match this view.</div>
              )}
              {data?.items?.map((r) => (
                <div
                  key={r.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedId(r.id)}
                  onKeyDown={(e) => { if (e.key === "Enter") setSelectedId(r.id); }}
                  className={`bg-white rounded-3xl p-4 cursor-pointer transition-all border border-[#EFECE6] ${
                    selected?.id === r.id ? "shadow-md ring-1 ring-emerald-200" : "shadow-sm hover:shadow-md"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-1">
          <div className="flex items-center gap-2 shrink-0">
                      <span className="px-2.5 py-1 rounded-xl bg-zinc-100 text-indigo-700 text-[11px] font-bold">TICKET #{r.code}</span>
                      <span className={`px-2.5 py-1 rounded-xl text-[11px] font-bold ${SEVERITY[r.severity]}`}>{r.severity.toUpperCase()}</span>
                      <span className="text-[11px] font-semibold uppercase text-zinc-500">{CATEGORY_LABEL[r.category]}</span>
                    </div>
                    <span className="text-xs text-zinc-500 whitespace-nowrap">{ago(r.createdAt)}</span>
                  </div>
                  <div className="p-2 rounded-2xl bg-zinc-50 my-2">
                    <div className="flex items-center gap-2 flex-wrap text-sm text-zinc-900 mb-1">
                      <span className="text-emerald-600 font-semibold">{r.reporter}</span>
                      <span className="text-xs text-zinc-500">reported</span>
                      <span className="text-rose-600 font-semibold">{r.accused}</span>
                      <span className="text-xs text-zinc-500">in</span>
                      <span className="px-2 py-0.5 rounded-lg bg-white text-xs font-semibold">{r.group}</span>
                    </div>
                    <p className="text-sm text-zinc-500">{r.description}</p>
                  </div>
                  <div className="flex items-center justify-between pt-1 mt-1">
                    <div className="flex items-center gap-2">
          <div className="flex flex-col min-w-0">
                        <span className="text-[11px] font-bold uppercase text-zinc-500">Disputed Amount</span>
                        <span className="text-[18px] font-bold text-zinc-900">{money(r.amount)}</span>
                      </div>
                      <span className="px-2 py-1 rounded-lg bg-zinc-100 text-zinc-600 text-[11px] font-bold">
                        {r.status === "open" ? "Open Case" : "Resolved"}
                      </span>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-[11px] font-bold ${STATUS[r.status]}`}>
                      {r.status === "open" ? "Under Investigation" : "Resolved"}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between p-4 bg-white rounded-3xl shadow-sm border border-[#EFECE6]">
              <span className="text-xs text-zinc-500">
                Showing <span className="font-semibold text-zinc-900">{data?.items?.length || 0}</span> of <span className="font-semibold text-zinc-900">{data?.total || 0}</span> open cases
              </span>
              <div className="flex items-center gap-1">
                <button type="button" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1} className="w-8 h-8 rounded-xl bg-zinc-100 text-zinc-600 hover:bg-zinc-200 flex items-center justify-center disabled:opacity-40">
                  <span className="material-symbols-outlined text-[18px]">chevron_left</span>
                </button>
                <button type="button" className="w-8 h-8 rounded-xl bg-emerald-500 text-white text-[11px] font-bold">{page}</button>
                <button type="button" onClick={() => setPage((p) => Math.min(data?.pages || 1, p + 1))} disabled={page >= (data?.pages || 1)} className="w-8 h-8 rounded-xl bg-zinc-100 text-zinc-600 hover:bg-zinc-200 flex items-center justify-center disabled:opacity-40">
                  <span className="material-symbols-outlined text-[18px]">chevron_right</span>
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col gap-4">
            {selected ? (
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-[#EFECE6] flex flex-col gap-4">
              <div className="flex items-center justify-between pb-2">
                <div className="flex flex-col">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">Active Inspection</span>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[16px] font-bold text-zinc-900">Arbitration Desk • #{selected?.code || "—"}</span>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 text-[11px] font-bold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                  {selected?.status === "open" ? "Active Lockout" : "Resolved"}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div className="p-2 rounded-2xl bg-zinc-50 flex flex-col gap-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase text-zinc-500">Reporter</span>
                    <span className="px-1.5 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-[10px] font-bold">Verified KYC</span>
                  </div>
                  <span className="text-sm font-bold text-zinc-900">{selected?.reporter || "—"}</span>
                  <div className="flex flex-col gap-0.5 text-xs text-zinc-500 mt-1">
                    <div className="flex justify-between"><span>Trust Score:</span><span className="font-semibold text-emerald-600">0.99</span></div>
                    <div className="flex justify-between"><span>Tier Level:</span><span className="font-semibold text-zinc-900">Tier 3</span></div>
                    <div className="flex justify-between"><span>History:</span><span className="font-semibold text-zinc-900">Active</span></div>
                  </div>
                </div>
                <div className="p-2 rounded-2xl bg-rose-50/40 flex flex-col gap-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase text-rose-700">Subject</span>
                    <span className="px-1.5 py-0.5 rounded-md bg-rose-600 text-white text-[10px] font-bold">High Risk</span>
                  </div>
                  <span className="text-sm font-bold text-zinc-900">{selected?.accused || "—"}</span>
                  <div className="flex flex-col gap-0.5 text-xs text-zinc-500 mt-1">
                    <div className="flex justify-between"><span>Risk Index:</span><span className="font-semibold text-rose-600">0.68</span></div>
                    <div className="flex justify-between"><span>Prior Flags:</span><span className="font-semibold text-rose-600">Review</span></div>
                    <div className="flex justify-between"><span>Payout Status:</span><span className="font-semibold text-rose-600">Frozen</span></div>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">Immutable Audit Trail &amp; Telemetry</span>
                <div className="p-2 rounded-2xl bg-zinc-50 flex flex-col gap-2">
                  <div className="flex items-start gap-2">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                    <div className="flex flex-col min-w-0 flex-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-zinc-900">Report Created</span>
                        <span className="text-[10px] text-zinc-500">{fmtDate(selected?.createdAt)}</span>
                      </div>
                      <p className="text-xs text-zinc-500">{selected?.subject}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="w-2 h-2 rounded-full bg-indigo-500 mt-1.5 shrink-0" />
                    <div className="flex flex-col min-w-0 flex-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-zinc-900">Reporter Statement</span>
                        <span className="text-[10px] text-zinc-500">Logged</span>
                      </div>
                      <p className="text-xs text-zinc-500">{selected?.description}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${selected?.status === "resolved" ? "bg-emerald-500" : "bg-rose-500"}`} />
                    <div className="flex flex-col min-w-0 flex-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-zinc-900">Sentinel Status</span>
                        <span className="text-[10px] text-zinc-500">{selected?.status === "resolved" ? "Resolved" : "Active"}</span>
                      </div>
                      <p className="text-xs text-zinc-500">
                        {selected?.status === "resolved" ? "Case resolved and audit stamped." : "Case open. Escrow and rails under review."}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-1 pt-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">Arbitration Decisions</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button type="button" disabled={!!busy} onClick={() => runAction("resolve")} className="p-3 rounded-2xl bg-emerald-500 text-white flex items-center justify-center gap-2 hover:bg-emerald-600 transition-all text-sm font-semibold shadow-sm disabled:opacity-60">
                    <span className="material-symbols-outlined text-[18px]">currency_exchange</span>
                    <span>Enforce Escrow Clawback</span>
                  </button>
                  <button type="button" disabled={!!busy} onClick={() => runAction("warn")} className="p-3 rounded-2xl bg-zinc-100 text-zinc-800 flex items-center justify-center gap-2 hover:bg-zinc-200 transition-all text-sm font-semibold shadow-sm disabled:opacity-60">
                    <span className="material-symbols-outlined text-[18px]">warning</span>
                    <span>Issue Formal Warning</span>
                  </button>
                  <button type="button" disabled={!!busy} onClick={() => runAction("mediation")} className="p-3 rounded-2xl bg-indigo-50 text-indigo-700 flex items-center justify-center gap-2 hover:bg-indigo-100 transition-all text-sm font-semibold shadow-sm disabled:opacity-60">
                    <span className="material-symbols-outlined text-[18px]">forum</span>
                    <span>Request Mediation</span>
                  </button>
                  <button type="button" disabled={!!busy} onClick={() => runAction("freeze")} className="p-3 rounded-2xl bg-rose-600 text-white flex items-center justify-center gap-2 hover:bg-rose-700 transition-all text-sm font-semibold shadow-sm disabled:opacity-60">
                    <span className="material-symbols-outlined text-[18px]">block</span>
                    <span>Freeze Account</span>
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-1 pt-1">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase text-zinc-500">Internal SRE Resolution Note</span>
                  <span className="text-[10px] font-bold uppercase text-zinc-500">SOC2 Compliant Audit Log</span>
                </div>
                <textarea
                  className="w-full p-2 bg-zinc-50 rounded-2xl text-zinc-900 placeholder:text-zinc-500 text-sm focus:outline-none resize-none"
                  placeholder="Document rationale, verified transaction hash, or bilateral agreement terms for compliance log..."
                  rows={3}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
                <div className="flex justify-end pt-1">
                  <button type="button" disabled={!!busy} onClick={() => runAction("note")} className="px-4 py-2 rounded-xl bg-zinc-100 text-zinc-800 hover:bg-zinc-200 transition-colors text-xs font-semibold flex items-center gap-1.5 shadow-sm disabled:opacity-60">
                    <span className="material-symbols-outlined text-[16px]">fingerprint</span>
                    <span>Save SRE Audit Stamp</span>
                  </button>
                </div>
              </div>

              {toast && <div className="px-3 py-2 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold">{toast}</div>}
            </div>
            ) : (
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-[#EFECE6] flex flex-col items-center justify-center gap-2 py-16 text-center">
                <span className="w-14 h-14 rounded-2xl bg-zinc-100 text-zinc-400 flex items-center justify-center">
                  <span className="material-symbols-outlined text-[28px]">verified_user</span>
                </span>
                <span className="text-[16px] font-bold text-zinc-900">No active inspection</span>
                <span className="text-sm text-zinc-500 max-w-xs">Select a report from the feed to open the arbitration desk.</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}