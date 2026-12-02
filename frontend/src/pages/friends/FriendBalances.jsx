import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import AppLayout from "../../components/layout/AppLayout";
import FriendPageHeader from "../../components/friends/FriendPageHeader";
import { useAuth } from "../../context/AuthContext";
import { friendService, groupService } from "../../services";
import Icon from "../../components/ui/Icon";

const formatMoney = (minorUnits, currency = "INR") =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: /^[A-Z]{3}$/.test(currency || "") ? currency : "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format((Number(minorUnits) || 0) / 100);

const formatDate = (date) => {
  if (!date) return "—";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(parsed);
};

const getErrorMessage = (error) =>
  error?.response?.data?.error?.message ||
  error?.response?.data?.message ||
  error?.message ||
  "Something went wrong. Please try again.";

const SETTLEMENT_METHODS = [
  { id: "manual", label: "Manual", detail: "Record only", icon: "edit" },
  { id: "bank", label: "Bank", detail: "Bank transfer", icon: "account_balance" },
  { id: "cash", label: "Cash", detail: "Cash handoff", icon: "account_balance_wallet" },
];

export default function FriendBalances() {
  const { id } = useParams();
  const { user } = useAuth();
  const [balance, setBalance] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadedId, setLoadedId] = useState(null);
  const [error, setError] = useState("");
  const [selectedLedgerKey, setSelectedLedgerKey] = useState("");
  const [amountInput, setAmountInput] = useState("");
  const [method, setMethod] = useState("manual");
  const [submitting, setSubmitting] = useState(false);
  const [historyFilter, setHistoryFilter] = useState("all");
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);
  const formRef = useRef(null);

  useEffect(() => {
    let mounted = true;

    friendService
      .getFriendBalance(id)
      .then((data) => {
        if (!mounted) return;
        setBalance(data);
        setError("");
        setLoadedId(id);
        const firstLedger =
          data.groupBreakdown?.find(
            (ledger) =>
              ledger.canCreateSettlement && (ledger.youOweFriend > 0 || ledger.friendOwesYou > 0),
          ) ||
          data.groupBreakdown?.[0];
        setSelectedLedgerKey(firstLedger?.key || "");
        const due = firstLedger
          ? Math.max(firstLedger.youOweFriend || 0, firstLedger.friendOwesYou || 0)
          : 0;
        setAmountInput(due > 0 ? (due / 100).toFixed(2) : "");
      })
      .catch((loadError) => {
        if (mounted) {
          setError(getErrorMessage(loadError));
          setLoadedId(id);
        }
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [id]);

  useEffect(
    () => () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    },
    [],
  );

  const ledgers = balance?.groupBreakdown || [];
  const hasOutstandingBalance = ledgers.some(
    (ledger) => ledger.youOweFriend > 0 || ledger.friendOwesYou > 0,
  );
  const dueLedgers = ledgers.filter(
    (ledger) =>
      ledger.canCreateSettlement && (ledger.youOweFriend > 0 || ledger.friendOwesYou > 0),
  );
  const selectedLedger =
    dueLedgers.find((ledger) => ledger.key === selectedLedgerKey) || dueLedgers[0] || null;
  const settlementLimit = selectedLedger
    ? Math.max(selectedLedger.youOweFriend || 0, selectedLedger.friendOwesYou || 0)
    : 0;
  const requestedMinor = Math.round((Number(amountInput) || 0) * 100);
  const currentUserId = user?._id || user?.id;
  const isLoading = loading || loadedId !== id;

  const history = useMemo(() => {
    const records = balance?.history || [];
    if (historyFilter === "pending") return records.filter((record) => record.status !== "paid");
    if (historyFilter === "paid") return records.filter((record) => record.status === "paid");
    return records;
  }, [balance, historyFilter]);

  function showToast(message, icon = "check_circle") {
    setToast({ message, icon });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3000);
  }

  function selectLedger(key) {
    setSelectedLedgerKey(key);
    const ledger = ledgers.find((item) => item.key === key);
    const due = ledger ? Math.max(ledger.youOweFriend || 0, ledger.friendOwesYou || 0) : 0;
    setAmountInput(due > 0 ? (due / 100).toFixed(2) : "");
  }

  function selectAmount(fraction) {
    if (!settlementLimit) return;
    const minor = Math.min(settlementLimit, Math.round(settlementLimit * fraction));
    setAmountInput((minor / 100).toFixed(2));
  }

  async function submitSettlement(event) {
    event.preventDefault();
    if (submitting) return;
    if (!selectedLedger || !selectedLedger.id || !currentUserId) {
      showToast("Choose a shared group before creating a settlement record.", "error");
      return;
    }
    if (requestedMinor <= 0 || requestedMinor > settlementLimit) {
      showToast(`Enter an amount between ${formatMoney(1, selectedLedger.currency)} and ${formatMoney(settlementLimit, selectedLedger.currency)}.`, "error");
      return;
    }

    const friendOwes = selectedLedger.friendOwesYou > 0;
    const friendId = balance.friend.id;
    const payload = {
      fromUser: friendOwes ? friendId : currentUserId,
      toUser: friendOwes ? currentUserId : friendId,
      amount: requestedMinor,
      currency: selectedLedger.currency,
      method,
      status: friendOwes ? "requested" : "pending",
      note: friendOwes ? "Settlement requested" : "Planned settlement",
    };

    setSubmitting(true);
    try {
      await groupService.createSettlement(selectedLedger.id, payload);
      try {
        const updatedBalance = await friendService.getFriendBalance(id);
        setBalance(updatedBalance);
        const updatedLedger = updatedBalance.groupBreakdown.find((ledger) => ledger.key === selectedLedger.key);
        const updatedLimit = updatedLedger
          ? Math.max(updatedLedger.youOweFriend || 0, updatedLedger.friendOwesYou || 0)
          : 0;
        setAmountInput(updatedLimit > 0 ? (updatedLimit / 100).toFixed(2) : "");
        showToast(
          friendOwes ? "Settlement request saved." : "Planned payment saved as pending.",
          "check_circle",
        );
      } catch (refreshError) {
        showToast(
          `Settlement saved, but balances could not refresh: ${getErrorMessage(refreshError)}`,
          "error",
        );
      }
    } catch (submitError) {
      showToast(getErrorMessage(submitError), "error");
    } finally {
      setSubmitting(false);
    }
  }

  const friend = balance?.friend;

  if (isLoading) {
    return (
      <AppLayout>
        <div className="min-h-[60vh] flex items-center justify-center">
          <div className="flex flex-col items-center gap-3 text-on-surface-variant">
            <Icon name="hourglass_empty" className="animate-pulse text-[40px] text-outline-variant" />
            <span className="text-sm">Loading balances…</span>
          </div>
        </div>
      </AppLayout>
    );
  }

  if (error || !balance || !friend) {
    return (
      <AppLayout>
        <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 px-4 text-center">
          <Icon name="error" className="text-[40px] text-outline-variant" />
          <h1 className="font-headline-sm text-headline-sm text-on-surface">Unable to load balances</h1>
          <p className="max-w-md text-sm text-on-surface-variant">
            {error || "This friend or their balance could not be found."}
          </p>
          <Link to="/friends" className="mt-2 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-on-primary">
            <Icon name="arrow_back" className="text-[18px]" />
            Back to friends
          </Link>
        </div>
      </AppLayout>
    );
  }

  const balancesByCurrency = balance.balancesByCurrency || [];
  const displaySummaries = balancesByCurrency.length
    ? balancesByCurrency
    : [{
        currency: "INR",
        grossYouOwe: 0,
        grossFriendOwes: 0,
        paidYouOweFriend: 0,
        paidFriendOwesYou: 0,
        net: 0,
        youOweFriend: 0,
        friendOwesYou: 0,
        groupCount: 0,
        expenseCount: 0,
        settlementCount: 0,
        isPlaceholder: true,
      }];
  const latestActivity = ledgers
    .filter((ledger) => ledger.lastActivity)
    .map((ledger) => ({ ...ledger.lastActivity, groupName: ledger.name, currency: ledger.currency, key: ledger.key }))
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  return (
    <AppLayout>
      <div className="min-h-screen bg-[#f7f6fd] font-body-md text-body-md text-on-surface antialiased">
        <main>
          <FriendPageHeader
            friendshipId={id}
            friend={friend}
            balance={balance}
            activeTab="balances"
            onSettleUp={() => formRef.current?.scrollIntoView({ behavior: "smooth", block: "center" })}
          />

          <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
              <div className="flex min-w-0 flex-col gap-6 lg:col-span-7">
                <section aria-label="Bilateral standing ledger" className="flex flex-col gap-4">
                  {displaySummaries.map((summary) => {
                    const friendOwes = summary.net > 0;
                    const youOwe = summary.net < 0;
                    const stateText = summary.isPlaceholder
                      ? "Waiting for shared activity"
                      : friendOwes
                        ? `${friend.name} owes you`
                        : youOwe
                          ? `You owe ${friend.name}`
                          : "All settled";

                    return (
                      <article key={summary.currency} className="relative overflow-hidden rounded-3xl border border-surface-container bg-surface-container-lowest p-5 shadow-sm sm:p-7">
                        <div aria-hidden="true" className="absolute -right-12 -top-16 h-48 w-48 rounded-full bg-primary-fixed/40 blur-3xl" />
                        <div className="relative">
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <span className="inline-flex items-center gap-2 rounded-full bg-surface-container-low px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">
                              <Icon name="balance" className="text-[15px]" />
                              Standing ledger · {summary.currency}
                            </span>
                            <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                              friendOwes
                                ? "bg-primary-fixed/60 text-primary"
                                : youOwe
                                  ? "bg-tertiary-fixed/60 text-tertiary"
                                  : "bg-surface-container-low text-on-surface-variant"
                            }`}>
                              {stateText}
                            </span>
                          </div>

                          <div className="mt-6 grid gap-5 sm:grid-cols-[1fr_auto] sm:items-end">
                            <div>
                              <p className="text-sm font-medium text-on-surface-variant">
                                {summary.isPlaceholder ? "Current balance" : friendOwes ? "You are owed" : youOwe ? "You owe" : "Net balance"}
                              </p>
                              <p className={`mt-1 break-words font-numeric-balance-md text-4xl font-extrabold tracking-tight sm:text-5xl ${
                                friendOwes ? "text-primary" : youOwe ? "text-tertiary" : "text-on-surface"
                              }`}>
                                {summary.net > 0 ? "+" : summary.net < 0 ? "−" : ""}
                                {formatMoney(Math.abs(summary.net), summary.currency)}
                              </p>
                              <p className="mt-2 max-w-xl text-sm leading-relaxed text-on-surface-variant">
                                {summary.isPlaceholder
                                  ? `A live balance will be calculated when you and ${friend.name} share an expense.`
                                  : `${summary.expenseCount} shared ${summary.expenseCount === 1 ? "expense" : "expenses"} · ${summary.settlementCount} recorded ${summary.settlementCount === 1 ? "settlement" : "settlements"} in ${summary.groupCount} ${summary.groupCount === 1 ? "group" : "groups"}.`}
                              </p>
                            </div>
                            {selectedLedger && (
                              <button
                                type="button"
                                onClick={() => {
                                  selectLedger(selectedLedger.key);
                                  formRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
                                }}
                                disabled={dueLedgers.length === 0}
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-bold text-on-primary shadow-sm transition-colors hover:bg-primary-container disabled:cursor-not-allowed disabled:bg-surface-container disabled:text-outline"
                              >
                                <Icon name="sync_alt" className="text-[18px]" />
                                Settle this balance
                              </button>
                            )}
                          </div>

                          <div className="mt-6 grid grid-cols-2 gap-3 border-t border-surface-container pt-4 sm:grid-cols-4">
                            {[
                              { label: "Your share", value: summary.grossYouOwe },
                              { label: "Their share", value: summary.grossFriendOwes },
                              { label: "Paid by you", value: summary.paidYouOweFriend },
                              { label: "Paid by them", value: summary.paidFriendOwesYou },
                            ].map((item) => (
                              <div key={item.label}>
                                <p className="text-[11px] font-medium text-outline">{item.label}</p>
                                <p className="mt-1 text-sm font-bold text-on-surface">{formatMoney(item.value, summary.currency)}</p>
                              </div>
                            ))}
                          </div>
                          <p className="mt-4 rounded-xl bg-surface-container-low px-3 py-2.5 text-[11px] leading-relaxed text-on-surface-variant">
                            Net balance = their unpaid share − your unpaid share. Currencies are calculated separately.
                          </p>
                        </div>
                      </article>
                    );
                  })}
                </section>

                <section className="rounded-3xl border border-surface-container bg-surface-container-lowest p-5 shadow-sm sm:p-6">
                  <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-primary">By shared group</p>
                      <h2 className="mt-1 font-headline-sm text-headline-sm font-semibold text-on-surface">Group-by-group breakdown</h2>
                      <p className="mt-1 text-sm text-on-surface-variant">Calculated from shared expenses and recorded settlements.</p>
                    </div>
                    <span className="rounded-full bg-surface-container-low px-3 py-1.5 text-xs font-semibold text-on-surface-variant">
                      {balance.groupCount} {balance.groupCount === 1 ? "group" : "groups"}
                    </span>
                  </div>

                  {ledgers.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-outline-variant bg-surface-container-low/60 px-5 py-8 text-center">
                      <Icon name="group_off" className="mb-2 text-[30px] text-outline-variant" />
                      <p className="text-sm font-semibold text-on-surface">No shared group records yet</p>
                      <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-on-surface-variant">
                        When you and {friend.name} share a group, its balance and activity will be listed here.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
                      {ledgers.map((ledger) => {
                        const friendOwes = ledger.net > 0;
                        const youOwe = ledger.net < 0;
                        const statusClass = friendOwes
                          ? "bg-primary-fixed/50 text-primary"
                          : youOwe
                            ? "bg-tertiary-fixed/60 text-tertiary"
                            : "bg-surface-container-low text-on-surface-variant";

                        return (
                          <article key={ledger.key} className="flex min-w-0 flex-col rounded-2xl border border-surface-container bg-surface-container-lowest p-4">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex min-w-0 items-center gap-2.5">
                                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-fixed/40 text-lg" aria-hidden="true">{ledger.icon}</span>
                                <div className="min-w-0">
                                  <h3 className="truncate text-sm font-bold text-on-surface">{ledger.name}</h3>
                                  <p className="mt-0.5 truncate text-[11px] text-on-surface-variant">{ledger.currency} · {ledger.expenseCount} {ledger.expenseCount === 1 ? "expense" : "expenses"}</p>
                                </div>
                              </div>
                              <span className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-semibold ${statusClass}`}>
                                {friendOwes ? "Owes you" : youOwe ? "You owe" : "Settled"}
                              </span>
                            </div>

                            <div className="mt-4 rounded-xl bg-surface-container-low px-3 py-3">
                              <p className="text-[11px] text-on-surface-variant">{friendOwes ? `${friend.name} owes you` : youOwe ? `You owe ${friend.name}` : "Net balance"}</p>
                              <p className={`mt-1 text-xl font-extrabold ${friendOwes ? "text-primary" : youOwe ? "text-tertiary" : "text-on-surface"}`}>
                                {formatMoney(Math.abs(ledger.net), ledger.currency)}
                              </p>
                            </div>

                            <div className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
                              <div>
                                <p className="text-outline">Your share</p>
                                <p className="mt-0.5 font-semibold text-on-surface">{formatMoney(ledger.grossYouOwe, ledger.currency)}</p>
                              </div>
                              <div>
                                <p className="text-outline">Their share</p>
                                <p className="mt-0.5 font-semibold text-on-surface">{formatMoney(ledger.grossFriendOwes, ledger.currency)}</p>
                              </div>
                            </div>

                            <div className="mt-3 border-t border-surface-container pt-3 text-[11px] text-on-surface-variant">
                              <p>{ledger.paidCount} paid · {ledger.pendingCount} pending</p>
                              <p className="mt-1 truncate">
                                {ledger.lastActivity
                                  ? `Latest: ${ledger.lastActivity.title} · ${formatDate(ledger.lastActivity.date)}`
                                  : "No expense or settlement activity yet"}
                              </p>
                            </div>

                            {ledger.canCreateSettlement && (ledger.friendOwesYou > 0 || ledger.youOweFriend > 0) && (
                              <button
                                type="button"
                                onClick={() => {
                                  selectLedger(ledger.key);
                                  formRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
                                }}
                                className="mt-3 inline-flex items-center justify-center gap-1.5 rounded-lg border border-outline-variant/70 px-3 py-2 text-xs font-semibold text-on-surface-variant transition-colors hover:bg-surface-container-low hover:text-on-surface"
                              >
                                <Icon name="sync_alt" className="text-[15px]" />
                                Open settlement options
                              </button>
                            )}
                          </article>
                        );
                      })}
                    </div>
                  )}
                </section>

                <section className="rounded-3xl border border-surface-container bg-surface-container-lowest p-5 shadow-sm sm:p-6">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-primary">Audit trail</p>
                      <h2 className="mt-1 font-headline-sm text-headline-sm font-semibold text-on-surface">Settlement history</h2>
                      <p className="mt-1 text-sm text-on-surface-variant">Requests and payment records saved in your shared groups.</p>
                    </div>
                    <div className="flex gap-1 rounded-xl bg-surface-container-low p-1">
                      {[
                        { id: "all", label: "All" },
                        { id: "pending", label: "Pending" },
                        { id: "paid", label: "Paid" },
                      ].map((filter) => (
                        <button
                          key={filter.id}
                          type="button"
                          onClick={() => setHistoryFilter(filter.id)}
                          aria-pressed={historyFilter === filter.id}
                          className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${historyFilter === filter.id ? "bg-surface-container-lowest text-on-surface shadow-sm" : "text-on-surface-variant hover:text-on-surface"}`}
                        >
                          {filter.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {history.length === 0 ? (
                    <div className="mt-5 rounded-2xl border border-dashed border-outline-variant bg-surface-container-low/60 px-5 py-8 text-center">
                      <Icon name="history" className="mb-2 text-[30px] text-outline-variant" />
                      <p className="text-sm font-semibold text-on-surface">
                        No {historyFilter === "all" ? "" : `${historyFilter} `}settlement records
                      </p>
                      <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-on-surface-variant">
                        This history will fill with real requests and settlement records as they are created.
                      </p>
                    </div>
                  ) : (
                    <div className="mt-5 overflow-x-auto">
                      <table className="w-full min-w-[600px] text-left text-sm">
                        <thead>
                          <tr className="border-b border-surface-container text-[10px] font-bold uppercase tracking-wider text-outline">
                            <th className="px-2 py-2.5">Date / memo</th>
                            <th className="px-2 py-2.5">Group</th>
                            <th className="px-2 py-2.5">Method</th>
                            <th className="px-2 py-2.5">Status</th>
                            <th className="px-2 py-2.5 text-right">Amount</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-surface-container">
                          {history.map((record) => (
                            <tr key={record.id} className="align-top hover:bg-surface-container-low/60">
                              <td className="px-2 py-3">
                                <p className="max-w-[220px] truncate font-semibold text-on-surface">{record.note || `${record.fromName} → ${record.toName}`}</p>
                                <p className="mt-0.5 text-[11px] text-outline">{formatDate(record.date)}</p>
                              </td>
                              <td className="px-2 py-3 text-xs text-on-surface-variant">{record.groupName}</td>
                              <td className="px-2 py-3 text-xs capitalize text-on-surface-variant">{record.method.replaceAll("_", " ")}</td>
                              <td className="px-2 py-3">
                                <span className={`rounded-full px-2 py-1 text-[10px] font-semibold capitalize ${record.status === "paid" ? "bg-primary-fixed/50 text-primary" : "bg-tertiary-fixed/60 text-tertiary"}`}>
                                  {record.status}
                                </span>
                              </td>
                              <td className={`whitespace-nowrap px-2 py-3 text-right font-bold ${record.direction === "outgoing" ? "text-tertiary" : "text-primary"}`}>
                                {record.direction === "outgoing" ? "−" : "+"}
                                {formatMoney(record.amount, record.currency)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              </div>

              <aside className="flex min-w-0 flex-col gap-5 lg:sticky lg:top-6 lg:col-span-5">
                <section ref={formRef} className="scroll-mt-6 rounded-3xl border border-surface-container bg-surface-container-lowest p-5 shadow-sm sm:p-6">
                  <div className="mb-5">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-primary">Settlement center</p>
                    <h2 className="mt-1 font-headline-sm text-headline-sm font-semibold text-on-surface">Request or record a payment</h2>
                    <p className="mt-2 text-xs leading-relaxed text-on-surface-variant">
                      Save a settlement record against an outstanding group balance. This does not transfer money or mark it paid.
                    </p>
                  </div>

                  <form className="flex flex-col gap-4" onSubmit={submitSettlement}>
                    <div>
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <label className="text-xs font-semibold text-on-surface">Record method</label>
                        <span className="text-[10px] text-outline">No payment gateway connected</span>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        {SETTLEMENT_METHODS.map((option) => (
                          <button
                            key={option.id}
                            type="button"
                            onClick={() => setMethod(option.id)}
                            aria-pressed={method === option.id}
                            className={`flex min-w-0 flex-col items-center gap-1 rounded-xl border px-2 py-3 text-center transition-colors ${
                              method === option.id
                                ? "border-primary/40 bg-primary-fixed/30 text-primary"
                                : "border-surface-container bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container-low"
                            }`}
                          >
                            <Icon name={option.icon} className="text-[19px]" />
                            <span className="text-xs font-semibold">{option.label}</span>
                            <span className="text-[9px] leading-tight">{option.detail}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {dueLedgers.length === 0 && (
                      <div className="rounded-2xl bg-primary-fixed/30 px-4 py-4">
                        <p className="text-sm font-semibold text-on-surface">
                          {hasOutstandingBalance ? "Settlement unavailable for this group" : "Nothing to settle yet"}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-on-surface-variant">
                          {hasOutstandingBalance
                            ? "An outstanding balance exists, but there is no shared group where both of you can currently record a settlement."
                            : "A settlement option will appear here once shared expenses create an outstanding balance."}
                        </p>
                      </div>
                    )}

                    <label className="flex flex-col gap-1.5 text-xs font-semibold text-on-surface">
                      Shared group
                      <select
                        value={selectedLedger?.key || ""}
                        onChange={(event) => selectLedger(event.target.value)}
                        disabled={dueLedgers.length === 0}
                        className="w-full rounded-xl border border-outline-variant/70 bg-surface-container-lowest px-3 py-2.5 text-sm font-medium text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15 disabled:bg-surface-container-low disabled:text-outline"
                      >
                        {dueLedgers.length === 0 ? (
                          <option value="">No outstanding group balance</option>
                        ) : (
                          dueLedgers.map((ledger) => (
                            <option key={ledger.key} value={ledger.key}>
                              {ledger.name} · {ledger.currency} · {formatMoney(Math.max(ledger.youOweFriend, ledger.friendOwesYou), ledger.currency)}
                            </option>
                          ))
                        )}
                      </select>
                    </label>

                    {selectedLedger && (
                      <div className="rounded-xl bg-surface-container-low px-3 py-2.5 text-xs text-on-surface-variant">
                        {selectedLedger.friendOwesYou > 0
                          ? `${friend.name} owes you ${formatMoney(selectedLedger.friendOwesYou, selectedLedger.currency)} in this group.`
                          : `You owe ${friend.name} ${formatMoney(selectedLedger.youOweFriend, selectedLedger.currency)} in this group.`}
                      </div>
                    )}

                    <div>
                      <div className="mb-1.5 flex items-center justify-between gap-2">
                        <label htmlFor="settlement-amount" className="text-xs font-semibold text-on-surface">Amount</label>
                        <span className="text-[11px] text-outline">Max {formatMoney(settlementLimit, selectedLedger?.currency)}</span>
                      </div>
                      <div className="relative">
                        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-outline">
                          {selectedLedger?.currency || "INR"}
                        </span>
                        <input
                          id="settlement-amount"
                          type="number"
                          min="0.01"
                          max={(settlementLimit / 100).toFixed(2)}
                          step="0.01"
                          value={amountInput}
                          onChange={(event) => setAmountInput(event.target.value)}
                          disabled={!selectedLedger}
                          className="w-full rounded-xl border border-outline-variant/70 bg-surface-container-lowest py-3 pl-14 pr-3 text-right font-numeric-balance-md text-base font-bold text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15 disabled:opacity-60"
                        />
                      </div>
                      {settlementLimit > 0 && (
                        <div className="mt-2 flex gap-2">
                          {[0.5, 1].map((fraction) => (
                            <button
                              key={fraction}
                              type="button"
                              onClick={() => selectAmount(fraction)}
                              className="flex-1 rounded-lg bg-surface-container-low px-3 py-2 text-xs font-semibold text-on-surface-variant transition-colors hover:bg-surface-container"
                            >
                              {fraction === 1 ? "Full balance" : "Half"} · {formatMoney(Math.round(settlementLimit * fraction), selectedLedger.currency)}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={submitting || !selectedLedger || requestedMinor <= 0 || requestedMinor > settlementLimit}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-bold text-on-primary shadow-sm transition-colors hover:bg-primary-container disabled:cursor-not-allowed disabled:bg-surface-container disabled:text-outline"
                    >
                      <Icon name={submitting ? "sync" : "send"} className={`text-[18px] ${submitting ? "animate-spin" : ""}`} />
                      {submitting
                        ? "Saving…"
                        : selectedLedger?.friendOwesYou > 0
                          ? "Request payment"
                          : selectedLedger
                            ? "Record planned payment"
                            : "Nothing to settle"}
                    </button>
                  </form>
                </section>

                <section className="rounded-3xl border border-surface-container bg-surface-container-lowest p-5 shadow-sm">
                  <div className="flex items-start gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-secondary-fixed/60 text-secondary">
                      <Icon name="receipt_long" className="text-[19px]" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <h2 className="text-sm font-semibold text-on-surface">Balance calculation</h2>
                      <p className="mt-1 text-xs leading-relaxed text-on-surface-variant">
                        Your share is added when {friend.name} paid a shared expense; their share is added when you paid. Only completed settlements reduce the outstanding balance.
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-3 border-t border-surface-container pt-4">
                    <div className="rounded-xl bg-surface-container-low p-3">
                      <p className="text-[10px] text-outline">Paid records</p>
                      <p className="mt-1 text-lg font-extrabold text-on-surface">{balance.paidCount}</p>
                    </div>
                    <div className="rounded-xl bg-surface-container-low p-3">
                      <p className="text-[10px] text-outline">Pending records</p>
                      <p className="mt-1 text-lg font-extrabold text-on-surface">{balance.pendingCount}</p>
                    </div>
                  </div>
                </section>

                <section className="rounded-3xl border border-surface-container bg-surface-container-lowest p-5 shadow-sm">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-primary">Live records</p>
                      <h2 className="mt-1 text-sm font-semibold text-on-surface">Recent shared activity</h2>
                    </div>
                    <Icon name="timeline" className="text-[20px] text-outline" />
                  </div>

                  {latestActivity.length === 0 ? (
                    <div className="mt-4 rounded-2xl bg-surface-container-low px-4 py-5 text-center">
                      <p className="text-xs font-semibold text-on-surface">No activity to show yet</p>
                      <p className="mt-1 text-[11px] leading-relaxed text-on-surface-variant">
                        New shared expenses and settlement records will appear here.
                      </p>
                    </div>
                  ) : (
                    <ul className="mt-4 divide-y divide-surface-container">
                      {latestActivity.map((activity) => (
                        <li key={`${activity.key}-${activity.type}-${activity.date}`} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
                          <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${activity.type === "settlement" ? "bg-primary-fixed/40 text-primary" : "bg-secondary-fixed/60 text-secondary"}`}>
                            <Icon name={activity.type === "settlement" ? "sync_alt" : "receipt_long"} className="text-[17px]" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-semibold text-on-surface">{activity.title}</p>
                            <p className="mt-0.5 truncate text-[10px] text-on-surface-variant">{activity.groupName} · {formatDate(activity.date)}</p>
                          </div>
                          <span className="shrink-0 text-[10px] font-semibold text-outline">{activity.currency}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              </aside>
            </div>
          </div>
        </main>

        {toast && (
          <div role="status" className="fixed bottom-5 right-5 z-50 flex max-w-[calc(100vw-2.5rem)] items-center gap-3 rounded-2xl bg-inverse-surface px-4 py-3 text-inverse-on-surface shadow-xl">
            <Icon name={toast.icon} className="shrink-0 text-[19px] text-primary-fixed" />
            <span className="text-sm font-medium">{toast.message}</span>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
