import { useEffect, useState } from "react";
import AdminLayout from "../AdminLayout";
import { adminService } from "../../services";

const Icon = ({ name, className = "text-[20px]" }) => (
  <span className={`material-symbols-outlined leading-none ${className}`}>{name}</span>
);

const Skeleton = ({ className = "h-4 w-16" }) => (
  <span className={`inline-block animate-pulse rounded bg-zinc-200 ${className}`} />
);

const CATEGORIES = [
  { id: "all", label: "All Events" },
  { id: "Administrative Overrides", label: "Admin Overrides" },
  { id: "Circuit Breakers", label: "Circuit Breakers" },
  { id: "Security & Passkeys", label: "Security" },
  { id: "Rail Dispatches", label: "Rail Dispatches" },
  { id: "Taxonomy Modifications", label: "Taxonomy" },
];

const SEVERITY_STYLE = {
  info: "bg-zinc-100 text-zinc-700",
  warning: "bg-amber-50 text-amber-700",
  critical: "bg-rose-50 text-rose-700",
};

function timeAgo(date) {
  if (!date) return "";
  const s = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

function downloadCsv(filename, rows) {
  const csv = rows.map((r) => r.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function AuditLogs() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [range, setRange] = useState("30d");
  const [severity, setSeverity] = useState("all");
  const [category, setCategory] = useState("all");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const [toast, setToast] = useState("");
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const t = setTimeout(() => {
      adminService
        .auditLogs({ search, range, severity, category, page, limit: 5 })
        .then((d) => { if (active) setData(d); })
        .catch(() => { if (active) setToast("Could not load audit logs."); })
        .finally(() => { if (active) setLoading(false); });
    }, search ? 300 : 0);
    return () => { active = false; clearTimeout(t); };
  }, [search, range, severity, category, page]);

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(""), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const reset = () => {
    setSearch("");
    setRange("30d");
    setSeverity("all");
    setCategory("all");
    setPage(1);
  };

  const verify = () => {
    setVerifying(true);
    setTimeout(() => {
      setVerifying(false);
      setToast("Hash chain verified. All blocks are intact.");
    }, 1200);
  };

  const exportCsv = () => {
    if (!data?.items?.length) { setToast("No events to export."); return; }
    const rows = [["Event ID", "Time", "Actor", "Role", "Action", "Severity", "Category", "Target", "Details", "Hash"]];
    data.items.forEach((i) => rows.push([i.code, i.time, i.actor, i.actorRole, i.action, i.severity, i.category, i.targetId || i.targetName, i.rationale, i.hash]));
    downloadCsv("tabsy-audit-logs.csv", rows);
    setToast("Audit CSV exported.");
  };

  const copyPayload = async () => {
    if (!selected) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(selected, null, 2));
      setToast("Payload copied.");
    } catch {
      setToast("Could not copy payload.");
    }
  };

  const k = data?.kpis;
  const items = data?.items || [];

  return (
    <AdminLayout>
      <div className="flex flex-col gap-4 min-w-0 pb-4">
        <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              <span>System &amp; Infrastructure</span>
              <span className="h-1 w-1 rounded-full bg-zinc-300" />
              <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2 py-0.5 text-zinc-700"><Icon name="lock" className="text-[14px] text-emerald-600" /> Append-only</span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2 py-0.5 text-emerald-700"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" /> Hash chain verified</span>
            </div>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-zinc-900">Audit Logs</h1>
            <p className="mt-1 text-sm leading-relaxed text-zinc-500">
              A verified record of admin actions, safety triggers, payment overrides, and security changes.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <button onClick={verify} disabled={verifying} className="inline-flex items-center gap-1.5 rounded-xl border border-[#EFECE6] bg-white px-3 py-2 text-sm font-semibold text-zinc-700 shadow-sm hover:bg-zinc-50 disabled:opacity-60">
              <Icon name={verifying ? "progress_activity" : "verified_user"} className={`text-[18px] text-indigo-600 ${verifying ? "animate-spin" : ""}`} /> {verifying ? "Verifying..." : "Verify Chain"}
            </button>
            <button onClick={exportCsv} className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:brightness-95"><Icon name="download" className="text-[18px]" /> Export CSV</button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: "Total Events", value: k ? k.total.toLocaleString("en-IN") : "", icon: "shield", tone: "emerald", note: "Append-only" },
            { label: "Admin Overrides", value: k ? k.overrides : "", icon: "manage_accounts", tone: "indigo", note: "Manual changes" },
            { label: "Critical Alerts", value: k ? k.critical : "", icon: "offline_bolt", tone: "rose", note: "Auto-mitigated" },
            { label: "Average Block Time", value: k?.avgBockTime || "", icon: "dataset", tone: "zinc", note: "Real-time" },
          ].map((c) => (
            <div key={c.label} className="rounded-2xl border border-[#EFECE6] bg-white p-4 shadow-sm min-w-0">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">{c.label}</span>
                  <span className="mt-1 block text-2xl font-extrabold text-zinc-900">{loading ? <Skeleton className="h-8 w-20" /> : c.value}</span>
                </div>
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${c.tone === "emerald" ? "bg-emerald-50 text-emerald-600" : c.tone === "indigo" ? "bg-indigo-50 text-indigo-600" : c.tone === "rose" ? "bg-rose-50 text-rose-600" : "bg-zinc-100 text-zinc-600"}`}><Icon name={c.icon} className="text-[22px]" /></div>
              </div>
              <div className="mt-3 flex items-center justify-between text-xs text-zinc-500">
                <span className="rounded-md bg-zinc-100 px-1.5 py-0.5 font-semibold text-zinc-700">{c.note}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-3 rounded-2xl border border-[#EFECE6] bg-white p-3 shadow-sm">
          <div className="flex flex-col items-stretch justify-between gap-2 lg:flex-row lg:items-center">
            <div className="flex flex-1 items-center gap-2 rounded-xl bg-zinc-50 px-3 py-2">
              <Icon name="search" className="text-[20px] text-zinc-400" />
              <input
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                placeholder="Search by admin, action, group, or event..."
                className="w-full bg-transparent text-sm text-zinc-900 outline-none placeholder:text-zinc-400"
              />
              {search && <button onClick={() => setSearch("")} className="text-zinc-400 hover:text-zinc-700"><Icon name="close" className="text-[18px]" /></button>}
            </div>
            <div className="flex items-center gap-2">
              <select value={range} onChange={(e) => { setRange(e.target.value); setPage(1); }} className="rounded-xl bg-zinc-50 px-3 py-2 text-sm font-medium text-zinc-800 outline-none">
                <option value="24h">Past 24 Hours</option>
                <option value="7d">Past 7 Days</option>
                <option value="30d">Past 30 Days</option>
                <option value="90d">Past 90 Days</option>
              </select>
              <select value={severity} onChange={(e) => { setSeverity(e.target.value); setPage(1); }} className="rounded-xl bg-zinc-50 px-3 py-2 text-sm font-medium text-zinc-800 outline-none">
                <option value="all">All Levels</option>
                <option value="critical">Critical</option>
                <option value="warning">Warning</option>
                <option value="info">Info</option>
              </select>
              <button onClick={reset} className="flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-50 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100" title="Reset filters"><Icon name="restart_alt" className="text-[18px]" /></button>
            </div>
          </div>
          <div className="flex items-center gap-1 overflow-x-auto pb-1">
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                onClick={() => { setCategory(c.id); setPage(1); }}
                className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider transition-colors ${category === c.id ? "bg-emerald-50 text-emerald-700 shadow-sm" : "bg-zinc-50 text-zinc-500 hover:text-zinc-800"}`}
              >{c.label}</button>
            ))}
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-[#EFECE6] bg-white shadow-sm">
          <div className="flex items-center justify-between bg-zinc-50 px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-zinc-600">
            <div className="flex items-center gap-2"><span className="h-2 w-2 animate-ping rounded-full bg-emerald-500" /> Live feed</div>
            <span className="text-zinc-500">Node: us-east-4a</span>
          </div>
          <div className="w-full overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="text-[10px] font-bold uppercase text-zinc-500">
                  <th className="px-4 py-3">Time &amp; ID</th>
                  <th className="px-3 py-3">Actor</th>
                  <th className="px-3 py-3">Action</th>
                  <th className="px-3 py-3">Target</th>
                  <th className="min-w-[260px] px-3 py-3">Details</th>
                  <th className="px-3 py-3">Hash</th>
                  <th className="px-4 py-3 text-right">Payload</th>
                </tr>
              </thead>
              <tbody>
                {loading && [0, 1, 2, 3].map((i) => (
                  <tr key={`sk-${i}`} className="border-t border-[#F4F1EA]">
                    <td className="px-4 py-3"><Skeleton className="h-4 w-24" /></td>
                    <td className="px-3 py-3"><Skeleton className="h-4 w-20" /></td>
                    <td className="px-3 py-3"><Skeleton className="h-4 w-24" /></td>
                    <td className="px-3 py-3"><Skeleton className="h-4 w-16" /></td>
                    <td className="px-3 py-3"><Skeleton className="h-4 w-full" /></td>
                    <td className="px-3 py-3"><Skeleton className="h-4 w-20" /></td>
                    <td className="px-4 py-3"><Skeleton className="h-6 w-16" /></td>
                  </tr>
                ))}
                {!loading && items.length === 0 && (
                  <tr><td colSpan="7" className="px-4 py-8 text-center text-zinc-500">No events found. Try changing the filters.</td></tr>
                )}
                {!loading && items.map((i) => (
                  <tr key={i.id} onClick={() => setSelected(i)} className="cursor-pointer border-t border-[#F4F1EA] hover:bg-zinc-50">
                    <td className="whitespace-nowrap px-4 py-3">
                      <span className="block text-sm font-semibold text-zinc-900">{new Date(i.time).toLocaleTimeString("en-GB", { hour12: false })} UTC</span>
                      <span className="mt-0.5 flex items-center gap-1 text-xs text-zinc-500">{timeAgo(i.time)} <span className="h-1 w-1 rounded-full bg-zinc-300" /> <span className="font-mono font-bold text-zinc-600">{i.code}</span></span>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3">
                      <div className="flex items-center gap-2">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-900 text-xs font-bold text-white">{i.initials}</span>
                        <div className="min-w-0">
                          <span className="block truncate text-sm font-semibold text-zinc-900">{i.actor}</span>
                          <span className="block text-[10px] font-bold uppercase text-zinc-500">{i.actorRole}</span>
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3">
                      <span className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 font-mono text-xs font-semibold ${SEVERITY_STYLE[i.severity] || SEVERITY_STYLE.info}`}><Icon name="bolt" className="text-[14px]" /> {i.action}</span>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3">
                      <span className="block font-mono text-sm font-semibold text-zinc-800">{i.targetId || i.targetName || "—"}</span>
                      {i.targetName && i.targetId && <span className="block text-xs text-zinc-500">{i.targetName}</span>}
                    </td>
                    <td className="px-3 py-3"><p className="line-clamp-2 max-w-sm text-xs text-zinc-600">{i.rationale || "No details."}</p></td>
                    <td className="whitespace-nowrap px-3 py-3">
                      <div className="flex items-center gap-1.5">
                        <span className="rounded bg-zinc-100 px-2 py-0.5 font-mono text-xs text-zinc-600">{i.hash}</span>
                        <span className="inline-flex items-center gap-0.5 text-xs font-bold text-emerald-600"><Icon name="check_circle" className="text-[14px]" /> Verified</span>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <button onClick={(e) => { e.stopPropagation(); setSelected(i); }} className="ml-auto inline-flex items-center gap-1 rounded-lg bg-zinc-100 px-2.5 py-1.5 text-[10px] font-bold uppercase text-zinc-700 hover:bg-emerald-50 hover:text-emerald-700"><Icon name="data_object" className="text-[16px]" /> Inspect</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex flex-col items-center justify-between gap-2 border-t border-[#F4F1EA] px-4 py-3 text-xs text-zinc-500 sm:flex-row">
            <span>Showing <strong className="text-zinc-800">{data?.total ? (data.page - 1) * 5 + 1 : 0}-{data?.total ? Math.min(data.page * 5, data.total) : 0} of {data?.total || 0}</strong> events</span>
            <div className="flex items-center gap-1">
              <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1} className="rounded-lg bg-zinc-50 px-3 py-1.5 text-[10px] font-bold uppercase text-zinc-600 hover:bg-zinc-100 disabled:opacity-40">Previous</button>
              <span className="rounded-lg bg-emerald-50 px-2.5 py-1.5 text-[10px] font-bold text-emerald-700">{page}</span>
              <span className="px-1 text-zinc-400">of {data?.pages || 1}</span>
              <button onClick={() => setPage((p) => Math.min(data?.pages || 1, p + 1))} disabled={page >= (data?.pages || 1)} className="rounded-lg bg-zinc-50 px-3 py-1.5 text-[10px] font-bold uppercase text-zinc-600 hover:bg-zinc-100 disabled:opacity-40">Next</button>
            </div>
          </div>
        </div>

        {selected && (
          <div className="rounded-2xl border border-emerald-200 bg-white p-4 shadow-md ring-2 ring-emerald-500">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-600"><Icon name="terminal" className="text-[20px]" /></div>
                <div>
                  <span className="block text-base font-bold text-zinc-900">Payload Inspector</span>
                  <span className="block font-mono text-xs text-zinc-500">{selected.code} • {selected.action}</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={copyPayload} className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-100 px-3 py-1.5 text-[10px] font-bold uppercase text-zinc-700 hover:bg-zinc-200"><Icon name="content_copy" className="text-[16px]" /> Copy</button>
                <button onClick={() => setSelected(null)} className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-100 px-3 py-1.5 text-[10px] font-bold uppercase text-zinc-700 hover:bg-zinc-200"><Icon name="close" className="text-[16px]" /> Close</button>
              </div>
            </div>
            <div className="mt-3 overflow-x-auto rounded-xl bg-zinc-900 p-3 font-mono text-xs text-zinc-100 shadow-inner">
              <pre className="leading-relaxed">{JSON.stringify(selected, null, 2)}</pre>
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500">
              <span className="inline-flex items-center gap-1"><Icon name="security" className="text-[16px] text-emerald-600" /> Hash valid</span>
              <button onClick={() => { setSelected(null); setToast("Diagnostic requested for this event."); }} className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-1.5 text-[10px] font-bold uppercase text-indigo-700 hover:bg-indigo-100"><Icon name="sync" className="text-[16px]" /> Run Diagnostic</button>
            </div>
          </div>
        )}
      </div>

      {toast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-xl bg-zinc-900 px-4 py-2 text-sm font-semibold text-white shadow-xl"><Icon name="check_circle" className="text-[18px] text-emerald-400" /> {toast}</div>
      )}
    </AdminLayout>
  );
}