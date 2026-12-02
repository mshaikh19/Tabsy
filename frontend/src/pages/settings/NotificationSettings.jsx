import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AppLayout from "../../components/layout/AppLayout";
import { useAuth } from "../../context/AuthContext";
import { setStoredUser } from "../../services/api";
import { userService } from "../../services";

const DEFAULT_PREFERENCES = {
  expense: true,
  settlement: true,
  recap: true,
};

export default function NotificationSettings() {
  const { user, setUser } = useAuth();
  const [preferences, setPreferences] = useState(DEFAULT_PREFERENCES);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setPreferences({ ...DEFAULT_PREFERENCES, ...(user?.notificationPreferences || {}) });
  }, [user]);

  const toggle = (key) => {
    setPreferences((current) => ({ ...current, [key]: !current[key] }));
  };

  const save = async () => {
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const updated = await userService.updatePreferences({
        notificationPreferences: preferences,
      });
      const merged = { ...user, ...updated };
      setStoredUser(merged);
      setUser(merged);
      setMessage("Notification preferences saved.");
    } catch (err) {
      setError(err?.response?.data?.message || "Could not save notification preferences.");
    } finally {
      setSaving(false);
    }
  };

  const channels = [
    { key: "expense", icon: "receipt_long", title: "Expense updates", sub: "When an expense is added or changed in a shared tab" },
    { key: "settlement", icon: "payments", title: "Settlement alerts", sub: "Requests, confirmations and settlement updates" },
    { key: "recap", icon: "calendar_month", title: "Monthly recaps", sub: "Periodic spending summaries and group ledger digests" },
  ];

  return (
    <AppLayout>
      <main className="min-h-screen bg-[#FAF8F5] px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <nav className="mb-5 flex items-center gap-2 text-xs text-on-surface-variant">
            <Link to="/account-settings" className="hover:text-primary">Account Settings</Link>
            <span className="material-symbols-outlined text-[14px]">chevron_right</span>
            <span className="font-semibold text-on-surface">Notifications</span>
          </nav>

          <div className="mb-5">
            <span className="mb-2 inline-flex items-center gap-2 rounded-full border border-primary-fixed bg-primary-fixed/40 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-on-primary-fixed-variant">
              <span className="h-2 w-2 rounded-full bg-primary" />
              Alert Preferences
            </span>
            <h1 className="text-2xl font-extrabold tracking-tight text-on-surface sm:text-3xl">Notification Settings</h1>
            <p className="mt-1 text-sm text-on-surface-variant">Choose which Tabsy account events should notify you.</p>
          </div>

          {message && (
            <div role="status" className="mb-4 rounded-2xl border border-matcha-200 bg-matcha-50 px-4 py-3 text-sm text-matcha-800">
              {message}
            </div>
          )}
          {error && (
            <div role="alert" className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <aside className="lg:col-span-4">
              <div className="rounded-3xl border border-surface-container bg-surface-container-lowest p-5 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-fixed text-primary">
                    <span className="material-symbols-outlined text-[24px]">notifications_active</span>
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-on-surface">Inbox alerts</h2>
                    <p className="text-xs text-on-surface-variant">Account event preferences</p>
                  </div>
                </div>
                <p className="mt-5 border-t border-surface-container pt-4 text-xs leading-relaxed text-on-surface-variant">
                  Changes apply to future notifications. Existing inbox records remain available under Activity.
                </p>
              </div>
            </aside>

            <section className="lg:col-span-8">
              <div className="rounded-3xl border border-surface-container bg-surface-container-lowest p-5 shadow-sm sm:p-6">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-bold text-on-surface">Notification types</h2>
                    <p className="mt-1 text-xs text-on-surface-variant">Control category-level alerts for this account.</p>
                  </div>
                  <span className="rounded-full bg-surface-container px-2.5 py-1 text-[10px] font-bold uppercase text-on-surface-variant">Live</span>
                </div>

                <div className="mt-5 space-y-3">
                  {channels.map((channel) => (
                    <div key={channel.key} className="flex items-center justify-between gap-4 rounded-2xl border border-surface-container bg-surface-container-low p-4">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-container-lowest text-primary">
                          <span className="material-symbols-outlined text-[20px]">{channel.icon}</span>
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-xs font-bold text-on-surface">{channel.title}</h3>
                          <p className="mt-0.5 text-[11px] text-on-surface-variant">{channel.sub}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={preferences[channel.key]}
                        onClick={() => toggle(channel.key)}
                        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${preferences[channel.key] ? "bg-primary" : "bg-surface-container-highest"}`}
                      >
                        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${preferences[channel.key] ? "translate-x-5" : "translate-x-0.5"}`} />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="mt-6 flex justify-end border-t border-surface-container pt-5">
                  <button
                    type="button"
                    onClick={save}
                    disabled={saving}
                    className="inline-flex h-12 items-center gap-2 rounded-xl bg-primary px-6 text-sm font-bold text-on-primary shadow-sm disabled:opacity-60"
                  >
                    <span className="material-symbols-outlined text-[18px]">{saving ? "progress_activity" : "save"}</span>
                    {saving ? "Saving..." : "Save preferences"}
                  </button>
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>
    </AppLayout>
  );
}
