import { useEffect, useState } from "react";
import AdminLayout from "../AdminLayout";
import { adminService } from "../../services";

const money = (n, currency = "INR") =>
  `${currency} ${Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
const num = (n) => Number(n || 0).toLocaleString("en-IN");
const compact = (n) => {
  const v = Number(n || 0);
  if (v >= 1_000_000) return `₹${(v / 1_000_000).toFixed(2)}M`;
  if (v >= 1_000) return `₹${(v / 1_000).toFixed(1)}K`;
  return `₹${v.toFixed(0)}`;
};

const fmtDate = (d) => {
  if (!d) return "—";
  const date = new Date(d);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
};

const STATUS = {
  Cleared: "bg-emerald-50 text-emerald-700",
  Held: "bg-indigo-50 text-indigo-700",
  Failed: "bg-rose-50 text-rose-700",
};
const RAIL = {
  FedNow: "bg-indigo-50 text-indigo-700",
  ACH: "bg-zinc-100 text-zinc-700",
  RTP: "bg-emerald-50 text-emerald-700",
};

export default function SettlementMonitoring() {
  const [filter, setFilter] = useState("all");
  const [selectedId, setSelectedId] = useState(null);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [toast, setToast] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    adminService
      .settlements({ filter })
      .then((d) => { if (active) setData(d); })
      .catch((e) => { if (active) setError(e?.response?.data?.message || "Could not load settlements."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [filter]);

  const notify = (m) => { setToast(m); setTimeout(() => setToast(""), 3200); };

  const runAction = async (id, action) => {
    setBusy(id || action);
    try {
      const res = await adminService.settlementAction(id, action);
      notify(res?.message || "Done.");
      if (action === "retry") {
        const d = await adminService.settlements({ filter });
        setData(d);
      }
    } catch (e) {
      notify(e?.response?.data?.message || "Action failed.");
    } finally {
      setBusy("");
    }
  };

  const retryAll = async () => {
    setBusy("all");
    try {
      const res = await adminService.retryAllSettlements();
      notify(res?.message || "Failed rails retried.");
      setData(await adminService.settlements({ filter }));
    } catch (e) {
      notify(e?.response?.data?.message || "Retry failed.");
    } finally {
      setBusy("");
    }
  };

  const downloadReport = () => {
    const rows = data?.items || [];
    const header = ["Settlement ID", "Sender", "Receiver", "Rail", "Amount", "Currency", "Status", "Group"];
    const body = rows.map((s) =>
      [s.code, s.from, s.to, s.rail, s.amount, s.currency, s.status, s.group]
        .map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`)
        .join(","),
    );
    const blob = new Blob([[header.join(","), ...body].join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "tabsy-clearing-report.csv";
    a.click();
    URL.revokeObjectURL(url);
    notify("Clearing report downloaded.");
  };

  const k = data?.kpis;
  const recovery = data?.recovery;
  const selected = data?.items?.find((s) => s.id === selectedId);

  return (
    <AdminLayout>
      <div className="flex flex-col w-full">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600">
                FedNow / RTP / ACH Clearinghouse • Live
              </span>
            </div>
            <h1 className="text-[32px] leading-10 font-extrabold tracking-tight text-[#18181B]">
              Settlement Monitoring
            </h1>
            <p className="text-sm text-zinc-500 max-w-2xl">
              Monitor real-time peer-to-peer settlement rails, DAG-compressed transfers, and failed wire retries.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={retryAll}
              disabled={!!busy}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white text-zinc-800 text-sm font-semibold shadow-sm border border-[#EFECE6] hover:bg-zinc-50 transition-all disabled:opacity-60"
            >
              <span className="material-symbols-outlined text-[18px] text-rose-600">refresh</span>
              <span>Retry Failed Rails</span>
            </button>
            <button
              type="button"
              onClick={downloadReport}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 text-white text-sm font-semibold shadow-sm hover:bg-emerald-600 transition-all"
            >
              <span className="material-symbols-outlined text-[18px]">download</span>
              <span>Download Clearing Report</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-[#EFECE6] flex flex-col justify-between gap-4 hover:shadow-md transition-all">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">24H Settled Volume</span>
              <span className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-700">
                <span className="material-symbols-outlined text-[18px]">payments</span>
              </span>
            </div>
            <div className="flex items-end justify-between gap-2">
              <div className="flex flex-col gap-1">
                <span className="text-[32px] leading-9 font-extrabold text-zinc-900 tabular-nums">{compact(k?.volume24h)}</span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold w-fit">
                  {num(k?.transfers24h)} transfers
                </span>
              </div>
              <svg className="w-20 h-10 text-emerald-400" fill="none" viewBox="0 0 80 40">
                <path d="M2 32 L16 26 L28 29 L42 16 L56 20 L70 8 L78 10" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" />
              </svg>
            </div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-[#EFECE6] flex flex-col justify-between gap-4 hover:shadow-md transition-all">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">FedNow Instant Rails</span>
              <span className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-700">
                <span className="material-symbols-outlined text-[18px]">bolt</span>
              </span>
            </div>
            <div className="flex items-end justify-between gap-2">
              <div className="flex flex-col gap-1">
                <span className="text-[32px] leading-9 font-extrabold text-zinc-900 tabular-nums">{k?.fednowAvg}</span>
                <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[11px] font-bold w-fit">{k?.fednowRate}</span>
              </div>
              <div className="flex items-end gap-1 h-9">
                <span className="w-1.5 h-4 rounded-full bg-indigo-100" />
                <span className="w-1.5 h-6 rounded-full bg-indigo-200" />
                <span className="w-1.5 h-9 rounded-full bg-indigo-400" />
                <span className="w-1.5 h-7 rounded-full bg-indigo-400" />
                <span className="w-1.5 h-8 rounded-full bg-indigo-600" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-[#EFECE6] flex flex-col justify-between gap-4 hover:shadow-md transition-all">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">Pending / In-Flight</span>
              <span className="w-8 h-8 rounded-lg bg-zinc-100 flex items-center justify-center text-zinc-700">
                <span className="material-symbols-outlined text-[18px]">schedule</span>
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-[32px] leading-9 font-extrabold text-zinc-900 tabular-nums">{num(k?.pendingCount)}</span>
              <span className="px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-700 text-[11px] font-bold w-fit">{money(k?.pendingVolume)} clearing</span>
            </div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-[#EFECE6] flex flex-col justify-between gap-4 hover:shadow-md transition-all">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">Failed / Returned</span>
              <span className="w-8 h-8 rounded-lg bg-rose-50 flex items-center justify-center text-rose-700">
                <span className="material-symbols-outlined text-[18px]">warning</span>
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-[32px] leading-9 font-extrabold text-rose-600 tabular-nums">{num(k?.failedCount)}</span>
              <span className="px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 text-[11px] font-bold w-fit">{k?.failedReason}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-6">
          <div className="bg-white rounded-xl shadow-sm border border-[#EFECE6] p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="text-[20px] leading-7 font-semibold text-zinc-900">Settlement Mix</h2>
              <span className="text-[11px] font-bold uppercase text-zinc-500">{num(k?.totalSettlements)} total</span>
            </div>
            <div className="flex flex-col gap-3">
              {(data?.analytics?.railBreakdown || []).map((r) => (
                <div key={r.rail} className="flex flex-col gap-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-zinc-900">{r.rail}</span>
                    <span className="text-zinc-500">{r.count} • {money(r.volume)}</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-zinc-100 overflow-hidden">
                    <div className="h-full rounded-full bg-emerald-500" style={{ width: `${r.pct}%` }} />
                  </div>
                </div>
              ))}
              {(data?.analytics?.railBreakdown || []).length === 0 && <p className="text-sm text-zinc-500">No settlements yet.</p>}
            </div>
            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-zinc-100">
              <div className="flex flex-col"><span className="text-[10px] font-bold uppercase text-zinc-500">Volume</span><span className="text-sm font-bold text-zinc-900">{compact(k?.totalVolume)}</span></div>
              <div className="flex flex-col"><span className="text-[10px] font-bold uppercase text-zinc-500">Avg Size</span><span className="text-sm font-bold text-zinc-900">{money(k?.avgSize)}</span></div>
              <div className="flex flex-col"><span className="text-[10px] font-bold uppercase text-zinc-500">Success</span><span className="text-sm font-bold text-emerald-600">{k?.successRate}%</span></div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-[#EFECE6] p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="text-[20px] leading-7 font-semibold text-zinc-900">7-Day Volume</h2>
              <span className="text-[11px] font-bold uppercase text-zinc-500">Daily cleared</span>
            </div>
            <div className="flex items-end justify-between gap-2 h-28">
              {(data?.analytics?.days || []).map((d) => (
                <div key={d.label} className="flex-1 flex flex-col items-center gap-1">
                  <span className="text-[10px] font-bold text-zinc-500 tabular-nums">{compact(d.volume)}</span>
                  <div className="w-full rounded-t-lg bg-emerald-400" style={{ height: `${Math.max(6, (d.volume / (data?.analytics?.maxDayVolume || 1)) * 72)}px` }} />
                  <span className="text-[10px] font-semibold text-zinc-500">{d.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-[#EFECE6] p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="text-[20px] leading-7 font-semibold text-zinc-900">Top Groups</h2>
              <span className="text-[11px] font-bold uppercase text-zinc-500">By volume</span>
            </div>
            <div className="flex flex-col gap-2">
              {(data?.analytics?.topGroups || []).map((g) => (
                <div key={g.name} className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-zinc-50">
                  <div className="flex flex-col min-w-0">
                    <span className="text-sm font-semibold text-zinc-900 truncate">{g.name}</span>
                    <span className="text-[11px] text-zinc-500">{g.count} settlements</span>
                  </div>
                  <span className="text-sm font-bold text-zinc-900 tabular-nums shrink-0">{money(g.volume)}</span>
                </div>
              ))}
              {(data?.analytics?.topGroups || []).length === 0 && <p className="text-sm text-zinc-500">No group activity yet.</p>}
            </div>
          </div>
        </div>

        {error && (
          <div className="mt-4 px-4 py-3 rounded-xl bg-rose-50 text-rose-700 text-sm font-semibold">{error}</div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">
          <div className="lg:col-span-8 flex flex-col gap-4 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              {(data?.filters || []).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id)}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold shadow-sm transition-all ${
                    filter === f.id
                      ? f.id === "Failed"
                        ? "bg-rose-600 text-white"
                        : "bg-emerald-500 text-white"
                      : f.id === "Failed"
                        ? "bg-rose-50 text-rose-700 hover:bg-rose-100"
                        : "bg-white text-zinc-500 hover:bg-zinc-100"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-[#EFECE6] p-6 overflow-hidden">
              <div className="flex items-center justify-between pb-4">
                <div className="flex items-center gap-2">
                  <h2 className="text-[20px] leading-7 font-semibold text-zinc-900">Live Settlement Ledger</h2>
                  <span className="px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-500 text-[11px] font-bold">REAL-TIME STREAM</span>
                </div>
                <span className="text-xs text-zinc-500">Showing {data?.items?.length || 0} of {num(k?.transfers24h)}</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-zinc-50 rounded-lg">
                      <th className="py-2 px-2 text-[11px] font-bold uppercase text-zinc-500 rounded-l-lg">Settlement ID</th>
                      <th className="py-2 px-2 text-[11px] font-bold uppercase text-zinc-500">Sender → Receiver</th>
                      <th className="py-2 px-2 text-[11px] font-bold uppercase text-zinc-500">Rail Type</th>
                      <th className="py-2 px-2 text-[11px] font-bold uppercase text-zinc-500">Amount</th>
                      <th className="py-2 px-2 text-[11px] font-bold uppercase text-zinc-500">Status</th>
                      <th className="py-2 px-2 text-[11px] font-bold uppercase text-zinc-500">Latency</th>
                      <th className="py-2 px-2 text-[11px] font-bold uppercase text-zinc-500 text-right rounded-r-lg">Action</th>
                    </tr>
                  </thead>
                  <tbody className="text-sm">
                    {loading && (
                      <tr><td colSpan={7} className="py-6 text-center text-zinc-500">Loading settlements...</td></tr>
                    )}
                    {!loading && (data?.items?.length || 0) === 0 && (
                      <tr><td colSpan={7} className="py-6 text-center text-zinc-500">No settlements in this view.</td></tr>
                    )}
                    {data?.items?.map((s) => (
                      <tr key={s.id} className={`hover:bg-zinc-50 transition-colors ${selectedId === s.id ? "bg-emerald-50/40" : ""}`}>
                        <td className={`py-4 px-2 font-semibold tabular-nums ${s.status === "Failed" ? "text-rose-600" : "text-zinc-900"}`}>#{s.code}</td>
                        <td className="py-4 px-2 text-zinc-900">
                          <span className="font-medium">{s.from}</span>
                          <span className="text-zinc-400 mx-1">→</span>
                          <span className="font-medium">{s.to}</span>
                        </td>
                        <td className="py-4 px-2">
                          <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${RAIL[s.rail]}`}>{s.rail}</span>
                        </td>
                        <td className={`py-4 px-2 font-bold tabular-nums ${s.status === "Failed" ? "text-rose-600" : "text-zinc-900"}`}>{money(s.amount, s.currency)}</td>
                        <td className="py-4 px-2">
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold ${STATUS[s.status]}`}>
                            <span className="w-1.5 h-1.5 rounded-full bg-current" />
                            {s.status === "Failed" ? "Failed (R01)" : s.status}
                          </span>
                        </td>
                        <td className="py-4 px-2 text-zinc-500 tabular-nums">{s.latency}</td>
                        <td className="py-4 px-2 text-right">
                          {s.status === "Failed" ? (
                            <button
                              type="button"
                              disabled={!!busy}
                              onClick={() => runAction(s.id, "retry")}
                              className="px-2 py-1 rounded-lg bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 transition-colors disabled:opacity-60"
                            >
                              Retry
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setSelectedId(s.id)}
                              className="px-2 py-1 rounded-lg bg-zinc-100 text-zinc-800 text-xs font-medium hover:bg-zinc-200 transition-colors"
                            >
                              Inspect
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 flex flex-col gap-6 min-w-0">
            {selected && (
              <div className="bg-white rounded-xl shadow-md border border-[#EFECE6] p-6 flex flex-col gap-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-col gap-1">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">Settlement Detail</span>
                    <h3 className="text-[18px] font-bold text-zinc-900">#{selected.code}</h3>
                    <p className="text-xs text-zinc-500">{selected.from} → {selected.to}</p>
                  </div>
                  <button type="button" onClick={() => setSelectedId(null)} className="w-7 h-7 rounded-lg bg-zinc-100 text-zinc-500 hover:bg-zinc-200 flex items-center justify-center">
                    <span className="material-symbols-outlined text-[17px]">close</span>
                  </button>
                </div>
                <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-zinc-50">
                  <div className="flex flex-col">
                    <span className="text-[11px] font-bold uppercase text-zinc-500">Amount</span>
                    <span className="text-[18px] font-extrabold text-zinc-900 tabular-nums">{money(selected.amount, selected.currency)}</span>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${RAIL[selected.rail]}`}>{selected.rail}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${STATUS[selected.status]}`}>{selected.status === "Failed" ? "Failed (R01)" : selected.status}</span>
                  </div>
                </div>
                <div className="flex flex-col gap-1 text-xs text-zinc-500">
                  <div className="flex justify-between py-1"><span>Group</span><span className="text-zinc-900 font-medium">{selected.group}</span></div>
                  <div className="flex justify-between py-1"><span>Method</span><span className="text-zinc-900 font-medium capitalize">{selected.method}</span></div>
                  <div className="flex justify-between py-1"><span>Created</span><span className="text-zinc-900 font-medium">{fmtDate(selected.createdAt)}</span></div>
                  <div className="flex justify-between py-1"><span>Settled</span><span className="text-zinc-900 font-medium">{fmtDate(selected.settledAt)}</span></div>
                  <div className="flex justify-between py-1"><span>Latency</span><span className="text-zinc-900 font-medium">{selected.latency}</span></div>
                  {selected.note && (
                    <div className="pt-2 mt-1 border-t border-zinc-100">
                      <span className="text-[11px] font-bold uppercase text-zinc-500">Note</span>
                      <p className="text-zinc-700 mt-1 leading-relaxed">{selected.note}</p>
                    </div>
                  )}
                </div>
                {selected.status === "Failed" && (
                  <button
                    type="button"
                    disabled={!!busy}
                    onClick={() => runAction(selected.id, "retry")}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-rose-600 text-white text-sm font-semibold hover:bg-rose-700 transition-all disabled:opacity-60"
                  >
                    <span className="material-symbols-outlined text-[18px]">autorenew</span>
                    <span>Retry This Settlement</span>
                  </button>
                )}
              </div>
            )}

            <div className="bg-white rounded-xl shadow-sm border border-[#EFECE6] p-6 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <h2 className="text-[20px] leading-7 font-semibold text-zinc-900">Clearinghouse Rail Health</h2>
                <span className="material-symbols-outlined text-emerald-600 text-[20px]">verified_user</span>
              </div>
              <div className="flex flex-col gap-4">
                {(data?.health || []).map((h) => (
                  <div key={h.name} className="flex flex-col gap-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-zinc-900">{h.name}</span>
                      <span className={`text-[11px] font-bold ${h.tone === "indigo" ? "text-indigo-600" : "text-emerald-600"}`}>{h.label}</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-zinc-100 overflow-hidden">
                      <div className={`h-full rounded-full ${h.tone === "indigo" ? "bg-indigo-400" : "bg-emerald-500"}`} style={{ width: `${h.value}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {(data?.analytics?.pendingQueue || []).length > 0 && (
              <div className="bg-white rounded-xl shadow-sm border border-[#EFECE6] p-6 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-[20px] leading-7 font-semibold text-zinc-900">Pending Queue</h2>
                  <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 text-[11px] font-bold">{data.analytics.pendingQueue.length}</span>
                </div>
                <div className="flex flex-col gap-2">
                  {data.analytics.pendingQueue.map((p) => (
                    <div key={p.id} className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-zinc-50">
                      <div className="flex flex-col min-w-0">
                        <span className="text-xs font-semibold text-zinc-900 truncate">#{p.code} • {p.from} → {p.to}</span>
                        <span className="text-[11px] text-zinc-500 capitalize">{p.status} • {p.rail}</span>
                      </div>
                      <span className="text-xs font-bold text-zinc-900 tabular-nums shrink-0">{money(p.amount, p.currency)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-zinc-50 rounded-xl shadow-sm border border-[#EFECE6] p-6 flex flex-col gap-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-col gap-1">
                  <span className="text-[11px] font-bold uppercase text-rose-600">Failed Settlement Recovery</span>
                  <h3 className="text-[16px] font-semibold text-zinc-900">
                    {recovery ? `#${recovery.code} (${money(recovery.amount, recovery.currency)})` : "No failed settlements"}
                  </h3>
                  <p className="text-xs text-zinc-500">
                    {recovery ? `${recovery.from} → ${recovery.to} • ${recovery.reason}` : "All rails are clearing normally."}
                  </p>
                </div>
                <span className="w-9 h-9 rounded-xl bg-rose-50 flex items-center justify-center text-rose-700 shrink-0">
                  <span className="material-symbols-outlined text-[20px]">error</span>
                </span>
              </div>
              {recovery && (
                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    disabled={!!busy}
                    onClick={() => runAction(recovery.id, "retry")}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 text-white text-sm font-semibold hover:bg-emerald-600 transition-all shadow-sm disabled:opacity-60"
                  >
                    <span className="material-symbols-outlined text-[18px]">autorenew</span>
                    <span>Trigger Auto-Retry</span>
                  </button>
                  <button
                    type="button"
                    disabled={!!busy}
                    onClick={() => runAction(recovery.id, "notify")}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-white text-zinc-800 text-sm font-semibold hover:bg-zinc-100 transition-all shadow-sm disabled:opacity-60"
                  >
                    <span className="material-symbols-outlined text-[18px]">notifications_active</span>
                    <span>Notify Payer</span>
                  </button>
                  <button
                    type="button"
                    disabled={!!busy}
                    onClick={() => runAction(recovery.id, "iou")}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-white text-indigo-600 text-sm font-semibold hover:bg-zinc-100 transition-all shadow-sm disabled:opacity-60"
                  >
                    <span className="material-symbols-outlined text-[18px]">receipt</span>
                    <span>Convert to Pending IOU</span>
                  </button>
                </div>
              )}
              {toast && (
                <div className="px-3 py-2 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold">{toast}</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}