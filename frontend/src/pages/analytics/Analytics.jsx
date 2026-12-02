import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import AppLayout from "../../components/layout/AppLayout";
import Breadcrumbs from "../../components/layout/Breadcrumbs";
import { ANALYTICS_SCOPES } from "../../constants/analyticsScopes";
import { analyticsService } from "../../services";

const REFRESH_INTERVAL_MS = 30_000;
const EMPTY_LIST = [];
const DONUT_CIRCUMFERENCE = 238.76;
const DONUT_COLORS = ["#4648d4", "#10b981", "#ff7886", "#6063ee", "#bbcabf"];
const CATEGORY_COLORS = [
  "bg-secondary",
  "bg-primary-container",
  "bg-tertiary-container",
  "bg-secondary-container",
  "bg-outline-variant",
];
const PERIOD_OPTIONS = [
  { value: 7, label: "Past 7 Days" },
  { value: 30, label: "Past 30 Days" },
  { value: 90, label: "Past 90 Days" },
  { value: 365, label: "Past 12 Months" },
];
const RECON_FILTERS = [
  { id: "all", label: "All" },
  { id: "pending", label: "Pending" },
  { id: "paid", label: "Settled" },
];

const formatMoney = (minorUnits, currency = "INR") => {
  const code = /^[A-Z]{3}$/.test(currency || "") ? currency : "INR";
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: code,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format((Number(minorUnits) || 0) / 100);
  } catch {
    return `${code} ${((Number(minorUnits) || 0) / 100).toFixed(2)}`;
  }
};

const formatTotals = (totals, field) =>
  totals.length
    ? totals.map((total) => formatMoney(total[field], total.currency)).join(" · ")
    : formatMoney(0);

const getErrorMessage = (error) =>
  error?.response?.data?.error?.message ||
  error?.response?.data?.message ||
  error?.message ||
  "Analytics could not be loaded. Please try again.";

const getDateLabel = (isoDate, timeframe) => {
  const date = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return timeframe === "daily"
    ? new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "UTC" }).format(date)
    : new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short", timeZone: "UTC" }).format(date);
};

const getChartRows = (timeline, currency, timeframe) => {
  const dailyRows = timeline
    .filter((point) => point.currency === currency)
    .sort((a, b) => a.date.localeCompare(b.date));
  if (timeframe === "daily") {
    return dailyRows.slice(-30).map((point) => ({
      ...point,
      label: getDateLabel(point.date, timeframe),
      date: point.date,
    }));
  }

  const buckets = new Map();
  dailyRows.forEach((point) => {
    const date = new Date(`${point.date}T00:00:00Z`);
    const mondayOffset = (date.getUTCDay() + 6) % 7;
    date.setUTCDate(date.getUTCDate() - mondayOffset);
    const key = date.toISOString().slice(0, 10);
    const bucket = buckets.get(key) || {
      currency,
      date: key,
      grossOutflow: 0,
      personalShare: 0,
      frontedByYou: 0,
      expenseCount: 0,
    };
    bucket.grossOutflow += point.grossOutflow;
    bucket.personalShare += point.personalShare;
    bucket.frontedByYou += point.frontedByYou;
    bucket.expenseCount += point.expenseCount;
    buckets.set(key, bucket);
  });

  const rows = [...buckets.values()].sort((a, b) => a.date.localeCompare(b.date));
  if (timeframe !== "cumulative") {
    return rows.map((point) => ({ ...point, label: getDateLabel(point.date, timeframe) }));
  }

  let runningGross = 0;
  let runningShare = 0;
  let runningFronted = 0;
  return rows.map((point) => {
    runningGross += point.grossOutflow;
    runningShare += point.personalShare;
    runningFronted += point.frontedByYou;
    return {
      ...point,
      grossOutflow: runningGross,
      personalShare: runningShare,
      frontedByYou: runningFronted,
      label: getDateLabel(point.date, timeframe),
    };
  });
};

const escapeCsv = (value) => `"${String(value ?? "").replaceAll('"', '""')}"`;

const downloadFile = (name, content, type) => {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = name;
  anchor.click();
  URL.revokeObjectURL(url);
};

export default function Analytics() {
  const [scope, setScope] = useState("Overview");
  const [days, setDays] = useState(30);
  const [timeframe, setTimeframe] = useState("weekly");
  const [reconFilter, setReconFilter] = useState("all");
  const [selectedCurrency, setSelectedCurrency] = useState("INR");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadCount, setReloadCount] = useState(0);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  useEffect(() => {
    let active = true;
    let requestPending = false;

    const loadAnalytics = async (initial = false) => {
      if (requestPending) return;
      requestPending = true;
      if (initial) setLoading(true);
      try {
        const result = await analyticsService.overview({ days });
        if (active) {
          setData(result);
          setError("");
          setSelectedCurrency((current) =>
            result.totalsByCurrency.some((item) => item.currency === current)
              ? current
              : result.totalsByCurrency[0]?.currency || "INR",
          );
        }
      } catch (loadError) {
        if (active) setError(getErrorMessage(loadError));
      } finally {
        requestPending = false;
        if (active && initial) setLoading(false);
      }
    };

    loadAnalytics(true);
    const intervalId = window.setInterval(() => loadAnalytics(), REFRESH_INTERVAL_MS);
    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, [days, reloadCount]);

  useEffect(
    () => () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    },
    [],
  );

  const totalsByCurrency = data?.totalsByCurrency || EMPTY_LIST;
  const categoriesByCurrency = data?.categoriesByCurrency || EMPTY_LIST;
  const groups = data?.groups || EMPTY_LIST;
  const settlements = data?.settlements || EMPTY_LIST;
  const currencyTotals = totalsByCurrency.find((item) => item.currency === selectedCurrency);
  const categories = useMemo(
    () => categoriesByCurrency.filter((item) => item.currency === selectedCurrency),
    [categoriesByCurrency, selectedCurrency],
  );
  const categoryTotal = categories.reduce((sum, item) => sum + item.amount, 0);
  const categoryArcs = useMemo(() => {
    if (!categoryTotal) return [];
    let offset = 0;
    return categories.slice(0, 5).map((category, index) => {
      const length = (category.amount / categoryTotal) * DONUT_CIRCUMFERENCE;
      const arc = {
        ...category,
        color: DONUT_COLORS[index % DONUT_COLORS.length],
        length,
        offset,
      };
      offset += length;
      return arc;
    });
  }, [categories, categoryTotal]);
  const chartRows = useMemo(
    () => getChartRows(data?.timelineByCurrency || [], selectedCurrency, timeframe),
    [data, selectedCurrency, timeframe],
  );
  const chartMax = Math.max(0, ...chartRows.map((row) => row.grossOutflow));
  const chartGrid = [chartMax, chartMax * 0.67, chartMax * 0.33, 0];
  const peakRow = chartRows.reduce(
    (peak, row) => (row.grossOutflow > (peak?.grossOutflow || 0) ? row : peak),
    null,
  );
  const visibleSettlements = settlements.filter(
    (settlement) => settlement.currency === selectedCurrency,
  );
  const filteredSettlements = visibleSettlements.filter(
    (settlement) => reconFilter === "all" || settlement.status === reconFilter,
  );
  const visibleGroups = groups
    .filter((group) => group.currency === selectedCurrency)
    .slice(0, 3);
  const pendingCount = visibleSettlements.filter(
    (settlement) => settlement.status !== "paid",
  ).length;
  const groupsCount = new Set(groups.map((group) => group.id)).size;
  const expensesCount = totalsByCurrency.reduce((sum, item) => sum + item.expenseCount, 0);

  function showToast(message, icon = "check_circle") {
    setToast({ message, icon });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }

  function exportCsv() {
    if (!data) return;
    const rows = [
      ["Type", "Date", "Name", "Group", "Amount", "Currency", "Status"],
      ...categoriesByCurrency.map((item) => [
        "Category",
        "",
        item.category,
        "",
        item.amount,
        item.currency,
        `${item.count} expenses`,
      ]),
      ...groups.map((item) => [
        "Group",
        "",
        item.name,
        item.name,
        item.grossOutflow,
        item.currency,
        `${item.expenseCount} expenses`,
      ]),
      ...settlements.map((item) => [
        "Settlement",
        item.date || "",
        `${item.from.name} → ${item.to.name}`,
        item.groupName,
        item.amount,
        item.currency,
        item.status,
      ]),
    ];
    downloadFile(
      "tabsy-analytics.csv",
      rows.map((row) => row.map(escapeCsv).join(",")).join("\r\n"),
      "text/csv;charset=utf-8",
    );
    showToast("Analytics data exported.", "file_download");
  }

  function exportSnapshot() {
    if (!data) return;
    downloadFile(
      "tabsy-analytics-snapshot.json",
      JSON.stringify(data, null, 2),
      "application/json",
    );
    showToast("Analytics snapshot downloaded.", "download_done");
  }

  const summaryCards = [
    {
      label: "Gross Outflow",
      value: formatTotals(totalsByCurrency, "grossOutflow"),
      chip: `${expensesCount} expenses`,
      icon: "payments",
      iconCls: "bg-secondary-fixed text-on-secondary-fixed-variant ring-1 ring-secondary-fixed-dim",
      blob: "bg-secondary-fixed/50",
      bar: "bg-secondary-container",
      border: "border-secondary-container/35",
      note: `Pooled spending across ${groupsCount} ${groupsCount === 1 ? "group" : "groups"} with activity`,
      footerLabel: "Fronted by You",
      footerValue: formatTotals(totalsByCurrency, "frontedByYou"),
      ratio: currencyTotals?.grossOutflow
        ? Math.round((currencyTotals.frontedByYou / currencyTotals.grossOutflow) * 100)
        : 0,
    },
    {
      label: "Net Personal Share",
      value: formatTotals(totalsByCurrency, "personalShare"),
      chip: currencyTotals?.grossOutflow
        ? `${Math.round((currencyTotals.personalShare / currencyTotals.grossOutflow) * 100)}% of pool`
        : "No expenses",
      icon: "account_balance",
      iconCls: "bg-primary-fixed/60 text-on-primary-fixed-variant ring-1 ring-primary-fixed-dim",
      blob: "bg-matcha-100/60",
      bar: "bg-primary-container",
      border: "border-primary-container/35",
      note: "Your allocated shares in the selected period",
      footerLabel: "Daily average",
      footerValue: formatMoney(
        currencyTotals ? currencyTotals.personalShare / Math.max(data?.period?.days || 1, 1) : 0,
        selectedCurrency,
      ),
    },
    {
      label: "Reimbursed Back",
      value: formatTotals(totalsByCurrency, "reimbursedBack"),
      chip: `${totalsByCurrency.reduce((sum, item) => sum + item.paidSettlementCount, 0)} paid`,
      icon: "price_check",
      iconCls: "bg-secondary-fixed text-on-secondary-fixed-variant ring-1 ring-secondary-fixed-dim",
      blob: "bg-lilac-100/70",
      bar: "bg-secondary",
      border: "border-secondary/30",
      note: "Recorded payments received by you",
      footerLabel: "Pending to You",
      footerValue: formatTotals(totalsByCurrency, "pendingReceived"),
    },
    {
      label: "Open Settlements",
      value: formatTotals(
        totalsByCurrency.map((item) => ({
          ...item,
          openAmount: item.pendingReceived + item.pendingSent,
        })),
        "openAmount",
      ),
      chip: `${pendingCount} pending`,
      icon: "hub",
      iconCls: "bg-peach-100 text-tertiary ring-1 ring-peach-200",
      blob: "bg-peach-100/70",
      bar: "bg-tertiary-container",
      border: "border-tertiary-container/35",
      note: "Pending and requested settlements in your groups",
      footerLabel: "Settlement records",
      footerValue: `${visibleSettlements.length}`,
    },
  ];

  return (
    <AppLayout>
      <main className="w-full min-h-screen overflow-x-clip">
        <div className="max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Breadcrumbs
            items={[
              { label: "Home", to: "/dashboard", icon: "home" },
              { label: "Analytics" },
            ]}
          />

          <div className="relative overflow-hidden rounded-2xl bg-surface-container-lowest shadow-sm shadow-zinc-900/5 border border-outline-variant/60 w-full px-4 py-4 sm:px-5 mb-5">
            <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center flex-wrap gap-1.5 mb-1.5">
                  <span className="px-2 py-0.5 rounded-full bg-primary-fixed/40 text-on-primary-fixed-variant font-label-caps text-label-caps uppercase flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary-container" />
                    Financial Analytics
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-surface-container text-on-surface-variant font-label-caps text-label-caps font-semibold">
                    {groupsCount} {groupsCount === 1 ? "Group" : "Groups"}
                  </span>
                </div>
                <h1 className="text-xl sm:text-2xl font-extrabold text-on-surface tracking-tight leading-tight">
                  Analytics Overview &amp; Cash Flow
                </h1>
                <p className="font-body-sm text-body-sm text-on-surface-variant max-w-2xl mt-1 leading-snug">
                  Spending, personal shares, settlements, and category activity from your shared ledgers.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <span className="flex items-center gap-1.5 bg-surface-container-low border border-outline-variant/60 px-2.5 py-1 rounded-full">
                  <span className="w-2 h-2 rounded-full bg-primary shrink-0" />
                  <span className="font-label-caps text-label-caps text-on-surface font-bold">
                    {loading ? "Updating" : data?.generatedAt ? `Updated ${new Date(data.generatedAt).toLocaleTimeString()}` : "No data"}
                  </span>
                </span>
                <span className="flex items-center gap-1.5 bg-surface-container-low border border-outline-variant/60 px-2.5 py-1 rounded-full">
                  <span className="material-symbols-outlined text-primary text-[14px]">currency_exchange</span>
                  <span className="font-label-caps text-label-caps text-on-surface-variant font-semibold">
                    {totalsByCurrency.length ? totalsByCurrency.map((item) => item.currency).join(" · ") : "INR"}
                  </span>
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-2.5 mb-5 p-1.5 bg-surface-container-lowest rounded-2xl border border-outline-variant/60 shadow-sm">
            <div className="flex items-center gap-1 overflow-x-auto min-w-0 py-0.5 px-0.5">
              {ANALYTICS_SCOPES.map((item) => {
                const active = scope === item.label;
                const cls = `px-3 py-1.5 rounded-full text-xs whitespace-nowrap shrink-0 transition-all ${
                  active
                    ? "bg-primary-container text-on-primary-container font-semibold shadow-sm"
                    : "text-on-surface-variant hover:text-on-surface hover:bg-surface-container font-medium"
                }`;
                return item.to ? (
                  <Link key={item.label} to={item.to} className={cls}>
                    {item.label}
                  </Link>
                ) : (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => setScope(item.label)}
                    className={cls}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-1.5 shrink-0 border-t xl:border-t-0 border-outline-variant/60 pt-2 xl:pt-0">
              <button
                type="button"
                onClick={exportCsv}
                disabled={!data}
                className="flex-1 xl:flex-none inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-container-low hover:bg-surface-container text-xs font-semibold text-on-surface transition-colors whitespace-nowrap disabled:opacity-50"
              >
                <span>Export</span>
                <span className="material-symbols-outlined text-[15px]">file_download</span>
              </button>
              <label className="flex-1 xl:flex-none inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-container-lowest border border-outline-variant/60 hover:bg-surface-container-low transition-colors whitespace-nowrap">
                <span className="material-symbols-outlined text-on-surface-variant text-[15px]">calendar_today</span>
                <select
                  aria-label="Analytics reporting period"
                  className="bg-transparent text-xs font-semibold text-on-surface outline-none"
                  onChange={(event) => setDays(Number(event.target.value))}
                  value={days}
                >
                  {PERIOD_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                onClick={exportSnapshot}
                disabled={!data}
                className="flex-1 xl:flex-none flex items-center justify-center gap-1.5 bg-surface-container-high hover:bg-surface-container-highest text-on-surface text-xs font-semibold px-3 py-1.5 rounded-full transition-all active:scale-95 whitespace-nowrap disabled:opacity-50"
              >
                <span className="material-symbols-outlined text-[15px]">data_object</span>
                <span>Export Snapshot</span>
              </button>
            </div>
          </div>

          {error && (
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-peach-200 bg-peach-50 px-4 py-3 mb-4 text-sm text-tertiary" role="alert">
              <span>{error}{data ? " Showing the last loaded data." : ""}</span>
              <button
                type="button"
                className="rounded-full bg-surface-container-lowest px-3 py-1.5 font-semibold shadow-sm"
                onClick={() => {
                  setError("");
                  setReloadCount((count) => count + 1);
                }}
              >
                Retry
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3.5 mb-5">
            {summaryCards.map((card) => (
              <div key={card.label} className={`bg-surface-container-lowest rounded-3xl p-4 shadow-sm relative overflow-hidden flex flex-col justify-between border ${card.border} min-w-0`}>
                <div className={`absolute top-1 left-4 right-4 h-1 rounded-full opacity-70 ${card.bar}`} />
                <div className={`absolute -top-10 -right-10 w-28 h-28 rounded-full blur-2xl pointer-events-none ${card.blob}`} />
                <div className="relative z-10 flex items-start justify-between gap-2 mb-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className={`w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 shadow-sm ${card.iconCls}`}>
                      <span className="material-symbols-outlined text-[18px]">{card.icon}</span>
                    </span>
                    <span className="font-label-caps text-[11px] text-on-surface-variant tracking-wider uppercase leading-tight">{card.label}</span>
                  </div>
                  <span className="px-2 py-0.5 rounded-full font-label-caps text-[10px] shrink-0 bg-surface-container-high text-on-surface-variant">
                    {loading ? "Loading" : card.chip}
                  </span>
                </div>
                <div className="relative z-10 text-xl sm:text-2xl font-extrabold text-on-surface font-mono leading-tight break-words">
                  {loading && !data ? "Loading…" : card.value}
                </div>
                <p className="relative z-10 text-xs text-on-surface-variant mt-1 leading-snug">
                  {data ? card.note : loading ? "Loading your ledger data" : "No records for this period"}
                </p>
                <div className="relative z-10 mt-3 pt-2.5 border-t border-outline-variant/60">
                  {card.ratio !== undefined ? (
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="font-label-caps text-label-caps text-on-surface-variant uppercase">{card.footerLabel}</span>
                        <span className="font-label-caps text-label-caps text-on-surface font-bold">{card.ratio}% · {card.footerValue}</span>
                      </div>
                      <div className="w-full bg-surface-container-highest h-2 rounded-full overflow-hidden">
                        <div className="h-full bg-secondary-container rounded-full transition-all duration-700" style={{ width: `${card.ratio}%` }} />
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-label-caps text-label-caps text-on-surface-variant uppercase">{card.footerLabel}</span>
                      <span className="font-label-caps text-label-caps text-primary font-bold bg-surface-container-lowest px-2.5 py-1 rounded-full break-words text-right">{card.footerValue}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <div className="lg:col-span-8 min-w-0 flex flex-col gap-4">
              <section className="bg-surface-container-lowest rounded-3xl p-5 shadow-sm border border-outline-variant/60">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <h2 className="text-base font-bold text-on-surface">Spending Trajectory &amp; Personal Share</h2>
                      <span className="material-symbols-outlined text-primary text-[18px]">insights</span>
                    </div>
                    <p className="text-xs text-on-surface-variant">Recorded group expenses and your allocated shares</p>
                  </div>
                  <div className="inline-flex items-center p-1 bg-surface-container-low rounded-full self-start sm:self-auto shrink-0">
                    {["weekly", "daily", "cumulative"].map((key) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setTimeframe(key)}
                        className={`px-3 py-1 rounded-full text-[11px] whitespace-nowrap transition-colors ${
                          timeframe === key
                            ? "bg-surface-container-lowest text-on-surface font-semibold shadow-sm"
                            : "text-on-surface-variant hover:text-on-surface font-medium"
                        }`}
                      >
                        {key === "weekly" ? "Weekly" : key === "daily" ? "Daily" : "Cumulative"}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="relative w-full h-60 flex items-end justify-between gap-2 px-3 sm:px-5 bg-surface-container-low/40 rounded-2xl overflow-hidden">
                  <div className="absolute inset-0 flex flex-col justify-between p-4 pointer-events-none opacity-60">
                    {chartGrid.map((value, index) => (
                      <div key={index} className="w-full h-px bg-outline-variant/40 flex justify-end">
                        <span className="font-label-caps text-[10px] -mt-3 text-on-surface-variant bg-surface-container-low/80 px-1">
                          {formatMoney(value, selectedCurrency)}
                        </span>
                      </div>
                    ))}
                  </div>
                  {chartRows.length ? (
                    chartRows.map((row) => {
                      const height = (value) => chartMax ? Math.max((value / chartMax) * 100, value > 0 ? 3 : 0) : 0;
                      return (
                        <div key={row.date} className="relative z-10 flex flex-col items-center flex-1 min-w-0">
                          {peakRow?.date === row.date && (
                            <div className="absolute -top-9 z-20 whitespace-nowrap bg-inverse-surface text-inverse-on-surface px-2.5 py-1 rounded-xl shadow-lg flex items-center gap-1.5">
                              <span className="w-1.5 h-1.5 rounded-full bg-primary-fixed shrink-0" />
                              <span className="font-label-caps text-[10px] font-bold">
                                {formatMoney(row.grossOutflow, selectedCurrency)} pooled
                              </span>
                            </div>
                          )}
                          <div className="flex items-end gap-1 h-36 w-full justify-center">
                            <div
                              className="w-3 sm:w-4 rounded-t-lg bg-secondary-container transition-all duration-500"
                              style={{ height: `${height(row.grossOutflow)}%` }}
                              title={`Pooled: ${formatMoney(row.grossOutflow, selectedCurrency)}`}
                            />
                            <div
                              className="w-3 sm:w-4 rounded-t-lg bg-primary-container transition-all duration-500"
                              style={{ height: `${height(row.personalShare)}%` }}
                              title={`Your share: ${formatMoney(row.personalShare, selectedCurrency)}`}
                            />
                            <div
                              className="w-3 sm:w-4 rounded-t-lg bg-surface-container-highest transition-all duration-500"
                              style={{ height: `${height(row.frontedByYou)}%` }}
                              title={`Paid by you: ${formatMoney(row.frontedByYou, selectedCurrency)}`}
                            />
                          </div>
                          <span className="font-label-caps text-[10px] mt-1.5 truncate w-full text-center text-on-surface-variant">
                            {row.label}
                          </span>
                        </div>
                      );
                    })
                  ) : (
                    <div className="relative z-10 m-auto rounded-xl bg-surface-container-lowest/90 px-4 py-3 text-center text-xs text-on-surface-variant">
                      {loading ? "Loading spending data…" : "No spending recorded for this currency and period."}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 mt-3 pt-2.5">
                  <div className="flex flex-wrap items-center gap-3">
                    {[
                      ["bg-secondary-container", "Gross Pooled Spend"],
                      ["bg-primary-container", "Your Personal Share"],
                      ["bg-surface-container-highest", "Paid by You"],
                    ].map(([color, label]) => (
                      <span key={label} className="flex items-center gap-1.5">
                        <span className={`w-2.5 h-2.5 rounded-full ${color}`} />
                        <span className="text-xs text-on-surface-variant font-medium">{label}</span>
                      </span>
                    ))}
                  </div>
                  <span className="flex items-center gap-1 text-primary">
                    <span className="material-symbols-outlined text-[15px]">schedule</span>
                    <span className="font-label-caps text-[10px] font-bold">
                      {timeframe === "daily" && data?.period?.days > 30
                        ? "Last 30 days"
                        : data?.period?.days
                          ? `${data.period.days}-day view`
                          : "Period summary"}
                    </span>
                  </span>
                </div>

                <div className="w-full mt-2.5 p-2.5 bg-surface-container-low rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="material-symbols-outlined text-primary text-[17px] shrink-0">info</span>
                    <span className="text-xs text-on-surface truncate">Based on recorded expenses and participant shares</span>
                  </div>
                  <span className="font-label-caps text-[10px] text-on-surface-variant bg-surface-container-lowest px-2 py-0.5 rounded-md shrink-0">
                    {data?.generatedAt ? `Updated ${new Date(data.generatedAt).toLocaleDateString()}` : "Waiting for records"}
                  </span>
                </div>
              </section>

              <section className="bg-surface-container-lowest rounded-3xl p-5 shadow-sm border border-outline-variant/60 flex flex-col gap-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className="text-base font-bold text-on-surface">Recent Settlement Activity</h2>
                    <p className="text-xs text-on-surface-variant">Recorded settlement requests and payments in the selected period</p>
                  </div>
                  <div className="inline-flex items-center p-1 bg-surface-container-low rounded-full self-start sm:self-auto shrink-0">
                    {RECON_FILTERS.map((filter) => (
                      <button
                        key={filter.id}
                        type="button"
                        onClick={() => setReconFilter(filter.id)}
                        className={`px-3 py-1 rounded-full text-[11px] whitespace-nowrap transition-colors ${
                          reconFilter === filter.id
                            ? "bg-surface-container-lowest text-on-surface font-semibold shadow-sm"
                            : "text-on-surface-variant hover:text-on-surface font-medium"
                        }`}
                      >
                        {filter.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  {filteredSettlements.slice(0, 5).map((settlement) => {
                    const paid = settlement.status === "paid";
                    return (
                      <div key={settlement.id} className="flex flex-col md:flex-row md:items-center justify-between gap-2.5 p-3 rounded-2xl bg-surface-container-low/50 hover:bg-surface-container-low transition-colors">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 shadow-sm ${paid ? "bg-surface-container text-primary" : "bg-surface-container-high text-tertiary"}`}>
                            <span className="material-symbols-outlined text-[19px]">{paid ? "payments" : "hourglass_top"}</span>
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h4 className="text-sm font-bold text-on-surface break-words">{settlement.groupName}</h4>
                              <span className={`px-2 py-0.5 rounded-full font-label-caps text-[10px] ${paid ? "bg-primary-fixed text-on-primary-fixed-variant" : "bg-tertiary-fixed text-on-tertiary-fixed-variant"}`}>
                                {paid ? "Paid" : settlement.status === "requested" ? "Requested" : "Pending"}
                              </span>
                            </div>
                            <div className="text-xs text-on-surface-variant mt-0.5 break-words">
                              {settlement.from.name} → {settlement.to.name}
                              {settlement.date ? ` · ${new Date(settlement.date).toLocaleDateString()}` : ""}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center justify-between md:justify-end gap-3 shrink-0">
                          <div className="text-left md:text-right">
                            <div className="text-sm font-bold text-on-surface font-mono">
                              {formatMoney(settlement.amount, settlement.currency)}
                            </div>
                            <span className="font-label-caps text-[10px] font-bold text-on-surface-variant">
                              {settlement.note || "Settlement record"}
                            </span>
                          </div>
                          <Link to="/settlement-history" className="bg-surface-container-lowest px-3 py-1.5 rounded-xl font-label-caps text-[10px] font-semibold shadow-sm text-on-surface hover:bg-surface-container">
                            View
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                  {!filteredSettlements.length && (
                    <div className="bg-surface-container-low rounded-2xl p-6 border border-dashed border-outline-variant flex flex-col items-center gap-1.5 text-center">
                      <span className="material-symbols-outlined text-[26px] text-outline">payments</span>
                      <span className="text-xs font-semibold text-on-surface">No settlement activity for this view</span>
                      <span className="text-[11px] text-on-surface-variant">New settlement records will appear here.</span>
                    </div>
                  )}
                </div>
              </section>
            </div>

            <aside className="lg:col-span-4 min-w-0 flex flex-col gap-4">
              <section className="bg-surface-container-lowest rounded-3xl p-5 shadow-sm border border-outline-variant/60 flex flex-col">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-on-surface">Category Allocation</h3>
                  <label className="font-label-caps text-[10px] text-on-surface-variant bg-surface-container-low px-2 py-1 rounded-full shrink-0">
                    <select
                      aria-label="Analytics currency"
                      className="bg-transparent outline-none"
                      onChange={(event) => setSelectedCurrency(event.target.value)}
                      value={selectedCurrency}
                    >
                      {(totalsByCurrency.length ? totalsByCurrency.map((item) => item.currency) : ["INR"]).map((currency) => (
                        <option key={currency} value={currency}>{currency}</option>
                      ))}
                    </select>
                  </label>
                </div>
                <p className="text-xs text-on-surface-variant mb-3 mt-1">Your recorded share by expense category.</p>

                <div className="relative w-40 h-40 mx-auto my-1 flex items-center justify-center">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100" role="img" aria-label="Category allocation chart">
                    <circle cx="50" cy="50" fill="transparent" r="38" stroke="#f2f3ff" strokeWidth="11" />
                    {categoryArcs.map((arc) => (
                      <circle
                        key={arc.category}
                        cx="50"
                        cy="50"
                        fill="transparent"
                        r="38"
                        stroke={arc.color}
                        strokeWidth="11"
                        strokeDasharray={`${arc.length} ${DONUT_CIRCUMFERENCE}`}
                        strokeDashoffset={-arc.offset}
                      />
                    ))}
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
                    <span className="font-label-caps text-[10px] text-on-surface-variant uppercase">Your Share</span>
                    <span className="text-base font-bold text-on-surface font-mono">{formatMoney(categoryTotal, selectedCurrency)}</span>
                    <span className="font-label-caps text-[10px] text-primary font-semibold">
                      {categoryTotal ? `${categories.length} Categories` : "No spending yet"}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-2 mt-2">
                  {categories.slice(0, 5).map((category, index) => (
                    <div key={category.category} className="flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${CATEGORY_COLORS[index % CATEGORY_COLORS.length]}`} />
                        <span className="text-on-surface font-medium truncate">{category.category}</span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-semibold text-on-surface font-mono">{formatMoney(category.amount, category.currency)}</span>
                        <span className="font-label-caps text-[10px] text-on-surface-variant w-7 text-right">
                          {categoryTotal ? `${Math.round((category.amount / categoryTotal) * 100)}%` : "0%"}
                        </span>
                      </div>
                    </div>
                  ))}
                  {!categories.length && (
                    <p className="py-3 text-center text-xs text-on-surface-variant">
                      Category totals will appear after expenses are recorded.
                    </p>
                  )}
                </div>

                <div className="mt-3 p-2.5 bg-surface-container-high/60 rounded-xl flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="material-symbols-outlined text-secondary text-[16px] shrink-0">info</span>
                    <span className="text-xs text-on-surface truncate">
                      {currencyTotals ? `${currencyTotals.expenseCount} expenses in ${selectedCurrency}` : "No expense data for this currency"}
                    </span>
                  </div>
                  <Link to="/category-analysis" className="bg-surface-container-lowest hover:bg-surface-container text-on-surface font-label-caps text-[10px] font-semibold px-2.5 py-1 rounded-full shadow-sm transition-colors shrink-0">
                    Details
                  </Link>
                </div>
              </section>

              <section className="bg-surface-container-lowest rounded-3xl p-5 shadow-sm border border-outline-variant/60 flex flex-col">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-on-surface">Top Shared Groups</h3>
                  <span className="font-label-caps text-[10px] text-primary font-bold shrink-0">
                    {visibleGroups.length} Shown
                  </span>
                </div>
                <p className="text-xs text-on-surface-variant mb-3 mt-1">Ranked by recorded expense count in this period</p>
                <div className="flex flex-col gap-2">
                  {visibleGroups.map((group) => (
                    <div key={`${group.id}:${group.currency}`} className="p-3 rounded-2xl bg-surface-container-low/60 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 shadow-sm text-base bg-surface-container text-primary">
                          {group.icon || "🧾"}
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-on-surface truncate">{group.name}</div>
                          <div className="text-[11px] text-on-surface-variant truncate">
                            {group.memberCount} members · {group.expenseCount} expenses
                          </div>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-sm font-bold text-on-surface font-mono">
                          {formatMoney(group.grossOutflow, group.currency)}
                        </div>
                        <span className="font-label-caps text-[10px] font-bold text-on-surface-variant">
                          {group.pendingSettlementCount
                            ? `${group.pendingSettlementCount} pending`
                            : "No pending settlements"}
                        </span>
                      </div>
                    </div>
                  ))}
                  {!visibleGroups.length && (
                    <div className="rounded-2xl bg-surface-container-low p-5 text-center text-xs text-on-surface-variant">
                      No shared group spending recorded for this currency and period.
                    </div>
                  )}
                </div>
              </section>
            </aside>
          </div>

          <section className="w-full mt-4 bg-surface-container-lowest rounded-3xl p-4 lg:p-5 shadow-sm border border-outline-variant/60 relative overflow-hidden">
            <div className="absolute -right-24 -top-24 w-72 h-72 rounded-full bg-primary-container/10 pointer-events-none blur-3xl" />
            <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-2.5 pb-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <span className="bg-surface-container text-on-primary-container px-2 py-0.5 rounded-full font-label-caps text-[10px] font-bold">SETTLEMENT LEDGER</span>
                  <span className="font-label-caps text-[10px] text-on-surface-variant">Recorded transfers</span>
                </div>
                <h3 className="text-base font-bold text-on-surface">Settlement Flow</h3>
                <p className="text-xs text-on-surface-variant mt-0.5 max-w-2xl leading-snug">
                  Payment records across your groups for the selected period.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReloadCount((count) => count + 1)}
                className="bg-primary-container hover:bg-primary hover:text-on-primary text-on-primary-container text-xs font-semibold px-3.5 py-1.5 rounded-full shadow-sm transition-all flex items-center gap-1.5 shrink-0"
              >
                <span className="material-symbols-outlined text-[15px]">refresh</span>
                <span>Refresh Analytics</span>
              </button>
            </div>

            {visibleSettlements[0] ? (
              <div className="relative z-10 w-full p-3 bg-surface-container-low/40 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-2.5">
                <div className="flex flex-col items-center text-center py-2.5 px-3 bg-surface-container-lowest rounded-2xl shadow-sm w-full md:w-48">
                  <div className="w-9 h-9 rounded-full bg-secondary-fixed flex items-center justify-center text-on-secondary-fixed-variant font-bold text-xs">
                    {visibleSettlements[0].from.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="text-[13px] font-bold text-on-surface mt-1">{visibleSettlements[0].from.name}</div>
                  <span className="font-label-caps text-[10px] text-on-surface-variant">Paid by</span>
                </div>
                <div className="flex flex-col items-center text-secondary shrink-0">
                  <span className="material-symbols-outlined text-[22px] rotate-90 md:rotate-0">arrow_forward</span>
                  <span className="font-label-caps text-[10px] font-bold">{visibleSettlements[0].status}</span>
                </div>
                <div className="flex flex-col items-center text-center py-3 px-3 bg-surface-container rounded-2xl shadow-md w-full md:w-52 border-2 border-primary-container/30">
                  <div className="text-[13px] font-bold text-on-surface">{visibleSettlements[0].groupName}</div>
                  <span className="font-label-caps text-[10px] text-on-surface-variant">
                    {visibleSettlements[0].date ? new Date(visibleSettlements[0].date).toLocaleDateString() : "Date not recorded"}
                  </span>
                  <div className="mt-1 text-secondary text-sm font-bold font-mono">
                    {formatMoney(visibleSettlements[0].amount, visibleSettlements[0].currency)}
                  </div>
                </div>
                <div className="flex flex-col items-center text-secondary shrink-0">
                  <span className="material-symbols-outlined text-[22px] rotate-90 md:rotate-0">arrow_forward</span>
                  <span className="font-label-caps text-[10px] font-bold">Received by</span>
                </div>
                <div className="flex flex-col items-center text-center py-2.5 px-3 bg-surface-container-lowest rounded-2xl shadow-sm w-full md:w-48">
                  <div className="w-9 h-9 rounded-full bg-surface-container-high flex items-center justify-center text-on-surface font-bold text-xs">
                    {visibleSettlements[0].to.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="text-[13px] font-bold text-on-surface mt-1">{visibleSettlements[0].to.name}</div>
                  <span className="font-label-caps text-[10px] text-on-surface-variant">
                    {visibleSettlements[0].status === "paid" ? "Payment recorded" : "Awaiting payment"}
                  </span>
                </div>
              </div>
            ) : (
              <div className="relative z-10 w-full p-6 bg-surface-container-low/40 rounded-2xl text-center">
                <span className="material-symbols-outlined text-[26px] text-outline">sync_alt</span>
                <p className="text-xs font-semibold text-on-surface mt-1">No settlement records in this period</p>
                <p className="text-[11px] text-on-surface-variant">Recorded payments will appear here.</p>
              </div>
            )}

            <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mt-2.5">
              <span className="bg-surface-container-lowest border border-outline-variant/60 px-3 py-1 rounded-full shadow-sm flex items-center gap-1.5">
                <span className="material-symbols-outlined text-primary text-[14px]">receipt_long</span>
                <span className="font-label-caps text-[10px] text-on-surface font-bold">
                  {visibleSettlements.length} settlement records · {pendingCount} pending
                </span>
              </span>
              <Link to="/settlement-history" className="font-label-caps text-[10px] uppercase text-primary font-bold hover:underline">
                Settlement history
              </Link>
            </div>
          </section>
        </div>
      </main>

      {toast && (
        <div className="fixed bottom-6 right-6 z-[60] flex items-center gap-3 bg-inverse-surface text-inverse-on-surface px-4 py-2.5 rounded-2xl shadow-2xl max-w-[calc(100vw-3rem)]">
          <span className="material-symbols-outlined text-primary-fixed">{toast.icon}</span>
          <span className="text-xs font-medium break-words">{toast.message}</span>
        </div>
      )}
    </AppLayout>
  );
}
