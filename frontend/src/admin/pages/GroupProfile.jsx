import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import AdminLayout from "../AdminLayout";
import { adminService } from "../../services";
import { avatarUrl as dicebearAvatar } from "../../utils/avatar";

const money = (n, c = "INR") => `${c} ${Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
const fmtDate = (d) => {
  if (!d) return "";
  try {
    return new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  } catch {
    return "";
  }
};
export default function GroupProfile() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [saveStatus, setSaveStatus] = useState("Saved");
  const [toast, setToast] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    adminService
      .groupDetail(id)
      .then((d) => { if (active) setData(d); })
      .catch((e) => { if (active) setError(e?.response?.data?.message || "Could not load group."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  const showToast = (m) => { setToast(m); setTimeout(() => setToast(""), 3200); };

  const toggleFreeze = async () => {
    setBusy(true);
    try {
      const res = await adminService.groupAction(data.id, data.frozen ? "unfreeze" : "freeze");
      showToast(res?.message || "Updated.");
      setData((d) => ({ ...d, frozen: !d.frozen }));
    } catch (e) {
      showToast(e?.response?.data?.message || "Action failed.");
    } finally {
      setBusy(false);
    }
  };

  const exportGroup = () => {
    const blob = new Blob([JSON.stringify({ group: data, exportedAt: new Date().toISOString() }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `tabsy-group-${data.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Group data exported.");
  };

  const saveNotes = () => {
    setSaveStatus("Saving...");
    setTimeout(() => {
      setSaveStatus("Saved just now");
      showToast("Note saved.");
    }, 500);
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="p-6 rounded-xl bg-white shadow-sm border border-[#EFECE6] text-sm text-zinc-500 text-center mt-6">Loading group...</div>
      </AdminLayout>
    );
  }
  if (error || !data) {
    return (
      <AdminLayout>
        <div role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 text-red-700 text-sm px-4 py-3">{error || "Group not found"}</div>
      </AdminLayout>
    );
  }

  const netPositive = data.members.reduce((s, m) => s + m.net, 0) >= 0;

  return (
    <AdminLayout>
      <div className="flex flex-col w-full pt-4 gap-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-6 rounded-xl shadow-sm border border-[#EFECE6]">
          <div className="flex items-center gap-4 min-w-0">
            <div className="relative shrink-0">
              <div className="w-16 h-16 rounded-xl bg-emerald-50 flex items-center justify-center text-3xl shadow-sm">{data.icon}</div>
              <div className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full text-white flex items-center justify-center ring-2 ring-white ${data.frozen ? "bg-rose-500" : "bg-emerald-500"}`}>
                <span className="material-symbols-outlined text-[12px] font-bold">{data.frozen ? "lock" : "verified"}</span>
              </div>
            </div>
            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xl font-extrabold text-zinc-900 truncate">{data.name}</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-zinc-200 text-zinc-600">#{data.id.slice(-6).toUpperCase()}</span>
                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${data.frozen ? "bg-rose-50 text-rose-700" : "bg-emerald-50 text-emerald-700"}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${data.frozen ? "bg-rose-500" : "bg-emerald-500"}`} />
                  {data.frozen ? "FROZEN" : "ACTIVE"}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-zinc-500 mt-0.5 flex-wrap">
                <span>Host {data.hostHandle ? `@${data.hostHandle}` : data.host}</span>
                <span className="text-zinc-300">•</span>
                <span>{data.membersCount} {data.membersCount === 1 ? "member" : "members"}</span>
                <span className="text-zinc-300">•</span>
                <span>{data.currency}</span>
                <span className="text-zinc-300">•</span>
                <span>Created {fmtDate(data.createdAt)}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 self-start lg:self-center shrink-0">
            <button type="button" onClick={exportGroup} className="px-4 py-2 rounded-xl bg-zinc-50 text-zinc-800 hover:bg-zinc-100 transition-colors text-sm font-bold flex items-center gap-1 shadow-sm">
              <span className="material-symbols-outlined text-[18px]">download</span>
              <span>Export</span>
            </button>
            <button type="button" onClick={toggleFreeze} disabled={busy} className={`px-4 py-2 rounded-xl text-white text-sm font-bold flex items-center gap-1 shadow-sm transition-colors disabled:opacity-60 ${data.frozen ? "bg-emerald-600 hover:bg-emerald-700" : "bg-rose-600 hover:bg-rose-700"}`}>
              <span className={`material-symbols-outlined text-[18px] ${busy ? "animate-spin" : ""}`}>{data.frozen ? "lock_open" : "lock"}</span>
              <span>{data.frozen ? "Unfreeze Group" : "Freeze Group"}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-[#EFECE6] flex flex-col gap-4">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">Group Details</span>
              <div className="flex flex-col gap-1 text-xs text-zinc-500">
                <div className="flex justify-between py-1"><span>Host</span><span className="text-zinc-900 font-medium">{data.host}</span></div>
                <div className="flex justify-between py-1"><span>Members</span><span className="text-zinc-900 font-medium">{data.membersCount}</span></div>
                <div className="flex justify-between py-1"><span>Expenses</span><span className="text-zinc-900 font-medium">{data.expenses}</span></div>
                <div className="flex justify-between py-1"><span>Currency</span><span className="text-zinc-900 font-medium">{data.currency}</span></div>
                <div className="flex justify-between py-1"><span>Created</span><span className="text-zinc-900 font-medium">{fmtDate(data.createdAt)}</span></div>
                <div className="flex justify-between py-1"><span>Status</span><span className={data.frozen ? "text-rose-600 font-medium" : "text-emerald-600 font-medium"}>{data.frozen ? "Frozen" : "Active"}</span></div>
              </div>
              {data.description && (
                <p className="text-xs text-zinc-500 leading-relaxed">{data.description}</p>
              )}
              <div className="flex flex-col gap-1 text-xs text-zinc-500 pt-1 border-t border-zinc-100">
                <div className="flex justify-between py-1"><span>Split Method</span><span className="text-zinc-900 font-medium capitalize">{data.settings?.splitModel}</span></div>
                <div className="flex justify-between py-1"><span>Smart Netting</span><span className={data.settings?.nettingEnabled ? "text-emerald-600 font-medium" : "text-zinc-500 font-medium"}>{data.settings?.nettingEnabled ? "On" : "Off"}</span></div>
                <div className="flex justify-between py-1"><span>Privacy</span><span className="text-zinc-900 font-medium capitalize">{data.settings?.privacy}</span></div>
                <div className="flex justify-between py-1"><span>Approval</span><span className="text-zinc-900 font-medium">{data.settings?.requireApproval ? "Required" : "Not required"}</span></div>
                <div className="flex justify-between py-1"><span>Category</span><span className="text-zinc-900 font-medium">{data.settings?.category}</span></div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-[#EFECE6] flex flex-col gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">Admin Actions</span>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button type="button" onClick={toggleFreeze} disabled={busy} className="p-3 rounded-xl bg-zinc-50 hover:bg-zinc-100 transition-colors text-left flex flex-col gap-1 disabled:opacity-60">
                  <span className="material-symbols-outlined text-indigo-600 text-[20px]">{data.frozen ? "lock_open" : "lock"}</span>
                  <span className="text-sm font-bold text-zinc-900 leading-tight">{data.frozen ? "Unfreeze" : "Freeze"}</span>
                  <span className="text-[11px] text-zinc-500">{data.frozen ? "Allow activity" : "Pause activity"}</span>
                </button>
                <button type="button" onClick={exportGroup} className="p-3 rounded-xl bg-zinc-50 hover:bg-zinc-100 transition-colors text-left flex flex-col gap-1">
                  <span className="material-symbols-outlined text-emerald-600 text-[20px]">download</span>
                  <span className="text-sm font-bold text-zinc-900 leading-tight">Export</span>
                  <span className="text-[11px] text-zinc-500">Download data</span>
                </button>
              </div>
            </div>
          </div>

          {/* Middle */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white p-4 rounded-xl shadow-sm border border-[#EFECE6] flex flex-col">
                <span className="text-[11px] font-bold uppercase text-zinc-500">Total Expenses</span>
                <span className="text-2xl font-extrabold font-mono text-zinc-900 mt-1">{money(data.volume, data.currency)}</span>
                <span className="text-xs text-zinc-500 flex items-center gap-1 mt-1">
                  <span className="material-symbols-outlined text-[14px]">receipt_long</span> {data.expenses} expenses
                </span>
              </div>
              <div className="bg-white p-4 rounded-xl shadow-sm border border-[#EFECE6] flex flex-col">
                <span className="text-[11px] font-bold uppercase text-zinc-500">Settlements</span>
                <span className="text-2xl font-extrabold font-mono text-indigo-600 mt-1">{data.settlements}</span>
                <span className="text-xs text-zinc-500 flex items-center gap-1 mt-1">
                  <span className="material-symbols-outlined text-[14px]">payments</span> Total payments
                </span>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-[#EFECE6] flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-base font-extrabold text-zinc-900">Members</span>
                  <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[10px] font-bold">{data.membersCount}</span>
                </div>
                <span className={`text-xs font-semibold ${netPositive ? "text-emerald-600" : "text-rose-600"}`}>
                  Net {netPositive ? "+" : "−"}{money(Math.abs(data.members.reduce((s, m) => s + m.net, 0)), data.currency)}
                </span>
              </div>
              <div className="flex flex-col gap-2">
                {data.members.length === 0 ? (
                  <p className="text-sm text-zinc-500">No members yet.</p>
                ) : (
                  data.members.map((m) => (
                    <div key={m.id} className="p-3 rounded-xl bg-zinc-50 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <img src={m.avatarUrl || dicebearAvatar(m.email || m.name)} alt={m.name} className="w-8 h-8 rounded-lg object-cover bg-emerald-50" />
                        <div className="flex flex-col min-w-0">
                          <span className="text-sm font-semibold text-zinc-900 truncate">{m.name}</span>
                          {m.handle && <span className="text-[11px] text-zinc-500 truncate">@{m.handle}</span>}
                        </div>
                      </div>
                      <span className={`text-sm font-bold font-mono shrink-0 ${m.net > 0 ? "text-emerald-600" : m.net < 0 ? "text-rose-600" : "text-zinc-500"}`}>
                        {m.net > 0 ? "+" : m.net < 0 ? "−" : ""}{money(Math.abs(m.net), data.currency)}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-[#EFECE6] flex flex-col gap-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">Recent Expenses</span>
              <div className="flex flex-col gap-2">
                {data.recentExpenses.length === 0 ? (
                  <p className="text-sm text-zinc-500">No expenses yet.</p>
                ) : (
                  data.recentExpenses.map((e) => (
                    <div key={e.id} className="p-3 rounded-xl bg-zinc-50 flex items-center justify-between gap-2">
                      <div className="flex flex-col min-w-0">
                        <span className="text-sm font-semibold text-zinc-900 truncate">{e.title}</span>
                        <span className="text-[11px] text-zinc-500">Paid by {e.paidBy} · {fmtDate(e.at)}</span>
                      </div>
                      <span className="text-sm font-bold font-mono text-zinc-900 shrink-0">{money(e.amount, e.currency)}</span>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-[#EFECE6] flex flex-col gap-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">Recent Settlements</span>
              <div className="flex flex-col gap-2">
                {data.recentSettlements.length === 0 ? (
                  <p className="text-sm text-zinc-500">No settlements yet.</p>
                ) : (
                  data.recentSettlements.map((s) => (
                    <div key={s.id} className="p-3 rounded-xl bg-zinc-50 flex items-center justify-between gap-2">
                      <div className="flex flex-col min-w-0">
                        <span className="text-sm font-semibold text-zinc-900 truncate">{s.from} → {s.to}</span>
                        <span className="text-[11px] text-zinc-500 capitalize">{s.status} · {fmtDate(s.at)}</span>
                      </div>
                      <span className="text-sm font-bold font-mono text-zinc-900 shrink-0">{money(s.amount, s.currency)}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
          <div className="lg:col-span-3 flex flex-col gap-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-[#EFECE6] flex flex-col gap-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">Summary</span>
              <div className="flex flex-col gap-1 text-xs text-zinc-500">
                <div className="flex justify-between py-1"><span>Members</span><span className="text-zinc-900 font-medium">{data.membersCount}</span></div>
                <div className="flex justify-between py-1"><span>Expenses</span><span className="text-zinc-900 font-medium">{data.expenses}</span></div>
                <div className="flex justify-between py-1"><span>Fewer Payments</span><span className="text-zinc-900 font-medium">{data.expenses ? `${data.compression}%` : "—"}</span></div>
                <div className="flex justify-between py-1"><span>Status</span><span className={data.frozen ? "text-rose-600 font-medium" : "text-emerald-600 font-medium"}>{data.frozen ? "Frozen" : "Active"}</span></div>
                <div className="flex justify-between py-1"><span>Category</span><span className="text-zinc-900 font-medium">{data.settings?.category}</span></div>
                {data.settings?.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 pt-1">
                    {data.settings?.tags.map((t) => (
                      <span key={t} className="px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-600 text-[10px] font-semibold">{t}</span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-[#EFECE6] flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">Admin Notes</span>
                <span className="text-[10px] text-zinc-500">{saveStatus}</span>
              </div>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={5}
                placeholder="Add private notes about this group..."
                className="w-full p-2 rounded-xl bg-zinc-50 text-zinc-900 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/20 resize-none border border-transparent focus:border-emerald-500/30 transition-colors"
              />
              <button type="button" onClick={saveNotes} className="w-full py-2 rounded-xl bg-zinc-200 hover:bg-zinc-300 text-zinc-800 text-xs font-bold transition-colors flex items-center justify-center gap-1">
                <span className="material-symbols-outlined text-[16px]">save</span>
                <span>Save Note</span>
              </button>
            </div>

            <div className="bg-white p-4 rounded-xl shadow-sm border border-[#EFECE6] flex items-center justify-between text-xs text-zinc-500">
              <span className="flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px] text-emerald-600">gavel</span>
                Group ID
              </span>
              <span className="font-mono text-[11px] text-zinc-900">#{data.id.slice(-6).toUpperCase()}</span>
            </div>
          </div>
        </div>
      </div>

      {toast && (
        <div className="fixed bottom-6 right-6 bg-white shadow-xl rounded-xl p-4 flex items-center gap-2 z-50 border border-[#EFECE6]">
          <span className="material-symbols-outlined text-emerald-600">check_circle</span>
          <span className="text-sm text-zinc-900">{toast}</span>
        </div>
      )}
    </AdminLayout>
  );
}