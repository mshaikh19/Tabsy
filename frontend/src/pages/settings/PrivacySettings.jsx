import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AppLayout from "../../components/layout/AppLayout";
import { useAuth } from "../../context/AuthContext";
import { setStoredUser } from "../../services/api";
import { userService } from "../../services";

const DEFAULT_PRIVACY = {
  searchableByEmail: true,
  searchableByPhone: false,
  friendRequestPolicy: "everyone",
  activityVisibility: "friends",
  analyticsSharing: false,
};

export default function PrivacySettings() {
  const { user, setUser } = useAuth();
  const [privacy, setPrivacy] = useState(DEFAULT_PRIVACY);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setPrivacy({ ...DEFAULT_PRIVACY, ...(user?.privacySettings || {}) });
  }, [user]);

  const toggle = (key) => {
    setPrivacy((current) => ({ ...current, [key]: !current[key] }));
  };

  const save = async () => {
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const updated = await userService.updatePreferences({ privacySettings: privacy });
      const merged = { ...user, ...updated };
      setStoredUser(merged);
      setUser(merged);
      setMessage("Privacy preferences saved.");
    } catch (err) {
      setError(err?.response?.data?.message || "Could not save privacy preferences.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppLayout>
      <main className="min-h-screen bg-[#FAF8F5] px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <nav className="mb-5 flex items-center gap-2 text-xs text-on-surface-variant">
            <Link to="/account-settings" className="hover:text-primary">Account Settings</Link>
            <span className="material-symbols-outlined text-[14px]">chevron_right</span>
            <span className="font-semibold text-on-surface">Privacy</span>
          </nav>

          <div className="mb-5">
            <span className="mb-2 inline-flex items-center gap-2 rounded-full border border-primary-fixed bg-primary-fixed/40 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-on-primary-fixed-variant">
              <span className="h-2 w-2 rounded-full bg-primary" />
              Privacy Studio
            </span>
            <h1 className="text-2xl font-extrabold tracking-tight text-on-surface sm:text-3xl">Privacy Settings</h1>
            <p className="mt-1 text-sm text-on-surface-variant">Control who can find you and how activity is shared.</p>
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
                    <span className="material-symbols-outlined text-[24px]">shield_lock</span>
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-on-surface">Discovery</h2>
                    <p className="text-xs text-on-surface-variant">Visible profile controls</p>
                  </div>
                </div>
                <p className="mt-5 border-t border-surface-container pt-4 text-xs leading-relaxed text-on-surface-variant">
                  These settings control search visibility and friend-request access across Tabsy.
                </p>
              </div>
            </aside>

            <section className="space-y-5 lg:col-span-8">
              <div className="rounded-3xl border border-surface-container bg-surface-container-lowest p-5 shadow-sm sm:p-6">
                <h2 className="text-sm font-bold text-on-surface">Profile discovery</h2>
                <div className="mt-4 space-y-3">
                  {[
                    { key: "searchableByEmail", title: "Search by email", sub: "Allow people to find you using your email address" },
                    { key: "searchableByPhone", title: "Search by phone", sub: "Allow phone number matching from imported contacts" },
                    { key: "analyticsSharing", title: "Analytics sharing", sub: "Include anonymized activity in aggregate product analytics" },
                  ].map((item) => (
                    <div key={item.key} className="flex items-center justify-between gap-4 rounded-2xl border border-surface-container bg-surface-container-low p-4">
                      <div className="min-w-0">
                        <h3 className="text-xs font-bold text-on-surface">{item.title}</h3>
                        <p className="mt-0.5 text-[11px] text-on-surface-variant">{item.sub}</p>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={privacy[item.key]}
                        onClick={() => toggle(item.key)}
                        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${privacy[item.key] ? "bg-primary" : "bg-surface-container-highest"}`}
                      >
                        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${privacy[item.key] ? "translate-x-5" : "translate-x-0.5"}`} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-3xl border border-surface-container bg-surface-container-lowest p-5 shadow-sm sm:p-6">
                <h2 className="text-sm font-bold text-on-surface">Social visibility</h2>
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <label className="flex flex-col gap-2 text-xs font-bold text-on-surface-variant">
                    Friend requests
                    <select
                      value={privacy.friendRequestPolicy}
                      onChange={(event) => setPrivacy((current) => ({ ...current, friendRequestPolicy: event.target.value }))}
                      className="h-12 rounded-2xl border border-surface-container bg-surface-container-low px-4 text-sm font-medium text-on-surface outline-none focus:border-primary"
                    >
                      <option value="everyone">Everyone</option>
                      <option value="friends_of_friends">Friends of friends</option>
                      <option value="contacts">Contacts only</option>
                      <option value="nobody">No one</option>
                    </select>
                  </label>

                  <label className="flex flex-col gap-2 text-xs font-bold text-on-surface-variant">
                    Activity visibility
                    <select
                      value={privacy.activityVisibility}
                      onChange={(event) => setPrivacy((current) => ({ ...current, activityVisibility: event.target.value }))}
                      className="h-12 rounded-2xl border border-surface-container bg-surface-container-low px-4 text-sm font-medium text-on-surface outline-none focus:border-primary"
                    >
                      <option value="everyone">Everyone</option>
                      <option value="friends">Friends only</option>
                      <option value="private">Private</option>
                    </select>
                  </label>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={save}
                  disabled={saving}
                  className="inline-flex h-12 items-center gap-2 rounded-xl bg-primary px-6 text-sm font-bold text-on-primary shadow-sm disabled:opacity-60"
                >
                  <span className="material-symbols-outlined text-[18px]">{saving ? "progress_activity" : "save"}</span>
                  {saving ? "Saving..." : "Save privacy"}
                </button>
              </div>
            </section>
          </div>
        </div>
      </main>
    </AppLayout>
  );
}
