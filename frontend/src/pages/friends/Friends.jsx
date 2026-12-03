import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import AppLayout from "../../components/layout/AppLayout";
import { friendService } from "../../services";
import Icon from "../../components/ui/Icon";

const inr = (n) => `₹${Number(n || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const inr0 = (n) => `₹${Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;

const TABS = [
  { id: "all", label: "All Friends", count: 0 },
  { id: "you-owe", label: "Action Required: You Owe", count: 0, tone: "out" },
  { id: "owe-you", label: "Outstanding: They Owe", count: 0, tone: "in" },
  { id: "settled", label: "Reconciled", count: 0, tone: "zero" },
];

const SORTS = [
  { id: "priority", label: "Sort: Net Priority" },
  { id: "balance", label: "Sort: Balance (High to Low)" },
  { id: "speed", label: "Sort: Speed to Settle" },
  { id: "alpha", label: "Sort: Alphabetical" },
];

const METHODS = [
  { label: "GPay", icon: "account_balance_wallet" },
  { label: "PhonePe", icon: "qr_code_2" },
  { label: "Paytm", icon: "smartphone" },
  { label: "UPI", icon: "qr_code" },
];

function getAvatarClass(name) {
  let hash = 0;
  for (let i = 0; i < (name || "").length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  const colors = [
    "bg-primary-fixed text-on-primary-fixed-variant",
    "bg-secondary-fixed text-on-secondary-fixed-variant",
    "bg-tertiary-fixed text-on-tertiary-fixed-variant",
    "bg-surface-container-high text-on-surface",
  ];
  return colors[Math.abs(hash) % colors.length];
}

function getInitials(name) {
  return (name || "?")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function dirMeta(dir) {
  if (dir === "in") {
    return {
      badge: "bg-primary-fixed/35 border-primary-container/20",
      label: "Owes you",
      labelCls: "text-on-primary-fixed-variant",
      amountCls: "text-primary",
      card: "border-surface-container-high/60",
      sign: "+",
    };
  }
  if (dir === "out") {
    return {
      badge: "bg-tertiary-fixed/40 border-tertiary/20",
      label: "You owe",
      labelCls: "text-tertiary",
      amountCls: "text-tertiary",
      card: "border-tertiary-fixed/60",
      sign: "-",
    };
  }
  return {
    badge: "bg-secondary-fixed/30 border-secondary/20",
    label: "All Settled",
    labelCls: "text-secondary",
    amountCls: "text-secondary",
    card: "border-surface-container-high/60",
    sign: "",
  };
}

export default function Friends() {
  const navigate = useNavigate();
  const [livePeers, setLivePeers] = useState([]);
  const [loadingFriends, setLoadingFriends] = useState(true);
  const [requestCount, setRequestCount] = useState(0);
  const [tab, setTab] = useState("all");
  const [query, setQuery] = useState("");
  const [activeGroup, setActiveGroup] = useState(null);
  const [sort, setSort] = useState("priority");
  const [view, setView] = useState("grid");
  const [selected, setSelected] = useState({});
  const [method, setMethod] = useState("GPay");
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  function showToast(message, icon = "check_circle") {
    setToast({ message, icon });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }

  function toggleSelect(id) {
    setSelected((prev) => {
      const next = { ...prev };
      if (next[id]) delete next[id];
      else next[id] = true;
      return next;
    });
  }

  useEffect(() => {
    let mounted = true;
    setLoadingFriends(true);
    friendService
      .list()
      .then((data) => {
        if (!mounted) return;
        const mapped = (data || []).map((f, idx) => {
          const friend = f.friend || f;
          return {
            id: f.id || friend.id || `peer-${idx}`,
            name: friend.name || "Unknown",
            handle: friend.handle ? `@${friend.handle}` : friend.email ? `@${friend.email.split("@")[0]}` : "@unknown",
            email: friend.email || "",
            avatarUrl: friend.avatarUrl || friend.avatarEmoji || null,
            groups: [],
            amount: 0,
            dir: "zero",
            settle: "—",
            meta: "—",
            dot: "bg-outline-variant",
            dotTitle: "Idle",
            actions: "split",
            verified: true,
          };
        });
        setLivePeers(mapped);
      })
      .catch(() => {
        setLivePeers([]);
      })
      .finally(() => {
        if (mounted) setLoadingFriends(false);
      });
    friendService
      .requests()
      .then((data) => {
        if (!mounted) return;
        const list = Array.isArray(data) ? data : data?.requests || [];
        setRequestCount(list.length);
      })
      .catch(() => {
        setRequestCount(0);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const netSpread = useMemo(() => {
    const tin = livePeers.filter((p) => p.dir === "in").reduce((s, p) => s + p.amount, 0);
    const tout = livePeers.filter((p) => p.dir === "out").reduce((s, p) => s + p.amount, 0);
    return tin - tout;
  }, [livePeers]);

  const tabCounts = useMemo(() => {
    return {
      all: livePeers.length,
      "you-owe": livePeers.filter((p) => p.dir === "out").length,
      "owe-you": livePeers.filter((p) => p.dir === "in").length,
      settled: livePeers.filter((p) => p.dir === "zero").length,
    };
  }, [livePeers]);

  const groups = useMemo(() => {
    const map = new Map();
    livePeers.forEach((p) => (p.groups || []).forEach((g) => map.set(g, (map.get(g) || 0) + 1)));
    return Array.from(map, ([label, count]) => ({ label, count }));
  }, [livePeers]);

  const filtered = useMemo(() => {
    let list = livePeers.filter((p) => {
      if (tab === "you-owe" && p.dir !== "out") return false;
      if (tab === "owe-you" && p.dir !== "in") return false;
      if (tab === "settled" && p.dir !== "zero") return false;
      if (activeGroup && !p.groups.some((g) => g.toLowerCase().includes(activeGroup.toLowerCase()))) return false;
      if (query) {
        const q = query.toLowerCase();
        const hay = `${p.name} ${p.handle} ${p.email} ${p.groups.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    list = [...list].sort((a, b) => {
      if (sort === "balance") return b.amount - a.amount;
      if (sort === "speed") {
        const av = parseFloat(a.settle) || 999;
        const bv = parseFloat(b.settle) || 999;
        return av - bv;
      }
      if (sort === "alpha") return a.name.localeCompare(b.name);
      return b.amount - a.amount;
    });

    return list;
  }, [tab, query, activeGroup, sort]);

  const selectedPeers = livePeers.filter((p) => selected[p.id]);
  const combined = selectedPeers.reduce((s, p) => s + p.amount, 0);

  const hasActiveFilters = tab !== "all" || query !== "" || activeGroup !== null;
  const displayPeers = hasActiveFilters ? filtered : livePeers;

  function settleSelected() {
    if (!selectedPeers.length) return;
    showToast(`Cleared ${selectedPeers.length} debts (${inr(combined)}) via ${method} — zero fee`, "bolt");
    setSelected({});
  }

  function act(name, verb) {
    showToast(`${verb} · ${name}`, "check_circle");
  }

  return (
    <AppLayout>
      <div className="bg-[#f7f6fd] font-body-md text-body-md text-on-surface antialiased">
        <main className="w-full min-h-screen pb-12">
          <div className="max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col gap-6">
            {loadingFriends ? (
              <div className="bg-surface-container-lowest rounded-3xl p-12 text-center border border-surface-container shadow-sm flex flex-col items-center justify-center">
                <Icon name="hourglass_empty" className="animate-pulse text-[40px] text-outline-variant mb-4 block" />
                <h2 className="text-xl font-bold text-on-surface mb-2">Loading your friends…</h2>
                <p className="text-xs text-on-surface-variant">Fetching your bilateral ledger and peer connections.</p>
              </div>
            ) : (
              <>
                {/* 1. Header & Action Ribbon */}
                <div className="bg-surface-container-lowest p-5 sm:p-6 rounded-3xl shadow-sm relative">
                  <div className="flex items-center justify-between flex-wrap gap-3">
                    <div className="flex items-center flex-wrap gap-2 text-on-surface-variant font-label-caps text-[11px] uppercase tracking-wider">
                      <span className="hover:text-primary transition-colors cursor-pointer">Tabsy Core</span>
                      <Icon name="chevron_right" className="text-[13px] text-outline" />
                      <span className="hover:text-primary transition-colors cursor-pointer">Bilateral Ledger</span>
                      <Icon name="chevron_right" className="text-[13px] text-outline" />
                      <span className="font-bold text-primary inline-flex items-center gap-1.5">
                        <Icon name="groups" className="text-[14px] text-primary" />
                        Friends Deck
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-caps text-[11px] uppercase font-bold inline-flex items-center gap-1.5 shadow-sm">
                        <span className="w-1.5 h-1.5 rounded-full bg-secondary" />
                        Zero Fees
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-primary-fixed text-on-primary-fixed-variant font-label-caps text-[11px] uppercase font-bold inline-flex items-center gap-1.5 shadow-sm">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                        {livePeers.length} Connected Peers
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-col gap-1 max-w-3xl">
                    <h1 className="font-headline-lg text-2xl lg:text-3xl text-on-surface tracking-tight">Friends &amp; Bilateral Matrix</h1>
                    <p className="text-sm text-on-surface-variant">
                      Fluid scanning and real-time bilateral clearing. Select multiple peers to batch reconcile debts in a single touch.
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-surface-container flex items-center gap-2.5 flex-wrap">
                    <button
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface-container-low hover:bg-surface-container text-on-surface text-sm font-semibold border border-slate-200 shadow-sm transition-colors active:scale-95"
                      type="button"
                      onClick={() => showToast("Exported bilateral ledger (CSV/PDF)", "file_download")}
                    >
                      <Icon name="file_download" className="text-[18px] text-secondary" />
                      <span>Export Ledger (CSV/PDF)</span>
                    </button>
                    <button
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface-container-low hover:bg-surface-container text-on-surface text-sm font-semibold border border-slate-200 shadow-sm transition-colors active:scale-95"
                      type="button"
                      onClick={() => navigate("/friend-requests")}
                    >
                      <Icon name="person_add" className="text-[18px] text-primary" />
                      <span>Requests</span>
                       <span className="px-1.5 py-0.2 rounded-full bg-tertiary text-on-tertiary text-[10px] font-bold">{requestCount}</span>
                    </button>
                    <button
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-container text-on-primary text-sm font-bold shadow-md transition-colors active:scale-95"
                      type="button"
                      onClick={() => navigate("/add-friend")}
                    >
                      <Icon name="add" className="text-[20px]" />
                      <span>Add Friend</span>
                    </button>
                  </div>
                </div>

                {/* 2. Filter Deck & Search */}
                <div className="w-full bg-surface-container-lowest rounded-3xl p-4 md:p-5 shadow-sm border border-surface-container flex flex-col gap-4">
                  <div className="flex items-center justify-between flex-wrap gap-3 border-b border-surface-container pb-3.5">
                    <div className="flex items-center gap-2 overflow-x-auto scrollbar-none py-0.5">
                      {TABS.map((t) => {
                        const active = tab === t.id;
                        const toneCls =
                          t.tone === "out"
                            ? "bg-tertiary-fixed/60 hover:bg-tertiary-fixed text-on-tertiary-container"
                            : t.tone === "in"
                              ? "bg-primary-fixed/50 hover:bg-primary-fixed text-on-primary-fixed-variant"
                              : t.tone === "zero"
                                ? "bg-surface-container hover:bg-surface-container-high text-on-surface-variant hover:text-on-surface"
                                : "";
                        const dotCls = t.tone === "out" ? "bg-tertiary" : t.tone === "in" ? "bg-primary" : "";
                        const countCls =
                          t.tone === "out"
                            ? "bg-tertiary text-on-tertiary"
                            : t.tone === "in"
                              ? "bg-primary text-on-primary"
                              : "bg-surface-container-high text-on-surface-variant";
                        return (
                          <button
                            key={t.id}
                            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl font-title-md text-[13px] tracking-tight shrink-0 transition-colors ${
                              active ? "bg-on-surface text-surface shadow-sm" : toneCls || "bg-surface-container text-on-surface-variant hover:bg-surface-container-high"
                            }`}
                            type="button"
                            onClick={() => setTab(t.id)}
                          >
                            {t.tone && <span className={`w-2 h-2 rounded-full ${active ? "bg-surface" : dotCls}`} />}
                              <span>{t.label}</span>
                              <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${active ? "bg-surface/20 text-surface" : countCls}`}>{tabCounts[t.id] ?? t.count}</span>
                          </button>
                        );
                      })}
                    </div>
                    <div className="flex items-center gap-3 px-3.5 py-1.5 rounded-2xl bg-surface-container-low border border-surface-container text-body-sm">
                      <div className="flex items-center gap-1.5">
                        <span className="text-outline text-xs">Net Spread:</span>
                        <span className={`font-numeric-balance-md font-bold ${netSpread >= 0 ? "text-primary" : "text-tertiary"}`}>
                          {netSpread >= 0 ? "+" : "-"}
                          {inr0(Math.abs(netSpread))}
                        </span>
                      </div>
                      <span className="h-3 w-px bg-outline-variant" />
                      <div className="flex items-center gap-1 text-xs text-on-surface-variant font-medium">
                        <Icon name="verified" className="text-[15px] text-primary" />
                        <span>{groups.length} Groups Active</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
                    <div className="relative flex-1 min-w-[280px]">
                      <Icon name="search" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-outline text-[20px] pointer-events-none" />
                      <input
                        className="w-full bg-surface-container-low pl-10 pr-12 py-2.5 rounded-2xl text-on-surface placeholder:text-outline font-body-sm text-body-sm border border-transparent focus:border-outline-variant focus:bg-surface-container-lowest focus:outline-none transition-all"
                        placeholder="Filter by friend name, @handle, or debt note..."
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                      />
                      <kbd className="absolute right-3.5 top-1/2 -translate-y-1/2 px-1.5 py-0.5 rounded bg-surface-container-high text-[10px] font-label-caps uppercase text-outline pointer-events-none">⌘K</kbd>
                    </div>

                    <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none py-1">
                      <span className="font-label-caps text-label-caps text-outline uppercase tracking-wider shrink-0 mr-1">Shared:</span>
                      {groups.map((g) => {
                        const on = activeGroup === g.label;
                        return (
                          <button
                            key={g.label}
                            className={`px-3 py-1.5 rounded-xl font-body-sm text-[12px] shrink-0 transition-colors flex items-center gap-1 ${
                              on ? "bg-surface-container-high text-on-surface font-semibold" : "bg-surface-container-low hover:bg-surface-container text-on-surface-variant hover:text-on-surface font-medium"
                            }`}
                            type="button"
                            onClick={() => setActiveGroup(on ? null : g.label)}
                          >
                            <span>{g.label}</span>
                            <span className="text-outline text-[11px]">({g.count})</span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex items-center gap-2 shrink-0 self-end lg:self-auto">
                      <div className="relative">
                        <select
                          className="appearance-none bg-surface-container-low hover:bg-surface-container text-on-surface font-body-sm text-body-sm font-semibold py-2 pl-3 pr-8 rounded-2xl border border-surface-container-high cursor-pointer focus:outline-none transition-colors"
                          value={sort}
                          onChange={(e) => setSort(e.target.value)}
                        >
                          {SORTS.map((s) => (
                            <option key={s.id} value={s.id}>{s.label}</option>
                          ))}
                        </select>
                        <Icon name="arrow_drop_down" className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[16px] text-outline pointer-events-none" />
                      </div>
                      <div className="flex items-center bg-surface-container-low p-1 rounded-2xl border border-surface-container-high">
                        <button
                          aria-label="Deck grid view"
                          className={`w-8 h-8 rounded-xl flex items-center justify-center ${view === "grid" ? "bg-surface-container-lowest text-on-surface shadow-sm" : "text-outline hover:text-on-surface"} transition-colors`}
                          type="button"
                          onClick={() => setView("grid")}
                        >
                          <Icon name="grid_view" className="text-[18px]" />
                        </button>
                        <button
                          aria-label="Ledger list view"
                          className={`w-8 h-8 rounded-xl flex items-center justify-center ${view === "list" ? "bg-surface-container-lowest text-on-surface shadow-sm" : "text-outline hover:text-on-surface"} transition-colors`}
                          type="button"
                          onClick={() => setView("list")}
                        >
                          <Icon name="table_rows" className="text-[18px]" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 3. Peer Cards */}
                <div>
                  <div className="flex items-center justify-between mb-4 px-1 flex-wrap gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-title-md text-title-md text-on-surface font-bold">Interactive Peer Cards</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-surface-container-high text-on-surface-variant font-label-caps text-label-caps uppercase">Batch Deck</span>
                    </div>
                    <div className="flex items-center gap-2 text-outline font-body-sm text-body-sm">
                      <Icon name="touch_app" className="text-[16px]" />
                      <span>Select checkboxes to trigger batch multi-settlement</span>
                    </div>
                  </div>

                  {livePeers.length === 0 ? (
                    <div className="bg-surface-container-lowest rounded-3xl p-12 border border-surface-container text-center flex flex-col items-center justify-center">
                      <Icon name="person_off" className="text-[48px] text-outline-variant mb-4 block" />
                      <h3 className="font-title-md text-on-surface font-semibold mb-2">No friends yet</h3>
                      <p className="text-sm text-on-surface-variant max-w-md leading-relaxed">
                        You haven't connected with anyone yet. Send a friend request or accept an incoming one to start splitting expenses together.
                      </p>
                      <button
                        type="button"
                        className="mt-6 min-w-[240px] px-8 py-3 rounded-2xl bg-primary text-on-primary font-bold text-sm shadow-sm hover:bg-primary-container transition-colors inline-flex items-center justify-center"
                        onClick={() => navigate("/add-friend")}
                      >
                        <Icon name="person_add" className="text-[18px] mr-2" />
                        Add Your First Friend
                      </button>
                    </div>
                  ) : displayPeers.length === 0 ? (
                    <div className="bg-surface-container-lowest rounded-3xl p-10 border border-surface-container text-center flex flex-col items-center justify-center">
                      <Icon name="group_off" className="text-[40px] text-outline-variant mb-3 block" />
                      <h3 className="font-title-md text-on-surface font-semibold mb-2">No friends match this view</h3>
                      <p className="text-sm text-on-surface-variant max-w-md leading-relaxed">
                        Adjust the tab, search, or shared group filter to see your peers.
                      </p>
                    </div>
                  ) : (
                    <div className={`grid gap-4 ${view === "grid" ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3" : "grid-cols-1"}`}>
                      {displayPeers.map((p) => {
                        const m = dirMeta(p.dir);
                        const selectable = p.dir !== "zero";
                        const isSel = !!selected[p.id];
                        const peerGroups = Array.isArray(p.groups) ? p.groups : [];
                        const relationship = p.relation && p.relation !== "—" ? p.relation : "";
                        const timing =
                          p.dir !== "zero"
                            ? p.meta && p.meta !== "—"
                              ? p.meta
                              : p.settle && p.settle !== "—"
                                ? `Settles in ${p.settle}`
                                : ""
                            : "";
                        return (
                          <article
                            key={p.id}
                            className={`bg-surface-container-lowest rounded-3xl p-4 sm:p-5 shadow-sm hover:shadow-md transition-shadow border ${m.card} flex flex-col gap-4 min-w-0`}
                          >
                            <div className="flex items-center justify-between gap-3 min-w-0">
                              <div className="flex items-center gap-3 min-w-0">
                                <label className={`relative flex items-center shrink-0 ${selectable ? "cursor-pointer" : "cursor-not-allowed"}`}>
                                  <input
                                    aria-label={`Select ${p.name} for batch settlement`}
                                    className="peer sr-only"
                                    type="checkbox"
                                    checked={isSel}
                                    disabled={!selectable}
                                    onChange={() => selectable && toggleSelect(p.id)}
                                  />
                                  <span className={`w-5 h-5 rounded-md flex items-center justify-center transition-colors border ${
                                    selectable
                                      ? isSel
                                        ? "bg-primary border-primary text-on-primary"
                                        : "border-outline-variant text-transparent"
                                      : "border-surface-container bg-surface-container-low text-outline-variant"
                                  }`}>
                                    <Icon name={selectable ? "check" : "lock"} className="text-[13px]" />
                                  </span>
                                </label>
                                <div className="relative shrink-0">
                                  <div className={`w-12 h-12 rounded-2xl overflow-hidden flex items-center justify-center font-bold text-sm ${String(p.avatarUrl).startsWith("http") ? "bg-surface-container" : getAvatarClass(p.name)}`}>
                                    {String(p.avatarUrl).startsWith("http") ? (
                                      <img src={p.avatarUrl} alt={`${p.name} avatar`} className="w-full h-full object-cover" />
                                    ) : (
                                      p.avatarUrl ? (
                                        <span className="font-bold text-base">{p.avatarUrl}</span>
                                      ) : (
                                        getInitials(p.name)
                                      )
                                    )}
                                  </div>
                                  <span className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full ring-2 ring-surface-container-lowest ${p.dot}`} title={p.dotTitle} />
                                </div>
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5 min-w-0">
                                    <button
                                      type="button"
                                      onClick={() => navigate(`/friend-profile/${p.id}`)}
                                      className="font-title-md text-title-md text-on-surface font-bold leading-tight hover:text-primary transition-colors text-left truncate"
                                    >
                                      {p.name}
                                    </button>
                                    {p.verified && <Icon name="verified" className="text-primary text-[16px] shrink-0" />}
                                  </div>
                                  <span className="font-body-sm text-body-sm text-outline truncate block">{p.handle}</span>
                                </div>
                              </div>
                              <div className="flex items-center gap-1 shrink-0">
                                {relationship && (
                                  <span className="hidden sm:inline-flex px-2.5 py-1 rounded-full bg-surface-container-low text-on-surface-variant font-label-caps text-[10px] uppercase font-semibold">
                                    {relationship}
                                  </span>
                                )}
                                <button
                                  aria-label={`Manage ${p.name}`}
                                  className="w-9 h-9 rounded-xl hover:bg-surface-container-low text-outline hover:text-on-surface flex items-center justify-center transition-colors"
                                  type="button"
                                  onClick={() => navigate(`/friend-manage/${p.id}`)}
                                >
                                  <Icon name="more_vert" className="text-[18px]" />
                                </button>
                              </div>
                            </div>

                            {(timing || peerGroups.length > 0) && (
                              <div className="flex flex-wrap items-center gap-2">
                                {timing && (
                                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-surface-container-low text-on-surface-variant text-xs">
                                    <Icon name={p.settleIcon || "schedule"} className="text-[15px] text-primary" />
                                    {timing}
                                  </span>
                                )}
                                {peerGroups.map((g) => (
                                  <span key={g} className="px-2.5 py-1.5 rounded-xl bg-surface-container text-on-surface-variant font-body-sm text-[11px] font-medium">
                                    {g}
                                  </span>
                                ))}
                              </div>
                            )}

                            <div className={`p-4 rounded-2xl border flex items-center justify-between gap-3 ${m.badge}`}>
                              <div className="flex items-center gap-3 min-w-0">
                                <div className="w-9 h-9 rounded-xl bg-surface-container-lowest/70 flex items-center justify-center shrink-0">
                                  <Icon name={p.dir === "zero" ? "done_all" : p.dir === "in" ? "arrow_downward" : "arrow_upward"} className={`text-[18px] ${m.labelCls}`} />
                                </div>
                                <div className="flex flex-col min-w-0">
                                  <span className={`font-label-caps text-label-caps uppercase font-bold ${m.labelCls}`}>{m.label}</span>
                                  <span className="text-[11px] text-outline truncate">
                                    {p.note || (p.dir === "zero" ? "No balance outstanding" : "No recent activity")}
                                  </span>
                                </div>
                              </div>
                              <span className={`font-numeric-balance-lg text-xl sm:text-2xl font-extrabold leading-none whitespace-nowrap ${m.amountCls}`}>
                                {m.sign}
                                {inr(p.amount)}
                              </span>
                            </div>

                            <div className="flex items-center gap-2">
                              {p.actions === "settle" && (
                                <>
                                  <button className="flex-1 py-2.5 px-3 rounded-xl bg-primary text-on-primary font-title-md text-[13px] font-bold hover:bg-primary-container transition-colors text-center" type="button" onClick={() => act(p.name, "Settle Up")}>Settle Up</button>
                                  <button className="py-2.5 px-3 rounded-xl bg-surface-container-low hover:bg-surface-container text-on-surface font-title-md text-[13px] font-semibold transition-colors flex items-center gap-1.5" type="button" onClick={() => act(p.name, "Nudged")}>
                                    <Icon name="notifications_active" className="text-[16px] text-outline" />
                                    <span>Nudge</span>
                                  </button>
                                </>
                              )}
                              {p.actions === "pay" && (
                                <>
                                  <button className="flex-1 py-2.5 px-3 rounded-xl bg-tertiary text-on-tertiary font-title-md text-[13px] font-bold hover:opacity-95 transition-opacity text-center shadow-sm flex items-center justify-center gap-1.5" type="button" onClick={() => act(p.name, `Pay ${inr(p.amount)}`)}>
                                    <Icon name="payment" className="text-[16px]" />
                                    <span>Pay {inr(p.amount)}</span>
                                  </button>
                                  <button className="py-2.5 px-3 rounded-xl bg-surface-container-low hover:bg-surface-container text-on-surface font-title-md text-[13px] font-semibold transition-colors" type="button" onClick={() => act(p.name, "Details")}>Details</button>
                                </>
                              )}
                              {p.actions === "request" && (
                                <>
                                  <button className="flex-1 py-2.5 px-3 rounded-xl bg-surface-container-low hover:bg-surface-container text-on-surface font-title-md text-[13px] font-bold transition-colors text-center" type="button" onClick={() => act(p.name, "Request sent")}>Request</button>
                                  <button className="py-2.5 px-3 rounded-xl bg-surface-container-low hover:bg-surface-container text-on-surface font-title-md text-[13px] font-semibold transition-colors" type="button" onClick={() => act(p.name, "Nudge")}>Nudge</button>
                                </>
                              )}
                              {p.actions === "nudge" && (
                                <>
                                  <button className="flex-1 py-2.5 px-3 rounded-xl bg-surface-container-low hover:bg-surface-container text-on-surface font-title-md text-[13px] font-bold transition-colors text-center" type="button" onClick={() => act(p.name, "Nudge sent")}>Send Nudge</button>
                                  <button className="py-2.5 px-3 rounded-xl bg-surface-container-low hover:bg-surface-container text-on-surface font-title-md text-[13px] font-semibold transition-colors" type="button" onClick={() => act(p.name, "Reminder set")}>Reminder</button>
                                </>
                              )}
                              {p.actions === "split" && (
                                <button className="flex-1 py-2.5 px-3 rounded-xl bg-primary/10 hover:bg-primary/15 text-primary font-title-md text-[13px] font-bold transition-colors text-center flex items-center justify-center gap-1.5" type="button" onClick={() => act(p.name, "New split tab")}>
                                  <Icon name="add" className="text-[17px]" />
                                  Split an expense
                                </button>
                              )}
                              <button
                                aria-label={`View ${p.name}'s balances`}
                                className="w-10 h-10 shrink-0 rounded-xl bg-surface-container-low hover:bg-surface-container text-outline hover:text-on-surface flex items-center justify-center transition-colors"
                                type="button"
                                onClick={() => navigate(`/friend-balances/${p.id}`)}
                              >
                                <Icon name="receipt_long" className="text-[18px]" />
                              </button>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  )}

                  <div className="w-full flex items-center justify-between py-6 px-1 flex-wrap gap-2">
                    <span className="font-body-sm text-body-sm text-outline">Showing {displayPeers.length} of {livePeers.length} connected peers</span>
                  </div>
                </div>
              </>
            )}

            {/* 4. Bilateral Reliability Matrix */}
            <div className="w-full bg-surface-container-lowest rounded-3xl p-6 shadow-sm border border-surface-container">
              <div className="flex items-center justify-between flex-wrap gap-4 pb-4 border-b border-surface-container">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-primary-fixed/40 flex items-center justify-center text-primary">
                    <Icon name="insights" className="text-[22px]" />
                  </div>
                  <div>
                    <h3 className="font-title-md text-title-md text-on-surface font-bold">Bilateral Reliability Matrix</h3>
                    <p className="font-body-sm text-body-sm text-outline">Autonomous ledger synchronization &amp; fee audits</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button className="px-3.5 py-1.5 rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface font-body-sm text-[12px] font-semibold transition-colors flex items-center gap-1.5" type="button" onClick={() => showToast("Downloaded bilateral audit (CSV)", "download")}>
                    <Icon name="file_download" className="text-[16px] text-outline" />
                    <span>Download Bilateral Audit (CSV)</span>
                  </button>
                  <button className="px-3.5 py-1.5 rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface font-body-sm text-[12px] font-semibold transition-colors flex items-center gap-1.5" type="button" onClick={() => showToast("Statement PDF generated", "picture_as_pdf")}>
                    <Icon name="picture_as_pdf" className="text-[16px] text-outline" />
                    <span>Statement PDF</span>
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-4">
                <div className="p-4 rounded-2xl bg-surface-container-low/60 border border-surface-container flex flex-col justify-between">
                  <span className="font-label-caps text-label-caps uppercase text-outline">Network Trust Score</span>
                  <div className="my-2">
                    <div className="font-numeric-balance-lg text-[26px] text-primary font-extrabold">0.0%</div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">Top 2% reliability cohort</p>
                  </div>
                  <div className="flex items-center gap-1 text-[11px] text-primary font-semibold">
                    <Icon name="verified_user" className="text-[14px]" />
                    <span>All {livePeers.length} peers bank verified</span>
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-surface-container-low/60 border border-surface-container flex flex-col justify-between">
                  <span className="font-label-caps text-label-caps uppercase text-outline">Zero-Fee Volume Saved</span>
                  <div className="my-2">
                    <div className="font-numeric-balance-lg text-[26px] text-on-surface font-extrabold">{inr(0)}</div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">Saved vs traditional 3% fees</p>
                  </div>
                  <div className="flex items-center gap-1 text-[11px] text-secondary font-semibold">
                    <Icon name="price_check" className="text-[14px]" />
                    <span>Zero surcharge guaranteed</span>
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-surface-container-low/60 border border-surface-container flex flex-col justify-between">
                  <span className="font-label-caps text-label-caps uppercase text-outline">Median Velocity</span>
                  <div className="my-2">
                    <div className="font-numeric-balance-lg text-[26px] text-on-surface font-extrabold">0 Hours</div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">From expense post to settle</p>
                  </div>
                  <div className="flex items-center gap-1 text-[11px] text-primary font-semibold">
                    <Icon name="bolt" className="text-[14px]" />
                    <span>UPI enabled</span>
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-surface-container-low/60 border border-surface-container flex flex-col justify-between">
                  <span className="font-label-caps text-label-caps uppercase text-outline">Mutual Hub Ledgers</span>
                  <div className="my-2">
                    <div className="font-numeric-balance-lg text-[26px] text-secondary font-extrabold">{groups.length} Hubs</div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">Cross-group offset active</p>
                  </div>
                  <div className="flex items-center gap-1 text-[11px] text-primary font-semibold">
                    <Icon name="sync" className="text-[14px]" />
                    <span>All ledgers balanced today</span>
                  </div>
                </div>
              </div>
            </div>

            {/* 5. Sticky Batch Settlement Ribbon */}
            {selectedPeers.length > 0 && (
              <div className="sticky bottom-4 z-40">
                <div className="bg-inverse-surface/95 backdrop-blur-xl text-inverse-on-surface p-3.5 sm:p-4 rounded-3xl shadow-2xl border border-surface-variant/20 flex flex-col lg:flex-row lg:items-center gap-3 lg:gap-4">
                  <div className="flex items-center gap-3 min-w-0 lg:flex-1">
                    <div className="w-10 h-10 rounded-2xl bg-primary-container/20 flex items-center justify-center text-primary-fixed shrink-0">
                      <Icon name="layers" className="text-[24px]" />
                    </div>
                    <div className="flex flex-col min-w-0 gap-0.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-title-md text-[15px] font-bold text-inverse-on-surface leading-tight">Batch Settlement Active</span>
                        <span className="px-2 py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed font-label-caps text-[10px] uppercase font-extrabold">{selectedPeers.length} Selected</span>
                      </div>
                      <p className="text-[12px] text-inverse-on-surface/70 break-words leading-snug">
                        {selectedPeers.map((p) => `${p.name} (${inr(p.amount)})`).join(" + ")} • Zero-Fee Clearing
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap px-2.5 py-1.5 rounded-2xl bg-surface-container-highest/10 border border-surface-container-highest/15 text-xs shrink-0">
                    <span className="text-inverse-on-surface/70 font-label-caps uppercase text-[10px]">Method:</span>
                    {METHODS.map((mth) => (
                      <button
                        key={mth.label}
                        className={`px-2.5 py-1 rounded-xl font-semibold flex items-center gap-1 transition-colors ${
                          method === mth.label ? "bg-inverse-on-surface/20 text-inverse-on-surface" : "text-inverse-on-surface/80 hover:bg-inverse-on-surface/10"
                        }`}
                        type="button"
                        onClick={() => setMethod(mth.label)}
                      >
                        <Icon name={mth.icon} className="text-[14px]" />
                        <span>{mth.label}</span>
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-3.5 justify-between lg:justify-end shrink-0 w-full lg:w-auto">
                    <div className="flex flex-col min-w-0">
                      <span className="text-[10px] uppercase font-label-caps text-inverse-on-surface/70 tracking-wider leading-tight">Combined Checkout</span>
                      <span className="font-numeric-balance-lg text-[22px] font-bold text-tertiary-fixed leading-none">{inr(combined)}</span>
                    </div>
                    <button className="px-5 py-2.5 rounded-2xl bg-primary hover:bg-primary-container text-on-primary hover:text-on-primary-container font-title-md text-[14px] font-bold shadow-lg hover:shadow-xl active:scale-95 transition-all flex items-center gap-2 shrink-0 whitespace-nowrap" type="button" onClick={settleSelected}>
                      <Icon name="bolt" className="text-[20px]" />
                      <span>Settle {selectedPeers.length} {selectedPeers.length === 1 ? "Debt" : "Debts"} Instantly</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>

        {toast && (
          <div className="fixed bottom-6 right-6 z-50">
            <div className="flex items-center gap-3 bg-inverse-surface text-inverse-on-surface px-4 py-3 rounded-xl shadow-xl max-w-[90vw]">
              <Icon name={toast.icon} className="text-primary-fixed text-[20px] shrink-0" />
              <span className="font-medium text-[13px]">{toast.message}</span>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
