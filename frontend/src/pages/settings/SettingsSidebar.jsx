import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const USER_LINKS = [
  { title: "Edit profile", sub: "Name, handle, currency and avatar", icon: "person", to: "/edit-profile" },
  { title: "Security", sub: "Password, verification and session", icon: "verified_user", to: "/security-settings" },
  { title: "Privacy", sub: "Discovery and activity visibility", icon: "shield_lock", to: "/privacy-settings" },
  { title: "Notification settings", sub: "Expense, settlement and recap alerts", icon: "notifications_active", to: "/notification-settings" },
  { title: "Currency", sub: "Default account and group currency", icon: "currency_exchange", to: "/currency-settings" },
  { title: "Language", sub: "Preferred device language", icon: "language", to: "/language-settings" },
  { title: "Theme", sub: "Appearance and display style", icon: "palette", to: "/theme-settings" },
  { title: "Payment methods", sub: "Sending and receiving preferences", icon: "credit_card", to: "/payment-methods" },
];

const ADMIN_PREFS = [
  { key: "auditAlerts", label: "Audit alerts", sub: "Email on critical admin events" },
  { key: "weeklyDigest", label: "Weekly digest", sub: "Summary of platform activity" },
  { key: "compact", label: "Compact mode", sub: "Denser console layout" },
];

export default function SettingsSidebar({ user, isAdmin, onEditProfile, onSystemSettings }) {
  const [prefs, setPrefs] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("tabsyAdminPrefs") || "{}");
    } catch {
      return {};
    }
  });

  useEffect(() => {
    localStorage.setItem("tabsyAdminPrefs", JSON.stringify(prefs));
  }, [prefs]);

  const togglePref = (key) => setPrefs((p) => ({ ...p, [key]: !p[key] }));

  return (
    <div className="rounded-3xl border border-surface-container bg-surface-container-lowest p-5 shadow-sm">
      <div className="flex items-center gap-3 border-b border-surface-container pb-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-fixed text-lg font-extrabold text-primary">
          {user?.name?.split(" ").slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "U"}
        </div>
        <div className="min-w-0">
          <h2 className="truncate text-sm font-bold text-on-surface">{user?.name || "Tabsy user"}</h2>
          <p className="truncate text-xs text-on-surface-variant">{user?.email || ""}</p>
          {isAdmin && <p className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-600">Platform Admin</p>}
        </div>
      </div>

      {isAdmin ? (
        <div className="mt-4 space-y-3">
          <div className="rounded-2xl bg-surface-container-low p-3">
            <h3 className="text-xs font-bold text-on-surface">Admin preferences</h3>
            <p className="mt-0.5 text-[11px] text-on-surface-variant">Personal console behaviour.</p>
            <div className="mt-2 space-y-2">
              {ADMIN_PREFS.map((p) => (
                <div key={p.key} className="flex items-center justify-between gap-2 rounded-xl bg-surface-container-lowest p-2">
                  <div className="min-w-0">
                    <span className="block text-[11px] font-bold text-on-surface">{p.label}</span>
                    <span className="block text-[10px] text-on-surface-variant">{p.sub}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => togglePref(p.key)}
                    className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${prefs[p.key] ? "bg-primary" : "bg-surface-container"}`}
                    aria-label={`Toggle ${p.label}`}
                  >
                    <span className={`absolute top-[2px] h-4 w-4 rounded-full bg-white transition-all ${prefs[p.key] ? "left-[18px]" : "left-[2px]"}`} />
                  </button>
                </div>
              ))}
            </div>
          </div>
          {onEditProfile ? (
            <button
              type="button"
              onClick={onEditProfile}
              className="flex w-full items-center gap-3 rounded-2xl border border-surface-container p-3 text-left transition-colors hover:bg-surface-container-low"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-surface-container text-on-surface-variant">
                <span className="material-symbols-outlined text-[18px]">person</span>
              </div>
              <div className="min-w-0">
                <h3 className="text-xs font-bold text-on-surface">Edit profile</h3>
                <p className="mt-0.5 text-[11px] text-on-surface-variant">Name, handle and avatar</p>
              </div>
              <span className="material-symbols-outlined ml-auto text-[16px] text-outline">chevron_right</span>
            </button>
          ) : (
            <Link
              to="/edit-profile"
              className="flex items-center gap-3 rounded-2xl border border-surface-container p-3 transition-colors hover:bg-surface-container-low"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-surface-container text-on-surface-variant">
                <span className="material-symbols-outlined text-[18px]">person</span>
              </div>
              <div className="min-w-0">
                <h3 className="text-xs font-bold text-on-surface">Edit profile</h3>
                <p className="mt-0.5 text-[11px] text-on-surface-variant">Name, handle and avatar</p>
              </div>
              <span className="material-symbols-outlined ml-auto text-[16px] text-outline">chevron_right</span>
            </Link>
          )}
          {onSystemSettings ? (
            <button
              type="button"
              onClick={onSystemSettings}
              className="flex w-full items-center gap-3 rounded-2xl border border-surface-container p-3 text-left transition-colors hover:bg-surface-container-low"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-surface-container text-on-surface-variant">
                <span className="material-symbols-outlined text-[18px]">tune</span>
              </div>
              <div className="min-w-0">
                <h3 className="text-xs font-bold text-on-surface">System settings</h3>
                <p className="mt-0.5 text-[11px] text-on-surface-variant">Netting, rails and fraud limits</p>
              </div>
              <span className="material-symbols-outlined ml-auto text-[16px] text-outline">chevron_right</span>
            </button>
          ) : (
            <Link
              to="/admin/settings"
              className="flex items-center gap-3 rounded-2xl border border-surface-container p-3 transition-colors hover:bg-surface-container-low"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-surface-container text-on-surface-variant">
                <span className="material-symbols-outlined text-[18px]">tune</span>
              </div>
              <div className="min-w-0">
                <h3 className="text-xs font-bold text-on-surface">System settings</h3>
                <p className="mt-0.5 text-[11px] text-on-surface-variant">Netting, rails and fraud limits</p>
              </div>
              <span className="material-symbols-outlined ml-auto text-[16px] text-outline">chevron_right</span>
            </Link>
          )}
        </div>
      ) : (
        <div className="mt-4 space-y-2">
          {USER_LINKS.map((item) => (
            <Link
              key={item.title}
              to={item.to}
              className="flex items-center gap-3 rounded-2xl border border-transparent p-3 transition-colors hover:border-surface-container hover:bg-surface-container-low"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-surface-container text-on-surface-variant">
                <span className="material-symbols-outlined text-[18px]">{item.icon}</span>
              </div>
              <div className="min-w-0">
                <h3 className="text-xs font-bold text-on-surface">{item.title}</h3>
                <p className="mt-0.5 text-[11px] text-on-surface-variant">{item.sub}</p>
              </div>
              <span className="material-symbols-outlined ml-auto text-[16px] text-outline">chevron_right</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}