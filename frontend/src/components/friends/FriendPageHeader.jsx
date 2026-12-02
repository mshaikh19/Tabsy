import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Breadcrumbs from "../layout/Breadcrumbs";
import Icon from "../ui/Icon";
import { friendService } from "../../services";

const CURRENT_YEAR = new Date().getFullYear();

const formatMoney = (minorUnits, currency = "INR") =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: /^[A-Z]{3}$/.test(currency || "") ? currency : "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format((Number(minorUnits) || 0) / 100);

const getInitials = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() || "?";

const formatDate = (date) => {
  if (!date) return "No activity recorded";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "No activity recorded";
  return new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" }).format(parsed);
};

const SummaryMetric = ({ icon, label, value, detail, className = "" }) => (
  <div className={`min-w-0 flex-1 rounded-2xl border border-surface-container bg-surface-container-low px-3 py-2.5 ${className}`}>
    <div className="flex items-center gap-1.5">
      <Icon name={icon} className="text-[15px] text-primary" />
      <span className="truncate text-[9px] font-bold uppercase tracking-wider text-on-surface-variant">
        {label}
      </span>
    </div>
    <p className="mt-1 truncate text-sm font-extrabold text-on-surface">{value}</p>
    {detail && <p className="mt-0.5 truncate text-[10px] text-on-surface-variant">{detail}</p>}
  </div>
);

export default function FriendPageHeader({
  friendshipId,
  friend,
  balance,
  activeTab,
  onMessage,
  onSettleUp,
  onGroupInvite,
}) {
  const [loadedBalance, setLoadedBalance] = useState(null);
  const [balanceError, setBalanceError] = useState("");

  useEffect(() => {
    if (friend && balance) return undefined;

    let mounted = true;
    friendService
      .getFriendBalance(friendshipId)
      .then((data) => {
        if (!mounted) return;
        setLoadedBalance(data);
        setBalanceError("");
      })
      .catch((error) => {
        if (mounted) {
          setBalanceError(
            error?.response?.data?.error?.message ||
              error?.response?.data?.message ||
              error?.message ||
              "Balance summary could not be loaded.",
          );
        }
      });

    return () => {
      mounted = false;
    };
  }, [friend, balance, friendshipId]);

  const resolvedBalance = balance || loadedBalance;
  const resolvedFriend = friend || resolvedBalance?.friend;
  const isBalanceLoading = !resolvedBalance && !balanceError;
  const friendName = resolvedFriend?.name || (isBalanceLoading ? "Loading friend…" : "Friend");
  const summaries = resolvedBalance?.balancesByCurrency || [];
  const transactions = resolvedBalance?.transactions || [];
  const hasOutstanding = summaries.some((summary) => summary.net !== 0);
  const tabs = [
    { id: "profile", label: "Profile", icon: "person", to: `/friend-profile/${friendshipId}` },
    { id: "balances", label: "Balances", icon: "account_balance_wallet", to: `/friend-balances/${friendshipId}` },
    {
      id: "transactions",
      label: `Transactions (${transactions.length})`,
      icon: "receipt_long",
      to: `/friend-transactions/${friendshipId}`,
    },
    { id: "activity", label: "Activity", icon: "history", to: `/friend-activity/${friendshipId}` },
    { id: "manage", label: "Bilateral Rules", icon: "policy", to: `/friend-manage/${friendshipId}` },
  ];
  const avatar = resolvedFriend?.avatarUrl || resolvedFriend?.avatarEmoji;
  const openBalances = summaries.filter((summary) => summary.net !== 0);
  const amountsOwed = openBalances.filter((summary) => summary.net < 0);
  const amountsOwedToYou = openBalances.filter((summary) => summary.net > 0);
  const settledThisYear = transactions.filter((record) => {
    if (record.type !== "settlement" || record.status !== "paid") return false;
    const settledAt = record.settledAt || record.date;
    const date = settledAt ? new Date(settledAt) : null;
    return date && !Number.isNaN(date.getTime()) && date.getFullYear() === CURRENT_YEAR;
  });
  const settledYtdByCurrency = settledThisYear.reduce((totals, record) => {
    const currency = record.currency || "INR";
    totals.set(currency, (totals.get(currency) || 0) + (Number(record.amount) || 0));
    return totals;
  }, new Map());
  const latestRecord = transactions[0];
  const transactionBalanceLabel = amountsOwed.length
    ? amountsOwedToYou.length
      ? "Balances by currency"
      : `You owe ${friendName}`
    : amountsOwedToYou.length
      ? `${friendName} owes you`
      : "Current balance";
  const transactionSettleLabel = amountsOwed.length === 1
    ? `Settle ${formatMoney(Math.abs(amountsOwed[0].net), amountsOwed[0].currency)}`
    : amountsOwed.length > 1
      ? "Settle balances"
      : "";
  const pageActions = {
    profile: [
      { id: "message", label: "Message", icon: "chat", iconClass: "text-secondary", onClick: onMessage },
      { id: "settle", label: "Settle Up", icon: "account_balance_wallet", iconClass: "text-on-primary", primary: true, to: `/friend-balances/${friendshipId}` },
      { id: "group", label: "Add to a Group", icon: "group_add", iconClass: "text-secondary", onClick: onGroupInvite },
      { id: "manage", label: "Manage Connection", icon: "tune", iconClass: "text-tertiary", to: `/friend-manage/${friendshipId}` },
    ],
    balances: [
      ...(hasOutstanding
        ? [{ id: "settle", label: "Settle Up", icon: "account_balance_wallet", primary: true, onClick: onSettleUp, to: `/friend-balances/${friendshipId}` }]
        : []),
    ],
    transactions: transactionSettleLabel
      ? [{ id: "settle", label: transactionSettleLabel, icon: "account_balance_wallet", primary: true, to: `/friend-balances/${friendshipId}` }]
      : [],
    activity: [
      ...(hasOutstanding
        ? [{ id: "settle", label: "Settle Up", icon: "account_balance_wallet", primary: true, to: `/friend-balances/${friendshipId}` }]
        : []),
    ],
    manage: [
      ...(hasOutstanding
        ? [{ id: "settle", label: "Settle Up", icon: "account_balance_wallet", primary: true, to: `/friend-balances/${friendshipId}` }]
        : []),
    ],
  };
  const actions = pageActions[activeTab] || pageActions.profile;

  return (
    <div className="border-b border-surface-container bg-surface-container-low/70">
      <div className="mx-auto flex w-full max-w-[1536px] flex-col gap-4 px-4 py-5 sm:px-6 lg:px-8">
        <Breadcrumbs
          items={[
            { label: "Home", to: "/dashboard", icon: "home" },
            { label: "Friends", to: "/friends", icon: "diversity_3" },
            { label: friendName, to: `/friend-profile/${friendshipId}` },
            { label: tabs.find((tab) => tab.id === activeTab)?.label || "Friend" },
          ]}
        />

        <section className="rounded-3xl border border-surface-container bg-surface-container-lowest p-5 shadow-sm lg:p-6">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(420px,540px)] lg:items-center">
            <div className="flex min-w-0 items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-secondary-fixed text-xl font-bold text-on-secondary-fixed-variant ring-2 ring-surface-container">
                {avatar && String(avatar).startsWith("http") ? (
                  <img src={avatar} alt={`${friendName} avatar`} className="h-full w-full object-cover" />
                ) : (
                  avatar || getInitials(friendName)
                )}
              </div>
              <div className="flex min-w-0 flex-col">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-headline-md text-headline-md font-bold text-on-surface">{friendName}</h1>
                  {resolvedFriend?.handle && (
                    <span className="rounded-full bg-secondary-fixed px-2.5 py-0.5 text-xs font-semibold text-on-secondary-fixed-variant">
                      {resolvedFriend.handle.startsWith("@") ? resolvedFriend.handle : `@${resolvedFriend.handle}`}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 rounded-full bg-primary-fixed/40 px-2.5 py-0.5 text-xs font-semibold text-on-primary-fixed-variant">
                    <Icon name="groups" className="text-[14px]" />
                    Friend
                  </span>
                </div>
                <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-on-surface-variant">
                  <span>Friends since {resolvedFriend?.memberSince || "—"}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {resolvedBalance
                      ? `${resolvedBalance.groupCount || 0} shared ${resolvedBalance.groupCount === 1 ? "group" : "groups"}`
                      : isBalanceLoading
                        ? "Loading shared groups…"
                        : "Shared groups unavailable"}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {resolvedBalance
                      ? `${transactions.length} ledger ${transactions.length === 1 ? "record" : "records"}`
                      : isBalanceLoading
                        ? "Loading activity…"
                        : "Activity count unavailable"}
                  </span>
                </p>
              </div>
            </div>

            <div className="flex min-w-0 flex-col gap-2 lg:max-w-[540px]">
              {activeTab === "transactions" ? (
                <>
                  <div className="flex w-full min-w-0 flex-wrap gap-2 lg:justify-end">
                    <SummaryMetric
                      icon="trending_down"
                      label={transactionBalanceLabel}
                      value={
                        openBalances.length
                          ? openBalances.map((summary) => `${summary.net < 0 ? "−" : "+"}${formatMoney(Math.abs(summary.net), summary.currency)}`).join(" · ")
                          : summaries.length
                            ? "All settled"
                            : isBalanceLoading
                              ? "Loading…"
                              : balanceError
                                ? "Unavailable"
                                : "No shared balance"
                      }
                      detail={balanceError && !resolvedBalance ? "Balance summary unavailable" : "Open balance"}
                      className="bg-tertiary-fixed/70"
                    />
                    <SummaryMetric
                      icon="sync_alt"
                      label="Settled YTD"
                      value={
                        settledYtdByCurrency.size
                          ? [...settledYtdByCurrency.entries()]
                              .map(([currency, amount]) => formatMoney(amount, currency))
                              .join(" · ")
                          : isBalanceLoading
                            ? "Loading…"
                            : balanceError
                              ? "Unavailable"
                              : formatMoney(0, summaries[0]?.currency || "INR")
                      }
                      detail={
                        balanceError && !resolvedBalance
                          ? "Settlement summary unavailable"
                          : `${settledThisYear.length} ${settledThisYear.length === 1 ? "settlement" : "settlements"} in ${CURRENT_YEAR}`
                      }
                      className="bg-primary-fixed/40"
                    />
                  </div>
                </>
              ) : activeTab === "balances" ? (
                <div className="flex w-full min-w-0 flex-col gap-2 sm:flex-row sm:items-center">
                  <SummaryMetric
                    icon="account_balance_wallet"
                    label="Balance overview"
                    value={
                      summaries.length
                        ? summaries.map((summary) => `${summary.net > 0 ? "+" : summary.net < 0 ? "−" : ""}${formatMoney(Math.abs(summary.net), summary.currency)}`).join(" · ")
                        : isBalanceLoading
                          ? "Loading…"
                          : "No shared balance"
                    }
                    detail={
                      balanceError && !resolvedBalance
                        ? "Balance summary unavailable"
                        : openBalances.length
                          ? `${openBalances.length} open currency balance${openBalances.length === 1 ? "" : "s"}`
                          : "No amount currently due"
                    }
                    className="min-w-0 flex-1"
                  />
                </div>
              ) : activeTab === "activity" ? (
                <>
                  <div className="flex w-full min-w-0 flex-wrap gap-2 lg:justify-end">
                    <SummaryMetric
                      icon="receipt_long"
                      label="Activity records"
                      value={isBalanceLoading ? "Loading…" : transactions.length}
                      detail="Shared expenses and settlements"
                    />
                    <SummaryMetric
                      icon="sync_alt"
                      label="Latest activity"
                      value={
                        isBalanceLoading
                          ? "Loading…"
                          : latestRecord?.title || (balanceError ? "Unavailable" : "No activity yet")
                      }
                      detail={
                        balanceError && !resolvedBalance
                          ? "Activity summary unavailable"
                          : formatDate(latestRecord?.date)
                      }
                    />
                  </div>
                </>
              ) : activeTab === "manage" ? (
                <>
                  <div className="flex w-full min-w-0 flex-wrap gap-2 lg:justify-end">
                    <SummaryMetric
                      icon="groups"
                      label="Shared groups"
                      value={resolvedBalance ? resolvedBalance.groupCount || 0 : isBalanceLoading ? "Loading…" : "Unavailable"}
                      detail="Groups shared with this friend"
                    />
                    <SummaryMetric
                      icon="account_balance_wallet"
                      label="Open balances"
                      value={isBalanceLoading ? "Loading…" : openBalances.length}
                      detail={isBalanceLoading ? "Checking ledger" : openBalances.length ? "Review outstanding amounts" : "No amount currently due"}
                    />
                  </div>
                </>
              ) : (
                <>
                  <div className="flex w-full min-w-0 flex-wrap gap-2 lg:justify-end">
                    <SummaryMetric
                      icon="trending_down"
                      label="Your net balance"
                      value={
                        summaries.length
                          ? summaries.map((summary) => `${summary.net > 0 ? "+" : summary.net < 0 ? "−" : ""}${formatMoney(Math.abs(summary.net), summary.currency)}`).join(" · ")
                          : balanceError && !resolvedBalance
                            ? "Unavailable"
                            : isBalanceLoading
                              ? "Loading…"
                              : "No shared balance yet"
                      }
                      detail={
                        summaries.length
                          ? summaries.map((summary) => summary.net > 0 ? "Owed to you" : summary.net < 0 ? `Due to ${friendName}` : "Settled").join(" · ")
                          : balanceError && !resolvedBalance
                            ? balanceError
                            : "Shared expenses will appear here"
                      }
                    />
                    <SummaryMetric
                      icon="groups"
                      label="Shared activity"
                      value={isBalanceLoading ? "Loading…" : transactions.length}
                      detail={`${resolvedBalance?.groupCount || 0} shared groups`}
                    />
                  </div>
                </>
              )}
            </div>
          </div>

          {actions.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
              {actions.map((action) => {
                const buttonClass = `inline-flex h-10 w-fit items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-4 text-sm font-semibold transition-colors ${
                  action.primary
                    ? "bg-primary text-on-primary shadow-sm hover:bg-primary-container"
                    : "bg-surface-container-low text-on-surface hover:bg-surface-container-high"
                }`;
                const content = (
                  <>
                    <Icon name={action.icon} className={`text-[18px] ${action.iconClass || ""}`} />
                    {action.label}
                  </>
                );

                if (action.onClick) {
                  return (
                    <button
                      key={action.id}
                      className={buttonClass}
                      type="button"
                      onClick={action.onClick}
                    >
                      {content}
                    </button>
                  );
                }

                return (
                  <Link key={action.id} className={buttonClass} to={action.to}>
                    {content}
                  </Link>
                );
              })}
            </div>
          )}

          <nav aria-label="Friend sections" className="mt-5 flex items-center gap-1 overflow-x-auto border-t border-surface-container pt-4">
            {tabs.map((tab) => (
              <Link
                key={tab.id}
                to={tab.to}
                aria-current={activeTab === tab.id ? "page" : undefined}
                className={`flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2 text-sm transition-colors ${
                  activeTab === tab.id
                    ? "bg-on-surface font-semibold text-inverse-on-surface shadow-sm"
                    : "text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
                }`}
              >
                <Icon name={tab.icon} className="text-[16px]" />
                {tab.label}
                {tab.id === "balances" && summaries.length === 1 && summaries[0].net !== 0 && (
                  <span className={`rounded-md px-1.5 py-0.5 text-[10px] ${
                    activeTab === "balances"
                      ? "bg-inverse-on-surface/20 text-inverse-on-surface"
                      : "bg-tertiary-fixed text-tertiary"
                  }`}>
                    {summaries[0].net > 0 ? "+" : "−"}
                    {formatMoney(Math.abs(summaries[0].net), summaries[0].currency)}
                  </span>
                )}
              </Link>
            ))}
          </nav>
        </section>
      </div>
    </div>
  );
}
