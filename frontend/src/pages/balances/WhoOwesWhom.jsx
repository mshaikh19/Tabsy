import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import AppLayout from "../../components/layout/AppLayout";
import Breadcrumbs from "../../components/layout/Breadcrumbs";
import { BALANCES_TABS } from "../../constants/balancesNav";
import { useAuth } from "../../context/AuthContext";
import { groupService } from "../../services";
import {
  formatBalanceMoney,
  formatBalanceTotals,
  getBalanceInitials,
  getCurrentUserTransfers,
  loadBalanceSnapshot,
  sumBalanceAmountsByCurrency,
} from "./balanceData";

const TABS = BALANCES_TABS;
const NUDGES = [
  "Could you settle this when you get a chance?",
  "Checking in about our group balance.",
  "Let me know when you've sent your share.",
];

const getUserId = (value) =>
  String(typeof value === "object" ? value?._id || value?.id || "" : value || "");

function FlowGraph({ transfers, primaryCurrency }) {
  return (
    <div className="w-full bg-surface-container-low rounded-2xl p-4 flex flex-col gap-2 relative overflow-hidden">
      {transfers.slice(0, 5).map((item) => {
        const from = item.dir === "owe" ? "You" : item.name;
        const to = item.dir === "owe" ? item.name : "You";
        return (
          <div key={item.id} className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-surface-container-lowest border border-surface-container">
            <div className="min-w-0">
              <div className="flex items-center gap-1 text-[11px] font-semibold text-on-surface">
                <span className="truncate">{from}</span>
                <span className="material-symbols-outlined text-[13px] text-on-surface-variant shrink-0">arrow_forward</span>
                <span className="truncate">{to}</span>
              </div>
              <div className="text-[10px] text-on-surface-variant truncate">{item.groupName}</div>
            </div>
            <span className={`text-xs font-mono font-bold shrink-0 ${item.dir === "owe" ? "text-tertiary" : "text-primary"}`}>
              {formatBalanceMoney(item.amount, item.currency)}
            </span>
          </div>
        );
      })}
      {transfers.length === 0 && (
        <p className="text-xs text-on-surface-variant text-center p-4">No open transfers for {primaryCurrency}.</p>
      )}
      {transfers.length > 5 && (
        <span className="text-[10px] text-on-surface-variant text-center">Showing 5 of {transfers.length} transfers</span>
      )}
    </div>
  );
}

function SettlementCard({ item, onMarkPaid, onRequest, isSaving, requestPending }) {
  const incoming = item.dir === "owed";
  const avatarClasses = ["bg-matcha-100 text-matcha-800", "bg-sky-100 text-sky-700", "bg-lilac-100 text-lilac-700"];
  const avatarClass = avatarClasses[item.name.length % avatarClasses.length];
  return (
    <div className="bg-surface-container-lowest rounded-3xl p-5 border border-surface-container shadow-sm hover:shadow-md transition-all flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0 flex-1">
          <div className="shrink-0 self-start">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-sm font-bold ${avatarClass}`}>
              {getBalanceInitials(item.name)}
            </div>
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-title-md text-[15px] text-on-surface font-bold">{item.name}</h3>
              <span className="font-label-caps text-[10px] uppercase bg-surface-container-high px-2 py-0.5 rounded-full text-on-surface-variant font-semibold">{item.groupName}</span>
            </div>
            <p className="text-xs text-on-surface-variant mt-0.5 break-words">Current simplified group settlement · no due date recorded</p>
          </div>
        </div>
        <div className="shrink-0 flex flex-col items-start sm:items-end gap-1.5">
          <span className={`inline-flex items-center gap-1 font-label-caps text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${incoming ? "bg-matcha-100 text-matcha-800" : "bg-peach-100 text-tertiary"}`}>
            <span className="material-symbols-outlined text-[13px] leading-none">{incoming ? "south_west" : "north_east"}</span>
            {incoming ? "Owes you" : "You owe"}
          </span>
          <div className={`text-[22px] font-extrabold font-mono leading-none ${incoming ? "text-primary" : "text-tertiary"}`}>
            {incoming ? "+" : "−"}{formatBalanceMoney(item.amount, item.currency)}
          </div>
          <span className="text-xs text-on-surface-variant block">{item.currency} · {item.groupName}</span>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 bg-surface-container-low/60 p-3.5 rounded-2xl">
        <div className="flex items-center gap-2 min-w-0">
          <span className="material-symbols-outlined text-[18px] shrink-0 text-on-surface-variant">receipt_long</span>
          <span className="text-xs break-words text-on-surface">Amount from this group's settlement plan.</span>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {incoming && (
            <button type="button" disabled={isSaving || requestPending} onClick={onRequest} className="px-3.5 py-1.5 bg-surface-container-lowest hover:bg-surface-container disabled:opacity-50 text-on-surface rounded-xl text-xs font-bold shadow-sm transition-all">
              {requestPending ? "Request recorded" : "Record payment request"}
            </button>
          )}
          <button type="button" disabled={isSaving} onClick={onMarkPaid} className="px-3.5 py-1.5 bg-primary-fixed hover:bg-primary-fixed-dim disabled:opacity-50 text-on-primary-fixed text-xs font-bold rounded-xl transition-all shadow-sm">
            {incoming ? "Mark as received" : "Record as paid"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function WhoOwesWhom() {
  const { user } = useAuth();
  const userId = String(user?._id || user?.id || "");
  const [snapshot, setSnapshot] = useState({ overview: null, groups: [], transfers: [], settlements: [] });
  const [filter, setFilter] = useState("all");
  const [filterOpen, setFilterOpen] = useState(false);
  const [basket, setBasket] = useState([]);
  const [toast, setToast] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    loadBalanceSnapshot()
      .then((data) => {
        if (active) setSnapshot(data);
      })
      .catch((loadError) => {
        if (active) setError(loadError?.response?.data?.message || loadError.message || "Unable to load balances.");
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
    setTimeout(() => setToast(null), 3000);
  }

  async function refresh() {
    setIsLoading(true);
    setError("");
    try {
      setSnapshot(await loadBalanceSnapshot());
    } catch (loadError) {
      setError(loadError?.response?.data?.message || loadError.message || "Unable to load balances.");
    } finally {
      setIsLoading(false);
    }
  }

  const transfers = useMemo(
    () => getCurrentUserTransfers(snapshot.transfers, userId),
    [snapshot.transfers, userId]
  );
  const groups = useMemo(
    () => [{ id: "all", name: "All Groups & Circles" }, ...snapshot.groups.map((group) => ({ id: group.id, name: group.name }))],
    [snapshot.groups]
  );
  const filteredTransfers = useMemo(
    () => transfers.filter((item) => filter === "all" || item.groupId === filter),
    [transfers, filter]
  );
  const receive = filteredTransfers.filter((item) => item.dir === "owed");
  const pay = filteredTransfers.filter((item) => item.dir === "owe");
  const receiveTotals = sumBalanceAmountsByCurrency(receive);
  const payTotals = sumBalanceAmountsByCurrency(pay);
  const basketItems = pay.filter((item) => basket.includes(item.id));
  const basketTotals = sumBalanceAmountsByCurrency(basketItems);
  const settlements = snapshot.settlements.flatMap((group) => group.records || []);
  const paidCount = settlements.filter((item) => item.status === "paid").length;
  const completionPct = settlements.length ? Math.round((paidCount / settlements.length) * 100) : 0;
  const activePoolTotals = snapshot.overview?.activePoolSpendByCurrency || [];
  const groupName = groups.find((group) => group.id === filter)?.name || "All Groups & Circles";
  const primaryCurrency = snapshot.groups.find((group) => group.id === filter)?.currency || snapshot.groups[0]?.currency || "INR";

  function toggleBasket(id) {
    setBasket((current) => current.includes(id) ? current.filter((entry) => entry !== id) : [...current, id]);
  }

  function hasPendingRequest(item) {
    return snapshot.settlements.some(
      (group) =>
        group.groupId === item.groupId &&
        (group.records || []).some(
          (record) =>
            record.status === "requested" &&
            getUserId(record.fromUser) === item.peerId &&
            getUserId(record.toUser) === userId
        )
    );
  }

  async function recordSettlement(item) {
    if (!userId) {
      showToast("Your account is not available. Please sign in again.");
      return;
    }
    setIsSaving(true);
    try {
      await groupService.settle(item.groupId, {
        fromUser: item.dir === "owe" ? userId : item.peerId,
        toUser: item.dir === "owe" ? item.peerId : userId,
        amount: item.amount,
        currency: item.currency,
        method: "manual",
        note: `Recorded as paid outside Tabsy${item.dir === "owed" ? " and confirmed received" : ""}.`,
      });
      showToast("Settlement recorded as paid. Tabsy did not move money.");
      await refresh();
    } catch (saveError) {
      showToast(saveError?.response?.data?.message || saveError.message || "Could not record this settlement.");
    } finally {
      setIsSaving(false);
    }
  }

  async function requestPayment(item, note = "Payment request recorded in Tabsy.") {
    if (!userId) {
      showToast("Your account is not available. Please sign in again.");
      return;
    }
    if (hasPendingRequest(item)) {
      showToast("A payment request is already recorded for this balance.");
      return;
    }
    setIsSaving(true);
    try {
      await groupService.createSettlement(item.groupId, {
        fromUser: item.peerId,
        toUser: userId,
        amount: item.amount,
        currency: item.currency,
        method: "manual",
        status: "requested",
        note,
      });
      showToast("Payment request recorded in the group ledger.");
      await refresh();
    } catch (saveError) {
      showToast(saveError?.response?.data?.message || saveError.message || "Could not record the payment request.");
    } finally {
      setIsSaving(false);
    }
  }

  async function batchSettle() {
    if (basketItems.length === 0) {
      showToast("Select at least one outgoing balance to record.");
      return;
    }
    if (!userId) {
      showToast("Your account is not available. Please sign in again.");
      return;
    }
    setIsSaving(true);
    let completed = 0;
    let failureMessage = "";
    for (const item of basketItems) {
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
      } catch (saveError) {
        failureMessage = saveError?.response?.data?.message || saveError.message || "The server rejected a settlement record.";
        break;
      }
    }
    setBasket([]);
    showToast(
      completed === basketItems.length
        ? `${completed} settlement(s) recorded as paid. Tabsy did not move money.`
        : `${completed} recorded; ${basketItems.length - completed} failed. ${failureMessage}`
    );
    await refresh();
    setIsSaving(false);
  }

  const tabBadges = (tab) => tab.id === "pending"
    ? settlements.filter((item) => ["pending", "requested"].includes(item.status)).length
    : tab.badge;

  return (
    <AppLayout>
      <main className="w-full min-h-screen overflow-x-clip">
        <div className="max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Breadcrumbs
            items={[{ label: "Balances", to: "/balances", icon: "account_balance_wallet" }, { label: "Who Owes Whom" }]}
            status={{ label: isLoading ? "Refreshing balances" : "Live group plans", note: error || `${snapshot.groups.length} groups · amounts stay in group currency` }}
          />

          <div className="relative overflow-hidden rounded-2xl bg-surface-container-lowest shadow-sm shadow-zinc-900/5 border border-outline-variant/60 w-full px-4 py-3.5 sm:px-5 mb-5">
            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
              <div className="flex flex-col gap-1.5 min-w-0">
                <div className="flex items-center flex-wrap gap-1.5">
                  <span className="px-2 py-0.5 rounded-full bg-primary-fixed/40 text-on-primary-fixed-variant font-label-caps text-label-caps uppercase flex items-center gap-1">Live bilateral balances</span>
                  <span className="px-2 py-0.5 rounded-full bg-matcha-100 border border-matcha-200 text-matcha-800 text-[11px] font-bold font-mono">{snapshot.groups.length} active groups</span>
                  <span className="px-2 py-0.5 rounded-full bg-sky-100 border border-sky-200 text-pastel-sky-deep text-[11px] font-semibold">{settlements.length} settlement records</span>
                </div>
                <h1 className="text-xl sm:text-2xl font-extrabold text-on-surface tracking-tight leading-none">Who Owes Whom</h1>
                <p className="font-body-sm text-body-sm text-on-surface-variant max-w-2xl leading-snug">Current directions from each group's simplified settlement plan. Recording a settlement updates the ledger only.</p>
              </div>
              <div className="flex items-center gap-2 shrink-0 flex-wrap">
                <div className="relative">
                  <button type="button" onClick={() => setFilterOpen((value) => !value)} className="flex items-center gap-2 bg-surface-container-low hover:bg-surface-container px-3.5 py-2 rounded-xl text-xs font-semibold text-on-surface border border-surface-container transition-all">
                    <span className="material-symbols-outlined text-[16px] text-primary">filter_alt</span>
                    <span className="text-left leading-snug break-words">{groupName}</span>
                    <span className="material-symbols-outlined text-[16px] text-on-surface-variant">expand_more</span>
                  </button>
                  {filterOpen && (
                    <div className="absolute right-0 mt-1 w-56 z-30 bg-surface-container-lowest border border-surface-container rounded-2xl shadow-lg p-1.5">
                      {groups.map((group) => (
                        <button key={group.id} type="button" onClick={() => { setFilter(group.id); setFilterOpen(false); }} className={`w-full text-left px-3 py-2 rounded-xl text-xs transition-colors flex items-center justify-between gap-2 ${filter === group.id ? "bg-matcha-100 text-matcha-800 font-bold" : "text-on-surface hover:bg-surface-container"}`}>
                          <span className="break-words">{group.name}</span>
                          {filter === group.id && <span className="material-symbols-outlined text-[15px]">check</span>}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <button type="button" onClick={refresh} disabled={isLoading} className="px-3.5 py-2 rounded-xl bg-primary text-on-primary hover:bg-primary-container disabled:opacity-50 text-xs font-bold shadow-sm transition-all flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[18px]">sync</span>
                  <span>Refresh</span>
                </button>
              </div>
            </div>
            <div className="relative z-10 mt-3 pt-3 border-t border-surface-container flex items-center gap-1.5 overflow-x-auto">
              {TABS.map((tab) => {
                const cls = `px-3.5 py-2 rounded-xl font-title-md text-xs flex items-center gap-1.5 whitespace-nowrap transition-all ${tab.id === "who" ? "bg-matcha-100 text-matcha-800 font-bold shadow-sm" : "text-on-surface-variant hover:bg-surface-container font-semibold"}`;
                const inner = <><span className="material-symbols-outlined text-base">{tab.icon}</span><span>{tab.label}</span>{tabBadges(tab) !== undefined && tabBadges(tab) !== null && <span className="bg-peach-100 text-tertiary text-[10px] font-bold px-1.5 py-0.5 rounded-full">{tabBadges(tab)}</span>}</>;
                return <Link key={tab.id} to={tab.to} className={cls}>{inner}</Link>;
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
            <KpiCard label="Active Tab Volume" value={formatBalanceTotals(activePoolTotals)} detail={`${snapshot.groups.length} groups · currency totals kept separate`} icon="refresh" />
            <KpiCard label="Unsettled Pairs" value={`${transfers.length} obligations`} detail={`${receive.length} incoming · ${pay.length} outgoing`} icon="sync_alt" />
            <KpiCard label="Simplified Transfers" value={`${transfers.length} routes`} detail={`${new Set(transfers.map((item) => item.groupId)).size} groups with open routes`} icon="hub" />
            <div className="bg-surface-container-lowest rounded-3xl p-5 border border-surface-container shadow-sm flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant font-mono">Settlement Records</span>
                <span className="text-xs text-primary font-bold shrink-0">{completionPct}% paid</span>
              </div>
              <div>
                <div className="w-full bg-surface-container h-2.5 rounded-full overflow-hidden mb-2">
                  <div className="bg-primary-container h-full rounded-full transition-all duration-700" style={{ width: `${completionPct}%` }} />
                </div>
                <p className="text-xs text-on-surface-variant flex justify-between gap-2"><span>{paidCount} paid of {settlements.length} records</span><span className="text-on-surface font-semibold shrink-0">{settlements.filter((item) => item.status !== "paid").length} open</span></p>
              </div>
            </div>
          </div>

          {error && <div className="mb-4 p-3 rounded-xl bg-peach-50 border border-peach-200 text-sm text-tertiary">{error}</div>}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <section className="lg:col-span-7 min-w-0 flex flex-col gap-4">
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-2 px-1 flex-wrap">
                  <div className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-primary-container" /><h2 className="font-headline-sm text-lg text-on-surface font-bold">People Who Owe You</h2></div>
                  <span className="text-xs font-bold text-primary bg-primary-fixed/50 px-3 py-1 rounded-full">+{formatBalanceTotals(receiveTotals)} incoming</span>
                </div>
                {isLoading && <p className="text-xs text-on-surface-variant px-1">Loading current group balances…</p>}
                {!isLoading && receive.length === 0 && <p className="text-xs text-on-surface-variant px-1">No outstanding incoming debts in this group selection.</p>}
                {receive.map((item) => (
                  <SettlementCard key={item.id} item={item} isSaving={isSaving} requestPending={hasPendingRequest(item)} onMarkPaid={() => recordSettlement(item)} onRequest={() => requestPayment(item)} />
                ))}
              </div>
              <div className="flex flex-col gap-2.5 pt-1">
                <div className="flex items-center justify-between gap-2 px-1 flex-wrap">
                  <div className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-tertiary-container" /><h2 className="font-headline-sm text-lg text-on-surface font-bold">People You Owe</h2></div>
                  <span className="text-xs font-bold text-tertiary bg-tertiary-fixed/50 px-3 py-1 rounded-full">−{formatBalanceTotals(payTotals)} outgoing</span>
                </div>
                {!isLoading && pay.length === 0 && <p className="text-xs text-on-surface-variant px-1">Nothing outstanding here — you are fully settled.</p>}
                {pay.map((item) => <SettlementCard key={item.id} item={item} isSaving={isSaving} requestPending={false} onMarkPaid={() => recordSettlement(item)} onRequest={() => {}} />)}
              </div>
            </section>

            <aside className="lg:col-span-5 min-w-0 flex flex-col gap-4">
              <div className="bg-surface-container-lowest rounded-3xl p-6 border border-surface-container shadow-sm flex flex-col gap-4">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="min-w-0"><h3 className="font-headline-sm text-lg text-on-surface font-bold">Bilateral Debt Flow</h3><p className="text-xs text-on-surface-variant">Live transfers from your group plans</p></div>
                  <span className="flex items-center gap-2 bg-surface-container px-3 py-1.5 rounded-full shrink-0"><span className="w-3 h-3 rounded-full bg-primary" /><span className="font-label-caps text-[11px] font-bold text-on-surface uppercase tracking-wider">Simplified</span></span>
                </div>
                <FlowGraph transfers={filteredTransfers} primaryCurrency={primaryCurrency} />
              </div>

              <div className="bg-surface-container-lowest rounded-3xl p-6 border border-surface-container shadow-sm flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2 min-w-0"><span className="w-7 h-7 rounded-xl bg-primary flex items-center justify-center text-on-primary shrink-0"><span className="material-symbols-outlined text-[18px]">shopping_basket</span></span><h3 className="font-headline-sm text-lg text-on-surface font-bold">Multi-Settle Basket</h3></div>
                  <span className="shrink-0 font-label-caps text-[11px] text-on-primary-fixed bg-primary-fixed px-2.5 py-1 rounded-full font-bold">{basketItems.length} items queued</span>
                </div>
                <p className="text-xs text-on-surface-variant leading-relaxed">Select outgoing balances to record as paid after settling them outside Tabsy.</p>
                <div className="flex flex-col gap-2">
                  {pay.map((item) => {
                    const checked = basket.includes(item.id);
                    return (
                      <label key={item.id} className="flex items-center justify-between gap-2 p-3 rounded-2xl transition-all cursor-pointer bg-surface-container-low hover:bg-surface-container">
                        <span className="flex items-center gap-3 min-w-0">
                          <input type="checkbox" className="w-5 h-5 accent-primary rounded-md shrink-0" checked={checked} disabled={isSaving} onChange={() => toggleBasket(item.id)} />
                          <span className="text-xs text-on-surface font-semibold break-words">{item.name} · {item.groupName}</span>
                        </span>
                        <span className="text-xs font-bold text-on-surface shrink-0 font-mono">{formatBalanceMoney(item.amount, item.currency)}</span>
                      </label>
                    );
                  })}
                  {pay.length === 0 && <p className="text-xs text-on-surface-variant p-3">No outgoing balances to queue.</p>}
                </div>
                <div className="pt-2 flex flex-col gap-3">
                  <div className="flex justify-between items-baseline px-1 gap-2"><span className="text-xs text-on-surface-variant">Selected by currency</span><span className="text-sm font-extrabold text-on-surface font-mono text-right">{formatBalanceTotals(basketTotals)}</span></div>
                  <button type="button" onClick={batchSettle} disabled={isSaving || basketItems.length === 0} className="w-full py-3.5 bg-primary text-on-primary hover:bg-primary-container disabled:opacity-50 font-title-md text-sm font-bold rounded-2xl shadow-md transition-all flex items-center justify-center gap-2">
                    <span className="material-symbols-outlined text-[20px]">receipt_long</span><span>{isSaving ? "Saving…" : "Record selected as paid"}</span>
                  </button>
                </div>
              </div>

              <div className="bg-surface-container-lowest rounded-3xl p-6 border border-surface-container shadow-sm flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2"><div className="flex items-center gap-2 min-w-0"><span className="material-symbols-outlined text-secondary-container text-[20px] shrink-0">chat_bubble_outline</span><h3 className="font-headline-sm text-lg text-on-surface font-bold break-words">Payment Request Notes</h3></div><span className="shrink-0 font-label-caps text-[10px] text-on-surface-variant uppercase">Ledger only</span></div>
                <p className="text-xs text-on-surface-variant">Record a request for the person who owes you. Tabsy does not send push notifications.</p>
                <div className="flex flex-col gap-2 pt-1">
                  {NUDGES.map((note) => (
                    <button key={note} type="button" disabled={isSaving || receive.length === 0} onClick={() => requestPayment(receive[0], note)} className="text-left p-3 rounded-2xl bg-surface-container-low hover:bg-surface-container-high disabled:opacity-50 transition-all flex items-center justify-between gap-2 group">
                      <span className="text-xs text-on-surface group-hover:text-primary break-words">{note}</span><span className="material-symbols-outlined text-outline group-hover:text-primary text-[18px] shrink-0">send</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-surface-container-low border border-surface-container flex items-center justify-between gap-3 text-on-surface-variant">
                <div className="flex items-center gap-2.5 min-w-0"><span className="material-symbols-outlined text-primary text-[20px] shrink-0">receipt_long</span><div className="min-w-0"><div className="flex items-center gap-1.5 flex-wrap"><span className="font-label-caps text-[11px] font-bold text-on-surface uppercase">Ledger status</span><span className="font-mono text-[10px] text-on-surface-variant">{paidCount} paid · {settlements.length - paidCount} open</span></div><span className="text-[11px] text-on-surface-variant block break-words">Balances refresh from group expenses and settlements.</span></div></div>
                <Link to="/settlement-history" className="material-symbols-outlined text-outline text-[16px] shrink-0" aria-label="Settlement history">history</Link>
              </div>
            </aside>
          </div>
        </div>
      </main>
      {toast && <div className="fixed bottom-6 right-6 z-50 max-w-[calc(100vw-3rem)] flex items-center gap-2 bg-inverse-surface text-inverse-on-surface px-4 py-2.5 rounded-full shadow-2xl"><span className="material-symbols-outlined text-[18px] text-primary-fixed shrink-0">check_circle</span><span className="text-xs font-semibold break-words">{toast}</span></div>}
    </AppLayout>
  );
}

function KpiCard({ label, value, detail, icon }) {
  return (
    <div className="bg-surface-container-lowest rounded-3xl p-5 border border-surface-container shadow-sm flex flex-col justify-between gap-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant font-mono break-words">{label}</span>
        <span className="w-8 h-8 rounded-full bg-surface-container-high flex items-center justify-center text-primary shrink-0"><span className="material-symbols-outlined text-[18px]">{icon}</span></span>
      </div>
      <div><div className="text-xl font-extrabold tracking-tight font-mono text-on-surface break-words">{value}</div><p className="text-xs text-on-surface-variant mt-1">{detail}</p></div>
    </div>
  );
}
