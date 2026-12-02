import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import AppLayout from "../../components/layout/AppLayout";
import Breadcrumbs from "../../components/layout/Breadcrumbs";
import { BALANCES_TABS } from "../../constants/balancesNav";
import { useAuth } from "../../context/AuthContext";
import { groupService } from "../../services";
import {
  getCurrentUserTransfers,
  loadBalanceSnapshot,
  formatBalanceMoney as formatMoney,
  formatBalanceTotals as formatCurrencyTotals,
  getBalanceInitials as getInitials,
  sumBalanceAmountsByCurrency as sumByCurrency,
} from "./balanceData";

const TABS = BALANCES_TABS;

const FILTERS = [
  { id: "all", label: "All Active Balances", icon: "widgets", iconCls: "text-on-surface" },
  { id: "owed", label: "Owes You", icon: "call_received", iconCls: "text-primary-container", badgeCls: "text-primary bg-matcha-100" },
  { id: "i-owe", label: "You Owe", icon: "call_made", iconCls: "text-tertiary-container", badgeCls: "text-tertiary bg-peach-100" },
  { id: "groups", label: "Active Shared Groups", icon: "group_work", iconCls: "text-pastel-sky-deep", badgeCls: "text-pastel-sky-deep bg-sky-100" },
  { id: "netted", label: "Simplified Transfers", icon: "hub", iconCls: "text-pastel-amber-deep", badgeCls: "text-buttercup-700 bg-buttercup-100" },
];

const PALETTES = [
  { avatar: "bg-peach-100 text-peach-700", ring: "ring-peach-200", group: "bg-peach-100 text-peach-700", icon: "bg-peach-100 text-peach-700" },
  { avatar: "bg-matcha-100 text-matcha-800", ring: "ring-matcha-200", group: "bg-matcha-100 text-matcha-800", icon: "bg-matcha-100 text-matcha-800" },
  { avatar: "bg-sky-100 text-sky-700", ring: "ring-sky-200", group: "bg-sky-100 text-sky-700", icon: "bg-sky-100 text-sky-700" },
  { avatar: "bg-lilac-100 text-lilac-700", ring: "ring-lilac-200", group: "bg-lilac-100 text-lilac-700", icon: "bg-lilac-100 text-lilac-700" },
  { avatar: "bg-buttercup-100 text-buttercup-700", ring: "ring-buttercup-200", group: "bg-buttercup-100 text-buttercup-700", icon: "bg-buttercup-100 text-buttercup-700" },
];

const getRecordUserId = (value) =>
  String(typeof value === "object" ? value?._id || value?.id || "" : value || "");

export default function OverallBalances() {
  const { user } = useAuth();
  const [activeFilter, setActiveFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState("amount");
  const [recipient, setRecipient] = useState(null);
  const [amountInput, setAmountInput] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);
  const [showPriority, setShowPriority] = useState(true);
  const [toast, setToast] = useState(null);
  const [snapshot, setSnapshot] = useState({ overview: null, groups: [], transfers: [], settlements: [] });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [loadError, setLoadError] = useState("");

  const refreshBalances = useCallback(async () => {
    setIsLoading(true);
    setLoadError("");
    try {
      setSnapshot(await loadBalanceSnapshot());
    } catch (error) {
      setLoadError(error?.response?.data?.message || error.message || "Unable to load balances.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    loadBalanceSnapshot()
      .then((data) => {
        if (active) setSnapshot(data);
      })
      .catch((error) => {
        if (active) setLoadError(error?.response?.data?.message || error.message || "Unable to load balances.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function showToast(message) {
    setToast(message);
    setTimeout(() => setToast(null), 2800);
  }

  const userId = String(user?._id || user?.id || "");
  const friends = useMemo(
    () =>
      getCurrentUserTransfers(snapshot.transfers, userId).map((transfer, index) => {
        const palette = PALETTES[index % PALETTES.length];
        return {
          ...transfer,
          kind: "friend",
          initials: getInitials(transfer.name),
          group: transfer.groupName,
          groupCls: palette.group,
          sub: `Simplified settlement · ${transfer.groupName}`,
          meta: "No due date recorded",
          avatar: palette.avatar,
          ring: palette.ring,
          dot: transfer.dir === "owe" ? "bg-tertiary-container" : "bg-primary-container",
          netted: true,
        };
      }),
    [snapshot.transfers, userId]
  );
  const groups = useMemo(
    () =>
      snapshot.groups.map((group, index) => {
        const palette = PALETTES[index % PALETTES.length];
        const members = group.members || [];
        const pile = members.slice(0, 3).map((member, memberIndex) => ({
          i: getInitials(member.name),
          c: PALETTES[(index + memberIndex) % PALETTES.length].avatar,
        }));
        if (members.length > 3) pile.push({ i: `+${members.length - 3}`, c: "bg-surface-container text-on-surface-variant" });
        const net = Number(group.netPosition) || 0;
        return {
          ...group,
          kind: "group",
          amount: Math.abs(net),
          dir: net < 0 ? "owe" : net > 0 ? "owed" : "settled",
          currency: group.currency || "INR",
          pool: Number(group.poolTotal) || 0,
          membersLabel: `${members.length} ${members.length === 1 ? "member" : "members"}`,
          iconCls: palette.icon,
          dot: net < 0 ? "bg-tertiary-container" : "bg-primary-container",
          pile,
        };
      }),
    [snapshot.groups]
  );
  const stream = useMemo(
    () => [...friends, ...groups],
    [friends, groups]
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = stream.filter((item) => {
      let catOk = true;
      if (activeFilter === "owed") catOk = item.dir === "owed";
      else if (activeFilter === "i-owe") catOk = item.dir === "owe";
      else if (activeFilter === "groups") catOk = item.kind === "group";
      else if (activeFilter === "netted") catOk = item.netted;
      const nameOk = !q || `${item.name} ${item.group || ""}`.toLowerCase().includes(q);
      return catOk && nameOk;
    });
    const sorted = [...filtered];
    if (sortBy === "name") sorted.sort((a, b) => a.name.localeCompare(b.name));
    else if (sortBy === "amount") sorted.sort((a, b) => b.amount - a.amount);
    else if (sortBy === "group") sorted.sort((a, b) => (a.group || a.name).localeCompare(b.group || b.name));
    return sorted;
  }, [stream, activeFilter, query, sortBy]);

  const payableFriends = friends.filter((friend) => friend.dir === "owe");
  const incomingFriends = friends.filter((friend) => friend.dir === "owed");
  const selectedItems = payableFriends.filter((item) => selectedIds.includes(item.id));
  const batchTotals = sumByCurrency(selectedItems);
  const batchTotal = formatCurrencyTotals(batchTotals);
  const batchNames = selectedItems.map((s) => s.name.split(" ")[0]).join(", ");
  const positions = snapshot.overview?.positionsByCurrency || [];
  const incomingTotals = sumByCurrency(incomingFriends);
  const outgoingTotals = sumByCurrency(payableFriends);
  const primaryCurrency =
    positions.find((position) => position.currency === "INR")?.currency ||
    positions[0]?.currency ||
    groups[0]?.currency ||
    "INR";
  const primaryIncoming = incomingTotals.find((item) => item.currency === primaryCurrency)?.amount || 0;
  const primaryOutgoing = outgoingTotals.find((item) => item.currency === primaryCurrency)?.amount || 0;
  const incomingPct = primaryIncoming + primaryOutgoing
    ? (primaryIncoming / (primaryIncoming + primaryOutgoing)) * 100
    : 0;
  const CIRC = 2 * Math.PI * 30;
  const positionLabel = positions.length
    ? positions
      .filter((position) => position.net !== 0)
      .map((position) => `${position.currency} ${position.net < 0 ? "−" : "+"}${formatMoney(Math.abs(position.net), position.currency)}`)
      .join(" · ") || formatMoney(0, primaryCurrency)
    : formatMoney(0, primaryCurrency);
  const settlements = snapshot.settlements.flatMap((group) =>
    (group.records || []).map((record) => ({ ...record, groupId: group.groupId }))
  );
  const paidSettlements = settlements.filter((record) => record.status === "paid");
  const pendingSettlements = settlements.filter((record) => ["pending", "requested"].includes(record.status));
  const settleDurationsHours = paidSettlements
    .map((record) => {
      const createdAt = new Date(record.createdAt).getTime();
      const settledAt = new Date(record.settledAt).getTime();
      return Number.isFinite(createdAt) && Number.isFinite(settledAt) && settledAt >= createdAt
        ? (settledAt - createdAt) / (60 * 60 * 1000)
        : null;
    })
    .filter((duration) => duration !== null);
  const averageSettleHours = settleDurationsHours.length
    ? settleDurationsHours.reduce((sum, duration) => sum + duration, 0) / settleDurationsHours.length
    : null;
  const settlementBars = paidSettlements
    .filter((record) => (record.currency || "INR") === primaryCurrency)
    .slice(-5)
    .map((record) => Number(record.amount) || 0);
  const maxSettlementBar = Math.max(...settlementBars, 1);
  const filters = FILTERS.map((filter) => {
    const items = filter.id === "owed"
      ? incomingFriends
      : filter.id === "i-owe"
        ? payableFriends
        : filter.id === "groups"
          ? groups
          : filter.id === "netted"
            ? friends
            : stream;
    const totals = filter.id === "owed"
      ? incomingTotals
      : filter.id === "i-owe"
        ? outgoingTotals
        : [];
    return {
      ...filter,
      sub: filter.id === "owed" || filter.id === "i-owe" ? `${items.length} transfers` : "",
      badge: totals.length ? formatCurrencyTotals(totals) : String(items.length),
    };
  });

  function toggleSelect(id) {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function toggleSelectAll() {
    const ids = payableFriends.map((f) => f.id);
    if (ids.length === 0) {
      showToast("There are no outstanding payments to select.");
      return;
    }
    const allOn = ids.every((id) => selectedIds.includes(id));
    setSelectedIds(allOn ? [] : ids);
    showToast(allOn ? "Cleared selections" : "Selected all active payable debts");
  }

  function chooseRecipient(transfer) {
    setRecipient(transfer);
    setAmountInput((transfer.amount / 100).toFixed(2));
  }

  async function authorize() {
    const amount = Math.round(Number(amountInput) * 100);
    if (!recipient || !Number.isSafeInteger(amount) || amount <= 0) {
      showToast("Choose a balance and enter a valid payment amount.");
      return;
    }
    if (amount > recipient.amount) {
      showToast("The recorded payment cannot exceed the outstanding balance.");
      return;
    }
    if (!userId) {
      showToast("Your account is not available. Please sign in again.");
      return;
    }
    setIsSaving(true);
    try {
      await groupService.settle(recipient.groupId, {
        fromUser: userId,
        toUser: recipient.peerId,
        amount,
        currency: recipient.currency,
        method: "manual",
        note: "Recorded as paid outside Tabsy.",
      });
      setRecipient(null);
      setSelectedIds((current) => current.filter((id) => id !== recipient.id));
      setShowPriority(false);
      showToast("Payment recorded as paid. Tabsy did not move any money.");
      await refreshBalances();
    } catch (error) {
      showToast(error?.response?.data?.message || error.message || "Could not record this payment.");
    } finally {
      setIsSaving(false);
    }
  }

  async function requestPayment(transfer) {
    if (!userId) {
      showToast("Your account is not available. Please sign in again.");
      return;
    }
    setIsSaving(true);
    try {
      const alreadyRequested = snapshot.settlements.some(
        (group) =>
          group.groupId === transfer.groupId &&
          (group.records || []).some(
            (record) =>
              record.status === "requested" &&
              getRecordUserId(record.fromUser) === transfer.peerId &&
              getRecordUserId(record.toUser) === userId
          )
      );
      if (alreadyRequested) {
        showToast("A payment request is already recorded for this balance.");
        return;
      }
      await groupService.createSettlement(transfer.groupId, {
        fromUser: transfer.peerId,
        toUser: userId,
        amount: transfer.amount,
        currency: transfer.currency,
        method: "manual",
        status: "requested",
        note: "Payment request recorded in Tabsy.",
      });
      showToast("Payment request recorded in the group ledger.");
      await refreshBalances();
    } catch (error) {
      showToast(error?.response?.data?.message || error.message || "Could not record the payment request.");
    } finally {
      setIsSaving(false);
    }
  }

  async function batchSettle() {
    if (!userId) {
      showToast("Your account is not available. Please sign in again.");
      return;
    }
    if (selectedItems.length === 0) return;
    setIsSaving(true);
    let completed = 0;
    let failureMessage = "";
    for (const item of selectedItems) {
      try {
        await groupService.settle(item.groupId, {
          fromUser: userId,
          toUser: item.peerId,
          amount: item.amount,
          currency: item.currency,
          method: "manual",
          note: "Recorded as paid outside Tabsy.",
        });
        completed += 1;
      } catch (error) {
        failureMessage = error?.response?.data?.message || error.message || "The server rejected a settlement record.";
        break;
      }
    }
    const failed = selectedItems.length - completed;
    setSelectedIds([]);
    showToast(
      failed
        ? `${completed} payment(s) recorded; ${failed} could not be recorded. ${failureMessage}`
        : `${completed} payment(s) recorded as paid. Tabsy did not move any money.`
    );
    await refreshBalances();
    setIsSaving(false);
  }

  return (
    <AppLayout>
      <main className="w-full min-h-screen overflow-x-clip">
        <div className="max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Breadcrumbs
            items={[
              { label: "Balances", to: "/balances", icon: "account_balance_wallet" },
              { label: "Overall Balances" },
            ]}
            status={{
              label: isLoading ? "Refreshing balances" : "Live group balances",
              note: loadError || `${groups.length} groups · amounts shown in each group's currency`,
            }}
          />

          {/* Page header — GroupHeader-style card */}
          <div className="relative overflow-hidden rounded-2xl bg-surface-container-lowest shadow-sm shadow-zinc-900/5 border border-outline-variant/60 w-full px-4 py-3.5 sm:px-5 mb-5">
            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
              {/* LEFT — eyebrow + title + description */}
              <div className="flex flex-col gap-1.5 min-w-0">
                <div className="flex items-center flex-wrap gap-1.5">
                  <span className="px-2 py-0.5 rounded-full bg-primary-fixed/40 text-on-primary-fixed-variant font-label-caps text-label-caps uppercase flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary-container animate-pulse" />
                    Live ledger
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-sky-100 border border-sky-200 text-pastel-sky-deep text-[11px] font-semibold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-pastel-sky-deep" />
                    {groups.length} active {groups.length === 1 ? "group" : "groups"} · {positions.length} {positions.length === 1 ? "currency" : "currencies"}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-matcha-100 border border-matcha-200 text-matcha-800 text-[11px] font-bold font-mono flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary-container animate-pulse" />
                    {paidSettlements.length} paid {paidSettlements.length === 1 ? "settlement" : "settlements"}
                  </span>
                </div>
                <h1 className="text-xl sm:text-2xl font-extrabold text-on-surface tracking-tight leading-none">Overall Balances</h1>
                <p className="font-body-sm text-body-sm text-on-surface-variant max-w-2xl leading-snug">
                  Current balances from your groups and their simplified settlement plans. No money moves through Tabsy.
                </p>
              </div>

              {/* RIGHT — status + sync */}
              <div className="flex items-center gap-2 shrink-0">
                <span className="hidden sm:flex items-center gap-1.5 text-[11px] font-mono text-on-surface-variant">
                  <span className="material-symbols-outlined text-[15px] text-primary">sync</span>
                  {isLoading ? "Updating" : loadError ? "Update failed" : "Synced from groups"}
                </span>
                <button
                  type="button"
                  onClick={refreshBalances}
                  disabled={isLoading}
                  className="w-9 h-9 rounded-full bg-surface-container-lowest border border-surface-container flex items-center justify-center text-on-surface-variant hover:bg-surface-container transition-colors shadow-sm"
                  title="Refresh balances"
                >
                  <span className="material-symbols-outlined text-[18px]">sync</span>
                </button>
              </div>
            </div>

            {/* Sub-nav row (inside card) */}
            <div className="relative z-10 mt-3 pt-3 border-t border-surface-container flex items-center gap-1.5 overflow-x-auto">
              {TABS.map((t) => {
                const badge = t.id === "pending" ? pendingSettlements.length : t.badge;
                const cls = `px-3.5 py-2 rounded-xl font-title-md text-xs flex items-center gap-1.5 whitespace-nowrap transition-all ${
                  t.id === "overall"
                    ? "bg-matcha-100 text-matcha-800 font-bold shadow-sm"
                    : "text-on-surface-variant hover:bg-surface-container font-semibold"
                }`;
                const inner = (
                  <>
                    <span className="material-symbols-outlined text-base" style={t.id === "overall" ? { fontVariationSettings: "'FILL' 1" } : undefined}>{t.icon}</span>
                    <span>{t.label}</span>
                    {badge !== undefined && badge !== null && <span className="bg-peach-100 text-tertiary text-[10px] font-bold px-1.5 py-0.5 rounded-full">{badge}</span>}
                  </>
                );
                return t.to ? (
                  <Link key={t.id} to={t.to} className={cls}>{inner}</Link>
                ) : (
                  <button key={t.id} type="button" onClick={() => t.id !== "overall" && showToast(`${t.label} view coming soon`)} className={cls}>{inner}</button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* ============ COLUMN 1 ============ */}
            <div className="lg:col-span-3 min-w-0 flex flex-col gap-5">
              {/* Consolidated Position */}
              <div className="bg-surface-container-lowest p-5 rounded-3xl border border-surface-container shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant font-mono break-words">Consolidated Position</span>
                  <span className={`shrink-0 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${positions.some((position) => position.net < 0) ? "bg-peach-100 text-tertiary" : "bg-matcha-100 text-matcha-800"}`}>
                    {positions.some((position) => position.net < 0) ? "Mixed position" : positions.some((position) => position.net > 0) ? "Net receivable" : "Settled"}
                  </span>
                </div>
                <div className="mt-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className={`text-lg sm:text-xl font-extrabold tracking-tight font-mono leading-tight break-words ${positions.some((position) => position.net < 0) ? "text-tertiary" : "text-on-surface"}`}>
                      {positionLabel}
                    </div>
                    <div className="text-xs text-on-surface-variant font-medium mt-1 flex items-center gap-1">
                      <span className="material-symbols-outlined text-primary text-sm">account_balance</span>
                      Net position by currency
                    </div>
                  </div>
                  <div className="relative w-[72px] h-[72px] shrink-0">
                    <svg className="w-[72px] h-[72px] -rotate-90" viewBox="0 0 72 72">
                      <circle cx="36" cy="36" fill="none" r="30" stroke="var(--color-surface-container)" strokeWidth="6.5" />
                      <circle cx="36" cy="36" fill="none" r="30" stroke="var(--color-primary-container)" strokeWidth="6.5" strokeLinecap="round" strokeDasharray={`${(incomingPct / 100) * CIRC} ${CIRC}`} />
                      <circle cx="36" cy="36" fill="none" r="30" stroke="var(--color-tertiary-container)" strokeWidth="6.5" strokeLinecap="round" strokeDasharray={`${((100 - incomingPct) / 100) * CIRC} ${CIRC}`} strokeDashoffset={-((incomingPct / 100) * CIRC)} />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-[10px] font-bold text-on-surface-variant uppercase font-mono">{primaryCurrency}</span>
                      <span className="text-xs font-extrabold text-on-surface font-mono">{Math.round(incomingPct)}%</span>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 mt-4 pt-4 border-t border-surface-container">
                  <div className="bg-matcha-50 p-2.5 rounded-2xl border border-matcha-100">
                    <div className="text-[10px] font-bold text-matcha-800 uppercase tracking-wider font-mono">Incoming</div>
                    <div className="text-sm font-extrabold text-matcha-800 mt-0.5 font-mono break-words">{formatCurrencyTotals(incomingTotals)}</div>
                    <div className="text-[10px] text-on-surface-variant">Across {incomingFriends.length} transfers</div>
                  </div>
                  <div className="bg-peach-50 p-2.5 rounded-2xl border border-peach-100">
                    <div className="text-[10px] font-bold text-tertiary uppercase tracking-wider font-mono">Outgoing</div>
                    <div className="text-sm font-extrabold text-tertiary mt-0.5 font-mono break-words">{formatCurrencyTotals(outgoingTotals)}</div>
                    <div className="text-[10px] text-on-surface-variant">Across {payableFriends.length} transfers</div>
                  </div>
                </div>
              </div>

              {/* Reputation & Velocity */}
              <div className="bg-surface-container-lowest p-5 rounded-3xl border border-surface-container shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-8 h-8 rounded-xl bg-lilac-100 text-lilac-700 flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-lg">speed</span>
                    </span>
                    <div className="min-w-0">
                      <h4 className="text-xs font-bold text-on-surface break-words">Settlement Activity</h4>
                      <p className="text-[11px] text-on-surface-variant break-words">Recorded in your groups</p>
                    </div>
                  </div>
                  <span className="shrink-0 px-2 py-0.5 rounded-full bg-lilac-100 text-lilac-700 font-bold text-[10px] font-mono">{paidSettlements.length} paid</span>
                </div>
                <div className="mt-4 flex items-end justify-between">
                  <div>
                    <div className="flex items-baseline gap-1">
                      <span className="text-2xl font-extrabold text-on-surface font-mono">{averageSettleHours === null ? "—" : averageSettleHours.toFixed(1)}</span>
                      <span className="text-xs font-bold text-on-surface-variant">Hours avg</span>
                    </div>
                    <span className="text-[11px] text-matcha-600 font-semibold flex items-center gap-1 mt-0.5">
                      <span className="material-symbols-outlined text-xs">receipt_long</span>
                      {pendingSettlements.length} pending ledger records
                    </span>
                  </div>
                  <div className="flex items-end gap-1.5 h-10">
                    {settlementBars.length > 0
                      ? settlementBars.map((amount, index) => (
                        <div key={`${amount}-${index}`} className="w-2 rounded-t bg-lilac-600" title={formatMoney(amount, primaryCurrency)} style={{ height: `${Math.max(6, (amount / maxSettlementBar) * 36)}px` }} />
                      ))
                      : <span className="text-[10px] text-on-surface-variant">No payments yet</span>}
                  </div>
                </div>
              </div>

              {/* Ledger Filters */}
              <div className="bg-surface-container-lowest p-4 rounded-3xl border border-surface-container shadow-sm">
                <div className="flex items-center justify-between mb-3 px-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant font-mono">Ledger Filters</span>
                  <button
                    type="button"
                    onClick={() => { setActiveFilter("all"); setQuery(""); }}
                    className="text-[11px] text-on-surface-variant hover:text-on-surface font-semibold transition-colors"
                  >
                    Reset
                  </button>
                </div>
                <div className="flex flex-col gap-1.5">
                  {filters.map((f) => {
                    const active = activeFilter === f.id;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setActiveFilter(f.id)}
                        className={`w-full flex items-center justify-between p-2.5 rounded-2xl text-left transition-all ${
                          active ? "bg-ink text-white" : "hover:bg-surface-container-low text-on-surface"
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className={`material-symbols-outlined text-base ${active ? "text-white" : f.iconCls}`}>{f.icon}</span>
                          <div className="min-w-0">
                            <span className="text-xs font-bold block leading-tight break-words">{f.label}</span>
                            {f.sub && <span className={`text-[10px] font-mono ${active ? "text-zinc-300" : "text-on-surface-variant"}`}>{f.sub}</span>}
                          </div>
                        </div>
                        <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded-full shrink-0 ${active ? "bg-white/20 text-white" : f.badgeCls || "bg-surface-container text-on-surface-variant"}`}>{f.badge}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* One-Tap Pings */}
              <div className="bg-surface-container-lowest p-5 rounded-3xl border border-surface-container shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant font-mono">Payment Requests</span>
                  <span className="material-symbols-outlined text-on-surface-variant text-sm">bolt</span>
                </div>
                <div className="flex flex-col gap-2">
                  {incomingFriends.slice(0, 3).map((transfer) => {
                    const alreadyRequested = snapshot.settlements.some(
                      (group) =>
                        group.groupId === transfer.groupId &&
                        (group.records || []).some(
                          (record) =>
                            record.status === "requested" &&
                            getRecordUserId(record.fromUser) === transfer.peerId &&
                            getRecordUserId(record.toUser) === userId
                        )
                    );
                    return (
                    <div key={transfer.id} className="flex items-center justify-between p-2 bg-surface-container-low rounded-2xl">
                      <div className="flex items-center gap-2 min-w-0">
                        <div className={`w-8 h-8 rounded-full ${transfer.avatar} flex items-center justify-center text-[10px] font-bold shrink-0`}>{transfer.initials}</div>
                        <div className="leading-none min-w-0">
                          <div className="text-xs font-bold text-on-surface break-words">{transfer.name}</div>
                          <span className="text-[10px] text-matcha-700 font-mono">{formatMoney(transfer.amount, transfer.currency)}</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={isSaving || alreadyRequested}
                        onClick={() => requestPayment(transfer)}
                        className="px-2.5 py-1 bg-surface-container-lowest hover:bg-ink hover:text-white text-on-surface text-[11px] font-bold rounded-xl border border-surface-container transition-all shadow-sm shrink-0"
                      >
                        {alreadyRequested ? "Requested" : "Request"}
                      </button>
                    </div>
                    );
                  })}
                  {incomingFriends.length === 0 && (
                    <p className="p-3 text-xs text-on-surface-variant bg-surface-container-low rounded-2xl">
                      No one currently owes you in these groups.
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* ============ COLUMN 2 ============ */}
            <div className="lg:col-span-5 xl:col-span-6 min-w-0 flex flex-col gap-5">
              {/* Controls bar */}
              <div className="bg-surface-container-lowest rounded-3xl p-3.5 border border-surface-container shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="relative w-full sm:w-64 flex items-center bg-surface-container-low rounded-2xl px-3 py-2 border border-surface-container">
                  <span className="material-symbols-outlined text-on-surface-variant text-base mr-2">search</span>
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    className="w-full bg-transparent text-xs font-medium text-on-surface outline-none placeholder:text-on-surface-variant"
                    placeholder="Filter friends or groups..."
                    type="text"
                  />
                </div>
                <div className="flex items-center gap-1.5 w-full sm:w-auto justify-end overflow-x-auto">
                  <span className="text-[11px] font-bold text-on-surface-variant font-mono hidden md:inline">SORT:</span>
                  {[{ id: "group", label: "Group" }, { id: "amount", label: "Amount" }, { id: "name", label: "A–Z" }].map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => { setSortBy(s.id); showToast(`Sorted ledger by ${s.label.toUpperCase()}`); }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
                        sortBy === s.id ? "bg-ink text-white shadow-sm" : "text-on-surface-variant hover:bg-surface-container font-semibold"
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Priority banner */}
              {showPriority && (
                <div className="bg-gradient-to-r from-peach-100 via-rose-50 to-buttercup-50 rounded-3xl p-4 border border-peach-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-2xl bg-pastel-rose-deep text-white flex items-center justify-center shrink-0 shadow-sm">
                      <span className="material-symbols-outlined text-xl">priority_high</span>
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-extrabold text-tertiary uppercase font-mono tracking-wider">Largest outstanding</span>
                        <span className="px-2 py-0.5 rounded-full bg-surface-container-lowest text-tertiary text-[10px] font-bold">No due date set</span>
                      </div>
                      <p className="text-xs font-medium text-on-surface mt-0.5">
                        {payableFriends.length > 0
                          ? <>You owe <strong>{payableFriends[0].name}</strong> <span className="font-mono font-bold">−{formatMoney(payableFriends[0].amount, payableFriends[0].currency)}</span> in {payableFriends[0].group}.</>
                          : "No outstanding payments are currently due from you."}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => payableFriends[0] && chooseRecipient(payableFriends[0])}
                    disabled={payableFriends.length === 0}
                    className="px-4 py-2 bg-pastel-rose-deep hover:bg-tertiary text-white text-xs font-bold rounded-2xl shadow-sm transition-all shrink-0 flex items-center justify-center gap-1.5"
                  >
                    <span className="material-symbols-outlined text-sm">bolt</span>
                    <span>Review payment</span>
                  </button>
                </div>
              )}

              {/* Section title */}
              <div className="flex items-center justify-between px-2">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-extrabold text-on-surface tracking-tight">Active Ledger Stream</h3>
                  <span className="px-2 py-0.5 rounded-full bg-surface-container-low text-on-surface-variant font-mono text-[10px] font-bold">{visible.length} items</span>
                </div>
                <button type="button" onClick={toggleSelectAll} className="text-xs font-bold text-on-surface-variant hover:text-on-surface transition-colors">
                  Select All Payable
                </button>
              </div>

              {/* Ledger stream */}
              <div className="flex flex-col gap-3">
                {isLoading && stream.length === 0 && (
                  <div className="bg-surface-container-lowest rounded-3xl p-10 border border-surface-container text-center text-on-surface-variant text-sm">
                    Loading your group balances…
                  </div>
                )}
                {!isLoading && loadError && stream.length === 0 && (
                  <div className="bg-peach-50 rounded-3xl p-6 border border-peach-200 text-center text-tertiary text-sm">
                    {loadError}
                  </div>
                )}
                {visible.map((item) =>
                  item.kind === "friend" ? (
                    <FriendCard
                      key={item.id}
                      item={item}
                      selected={selectedIds.includes(item.id)}
                      onToggle={() => toggleSelect(item.id)}
                      onAction={() => requestPayment(item)}
                      onSettle={() => chooseRecipient(item)}
                    />
                  ) : (
                    <GroupCard key={item.id} item={item} />
                  )
                )}
                {!isLoading && !loadError && visible.length === 0 && (
                  <div className="bg-surface-container-lowest rounded-3xl p-10 border border-dashed border-surface-container-high text-center text-on-surface-variant text-sm">
                    No balances match this filter.
                  </div>
                )}
              </div>
            </div>

            {/* ============ COLUMN 3 ============ */}
            <div className="lg:col-span-4 xl:col-span-3 min-w-0 flex flex-col gap-5">
              {/* Settlement plan */}
              <div className="bg-surface-container-lowest p-5 rounded-3xl border border-surface-container shadow-sm">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-9 h-9 rounded-xl bg-matcha-100 text-matcha-800 flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-lg">hub</span>
                    </span>
                    <div className="min-w-0">
                      <h4 className="text-sm font-bold text-on-surface break-words leading-tight">Settlement Plan</h4>
                      <p className="text-[10px] text-on-surface-variant break-words">{friends.length} transfers across your groups</p>
                    </div>
                  </div>
                  <span className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-matcha-100 text-matcha-800 text-[10px] font-bold font-mono">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary-container animate-pulse" />
                    Group data
                  </span>
                </div>
                <p className="text-xs text-on-surface-variant leading-relaxed">
                  These are the current simplified transfers involving you. Each amount stays in its group's currency.
                </p>
                <div className="mt-4 p-3 bg-surface-container-low rounded-2xl border border-surface-container">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-[11px] font-mono font-bold text-on-surface-variant">GROUP TRANSFERS</span>
                    <span className="text-[11px] font-mono font-bold text-matcha-700">
                      {formatCurrencyTotals(sumByCurrency(friends))}
                    </span>
                  </div>

                  <div className="flex flex-col gap-2">
                    {friends.slice(0, 4).map((transfer) => {
                      const fromName = transfer.dir === "owe" ? "You" : transfer.name;
                      const toName = transfer.dir === "owe" ? transfer.name : "You";
                      return (
                      <div key={transfer.id} className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-surface-container-lowest border border-surface-container">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className={`w-7 h-7 rounded-full ${transfer.avatar} flex items-center justify-center text-[9px] font-bold shrink-0`}>{getInitials(fromName)}</span>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1 text-[11px] font-semibold text-on-surface">
                              <span className="break-words max-w-[64px]">{fromName}</span>
                              <span className="material-symbols-outlined text-[13px] text-on-surface-variant shrink-0">arrow_forward</span>
                              <span className="break-words max-w-[64px]">{toName}</span>
                            </div>
                            <div className="text-[10px] text-on-surface-variant break-words">{transfer.group}</div>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className={`text-xs font-mono font-bold ${transfer.dir === "owe" ? "text-tertiary" : "text-matcha-700"}`}>{formatMoney(transfer.amount, transfer.currency)}</div>
                        </div>
                      </div>
                      );
                    })}
                    {friends.length === 0 && (
                      <div className="text-xs text-on-surface-variant text-center p-4">No transfers involving you are outstanding.</div>
                    )}
                  </div>

                  <div className="mt-3 pt-3 border-t border-surface-container flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-on-surface">Simplify group debts</div>
                      <div className="text-[10px] text-on-surface-variant">Review each group's plan</div>
                    </div>
                    <Link to="/simplify-debts" className="px-2.5 py-1 rounded-xl bg-surface-container-lowest border border-surface-container text-[11px] font-bold text-on-surface hover:bg-surface-container transition-all flex items-center gap-1 shadow-sm shrink-0">
                      <span className="material-symbols-outlined text-sm text-primary">compress</span>
                      <span>Review</span>
                    </Link>
                  </div>
                </div>
                <div className="mt-3 text-[11px] text-on-surface-variant bg-matcha-50 p-2.5 rounded-2xl border border-matcha-100">
                  Transfers are simplified within each group. Tabsy does not combine balances across different currencies.
                </div>
              </div>

              {/* Settlement record console */}
              <div className="bg-surface-container-lowest p-5 rounded-3xl border border-surface-container shadow-sm">
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-9 h-9 rounded-xl bg-matcha-100 text-matcha-800 flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-lg">terminal</span>
                    </span>
                    <div className="min-w-0">
                      <h4 className="text-sm font-bold text-on-surface break-words leading-tight">Record a Settlement</h4>
                      <p className="text-[10px] text-on-surface-variant break-words">Track a payment already made</p>
                    </div>
                  </div>
                  <span className="shrink-0 px-2 py-0.5 rounded-full bg-matcha-100 text-matcha-800 font-mono text-[10px] font-bold">Manual</span>
                </div>

                <div className="mb-3">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant font-mono block mb-1.5">Outstanding balance</label>
                  <div className="grid grid-cols-3 gap-2">
                    {payableFriends.slice(0, 3).map((transfer) => {
                      const active = recipient?.id === transfer.id;
                      return (
                        <button
                          key={transfer.id}
                          type="button"
                          onClick={() => chooseRecipient(transfer)}
                          className={`p-2 rounded-2xl flex flex-col items-center gap-1 transition-all ${active ? "bg-ink text-white" : "bg-surface-container-low text-on-surface hover:bg-surface-container"}`}
                        >
                          <span className={`w-6 h-6 rounded-full text-[10px] font-bold flex items-center justify-center ${active ? "bg-white/20 text-white" : "bg-surface-container-highest text-on-surface-variant"}`}>{transfer.initials}</span>
                          <span className="text-[11px] font-bold break-words max-w-full">{transfer.name}</span>
                        </button>
                      );
                    })}
                    {payableFriends.length === 0 && (
                      <p className="col-span-3 text-xs text-on-surface-variant bg-surface-container-low rounded-xl p-3">
                        You have no outgoing balances to record.
                      </p>
                    )}
                  </div>
                </div>

                <div className="mb-3">
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant font-mono">Amount ({recipient?.currency || "currency"})</label>
                    <span className="text-[10px] font-mono text-tertiary font-bold">
                      Owed: {recipient ? formatMoney(recipient.amount, recipient.currency) : "—"}
                    </span>
                  </div>
                  <div className="relative flex items-center bg-surface-container-low rounded-2xl px-3.5 py-2.5 border border-surface-container">
                    <span className="text-xs font-extrabold text-on-surface-variant mr-2">{recipient?.currency || "—"}</span>
                    <input
                      value={amountInput}
                      onChange={(e) => setAmountInput(e.target.value)}
                      className="w-full bg-transparent font-mono text-xl font-extrabold text-on-surface outline-none"
                      inputMode="decimal"
                      type="number"
                      min="0"
                      max={recipient ? recipient.amount / 100 : undefined}
                      step="0.01"
                      disabled={!recipient || isSaving}
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 mt-2">
                    {recipient && [{ label: "Full", amount: recipient.amount }, { label: "Half", amount: Math.round(recipient.amount / 2) }].map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => setAmountInput((preset.amount / 100).toFixed(2))}
                        className="px-2.5 py-1 rounded-xl bg-surface-container-lowest border border-surface-container hover:bg-surface-container text-on-surface text-[11px] font-bold font-mono transition-colors"
                      >
                        {preset.label} ({formatMoney(preset.amount, recipient.currency)})
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mb-4">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant font-mono block mb-1.5">Record type</label>
                  <div className="flex items-center justify-between p-2.5 rounded-2xl text-left border bg-matcha-50 border-matcha-200">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="material-symbols-outlined text-primary">receipt_long</span>
                      <div className="leading-tight min-w-0">
                        <span className="text-xs font-bold text-on-surface block">Manual ledger entry</span>
                        <span className="text-[10px] text-on-surface-variant block">Only record after payment outside Tabsy</span>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold font-mono text-matcha-800 shrink-0">No transfer</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={authorize}
                  disabled={!recipient || isSaving || isLoading}
                  className="w-full py-3 bg-primary-container hover:bg-primary disabled:opacity-50 disabled:cursor-not-allowed text-on-primary font-extrabold text-xs rounded-2xl shadow-sm transition-all flex items-center justify-center gap-2"
                >
                  <span className="material-symbols-outlined text-base">check_circle</span>
                  <span>{isSaving ? "Saving…" : "Record Payment as Paid"}</span>
                </button>
              </div>

              {/* Ledger records */}
              <div className="bg-surface-container-lowest p-5 rounded-3xl border border-surface-container shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary text-lg">receipt_long</span>
                    <h4 className="text-xs font-bold text-on-surface">Ledger Records</h4>
                  </div>
                  <span className="text-[10px] font-mono text-on-surface-variant">{settlements.length} total</span>
                </div>
                <p className="text-[11px] text-on-surface-variant leading-relaxed mb-3">
                  {paidSettlements.length} paid and {pendingSettlements.length} pending settlement records across your groups.
                </p>
                <div className="flex items-center gap-2">
                  <Link to="/settlement-history" className="flex-1 py-2 bg-surface-container-low hover:bg-surface-container-high text-on-surface text-[11px] font-bold rounded-xl transition-all flex items-center justify-center gap-1">
                    <span className="material-symbols-outlined text-sm">history</span>
                    <span>History</span>
                  </Link>
                  <Link to="/pending-settlements" className="flex-1 py-2 bg-surface-container-low hover:bg-surface-container-high text-on-surface text-[11px] font-bold rounded-xl transition-all flex items-center justify-center gap-1">
                    <span className="material-symbols-outlined text-sm">pending_actions</span>
                    <span>Pending</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Batch settle bar */}
      {selectedItems.length > 0 && (
        <div className="sticky bottom-6 z-40 mx-auto max-w-3xl px-4">
          <div className="bg-ink text-white rounded-3xl p-4 shadow-xl border border-zinc-700 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-primary-container text-ink flex items-center justify-center font-mono font-bold text-xs shrink-0">{selectedItems.length}</div>
              <div className="min-w-0">
                <div className="text-xs font-bold leading-tight">Payables Selected</div>
                <div className="text-[11px] text-zinc-300 font-mono break-words">Total: {batchTotal} ({batchNames})</div>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button type="button" onClick={() => setSelectedIds([])} className="px-3 py-2 text-xs font-bold text-zinc-400 hover:text-white transition-colors">Cancel</button>
              <button type="button" onClick={batchSettle} disabled={isSaving} className="px-4 py-2 bg-primary-container hover:bg-primary-fixed-dim disabled:opacity-50 text-ink font-bold text-xs rounded-2xl transition-all shadow-sm flex items-center gap-1.5">
                <span className="material-symbols-outlined text-base">payments</span>
                <span>{isSaving ? "Saving…" : "Record as Paid"}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 bg-inverse-surface text-inverse-on-surface px-4 py-2.5 rounded-full shadow-2xl">
          <span className="material-symbols-outlined text-[18px] text-primary-fixed">check_circle</span>
          <span className="text-xs font-semibold">{toast}</span>
        </div>
      )}
    </AppLayout>
  );
}

function FriendCard({ item, selected, onToggle, onAction, onSettle }) {
  const isOwe = item.dir === "owe";
  const amountCls = isOwe ? "text-tertiary" : "text-matcha-700";
  const labelCls = isOwe ? "text-tertiary" : "text-matcha-800";
  const label = isOwe ? "You Owe" : "Owes You";
  const actionCls = isOwe
    ? "bg-peach-100 hover:bg-pastel-rose-deep hover:text-white text-tertiary"
    : "bg-matcha-50 hover:bg-primary-container hover:text-on-primary text-matcha-800";
  return (
    <div className="bg-surface-container-lowest rounded-3xl p-4 border border-surface-container hover:border-outline-variant hover:shadow-sm transition-all flex items-center justify-between gap-4">
      <div className="flex items-center gap-3.5 min-w-0">
        <input
          type="checkbox"
          checked={selected}
          disabled={!isOwe}
          onChange={onToggle}
          className={`w-4 h-4 rounded shrink-0 ${isOwe ? "accent-pastel-rose-deep cursor-pointer" : "opacity-40 cursor-not-allowed"}`}
        />
        <div className="relative shrink-0">
          <div className={`w-12 h-12 rounded-2xl ${item.avatar} ring-2 ${item.ring} flex items-center justify-center font-bold text-sm`}>{item.initials}</div>
          <span className={`absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full ${item.dot} border-2 border-surface-container-lowest`} />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h4 className="text-sm font-bold text-on-surface">{item.name}</h4>
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold font-mono ${item.groupCls}`}>{item.group}</span>
            {item.netted && <span className="px-1.5 py-0.5 rounded-full bg-buttercup-100 text-buttercup-700 text-[9px] font-bold">Simplified</span>}
          </div>
          <div className="text-xs text-on-surface-variant mt-0.5 flex items-center gap-1.5 flex-wrap">
            <span>{item.sub}</span>
            <span>•</span>
            <span className={isOwe ? "text-tertiary font-semibold" : ""}>{item.meta}</span>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-3 shrink-0">
        <div className="text-right">
          <span className={`text-[10px] font-bold uppercase font-mono tracking-wider block ${labelCls}`}>{label}</span>
          <span className={`text-base font-extrabold font-mono ${amountCls}`}>{isOwe ? "−" : "+"}{formatMoney(item.amount, item.currency)}</span>
        </div>
        <button
          type="button"
          onClick={() => (isOwe ? onSettle(item) : onAction(item))}
          className={`px-3.5 py-2 text-xs font-bold rounded-2xl transition-all flex items-center gap-1 ${actionCls}`}
        >
          <span>{isOwe ? "Record payment" : "Request"}</span>
          <span className="material-symbols-outlined text-sm">{isOwe ? "arrow_forward" : "request_quote"}</span>
        </button>
      </div>
    </div>
  );
}

function GroupCard({ item }) {
  const isOwe = item.dir === "owe";
  const amountCls = isOwe ? "text-tertiary" : "text-matcha-700";
  const label = item.dir === "settled" ? "No outstanding balance" : isOwe ? "You Owe" : "Owed to You";
  const dotCls = isOwe ? "bg-tertiary-container" : "bg-primary-container";
  return (
    <div className="bg-surface-container-lowest rounded-3xl p-4 border border-surface-container hover:border-outline-variant hover:shadow-sm transition-all flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className={`w-10 h-10 rounded-2xl ${item.iconCls} flex items-center justify-center shrink-0`}>
            <span className="material-symbols-outlined text-lg">{item.icon}</span>
          </div>
          <div className="min-w-0">
            <h4 className="text-sm font-bold text-on-surface break-words">{item.name}</h4>
            <div className="flex items-center gap-2 text-xs text-on-surface-variant flex-wrap">
              <span>{item.membersLabel}</span>
              <span>•</span>
              <span>Pool spend: {formatMoney(item.pool, item.currency)}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center -space-x-2 shrink-0">
          {item.pile.map((p, i) => (
            <span key={i} className={`w-6 h-6 rounded-full ${p.c} text-[10px] font-bold flex items-center justify-center ring-2 ring-surface-container-lowest`}>{p.i}</span>
          ))}
        </div>
      </div>
      <div className="bg-surface-container-low p-3 rounded-2xl flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${dotCls}`} />
          <span className="text-xs font-semibold text-on-surface">{label}:</span>
        </div>
        <span className={`text-xs font-mono font-bold ${amountCls}`}>
          {item.dir === "settled" ? formatMoney(0, item.currency) : `${isOwe ? "−" : "+"}${formatMoney(item.amount, item.currency)}`}
        </span>
      </div>
    </div>
  );
}