import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AppLayout from "../../components/layout/AppLayout";
import GroupHeader from "../../components/layout/GroupHeader";
import { useAuth } from "../../context/AuthContext";
import { groupService } from "../../services";

const HIGH_AMOUNT = 830000;
const CATEGORY_STYLES = [
  { color: "bg-secondary-fixed", bar: "bg-secondary-container" },
  { color: "bg-primary-fixed", bar: "bg-primary-container" },
  { color: "bg-tertiary-fixed", bar: "bg-tertiary-container" },
  { color: "bg-surface-container-high", bar: "bg-surface-container-highest" },
];
const PARTICIPANT_STYLES = [
  "bg-primary-container text-on-primary-container",
  "bg-secondary-fixed text-on-secondary-fixed",
  "bg-tertiary-fixed text-on-tertiary-fixed",
  "bg-surface-container-high text-on-surface",
];

const getId = (value) => String(value?._id || value?.id || value || "");
const getCurrency = (value) => String(value || "INR").toUpperCase();

const formatMoney = (amount, currency = "INR") => {
  const major = (Number(amount) || 0) / 100;
  try {
    return major.toLocaleString("en-IN", {
      style: "currency",
      currency: getCurrency(currency),
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  } catch {
    return `${getCurrency(currency)} ${major.toFixed(2)}`;
  }
};

const sumByCurrency = (entries, getAmount) => {
  const totals = new Map();
  entries.forEach((entry) => {
    const currency = getCurrency(entry.currency);
    const amount = Number(getAmount(entry)) || 0;
    totals.set(currency, (totals.get(currency) || 0) + amount);
  });
  return [...totals.entries()]
    .map(([currency, amount]) => ({ currency, amount }))
    .sort((a, b) => a.currency.localeCompare(b.currency));
};

const formatCurrencyTotals = (totals, fallbackCurrency = "INR", signed = false) => {
  if (!totals.length) return formatMoney(0, fallbackCurrency);
  return totals
    .map(({ currency, amount }) => {
      const sign = signed && amount > 0 ? "+" : signed && amount < 0 ? "−" : "";
      return `${sign}${formatMoney(Math.abs(amount), currency)}`;
    })
    .join(" · ");
};

const getCategoryStyle = (category) => {
  const value = String(category || "").toLowerCase();
  if (value.includes("lodg")) return { ...CATEGORY_STYLES[0], icon: "villa" };
  if (value.includes("transit") || value.includes("travel")) {
    return { ...CATEGORY_STYLES[3], icon: "directions_car" };
  }
  if (value.includes("dining") || value.includes("food")) {
    return { ...CATEGORY_STYLES[2], icon: "restaurant" };
  }
  if (value.includes("activity") || value.includes("entertain")) {
    return { ...CATEGORY_STYLES[1], icon: "sports_esports" };
  }
  return { ...CATEGORY_STYLES[1], icon: "receipt_long" };
};

const getInitials = (name = "") =>
  String(name || "")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] || "")
    .join("")
    .toUpperCase() || "?";

const formatDateTime = (value) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Date unavailable"
    : date.toLocaleString(undefined, {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      });
};

const formatDay = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  if (date.toDateString() === today.toDateString()) return "Today";
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
  return date.toLocaleDateString(undefined, {
    weekday: "long",
    month: "short",
    day: "numeric",
  });
};

const loadAllExpenses = async (groupId) => {
  const expenses = [];
  let page = 1;
  let totalPages = 1;

  while (page <= totalPages) {
    const result = await groupService.expenses(groupId, { page, limit: 100 });
    expenses.push(...(result?.expenses || []));
    totalPages = result?.pagination?.totalPages || 1;
    page += 1;
  }

  return expenses;
};

const downloadFile = (filename, contents, type) => {
  const url = URL.createObjectURL(new Blob([contents], { type }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
};

const escapeCsv = (value) => `"${String(value ?? "").replaceAll('"', '""')}"`;

export default function GroupActivity() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const groupId = location.state?.groupId;
  const [group, setGroup] = useState(null);
  const [members, setMembers] = useState([]);
  const [activities, setActivities] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedReceipt, setSelectedReceipt] = useState(null);
  const [feedFilter, setFeedFilter] = useState("expenses");

  useEffect(() => {
    if (!groupId) {
      navigate("/groups");
      return undefined;
    }

    let active = true;
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const [loadedGroup, loadedMembers, activityData, loadedExpenses] =
          await Promise.all([
            groupService.get(groupId),
            groupService.members(groupId),
            groupService.activity(groupId),
            loadAllExpenses(groupId),
          ]);
        if (!active) return;
        setGroup(loadedGroup);
        setMembers(loadedMembers || []);
        setActivities(activityData?.items || []);
        setExpenses(loadedExpenses);
      } catch (loadError) {
        if (active) {
          setError(
            loadError?.response?.data?.error?.message ||
              "Failed to load group activity",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [groupId, navigate]);

  const currency = getCurrency(group?.currency);
  const isHighAmount = (item) =>
    item.currency === currency && item.amount >= HIGH_AMOUNT;
  const currentUserId = getId(user?._id || user?.id);
  const expensesById = useMemo(
    () => new Map(expenses.map((expense) => [getId(expense._id), expense])),
    [expenses],
  );

  const timelineItems = useMemo(() => {
    const linkedExpenseIds = new Set();
    const items = activities.map((activity) => {
      const expenseId = getId(activity.meta?.expenseId);
      const expense = expenseId ? expensesById.get(expenseId) : null;
      if (expenseId && expense) linkedExpenseIds.add(expenseId);
      const isExpense = activity.type?.startsWith("expense_");
      const payerName = expense?.paidBy?.name || "Group member";
      const share = expense?.participants?.find(
        (participant) => getId(participant.userId) === currentUserId,
      );
      const isPayer = getId(expense?.paidBy) === currentUserId;
      const isInSplit = !!share || isPayer;
      const impact = expense
        ? isPayer
          ? expense.amount - (share?.amount || 0)
          : -(share?.amount || 0)
        : null;
      const categoryStyle = getCategoryStyle(expense?.category);
      const notes = expense?.notes || "";
      const description = expense
        ? `${payerName} paid • ${expense.splitMode || "equal"} split${notes ? ` • ${notes}` : ""}`
        : activity.description || activity.userId?.name || "Group activity";
      const hasReceipt = !!(expense?.receipt?.url || expense?.receipt?.filename);

      return {
        id: getId(activity._id),
        type: activity.type || "group_updated",
        title: expense?.title || activity.title,
        desc: description,
        searchText: `${activity.title || ""} ${activity.description || ""} ${notes} ${expense?.category || ""}`,
        amount: Number(activity.amount ?? expense?.amount) || 0,
        currency: getCurrency(activity.currency || expense?.currency || group?.currency),
        createdAt: activity.createdAt,
        actorName: activity.userId?.name || payerName,
        category: expense?.category || "",
        splitMode: expense?.splitMode || "",
        icon: categoryStyle.icon,
        iconColor: `${categoryStyle.color} text-on-surface`,
        impact,
        isInSplit,
        hasReceipt,
        missingReceipt: !!expense && !hasReceipt,
        receipt: expense?.receipt || null,
        expenseId: expense ? getId(expense._id) : "",
        members: (expense?.participants || [])
          .map((participant) => {
            const member = members.find(
              (candidate) => candidate.id === getId(participant.userId),
            );
            return member?.name ? getInitials(member.name) : null;
          })
          .filter(Boolean)
          .slice(0, 4),
        feedType: isExpense
          ? "expenses"
          : activity.type?.startsWith("settlement")
            ? "settles"
            : "audit",
      };
    });

    expenses.forEach((expense) => {
      const id = getId(expense._id);
      if (linkedExpenseIds.has(id)) return;
      const paidById = getId(expense.paidBy);
      const paidBy = members.find((member) => member.id === paidById);
      const share = expense.participants?.find(
        (participant) => getId(participant.userId) === currentUserId,
      );
      const isPayer = paidById === currentUserId;
      const categoryStyle = getCategoryStyle(expense.category);
      const hasReceipt = !!(expense.receipt?.url || expense.receipt?.filename);
      items.push({
        id: `expense-${id}`,
        type: "expense_added",
        title: expense.title,
        desc: `${paidBy?.name || expense.paidBy?.name || "Group member"} paid • ${expense.splitMode || "equal"} split${expense.notes ? ` • ${expense.notes}` : ""}`,
        searchText: `${expense.title || ""} ${expense.notes || ""} ${expense.category || ""} ${paidBy?.name || ""}`,
        amount: Number(expense.amount) || 0,
        currency: getCurrency(expense.currency || group?.currency),
        createdAt: expense.createdAt || expense.expenseDate,
        actorName: paidBy?.name || expense.paidBy?.name || "Group member",
        category: expense.category || "",
        splitMode: expense.splitMode || "",
        icon: categoryStyle.icon,
        iconColor: `${categoryStyle.color} text-on-surface`,
        impact: isPayer
          ? expense.amount - (share?.amount || 0)
          : -(share?.amount || 0),
        isInSplit: !!share || isPayer,
        hasReceipt,
        missingReceipt: !hasReceipt,
        receipt: expense.receipt || null,
        expenseId: id,
        members: (expense.participants || [])
          .map((participant) => {
            const member = members.find(
              (candidate) => candidate.id === getId(participant.userId),
            );
            return member?.name ? getInitials(member.name) : null;
          })
          .filter(Boolean)
          .slice(0, 4),
        feedType: "expenses",
      });
    });

    return items.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  }, [activities, currentUserId, expenses, expensesById, group?.currency, members]);

  const totalByCurrency = useMemo(
    () => sumByCurrency(expenses, (expense) => expense.amount),
    [expenses],
  );
  const paidByCurrency = useMemo(
    () =>
      sumByCurrency(
        expenses.filter((expense) => getId(expense.paidBy) === currentUserId),
        (expense) => expense.amount,
      ),
    [currentUserId, expenses],
  );
  const consumedByCurrency = useMemo(() => {
    const shares = [];
    expenses.forEach((expense) => {
      expense.participants?.forEach((participant) => {
        if (getId(participant.userId) === currentUserId) {
          shares.push({ currency: expense.currency, amount: participant.amount });
        }
      });
    });
    return sumByCurrency(shares, (share) => share.amount);
  }, [currentUserId, expenses]);
  const netByCurrency = useMemo(() => {
    const net = new Map();
    paidByCurrency.forEach(({ currency: code, amount }) => net.set(code, amount));
    consumedByCurrency.forEach(({ currency: code, amount }) => {
      net.set(code, (net.get(code) || 0) - amount);
    });
    return [...net.entries()]
      .map(([code, amount]) => ({ currency: code, amount }))
      .filter(({ amount }) => amount !== 0)
      .sort((a, b) => a.currency.localeCompare(b.currency));
  }, [consumedByCurrency, paidByCurrency]);

  const categoryGroups = useMemo(() => {
    const grouped = new Map();
    expenses.forEach((expense) => {
      const code = getCurrency(expense.currency || group?.currency);
      const label = String(expense.category || "Other").trim() || "Other";
      const key = `${code}:${label}`;
      const category = grouped.get(key) || {
        id: key,
        currency: code,
        label,
        amount: 0,
        count: 0,
      };
      category.amount += Number(expense.amount) || 0;
      category.count += 1;
      grouped.set(key, category);
    });
    const categories = [...grouped.values()];
    const totals = new Map();
    categories.forEach(({ currency: code, amount }) => {
      totals.set(code, (totals.get(code) || 0) + amount);
    });
    const byCurrency = new Map();
    categories.forEach((category) => {
      const style = getCategoryStyle(category.label);
      const rows = byCurrency.get(category.currency) || [];
      rows.push({
        ...category,
        ...style,
        pct: totals.get(category.currency)
          ? (category.amount / totals.get(category.currency)) * 100
          : 0,
      });
      byCurrency.set(category.currency, rows);
    });
    return [...byCurrency.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([code, rows]) => ({
        currency: code,
        rows: rows.sort((a, b) => b.amount - a.amount),
      }));
  }, [expenses, group?.currency]);

  const participantStats = useMemo(
    () =>
      members.map((member, index) => {
        const memberId = member.id;
        const actions = activities.filter(
          (activity) => getId(activity.userId) === memberId,
        ).length;
        const fronted = sumByCurrency(
          expenses.filter((expense) => getId(expense.paidBy) === memberId),
          (expense) => expense.amount,
        );
        return {
          ...member,
          actions,
          fronted,
          highlight: memberId === currentUserId,
          avatar: PARTICIPANT_STYLES[index % PARTICIPANT_STYLES.length],
        };
      }),
    [activities, currentUserId, expenses, members],
  );

  const receiptExpenses = useMemo(
    () =>
      expenses
        .filter((expense) => expense.receipt?.url || expense.receipt?.filename)
        .sort(
          (a, b) =>
            new Date(b.createdAt || b.expenseDate).getTime() -
            new Date(a.createdAt || a.expenseDate).getTime(),
        ),
    [expenses],
  );
  const missingReceiptExpenses = useMemo(
    () => expenses.filter((expense) => !expense.receipt?.url && !expense.receipt?.filename),
    [expenses],
  );
  const receiptCoverage = expenses.length
    ? Math.round((receiptExpenses.length / expenses.length) * 100)
    : 0;
  const activeDays = new Set(
    expenses.map((expense) => {
      const date = new Date(expense.expenseDate || expense.createdAt);
      return Number.isNaN(date.getTime()) ? null : date.toDateString();
    }).filter(Boolean),
  ).size;
  function handleFilterClick(f) {
    setFilter(f);
    if (f === "all") setFeedFilter("all");
  }

  function handleFeedFilterClick(f) {
    setFeedFilter(f);
  }

  const filteredItems = timelineItems.filter((item) => {
    const needle = searchQuery.trim().toLowerCase();
    if (
      needle &&
      !`${item.title} ${item.desc} ${item.searchText} ${item.actorName}`
        .toLowerCase()
        .includes(needle)
    ) {
      return false;
    }
    if (feedFilter !== "all" && item.feedType !== feedFilter) return false;
    if (filter === "high") return isHighAmount(item);
    if (filter === "review") return item.missingReceipt;
    if (filter === "withReceipt") return item.hasReceipt;
    return true;
  });

  const groupedItems = useMemo(() => {
    const groups = new Map();
    filteredItems.forEach((item) => {
      const date = new Date(item.createdAt);
      const key = Number.isNaN(date.getTime()) ? "unknown-date" : date.toDateString();
      const groupItems = groups.get(key) || {
        id: key,
        dateLabel: formatDay(item.createdAt),
        subLabel: "",
        items: [],
      };
      groupItems.items.push(item);
      groups.set(key, groupItems);
    });
    return [...groups.values()].map((itemGroup) => ({
      ...itemGroup,
      subLabel: `${itemGroup.items.length} ${itemGroup.items.length === 1 ? "event" : "events"}`,
    }));
  }, [filteredItems]);

  const feedCounts = {
    expenses: timelineItems.filter((item) => item.feedType === "expenses").length,
    settles: timelineItems.filter((item) => item.feedType === "settles").length,
    audit: timelineItems.filter((item) => item.feedType === "audit").length,
  };
  const highCount = timelineItems.filter(isHighAmount).length;
  const latestActivity = timelineItems[0]?.createdAt;
  const primaryTotal = totalByCurrency.find((entry) => entry.currency === currency)?.amount || 0;
  const primaryConsumed =
    consumedByCurrency.find((entry) => entry.currency === currency)?.amount || 0;
  const consumedPercent = primaryTotal
    ? Math.min(100, Math.round((primaryConsumed / primaryTotal) * 100))
    : 0;

  function exportActivity(format) {
    if (format === "JSON") {
      downloadFile(
        "group-activity.json",
        JSON.stringify({ group, activities: timelineItems }, null, 2),
        "application/json",
      );
      return;
    }
    const rows = [
      ["Date", "Type", "Activity", "Person", "Amount", "Currency", "Details"],
      ...timelineItems.map((item) => [
        item.createdAt || "",
        item.type,
        item.title,
        item.actorName,
        item.amount,
        item.currency,
        item.desc,
      ]),
    ];
    downloadFile(
      "group-activity.csv",
      rows.map((row) => row.map(escapeCsv).join(",")).join("\r\n"),
      "text/csv;charset=utf-8",
    );
  }

  if (!groupId) return null;
  if (loading) {
    return (
      <AppLayout>
        <main className="w-full pt-4 bg-[#FAF8F5] min-h-screen">
          <div className="max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center text-on-surface-variant">
            Loading group activity…
          </div>
        </main>
      </AppLayout>
    );
  }
  if (error) {
    return (
      <AppLayout>
        <main className="w-full pt-4 bg-[#FAF8F5] min-h-screen">
          <div className="max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
              {error}
            </div>
          </div>
        </main>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="bg-[#FAF8F5] font-body-md text-on-surface antialiased selection:bg-primary-fixed selection:text-on-primary-fixed">
        <main className="w-full pt-0 pb-24 bg-[#FAF8F5] min-h-screen">
          <div className="max-w-[1536px] w-full mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-6">
            {/* Header */}
            <GroupHeader
              title={group?.name || "Group activity"}
              subtitle={group?.description || `${members.length} members • ${timelineItems.length} activity records`}
              icon="groups"
              iconLabel={group?.category || "Group"}
              dateLabel={
                group?.startDate || group?.endDate
                  ? [group.startDate, group.endDate]
                      .filter(Boolean)
                      .map((date) =>
                        new Date(date).toLocaleDateString(undefined, {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        }),
                      )
                      .join(" – ")
                  : null
              }
              locationLabel={group?.location || null}
              breadcrumbs={[
                { label: "Groups", to: "/groups", icon: "grid_view" },
                { label: group?.name || "Group", to: "#" },
              ]}
              currentLabel="Group Activity"
              actions={
                <>
                  <Link className="group/btn relative inline-flex items-center gap-0 px-2.5 py-2 text-on-surface font-title-md text-title-md hover:bg-surface-container-lowest rounded-lg transition-all duration-300 ease-out overflow-hidden" to="/group-expenses" state={{ groupId }}>
                    <span className="material-symbols-outlined text-[18px] text-on-surface-variant group-hover/btn:text-secondary transition-colors shrink-0">
                      receipt_long
                    </span>
                    <span className="max-w-0 group-hover/btn:max-w-[120px] group-hover/btn:ml-2 overflow-hidden whitespace-nowrap transition-all duration-300 ease-out opacity-0 group-hover/btn:opacity-100">
                      View Expenses
                    </span>
                  </Link>
                  <div className="w-px h-5 bg-outline-variant/40 shrink-0 transition-all duration-300 group-hover/actions:bg-transparent" />
                  <button
                    className="group/btn inline-flex items-center gap-0 px-2.5 py-2 bg-primary-container text-on-primary-container font-title-md text-title-md hover:opacity-95 rounded-lg transition-all duration-300 ease-out overflow-hidden"
                    onClick={() => exportActivity("CSV")}
                    type="button"
                  >
                    <span className="material-symbols-outlined text-[18px] shrink-0">
                      ios_share
                    </span>
                    <span className="max-w-0 group-hover/btn:max-w-[140px] group-hover/btn:ml-2 overflow-hidden whitespace-nowrap transition-all duration-300 ease-out opacity-0 group-hover/btn:opacity-100">
                      Export Activity
                    </span>
                  </button>
                </>
              }
            />

            {/* Top Bento Ribbon */}
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-sm">
              {/* Bento 1: Total Volume */}
              <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm flex flex-col justify-between relative overflow-hidden group hover:shadow-md transition-shadow border border-outline-variant/40">
                <div className="flex items-center justify-between">
                  <span className="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-wider">
                    Total Group Volume
                  </span>
                  <div className="w-7 h-7 rounded-lg bg-surface-container-high text-on-surface flex items-center justify-center">
                    <span className="material-symbols-outlined text-[16px]">payments</span>
                  </div>
                </div>
                <div className="my-space-sm">
                  <div className="font-numeric-balance-lg text-numeric-balance-lg text-on-surface tracking-tight">
                    {formatCurrencyTotals(totalByCurrency, currency)}
                  </div>
                  <div className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                    {expenses.length} active expenses across {activeDays} {activeDays === 1 ? "day" : "days"}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 pt-space-xs">
                  <span className="w-2 h-2 rounded-full bg-primary-container" />
                  <span className="font-body-sm text-body-sm text-primary font-medium">
                    {categoryGroups.reduce((count, item) => count + item.rows.length, 0)} categories recorded
                  </span>
                </div>
              </div>

              {/* Bento 2: Personal Impact */}
              <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow border border-outline-variant/40">
                <div className="flex items-center justify-between">
                  <span className="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-wider">
                    Your Personal Impact
                  </span>
                  <span className="px-space-xs py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed-variant font-label-caps text-label-caps">
                    NET POSITION
                  </span>
                </div>
                <div className="my-space-sm">
                  <div className="font-numeric-balance-lg text-numeric-balance-lg text-primary tracking-tight">
                    {formatCurrencyTotals(netByCurrency, currency, true)}
                  </div>
                  <div className="flex items-center gap-space-xs font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                    <span>Fronted: {formatCurrencyTotals(paidByCurrency, currency)}</span>
                    <span className="text-outline-variant">•</span>
                    <span>Consumed: {formatCurrencyTotals(consumedByCurrency, currency)}</span>
                  </div>
                </div>
                <div className="w-full bg-surface-container-low rounded-full h-1.5 overflow-hidden">
                  <div className="bg-primary-container h-full rounded-full" style={{ width: `${consumedPercent}%` }} />
                </div>
              </div>

              {/* Bento 3: Audit Status */}
              <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow border border-outline-variant/40">
                <div className="flex items-center justify-between">
                  <span className="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-wider">
                    Activity Records
                  </span>
                  <div className="w-7 h-7 rounded-lg bg-surface-container text-on-surface-variant flex items-center justify-center">
                    <span className="material-symbols-outlined text-[16px]">history</span>
                  </div>
                </div>
                <div className="my-space-sm">
                  <div className="flex items-baseline gap-space-xs">
                    <span className="font-numeric-balance-lg text-numeric-balance-lg text-on-surface">{timelineItems.length}</span>
                    <span className="font-body-md text-body-md text-primary font-medium">events</span>
                  </div>
                  <div className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                    Activity recorded for this group
                  </div>
                </div>
                <div className="flex items-center gap-1 font-body-sm text-body-sm text-on-surface-variant">
                  <span className="material-symbols-outlined text-[14px] text-primary">schedule</span>
                  <span>{latestActivity ? `Latest: ${formatDateTime(latestActivity)}` : "No activity recorded yet"}</span>
                </div>
              </div>

              {/* Bento 4: Fast Filter Hub */}
              <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow border border-outline-variant/40">
                <div className="flex items-center justify-between">
                  <span className="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-wider">
                    Fast Filter Hub
                  </span>
                  <span className="material-symbols-outlined text-[16px] text-outline">tune</span>
                </div>
                <div className="flex flex-wrap gap-1.5 my-space-sm">
                  {[
                    { key: "all", label: `ALL (${timelineItems.length})` },
                    { key: "high", label: `>${formatMoney(HIGH_AMOUNT, currency)} HIGH (${highCount})` },
                    { key: "review", label: `NO RECEIPT (${missingReceiptExpenses.length})` },
                    { key: "withReceipt", label: `WITH RECEIPT (${receiptExpenses.length})` },
                  ].map((f) => (
                    <button
                      key={f.key}
                      className={`px-space-sm py-1 rounded-full text-label-caps font-label-caps transition-all ${
                        filter === f.key
                          ? "bg-inverse-surface text-inverse-on-surface"
                          : "bg-surface-container-low text-on-surface-variant hover:bg-surface-container"
                      }`}
                      onClick={() => handleFilterClick(f.key)}
                      type="button"
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
                <div className="font-body-sm text-body-sm text-on-surface-variant flex items-center justify-between">
                  <span>Showing latest records</span>
                  <span className="text-primary font-medium">{members.length} participants</span>
                </div>
              </div>
            </section>

            {/* Main 3-Column Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-md items-start">
              {/* Column 1: Categories, Milestones, Participants */}
              <div className="lg:col-span-4 space-y-space-md">
                {/* Spend Distribution */}
                <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm space-y-space-md border border-outline-variant/40">
                  <div className="flex items-center justify-between">
                    <h2 className="font-title-md text-title-md text-on-surface">Category Streams</h2>
                    <span className="font-label-caps text-label-caps text-on-surface-variant uppercase">By currency</span>
                  </div>
                  {categoryGroups.length ? (
                    categoryGroups.map((categoryGroup) => (
                      <div key={categoryGroup.currency} className="space-y-space-xs">
                        <div className="font-label-caps text-label-caps text-on-surface-variant">
                          {categoryGroup.currency}
                        </div>
                        <div className="w-full h-3 rounded-full bg-surface-container-low overflow-hidden flex gap-0.5">
                          {categoryGroup.rows.map((category) => (
                            <div
                              key={category.id}
                              className={`h-full ${category.bar}`}
                              style={{ width: `${category.pct}%` }}
                              title={`${category.label} ${category.pct.toFixed(1)}%`}
                            />
                          ))}
                        </div>
                        <div className="space-y-space-xs">
                          {categoryGroup.rows.map((category) => (
                            <div
                              key={category.id}
                              className="flex items-center justify-between p-space-xs rounded-lg hover:bg-surface-container-low transition-colors"
                            >
                              <div className="flex items-center gap-space-sm">
                                <div className={`w-8 h-8 rounded-lg ${category.color} flex items-center justify-center`}>
                                  <span className="material-symbols-outlined text-[18px]">{category.icon}</span>
                                </div>
                                <div>
                                  <div className="font-body-md text-body-md font-medium text-on-surface">{category.label}</div>
                                  <div className="font-body-sm text-body-sm text-on-surface-variant">
                                    {category.count} {category.count === 1 ? "expense" : "expenses"} • {category.pct.toFixed(1)}%
                                  </div>
                                </div>
                              </div>
                              <div className="font-numeric-balance-md text-numeric-balance-md text-on-surface">
                                {formatMoney(category.amount, category.currency)}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="font-body-sm text-body-sm text-on-surface-variant">No expenses recorded yet.</p>
                  )}
                </div>

                {/* Ledger Milestones */}
                <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm space-y-space-md border border-outline-variant/40">
                  <div className="flex items-center justify-between">
                    <h2 className="font-title-md text-title-md text-on-surface">Ledger Milestones</h2>
                    <span className="material-symbols-outlined text-[18px] text-outline">timeline</span>
                  </div>
                  <div className="space-y-space-sm relative before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-surface-container-high">
                    {timelineItems.slice(0, 4).map((item, index) => (
                      <div key={item.id} className="relative flex items-start gap-space-sm pl-6">
                        <span className={`absolute left-1.5 top-1 w-3 h-3 rounded-full ${CATEGORY_STYLES[index % CATEGORY_STYLES.length].bar} ring-4 ring-surface-container-lowest`} />
                        <div>
                          <span className="font-label-caps text-label-caps text-on-surface-variant">{formatDateTime(item.createdAt)}</span>
                          <p className="font-body-md text-body-md text-on-surface font-medium">{item.title}</p>
                          <p className="font-body-sm text-body-sm text-on-surface-variant">{item.actorName}</p>
                        </div>
                      </div>
                    ))}
                    {!timelineItems.length && (
                      <p className="pl-6 font-body-sm text-body-sm text-on-surface-variant">No group activity recorded yet.</p>
                    )}
                  </div>
                </div>

                {/* Participant Activity */}
                <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm space-y-space-md border border-outline-variant/40">
                  <div className="flex items-center justify-between">
                    <h2 className="font-title-md text-title-md text-on-surface">Participant Ledger Activity</h2>
                    <span className="font-label-caps text-label-caps text-on-surface-variant uppercase">{participantStats.length} members</span>
                  </div>
                  <div className="space-y-space-xs">
                    {participantStats.map((p) => (
                      <div
                        key={p.id}
                        className={`flex items-center justify-between p-space-xs rounded-lg ${
                          p.highlight ? "bg-surface-container-low" : "hover:bg-surface-container-low transition-colors"
                        }`}
                      >
                        <div className="flex items-center gap-space-sm">
                          <div className={`w-8 h-8 rounded-full ${p.avatar} font-headline-sm text-body-sm flex items-center justify-center font-bold`}>
                            {getInitials(p.name)}
                          </div>
                          <div>
                            <div className="font-body-md text-body-md font-medium text-on-surface">
                              {p.name}{p.highlight ? " (You)" : ""}
                            </div>
                            <div className="font-body-sm text-body-sm text-on-surface-variant">
                              {p.actions} actions • Fronted {formatCurrencyTotals(p.fronted, currency)}
                            </div>
                          </div>
                        </div>
                        {p.highlight ? (
                          <span className="px-space-xs py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed-variant font-label-caps text-label-caps">
                            {p.actions} ACTIONS
                          </span>
                        ) : (
                          <span className="font-body-sm text-body-sm text-on-surface-variant">{p.actions} actions</span>
                        )}
                      </div>
                    ))}
                    {!participantStats.length && (
                      <p className="font-body-sm text-body-sm text-on-surface-variant">No active members.</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Column 2: Master Chronological Feed */}
              <div id="group-activity-feed" className="lg:col-span-5 space-y-space-md">
                {/* Feed Filter & Search */}
                <div className="bg-surface-container-lowest p-space-sm rounded-xl shadow-sm flex flex-col sm:flex-row items-center justify-between gap-space-sm border border-outline-variant/40">
                  <div className="flex items-center gap-space-xs w-full sm:w-auto flex-1 bg-surface-container-low px-space-sm py-1.5 rounded-full">
                    <span className="material-symbols-outlined text-[18px] text-outline">search</span>
                    <input
                      className="bg-transparent font-body-sm text-body-sm text-on-surface placeholder:text-outline focus:outline-none w-full"
                      placeholder="Filter expenses, members, or notes..."
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                  <div className="flex items-center gap-1 shrink-0 overflow-x-auto w-full sm:w-auto">
                    {[
                      { key: "expenses", label: `Expenses (${feedCounts.expenses})` },
                      { key: "settles", label: `Settles (${feedCounts.settles})` },
                      { key: "audit", label: `Group updates (${feedCounts.audit})` },
                    ].map((f) => (
                      <button
                        key={f.key}
                        className={`px-space-xs py-1 rounded-full text-label-caps font-label-caps transition-colors ${
                          feedFilter === f.key
                            ? "bg-surface-container-high text-on-surface"
                            : "text-on-surface-variant hover:bg-surface-container-low"
                        }`}
                        onClick={() => handleFeedFilterClick(f.key)}
                        type="button"
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Feed Items */}
                <div className="space-y-space-md">
                  {groupedItems.map((group) => {
                    return (
                      <div key={group.id} className="space-y-space-xs">
                        <div className="flex items-center justify-between px-space-xs">
                          <span className="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-wider">
                            {group.dateLabel}
                          </span>
                          <span className="font-body-sm text-body-sm text-on-surface-variant">{group.subLabel}</span>
                        </div>
                        {group.items.map((item) => (
                          <div
                            key={item.id}
                            className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm hover:shadow-md transition-shadow space-y-space-sm border border-outline-variant/40"
                          >
                            <div className="flex items-start justify-between gap-space-sm">
                              <div className="flex items-start gap-space-sm">
                                <div className={`w-10 h-10 rounded-xl ${item.iconColor} flex items-center justify-center shrink-0`}>
                                  <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
                                </div>
                                <div>
                                  <div className="flex items-center gap-space-xs">
                                    <h3 className="font-title-md text-title-md text-on-surface">{item.title}</h3>
                                    {isHighAmount(item) && item.feedType === "expenses" && (
                                      <span className="px-space-xs py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-caps text-label-caps">
                                        MAJOR
                                      </span>
                                    )}
                                  </div>
                                  <p className="font-body-sm text-body-sm text-on-surface-variant">{item.desc}</p>
                                </div>
                              </div>
                              <div className="text-right shrink-0">
                                <div className="font-numeric-balance-md text-numeric-balance-md text-on-surface">
                                  {formatMoney(item.amount, item.currency)}
                                </div>
                                {item.impact !== null && (
                                  <span
                                    className={`font-body-sm text-body-sm ${
                                      item.impact < 0
                                        ? "text-tertiary"
                                        : item.impact > 0
                                          ? "text-primary font-medium"
                                          : "text-on-surface-variant"
                                    }`}
                                  >
                                    {!item.isInSplit
                                      ? "Not in this split"
                                      : item.impact < 0
                                        ? `You owe ${formatMoney(Math.abs(item.impact), item.currency)}`
                                        : item.impact > 0
                                          ? `You are owed ${formatMoney(item.impact, item.currency)}`
                                          : "No balance impact"}
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* Metadata */}
                            <div className="flex items-center justify-between pt-space-xs flex-wrap gap-space-xs">
                              <div className="flex items-center gap-space-xs flex-wrap">
                                {item.hasReceipt && (
                                  <button
                                    className="inline-flex items-center gap-1 px-space-xs py-0.5 rounded-full bg-surface-container-low text-on-surface font-body-sm text-body-sm"
                                    type="button"
                                    onClick={() => {
                                      const expense = expensesById.get(item.expenseId);
                                      if (expense) setSelectedReceipt(expense);
                                    }}
                                  >
                                    <span className="material-symbols-outlined text-[14px] text-primary">receipt</span>
                                    {item.receipt?.filename || "Receipt on file"}
                                  </button>
                                )}
                                {item.splitMode && item.splitMode !== "equal" && (
                                  <span className="px-space-xs py-0.5 rounded-full bg-surface-container-high text-on-surface font-label-caps text-label-caps">
                                    {item.splitMode.toUpperCase()} SPLIT
                                  </span>
                                )}
                                <span className="px-space-xs py-0.5 rounded-full bg-surface-container text-on-surface font-label-caps text-label-caps">
                                  {item.type.replaceAll("_", " ").toUpperCase()}
                                </span>
                              </div>
                              {!!item.members.length && (
                                <div className="flex items-center gap-1">
                                  <div className="flex -space-x-1.5 overflow-hidden">
                                    {item.members.map((m, idx) => (
                                      <span
                                        key={`${item.id}-${m}-${idx}`}
                                        className={`w-6 h-6 rounded-full text-[10px] font-bold flex items-center justify-center ${PARTICIPANT_STYLES[idx % PARTICIPANT_STYLES.length]}`}
                                      >
                                        {m}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>

                            {/* Alert rows */}
                            {item.missingReceipt && (
                              <div className="flex items-center justify-between p-space-xs rounded-lg bg-error-container text-on-error-container">
                                <div className="flex items-center gap-1.5 font-body-sm text-body-sm">
                                  <span className="material-symbols-outlined text-[16px]">warning</span>
                                  <span>Missing receipt slip attachment</span>
                                </div>
                                <Link
                                  className="text-label-caps font-label-caps underline hover:opacity-80"
                                  to="/group-expenses"
                                  state={{ groupId }}
                                >
                                  View expense
                                </Link>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    );
                  })}
                  {!groupedItems.length && (
                    <div className="bg-surface-container-lowest p-space-md rounded-xl border border-outline-variant/40 text-center font-body-sm text-body-sm text-on-surface-variant">
                      No activity matches these filters.
                    </div>
                  )}
                </div>
              </div>

              {/* Column 3: Receipts Gallery & Vault */}
              <div className="lg:col-span-3 space-y-space-md">
                {/* Receipts Gallery */}
                <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm space-y-space-md border border-outline-variant/40">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="font-title-md text-title-md text-on-surface">Receipts Gallery</h2>
                      <div className="font-body-sm text-body-sm text-on-surface-variant">
                        {receiptExpenses.length} receipts on file
                      </div>
                    </div>
                    <button
                      className="font-body-sm text-body-sm text-primary hover:underline font-semibold"
                      type="button"
                      onClick={() => {
                        handleFeedFilterClick("expenses");
                        handleFilterClick("withReceipt");
                        document.getElementById("group-activity-feed")?.scrollIntoView({ behavior: "smooth" });
                      }}
                    >
                      View All
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-space-xs">
                    {receiptExpenses.slice(0, 8).map((receipt) => (
                      <div
                        key={getId(receipt._id)}
                        className="group relative rounded-lg overflow-hidden bg-surface-container aspect-square cursor-pointer shadow-sm hover:shadow-md transition-all"
                        onClick={() => setSelectedReceipt(receipt)}
                      >
                        <div
                          className="w-full h-full bg-surface-container-high flex items-center justify-center text-on-surface-variant"
                          title={receipt.receipt?.filename || receipt.title}
                        >
                          <span className="material-symbols-outlined text-[32px] opacity-30">receipt_long</span>
                        </div>
                        <div className="absolute inset-0 bg-gradient-to-t from-inverse-surface/80 via-transparent to-transparent flex flex-col justify-end p-space-xs text-inverse-on-surface">
                          <span className="font-label-caps text-[10px] leading-tight font-bold">
                            {receipt.merchant || receipt.title}
                          </span>
                          <span className="font-numeric-balance-md text-[11px] leading-tight">
                            {formatMoney(receipt.amount, receipt.currency || currency)}
                          </span>
                        </div>
                        <span className="absolute top-1.5 right-1.5 px-1 py-0.5 rounded bg-primary text-on-primary font-label-caps text-[9px]">
                          RECEIPT
                        </span>
                      </div>
                    ))}
                    {!receiptExpenses.length && (
                      <p className="col-span-2 py-4 text-center font-body-sm text-body-sm text-on-surface-variant">
                        No receipts have been added yet.
                      </p>
                    )}
                  </div>

                  {/* Missing Slip Alert */}
                  {missingReceiptExpenses.length > 0 ? (
                    <div className="p-space-sm rounded-xl bg-error-container/40 space-y-space-xs">
                      <div className="flex items-center gap-space-xs text-on-error-container font-label-caps text-label-caps font-bold">
                        <span className="material-symbols-outlined text-[16px]">priority_high</span>
                        <span>{missingReceiptExpenses.length} expenses missing a receipt</span>
                      </div>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">
                        {missingReceiptExpenses[0].title} • {formatMoney(
                          missingReceiptExpenses[0].amount,
                          missingReceiptExpenses[0].currency || currency,
                        )}
                      </p>
                      <Link
                        className="w-full py-1.5 rounded-full bg-surface-container-lowest text-on-surface font-body-sm text-body-sm font-semibold hover:bg-surface-container-low transition-colors shadow-sm text-center block"
                        to="/group-expenses"
                        state={{ groupId }}
                      >
                        View expenses
                      </Link>
                    </div>
                  ) : (
                    <div className="p-space-sm rounded-xl bg-primary-fixed/40 text-on-primary-fixed-variant font-body-sm text-body-sm">
                      All active expenses have a receipt on file.
                    </div>
                  )}
                </div>

                {/* Activity Snapshot */}
                <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm space-y-space-md border border-outline-variant/40">
                  <div className="flex items-center justify-between">
                    <h2 className="font-title-md text-title-md text-on-surface">Activity Snapshot</h2>
                    <div className="w-2.5 h-2.5 rounded-full bg-primary-container" />
                  </div>

                  <div className="space-y-space-xs bg-surface-container-low p-space-sm rounded-lg font-mono text-[11px] leading-relaxed text-on-surface-variant">
                    <div className="flex justify-between">
                      <span className="text-outline">Activity events:</span>
                      <span className="text-on-surface font-medium">{timelineItems.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-outline">Active expenses:</span>
                      <span className="text-on-surface font-medium">{expenses.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-outline">Receipts:</span>
                      <span className="text-on-surface font-medium">{receiptExpenses.length}</span>
                    </div>
                  </div>

                  <div className="p-space-xs rounded-lg bg-surface-container-lowest flex items-center gap-space-sm">
                    <div className="relative w-12 h-12 shrink-0">
                      <svg className="w-12 h-12 transform -rotate-90" viewBox="0 0 36 36">
                        <path className="text-surface-container-high" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3.5" />
                        <path className="text-primary-container" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeDasharray={`${receiptCoverage}, 100`} strokeLinecap="round" strokeWidth="3.5" />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center font-numeric-balance-md text-[11px] font-bold text-on-surface">
                        {receiptCoverage}%
                      </div>
                    </div>
                    <div>
                      <div className="font-body-md text-body-md font-semibold text-on-surface">Receipt coverage</div>
                      <div className="font-body-sm text-body-sm text-on-surface-variant">
                        {receiptExpenses.length} of {expenses.length} active expenses have a receipt.
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-space-xs pt-space-xs">
                    {[
                      { icon: "data_object", label: "JSON" },
                      { icon: "table_chart", label: "CSV" },
                      { icon: "print", label: "PRINT" },
                    ].map((btn) => (
                      <button
                        key={btn.label}
                        className="flex flex-col items-center justify-center p-2 rounded-lg bg-surface-container-low hover:bg-surface-container text-on-surface transition-colors"
                        type="button"
                        onClick={() => {
                          if (btn.label === "PRINT") window.print();
                          else exportActivity(btn.label);
                        }}
                      >
                        <span className="material-symbols-outlined text-[18px]">{btn.icon}</span>
                        <span className="font-label-caps text-[10px] mt-1">{btn.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Receipt Preview Modal */}
      {selectedReceipt && (
        <div
          className="fixed inset-0 z-50 bg-inverse-surface/60 backdrop-blur-md flex items-center justify-center p-margin"
          onClick={() => setSelectedReceipt(null)}
        >
          <div
            className="bg-surface-container-lowest max-w-lg w-full rounded-xl overflow-hidden shadow-2xl space-y-space-md p-space-lg transform transition-transform"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <span className="font-label-caps text-label-caps text-on-surface-variant uppercase">Receipt details</span>
                <h3 className="font-title-md text-title-md text-on-surface">
                  {selectedReceipt.merchant || selectedReceipt.title}
                </h3>
              </div>
              <button
                className="w-8 h-8 rounded-full bg-surface-container-low text-on-surface flex items-center justify-center hover:bg-surface-container"
                type="button"
                onClick={() => setSelectedReceipt(null)}
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            <div className="w-full h-64 rounded-lg bg-surface-container overflow-hidden relative flex items-center justify-center">
              {selectedReceipt.receipt?.url ? (
                <a
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-surface-container-lowest text-primary font-body-md text-body-md hover:underline"
                  href={selectedReceipt.receipt.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  <span className="material-symbols-outlined">open_in_new</span>
                  Open receipt file
                </a>
              ) : (
                <span className="material-symbols-outlined text-[64px] text-on-surface-variant opacity-20">
                  receipt_long
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-space-sm bg-surface-container-low p-space-sm rounded-lg text-on-surface font-body-sm text-body-sm">
              <div>
                <span className="text-outline font-label-caps text-[10px] uppercase">Expense amount</span>
                <div className="font-numeric-balance-md text-numeric-balance-md font-bold text-on-surface">
                  {formatMoney(selectedReceipt.amount, selectedReceipt.currency || currency)}
                </div>
              </div>
              <div>
                <span className="text-outline font-label-caps text-[10px] uppercase">File</span>
                <div className="font-body-sm text-body-sm font-bold text-on-surface">
                  {selectedReceipt.receipt?.filename || "Receipt attached"}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-space-xs pt-space-xs">
              <button
                className="px-space-md py-space-xs rounded-full bg-primary text-on-primary font-body-md text-body-md hover:bg-on-primary-container transition-colors"
                type="button"
                onClick={() => setSelectedReceipt(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}