import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import AppLayout from "../../components/layout/AppLayout";
import { notificationService, userService } from "../../services";
import { useAuth } from "../../context/AuthContext";
import { setStoredUser } from "../../services/api";

const TYPE_STYLES = {
  invite: { icon: "group_add", label: "Invitation", color: "bg-sky-100 text-sky-700" },
  expense_added: { icon: "shopping_cart", label: "Expense added", color: "bg-buttercup-100 text-buttercup-700" },
  settlement_request: { icon: "waving_hand", label: "Settlement request", color: "bg-peach-100 text-peach-700" },
  settlement_received: { icon: "payments", label: "Settlement received", color: "bg-matcha-100 text-matcha-700" },
  reminder: { icon: "notifications_active", label: "Reminder", color: "bg-lilac-100 text-lilac-700" },
  group_update: { icon: "groups", label: "Group update", color: "bg-sky-100 text-sky-700" },
  system: { icon: "verified", label: "System", color: "bg-slate-100 text-slate-700" },
};

const formatAmount = (amount, currency = "INR") => {
  if (amount == null) return null;
  const number = Number(amount);
  if (!Number.isFinite(number)) return null;
  try {
    return new Intl.NumberFormat("en-IN", { style: "currency", currency }).format(number / 100);
  } catch {
    return `${currency} ${(number / 100).toFixed(2)}`;
  }
};

const formatTime = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const elapsed = Date.now() - date.getTime();
  const minute = 60 * 1000;
  const hour = 60 * minute;
  const day = 24 * hour;
  if (elapsed < hour) return `${Math.max(1, Math.floor(elapsed / minute))}m ago`;
  if (elapsed < day) return `${Math.floor(elapsed / hour)}h ago`;
  return date.toLocaleDateString("en-IN", { month: "short", day: "numeric" });
};

export default function Notifications() {
  const navigate = useNavigate();
  const { user, setUser } = useAuth();
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [savingPreference, setSavingPreference] = useState("");

  const notificationPreferences = user?.notificationPreferences || {
    expense: true,
    settlement: true,
    recap: true,
  };

  const loadNotifications = async () => {
    setLoading(true);
    setError("");
    try {
      const result = await notificationService.list();
      setItems(result.items || []);
      setUnread(result.unread || 0);
    } catch (err) {
      setError(err?.response?.data?.message || "Could not load notifications.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const filteredItems = useMemo(() => {
    if (filter === "action") {
      return items.filter((item) => ["invite", "settlement_request", "reminder"].includes(item.type));
    }
    if (filter === "bills") {
      return items.filter((item) => item.type === "expense_added");
    }
    if (filter === "read") return items.filter((item) => item.read);
    return items;
  }, [filter, items]);

  const actionCount = items.filter(
    (item) => !item.read && ["invite", "settlement_request", "reminder"].includes(item.type),
  ).length;

  const markAllRead = async () => {
    try {
      await notificationService.markAllRead();
      setItems((current) => current.map((item) => ({ ...item, read: true })));
      setUnread(0);
    } catch (err) {
      setError(err?.response?.data?.message || "Could not mark notifications as read.");
    }
  };

  const markRead = async (item) => {
    if (item.read) return;
    try {
      await notificationService.markRead(item._id);
      setItems((current) =>
        current.map((currentItem) =>
          currentItem._id === item._id ? { ...currentItem, read: true } : currentItem,
        ),
      );
      setUnread((count) => Math.max(0, count - 1));
    } catch (err) {
      setError(err?.response?.data?.message || "Could not update notification.");
    }
  };

  const openNotification = async (item) => {
    await markRead(item);
    if (item.actionUrl) navigate(item.actionUrl);
  };

  const togglePreference = async (key) => {
    if (savingPreference) return;
    const nextValue = !notificationPreferences[key];
    setSavingPreference(key);
    setError("");
    try {
      const updated = await userService.updatePreferences({
        notificationPreferences: { [key]: nextValue },
      });
      setStoredUser(updated);
      setUser(updated);
    } catch (err) {
      setError(err?.response?.data?.message || "Could not save notification preference.");
    } finally {
      setSavingPreference("");
    }
  };

  const filters = [
    { key: "all", label: "All", count: items.length },
    { key: "action", label: "Action Required", count: actionCount },
    { key: "bills", label: "Bill Updates", count: items.filter((item) => item.type === "expense_added").length },
    { key: "read", label: "Read", count: items.filter((item) => item.read).length },
  ];

  return (
    <AppLayout>
      <main className="w-full min-h-screen pt-4 bg-[#f8fafc]">
        <div className="max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-6 pb-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-4">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase bg-lilac-100 text-lilac-700">
                  Inbox &amp; Activity
                </span>
                {unread > 0 && <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />}
                <span className="text-xs font-medium text-slate-500">
                  {unread} unread update{unread === 1 ? "" : "s"}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Notifications
              </h1>
            </div>
            <button
              onClick={markAllRead}
              disabled={loading || unread === 0}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 font-semibold text-xs transition shadow-sm disabled:opacity-50"
              type="button"
            >
              <span className="material-symbols-outlined text-[17px] text-emerald-600">done_all</span>
              Mark all read
            </button>
          </div>

          {error && (
            <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 space-y-5">
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {filters.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setFilter(item.key)}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-2xl font-bold text-xs transition whitespace-nowrap ${
                      filter === item.key
                        ? "bg-slate-900 text-white"
                        : "bg-white border border-slate-200 text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <span>{item.label}</span>
                    <span className="font-mono">{item.count}</span>
                  </button>
                ))}
              </div>

              {loading ? (
                <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
                  Loading notifications...
                </div>
              ) : filteredItems.length === 0 ? (
                <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center">
                  <span className="material-symbols-outlined text-4xl text-slate-300">notifications_none</span>
                  <h2 className="mt-3 font-bold text-slate-900">No notifications here</h2>
                  <p className="mt-1 text-sm text-slate-500">New ledger updates will appear here.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredItems.map((item) => {
                    const style = TYPE_STYLES[item.type] || TYPE_STYLES.system;
                    const amount = formatAmount(item.amount, item.meta?.currency);
                    return (
                      <article
                        key={item._id}
                        className={`rounded-3xl border p-5 transition ${
                          item.read
                            ? "border-slate-200 bg-white"
                            : "border-emerald-200 bg-emerald-50/30"
                        }`}
                      >
                        <div className="flex items-start gap-4">
                          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${style.color}`}>
                            <span className="material-symbols-outlined text-[24px]">{style.icon}</span>
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${style.color}`}>
                                {style.label}
                              </span>
                              <span className="text-xs text-slate-400">{formatTime(item.createdAt)}</span>
                            </div>
                            <h2 className="mt-1 text-base font-bold text-slate-900">{item.title}</h2>
                            {item.message && <p className="mt-1 text-sm text-slate-500">{item.message}</p>}
                            {amount && <p className="mt-2 text-sm font-bold text-slate-800">{amount}</p>}
                          </div>
                          {!item.read && (
                            <button
                              type="button"
                              aria-label="Mark notification as read"
                              onClick={() => markRead(item)}
                              className="w-8 h-8 rounded-full border border-emerald-200 bg-white text-emerald-700 flex items-center justify-center hover:bg-emerald-50"
                            >
                              <span className="material-symbols-outlined text-[17px]">check</span>
                            </button>
                          )}
                        </div>
                        {item.actionUrl && (
                          <button
                            type="button"
                            onClick={() => openNotification(item)}
                            className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold"
                          >
                            Open
                            <span className="material-symbols-outlined text-[16px]">chevron_right</span>
                          </button>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}
            </div>

            <aside className="lg:col-span-4 space-y-4">
              <div className="bg-white border border-slate-200 rounded-3xl p-5">
                <h2 className="text-sm font-extrabold text-slate-900">Notification Preferences</h2>
                <div className="mt-4 space-y-3">
                  {[
                    { key: "expense", title: "New expenses", sub: "Expense added to a shared tab" },
                    { key: "settlement", title: "Settlements", sub: "Requests and settlement updates" },
                    { key: "recap", title: "Monthly recaps", sub: "Periodic spending summaries" },
                  ].map((preference) => {
                    const enabled = Boolean(notificationPreferences[preference.key]);
                    return (
                      <div key={preference.key} className="flex items-center justify-between gap-3 rounded-2xl bg-slate-50 p-3">
                        <div>
                          <div className="text-xs font-bold text-slate-900">{preference.title}</div>
                          <div className="text-[11px] text-slate-500">{preference.sub}</div>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={enabled}
                          disabled={savingPreference !== ""}
                          onClick={() => togglePreference(preference.key)}
                          className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                            enabled ? "bg-emerald-600" : "bg-slate-300"
                          }`}
                        >
                          <span
                            className={`block h-5 w-5 rounded-full bg-white shadow-sm transition-transform mt-0.5 ${
                              enabled ? "translate-x-5" : "translate-x-0.5"
                            }`}
                          />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </aside>
          </div>
        </div>
      </main>
    </AppLayout>
  );
}
