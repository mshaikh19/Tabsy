import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const NAV = [
  { section: "Operations" },
  { id: "overview", label: "Overview", icon: "space_dashboard", to: "/admin" },
  { id: "users", label: "Users", icon: "group", to: "/admin/users" },
  { id: "groups", label: "Groups", icon: "folder_shared", to: "/admin/groups" },
  { id: "expenses", label: "Expenses", icon: "account_balance_wallet", to: "/admin/expenses" },
  { id: "settlements", label: "Settlements", icon: "sync_alt", to: "/admin/settlements" },
  { id: "reports", label: "Reports & Triage", icon: "warning", to: "/admin/reports" },
  { id: "support", label: "Support Desk", icon: "support_agent", to: "/admin/support" },
  { section: "Platform" },
  { id: "categories", label: "Categories", icon: "category", to: "/admin/categories" },
  { id: "analytics", label: "Analytics", icon: "monitoring", to: "/admin/analytics" },
  { id: "audit", label: "Audit Logs", icon: "history_edu", to: "/admin/audit-logs" },
];

const normalizePath = (path) => path.replace(/\/+$/, "") || "/";

const getNavItemClass = (active) =>
  `flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-[13.5px] transition-all ${
    active
      ? "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/25 font-semibold"
      : "text-zinc-400 hover:text-white hover:bg-zinc-800/40 font-medium"
  }`;

const getInitials = (name) => {
  if (!name) return "?";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
};

export default function AdminSidebar({ open, onClose }) {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const path = normalizePath(pathname);

  return (
    <>
      {open && (
        <div className="fixed inset-0 bg-black/40 z-40 lg:hidden" onClick={onClose} />
      )}
      <aside
        className={`fixed top-0 left-0 lg:top-3 lg:left-3 h-full lg:h-[calc(100vh-1.5rem)] w-72 bg-[#18181B] text-zinc-300 rounded-r-3xl lg:rounded-3xl p-5 flex flex-col justify-between shrink-0 shadow-xl shadow-zinc-900/5 border border-zinc-800/80 z-50 transform transition-transform duration-300 ${
          open ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        <div className="flex flex-col gap-6 overflow-y-auto">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-500 flex items-center justify-center text-white shadow-sm font-bold">
                <span className="material-symbols-outlined text-[22px]">shield_person</span>
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-white text-[19px] tracking-tight">tabsy</span>
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400" />
                </div>
                <span className="text-[10px] tracking-wider text-zinc-400 font-semibold uppercase block font-mono">
                  Admin Console
                </span>
              </div>
            </div>
            <button
              className="w-8 h-8 rounded-xl flex items-center justify-center text-zinc-400 hover:text-white hover:bg-zinc-800/80 transition-all lg:hidden"
              title="Close menu"
              onClick={onClose}
            >
              <span className="material-symbols-outlined text-[19px]">close</span>
            </button>
          </div>

          <div className="flex flex-col gap-1.5">
            {NAV.map((item, i) =>
              item.section ? (
                <span
                  key={`s-${i}`}
                  className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 px-3 mt-2 mb-1 font-mono"
                >
                  {item.section}
                </span>
              ) : (
                <Link
                  key={item.id}
                  className={getNavItemClass(path === item.to)}
                  aria-current={path === item.to ? "page" : undefined}
                  to={item.to}
                >
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
                    <span>{item.label}</span>
                  </div>
                </Link>
              ),
            )}
          </div>
        </div>

        <div className="pt-4 border-t border-zinc-800/80">
          <div className="p-3 bg-zinc-900/90 rounded-2xl border border-zinc-800/90 flex items-center justify-between">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-emerald-500 text-white font-bold text-[13px] flex items-center justify-center shrink-0 shadow-inner overflow-hidden">
                {user?.avatarUrl ? (
                  <img src={user.avatarUrl} alt="avatar" className="w-full h-full object-cover" />
                ) : (
                  getInitials(user?.name)
                )}
              </div>
              <div className="min-w-0">
                <p className="text-white text-[13px] font-bold truncate leading-tight">
                  {user?.name || "Admin"}
                </p>
                <p className="text-zinc-400 text-[11px] font-mono truncate">
                  {user?.email || ""}
                </p>
              </div>
            </div>
            <button
              className="w-7 h-7 rounded-lg flex items-center justify-center text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
              title="Account settings"
              type="button"
              onClick={() => window.location.assign("/account-settings")}
            >
              <span className="material-symbols-outlined text-[17px]">settings</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}