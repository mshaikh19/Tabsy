import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../AdminLayout";
import { adminService } from "../../services";

const FILTERS = [
  { id: "all", label: "All Pods" },
  { id: "velocity", label: "High Velocity" },
  { id: "multicurrency", label: "Multi-Currency" },
  { id: "disputed", label: "Disputed / Frozen" },
];

const money = (n, currency = "INR") =>
  `${currency} ${Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
const num = (n) => Number(n || 0).toLocaleString("en-IN");
const initials = (name) => {
  if (!name) return "?";
  return name.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();
};

export default function Groups() {
  const navigate = useNavigate();
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [toast, setToast] = useState("");

  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [searchInput]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    adminService
      .groups({ search, filter, page, limit: 5 })
      .then((d) => {
        if (!active) return;
        setData(d);
      })
      .catch((e) => { if (active) setError(e?.response?.data?.message || "Could not load groups."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [search, filter, page]);

  const notify = (m) => { setToast(m); setTimeout(() => setToast(""), 3200); };

  const exportCsv = () => {
    const rows = data?.items || [];
    const header = ["Pod ID", "Name", "Host", "Members", "Expenses", "Volume", "Currency", "Compression %", "Status"];
    const body = rows.map((g) =>
      [g.id, g.name, g.host, g.members, g.expenses, g.volume, g.currency, g.compression, g.frozen ? "Frozen" : "Healthy"]
        .map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`)
        .join(","),
    );
    const blob = new Blob([[header.join(","), ...body].join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "tabsy-pod-matrix.csv";
    a.click();
    URL.revokeObjectURL(url);
    notify("Pod matrix exported.");
  };

  const runNetting = async () => {
    setBusy("netting");
    try {
      const res = await adminService.dagSweep();
      notify(res?.message || "Global netting complete.");
    } catch (e) {
      notify(e?.response?.data?.message || "Netting failed.");
    } finally {
      setBusy("");
    }
  };

  const toggleFreeze = async (g) => {
    setBusy(g.id);
    try {
      const res = await adminService.groupAction(g.id, g.frozen ? "unfreeze" : "freeze");
      notify(res?.message || "Updated.");
      setData((d) => ({
        ...d,
        items: d.items.map((it) => (it.id === g.id ? { ...it, frozen: !g.frozen } : it)),
      }));
    } catch (e) {
      notify(e?.response?.data?.message || "Action failed.");
    } finally {
      setBusy("");
    }
  };

  const items = data?.items || [];
  const stats = data?.stats || {};
  const counts = data?.counts || {};
  const healthy = Math.max((stats.totalGroups || 0) - (stats.frozen || 0), 0);
  const healthyPct = stats.totalGroups ? Math.round((healthy / stats.totalGroups) * 100) : 100;

  const kpis = [
    { label: "ACTIVE GROUP PODS", value: num(stats.totalGroups), icon: "diversity_3", cls: "bg-emerald-50 text-emerald-600", sub: "Total groups" },
    { label: "TOTAL POOLED VOLUME", value: money(stats.volume), icon: "account_balance_wallet", cls: "bg-indigo-50 text-indigo-600", sub: "Across all groups" },
    { label: "AVG DAG COMPRESSION", value: `${stats.avgCompression ?? 0}%`, icon: "compress", cls: "bg-zinc-100 text-indigo-600", sub: "Fewer transfers" },
    { label: "FROZEN / DISPUTED PODS", value: num(stats.frozen), icon: "gpp_maybe", cls: "bg-rose-50 text-rose-600", sub: "Held in review", danger: true },
  ];

  const currencies = stats.currencies || [];
  const maxCurrencyGroups = Math.max(1, ...currencies.map((c) => c.groups));

  return (
    <AdminLayout>
      <div className="flex flex-col w-full pt-4 gap-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="flex flex-col gap-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">GROUP POD GOVERNANCE • LIVE DAG SYNC</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 tracking-tight">Group Management</h1>
            <p className="text-sm text-zinc-500 max-w-2xl">Monitor active split pods, circular debt compression ratios, and multi-currency escrow health.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button type="button" onClick={exportCsv} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-zinc-800 text-sm font-semibold shadow-sm border border-[#EFECE6] hover:bg-zinc-50 transition-all">
              <span className="material-symbols-outlined text-[18px] text-zinc-500">download</span>
              <span>Export Pod Matrix</span>
            </button>
            <button type="button" onClick={runNetting} disabled={!!busy} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold shadow-sm hover:bg-emerald-700 transition-all disabled:opacity-60">
              <span className={`material-symbols-outlined text-[18px] ${busy === "netting" ? "animate-spin" : ""}`}>hub</span>
              <span>{busy === "netting" ? "Running..." : "Run Global Netting"}</span>
            </button>
            <button type="button" onClick={() => { setFilter("disputed"); setPage(1); }} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-50 text-rose-700 text-sm font-semibold shadow-sm hover:bg-rose-100 transition-all">
              <span className="material-symbols-outlined text-[18px]">flag</span>
              <span>+ Flagged Pods ({counts.disputed ?? 0})</span>
            </button>
          </div>
        </div>

        {/* KPI cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {kpis.map((k) => (
            <div key={k.label} className="bg-white rounded-xl p-6 shadow-sm border border-[#EFECE6] hover:shadow-md transition-all flex flex-col justify-between gap-4">
              <div className="flex items-start justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">{k.label}</span>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${k.cls}`}>
                  <span className="material-symbols-outlined text-[20px]">{k.icon}</span>
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <span className={`text-2xl font-extrabold font-mono tabular-nums ${k.danger ? "text-rose-600" : "text-zinc-900"}`}>{k.value}</span>
                <span className="text-xs text-zinc-500">{k.sub}</span>
              </div>
            </div>
          ))}
        </div>

        {error && (
          <div role="alert" className="rounded-xl border border-red-200 bg-red-50 text-red-700 text-sm px-4 py-3">{error}</div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left */}
          <div className="lg:col-span-8 flex flex-col gap-4 min-w-0">
            {/* Search + filters */}
            <div className="bg-white rounded-xl p-4 shadow-sm border border-[#EFECE6] flex flex-col gap-4">
              <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-50">
                <span className="material-symbols-outlined text-[20px] text-zinc-400">search</span>
                <input
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  className="w-full bg-transparent text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none"
                  placeholder="Search by Pod ID (#GRP-...), Group Name, Host Handle, or Currency..."
                  type="text"
                />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {FILTERS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => { setFilter(f.id); setPage(1); }}
                    className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                      filter === f.id ? "bg-emerald-600 text-white shadow-sm" : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200"
                    }`}
                  >
                    {f.label}
                    {f.id === "all" && ` (${num(counts.all)})`}
                    {f.id === "disputed" && ` (${counts.disputed ?? 0})`}
                  </button>
                ))}
              </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-xl shadow-sm border border-[#EFECE6] overflow-hidden">
              <div className="px-6 py-3 bg-zinc-50 flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">ACTIVE POD DIRECTORY</span>
                <span className="text-xs text-zinc-500">Showing {items.length} of {num(data?.total)}</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-zinc-50/60">
                      <th className="px-6 py-3 text-[11px] font-bold uppercase tracking-wider text-zinc-500">Pod Name &amp; ID</th>
                      <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-zinc-500">Members</th>
                      <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-zinc-500">Volume &amp; Netting</th>
                      <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-zinc-500">Status</th>
                      <th className="px-6 py-3 text-[11px] font-bold uppercase tracking-wider text-zinc-500 text-right">Quick Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr><td colSpan={5} className="px-6 py-6 text-sm text-zinc-500 text-center">Loading pods...</td></tr>
                    ) : items.length === 0 ? (
                      <tr><td colSpan={5} className="px-6 py-6 text-sm text-zinc-500 text-center">No groups found.</td></tr>
                    ) : (
                      items.map((g) => (
                        <tr
                          key={g.id}
                          className={`hover:bg-zinc-50/60 transition-colors cursor-pointer ${g.frozen ? "bg-rose-50/20" : ""}`}
                          onClick={() => navigate(`/admin/groups/${g.id}`)}
                        >
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${g.frozen ? "bg-rose-50 text-rose-600" : "bg-emerald-50 text-emerald-600"}`}>
                                <span className="material-symbols-outlined text-[18px]">{g.frozen ? "warning" : "diversity_3"}</span>
                              </div>
                              <div className="flex flex-col min-w-0">
                                <span className="text-sm font-semibold text-zinc-900 truncate">{g.name}</span>
                                <span className="text-xs text-zinc-500">#{g.id.slice(-6).toUpperCase()} • Host {g.hostHandle ? `@${g.hostHandle}` : g.host}</span>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-4">
                            <div className="flex items-center">
                              <div className="flex -space-x-2">
                                <span className="w-7 h-7 rounded-full bg-emerald-600 text-white text-[11px] font-bold flex items-center justify-center">{initials(g.host)}</span>
                                {g.members > 1 && (
                                  <span className="w-7 h-7 rounded-full bg-indigo-100 text-indigo-700 text-[11px] font-bold flex items-center justify-center">+{g.members - 1}</span>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-4">
                            <div className="flex flex-col gap-1">
                              <span className="text-sm font-semibold text-zinc-900 tabular-nums">{money(g.volume, g.currency)}</span>
                              <div className="flex items-center gap-2">
                                <div className="w-16 h-1.5 rounded-full bg-zinc-200 overflow-hidden">
                                  <div className={`h-full rounded-full ${g.frozen ? "bg-rose-500" : "bg-emerald-500"}`} style={{ width: `${g.compression}%` }} />
                                </div>
                                <span className="text-xs text-zinc-500">{g.compression}% net</span>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-4">
                            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                              g.frozen ? "bg-zinc-200 text-zinc-600" : g.velocity ? "bg-rose-50 text-rose-700" : "bg-emerald-50 text-emerald-700"
                            }`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${g.frozen ? "bg-zinc-400" : g.velocity ? "bg-rose-500 animate-ping" : "bg-emerald-500"}`} />
                              {g.frozen ? "Frozen" : g.velocity ? "Split Burst" : "Healthy"}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                            <div className="inline-flex items-center gap-1.5">
                              <button type="button" onClick={() => navigate(`/admin/groups/${g.id}`)} className="px-2.5 py-1.5 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-zinc-800 text-xs font-semibold transition-colors">Inspect Pod</button>
                              <button
                                type="button"
                                disabled={!!busy}
                                onClick={() => toggleFreeze(g)}
                                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors disabled:opacity-60 ${
                                  g.frozen ? "bg-zinc-200 text-zinc-700 hover:bg-zinc-300" : "bg-rose-50 text-rose-700 hover:bg-rose-100"
                                }`}
                              >
                                {g.frozen ? "Unfreeze" : "Freeze"}
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              {!loading && items.length > 0 && (
                <div className="flex items-center justify-between px-6 py-3 border-t border-zinc-100">
                  <span className="text-xs text-zinc-500">Page {data.page} of {data.pages}</span>
                  <div className="flex items-center gap-1">
                    <button type="button" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1} className="w-8 h-8 rounded-xl bg-zinc-100 text-zinc-600 hover:bg-zinc-200 flex items-center justify-center disabled:opacity-40">
                      <span className="material-symbols-outlined text-[18px]">chevron_left</span>
                    </button>
                    <button type="button" onClick={() => setPage((p) => Math.min(data.pages, p + 1))} disabled={page >= data.pages} className="w-8 h-8 rounded-xl bg-zinc-100 text-zinc-600 hover:bg-zinc-200 flex items-center justify-center disabled:opacity-40">
                      <span className="material-symbols-outlined text-[18px]">chevron_right</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right */}
          <div className="lg:col-span-4 flex flex-col gap-6 min-w-0">
            {/* Platform insights */}
            <div className="bg-white rounded-xl p-6 shadow-md border border-[#EFECE6] flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">PLATFORM INSIGHTS</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-50 text-emerald-700">LIVE</span>
              </div>
              <div className="p-4 rounded-xl bg-zinc-50 flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-base font-bold text-zinc-900">Platform Health</span>
                  <span className="material-symbols-outlined text-[20px] text-emerald-600">monitoring</span>
                </div>
                <p className="text-xs text-zinc-500 leading-relaxed">
                  Across all groups. Frozen groups can't add expenses or settle up until an admin unfreezes them.
                </p>
                <div className="w-full h-2 rounded-full bg-zinc-200 overflow-hidden flex">
                  <div className="h-full bg-emerald-500" style={{ width: `${healthyPct}%` }} />
                  <div className="h-full bg-rose-500" style={{ width: `${100 - healthyPct}%` }} />
                </div>
                <div className="flex items-center justify-between text-[10px] font-bold uppercase text-zinc-500">
                  <span>Healthy {healthy}</span>
                  <span>Frozen {stats.frozen ?? 0}</span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="p-2 rounded-xl bg-zinc-50 flex flex-col">
                  <span className="text-[10px] font-bold uppercase text-zinc-500">ACTIVE GROUPS</span>
                  <span className="text-sm font-bold text-zinc-900">{num(healthy)}</span>
                </div>
                <div className="p-2 rounded-xl bg-zinc-50 flex flex-col">
                  <span className="text-[10px] font-bold uppercase text-zinc-500">FROZEN GROUPS</span>
                  <span className="text-sm font-bold text-rose-600">{num(stats.frozen)}</span>
                </div>
                <div className="p-2 rounded-xl bg-zinc-50 flex flex-col">
                  <span className="text-[10px] font-bold uppercase text-zinc-500">AVG FEWER PAYMENTS</span>
                  <span className="text-sm font-bold text-zinc-900">{stats.avgCompression ?? 0}%</span>
                </div>
                <div className="p-2 rounded-xl bg-zinc-50 flex flex-col">
                  <span className="text-[10px] font-bold uppercase text-zinc-500">TOTAL EXPENSES</span>
                  <span className="text-sm font-bold text-zinc-900">{money(stats.volume)}</span>
                </div>
              </div>
            </div>

            {/* Top currencies */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-[#EFECE6] flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">TOP CURRENCIES</span>
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold uppercase">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> LIVE DATA
                </span>
              </div>
              <div className="flex flex-col gap-2">
                {currencies.length === 0 ? (
                  <p className="text-sm text-zinc-500">No groups yet.</p>
                ) : (
                  currencies.map((c) => (
                    <div key={c.code} className="flex flex-col gap-1 p-2 rounded-xl bg-zinc-50">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-zinc-900">{c.code}</span>
                        <span className="text-xs text-zinc-500">{c.groups} {c.groups === 1 ? "group" : "groups"}</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-zinc-200 overflow-hidden">
                        <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${Math.round((c.groups / maxCurrencyGroups) * 100)}%` }} />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {toast && (
        <div className="fixed bottom-6 right-6 bg-white shadow-xl rounded-xl p-4 flex items-center gap-2 z-50 border border-[#EFECE6]">
          <span className="material-symbols-outlined text-emerald-600">check_circle</span>
          <span className="text-sm text-zinc-900">{toast}</span>
        </div>
      )}
    </AdminLayout>
  );
}