import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import AppLayout from "../../components/layout/AppLayout";
import { activityService } from "../../services";

const EMPTY_LIST = [];
const CURRENT_YEAR = new Date().getFullYear();
const REFRESH_INTERVAL_MS = 30_000;
const CATEGORY_COLORS = [
  { dot: "bg-secondary-container", bar: "bg-secondary-container" },
  { dot: "bg-tertiary-container", bar: "bg-tertiary-container" },
  { dot: "bg-primary-container", bar: "bg-primary-container" },
  { dot: "bg-[#fbd38d]", bar: "bg-[#fbd38d]" },
];

const formatMoney = (minorUnits, currency = "INR") =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: /^[A-Z]{3}$/.test(currency || "") ? currency : "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format((Number(minorUnits) || 0) / 100);

const formatTotals = (totals = []) =>
  totals.length
    ? totals.map(({ currency, amount }) => formatMoney(amount, currency)).join(" · ")
    : formatMoney(0);

const getErrorMessage = (error) =>
  error?.response?.data?.error?.message ||
  error?.response?.data?.message ||
  error?.message ||
  "Activity could not be loaded. Please try again.";

const getEventFilter = (item) => {
  if (item.type?.startsWith("expense_")) return "expenses";
  if (item.type?.startsWith("settlement_")) return "settlements";
  return "updates";
};

const getEventPresentation = (item) => {
  if (item.type?.startsWith("expense_")) {
    return {
      label: item.type === "expense_added" ? "Expense added" : item.type === "expense_deleted" ? "Expense removed" : "Expense updated",
      icon: "receipt_long",
      iconTone: "text-secondary",
      iconBackground: "bg-macaron-sky border-macaron-sky-border",
      badgeTone: "bg-macaron-sky border-macaron-sky-border text-[#1d5b94]",
    };
  }
  if (item.type?.startsWith("settlement_")) {
    return {
      label: "Settlement update",
      icon: "payments",
      iconTone: "text-primary",
      iconBackground: "bg-macaron-mint border-macaron-mint-border",
      badgeTone: "bg-macaron-mint border-macaron-mint-border text-primary",
    };
  }
  if (item.type === "group_created" || item.type === "member_added") {
    return {
      label: item.type === "group_created" ? "Group created" : "Member added",
      icon: "groups",
      iconTone: "text-secondary",
      iconBackground: "bg-macaron-lilac border-macaron-lilac-border",
      badgeTone: "bg-macaron-lilac border-macaron-lilac-border text-secondary",
    };
  }
  if (item.type === "member_removed") {
    return {
      label: "Member removed",
      icon: "person_remove",
      iconTone: "text-tertiary",
      iconBackground: "bg-macaron-blush border-macaron-blush-border",
      badgeTone: "bg-macaron-blush border-macaron-blush-border text-tertiary",
    };
  }
  return {
    label: "Group update",
    icon: "edit_note",
    iconTone: "text-[#927014]",
    iconBackground: "bg-macaron-butter border-macaron-butter-border",
    badgeTone: "bg-macaron-butter border-macaron-butter-border text-[#7c5e10]",
  };
};

const formatEventDescription = (item) => {
  const actor = item.userId?.name || "A group member";
  const status = item.description?.match(/status:\s*(\w+)/i)?.[1];

  if (item.type === "expense_added") return `Added by ${actor}`;
  if (item.type === "expense_updated") return `Updated by ${actor}`;
  if (item.type === "expense_deleted") return `Removed by ${actor}`;
  if (item.type?.startsWith("settlement_")) {
    return status
      ? `Settlement status changed to ${status.toLowerCase()}`
      : item.description || `Recorded by ${actor}`;
  }
  if (item.type === "group_created") return `Created by ${actor}`;
  if (item.type === "member_added") return `Added by ${actor}`;
  if (item.type === "member_removed") return `Removed by ${actor}`;
  if (item.type === "group_updated") return `Updated by ${actor}`;
  return item.description || `${actor} updated the group`;
};

const formatTime = (date) => {
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "Time unavailable";
  return new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit" }).format(parsed);
};

const getDayLabel = (date) => {
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "Recent activity";
  const today = new Date();
  if (parsed.toDateString() === today.toDateString()) return "Today";
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  if (parsed.toDateString() === yesterday.toDateString()) return "Yesterday";
  return new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    month: "short",
    day: "numeric",
  }).format(parsed);
};

const getDayDate = (date) =>
  new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(date));

const getInitials = (name = "") =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase() || "?";

const escapeCsv = (value) => `"${String(value ?? "").replaceAll('"', '""')}"`;

export default function Activity() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshError, setRefreshError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState("newest");
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    let active = true;
    let hasLoaded = false;
    let requestPending = false;

    const loadActivity = async (showLoading = false) => {
      if (requestPending) return;
      requestPending = true;
      if (showLoading) setLoading(true);

      try {
        const response = await activityService.overview();
        if (active) {
          setData(response);
          setError("");
          setRefreshError("");
          hasLoaded = true;
        }
      } catch (loadError) {
        if (active) {
          const message = getErrorMessage(loadError);
          if (hasLoaded) setRefreshError(message);
          else {
            setData(null);
            setError(message);
          }
        }
      } finally {
        requestPending = false;
        if (active && showLoading) setLoading(false);
      }
    };

    loadActivity(true);
    const intervalId = window.setInterval(
      () => loadActivity(),
      REFRESH_INTERVAL_MS,
    );

    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, [reloadCount]);

  const items = data?.items || EMPTY_LIST;
  const overview = data?.overview || {};
  const weeklyActivity = overview.weeklyActivity || { currentCount: 0, previousCount: 0, daily: [] };
  const settledThisMonth = overview.settledThisMonth || { count: 0, totalsByCurrency: [] };
  const pendingSettlements = overview.pendingSettlements || { count: 0, totalsByCurrency: [], preview: [] };
  const categories = overview.categories || EMPTY_LIST;
  const contactNudges = overview.contactNudges || EMPTY_LIST;

  const counts = useMemo(
    () => ({
      all: items.length,
      expenses: items.filter((item) => getEventFilter(item) === "expenses").length,
      settlements: items.filter((item) => getEventFilter(item) === "settlements").length,
      updates: items.filter((item) => getEventFilter(item) === "updates").length,
    }),
    [items],
  );

  const filteredItems = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return items
      .filter((item) => filter === "all" || getEventFilter(item) === filter)
      .filter((item) => {
        if (!needle) return true;
        return [
          item.title,
          item.description,
          item.userId?.name,
          item.groupId?.name,
          item.meta?.category,
          item.meta?.notes,
        ]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(needle));
      })
      .sort((a, b) => {
        if (sort === "amount") {
          const currencyOrder = (a.currency || a.groupId?.currency || "INR").localeCompare(
            b.currency || b.groupId?.currency || "INR",
          );
          return currencyOrder || (Number(b.amount) || 0) - (Number(a.amount) || 0);
        }
        if (sort === "group") return (a.groupId?.name || "").localeCompare(b.groupId?.name || "");
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [items, filter, search, sort]);

  const groupedItems = useMemo(() => {
    const groups = new Map();
    filteredItems.forEach((item) => {
      const date = new Date(item.createdAt);
      const key = Number.isNaN(date.getTime()) ? "recent" : date.toDateString();
      if (!groups.has(key)) groups.set(key, { date: item.createdAt, items: [] });
      groups.get(key).items.push(item);
    });
    return [...groups.entries()].map(([key, group]) => ({ key, ...group }));
  }, [filteredItems]);

  const selectedCategoryCurrency = useMemo(() => {
    const countsByCurrency = new Map();
    categories.forEach(({ currency, count }) => {
      countsByCurrency.set(currency, (countsByCurrency.get(currency) || 0) + (count || 0));
    });
    return [...countsByCurrency.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || "INR";
  }, [categories]);

  const categoryRows = useMemo(() => {
    const sameCurrency = categories
      .filter((category) => category.currency === selectedCategoryCurrency)
      .sort((a, b) => b.amount - a.amount);
    if (sameCurrency.length <= 4) return sameCurrency;
    const leading = sameCurrency.slice(0, 3);
    const rest = sameCurrency.slice(3);
    return [
      ...leading,
      {
        category: "Other",
        currency: selectedCategoryCurrency,
        amount: rest.reduce((total, category) => total + category.amount, 0),
        count: rest.reduce((total, category) => total + category.count, 0),
      },
    ];
  }, [categories, selectedCategoryCurrency]);

  const categoryTotal = categoryRows.reduce((total, category) => total + category.amount, 0);
  const weekChangeText = weeklyActivity.previousCount
    ? (() => {
        const change = Math.round(
          ((weeklyActivity.currentCount - weeklyActivity.previousCount) /
            weeklyActivity.previousCount) *
            100,
        );
        if (change > 0) return `Activity pace up ${change}% vs. last week`;
        if (change < 0) return `Activity pace down ${Math.abs(change)}% vs. last week`;
        return "Activity pace unchanged from last week";
      })()
    : weeklyActivity.currentCount
      ? "Activity has picked up this week"
      : "No activity recorded this week";

  const dailyCounts = weeklyActivity.daily || [];
  const maxDailyCount = Math.max(1, ...dailyCounts.map((day) => day.count || 0));
  const pendingPreview = pendingSettlements.preview || [];

  function exportActivity() {
    const rows = [
      ["Date", "Type", "Activity", "Person", "Group", "Amount", "Currency", "Details"],
      ...filteredItems.map((item) => [
        item.createdAt || "",
        getEventPresentation(item).label,
        item.title || "",
        item.userId?.name || "",
        item.groupId?.name || "",
        item.amount == null ? "" : formatMoney(item.amount, item.currency || item.groupId?.currency || "INR"),
        item.currency || item.groupId?.currency || "INR",
        item.description || "",
      ]),
    ];
    const csv = rows.map((row) => row.map(escapeCsv).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "tabsy-activity.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  function reviewPendingSettlements() {
    setFilter("settlements");
    document.getElementById("activity-feed")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <AppLayout>
      <main className="w-full pt-4 pb-16 bg-[#fcfbfe]">
        <div className="max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pt-2">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="inline-flex items-center justify-center px-2.5 py-0.5 rounded-full bg-macaron-butter border border-macaron-butter-border text-[#7c5e10] font-label-caps text-label-caps font-bold">
                  <span className="material-symbols-outlined text-[14px] mr-1">bolt</span>
                  ACTIVITY FEED &amp; LEDGER
                </span>
                <span className="text-on-surface-variant text-body-sm">
                  {loading
                    ? "Syncing activity…"
                    : refreshError
                      ? "Refresh failed · showing last update"
                      : data?.overview?.generatedAt
                        ? `Synced ${formatTime(data.overview.generatedAt)}`
                        : "Activity updated"}
                </span>
              </div>
              <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight font-extrabold">
                Activity Overview
              </h1>
              <p className="font-body-md text-body-md text-on-surface-variant mt-1">
                Activity refreshes automatically every 30 seconds.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="relative flex items-center">
                <span className="material-symbols-outlined absolute left-3.5 text-on-surface-variant text-[18px] pointer-events-none">
                  search
                </span>
                <input
                  aria-label="Filter activity"
                  className="pl-10 pr-4 py-2 rounded-full bg-surface-container-lowest border border-surface-container text-body-sm text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary shadow-sm w-56 md:w-64"
                  placeholder="Filter by note or person..."
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>
              <button
                className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-surface-container-lowest border border-surface-container text-on-surface text-body-sm font-title-md shadow-sm hover:bg-surface-container transition-all"
                onClick={exportActivity}
                type="button"
              >
                <span className="material-symbols-outlined text-[18px]">file_download</span>
                <span>Export</span>
                <span className="material-symbols-outlined text-[16px]">expand_more</span>
              </button>
            </div>
          </div>

          {(error || refreshError) && (
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-macaron-blush-border bg-macaron-blush px-4 py-3 text-sm text-[#7a0c2c]" role="alert">
              <span>
                {error || `Could not refresh activity: ${refreshError}. Showing last loaded data.`}
              </span>
              <button
                className="rounded-full bg-white px-3 py-1.5 font-semibold shadow-sm"
                onClick={() => {
                  setLoading(true);
                  setError("");
                  setRefreshError("");
                  setReloadCount((count) => count + 1);
                }}
                type="button"
              >
                Retry
              </button>
            </div>
          )}

          <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-macaron-sky border border-macaron-sky-border rounded-3xl p-5 shadow-sm flex flex-col justify-between hover:shadow-md transition-all">
              <div className="flex items-center justify-between">
                <span className="font-label-caps text-label-caps uppercase text-[#1d5b94] font-bold tracking-wider">
                  Total Velocity
                </span>
                <div className="w-8 h-8 rounded-2xl bg-white/80 border border-macaron-sky-border flex items-center justify-center text-[#1d5b94]">
                  <span className="material-symbols-outlined text-[18px]">speed</span>
                </div>
              </div>
              <div className="mt-4">
                <div className="flex items-baseline gap-2">
                  <span className="font-display-hero text-headline-lg font-black text-[#0f3c66] tracking-tight">
                    {loading ? "…" : error ? "Unavailable" : weeklyActivity.currentCount}
                  </span>
                  <span className="font-title-md text-body-md text-[#1d5b94] font-semibold">tx / wk</span>
                </div>
                <p className="font-body-sm text-body-sm text-[#3b6d98] mt-1">
                  {error ? "Activity data is unavailable" : weekChangeText}
                </p>
              </div>
              <div className="pt-4 mt-2">
                <div className="h-8 w-full flex items-end gap-1.5" aria-label="Daily activity over the last seven days">
                  {dailyCounts.map((day, index) => {
                    const height = day.count ? Math.max(18, (day.count / maxDailyCount) * 100) : 5;
                    const color = index > 4 ? "bg-[#257cd6]" : index > 2 ? "bg-[#86c0fb]" : "bg-[#b6d8fb]";
                    return (
                      <div
                        key={day.date}
                        className={`flex-1 rounded-t-md ${color}`}
                        style={{ height: `${height}%` }}
                        title={`${day.count} events`}
                      />
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="bg-macaron-mint border border-macaron-mint-border rounded-3xl p-5 shadow-md flex flex-col justify-between hover:shadow-lg transition-all">
              <div className="flex items-center justify-between">
                <span className="font-label-caps text-label-caps uppercase text-primary font-bold tracking-wider">
                  Total Settled
                </span>
                <div className="w-8 h-8 rounded-2xl bg-white/80 border border-macaron-mint-border flex items-center justify-center text-primary">
                  <span className="material-symbols-outlined text-[18px]">verified</span>
                </div>
              </div>
              <div className="mt-4">
                <div className="font-display-hero text-headline-lg font-black text-[#004d34] tracking-tight">
                  {loading ? "…" : error ? "Unavailable" : formatTotals(settledThisMonth.totalsByCurrency)}
                </div>
                <p className="font-body-sm text-body-sm text-[#006c49]/80 mt-1">
                  {error
                    ? "Settlement data is unavailable"
                    : `${settledThisMonth.count} settlement${settledThisMonth.count === 1 ? "" : "s"} completed this month`}
                </p>
              </div>
              <div className="pt-4 mt-2 flex items-center justify-between bg-white/70 border border-macaron-mint-border rounded-2xl px-3.5 py-2">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[18px]">check_circle</span>
                  <span className="font-body-sm text-body-sm text-on-surface font-medium">
                    {error ? "Unavailable" : `${settledThisMonth.count} transactions resolved`}
                  </span>
                </div>
                <span className="font-label-caps text-label-caps font-bold text-primary">
                  {loading ? "…" : error ? "UNAVAILABLE" : `${overview.openDisputes || 0} DISPUTES`}
                </span>
              </div>
            </div>

            <div className="bg-macaron-blush border border-macaron-blush-border rounded-3xl p-5 shadow-sm flex flex-col justify-between hover:shadow-md transition-all">
              <div className="flex items-center justify-between">
                <span className="font-label-caps text-label-caps uppercase text-[#a0153e] font-bold tracking-wider">
                  Pending Settlements
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-white/80 border border-macaron-blush-border text-[#a0153e] text-label-caps font-bold">
                  {loading ? "…" : error ? "UNAVAILABLE" : `${pendingSettlements.count} PENDING`}
                </span>
              </div>
              <div className="mt-4">
                <div className="flex items-baseline gap-2">
                  <span className="font-display-hero text-headline-lg font-black text-[#7a0c2c] tracking-tight">
                    {loading
                      ? "…"
                      : error
                      ? "Unavailable"
                      : `${pendingSettlements.count} ${pendingSettlements.count === 1 ? "Item" : "Items"}`}
                  </span>
                  <span className="font-title-md text-body-md text-[#a0153e] font-semibold">
                    {error ? "settlement data unavailable" : "awaiting completion"}
                  </span>
                </div>
                <p className="font-body-sm text-body-sm text-[#9b3a55] mt-1">
                  {loading
                    ? "Loading settlement data…"
                    : error
                    ? "Settlement data is unavailable"
                    : pendingPreview.length
                    ? `${pendingPreview[0].fromName} → ${pendingPreview[0].toName} · ${pendingPreview[0].groupName}`
                    : "No settlement records need attention"}
                </p>
              </div>
              <div className="pt-4 mt-2 flex items-center justify-between bg-white/70 border border-macaron-blush-border rounded-2xl px-3 py-2">
                <span className="font-body-sm text-body-sm text-[#7a0c2c] font-medium">
                  Pending total: <strong>{loading ? "…" : error ? "Unavailable" : formatTotals(pendingSettlements.totalsByCurrency)}</strong>
                </span>
                <button
                  className="px-3 py-1 rounded-xl bg-[#bc0b3b] text-white text-body-sm font-title-md shadow-sm hover:opacity-90 transition-opacity disabled:cursor-not-allowed disabled:opacity-50"
                  disabled={loading || Boolean(error) || !pendingSettlements.count}
                  onClick={reviewPendingSettlements}
                  type="button"
                >
                  Review
                </button>
              </div>
            </div>
          </section>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-surface-container pb-4">
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
              {[
                { key: "all", label: "All Activity" },
                { key: "expenses", label: "Expenses" },
                { key: "settlements", label: "Settlements" },
                { key: "updates", label: "Updates" },
              ].map((option) => (
                <button
                  key={option.key}
                  type="button"
                  onClick={() => setFilter(option.key)}
                  aria-pressed={filter === option.key}
                  className={`filter-pill flex items-center gap-1.5 px-4 py-2 rounded-2xl font-title-md text-body-sm border shadow-sm transition-all ${
                    filter === option.key
                      ? "bg-surface-container-highest text-on-surface border-surface-container-high"
                      : "bg-surface-container-lowest text-on-surface-variant hover:text-on-surface border-surface-container"
                  }`}
                >
                  <span>{option.label}</span>
                  <span className="px-2 py-0.5 rounded-full bg-surface-container text-label-caps font-bold">
                    {counts[option.key]}
                  </span>
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2 self-end sm:self-auto">
              <label className="font-body-sm text-body-sm text-on-surface-variant" htmlFor="activity-sort">
                Sort by:
              </label>
              <div className="relative">
                <select
                  className="appearance-none bg-surface-container-lowest border border-surface-container text-body-sm font-title-md text-on-surface py-1.5 pl-3.5 pr-8 rounded-xl shadow-sm focus:outline-none focus:border-primary cursor-pointer"
                  id="activity-sort"
                  onChange={(event) => setSort(event.target.value)}
                  value={sort}
                >
                  <option value="newest">Newest First</option>
                  <option value="amount">Highest Amount</option>
                  <option value="group">Tab / Group</option>
                </select>
                <span className="material-symbols-outlined text-[18px] text-on-surface-variant absolute right-2.5 top-2 pointer-events-none">
                  unfold_more
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 flex flex-col gap-6" id="activity-feed">
              {loading ? (
                <div className="bg-surface-container-lowest border border-surface-container rounded-3xl p-8 text-center text-on-surface-variant">
                  <span className="material-symbols-outlined text-[28px]">hourglass_empty</span>
                  <p className="mt-2 text-sm">Loading your shared activity…</p>
                </div>
              ) : error ? (
                <div className="bg-surface-container-lowest border border-surface-container rounded-3xl p-8 text-center shadow-sm">
                  <span className="material-symbols-outlined text-[32px] text-tertiary">error</span>
                  <h2 className="mt-2 font-title-md text-title-md font-bold text-on-surface">Activity is unavailable</h2>
                  <p className="mt-1 text-body-sm text-on-surface-variant">{error}</p>
                </div>
              ) : groupedItems.length ? (
                groupedItems.map((day) => (
                  <section className="flex flex-col gap-4" key={day.key}>
                    <div className="flex items-center justify-between px-1">
                      <div className="flex items-center gap-2.5">
                        <span className="font-title-md text-title-md text-on-surface font-extrabold">
                          {getDayLabel(day.date)}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-macaron-mint border border-macaron-mint-border text-primary font-label-caps text-label-caps font-bold uppercase">
                          {day.items.length} {day.items.length === 1 ? "Event" : "Events"}
                        </span>
                      </div>
                      <span className="font-body-sm text-body-sm text-on-surface-variant">
                        {getDayDate(day.date)}
                      </span>
                    </div>
                    {day.items.map((item) => {
                      const presentation = getEventPresentation(item);
                      const actor = item.userId;
                      const group = item.groupId;
                      return (
                        <article
                          className="bg-surface-container-lowest border border-surface-container rounded-3xl p-5 shadow-sm flex flex-col gap-4"
                          key={item._id}
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex min-w-0 items-start gap-3.5">
                              <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center flex-shrink-0 ${presentation.iconBackground} ${presentation.iconTone}`}>
                                <span className="material-symbols-outlined text-[24px]">{presentation.icon}</span>
                              </div>
                              <div className="flex min-w-0 flex-col">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-title-md text-title-md text-on-surface font-bold">
                                    {actor?.name || "Group activity"}
                                  </span>
                                  <span className={`px-2.5 py-0.5 rounded-full border font-label-caps text-label-caps uppercase ${presentation.badgeTone}`}>
                                    {presentation.label}
                                  </span>
                                </div>
                                <h2 className="mt-1 break-words font-headline-sm text-title-md text-on-surface font-bold">
                                  {item.title || presentation.label}
                                </h2>
                                <p className="font-body-md text-body-md text-on-surface-variant">
                                  {formatEventDescription(item)}
                                </p>
                                <div className="flex flex-wrap items-center gap-3 mt-2">
                                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-surface-container-low text-body-sm text-on-surface font-medium border border-surface-container">
                                    <span className="text-base leading-none">{group?.icon || "🧾"}</span>
                                    {group?.name || "Shared activity"}
                                  </span>
                                  {item.meta?.category && (
                                    <span className="text-body-sm text-on-surface-variant">{item.meta.category}</span>
                                  )}
                                  <span className="text-on-surface-variant text-body-sm flex items-center gap-1">
                                    <span className="material-symbols-outlined text-body-md">schedule</span>
                                    {formatTime(item.createdAt)}
                                  </span>
                                </div>
                              </div>
                            </div>
                            <div className="text-right flex-shrink-0">
                              {item.amount == null ? (
                                <span className="font-label-caps text-label-caps text-on-surface-variant uppercase">
                                  Update
                                </span>
                              ) : (
                                <span className="font-numeric-balance-lg text-numeric-balance-lg text-on-surface font-extrabold">
                                  {formatMoney(item.amount, item.currency || group?.currency || "INR")}
                                </span>
                              )}
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </section>
                ))
              ) : (
                <div className="bg-surface-container-lowest border border-surface-container rounded-3xl p-8 text-center shadow-sm">
                  <span className="material-symbols-outlined text-[32px] text-on-surface-variant">
                    {items.length ? "search_off" : "timeline"}
                  </span>
                  <h2 className="mt-2 font-title-md text-title-md font-bold text-on-surface">
                    {items.length ? "No activity matches these filters" : "No shared activity yet"}
                  </h2>
                  <p className="mt-1 text-body-sm text-on-surface-variant">
                    {items.length
                      ? "Try another search or view all activity."
                      : "New expenses, settlements, and group updates will appear here."}
                  </p>
                  {items.length > 0 && (
                    <button
                      className="mt-3 rounded-lg px-3 py-2 text-xs font-semibold text-primary hover:bg-primary-fixed/30"
                      onClick={() => {
                        setFilter("all");
                        setSearch("");
                      }}
                      type="button"
                    >
                      Clear filters
                    </button>
                  )}
                </div>
              )}
            </div>

            <aside className="lg:col-span-4 flex flex-col gap-6 sticky top-24">
              <div className="flex items-center justify-between px-1">
                <span className="font-title-md text-title-md text-on-surface font-extrabold">Activity Rhythm</span>
                <span className="font-label-caps text-label-caps text-primary uppercase font-bold">This Week</span>
              </div>

              <section className="bg-surface-container-lowest border border-surface-container rounded-3xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-wider">
                    Average Settlement Turnaround
                  </span>
                  <div className="w-8 h-8 rounded-2xl bg-macaron-butter border border-macaron-butter-border flex items-center justify-center text-[#927014]">
                    <span className="material-symbols-outlined text-[18px]">bolt</span>
                  </div>
                </div>
                <div>
                  <div className="flex items-baseline gap-2">
                    <span className="font-display-hero text-headline-lg font-black text-on-surface tracking-tight">
                      {loading
                        ? "…"
                        : error
                        ? "Unavailable"
                        : overview.averageTurnaroundMinutes == null
                        ? "0"
                        : Number(overview.averageTurnaroundMinutes).toFixed(1)}
                    </span>
                    <span className="font-headline-sm text-title-md text-secondary font-bold">mins</span>
                  </div>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                    {loading
                      ? "Loading settlement metrics…"
                      : error
                      ? "Settlement data is unavailable."
                      : overview.turnaroundCount
                      ? `Average time across ${overview.turnaroundCount} completed settlement${overview.turnaroundCount === 1 ? "" : "s"} this week.`
                      : "No completed settlements this week."}
                  </p>
                </div>
                <div className="bg-macaron-mint border border-macaron-mint-border rounded-2xl p-2.5 flex items-center gap-2 text-body-sm">
                  <span className="material-symbols-outlined text-primary text-[18px]">trending_up</span>
                  <span className="font-body-sm text-body-sm text-on-surface">
                    <strong className="font-bold text-primary">{loading ? "…" : error ? "Unavailable" : overview.turnaroundCount || 0}</strong> completed this week
                  </span>
                </div>
              </section>

              <section className="bg-surface-container-lowest border border-surface-container rounded-3xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <span className="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-wider">
                    Expense Categories · {selectedCategoryCurrency}
                  </span>
                  <span className="font-body-sm text-body-sm font-bold text-on-surface">
                    {loading ? "…" : error ? "Unavailable" : `${formatMoney(categoryTotal, selectedCategoryCurrency)} total`}
                  </span>
                </div>
                <div className="w-full h-3 rounded-full overflow-hidden flex bg-surface-container gap-0.5">
                  {categoryRows.map((category, index) => (
                    <div
                      className={`h-full ${CATEGORY_COLORS[index % CATEGORY_COLORS.length].bar}`}
                      key={`${category.currency}:${category.category}`}
                      style={{
                        width: `${categoryTotal ? (category.amount / categoryTotal) * 100 : 0}%`,
                      }}
                      title={`${category.category}: ${formatMoney(category.amount, category.currency)}`}
                    />
                  ))}
                </div>
                {loading ? (
                  <p className="text-body-sm text-on-surface-variant">Loading expense categories…</p>
                ) : error ? (
                  <p className="text-body-sm text-on-surface-variant">Category data is unavailable.</p>
                ) : categoryRows.length ? (
                  <div className="grid grid-cols-2 gap-2.5 pt-1 text-body-sm">
                    {categoryRows.map((category, index) => (
                      <div className="flex items-center gap-2" key={`${category.currency}:${category.category}:legend`}>
                        <span className={`w-2.5 h-2.5 rounded-full ${CATEGORY_COLORS[index % CATEGORY_COLORS.length].dot}`} />
                        <span className="text-on-surface font-medium truncate">{category.category}</span>
                        <span className="text-on-surface-variant ml-auto font-label-caps">
                          {categoryTotal ? Math.round((category.amount / categoryTotal) * 100) : 0}%
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-body-sm text-on-surface-variant">
                    Category totals will appear after expenses are recorded.
                  </p>
                )}
              </section>

              <section className="bg-surface-container-lowest border border-surface-container rounded-3xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-wider block">
                      Quick Contact Nudges
                    </span>
                    <span className="font-body-sm text-body-sm text-on-surface font-semibold">
                      {loading
                        ? "Loading balances…"
                        : error
                        ? "Contact balances are unavailable"
                        : `${overview.contactNudgeCount || 0} contacts have unsettled shares`}
                    </span>
                  </div>
                  <div className="w-8 h-8 rounded-2xl bg-macaron-blush border border-macaron-blush-border flex items-center justify-center text-tertiary">
                    <span className="material-symbols-outlined text-[18px]">notifications_active</span>
                  </div>
                </div>
                {loading ? (
                  <p className="rounded-2xl bg-surface-container-low p-3 text-body-sm text-on-surface-variant">
                    Loading outstanding balances…
                  </p>
                ) : error ? (
                  <p className="rounded-2xl bg-surface-container-low p-3 text-body-sm text-on-surface-variant">
                    Contact balances are unavailable.
                  </p>
                ) : contactNudges.length ? (
                  <div className="flex flex-col gap-3">
                    {contactNudges.slice(0, 2).map((contact) => (
                      <div
                        className="flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-surface-container-low border border-surface-container"
                        key={contact.id}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="w-9 h-9 rounded-full border border-outline-variant/40 bg-white flex items-center justify-center text-lg">
                            {contact.avatarEmoji || getInitials(contact.name)}
                          </div>
                          <div className="min-w-0">
                            <span className="font-title-md text-body-md text-on-surface font-bold block leading-tight truncate">
                              {contact.name}
                            </span>
                            <span className={`text-body-sm font-semibold ${contact.direction === "owes_you" ? "text-tertiary" : "text-secondary"}`}>
                              {contact.direction === "owes_you" ? "owes you" : "you owe"}{" "}
                              {formatMoney(contact.amount, contact.currency)}
                            </span>
                            <span className="block truncate text-[11px] text-on-surface-variant">
                              {contact.groupCount === 1
                                ? contact.groupName
                                : `Across ${contact.groupCount} shared groups`}
                            </span>
                          </div>
                        </div>
                        <Link
                          className="shrink-0 rounded-xl bg-white px-3 py-1.5 text-body-sm font-title-md text-on-surface border border-surface-container shadow-xs transition-all hover:bg-surface-container"
                          to="/balances"
                        >
                          View
                        </Link>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="rounded-2xl bg-surface-container-low p-3 text-body-sm text-on-surface-variant">
                    No outstanding shares need a reminder.
                  </p>
                )}
              </section>

              <section className="bg-macaron-mint/40 border border-macaron-mint-border rounded-3xl p-5 flex flex-col gap-2.5">
                <div className="flex items-center gap-2 text-on-surface font-title-md text-body-md">
                  <span className="material-symbols-outlined text-primary text-[20px]">mark_email_read</span>
                  <span className="font-bold">Activity Summary</span>
                </div>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  {loading
                    ? "Loading activity across your groups…"
                    : error
                    ? "Activity summary is unavailable."
                    : overview.activeGroupCount
                    ? `${items.length} activity records across ${overview.activeGroupCount} shared groups.`
                    : "Activity from your shared groups will appear here."}
                </p>
                <Link
                  className="font-title-md text-body-sm text-primary hover:underline flex items-center gap-1 mt-1 font-semibold"
                  to="/groups"
                >
                  View shared groups
                  <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                </Link>
              </section>
            </aside>
          </div>
        </div>
      </main>

      <footer className="w-full bg-[#f6f5fb] border-t border-surface-container mt-12">
        <div className="max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-6 h-6 rounded-lg bg-primary flex items-center justify-center text-white">
              <span className="material-symbols-outlined text-body-md">receipt_long</span>
            </div>
            <span className="font-title-md text-body-md text-on-surface font-bold">Tabsy</span>
            <span className="font-body-sm text-body-sm text-on-surface-variant ml-2">
              © {CURRENT_YEAR} All tabs settled effortlessly.
            </span>
          </div>
          <div className="flex items-center gap-6">
            <Link className="font-body-sm text-body-sm text-on-surface-variant hover:text-on-surface transition-colors" to="/dashboard">
              Overview
            </Link>
            <Link className="font-body-sm text-body-sm text-on-surface-variant hover:text-on-surface transition-colors" to="/balances">
              Group Balances
            </Link>
            <a className="font-body-sm text-body-sm text-on-surface-variant hover:text-on-surface transition-colors" href="#">
              Settings
            </a>
          </div>
        </div>
      </footer>
    </AppLayout>
  );
}
