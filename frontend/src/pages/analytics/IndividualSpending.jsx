import { useEffect, useState } from "react";
import AppLayout from "../../components/layout/AppLayout";
import Breadcrumbs from "../../components/layout/Breadcrumbs";
import AnalyticsScopeBar from "../../components/layout/AnalyticsScopeBar";
import { analyticsService } from "../../services";

const REFRESH_INTERVAL_MS = 30_000;
const EMPTY_LIST = [];
const PERIOD_OPTIONS = [
  { value: 7, label: "Past 7 Days" },
  { value: 30, label: "Past 30 Days" },
  { value: 90, label: "Past 90 Days" },
  { value: 365, label: "Past 12 Months" },
];

const formatMoney = (minorUnits, currency) => {
  const code = /^[A-Z]{3}$/.test(currency || "") ? currency : "INR";
  const amount = (Number(minorUnits) || 0) / 100;
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: code,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${code} ${amount.toFixed(2)}`;
  }
};

const formatDate = (value) => {
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat("en-IN", {
        month: "short",
        day: "numeric",
        timeZone: "UTC",
      }).format(date);
};

const getErrorMessage = (error) =>
  error?.response?.data?.error?.message ||
  error?.response?.data?.message ||
  error?.message ||
  "Individual analytics could not be loaded. Please try again.";

const getWeeklyRows = (timeline) => {
  const buckets = new Map();
  timeline.forEach((point) => {
    const date = new Date(`${point.date}T00:00:00Z`);
    date.setUTCDate(date.getUTCDate() - ((date.getUTCDay() + 6) % 7));
    const key = date.toISOString().slice(0, 10);
    const bucket = buckets.get(key) || {
      date: key,
      grossOutflow: 0,
      personalShare: 0,
      frontedByYou: 0,
    };
    bucket.grossOutflow += Number(point.grossOutflow) || 0;
    bucket.personalShare += Number(point.personalShare) || 0;
    bucket.frontedByYou += Number(point.frontedByYou) || 0;
    buckets.set(key, bucket);
  });
  return [...buckets.values()].sort((a, b) => a.date.localeCompare(b.date));
};

function EmptyState({ children }) {
  return (
    <div className="rounded-xl border border-dashed border-outline-variant p-6 text-center text-sm text-on-surface-variant">
      {children}
    </div>
  );
}

export default function IndividualSpending() {
  const [days, setDays] = useState(30);
  const [refreshCount, setRefreshCount] = useState(0);
  const [request, setRequest] = useState({ key: "", data: null, error: "" });
  const requestKey = String(days);
  const loading = request.key !== requestKey;
  const data = loading ? null : request.data;
  const error = loading ? "" : request.error;

  useEffect(() => {
    let active = true;
    let requestPending = false;

    const loadAnalytics = async () => {
      if (requestPending) return;
      requestPending = true;
      try {
        const result = await analyticsService.overview({ days });
        if (active) setRequest({ key: requestKey, data: result, error: "" });
      } catch (loadError) {
        if (active) {
          setRequest((previous) => ({
            key: requestKey,
            data: previous.key === requestKey ? previous.data : null,
            error: getErrorMessage(loadError),
          }));
        }
      } finally {
        requestPending = false;
      }
    };

    loadAnalytics();
    const intervalId = window.setInterval(
      loadAnalytics,
      REFRESH_INTERVAL_MS,
    );
    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, [days, refreshCount, requestKey]);

  const totalsByCurrency = data?.totalsByCurrency || EMPTY_LIST;
  const currencies = [...new Set(
    totalsByCurrency.map((item) => item.currency).filter(Boolean),
  )];
  const selectedCurrency = currencies[0] || "INR";
  const totals = totalsByCurrency.find(
    (item) => item.currency === selectedCurrency,
  );
  const timeline = (data?.timelineByCurrency || EMPTY_LIST)
    .filter(
      (item) =>
        item.currency === selectedCurrency &&
        (Number(item.grossOutflow) || 0) > 0,
    );
  const weeklyRows = getWeeklyRows(timeline);
  const categories = (data?.categoriesByCurrency || EMPTY_LIST)
    .filter((item) => item.currency === selectedCurrency);
  const groups = (data?.groups || EMPTY_LIST)
    .filter(
      (item) =>
        item.currency === selectedCurrency &&
        (Number(item.expenseCount) || 0) > 0,
    );
  const members = (data?.members || EMPTY_LIST)
    .filter(
      (item) =>
        item.currency === selectedCurrency &&
        (Number(item.expenseCount) || 0) > 0,
    )
    .sort((a, b) => (Number(b.share) || 0) - (Number(a.share) || 0));
  const settlements = (data?.settlements || EMPTY_LIST)
    .filter((item) => item.currency === selectedCurrency)
    .slice(0, 8);
  const maxOutflow = Math.max(
    0,
    ...weeklyRows.map((item) => Number(item.grossOutflow) || 0),
  );
  const categoryTotal = categories.reduce(
    (sum, item) => sum + (Number(item.amount) || 0),
    0,
  );
  const metrics = [
    {
      label: "Gross shared outflow",
      value: formatMoney(totals?.grossOutflow || 0, selectedCurrency),
      icon: "payments",
      tone: "bg-sky-100",
    },
    {
      label: "Your expense share",
      value: formatMoney(totals?.personalShare || 0, selectedCurrency),
      icon: "person_check",
      tone: "bg-emerald-100",
    },
    {
      label: "Paid by you",
      value: formatMoney(totals?.frontedByYou || 0, selectedCurrency),
      icon: "account_balance_wallet",
      tone: "bg-rose-100",
    },
    {
      label: "Pending to receive",
      value: formatMoney(totals?.pendingReceived || 0, selectedCurrency),
      icon: "pending_actions",
      tone: "bg-amber-100",
    },
  ];

  return (
    <AppLayout>
      <main className="w-full min-h-screen overflow-x-clip">
        <div className="max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Breadcrumbs
            items={[
              { label: "Home", to: "/dashboard", icon: "home" },
              { label: "Analytics", to: "/analytics", icon: "insights" },
              { label: "Individual" },
            ]}
          />

          <section className="rounded-2xl bg-surface-container-lowest border border-outline-variant/60 shadow-sm px-4 py-4 sm:px-5 mb-4">
            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
              <div>
                <div className="font-label-caps text-[10px] tracking-wider text-on-surface-variant mb-1">
                  Personal ledger analytics
                </div>
                <h1 className="text-xl sm:text-2xl font-extrabold text-on-surface tracking-tight">
                  Individual Spending
                </h1>
                <p className="text-xs sm:text-sm text-on-surface-variant mt-1">
                  Your recorded share and payments across shared groups.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <label className="flex items-center gap-2 rounded-xl border border-outline-variant bg-surface-container-lowest px-3 py-2 text-xs text-on-surface-variant">
                  Period
                  <select
                    aria-label="Individual analytics period"
                    className="bg-transparent text-on-surface outline-none"
                    value={days}
                    onChange={(event) => setDays(Number(event.target.value))}
                  >
                    {PERIOD_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>
            <AnalyticsScopeBar current="Individual" />
          </section>

          {error && (
            <div
              className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-error/30 bg-error-container/30 px-4 py-3 text-sm text-on-surface"
              role="alert"
            >
              <span>{error}{data ? " Showing the last loaded data." : ""}</span>
              <button
                type="button"
                className="rounded-lg bg-surface-container-lowest px-3 py-1.5 font-semibold"
                onClick={() => {
                  setRequest({ key: "", data: null, error: "" });
                  setRefreshCount((count) => count + 1);
                }}
              >
                Retry
              </button>
            </div>
          )}

          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
            {metrics.map((metric) => (
              <div
                key={metric.label}
                className={`${metric.tone} rounded-2xl border border-outline-variant/40 p-5 flex flex-col justify-between`}
              >
                <div className="flex items-center justify-between gap-2 text-xs font-bold uppercase tracking-wider text-on-surface/70">
                  <span>{metric.label}</span>
                  <span className="material-symbols-outlined text-[19px]">
                    {metric.icon}
                  </span>
                </div>
                <div className="mt-4 text-2xl font-extrabold font-mono text-on-surface">
                  {loading && !data ? "Loading…" : metric.value}
                </div>
              </div>
            ))}
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-7 flex flex-col gap-5 min-w-0">
              <section className="rounded-2xl bg-surface-container-lowest border border-outline-variant/60 p-5 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                  <div>
                    <h2 className="text-base font-bold text-on-surface">
                      Spending trajectory
                    </h2>
                    <p className="text-xs text-on-surface-variant">
                      Weekly gross outflow and your allocated share.
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-on-surface-variant">
                    {selectedCurrency}
                  </span>
                </div>
                {weeklyRows.length ? (
                  <div
                    className="flex min-h-48 items-end gap-2 overflow-x-auto rounded-xl bg-surface-container-low p-4"
                    aria-label="Weekly individual spending chart"
                  >
                    {weeklyRows.map((row) => {
                      const grossHeight = maxOutflow
                        ? Math.max(2, (row.grossOutflow / maxOutflow) * 100)
                        : 0;
                      const shareHeight = maxOutflow
                        ? Math.max(2, (row.personalShare / maxOutflow) * 100)
                        : 0;
                      return (
                        <div
                          key={row.date}
                          className="flex min-w-8 flex-1 flex-col items-center justify-end gap-1"
                          title={`${formatDate(row.date)} · ${formatMoney(row.grossOutflow, selectedCurrency)}`}
                        >
                          <div className="flex h-32 items-end gap-1">
                            <span
                              className="w-3 rounded-t bg-secondary-container"
                              style={{ height: `${grossHeight}%` }}
                            />
                            <span
                              className="w-3 rounded-t bg-primary-container"
                              style={{ height: `${shareHeight}%` }}
                            />
                          </div>
                          <span className="text-[9px] text-on-surface-variant whitespace-nowrap">
                            {formatDate(row.date)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <EmptyState>
                    {loading
                      ? "Loading spending activity…"
                      : "No spending activity has been recorded for this period."}
                  </EmptyState>
                )}
                <div className="mt-3 flex flex-wrap gap-4 text-xs text-on-surface-variant">
                  <span><i className="inline-block w-2 h-2 rounded-sm bg-secondary-container mr-1" />Gross group expenses</span>
                  <span><i className="inline-block w-2 h-2 rounded-sm bg-primary-container mr-1" />Your share</span>
                </div>
              </section>

              <section className="rounded-2xl bg-surface-container-lowest border border-outline-variant/60 p-5 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                  <div>
                    <h2 className="text-base font-bold text-on-surface">
                      Category allocation
                    </h2>
                    <p className="text-xs text-on-surface-variant">
                      Your share by recorded expense category.
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-on-surface-variant">
                    {categories.length} categories
                  </span>
                </div>
                {categories.length ? (
                  <div className="space-y-3">
                    {categories.map((category) => {
                      const share = Number(category.amount) || 0;
                      const width = categoryTotal
                        ? Math.max(1, (share / categoryTotal) * 100)
                        : 0;
                      return (
                        <div key={category.category}>
                          <div className="flex items-center justify-between gap-3 text-sm">
                            <span className="truncate font-medium text-on-surface">
                              {category.category || "Uncategorized"}
                            </span>
                            <span className="font-mono font-semibold text-on-surface">
                              {formatMoney(share, selectedCurrency)}
                            </span>
                          </div>
                          <div className="mt-1 h-2 rounded-full bg-surface-container-low overflow-hidden">
                            <div
                              className="h-full rounded-full bg-primary-container"
                              style={{ width: `${width}%` }}
                            />
                          </div>
                          <p className="mt-1 text-[10px] text-on-surface-variant">
                            {Number(category.count || 0)} expenses · gross{" "}
                            {formatMoney(category.grossAmount, selectedCurrency)}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <EmptyState>
                    No category activity has been recorded for this period.
                  </EmptyState>
                )}
              </section>
            </div>

            <aside className="lg:col-span-5 flex flex-col gap-5 min-w-0">
              <section className="rounded-2xl bg-surface-container-lowest border border-outline-variant/60 p-5 shadow-sm">
                <h2 className="text-base font-bold text-on-surface mb-3">
                  Group allocation
                </h2>
                {groups.length ? (
                  <div className="divide-y divide-outline-variant/50">
                    {groups.map((group) => (
                      <div
                        key={`${group.id}:${group.currency}`}
                        className="py-3 first:pt-0 last:pb-0"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="shrink-0 text-lg">
                              {group.icon || "🧾"}
                            </span>
                            <span className="truncate text-sm font-semibold text-on-surface">
                              {group.name}
                            </span>
                          </div>
                          <span className="shrink-0 font-mono font-bold text-on-surface">
                            {formatMoney(group.personalShare, selectedCurrency)}
                          </span>
                        </div>
                        <div className="mt-1 flex justify-between gap-2 text-[11px] text-on-surface-variant">
                          <span>
                            {Number(group.expenseCount || 0)} expenses ·{" "}
                            {Number(group.memberCount || 0)} members
                          </span>
                          <span>
                            Gross {formatMoney(group.grossOutflow, selectedCurrency)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <EmptyState>
                    No group spending has been recorded for this currency.
                  </EmptyState>
                )}
              </section>

              <section className="rounded-2xl bg-surface-container-lowest border border-outline-variant/60 p-5 shadow-sm">
                <h2 className="text-base font-bold text-on-surface mb-3">
                  Member shares
                </h2>
                {members.length ? (
                  <div className="divide-y divide-outline-variant/50">
                    {members.slice(0, 6).map((member) => (
                      <div
                        key={`${member.id}:${member.currency}`}
                        className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="w-8 h-8 rounded-full bg-surface-container-low flex items-center justify-center shrink-0">
                            {member.avatarEmoji || (
                              <span className="material-symbols-outlined text-[16px]">
                                person
                              </span>
                            )}
                          </span>
                          <span className="truncate text-sm font-medium text-on-surface">
                            {member.name || "Group member"}
                          </span>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="font-mono text-sm font-semibold text-on-surface">
                            {formatMoney(member.share, selectedCurrency)}
                          </div>
                          <div className="text-[10px] text-on-surface-variant">
                            {Number(member.expenseCount || 0)} expenses ·{" "}
                            {Number(member.groupCount || 0)} groups
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <EmptyState>
                    No member shares have been recorded for this period.
                  </EmptyState>
                )}
              </section>

              <section className="rounded-2xl bg-surface-container-lowest border border-outline-variant/60 p-5 shadow-sm">
                <h2 className="text-base font-bold text-on-surface mb-3">
                  Settlement activity
                </h2>
                {settlements.length ? (
                  <div className="divide-y divide-outline-variant/50">
                    {settlements.map((settlement) => (
                      <div
                        key={settlement.id}
                        className="py-2.5 first:pt-0 last:pb-0"
                      >
                        <div className="flex justify-between gap-3 text-sm">
                          <span className="truncate font-medium text-on-surface">
                            {settlement.from?.name || "Member"} →{" "}
                            {settlement.to?.name || "Member"}
                          </span>
                          <span className="font-mono text-on-surface">
                            {formatMoney(settlement.amount, selectedCurrency)}
                          </span>
                        </div>
                        <div className="mt-1 flex justify-between gap-3 text-xs text-on-surface-variant">
                          <span className="truncate">
                            {settlement.groupName || "Group"} ·{" "}
                            {settlement.status || "Status not recorded"}
                          </span>
                          <span className="shrink-0">
                            {settlement.date
                              ? new Date(settlement.date).toLocaleDateString()
                              : "Date not recorded"}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <EmptyState>
                    No settlement activity has been recorded for this period.
                  </EmptyState>
                )}
              </section>

              <section className="rounded-2xl bg-surface-container-low p-4 text-sm">
                <h2 className="font-bold text-on-surface mb-2">
                  Settlement summary
                </h2>
                <div className="flex justify-between gap-3 py-1">
                  <span className="text-on-surface-variant">Pending to receive</span>
                  <span className="font-mono font-semibold text-on-surface">
                    {formatMoney(totals?.pendingReceived || 0, selectedCurrency)}
                  </span>
                </div>
                <div className="flex justify-between gap-3 py-1">
                  <span className="text-on-surface-variant">Pending to pay</span>
                  <span className="font-mono font-semibold text-on-surface">
                    {formatMoney(totals?.pendingSent || 0, selectedCurrency)}
                  </span>
                </div>
                <div className="flex justify-between gap-3 py-1">
                  <span className="text-on-surface-variant">Reimbursed to you</span>
                  <span className="font-mono font-semibold text-on-surface">
                    {formatMoney(totals?.reimbursedBack || 0, selectedCurrency)}
                  </span>
                </div>
              </section>
            </aside>
          </div>

          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={() => setRefreshCount((count) => count + 1)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-primary-container px-3.5 py-2 text-xs font-semibold text-on-primary-container shadow-sm transition-colors hover:bg-primary hover:text-on-primary"
            >
              <span className="material-symbols-outlined text-[15px]">refresh</span>
              Refresh analytics
            </button>
          </div>
        </div>
      </main>
    </AppLayout>
  );
}
