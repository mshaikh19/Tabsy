import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AppLayout from "../../components/layout/AppLayout";
import Breadcrumbs from "../../components/layout/Breadcrumbs";
import { BALANCES_TABS } from "../../constants/balancesNav";
import { useAuth } from "../../context/AuthContext";
import { loadBalanceSnapshot, formatBalanceMoney, getBalanceInitials } from "./balanceData";

const RIBBON = BALANCES_TABS;
const PAGE_SIZE = 8;

const METHODS = {
  venmo: { label: "Venmo transfer", icon: "send" },
  apple_pay: { label: "Apple Pay", icon: "smartphone" },
  zelle: { label: "Zelle transfer", icon: "bolt" },
  bank: { label: "Bank transfer", icon: "account_balance" },
  cash: { label: "Cash", icon: "payments" },
  other: { label: "Other method", icon: "swap_horiz" },
  manual: { label: "Manual record", icon: "edit_note" },
};
const methodMeta = (id) => METHODS[id] || METHODS.manual;

const STATUS = {
  paid: { label: "Cleared", cls: "bg-matcha-100 text-matcha-800", dot: "bg-matcha-600" },
  pending: { label: "Pending", cls: "bg-buttercup-100 text-buttercup-700", dot: "bg-buttercup-700" },
  requested: { label: "Requested", cls: "bg-sky-100 text-sky-700", dot: "bg-sky-600" },
};
const statusMeta = (id) => STATUS[id] || STATUS.pending;

const FILTERS = [
  { id: "all", label: "All Settlements" },
  { id: "paid", label: "You Paid" },
  { id: "received", label: "You Received" },
  { id: "open", label: "Open" },
];

const RANGES = [
  { id: "all", label: "All time" },
  { id: "30", label: "Last 30 days" },
  { id: "90", label: "Last 90 days" },
  { id: "year", label: "This year" },
];

const getId = (value) => String(typeof value === "object" ? value?._id || value?.id || "" : value || "");

const formatDay = (iso) =>
  new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
const formatTime = (iso) =>
  new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
const formatMonth = (iso) =>
  new Date(iso).toLocaleDateString("en-US", { month: "long", year: "numeric" });

function buildHistory(snapshot, userId) {
  const groupNames = new Map(snapshot.groups.map((group) => [String(group.id), group]));
  const items = [];
  snapshot.settlements.forEach((entry) => {
    const group = groupNames.get(String(entry.groupId));
    (entry.records || []).forEach((record) => {
      const fromId = getId(record.fromUser);
      const toId = getId(record.toUser);
      if (fromId !== userId && toId !== userId) return;
      const outgoing = fromId === userId;
      const peer = outgoing ? record.toUser : record.fromUser;
      items.push({
        id: String(record._id),
        type: outgoing ? "paid" : "received",
        amount: Number(record.amount) || 0,
        currency: record.currency || group?.currency || "INR",
        peer: (peer && peer.name) || "Group member",
        peerEmoji: (peer && peer.avatarEmoji) || "",
        myRole: outgoing ? "Payer" : "Payee",
        title: group?.name || "Group settlement",
        groupName: group?.name || "Group",
        method: record.method || "manual",
        status: record.status || "pending",
        note: record.note || "",
        date: record.settledAt || record.createdAt,
        createdAt: record.createdAt,
      });
    });
  });
  return items.sort((a, b) => new Date(b.date) - new Date(a.date));
}

export default function SettlementHistory() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const userId = getId(user?._id || user?.id);
  const primaryCurrency = user?.currency || "INR";

  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [activeId, setActiveId] = useState(null);
  const [filter, setFilter] = useState("all");
  const [range, setRange] = useState("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("recent");
  const [page, setPage] = useState(1);
  const [verifyVal, setVerifyVal] = useState("");
  const [verifyState, setVerifyState] = useState("idle");
  const [copied, setCopied] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [toast, setToast] = useState(null);

  function showToast(message) {
    setToast(message);
    setTimeout(() => setToast(null), 2800);
  }

  async function load() {
    setLoading(true);
    setLoadError("");
    try {
      const snapshot = await loadBalanceSnapshot();
      setRecords(buildHistory(snapshot, userId));
    } catch (err) {
      setLoadError(err?.response?.data?.message || err?.message || "Could not load settlement history.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (userId) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  useEffect(() => {
    setPage(1);
  }, [filter, query, sort, range]);

  const paidCount = records.filter((r) => r.status === "paid").length;
  const openCount = records.length - paidCount;
  const clearancePct = records.length ? Math.round((paidCount / records.length) * 100) : 0;

  const stats = useMemo(() => {
    const settledMinor = records
      .filter((r) => r.status === "paid" && r.currency === primaryCurrency)
      .reduce((sum, r) => sum + r.amount, 0);
    const activeGroups = new Set(records.map((r) => r.groupName)).size;
    return [
      {
        label: "Total Settled",
        value: formatBalanceMoney(settledMinor, primaryCurrency),
        icon: "payments",
        iconCls: "bg-matcha-50 text-primary border border-matcha-100",
        sub: `${paidCount} cleared transaction${paidCount === 1 ? "" : "s"}`,
      },
      {
        label: "Open Records",
        value: String(openCount),
        icon: "pending_actions",
        iconCls: "bg-buttercup-50 text-buttercup-700 border border-buttercup-100",
        sub: openCount ? "Awaiting confirmation" : "Nothing outstanding",
      },
      {
        label: "Settlement Records",
        value: String(records.length),
        icon: "receipt_long",
        iconCls: "bg-secondary-fixed text-secondary border border-secondary-fixed",
        sub: `Across ${activeGroups} circle${activeGroups === 1 ? "" : "s"}`,
      },
      {
        label: "Clearance Rate",
        value: `${clearancePct}%`,
        icon: "verified",
        iconCls: "bg-matcha-50 text-primary border border-matcha-200",
        sub: `${paidCount} paid · ${openCount} open`,
      },
    ];
  }, [records, paidCount, openCount, clearancePct, primaryCurrency]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const now = Date.now();
    let list = records.filter((it) => {
      const dirOk =
        filter === "all" ||
        (filter === "open" ? it.status !== "paid" : it.type === filter);
      const qOk =
        !q ||
        it.title.toLowerCase().includes(q) ||
        it.peer.toLowerCase().includes(q) ||
        it.id.toLowerCase().includes(q) ||
        it.note.toLowerCase().includes(q) ||
        methodMeta(it.method).label.toLowerCase().includes(q);
      let rangeOk = true;
      if (range === "30") rangeOk = now - new Date(it.date).getTime() <= 30 * 864e5;
      else if (range === "90") rangeOk = now - new Date(it.date).getTime() <= 90 * 864e5;
      else if (range === "year") rangeOk = new Date(it.date).getFullYear() === new Date().getFullYear();
      return dirOk && qOk && rangeOk;
    });
    if (sort === "amount") list = [...list].sort((a, b) => b.amount - a.amount);
    return list;
  }, [records, filter, query, sort, range]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = useMemo(
    () => filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [filtered, safePage]
  );

  const grouped = useMemo(() => {
    const map = new Map();
    pageItems.forEach((it) => {
      const key = formatMonth(it.date);
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(it);
    });
    return Array.from(map.entries());
  }, [pageItems]);

  const selected = records.find((r) => r.id === activeId) || pageItems[0] || null;

  const chart = useMemo(() => {
    const now = new Date();
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({
        key: `${d.getFullYear()}-${d.getMonth()}`,
        label: d.toLocaleDateString("en-US", { month: "short" }).toUpperCase(),
        total: 0,
        count: 0,
      });
    }
    records.forEach((r) => {
      if (r.currency !== primaryCurrency) return;
      const d = new Date(r.date);
      const match = months.find((m) => m.key === `${d.getFullYear()}-${d.getMonth()}`);
      if (match) {
        match.total += Math.abs(r.amount);
        match.count += 1;
      }
    });
    const max = Math.max(...months.map((m) => m.total), 1);
    const peak = months.reduce((best, m) => (m.total > best.total ? m : best), months[0]);
    const last = months[months.length - 1];
    const prev = months[months.length - 2];
    const trendPct = prev && prev.total > 0 ? Math.round(((last.total - prev.total) / prev.total) * 100) : 0;
    return { months, max, peak, last, prev, trendPct };
  }, [records, primaryCurrency]);

  function copyId() {
    if (!selected) return;
    try {
      navigator.clipboard?.writeText(selected.id);
    } catch {
      /* clipboard unavailable */
    }
    setCopied(true);
    showToast(`Copied record #${selected.id.slice(0, 8)}`);
    setTimeout(() => setCopied(false), 1600);
  }

  function runVerify(e) {
    e.preventDefault();
    const q = verifyVal.trim().replace(/^#/, "").toLowerCase();
    if (q.length < 6) {
      setVerifyState("fail");
      showToast("Enter at least 6 characters of a record ID");
      return;
    }
    setVerifyState("loading");
    setTimeout(() => {
      const found = records.find((r) => r.id.toLowerCase() === q || r.id.toLowerCase().startsWith(q));
      setVerifyState(found ? "done" : "fail");
      showToast(found ? "Record found in your ledger" : "No matching record in your ledger");
    }, 500);
  }

  function runExport() {
    setExporting(true);
    setTimeout(() => {
      try {
        const rows = [
          ["Record ID", "Date", "Direction", "Circle", "Peer", "Amount", "Currency", "Method", "Status", "Note"],
          ...filtered.map((it) => [
            it.id,
            new Date(it.date).toISOString(),
            it.type === "paid" ? "You paid" : "You received",
            it.groupName,
            it.peer,
            (it.amount / 100).toFixed(2),
            it.currency,
            methodMeta(it.method).label,
            statusMeta(it.status).label,
            it.note,
          ]),
        ];
        const csv = rows
          .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
          .join("\n");
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "tabsy-settlement-history.csv";
        a.click();
        URL.revokeObjectURL(url);
        showToast(`Exported ${filtered.length} record${filtered.length === 1 ? "" : "s"} (CSV)`);
      } catch {
        showToast("Export failed — try again");
      } finally {
        setExporting(false);
      }
    }, 600);
  }

  const amountCls = selected
    ? selected.type === "paid"
      ? "text-tertiary"
      : "text-primary"
    : "text-on-surface";
  const selectedStatus = selected ? statusMeta(selected.status) : statusMeta("pending");

  const hasAny = !loading && !loadError && records.length > 0;

  return (
    <AppLayout>
      <main className="w-full min-h-screen overflow-x-clip">
        <div className="max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Breadcrumbs
            items={[
              { label: "Balances", to: "/balances", icon: "account_balance_wallet" },
              { label: "Settlement History" },
            ]}
            status={
              loading
                ? { label: "Loading ledger", note: "Fetching settlements" }
                : { label: `${records.length} record${records.length === 1 ? "" : "s"}`, note: `${paidCount} cleared` }
            }
          />

          {/* Header card */}
          <div className="relative overflow-hidden rounded-2xl bg-surface-container-lowest shadow-sm shadow-zinc-900/5 border border-outline-variant/60 w-full px-4 py-3.5 sm:px-5 mb-5">
            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
              <div className="flex flex-col gap-1.5 min-w-0">
                <div className="flex items-center flex-wrap gap-1.5">
                  <span className="px-2 py-0.5 rounded-full bg-primary-fixed/40 text-on-primary-fixed-variant font-label-caps text-label-caps uppercase flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary-container animate-pulse" />
                    Balances Studio
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-matcha-100 border border-matcha-200 text-matcha-800 text-[11px] font-bold font-mono flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-matcha-600" />
                    {loading ? "SYNCING" : `${clearancePct}% CLEARED`}
                  </span>
                </div>
                <h1 className="text-xl sm:text-2xl font-extrabold text-on-surface tracking-tight leading-none">Settlement History</h1>
                <p className="font-body-sm text-body-sm text-on-surface-variant max-w-2xl leading-snug">
                  Every settle-up you recorded — filtered live from your circles. Inspect status, method and memo for each record.
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Link to="/balances" className="px-3.5 py-2 rounded-xl bg-surface-container-low hover:bg-surface-container text-on-surface font-title-md text-xs font-semibold transition-colors flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-base">arrow_back</span>
                  Back to Balances
                </Link>
              </div>
            </div>

            {/* Ribbon */}
            <div className="relative z-10 mt-3 pt-3 border-t border-surface-container flex items-center gap-1.5 overflow-x-auto">
              {RIBBON.map((t) => {
                const active = t.id === "history";
                const cls = `px-3.5 py-2 rounded-xl font-title-md text-xs flex items-center gap-1.5 whitespace-nowrap transition-all ${
                  active ? "bg-matcha-100 text-matcha-800 font-bold shadow-sm" : "text-on-surface-variant hover:bg-surface-container font-semibold"
                }`;
                const inner = (
                  <>
                    <span className="material-symbols-outlined text-base" style={active ? { fontVariationSettings: "'FILL' 1" } : undefined}>{t.icon}</span>
                    <span>{t.label}</span>
                    {t.id === "pending" && openCount > 0 && <span className="bg-peach-100 text-tertiary text-[10px] font-bold px-1.5 py-0.5 rounded-full">{openCount}</span>}
                    {active && <span className="w-1.5 h-1.5 rounded-full bg-primary" />}
                  </>
                );
                return t.to ? (
                  <Link key={t.id} to={t.to} className={cls}>{inner}</Link>
                ) : (
                  <button key={t.id} type="button" className={cls} aria-current={active ? "page" : undefined}>{inner}</button>
                );
              })}
            </div>
          </div>

          {/* Telemetry strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {stats.map((s) => (
              <div key={s.label} className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm border border-surface-container flex flex-col justify-between hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant font-mono break-words">{s.label}</span>
                  <div className={`w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 ${s.iconCls}`}>
                    <span className="material-symbols-outlined text-[20px]">{s.icon}</span>
                  </div>
                </div>
                <div>
                  <div className="font-numeric-balance-lg text-numeric-balance-lg leading-tight font-extrabold tracking-tight text-on-surface">
                    {loading ? <span className="inline-block w-20 h-6 rounded bg-surface-container animate-pulse" /> : s.value}
                  </div>
                  <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                    <span className="text-[12px] text-on-surface-variant break-words">{loading ? "…" : s.sub}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {loadError && (
            <div className="mb-5 bg-peach-100 border border-peach-200 text-tertiary rounded-2xl p-4 flex items-center justify-between gap-3 flex-wrap">
              <span className="text-sm font-semibold flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px]">error</span>
                {loadError}
              </span>
              <button type="button" onClick={load} className="px-3.5 py-1.5 rounded-xl bg-tertiary text-white text-xs font-bold hover:opacity-90 transition-opacity">
                Retry
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* LEFT RAIL — audit stream */}
            <section className="lg:col-span-7 min-w-0 flex flex-col gap-4">
              {/* Toolbar */}
              <div className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm border border-surface-container flex flex-col gap-3">
                <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
                  <div className="relative flex-1">
                    <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-outline text-[19px]">search</span>
                    <input
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      className="w-full bg-surface-container-low focus:bg-surface-container-lowest pl-10 pr-4 py-2 rounded-xl font-body-md text-[13px] text-on-surface placeholder:text-on-surface-variant/70 border border-transparent focus:border-primary/40 outline-none transition-all"
                      placeholder="Search by circle, peer, method or memo..."
                      type="text"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="relative inline-flex items-center bg-surface-container-low hover:bg-surface-container px-3 py-2 rounded-xl border border-surface-container transition-colors">
                      <span className="material-symbols-outlined text-[17px] text-outline mr-1.5">calendar_month</span>
                      <select
                        value={range}
                        onChange={(e) => setRange(e.target.value)}
                        className="bg-transparent font-title-md text-[13px] font-semibold text-on-surface outline-none cursor-pointer pr-5 appearance-none"
                      >
                        {RANGES.map((r) => (
                          <option key={r.id} value={r.id}>{r.label}</option>
                        ))}
                      </select>
                      <span className="material-symbols-outlined text-[16px] text-outline absolute right-1.5 pointer-events-none">expand_more</span>
                    </div>
                    <button
                      type="button"
                      onClick={runExport}
                      disabled={!filtered.length || exporting}
                      className="bg-secondary text-white hover:bg-secondary/90 px-3.5 py-2 rounded-xl font-title-md text-[13px] font-semibold transition-all shadow-sm flex items-center gap-1.5 whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <span className={`material-symbols-outlined text-[17px] ${exporting ? "animate-spin" : ""}`}>{exporting ? "sync" : "download"}</span>
                      {exporting ? "Generating..." : "Export (CSV)"}
                    </button>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-1 border-t border-surface-container/60">
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                    {FILTERS.map((f) => {
                      const active = filter === f.id;
                      const count =
                        f.id === "all"
                          ? records.length
                          : f.id === "open"
                          ? openCount
                          : records.filter((r) => r.type === f.id).length;
                      return (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setFilter(f.id)}
                          className={`px-3 py-1 rounded-full font-title-md text-[12px] flex items-center gap-1.5 shrink-0 transition-all ${
                            active ? "bg-primary text-white font-bold shadow-sm" : "bg-surface-container text-on-surface-variant font-semibold hover:bg-surface-container-high"
                          }`}
                        >
                          <span>{f.label}</span>
                          <span className={`text-[10px] px-1.5 rounded-full font-extrabold ${active ? "bg-white/25 text-white" : "bg-surface-container-highest text-on-surface-variant"}`}>{count}</span>
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex items-center gap-1.5 self-end sm:self-auto shrink-0">
                    <span className="text-[12px] text-on-surface-variant">Sort:</span>
                    <div className="flex items-center bg-surface-container rounded-lg p-0.5">
                      {[{ id: "recent", l: "Recent" }, { id: "amount", l: "Amount" }].map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => setSort(s.id)}
                          className={`px-2 py-0.5 rounded-md font-body-sm text-[11px] transition-colors ${sort === s.id ? "bg-surface-container-lowest text-primary font-bold shadow-sm" : "text-on-surface-variant font-medium hover:text-on-surface"}`}
                        >
                          {s.l}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Stream header */}
              <div className="flex items-center justify-between gap-2 px-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="font-headline-sm text-headline-sm text-on-surface font-extrabold tracking-tight">Audit Stream</h2>
                  <span className="bg-primary/10 text-primary font-label-caps text-[11px] font-bold px-2 py-0.5 rounded-full">Click to Inspect</span>
                </div>
                <span className="text-[12px] text-on-surface-variant font-medium shrink-0">
                  {loading ? "Loading…" : `${filtered.length} of ${records.length} records`}
                </span>
              </div>

              {/* Grouped list */}
              <div className="flex flex-col gap-4">
                {loading && (
                  <div className="flex flex-col gap-2.5">
                    {[0, 1, 2].map((n) => (
                      <div key={n} className="rounded-2xl p-4 bg-surface-container-lowest border border-surface-container animate-pulse flex items-start gap-3">
                        <div className="w-11 h-11 rounded-2xl bg-surface-container shrink-0" />
                        <div className="flex-1 space-y-2">
                          <div className="h-4 w-1/3 rounded bg-surface-container" />
                          <div className="h-3 w-1/2 rounded bg-surface-container-low" />
                        </div>
                        <div className="h-5 w-20 rounded bg-surface-container shrink-0" />
                      </div>
                    ))}
                  </div>
                )}

                {!loading && records.length === 0 && (
                  <div className="bg-surface-container-lowest rounded-2xl p-10 border border-dashed border-surface-container-high text-center">
                    <div className="w-14 h-14 rounded-2xl bg-primary-fixed/40 flex items-center justify-center mx-auto mb-3">
                      <span className="material-symbols-outlined text-[28px] text-primary">history</span>
                    </div>
                    <h3 className="font-title-md text-[15px] font-bold text-on-surface mb-1">No settlements yet</h3>
                    <p className="text-sm text-on-surface-variant max-w-sm mx-auto mb-4">
                      When you settle up in a circle, every record lands here with its status, method and memo.
                    </p>
                    <Link to="/settle-up" className="inline-flex items-center gap-1.5 bg-primary text-white px-4 py-2 rounded-xl font-title-md text-[13px] font-bold hover:bg-primary/95 transition-colors">
                      <span className="material-symbols-outlined text-[17px]">payments</span>
                      Record a Settlement
                    </Link>
                  </div>
                )}

                {!loading && records.length > 0 && filtered.length === 0 && (
                  <div className="bg-surface-container-lowest rounded-2xl p-10 border border-dashed border-surface-container-high text-center text-on-surface-variant text-sm">
                    No settlements match this filter.
                  </div>
                )}

                {!loading &&
                  grouped.map(([month, items]) => (
                    <div key={month}>
                      <div className="flex items-center gap-2 mb-2 px-1">
                        <span className="font-label-caps text-[11px] font-extrabold text-on-surface-variant uppercase tracking-wider">{month}</span>
                        <div className="flex-grow h-px bg-surface-container" />
                      </div>
                      <div className="flex flex-col gap-2.5">
                        {items.map((it) => (
                          <LedgerRow
                            key={it.id}
                            item={it}
                            active={selected?.id === it.id}
                            onSelect={() => setActiveId(it.id)}
                            onOpen={() =>
                              navigate("/settlement-details", {
                                state: { settlementId: it.id, settlement: it },
                              })
                            }
                          />
                        ))}
                      </div>
                    </div>
                  ))}
              </div>

              {/* Pagination */}
              {!loading && filtered.length > PAGE_SIZE && (
                <div className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm border border-surface-container flex items-center justify-between">
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => setPage(safePage - 1)}
                    className="px-3.5 py-1.5 rounded-xl bg-surface-container-low text-on-surface font-title-md text-[13px] font-semibold flex items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-surface-container transition-colors"
                  >
                    <span className="material-symbols-outlined text-[16px]">chevron_left</span>
                    Prev
                  </button>
                  <span className="text-[13px] font-semibold text-on-surface-variant">
                    Page <span className="text-on-surface">{safePage}</span> of {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => setPage(safePage + 1)}
                    className="px-3.5 py-1.5 rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface font-title-md text-[13px] font-semibold transition-colors flex items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next
                    <span className="material-symbols-outlined text-[16px]">chevron_right</span>
                  </button>
                </div>
              )}
            </section>

            {/* RIGHT RAIL — voucher inspector */}
            <aside className="lg:col-span-5 min-w-0 flex flex-col gap-4 lg:sticky lg:top-4">
              {/* Voucher inspector */}
              <div className="bg-surface-container-lowest rounded-3xl p-5 shadow-sm border border-surface-container">
                {!selected ? (
                  <div className="text-center py-8">
                    <div className="w-12 h-12 rounded-2xl bg-surface-container flex items-center justify-center mx-auto mb-3">
                      <span className="material-symbols-outlined text-[24px] text-outline">receipt_long</span>
                    </div>
                    <h3 className="font-title-md text-[14px] font-bold text-on-surface mb-1">
                      {loading ? "Loading records…" : "No record selected"}
                    </h3>
                    <p className="text-[12px] text-on-surface-variant">
                      {loading ? "Fetching your settlements" : "Pick a record from the stream to inspect its details."}
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="flex items-start justify-between gap-3 pb-3.5 border-b border-surface-container">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-full bg-primary animate-ping" />
                          <span className="text-[11px] font-extrabold text-primary uppercase tracking-widest font-label-caps">Settlement Record</span>
                        </div>
                        <h3 className="font-headline-sm text-headline-sm font-extrabold text-on-surface mt-1 break-words">{selected.title}</h3>
                        <p className="text-[12px] text-on-surface-variant">
                          {formatDay(selected.date)} • {formatTime(selected.date)}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <div className={`font-numeric-balance-lg text-numeric-balance-lg font-black break-words ${amountCls}`}>
                          {selected.type === "paid" ? "−" : "+"}
                          {formatBalanceMoney(selected.amount, selected.currency)}
                        </div>
                        <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full font-label-caps mt-1 ${selectedStatus.cls}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${selectedStatus.dot}`} />
                          {selectedStatus.label}
                        </span>
                      </div>
                    </div>

                    {/* Routing ribbon */}
                    <div className="py-3.5 flex items-center justify-between gap-2 border-b border-surface-container/60">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-10 h-10 rounded-2xl bg-primary-fixed/60 flex items-center justify-center font-bold text-on-primary-fixed text-sm border border-primary-fixed-dim shrink-0">
                          {selected.myRole === "Payer" ? "YOU" : getBalanceInitials(selected.peer)}
                        </div>
                        <div className="min-w-0">
                          <span className="text-[10px] text-outline uppercase block font-semibold font-label-caps">Payer</span>
                          <span className="font-title-md text-[13px] font-bold text-on-surface break-words block">
                            {selected.myRole === "Payer" ? `${user?.name || "You"} (You)` : selected.peer}
                          </span>
                        </div>
                      </div>
                      <div className="flex flex-col items-center px-1 shrink-0">
                        <span className="material-symbols-outlined text-[18px] text-primary">arrow_forward</span>
                        <span className="text-[9px] text-outline font-medium tracking-tight">RECORDED</span>
                      </div>
                      <div className="flex items-center gap-2.5 min-w-0 flex-row-reverse text-right">
                        <div className="w-10 h-10 rounded-2xl bg-secondary-fixed/80 flex items-center justify-center font-bold text-secondary text-sm border border-secondary-fixed shrink-0">
                          {selected.myRole === "Payer" ? getBalanceInitials(selected.peer) : "YOU"}
                        </div>
                        <div className="min-w-0">
                          <span className="text-[10px] text-outline uppercase block font-semibold font-label-caps">Payee</span>
                          <span className="font-title-md text-[13px] font-bold text-on-surface break-words block">
                            {selected.myRole === "Payer" ? selected.peer : `${user?.name || "You"} (You)`}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Rail & details */}
                    <div className="py-3.5 space-y-2.5 text-[12px]">
                      <div className="flex items-center justify-between gap-2 text-on-surface-variant">
                        <span className="flex items-center gap-1.5 min-w-0">
                          <span className="material-symbols-outlined text-[16px] text-outline">{methodMeta(selected.method).icon}</span>
                          <span className="font-medium">Method:</span>
                        </span>
                        <span className="font-semibold text-on-surface text-right break-words">{methodMeta(selected.method).label}</span>
                      </div>
                      <div className="flex items-center justify-between gap-2 text-on-surface-variant">
                        <span className="flex items-center gap-1.5 min-w-0">
                          <span className="material-symbols-outlined text-[16px] text-outline">group</span>
                          <span className="font-medium">Circle:</span>
                        </span>
                        <span className="font-semibold text-on-surface text-right break-words">{selected.groupName}</span>
                      </div>
                      <div className="flex items-center justify-between gap-2 text-on-surface-variant">
                        <span className="font-medium">Record ID:</span>
                        <div className="flex items-center gap-1 text-primary font-mono font-bold">
                          <span>#{selected.id.slice(0, 8)}</span>
                          <button type="button" onClick={copyId} className="hover:opacity-75 transition-opacity" title="Copy full record ID">
                            <span className="material-symbols-outlined text-[13px]">{copied ? "check" : "content_copy"}</span>
                          </button>
                        </div>
                      </div>
                      <div className="bg-surface-container-low rounded-2xl p-3 border border-surface-container mt-2">
                        <div className="flex items-center justify-between pb-1.5 mb-1.5 border-b border-surface-container/60">
                          <span className="text-[10px] text-outline uppercase font-bold tracking-wider font-label-caps">Memo</span>
                          <span className="text-[10px] text-outline font-label-caps">{methodMeta(selected.method).label}</span>
                        </div>
                        <p className="text-on-surface text-[12px] font-medium leading-relaxed break-words">
                          {selected.note || "No memo recorded for this settlement."}
                        </p>
                      </div>
                    </div>

                    {/* Record proof */}
                    <div className="p-3 bg-surface rounded-2xl border border-surface-container mb-3.5 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] text-primary font-extrabold flex items-center gap-1 font-label-caps">
                          <span className="material-symbols-outlined text-[14px]" style={{ fontVariationSettings: "'FILL' 1" }}>database</span>
                          LEDGER RECORD
                        </span>
                        <span className="text-[10px] text-outline font-label-caps">{selectedStatus.label}</span>
                      </div>
                      <div className="font-mono text-[11px] text-on-surface-variant break-all bg-surface-container-lowest px-2 py-1.5 rounded-lg border border-surface-container">
                        {selected.id}
                      </div>
                      <div className="flex items-center justify-between pt-1 text-[11px] text-on-surface-variant gap-2">
                        <span className="flex items-center gap-1 text-matcha-700 font-semibold">
                          <span className="w-1.5 h-1.5 rounded-full bg-matcha-600" /> Stored in your group ledger
                        </span>
                        <span className="text-outline font-medium text-right">
                          Created {formatDay(selected.createdAt || selected.date)}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-2">
                      <button
                        type="button"
                        onClick={copyId}
                        className="bg-primary text-white hover:bg-primary/95 py-2 px-3 rounded-xl font-title-md text-[12px] font-bold transition-all shadow-sm flex items-center justify-center gap-1.5"
                      >
                        <span className="material-symbols-outlined text-[16px]">{copied ? "check" : "content_copy"}</span>
                        {copied ? "Copied" : "Copy Record ID"}
                      </button>
                      <button
                        type="button"
                        onClick={runExport}
                        disabled={exporting}
                        className="bg-surface-container text-secondary hover:bg-surface-container-high py-2 px-3 rounded-xl font-title-md text-[12px] font-bold transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
                      >
                        <span className={`material-symbols-outlined text-[16px] ${exporting ? "animate-spin" : ""}`}>{exporting ? "sync" : "download"}</span>
                        Export CSV
                      </button>
                    </div>
                  </>
                )}
              </div>

              {/* Volume chart */}
              <div className="bg-surface-container-lowest rounded-3xl p-5 shadow-sm border border-surface-container">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <h3 className="font-headline-sm text-headline-sm text-on-surface font-extrabold tracking-tight">Settlement Volume</h3>
                    <p className="text-[12px] text-on-surface-variant">Last 6 Months ({primaryCurrency})</p>
                  </div>
                  <div className="w-8 h-8 rounded-xl bg-surface-container flex items-center justify-center text-outline">
                    <span className="material-symbols-outlined text-[18px]">bar_chart</span>
                  </div>
                </div>
                <div className="flex items-end justify-between gap-2 h-28 pt-3">
                  {loading
                    ? [0, 1, 2, 3, 4, 5].map((n) => (
                        <div key={n} className="flex flex-col items-center gap-1 flex-1">
                          <div className="w-full max-w-[26px] rounded-t-md bg-surface-container animate-pulse" style={{ height: "40px" }} />
                          <span className="text-[9px] font-semibold font-label-caps text-outline">—</span>
                        </div>
                      ))
                    : chart.months.map((b, idx) => {
                        const isCurrent = idx === chart.months.length - 1;
                        const isPeak = b.total > 0 && b.total === chart.peak.total;
                        const height = b.total ? Math.max(8, Math.round((b.total / chart.max) * 96)) : 4;
                        return (
                          <div key={b.key} className="flex flex-col items-center gap-1 flex-1">
                            <div
                              className={`w-full max-w-[26px] rounded-t-md ${
                                b.total === 0
                                  ? "bg-surface-container border border-dashed border-outline-variant"
                                  : isCurrent
                                  ? "bg-primary-container"
                                  : isPeak
                                  ? "bg-secondary-fixed-dim"
                                  : "bg-primary-fixed"
                              }`}
                              style={{ height: `${height}px` }}
                              title={`${b.count} record${b.count === 1 ? "" : "s"}`}
                            />
                            <span className={`text-[9px] font-semibold font-label-caps ${isCurrent ? "text-primary font-extrabold" : isPeak ? "text-secondary font-bold" : "text-outline"}`}>{b.label}</span>
                          </div>
                        );
                      })}
                </div>
                <div className="mt-2 pt-2.5 border-t border-surface-container flex items-center justify-between gap-2 text-[12px] text-on-surface-variant font-medium flex-wrap">
                  <span>
                    Peak Month:{" "}
                    <strong className="text-on-surface font-bold">
                      {loading ? "…" : chart.peak.total > 0 ? `${formatBalanceMoney(chart.peak.total, primaryCurrency)} (${chart.peak.label})` : `${formatBalanceMoney(0, primaryCurrency)} — no volume yet`}
                    </strong>
                  </span>
                  {!loading && chart.peak.total > 0 && (
                    <span className={`font-bold flex items-center gap-0.5 ${chart.trendPct >= 0 ? "text-primary" : "text-tertiary"}`}>
                      <span className="material-symbols-outlined text-[15px]">{chart.trendPct >= 0 ? "trending_up" : "trending_down"}</span>
                      {chart.trendPct >= 0 ? "+" : ""}{chart.trendPct}% MoM
                    </span>
                  )}
                </div>
              </div>

              {/* Verifier */}
              <div className="bg-surface-container-lowest rounded-3xl p-5 shadow-sm border border-surface-container">
                <div className="flex items-center gap-2 mb-1.5">
                  <div className="w-7 h-7 rounded-xl bg-primary-fixed flex items-center justify-center text-primary font-bold">
                    <span className="material-symbols-outlined text-[16px]">search_check</span>
                  </div>
                  <h3 className="font-title-md text-title-md text-on-surface font-extrabold">Record Lookup</h3>
                </div>
                <p className="text-[12px] text-on-surface-variant mb-3">
                  Paste a settlement record ID to check it exists in your ledger.
                </p>
                <form className="flex flex-col gap-2" onSubmit={runVerify}>
                  <input
                    value={verifyVal}
                    onChange={(e) => setVerifyVal(e.target.value)}
                    className="w-full bg-surface-container-low focus:bg-surface-container-lowest px-3 py-2 rounded-xl font-mono text-[12px] text-on-surface outline-none border border-surface-container focus:border-primary transition-all"
                    placeholder="e.g. 6b0fc81427f273ec731b90b2"
                    type="text"
                  />
                  <button type="submit" className="w-full bg-surface-container hover:bg-surface-container-high text-on-surface font-title-md text-[12px] font-bold py-2 rounded-xl transition-colors flex items-center justify-center gap-1.5 border border-surface-container-high">
                    <span className={`material-symbols-outlined text-[16px] ${verifyState === "loading" ? "animate-spin" : ""}`}>{verifyState === "loading" ? "sync" : "search"}</span>
                    {verifyState === "loading" ? "Searching..." : "Find Record"}
                  </button>
                </form>
                <div
                  className={`mt-2.5 p-2.5 rounded-xl border transition-all ${
                    verifyState === "done"
                      ? "bg-matcha-50 border-matcha-200"
                      : verifyState === "fail"
                      ? "bg-peach-100 border-peach-200"
                      : "bg-surface-container-low border-surface-container"
                  }`}
                >
                  <div className="flex items-center justify-between mb-0.5 gap-2">
                    <span className={`text-[10px] font-extrabold flex items-center gap-1 font-label-caps ${verifyState === "done" ? "text-matcha-800" : verifyState === "fail" ? "text-tertiary" : "text-on-surface-variant"}`}>
                      <span className="material-symbols-outlined text-[13px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                        {verifyState === "done" ? "check_circle" : verifyState === "fail" ? "cancel" : "info"}
                      </span>
                      {verifyState === "done" ? "RECORD FOUND IN LEDGER" : verifyState === "fail" ? "NO MATCHING RECORD" : "AWAITING A RECORD ID"}
                    </span>
                    <span className="text-[10px] text-outline">{records.length} loaded</span>
                  </div>
                  <div className="text-[10px] font-mono text-on-surface-variant break-all">
                    {verifyState === "done"
                      ? `Verified against ${records.length} settlement record${records.length === 1 ? "" : "s"}`
                      : verifyState === "fail"
                      ? "Check the ID and try again — it must belong to one of your circles."
                      : "Lookup runs entirely against your own settlement records."}
                  </div>
                </div>
              </div>
            </aside>
          </div>

          {!loading && !hasAny && !loadError && (
            <p className="text-center text-[12px] text-on-surface-variant mt-4">
              Settlement records appear here as soon as you record a settle-up in any circle.
            </p>
          )}
        </div>
      </main>

      {toast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 bg-inverse-surface text-inverse-on-surface px-4 py-2.5 rounded-full shadow-2xl">
          <span className="material-symbols-outlined text-[18px] text-primary-fixed">check_circle</span>
          <span className="text-xs font-semibold">{toast}</span>
        </div>
      )}
    </AppLayout>
  );
}

function LedgerRow({ item, active, onSelect, onOpen }) {
  const meta = statusMeta(item.status);
  const method = methodMeta(item.method);
  const outgoing = item.type === "paid";
  const amountColor = outgoing ? "text-tertiary" : "text-primary";
  return (
    <button
      type="button"
      onClick={onOpen || onSelect}
      className={`w-full text-left rounded-2xl p-4 shadow-sm border cursor-pointer transition-all break-words ${
        active
          ? "bg-surface-container-lowest border-primary/60 ring-2 ring-primary/30"
          : "bg-surface-container-lowest border-surface-container hover:border-primary/50"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <div
            className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
              outgoing ? "bg-peach-100 text-tertiary border border-peach-200" : "bg-matcha-100 text-primary border border-matcha-200"
            }`}
          >
            <span className="material-symbols-outlined text-[22px]">{method.icon}</span>
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-title-md text-[15px] font-bold text-on-surface break-words">{item.title}</span>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold flex items-center gap-1 font-label-caps ${meta.cls}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${meta.dot}`} />
                {meta.label}
              </span>
            </div>
            <div className="flex items-center gap-2 mt-1 text-on-surface-variant text-[12px] flex-wrap">
              <span>
                {outgoing ? "Paid to" : "Received from"} <strong className="font-semibold text-on-surface">{item.peer}</strong>
              </span>
              <span>•</span>
              <span>{formatDay(item.date)}</span>
              <span>•</span>
              <span className="flex items-center gap-1 text-outline">
                <span className="material-symbols-outlined text-[13px]">{method.icon}</span>
                {method.label}
              </span>
            </div>
          </div>
        </div>
        <div className="text-right shrink-0">
          <div className={`font-numeric-balance-md text-[17px] font-bold break-words ${amountColor}`}>
            {outgoing ? "−" : "+"}
            {formatBalanceMoney(item.amount, item.currency)}
          </div>
          <div className="text-[11px] text-outline font-semibold flex items-center justify-end gap-1 mt-0.5 font-label-caps">
            <span>#{item.id.slice(0, 8)}</span>
            <span className="material-symbols-outlined text-[13px]">{active ? "visibility" : "content_copy"}</span>
          </div>
        </div>
      </div>
    </button>
  );
}
