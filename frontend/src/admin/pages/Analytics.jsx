import { useEffect, useMemo, useState } from "react";
import AdminLayout from "../AdminLayout";
import { adminService } from "../../services";

const num = (n) => Number(n || 0).toLocaleString("en-IN");
const money = (n) => `₹${Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;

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

function buildLine(values, max, width, height) {
  if (!values.length) return "";
  const step = width / (values.length - 1 || 1);
  return values.map((v, i) => `${i === 0 ? "M" : "L"}${(i * step).toFixed(1)},${(height - (max ? (v / max) * height : 0)).toFixed(1)}`).join(" ");
}

const Skeleton = ({ className = "h-6 w-16" }) => (
  <span className={`inline-block animate-pulse rounded bg-zinc-200 ${className}`} />
);

export default function Analytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [range, setRange] = useState("30d");

  const MIN_LOAD_MS = 700;

  const load = (r = range) => {
    setLoading(true);
    setError("");
    const started = Date.now();
    adminService
      .analytics(r)
      .then((d) => {
        const wait = Math.max(0, MIN_LOAD_MS - (Date.now() - started));
        setTimeout(() => {
          setData(d);
          setLoading(false);
        }, wait);
      })
      .catch((e) => {
        setError(e?.response?.data?.message || "Could not load analytics.");
        setLoading(false);
      });
  };

  useEffect(() => {
    load(range);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [range]);

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(""), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const series = data?.trajectory?.series || [];
  const max = useMemo(() => Math.max(...series.map((s) => s.gross), 1), [series]);
  const grossPath = buildLine(series.map((s) => s.gross), max, 800, 200);
  const prunedPath = buildLine(series.map((s) => s.pruned), max, 800, 200);
  const netPath = buildLine(series.map((s) => s.net), max, 800, 200);

  const exportDataset = () => {
    if (!data) return;
    const rows = [["section", "label", "value"]];
    rows.push(["kpi", "Monthly Active Entities", view.kpis.activeEntities.value]);
    rows.push(["kpi", "Gross Settlement Run-Rate", view.kpis.grossRunRate.value]);
    rows.push(["kpi", "DAG Netting Pruning Ratio", view.kpis.pruningRatio.value]);
    rows.push(["kpi", "Settlement Convergence SLA", view.kpis.convergence.value]);
    series.forEach((s) => rows.push(["trajectory", s.label, `${s.gross}|${s.pruned}|${s.net}`]));
    view.cohorts.forEach((c) => rows.push(["cohort", c.archetype, `${c.activePods}|${c.d30}|${c.d60}|${c.d90}`]));
    view.rails.forEach((r) => rows.push(["rail", r.rail, `${r.volume}|${r.share}`]));
    view.topGroups.forEach((g) => rows.push(["group", g.name, `${g.volume}|${g.members}`]));
    downloadCsv("tabsy-analytics.csv", rows);
    setToast("Analytics dataset exported.");
  };

  const EMPTY = {
    kpis: {
      activeEntities: { value: 0, pods: 0, personal: 0, newInRange: 0 },
      grossRunRate: { value: 0, avgSettlement: 0, paid: 0 },
      pruningRatio: { value: 0, pruned: 0, saved: 0 },
      convergence: { value: 0, clearance: 0 },
      expenses: { count: 0, volume: 0, avg: 0 },
    },
    trajectory: { gross: 0, pruned: 0, net: 0, avoidedTransfers: 0, savedFees: 0, series: [] },
    cohorts: [],
    rails: [],
    topGroups: [],
    extra: { categoryMix: [], settlementHealth: { paid: 0, pending: 0, requested: 0, total: 0, rate: 0 }, groupSizes: [], userGrowth: { newInRange: 0, total: 0, series: [] } },
    generatedAt: null,
  };

  const view = data || EMPTY;
  const firstLoad = loading && !data;
  const k = view.kpis;
  const t = view.trajectory;

  return (
    <AdminLayout>
      <div className="flex flex-col gap-4 min-w-0">
        {loading && (
          <div className="h-1 w-full overflow-hidden rounded-full bg-zinc-100">
            <div className="h-full w-1/2 animate-pulse rounded-full bg-emerald-500" />
          </div>
        )}
        {error && !data && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <p>{error}</p>
            <button onClick={() => load(range)} className="mt-2 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white">Retry</button>
          </div>
        )}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              <span>System &amp; Infrastructure</span>
              <span className="h-1 w-1 rounded-full bg-zinc-300" />
              <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-zinc-700">Engine V4.8 Active</span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2 py-0.5 text-indigo-700">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-indigo-500" />
                Feed: Real-time
              </span>
            </div>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-zinc-900">Platform Analytics</h1>
            <p className="mt-1 text-sm leading-relaxed text-zinc-500">
              Cohort retention, cross-pod netting efficiency, multi-rail settlement velocities, and organic user acquisition.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <button onClick={exportDataset} className="inline-flex items-center gap-2 rounded-xl border border-[#EFECE6] bg-white px-3 py-2 text-sm font-semibold text-zinc-700 shadow-sm hover:bg-zinc-50">
              Export Dataset
            </button>
            <button onClick={() => setToast("Metric alerts are not configured yet.")} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:brightness-95">
              + Configure Metric Alert
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-[#EFECE6] bg-white p-4 shadow-sm min-w-0">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Monthly Active Entities</span>
                <span className="mt-1 block text-2xl font-extrabold text-zinc-900">{firstLoad ? <Skeleton className="h-8 w-24" /> : num(k.activeEntities.value)}</span>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">👥</div>
            </div>
            <div className="mt-3 flex items-center justify-between text-xs text-zinc-500">
              <span className="rounded-md bg-emerald-50 px-1.5 py-0.5 font-bold text-emerald-700">{num(k.activeEntities.newInRange)} new</span>
              <span>{num(k.activeEntities.pods)} pods</span>
            </div>
          </div>
          <div className="rounded-2xl border border-[#EFECE6] bg-white p-4 shadow-sm min-w-0">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Gross Settlement Run-Rate</span>
                <span className="mt-1 block text-2xl font-extrabold text-zinc-900">{firstLoad ? <Skeleton className="h-8 w-24" /> : money(k.grossRunRate.value)}</span>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">📈</div>
            </div>
            <div className="mt-3 flex items-center justify-between text-xs text-zinc-500">
              <span className="rounded-md bg-emerald-50 px-1.5 py-0.5 font-bold text-emerald-700">{k.grossRunRate.paid} paid</span>
              <span>Avg {money(k.grossRunRate.avgSettlement)}</span>
            </div>
          </div>
          <div className="rounded-2xl border border-[#EFECE6] bg-white p-4 shadow-sm min-w-0">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">DAG Netting Pruning Ratio</span>
                <span className="mt-1 block text-2xl font-extrabold text-zinc-900">{firstLoad ? <Skeleton className="h-8 w-20" /> : `${k.pruningRatio.value}%`}</span>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-600">🔀</div>
            </div>
            <div className="mt-3 flex items-center justify-between text-xs text-zinc-500">
              <span className="rounded-md bg-zinc-100 px-1.5 py-0.5 font-semibold text-zinc-700">{num(k.pruningRatio.pruned)} loops pruned</span>
              <span>{money(k.pruningRatio.saved)} saved</span>
            </div>
          </div>
          <div className="rounded-2xl border border-[#EFECE6] bg-white p-4 shadow-sm min-w-0">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Settlement Convergence SLA</span>
                <span className="mt-1 block text-2xl font-extrabold text-zinc-900">{firstLoad ? <Skeleton className="h-8 w-20" /> : `${k.convergence.value}s`}</span>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">⚡</div>
            </div>
            <div className="mt-3 flex items-center justify-between text-xs text-zinc-500">
              <span className="rounded-md bg-indigo-50 px-1.5 py-0.5 font-bold text-indigo-700">P95 FedNow / RTP</span>
              <span>{k.convergence.clearance}% clearance</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-12">
          <div className="flex flex-col gap-4 xl:col-span-8 min-w-0">
            <div className="rounded-2xl border border-[#EFECE6] bg-white p-5 shadow-sm min-w-0">
              <div className="flex flex-col justify-between gap-2 pb-3 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-base font-bold text-zinc-900">Settlement Volume &amp; Netting Compression Trajectory</h2>
                  <p className="text-xs text-zinc-500">Raw debits vs. cycle cancellation algorithms</p>
                </div>
                <div className="flex items-center rounded-xl bg-zinc-100 p-1 text-xs">
                  {[
                    { id: "24h", label: "24 Hours" },
                    { id: "7d", label: "7 Days" },
                    { id: "30d", label: "30 Days" },
                    { id: "quarterly", label: "Quarterly" },
                    { id: "ytd", label: "YTD" },
                  ].map((r) => (
                    <button
                      key={r.id}
                      onClick={() => setRange(r.id)}
                      className={`rounded-lg px-2 py-1 transition-colors ${range === r.id ? "bg-white font-bold text-zinc-900 shadow-sm" : "text-zinc-500 hover:text-zinc-800"}`}
                    >{r.label}</button>
                  ))}
                </div>
              </div>
              <div className="my-2 grid grid-cols-1 gap-2 rounded-xl bg-zinc-50 px-3 py-2 sm:grid-cols-3">
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-indigo-500" />
                  <div className="flex flex-col">
                    <span className="text-[10px] font-semibold uppercase text-zinc-500">Gross Volume</span>
                    <span className="text-sm font-bold text-zinc-900">{money(t.gross)}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-rose-400" />
                  <div className="flex flex-col">
                    <span className="text-[10px] font-semibold uppercase text-zinc-500">Pruned Loops</span>
                    <span className="text-sm font-bold text-rose-600">{money(t.pruned)} (-{k.pruningRatio.value}%)</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-emerald-500" />
                  <div className="flex flex-col">
                    <span className="text-[10px] font-semibold uppercase text-zinc-500">Net Wire Volume</span>
                    <span className="text-sm font-bold text-emerald-600">{money(t.net)}</span>
                  </div>
                </div>
              </div>
              <div className="relative my-3 h-64 w-full">
                {loading && (
                  <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 rounded-xl bg-zinc-50">
                    <span className="h-8 w-8 animate-spin rounded-full border-2 border-zinc-200 border-t-emerald-500" />
                    <span className="text-xs font-semibold text-zinc-500">Loading analytics...</span>
                  </div>
                )}
                <svg className="h-full w-full overflow-visible" preserveAspectRatio="none" viewBox="0 0 800 220">
                  {[20, 80, 140, 200].map((y) => (
                    <line key={y} stroke="#EFECE6" strokeDasharray="4,4" strokeWidth="1" x1="0" x2="800" y1={y} y2={y} />
                  ))}
                  <path d={grossPath} fill="none" stroke="#6366F1" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" />
                  <path d={prunedPath} fill="none" stroke="#FB7185" strokeDasharray="5,4" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" />
                  <path d={netPath} fill="none" stroke="#10B981" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" />
                </svg>
                <div
                  className="grid gap-1 pt-2 text-[9px] font-semibold uppercase text-zinc-500"
                  style={{ gridTemplateColumns: `repeat(${Math.max(series.length, 1)}, minmax(0, 1fr))` }}
                >
                  {series.map((s) => <span key={s.label} className="truncate text-center">{s.label}</span>)}
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-xl bg-zinc-50 p-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">💰</div>
                <div>
                  <span className="text-sm font-bold text-zinc-900">DAG netting avoided {num(t.avoidedTransfers)} micro-bank transfers</span>
                  <span className="block text-xs text-zinc-500">Saving groups an estimated {money(t.savedFees)} in processing friction this cycle.</span>
                </div>
              </div>
            </div>

            
          </div>

          <div className="flex flex-col gap-4 xl:col-span-4 min-w-0">
            <div className="rounded-2xl border border-[#EFECE6] bg-white p-5 shadow-sm min-w-0">
              <div className="flex items-center justify-between pb-2">
                <div>
                  <h2 className="text-base font-bold text-zinc-900">Rail Liquidity &amp; Distribution</h2>
                  <span className="text-xs text-zinc-500">Real-time payment highway telemetry</span>
                </div>
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
              </div>
              <div className="my-3 flex h-3 w-full overflow-hidden rounded-full bg-zinc-100">
                {view.rails.map((r, i) => (
                  <div key={r.rail} className={["bg-emerald-500", "bg-indigo-500", "bg-zinc-400", "bg-rose-400"][i % 4]} style={{ width: `${r.share}%` }} title={`${r.rail} ${r.share}%`} />
                ))}
              </div>
              <div className="space-y-2 pt-1">
                {firstLoad && [0, 1, 2].map((i) => (
                  <div key={`rsk-${i}`} className="flex items-center justify-between rounded-xl bg-zinc-50 p-2">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-4 w-16" />
                  </div>
                ))}
                {!firstLoad && view.rails.length === 0 && <p className="text-xs text-zinc-500">No settled volume yet.</p>}
                {view.rails.map((r, i) => (
                  <div key={r.rail} className="flex items-center justify-between rounded-xl bg-zinc-50 p-2">
                    <div className="flex items-center gap-2">
                      <span className={`h-3 w-3 rounded-md ${["bg-emerald-500", "bg-indigo-500", "bg-zinc-400", "bg-rose-400"][i % 4]}`} />
                      <div>
                        <span className="block text-sm font-semibold text-zinc-900">{r.rail}</span>
                        <span className="block text-xs text-zinc-500">{r.latency}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="block text-sm font-bold text-zinc-900">{money(r.volume)}</span>
                      <span className="block text-[10px] font-bold uppercase text-zinc-500">{r.share}% share</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-[#EFECE6] bg-white p-5 shadow-sm min-w-0">
              <div className="flex items-center justify-between pb-2">
                <div>
                  <h2 className="text-base font-bold text-zinc-900">Top Active Group Hubs</h2>
                  <span className="text-xs text-zinc-500">Highest clearing volume this window</span>
                </div>
                <span className="text-zinc-400">🌐</span>
              </div>
              <div className="space-y-2 pt-1">
                {firstLoad && [0, 1, 2].map((i) => (
                  <div key={`gsk-${i}`} className="rounded-xl bg-zinc-50 p-2">
                    <Skeleton className="h-4 w-32" />
                  </div>
                ))}
                {!firstLoad && view.topGroups.length === 0 && <p className="text-xs text-zinc-500">No group volume yet.</p>}
                {view.topGroups.map((g) => (
                  <div key={g.id} className="rounded-xl bg-zinc-50 p-2">
                    <div className="flex items-center justify-between">
                      <span className="truncate text-sm font-bold text-zinc-900">{g.name}</span>
                      <span className="text-sm font-bold text-zinc-900">{money(g.volume)}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs text-zinc-500">
                      <span>{g.code} • {g.members} members</span>
                      <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold uppercase text-emerald-700">Active</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-[#EFECE6] bg-white p-5 shadow-sm min-w-0">
            <h2 className="text-base font-bold text-zinc-900">Expense Category Mix</h2>
            <p className="text-xs text-zinc-500">Share of spend in the selected range</p>
            <div className="mt-3 space-y-2">
              {firstLoad && [0, 1, 2].map((i) => (
                <div key={`csk-${i}`}><Skeleton className="h-4 w-full" /></div>
              ))}
              {!firstLoad && view.extra.categoryMix.length === 0 && <p className="text-xs text-zinc-500">No expenses in range.</p>}
              {view.extra.categoryMix.map((c) => (
                <div key={c.category}>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="min-w-0 truncate font-semibold text-zinc-700">{c.category}</span>
                    <span className="shrink-0 text-zinc-500">{money(c.volume)} • {c.share}%</span>
                  </div>
                  <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-zinc-100">
                    <div className="h-full rounded-full bg-emerald-500" style={{ width: `${c.share}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-[#EFECE6] bg-white p-5 shadow-sm min-w-0">
            <h2 className="text-base font-bold text-zinc-900">Settlement Health</h2>
            <p className="text-xs text-zinc-500">Status mix for settlements created in range</p>
            <div className="mt-3 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl bg-emerald-50 p-2">
                <span className="block text-lg font-extrabold text-emerald-700">{firstLoad ? <Skeleton className="h-6 w-10" /> : num(view.extra.settlementHealth.paid)}</span>
                <span className="text-[10px] font-bold uppercase text-emerald-700">Paid</span>
              </div>
              <div className="rounded-xl bg-amber-50 p-2">
                <span className="block text-lg font-extrabold text-amber-700">{firstLoad ? <Skeleton className="h-6 w-10" /> : num(view.extra.settlementHealth.pending)}</span>
                <span className="text-[10px] font-bold uppercase text-amber-700">Pending</span>
              </div>
              <div className="rounded-xl bg-rose-50 p-2">
                <span className="block text-lg font-extrabold text-rose-700">{firstLoad ? <Skeleton className="h-6 w-10" /> : num(view.extra.settlementHealth.requested)}</span>
                <span className="text-[10px] font-bold uppercase text-rose-700">Failed</span>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between text-xs text-zinc-500">
              <span>{num(view.extra.settlementHealth.total)} total</span>
              <span className="font-bold text-zinc-800">{view.extra.settlementHealth.rate}% clearance</span>
            </div>
          </div>

          <div className="rounded-2xl border border-[#EFECE6] bg-white p-5 shadow-sm min-w-0">
            <h2 className="text-base font-bold text-zinc-900">Group Size Distribution</h2>
            <p className="text-xs text-zinc-500">Active members per group</p>
            <div className="mt-3 space-y-2">
              {firstLoad && [0, 1, 2].map((i) => (
                <div key={`gs-${i}`}><Skeleton className="h-4 w-full" /></div>
              ))}
              {!firstLoad && view.extra.groupSizes.map((g) => {
                const max = Math.max(...view.extra.groupSizes.map((x) => x.count), 1);
                return (
                  <div key={g.bucket}>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-zinc-700">{g.bucket} members</span>
                      <span className="text-zinc-500">{num(g.count)} groups</span>
                    </div>
                    <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-zinc-100">
                      <div className="h-full rounded-full bg-indigo-500" style={{ width: `${(g.count / max) * 100}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-[#EFECE6] bg-white p-5 shadow-sm min-w-0">
            <h2 className="text-base font-bold text-zinc-900">User Growth</h2>
            <p className="text-xs text-zinc-500">New users per interval in range</p>
            <div className="mt-3 flex items-end gap-1 overflow-hidden" style={{ height: "96px" }}>
              {firstLoad && [0, 1, 2, 3, 4].map((i) => (
                <div key={`ug-${i}`} className="min-w-0 flex-1"><Skeleton className="h-16 w-full" /></div>
              ))}
              {!firstLoad && view.extra.userGrowth.series.map((u) => {
                const max = Math.max(...view.extra.userGrowth.series.map((x) => x.newUsers), 1);
                return (
                  <div key={u.label} className="flex min-w-0 flex-1 flex-col items-center justify-end gap-1" title={`${u.label}: ${u.newUsers}`}>
                    <div className="w-full rounded-t bg-emerald-500" style={{ height: `${Math.max((u.newUsers / max) * 80, 3)}px` }} />
                    <span className="w-full truncate text-center text-[8px] font-semibold uppercase text-zinc-500">{u.label}</span>
                  </div>
                );
              })}
            </div>
            <div className="mt-2 flex items-center justify-between text-xs text-zinc-500">
              <span>{num(view.extra.userGrowth.newInRange)} new</span>
              <span className="font-bold text-zinc-800">{num(view.extra.userGrowth.total)} total</span>
            </div>
          </div>
        </div>

<div className="rounded-2xl border border-[#EFECE6] bg-white p-5 shadow-sm min-w-0">
              <div className="flex flex-col justify-between gap-2 pb-3 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-base font-bold text-zinc-900">User Growth &amp; Cohort Retention Ledger</h2>
                  <p className="text-xs text-zinc-500">Activity retention across primary social pod archetypes</p>
                </div>
                <div className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-2 py-1 text-xs font-bold text-emerald-700">
                  ✓ {view.cohorts.length} archetypes tracked
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="bg-zinc-50 text-[10px] font-bold uppercase text-zinc-500">
                      <th className="rounded-l-xl px-3 py-2">Social Pod Archetype</th>
                      <th className="px-3 py-2 text-center">Active Pods</th>
                      <th className="px-3 py-2 text-center">Day 0</th>
                      <th className="px-3 py-2 text-center">Day 30</th>
                      <th className="px-3 py-2 text-center">Day 60</th>
                      <th className="rounded-r-xl px-3 py-2 text-center">Day 90</th>
                    </tr>
                  </thead>
                  <tbody>
                    {firstLoad && [0, 1, 2].map((i) => (
                      <tr key={`sk-${i}`} className="border-t border-[#F4F1EA]">
                        <td className="px-3 py-3"><Skeleton className="h-4 w-40" /></td>
                        <td className="px-3 py-3 text-center"><Skeleton className="h-4 w-12" /></td>
                        <td className="px-3 py-3 text-center"><Skeleton className="h-4 w-12" /></td>
                        <td className="px-3 py-3 text-center"><Skeleton className="h-4 w-12" /></td>
                        <td className="px-3 py-3 text-center"><Skeleton className="h-4 w-12" /></td>
                        <td className="px-3 py-3 text-center"><Skeleton className="h-4 w-12" /></td>
                      </tr>
                    ))}
                    {!firstLoad && view.cohorts.length === 0 && (
                      <tr><td colSpan="6" className="px-3 py-6 text-center text-zinc-500">No cohort data yet.</td></tr>
                    )}
                    {view.cohorts.map((c) => (
                      <tr key={c.archetype} className="border-t border-[#F4F1EA]">
                        <td className="px-3 py-2">
                          <div className="flex items-center gap-2">
                            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-zinc-100 text-sm">{c.icon === "cottage" ? "🏠" : c.icon === "downhill_skiing" ? "🎿" : c.icon === "lunch_dining" ? "🍜" : "🏢"}</span>
                            <div>
                              <span className="block text-sm font-semibold text-zinc-900">{c.archetype}</span>
                              <span className="block text-xs text-zinc-500">{c.hint}</span>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-2 text-center font-semibold text-zinc-900">{num(c.activePods)}</td>
                        {[c.d0, c.d30, c.d60, c.d90].map((v, i) => (
                          <td key={i} className="px-1 py-2 text-center">
                            <span className={`inline-block w-16 rounded-lg py-1.5 text-xs font-bold ${v >= 90 ? "bg-emerald-50 text-emerald-700" : v >= 70 ? "bg-indigo-50 text-indigo-700" : "bg-zinc-100 text-zinc-700"}`}>{v}%</span>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

        <div className="flex flex-col items-center justify-between gap-2 rounded-2xl border border-[#EFECE6] bg-white p-3 text-xs text-zinc-500 shadow-sm sm:flex-row">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span>Data synced from live ledger • {firstLoad ? "Syncing..." : `Updated ${new Date(view.generatedAt).toLocaleTimeString()}`}</span>
          </div>
          <div className="flex items-center gap-3 text-[10px] font-bold uppercase tracking-wider">
            <span>Cluster: US-EAST-1A</span>
            <span>Node: telemetry-worker-09</span>
          </div>
        </div>
      </div>

      {toast && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-xl bg-zinc-900 px-4 py-2 text-sm font-medium text-white shadow-lg">{toast}</div>
      )}
    </AdminLayout>
  );
}