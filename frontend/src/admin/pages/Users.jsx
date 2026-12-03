import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../AdminLayout";
import { adminService } from "../../services";
import { avatarUrl as dicebearAvatar } from "../../utils/avatar";

const FILTERS = [
  { id: "all", label: "All Users", countKey: "all" },
  { id: "active", label: "Active", countKey: "active" },
  { id: "verified", label: "Verified", countKey: "verified" },
  { id: "admin", label: "Admins", countKey: "admin" },
];

const formatDate = (d) => {
  if (!d) return "";
  try {
    return new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  } catch {
    return "";
  }
};

const downloadCsv = (rows) => {
  const header = ["Name", "Email", "Username", "Role", "Verified", "Active", "Groups", "Joined"];
  const body = rows.map((u) =>
    [u.name, u.email, u.handle, u.role, u.emailVerified ? "Yes" : "No", u.active ? "Yes" : "No", u.groups, formatDate(u.joinedAt)]
      .map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`)
      .join(","),
  );
  const blob = new Blob([[header.join(","), ...body].join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "tabsy-users.csv";
  a.click();
  URL.revokeObjectURL(url);
};

export default function Users() {
  const navigate = useNavigate();
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(() => new Set());

  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [searchInput]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    setSelected(new Set());
    adminService
      .users({ search, filter, page, limit: 6 })
      .then((d) => { if (active) setData(d); })
      .catch((e) => { if (active) setError(e?.response?.data?.message || "Could not load users."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [search, filter, page]);

  const counts = data?.counts || {};
  const items = data?.items || [];
  const totalPages = data?.pages || 1;

  const allSelected = items.length > 0 && selected.size === items.length;

  const toggleAll = () => {
    setSelected(allSelected ? new Set() : new Set(items.map((u) => u.id)));
  };
  const toggleOne = (id) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectedRows = items.filter((u) => selected.has(u.id));

  const stats = [
    { label: "Total Users", value: counts.all ?? 0, icon: "badge", cls: "bg-emerald-50 text-emerald-600", sub: "Registered accounts" },
    { label: "Active", value: counts.active ?? 0, icon: "verified_user", cls: "bg-indigo-50 text-indigo-600", sub: "Finished setup" },
    { label: "Verified", value: counts.verified ?? 0, icon: "passkey", cls: "bg-emerald-50 text-emerald-600", sub: "Email confirmed" },
    { label: "Admins", value: counts.admin ?? 0, icon: "shield_person", cls: "bg-amber-50 text-amber-600", sub: "Staff accounts" },
  ];

  const pct = (n) => (counts.all ? Math.round((n / counts.all) * 1000) / 10 : 0);
  const needsReview = items.filter((u) => !u.emailVerified || !u.active).slice(0, 3);

  return (
    <AdminLayout>
      <div className="flex flex-col w-full pt-4 gap-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mt-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full bg-zinc-100 text-zinc-500 text-[10px] font-bold uppercase tracking-wider">People</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span className="text-[10px] font-bold text-emerald-600 tracking-wider uppercase">Live</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 tracking-tight">User Registry</h1>
            <p className="text-sm text-zinc-500 mt-0.5">Find people, check their status, and manage accounts.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => downloadCsv(selectedRows.length ? selectedRows : items)}
              className="flex items-center gap-1 px-4 py-2 rounded-xl bg-white text-zinc-800 text-sm font-bold shadow-sm border border-[#EFECE6] hover:bg-zinc-50 transition-colors"
            >
              <span className="material-symbols-outlined text-[18px] text-zinc-500">file_download</span>
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((s) => (
            <div key={s.label} className="p-5 rounded-2xl bg-white shadow-sm border border-[#EFECE6] flex flex-col justify-between relative overflow-hidden">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase text-zinc-500 tracking-wider">{s.label}</span>
                <span className={`w-8 h-8 rounded-xl flex items-center justify-center ${s.cls}`}>
                  <span className="material-symbols-outlined text-[20px]">{s.icon}</span>
                </span>
              </div>
              <div className="mt-4">
                <div className="text-3xl font-extrabold font-mono text-zinc-900 tracking-tight">{s.value}</div>
                <div className="text-xs text-zinc-500 mt-1">{s.sub}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Search + filters */}
        <div className="flex flex-col gap-3 p-4 rounded-2xl bg-white shadow-sm border border-[#EFECE6]">
          <div className="relative w-full">
            <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 text-[20px]">search</span>
            <input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 rounded-xl bg-zinc-50 text-zinc-900 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 placeholder:text-zinc-400 border border-transparent focus:border-emerald-500/30 transition-colors"
              placeholder="Search by name, email, or username..."
              type="text"
            />
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pt-1 pb-0.5">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => { setFilter(f.id); setPage(1); }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap flex items-center gap-1.5 transition-colors ${
                  filter === f.id ? "bg-emerald-600 text-white shadow-sm" : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200"
                }`}
              >
                <span>{f.label}</span>
                <span className={`px-1.5 rounded-full text-[11px] ${filter === f.id ? "bg-white/25" : "bg-zinc-200 text-zinc-600"}`}>
                  {counts[f.countKey] ?? 0}
                </span>
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div role="alert" className="rounded-xl border border-red-200 bg-red-50 text-red-700 text-sm px-4 py-3">{error}</div>
        )}

        {/* Main split */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left: list */}
          <div className="xl:col-span-8 flex flex-col gap-4">
            <div className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-zinc-100 text-zinc-600">
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={toggleAll}
                    className="w-4 h-4 rounded text-emerald-600 focus:ring-0 cursor-pointer"
                  />
                  <span className="text-[11px] font-bold uppercase text-zinc-800">Select All (Showing {items.length} of {data?.total ?? 0})</span>
                </label>
                <span className="text-zinc-300 font-bold">|</span>
                <span className="text-xs"><span className="font-semibold text-zinc-900">{selected.size}</span> selected</span>
              </div>
              {selected.size > 0 && (
                <button type="button" onClick={() => setSelected(new Set())} className="text-xs font-bold text-zinc-500 hover:text-zinc-900">Clear</button>
              )}
            </div>

            <div className="flex flex-col gap-2.5">
              {loading ? (
                <div className="p-6 rounded-2xl bg-white shadow-sm border border-[#EFECE6] text-sm text-zinc-500 text-center">Loading users...</div>
              ) : items.length === 0 ? (
                <div className="p-6 rounded-2xl bg-white shadow-sm border border-[#EFECE6] text-sm text-zinc-500 text-center">No users found.</div>
              ) : (
                items.map((u) => (
                  <div key={u.id} className="p-4 rounded-2xl bg-white shadow-sm border border-[#EFECE6] hover:shadow-md transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="flex items-start sm:items-center gap-3 min-w-0">
                      <input
                        type="checkbox"
                        checked={selected.has(u.id)}
                        onChange={() => toggleOne(u.id)}
                        className="mt-1 sm:mt-0 w-4 h-4 rounded text-emerald-600 focus:ring-0 cursor-pointer"
                      />
                      <div className="relative shrink-0">
                        <img
                          src={u.avatarUrl || dicebearAvatar(u.email || u.name)}
                          alt={u.name}
                          className="w-12 h-12 rounded-2xl object-cover shadow-sm bg-emerald-50"
                        />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-bold text-zinc-900 truncate">{u.name}</span>
                          {u.handle && <span className="text-[11px] text-zinc-400 truncate">@{u.handle}</span>}
                          {u.role === "admin" && (
                            <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 text-[10px] font-bold uppercase">Admin</span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-0.5 text-xs text-zinc-500 flex-wrap">
                          <span className="truncate">{u.email}</span>
                          <span className="text-zinc-300">•</span>
                          <span className="whitespace-nowrap">Joined {formatDate(u.joinedAt)}</span>
                          <span className="text-zinc-300">•</span>
                          <span className="whitespace-nowrap">{u.groups} {u.groups === 1 ? "group" : "groups"}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 lg:ml-auto shrink-0">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold whitespace-nowrap ${u.emailVerified ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-600"}`}>
                        {u.emailVerified ? "Verified" : "Unverified"}
                      </span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold whitespace-nowrap ${u.active ? "bg-indigo-50 text-indigo-700" : "bg-zinc-100 text-zinc-500"}`}>
                        {u.active ? "Active" : "New"}
                      </span>
                      {u.frozen && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold whitespace-nowrap bg-red-50 text-red-700">Frozen</span>
                      )}
                      <button type="button" title="View" onClick={() => navigate(`/admin/users/${u.id}`)} className="p-2 rounded-xl bg-zinc-100 text-zinc-700 hover:bg-zinc-200 transition-colors">
                        <span className="material-symbols-outlined text-[18px]">visibility</span>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Pagination */}
            {!loading && items.length > 0 && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 rounded-2xl bg-white shadow-sm border border-[#EFECE6]">
                <span className="text-xs text-zinc-500">Page {data.page} of {totalPages} · {data.total} users</span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page <= 1}
                    className="w-8 h-8 rounded-xl bg-zinc-100 text-zinc-600 hover:bg-zinc-200 flex items-center justify-center transition-colors disabled:opacity-40"
                  >
                    <span className="material-symbols-outlined text-[18px]">chevron_left</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page >= totalPages}
                    className="w-8 h-8 rounded-xl bg-zinc-100 text-zinc-600 hover:bg-zinc-200 flex items-center justify-center transition-colors disabled:opacity-40"
                  >
                    <span className="material-symbols-outlined text-[18px]">chevron_right</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right: triage + pulse */}
          <div className="xl:col-span-4 flex flex-col gap-4">
            <div className="p-6 rounded-2xl bg-white shadow-sm border border-[#EFECE6] flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
                  <h2 className="text-base font-extrabold text-zinc-900">Needs Review</h2>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-red-50 text-red-600 text-[10px] font-bold uppercase">{needsReview.length} Pending</span>
              </div>
              <p className="text-xs text-zinc-500">People on this page who haven't finished setup or verified their email.</p>
              <div className="flex flex-col gap-2">
                {needsReview.length === 0 ? (
                  <p className="text-sm text-zinc-500">Everyone here is verified and active.</p>
                ) : (
                  needsReview.map((u) => (
                    <div key={u.id} className="p-3 rounded-xl bg-zinc-50 flex flex-col gap-2">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-2">
                          <img
                            src={u.avatarUrl || dicebearAvatar(u.email || u.name)}
                            alt={u.name}
                            className="w-7 h-7 rounded-lg object-cover bg-rose-50"
                          />
                          <div>
                            <div className="text-sm font-semibold text-zinc-900 leading-tight">{u.name}</div>
                            <div className="text-[11px] font-bold text-rose-600">{!u.emailVerified ? "Email not verified" : "Setup incomplete"}</div>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 pt-1">
                        <button type="button" className="flex-1 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition-colors">Review</button>
                        <button type="button" className="px-3 py-1.5 rounded-lg bg-zinc-100 text-zinc-700 text-xs font-bold hover:bg-zinc-200 transition-colors">Dismiss</button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-white shadow-sm border border-[#EFECE6] flex flex-col gap-4">
              <h3 className="text-base font-extrabold text-zinc-900">Account Status Breakdown</h3>
              <div className="flex flex-col gap-3">
                {[
                  { label: "Verified email", value: pct(counts.verified ?? 0), cls: "bg-emerald-500" },
                  { label: "Active (setup done)", value: pct(counts.active ?? 0), cls: "bg-indigo-500" },
                  { label: "Admins", value: pct(counts.admin ?? 0), cls: "bg-amber-500" },
                ].map((row) => (
                  <div key={row.label}>
                    <div className="flex justify-between text-xs font-medium mb-1">
                      <span className="text-zinc-700">{row.label}</span>
                      <span className="text-zinc-900 font-semibold font-mono">{row.value}%</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-zinc-100 overflow-hidden">
                      <div className={`h-full ${row.cls} rounded-full`} style={{ width: `${row.value}%` }} />
                    </div>
                  </div>
                ))}
              </div>
              <div className="p-3 rounded-xl bg-zinc-50 flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px] text-zinc-500">info</span>
                <span className="text-[12px] text-zinc-500 leading-snug">New accounts can join groups but have limited features until setup is complete.</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}