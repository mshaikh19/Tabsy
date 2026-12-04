import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { groupService } from "../../services";

const NAV_ROUTES = {
  overview: ["/dashboard"],
  groups: [
    "/groups",
    "/create-group",
    "/group-details",
    "/group-expenses",
    "/group-members",
    "/group-balances",
    "/group-activity",
    "/group-settings",
    "/group-edit",
    "/group-leave",
  ],
  expenses: [
    "/expenses",
    "/expense-details",
    "/split-expense",
    "/expense-edit",
    "/expense-delete",
    "/recurring-expenses",
    "/expense-history",
  ],
  activity: ["/activity", "/notifications"],
  balances: [
    "/balances",
    "/who-owes-whom",
    "/settle-up",
    "/payment-confirmation",
    "/pending-settlements",
    "/settlement-history",
    "/settlement-details",
    "/simplify-debts",
    "/payment-methods",
  ],
  friends: [
    "/friends",
    "/add-friend",
    "/friend-requests",
    "/friend-manage",
    "/friend-profile",
    "/friend-transactions",
    "/friend-balances",
    "/friend-activity",
  ],
  analytics: [
    "/analytics",
    "/monthly-report",
    "/yearly-report",
    "/category-drift",
    "/category-analysis",
    "/group-analysis",
    "/group-wise-analysis",
    "/individual-spending",
    "/expense-trends",
    "/report-builder",
    "/download-statements",
  ],
  categories: ["/categories"],
  settings: [
    "/account-settings",
    "/edit-profile",
    "/security-settings",
    "/privacy-settings",
    "/notification-settings",
    "/currency-settings",
    "/language-settings",
    "/theme-settings",
  ],
  quickActions: ["/quick-actions"],
  report: ["/report-incident"],
};

const normalizePath = (path) => path.replace(/\/+$/, "") || "/";

const matchesRoute = (pathname, route) => {
  const path = normalizePath(pathname);
  return path === route || path.startsWith(`${route}/`);
};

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

export default function AppLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState("");
  const [groups, setGroups] = useState([]);
  const [loadingGroups, setLoadingGroups] = useState(true);
  const activeSection = Object.entries(NAV_ROUTES).find(([, routes]) =>
    routes.some((route) => matchesRoute(pathname, route)),
  )?.[0];

  const handleSignOut = async () => {
    setSigningOut(true);
    setSignOutError("");
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      setSignOutError(
        error?.response?.data?.error?.message ||
          error?.response?.data?.message ||
          "Could not contact the server. You have been signed out on this device.",
      );
    } finally {
      setSigningOut(false);
    }
  };

  useEffect(() => {
    let mounted = true;
    groupService
      .list()
      .then((data) => {
        if (mounted) setGroups(data || []);
      })
      .catch(() => {
        if (mounted) setGroups([]);
      })
      .finally(() => {
        if (mounted) setLoadingGroups(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="bg-[#FAF8F5] text-zinc-900 font-sans antialiased min-h-screen p-3 md:p-5 lg:p-6 selection:bg-emerald-100 selection:text-emerald-900">
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <aside
        className={`fixed top-0 left-0 lg:top-3 lg:left-3 h-full lg:h-[calc(100vh-1.5rem)] w-72 overflow-y-auto bg-[#18181B] text-zinc-300 rounded-r-3xl lg:rounded-3xl p-5 flex flex-col justify-between shrink-0 shadow-xl shadow-zinc-900/5 border border-zinc-800/80 z-50 transform transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-500 flex items-center justify-center text-white shadow-sm font-bold">
                <span className="material-symbols-outlined text-[22px]">
                  payments
                </span>
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-white text-[19px] tracking-tight">
                    tabsy
                  </span>
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400" />
                </div>
                <span className="text-[10px] tracking-wider text-zinc-400 font-semibold uppercase block font-mono">
                  Shared Studio
                </span>
              </div>
            </div>
            <button
              className="w-8 h-8 rounded-xl flex items-center justify-center text-zinc-400 hover:text-white hover:bg-zinc-800/80 transition-all lg:hidden"
              title="Close menu"
              onClick={() => setSidebarOpen(false)}
            >
              <span className="material-symbols-outlined text-[19px]">
                close
              </span>
            </button>
          </div>

          <div className="relative">
            <span className="material-symbols-outlined absolute left-3.5 top-2.5 text-zinc-400 text-[18px]">
              search
            </span>
            <input
              className="w-full bg-zinc-800/80 text-zinc-200 text-[13px] pl-10 pr-12 py-2.5 rounded-2xl border border-zinc-700/50 focus:outline-none focus:border-emerald-500 placeholder:text-zinc-500 transition-colors"
              placeholder="Jump to tab or friend..."
              type="text"
            />
            <span className="absolute right-3 top-2.5 px-1.5 py-0.5 rounded-md bg-zinc-700/60 text-[10px] font-mono text-zinc-400">
              ⌘K
            </span>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 px-3 mb-1 font-mono">
              Main Hub
            </span>
            <Link
              className={getNavItemClass(activeSection === "overview")}
              aria-current={activeSection === "overview" ? "page" : undefined}
              to="/dashboard"
            >
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[20px]">
                  space_dashboard
                </span>
                <span>Overview</span>
              </div>
            </Link>
            <Link
              className={getNavItemClass(activeSection === "groups")}
              aria-current={activeSection === "groups" ? "page" : undefined}
              to="/groups"
            >
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[20px]">
                  folder_shared
                </span>
                <span>Groups</span>
              </div>
            </Link>
            <Link
              className={getNavItemClass(activeSection === "expenses")}
              aria-current={activeSection === "expenses" ? "page" : undefined}
              to="/expenses"
            >
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[20px]">
                  receipt_long
                </span>
                <span>Expenses</span>
              </div>
            </Link>
            <Link
              className={getNavItemClass(activeSection === "activity")}
              aria-current={activeSection === "activity" ? "page" : undefined}
              to="/notifications"
            >
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[20px]">
                  notifications_active
                </span>
                <span>Activity</span>
              </div>
            </Link>
            <Link
              className={getNavItemClass(activeSection === "balances")}
              aria-current={activeSection === "balances" ? "page" : undefined}
              to="/balances"
            >
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[20px]">
                  account_balance_wallet
                </span>
                <span>Balances</span>
              </div>
            </Link>
            <Link
              className={getNavItemClass(activeSection === "friends")}
              aria-current={activeSection === "friends" ? "page" : undefined}
              to="/friends"
            >
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[20px]">
                  diversity_3
                </span>
                <span>Friends</span>
              </div>
            </Link>
            <Link
              className={getNavItemClass(activeSection === "analytics")}
              aria-current={activeSection === "analytics" ? "page" : undefined}
              to="/analytics"
            >
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[20px]">
                  insights
                </span>
                <span>Analytics</span>
              </div>
            </Link>
            <Link
              className={getNavItemClass(activeSection === "categories")}
              aria-current={activeSection === "categories" ? "page" : undefined}
              to="/categories"
            >
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[20px]">
                  sell
                </span>
                <span>Categories</span>
              </div>
            </Link>
            <Link
              className={getNavItemClass(activeSection === "report")}
              aria-current={activeSection === "report" ? "page" : undefined}
              to="/report-incident"
            >
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[20px]">
                  report
                </span>
                <span>Report Incident</span>
              </div>
            </Link>
            <Link
              className={getNavItemClass(activeSection === "quickActions")}
              aria-current={activeSection === "quickActions" ? "page" : undefined}
              to="/quick-actions"
            >
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[20px]">
                  receipt_long
                </span>
                <span>Quick Actions</span>
              </div>
            </Link>
            <Link
              className={getNavItemClass(activeSection === "settings")}
              aria-current={activeSection === "settings" ? "page" : undefined}
              to="/account-settings"
            >
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[20px]">
                  settings
                </span>
                <span>Settings</span>
              </div>
            </Link>
          </div>
        </div>

        <div className="flex flex-col gap-1.5 pt-3 border-t border-zinc-800/80">
          <div className="flex items-center justify-between px-3 mb-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 font-mono">
              Shared Spaces
            </span>
            <button
              className="text-zinc-500 hover:text-zinc-300 text-[18px] leading-none"
              title="Create Space"
            >
              +
            </button>
          </div>
          {loadingGroups ? (
            <div className="px-3.5 py-2.5 text-zinc-500 text-xs">Loading spaces…</div>
          ) : groups.length === 0 ? (
            <div className="px-3.5 py-2.5 text-zinc-500 text-xs">No shared spaces yet</div>
          ) : (
            groups.map((g, idx) => {
              const groupId = g._id || g.id;
              const groupPath = `/groups/${groupId}`;
              const active = Boolean(groupId) && matchesRoute(pathname, groupPath);
              return (
                <Link
                  key={groupId || idx}
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-[13px] transition-all group ${
                    active
                      ? "bg-emerald-500/15 text-emerald-200 ring-1 ring-emerald-500/25"
                      : "text-zinc-300 hover:text-white hover:bg-zinc-800/50"
                  }`}
                  aria-current={active ? "page" : undefined}
                  to={groupPath}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shrink-0" />
                    <span className="truncate font-medium">{g.name}</span>
                  </div>
                  <span className="text-sm">{g.icon || "📁"}</span>
                </Link>
              );
            })
          )}
        </div>

        <div className="pt-4 border-t border-zinc-800/80">
          <div className="p-3 bg-zinc-900/90 rounded-2xl border border-zinc-800/90 flex items-center justify-between">
            <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-emerald-500 text-white font-bold text-[13px] flex items-center justify-center shrink-0 shadow-inner overflow-hidden">
              {user?.avatarUrl && String(user.avatarUrl).startsWith("http") ? (
                <img src={user.avatarUrl} alt="avatar" className="w-full h-full object-cover" />
              ) : (
                user?.avatarEmoji || getInitials(user?.name)
              )}
            </div>
              <div className="min-w-0">
                <p className="text-white text-[13px] font-bold truncate leading-tight">
                  {user?.name || "User"}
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
              <span className="material-symbols-outlined text-[17px]">
                settings
              </span>
            </button>
          </div>
          {signOutError && <p role="alert" className="px-3 pt-2 text-xs text-red-300">{signOutError}</p>}
          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            className="mt-2 flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-left text-[13px] font-semibold text-zinc-300 transition-colors hover:bg-red-500/10 hover:text-red-200 disabled:cursor-wait disabled:opacity-60"
          >
            <span className="material-symbols-outlined text-[20px]">logout</span>
            <span>{signingOut ? "Signing out…" : "Sign out"}</span>
          </button>
        </div>
      </aside>

      <div className="lg:ml-[19.5rem]">
        <div className="lg:hidden flex items-center justify-between mb-4">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="w-10 h-10 rounded-2xl bg-white border border-[#EFECE6] flex items-center justify-center text-zinc-700 shadow-sm"
          >
            <span className="material-symbols-outlined text-[22px]">menu</span>
          </button>
          <span className="font-extrabold text-[#18181B] text-lg">tabsy</span>
        </div>
        {children}
      </div>
    </div>
  );
}
