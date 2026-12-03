import { useEffect, useState } from "react";
import AdminLayout from "../AdminLayout";
import { adminService } from "../../services";

const inr = (n) => `₹${Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
const num = (n) => Number(n || 0).toLocaleString("en-IN");

function timeAgo(date) {
  if (!date) return "";
  const s = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (s < 60) return "just now";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

function buildPath(values, max, width, height) {
  if (!values.length) return "";
  const step = width / (values.length - 1 || 1);
  return values
    .map((v, i) => {
      const x = i * step;
      const y = height - (max ? (v / max) * height : 0);
      return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
}

export default function Overview() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [busy, setBusy] = useState("");
  const [range, setRange] = useState("24h");
  const [velocity, setVelocity] = useState(null);
  const [velLoading, setVelLoading] = useState(true);
  const [velError, setVelError] = useState("");

  const load = () => {
    setLoading(true);
    setError("");
    adminService
      .overview()
      .then(setData)
      .catch((e) => setError(e?.response?.data?.message || "Could not load admin overview."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    let active = true;
    setVelLoading(true);
    setVelError("");
    adminService
      .velocity(range)
      .then((d) => { if (active) setVelocity(d); })
      .catch((e) => { if (active) setVelError(e?.response?.data?.message || "Could not load velocity."); })
      .finally(() => { if (active) setVelLoading(false); });
    return () => { active = false; };
  }, [range]);

  const runAction = async (key, fn) => {
    setBusy(key);
    try {
      const res = await fn();
      setToast(res?.message || "Done.");
    } catch (e) {
      setToast(e?.response?.data?.message || "Action failed.");
    } finally {
      setBusy("");
      setTimeout(() => setToast(""), 3200);
    }
  };

  const labels = velocity?.labels || [];
  const series = velocity?.series || [];
  const settled = series.map((p) => p.settled);
  const pending = series.map((p) => p.pending);
  const maxVal = Math.max(1, ...settled, ...pending);
  const W = 760;
  const H = 200;
  const axisIdx = labels.length
    ? [...new Set([0, Math.round((labels.length - 1) * 0.25), Math.round((labels.length - 1) * 0.5), Math.round((labels.length - 1) * 0.75), labels.length - 1])]
    : [];

  const KPIS = [
    { label: "Registered Users", value: num(data?.users.total), icon: "group", iconCls: "bg-emerald-50 text-emerald-600", sub: `+${num(data?.users.new24h)} in last 24h`, subIcon: "trending_up", subCls: "text-emerald-600" },
    { label: "Active Groups", value: num(data?.groups.total), icon: "folder_shared", iconCls: "bg-indigo-50 text-indigo-600", sub: `${data?.groups.avgMembers ?? 0} avg members / group`, subIcon: "pie_chart", subCls: "text-indigo-600" },
    { label: "24h Ledger Volume", value: inr(data?.settlements.volume24h), icon: "payments", iconCls: "bg-emerald-50 text-emerald-600", sub: `${data?.settlements.autoClearedPct ?? 0}% auto-cleared`, subIcon: "electric_bolt", subCls: "text-emerald-600" },
    { label: "Netting Efficiency", value: `${data?.netting.efficiency ?? 0}%`, icon: "hub", iconCls: "bg-amber-50 text-amber-600", sub: `${num(data?.netting.pruned)} loops pruned`, subIcon: "compress", subCls: "text-emerald-600" },
    { label: "Avg Clearing Time", value: `${data?.latencyMs ?? 0}ms`, icon: "speed", iconCls: "bg-zinc-100 text-zinc-700", sub: "Settlement latency", subIcon: "sensors", subCls: "text-emerald-600" },
  ];

  const rails = [
    { icon: "account_balance", title: "Instant Rail", sub: "Realtime", value: `${data?.latencyMs ?? 0}ms`, cls: "text-emerald-600" },
    { icon: "sync_saved_locally", title: "Clearing House", sub: "Bidirectional sync", value: "99.99%", cls: "text-zinc-900" },
    { icon: "webhook", title: "Bank Webhooks", sub: "Connected", value: "Active", cls: "text-emerald-600" },
    { icon: "document_scanner", title: "Receipt OCR", sub: "Line item extraction", value: "99.8%", cls: "text-zinc-900" },
  ];

  return (
    <AdminLayout>
      <div className="flex flex-col w-full pt-4">
        {/* Header */}
        <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4 mt-4 mb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-500 text-[10px] font-bold uppercase tracking-wider">Tabsy Telemetry Engine</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span className="text-[10px] font-bold text-emerald-600 tracking-widest uppercase">Live Pulse</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 tracking-tight">Platform Command Center</h1>
            <p className="text-sm text-zinc-500 mt-0.5 max-w-2xl">Netting health, settlement rail status, and audit stream across active groups.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => runAction("dag", adminService.dagSweep)}
              disabled={!!busy}
              className="flex items-center gap-1 px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-bold shadow-sm hover:bg-emerald-700 active:scale-[0.98] transition-all disabled:opacity-60"
            >
              <span className={`material-symbols-outlined text-[18px] ${busy === "dag" ? "animate-spin" : ""}`}>alt_route</span>
              <span>{busy === "dag" ? "Working..." : "Fix Debt Loops"}</span>
            </button>
            <button
              type="button"
              onClick={() => runAction("cache", adminService.flushCache)}
              disabled={!!busy}
              className="flex items-center gap-1 px-4 py-2 rounded-xl bg-white text-zinc-800 text-sm font-bold shadow-sm border border-[#EFECE6] hover:bg-zinc-50 active:scale-[0.98] transition-all disabled:opacity-60"
            >
              <span className={`material-symbols-outlined text-[18px] ${busy === "cache" ? "animate-spin" : ""}`}>cached</span>
              <span>{busy === "cache" ? "Refreshing..." : "Refresh Data"}</span>
            </button>
            <button type="button" title="Filter" aria-label="Filter" className="flex items-center gap-1 px-4 py-2 rounded-xl bg-white text-zinc-800 text-sm font-bold shadow-sm border border-[#EFECE6] hover:bg-zinc-50 transition-colors">
              <span className="material-symbols-outlined text-[20px]">filter_list</span>
              <span>Filter</span>
            </button>
          </div>
        </div>

        {toast && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-between shadow-sm border border-emerald-100">
            <div className="flex items-center gap-2 px-2">
              <span className="material-symbols-outlined text-[20px]">check_circle</span>
              <span className="text-sm font-semibold">{toast}</span>
            </div>
            <button type="button" className="p-1 hover:opacity-70" onClick={() => setToast("")}>
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>
          </div>
        )}

        {error && (
          <div role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 text-red-700 text-sm px-4 py-3">{error}</div>
        )}
        {loading && (
          <div className="mb-4 rounded-xl border border-[#EFECE6] bg-white text-zinc-500 text-sm px-4 py-3">Loading live telemetry...</div>
        )}

        {/* KPI cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 mb-6">
          {KPIS.map((k) => (
            <div key={k.label} className="p-5 rounded-2xl bg-white shadow-sm border border-[#EFECE6] hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-bold uppercase text-zinc-500 tracking-wider">{k.label}</span>
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${k.iconCls}`}>
                  <span className="material-symbols-outlined text-[20px]">{k.icon}</span>
                </div>
              </div>
              <div className="mb-1">
                <span className="text-3xl font-extrabold font-mono text-zinc-900 tracking-tight">{k.value}</span>
              </div>
              <div className={`flex items-center gap-1 text-xs font-semibold ${k.subCls}`}>
                <span className="material-symbols-outlined text-[15px]">{k.subIcon}</span>
                <span className="truncate">{k.sub}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Middle: chart + engine health */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-6">
          <div className="lg:col-span-8 p-6 rounded-2xl bg-white shadow-sm border border-[#EFECE6] flex flex-col justify-between">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  <h2 className="text-lg font-extrabold text-zinc-900">Real-Time Platform Velocity</h2>
                </div>
                <p className="text-xs text-zinc-500 mt-0.5">
                  {range === "24h" ? "Hourly" : "Daily"} settled volume vs. pending IOUs
                </p>
              </div>
              <div className="flex items-center p-1 rounded-xl bg-zinc-100 text-zinc-500 text-[11px] font-bold">
                {[
                  { id: "24h", label: "24H" },
                  { id: "7d", label: "7D" },
                  { id: "30d", label: "30D" },
                ].map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setRange(r.id)}
                    className={`px-2 py-1 rounded-lg transition-colors ${
                      range === r.id ? "bg-white text-zinc-900 shadow-sm font-semibold" : "hover:text-zinc-900"
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 mb-4 p-3 rounded-xl bg-zinc-50">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-emerald-500" />
                <span className="text-xs font-medium text-zinc-700">Settled ({inr(velocity?.totals.settled)})</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-indigo-400" />
                <span className="text-xs font-medium text-zinc-700">Pending IOUs ({inr(velocity?.totals.pending)})</span>
              </div>
            </div>

            <div className="w-full h-64 relative flex items-end">
              {velLoading ? (
                <div className="w-full text-center text-sm text-zinc-400">Loading chart...</div>
              ) : velError ? (
                <div className="w-full text-center text-sm text-red-500">{velError}</div>
              ) : (
                <svg className="w-full h-full overflow-visible" fill="none" preserveAspectRatio="none" viewBox={`0 0 ${W} ${H}`}>
                  {[20, 80, 140, 200].map((y) => (
                    <line key={y} stroke="#E4E4E7" strokeDasharray="4 4" x1="0" x2={W} y1={y} y2={y} />
                  ))}
                  <path d={buildPath(settled, maxVal, W, H)} stroke="#059669" strokeLinecap="round" strokeWidth="3" />
                  <path d={buildPath(pending, maxVal, W, H)} stroke="#818CF8" strokeLinecap="round" strokeWidth="2.5" />
                </svg>
              )}
            </div>
            <div className="flex justify-between items-center pt-2 text-[10px] font-bold text-zinc-400 uppercase">
              {axisIdx.map((i) => (
                <span key={i}>{labels[i]}</span>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 p-6 rounded-2xl bg-white shadow-sm border border-[#EFECE6] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-indigo-600 text-[22px]">dns</span>
                  <h2 className="text-lg font-extrabold text-zinc-900">Engine Health</h2>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold uppercase">All Optimal</span>
              </div>
              <p className="text-xs text-zinc-500 mb-4">Continuous telemetry from payment rails and webhooks.</p>
              <div className="space-y-2">
                {rails.map((r) => (
                  <div key={r.title} className="p-3 rounded-xl bg-zinc-50 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center text-emerald-600 shadow-sm">
                        <span className="material-symbols-outlined text-[18px]">{r.icon}</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-sm font-bold text-zinc-900">{r.title}</span>
                        <span className="text-xs text-zinc-500">{r.sub}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className={`text-base font-extrabold font-mono ${r.cls}`}>{r.value}</span>
                      <span className="block text-[10px] font-bold text-zinc-400 uppercase">Status</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-4 pt-2">
              <div className="flex justify-between items-center mb-1">
                <span className="text-[10px] font-bold text-zinc-500 uppercase">Open Pending Records</span>
                <span className="text-[10px] font-bold text-zinc-900">{num(data?.settlements.pending)}</span>
              </div>
              <div className="w-full h-2 rounded-full bg-zinc-100 overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${Math.min(100, data?.settlements.autoClearedPct ?? 0)}%` }} />
              </div>
            </div>
          </div>
        </div>

        {/* Bottom: risk + audit */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7 p-6 rounded-2xl bg-white shadow-sm border border-[#EFECE6] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-amber-600 text-[22px]">radar</span>
                  <h2 className="text-lg font-extrabold text-zinc-900">Risk Radar &amp; Anomalies</h2>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 text-[10px] font-bold uppercase">{data?.risks.length ?? 0} Flagged</span>
              </div>
              <p className="text-xs text-zinc-500 mb-4">Heuristic checks for unusual group sizes and split irregularities.</p>
              <div className="space-y-2">
                {(data?.risks || []).map((r, i) => (
                  <div key={i} className="p-4 rounded-xl bg-zinc-50 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 mt-0.5">
                        <span className="material-symbols-outlined text-[18px]">receipt_long</span>
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-zinc-900">{r.title}</span>
                          <span className="px-1.5 py-0.5 rounded bg-zinc-200 text-zinc-600 text-[10px] font-bold">{r.level}</span>
                        </div>
                        <p className="text-xs text-zinc-500 mt-0.5">{r.detail}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button type="button" className="px-3 py-1 rounded-lg bg-white text-zinc-700 text-[10px] font-bold uppercase hover:bg-zinc-100 border border-[#EFECE6]">Inspect</button>
                    </div>
                  </div>
                ))}
                {(data?.risks || []).length === 0 && (
                  <p className="text-sm text-zinc-500">No anomalies detected.</p>
                )}
              </div>
            </div>
            <div className="mt-4 pt-2 flex items-center justify-between text-zinc-500 text-xs">
              <span>Monitoring active groups</span>
              <a className="text-indigo-600 font-semibold hover:underline flex items-center gap-0.5" href="#">
                <span>Configure</span>
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 p-6 rounded-2xl bg-white shadow-sm border border-[#EFECE6] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-indigo-600 text-[22px]">history_edu</span>
                  <h2 className="text-lg font-extrabold text-zinc-900">Operator Audit Log</h2>
                </div>
                <span className="text-[10px] font-bold text-zinc-500 uppercase">Live Stream</span>
              </div>
              <p className="text-xs text-zinc-500 mb-4">Recent settlement activity across the platform.</p>
              <div className="space-y-2">
                {(data?.audit || []).map((a, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-zinc-50">
                    <div className="w-8 h-8 rounded-full bg-indigo-500 text-white flex items-center justify-center shrink-0 text-xs font-bold">
                      {a.actor.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-zinc-900 truncate">{a.actor}</span>
                        <span className="text-[10px] text-zinc-400 shrink-0">{timeAgo(a.at)}</span>
                      </div>
                      <p className="text-xs text-zinc-500">{a.action}</p>
                    </div>
                  </div>
                ))}
                {(data?.audit || []).length === 0 && (
                  <p className="text-sm text-zinc-500">No recent activity.</p>
                )}
              </div>
            </div>
            <div className="mt-4 pt-2 flex items-center justify-between">
              <span className="text-[10px] font-bold text-zinc-500 uppercase">Retention: 365 Days</span>
              <button type="button" className="px-4 py-1.5 rounded-xl bg-white text-zinc-700 hover:bg-zinc-50 border border-[#EFECE6] text-xs font-bold transition-colors">Export CSV</button>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}