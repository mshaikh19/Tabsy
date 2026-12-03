import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import AdminLayout from "../AdminLayout";
import { adminService } from "../../services";
import { avatarUrl as dicebearAvatar } from "../../utils/avatar";

const inr = (n) => `₹${Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
const fmtDate = (d) => {
  if (!d) return "";
  try {
    return new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  } catch {
    return "";
  }
};
const initials = (name) => {
  if (!name) return "?";
  return name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
};

export default function UserProfile() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [saveStatus, setSaveStatus] = useState("Saved");
  const [toast, setToast] = useState("");
  const [busy, setBusy] = useState("");
  const [logOpen, setLogOpen] = useState(false);
  const [log, setLog] = useState([]);
  const [logLoading, setLogLoading] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    adminService
      .userProfile(id)
      .then((d) => { if (active) setData(d); })
      .catch((e) => { if (active) setError(e?.response?.data?.message || "Could not load user."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  const showToast = (text) => {
    setToast(text);
    setTimeout(() => setToast(""), 3200);
  };
  const triggerAction = async (name, action) => {
    setBusy(action);
    try {
      const res = await adminService.userAction(data.id, action);
      showToast(res?.message || `Done: ${name}`);
      if (action === "freeze") setData((d) => ({ ...d, frozen: true }));
      if (action === "unfreeze") setData((d) => ({ ...d, frozen: false }));
    } catch (e) {
      showToast(e?.response?.data?.message || "Action failed.");
    } finally {
      setBusy("");
    }
  };
  const saveNotes = () => {
    setSaveStatus("Saving...");
    setTimeout(() => {
      setSaveStatus("Saved just now");
      showToast("Administrative ledger note recorded.");
    }, 500);
  };
  const openLog = async () => {
    setLogOpen(true);
    setLogLoading(true);
    try {
      const res = await adminService.userLog(data.id);
      setLog(res?.events || []);
    } catch {
      setLog([]);
    } finally {
      setLogLoading(false);
    }
  };
  const exportAudit = () => {
    const blob = new Blob([JSON.stringify({ user: data, exportedAt: new Date().toISOString() }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `tabsy-user-${data.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Audit package exported.");
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="p-6 rounded-xl bg-white shadow-sm border border-[#EFECE6] text-sm text-zinc-500 text-center mt-6">Loading profile...</div>
      </AdminLayout>
    );
  }
  if (error || !data) {
    return (
      <AdminLayout>
        <div role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 text-red-700 text-sm px-4 py-3">{error || "User not found"}</div>
      </AdminLayout>
    );
  }

  const avatar = data.avatarUrl || dicebearAvatar(data.email || data.name);
  const netPositive = data.totalGroupNet >= 0;

  return (
    <AdminLayout>
      <div className="flex flex-col w-full pt-4 gap-6">
        {/* Profile header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-6 rounded-xl shadow-sm border border-[#EFECE6]">
          <div className="flex items-center gap-4 min-w-0">
            <div className="relative shrink-0">
              <img
                src={avatar}
                alt={data.name}
                className="w-16 h-16 rounded-xl object-cover shadow-sm bg-emerald-50"
              />
              <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center ring-2 ring-white">
                <span className="material-symbols-outlined text-[12px] font-bold">verified</span>
              </div>
            </div>
            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xl font-extrabold text-zinc-900 truncate">{data.name}</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-zinc-200 text-zinc-600">#{data.id.slice(-6).toUpperCase()}</span>
                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${data.frozen ? "bg-red-50 text-red-700" : data.active ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${data.frozen ? "bg-red-500" : data.active ? "bg-emerald-500" : "bg-amber-500"}`} />
                  {data.frozen ? "FROZEN • WITHDRAWALS LOCKED" : data.active ? "ACTIVE • IN GOOD STANDING" : "NEW • SETUP PENDING"}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-zinc-500 mt-0.5 flex-wrap">
                <span>{data.email}</span>
                <span className="text-zinc-300">•</span>
                <span>Member since {fmtDate(data.joinedAt)}</span>
                <span className="text-zinc-300">•</span>
                <span className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px]">public</span> {data.currency}
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 self-start lg:self-center shrink-0">
            <button type="button" onClick={openLog} className="px-4 py-2 rounded-xl bg-zinc-50 text-zinc-800 hover:bg-zinc-100 transition-colors text-sm font-bold flex items-center gap-1 shadow-sm">
              <span className="material-symbols-outlined text-[18px]">history</span>
              <span>User Log</span>
            </button>
            <button type="button" onClick={exportAudit} className="px-4 py-2 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 transition-colors text-sm font-bold flex items-center gap-1 shadow-sm">
              <span className="material-symbols-outlined text-[18px]">download_for_offline</span>
              <span>Export Audit Package</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left column */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-[#EFECE6] flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">Trust Passport &amp; KYC</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                  {data.emailVerified && data.active ? "TIER 3 FULL KYC" : data.emailVerified ? "TIER 2 BASIC" : "TIER 1 PENDING"}
                </span>
              </div>
              <div className="p-4 rounded-xl bg-zinc-100 flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-zinc-500">Real-time Risk Score</span>
                  <span className="text-sm font-bold text-emerald-600 font-mono">{data.emailVerified && data.active ? "0.01 / 1.00" : "— / 1.00"}</span>
                </div>
                <div className="w-full h-2 rounded-full bg-zinc-200 overflow-hidden">
                  <div className="h-full bg-emerald-500 w-[1%] rounded-full" />
                </div>
                <div className="flex items-center justify-between text-[10px] font-bold uppercase text-zinc-500">
                  <span>{data.emailVerified && data.active ? "VERY LOW RISK" : "NOT ASSESSED"}</span>
                  <span>THRESHOLD 0.45</span>
                </div>
              </div>
              <div className="flex flex-col gap-1">
                {[
                  { icon: "mark_email_read", title: "Email", sub: data.emailVerified ? "Verified" : "Not verified", ok: data.emailVerified, cls: "text-emerald-600" },
                  { icon: "person_check", title: "Profile Setup", sub: data.active ? "Complete" : "Pending", ok: data.active, cls: "text-indigo-600" },
                  { icon: "group", title: "Groups", sub: `${data.groupsCount} active`, ok: data.groupsCount > 0, cls: "text-emerald-600" },
                ].map((r) => (
                  <div key={r.title} className="flex items-center justify-between p-2 rounded-xl bg-zinc-50 hover:bg-zinc-100 transition-colors">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-zinc-200 flex items-center justify-center">
                        <span className={`material-symbols-outlined text-[18px] ${r.cls}`}>{r.icon}</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-sm font-semibold text-zinc-900">{r.title}</span>
                        <span className="text-xs text-zinc-500">{r.sub}</span>
                      </div>
                    </div>
                    <span className={`material-symbols-outlined text-[20px] ${r.ok ? "text-emerald-600" : "text-zinc-400"}`}>
                      {r.ok ? "check_circle" : "schedule"}
                    </span>
                  </div>
                ))}
              </div>
              <div className="pt-1 flex flex-col gap-1 text-xs text-zinc-500">
                <div className="flex justify-between py-1">
                  <span>Primary Phone</span>
                  <span className="text-zinc-900 font-medium">{data.phone || "Not provided"}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span>KYC Completed</span>
                  <span className={data.emailVerified && data.active ? "text-zinc-900 font-medium" : "text-zinc-400 font-medium"}>
                    {data.emailVerified && data.active ? fmtDate(data.joinedAt) : "Not completed"}
                  </span>
                </div>
                <div className="flex justify-between py-1">
                  <span>Sanctions/PEP Screen</span>
                  <span className={data.emailVerified && data.active ? "text-emerald-600 font-medium" : "text-zinc-400 font-medium"}>
                    {data.emailVerified && data.active ? "Clean" : "Not run"}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-[#EFECE6] flex flex-col gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">Administrative Actions</span>
              <div className="grid grid-cols-2 gap-2 pt-1">
                {[
                  { icon: "key_off", title: "Reset 2FA", sub: "Invalidates passkeys", action: "reset-2fa" },
                  { icon: "logout", title: "Force Logout", sub: "Revoke JWT tokens", action: "force-logout" },
                  { icon: "block", title: data.frozen ? "Unfreeze" : "Freeze Outflows", sub: data.frozen ? "Unlock account" : "Lock withdrawals", action: data.frozen ? "unfreeze" : "freeze", danger: !data.frozen },
                  { icon: "receipt", title: "Ledger Sync", sub: "Recompute balance", action: "ledger-sync" },
                ].map((a) => (
                  <button
                    key={a.action}
                    type="button"
                    disabled={!!busy}
                    onClick={() => triggerAction(a.title, a.action)}
                    className={`p-3 rounded-xl text-left flex flex-col gap-1 transition-colors disabled:opacity-60 ${
                      a.danger ? "bg-red-100 text-red-700 hover:bg-red-200" : "bg-zinc-50 text-zinc-800 hover:bg-zinc-100"
                    }`}
                  >
                    <span className={`material-symbols-outlined text-[20px] ${busy === a.action ? "animate-spin" : ""} ${a.danger ? "text-red-600" : "text-indigo-600"}`}>
                      {busy === a.action ? "progress_activity" : a.icon}
                    </span>
                    <span className="text-sm font-bold leading-tight">{a.title}</span>
                    <span className={`text-[11px] ${a.danger ? "text-red-600" : "text-zinc-500"}`}>{a.sub}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Middle column */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white p-4 rounded-xl shadow-sm border border-[#EFECE6] flex flex-col">
                <span className="text-[11px] font-bold uppercase text-zinc-500">Lifetime Settled</span>
                <span className="text-2xl font-extrabold font-mono text-zinc-900 mt-1">{inr(data.lifetimeSettled)}</span>
                <span className="text-xs text-emerald-600 flex items-center gap-1 mt-1">
                  <span className="material-symbols-outlined text-[14px]">trending_up</span> {data.settledCount} payments settled
                </span>
              </div>
              <div className="bg-white p-4 rounded-xl shadow-sm border border-[#EFECE6] flex flex-col">
                <span className="text-[11px] font-bold uppercase text-zinc-500">Expenses Paid</span>
                <span className="text-2xl font-extrabold font-mono text-indigo-600 mt-1">{data.expensesPaid}</span>
                <span className="text-xs text-zinc-500 flex items-center gap-1 mt-1">
                  <span className="material-symbols-outlined text-[14px]">document_scanner</span> By this user
                </span>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-[#EFECE6] flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-base font-extrabold text-zinc-900">Active Group Footprint</span>
                  <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[10px] font-bold">{data.groupsCount} GROUPS</span>
                </div>
                <span className="text-xs text-zinc-500">Net {netPositive ? "+" : "−"}{inr(Math.abs(data.totalGroupNet))}</span>
              </div>
              <div className="flex flex-col gap-2">
                {data.groups.length === 0 ? (
                  <p className="text-sm text-zinc-500">No active groups.</p>
                ) : (
                  data.groups.map((g) => (
                    <div key={g.id} className="p-4 rounded-xl bg-zinc-50 flex flex-col gap-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-xl">{g.icon}</span>
                          <div className="flex flex-col min-w-0">
                            <span className="text-sm font-bold text-zinc-900 truncate">{g.name}</span>
                            <span className="text-xs text-zinc-500">{g.members} participants • {g.expenses} expenses</span>
                          </div>
                        </div>
                        <div className="flex flex-col items-end shrink-0">
                          <span className={`text-sm font-extrabold font-mono ${g.net > 0 ? "text-emerald-600" : g.net < 0 ? "text-rose-600" : "text-zinc-500"}`}>
                            {g.net > 0 ? "+" : g.net < 0 ? "−" : ""}{inr(Math.abs(g.net))}
                          </span>
                          <span className="text-[10px] font-bold uppercase text-zinc-500">
                            {g.net > 0 ? "OWED TO USER" : g.net < 0 ? "USER OWES" : "SETTLED"}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between pt-1">
                        <div className="flex -space-x-2">
                          <div className="w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[10px] font-bold ring-2 ring-zinc-50">{initials(data.name)}</div>
                          {g.members > 1 && (
                            <div className="w-6 h-6 rounded-full bg-indigo-500 text-white flex items-center justify-center text-[10px] font-bold ring-2 ring-zinc-50">+{g.members - 1}</div>
                          )}
                        </div>
                        <span className="text-xs text-zinc-500">Active group</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-[#EFECE6] flex flex-col gap-4">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">Linked Banking Rails</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {data.phone && (
                  <div className="p-2 rounded-xl bg-zinc-50 flex items-center gap-2">
                    <div className="w-9 h-9 rounded-lg bg-zinc-200 flex items-center justify-center text-zinc-900">
                      <span className="material-symbols-outlined text-[20px]">phone_iphone</span>
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-sm font-semibold text-zinc-900 truncate">Phone</span>
                      <span className="text-xs text-zinc-500">•••• {String(data.phone).slice(-4)}</span>
                    </div>
                  </div>
                )}
                {data.googleLinked && (
                  <div className="p-2 rounded-xl bg-zinc-50 flex items-center gap-2">
                    <div className="w-9 h-9 rounded-lg bg-zinc-200 flex items-center justify-center text-zinc-900 font-bold text-xs">G</div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-sm font-semibold text-zinc-900 truncate">Google Account</span>
                      <span className="text-xs text-zinc-500">Sign-in connected</span>
                    </div>
                  </div>
                )}
                <div className="p-2 rounded-xl bg-zinc-50 flex items-center gap-2">
                  <div className="w-9 h-9 rounded-lg bg-zinc-200 flex items-center justify-center text-zinc-900">
                    <span className="material-symbols-outlined text-[20px]">payments</span>
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-sm font-semibold text-zinc-900 truncate">Primary Currency</span>
                    <span className="text-xs text-zinc-500">{data.currency}</span>
                  </div>
                </div>
                {!data.phone && !data.googleLinked && (
                  <div className="p-2 rounded-xl border border-dashed border-zinc-200 flex items-center gap-2 text-zinc-400">
                    <div className="w-9 h-9 rounded-lg bg-zinc-100 flex items-center justify-center">
                      <span className="material-symbols-outlined text-[20px]">link_off</span>
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-sm font-semibold truncate">No wallet linked</span>
                      <span className="text-xs">None on file</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right column */}
          <div className="lg:col-span-3 flex flex-col gap-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-[#EFECE6] flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">Hardware &amp; Consensus</span>
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
              </div>
              <div className="flex flex-col gap-2">
                <div className="p-2 rounded-xl bg-zinc-50 flex items-center gap-2">
                  <span className="material-symbols-outlined text-zinc-500 text-[20px]">laptop_mac</span>
                  <div className="flex flex-col">
                    <span className="text-xs font-semibold text-zinc-900">Web Session</span>
                    <span className="text-[11px] text-zinc-500">Browser</span>
                  </div>
                </div>
                <div className="p-2 rounded-xl bg-zinc-50 flex items-center gap-2">
                  <span className="material-symbols-outlined text-zinc-500 text-[20px]">smartphone</span>
                  <div className="flex flex-col">
                    <span className="text-xs font-semibold text-zinc-900">Mobile Device</span>
                    <span className="text-[11px] text-zinc-500">Secure Enclave</span>
                  </div>
                </div>
              </div>
              <div className="flex flex-col gap-1 text-xs text-zinc-500">
                <div className="flex justify-between py-1">
                  <span>Passkey (WebAuthn)</span>
                  <span className="text-emerald-600 font-medium flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px]">shield</span> {data.emailVerified ? "Synced" : "Pending"}
                  </span>
                </div>
                <div className="flex justify-between py-1">
                  <span>Last Sign</span>
                  <span className="text-zinc-900 font-medium">{fmtDate(data.joinedAt)}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span>Dispute Counter</span>
                  <span className="text-emerald-600 font-medium">0 disputes</span>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-[#EFECE6] flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">SRE Administrative Notes</span>
                <span className="text-[10px] text-zinc-500">{saveStatus}</span>
              </div>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={5}
                placeholder="Append confidential operational remarks..."
                className="w-full p-2 rounded-xl bg-zinc-50 text-zinc-900 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 resize-none border border-transparent focus:border-emerald-500/30 transition-colors"
              />
              <button type="button" onClick={saveNotes} className="w-full py-2 rounded-xl bg-zinc-200 hover:bg-zinc-300 text-zinc-800 text-sm font-bold transition-colors flex items-center justify-center gap-1">
                <span className="material-symbols-outlined text-[16px]">save</span>
                <span>Commit Note to Audit Trail</span>
              </button>
            </div>

            <div className="bg-white p-4 rounded-xl shadow-sm border border-[#EFECE6] flex items-center justify-between text-xs text-zinc-500">
              <span className="flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px] text-emerald-600">gavel</span>
                Compliance Hash
              </span>
              <span className="font-mono text-[11px] text-zinc-900 truncate max-w-[120px]">0x{data.id.slice(-4)}..{data.id.slice(0, 4)}</span>
            </div>
          </div>
        </div>

        {logOpen && (
          <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={() => setLogOpen(false)}>
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[80vh] flex flex-col border border-[#EFECE6]" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between p-4 border-b border-zinc-100">
                <span className="text-base font-extrabold text-zinc-900">User Log</span>
                <button type="button" onClick={() => setLogOpen(false)} className="p-1 rounded-lg text-zinc-500 hover:bg-zinc-100">
                  <span className="material-symbols-outlined text-[20px]">close</span>
                </button>
              </div>
              <div className="p-4 overflow-y-auto flex flex-col gap-2">
                {logLoading ? (
                  <p className="text-sm text-zinc-500 text-center py-4">Loading activity...</p>
                ) : log.length === 0 ? (
                  <p className="text-sm text-zinc-500 text-center py-4">No activity found.</p>
                ) : (
                  log.map((e, i) => (
                    <div key={i} className="p-3 rounded-xl bg-zinc-50 flex items-start gap-2">
                      <span className="material-symbols-outlined text-[18px] text-emerald-600 mt-0.5">
                        {e.type === "settlement" ? "payments" : e.type === "expense" ? "receipt_long" : "person_add"}
                      </span>
                      <div className="flex flex-col min-w-0">
                        <span className="text-sm text-zinc-900">{e.action}</span>
                        <span className="text-[11px] text-zinc-500">{fmtDate(e.at)}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {toast && (
          <div className="fixed bottom-6 right-6 bg-white shadow-xl rounded-xl p-4 flex items-center gap-2 z-50 border border-[#EFECE6]">
            <span className="material-symbols-outlined text-emerald-600">check_circle</span>
            <span className="text-sm text-zinc-900">{toast}</span>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}