import { useEffect, useState } from "react";
import AdminLayout from "../AdminLayout";
import { adminService } from "../../services";

const PRIORITY = {
  URGENT: "bg-rose-50 text-rose-700",
  HIGH: "bg-amber-50 text-amber-700",
  MEDIUM: "bg-indigo-50 text-indigo-700",
  LOW: "bg-zinc-100 text-zinc-600",
};
const ago = (d) => {
  const mins = Math.max(1, Math.round((Date.now() - new Date(d).getTime()) / 60000));
  if (mins < 60) return `${mins}m ago`;
  if (mins < 1440) return `${Math.round(mins / 60)}h ago`;
  return `${Math.round(mins / 1440)}d ago`;
};

export default function Support() {
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [data, setData] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [toast, setToast] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    adminService
      .supportTickets({ filter, search })
      .then((d) => { if (active) { setData(d); setSelectedId((p) => p || d.items?.[0]?.id || null); } })
      .catch((e) => { if (active) setError(e?.response?.data?.message || "Could not load tickets."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [filter, search]);

  const notify = (m) => { setToast(m); setTimeout(() => setToast(""), 3200); };
  const selected = data?.items?.find((t) => t.id === selectedId) || data?.items?.[0];
  const k = data?.kpis;

  const run = async (action) => {
    if (!selected) return;
    setBusy(action);
    try {
      const res = await adminService.supportAction(selected.id, action, note);
      notify(res?.message || "Done.");
      if (action === "resolve") {
        setNote("");
        setData(await adminService.supportTickets({ filter, search }));
      }
    } catch (e) { notify(e?.response?.data?.message || "Action failed."); }
    finally { setBusy(""); }
  };

  const exportCsv = () => {
    const rows = data?.items || [];
    const header = ["Ticket", "Subject", "User", "Priority", "Channel", "Status", "Agent"];
    const body = rows.map((t) => [t.code, t.subject, t.user, t.priority, t.channel, t.status, t.agent].map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(","));
    const blob = new Blob([[header.join(","), ...body].join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "tabsy-sla-metrics.csv";
    a.click();
    URL.revokeObjectURL(url);
    notify("SLA metrics exported.");
  };

  return (
    <AdminLayout>
      <div className="flex flex-col w-full">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-2">
          <div className="flex flex-col gap-1 min-w-0">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 w-fit">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
              <span className="text-[11px] font-bold uppercase tracking-wider">Customer Concierge • Queue Management &amp; Agent Telemetry</span>
            </div>
            <h1 className="text-[32px] leading-10 font-extrabold tracking-tight text-[#18181B]">Support Management</h1>
            <p className="text-sm text-zinc-500 max-w-2xl">
              Manage live concierge chat requests, support tickets, SLA breaches, and real-time agent performance across multibank corridors.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button type="button" onClick={exportCsv} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-zinc-800 hover:bg-zinc-50 transition-colors shadow-sm border border-[#EFECE6] text-sm font-semibold">
              <span className="material-symbols-outlined text-[18px] text-zinc-500">download</span>
              <span>Export SLA Metrics</span>
            </button>
            <button type="button" onClick={() => notify("Create ticket flow is available from the user Report page.")} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 text-white hover:bg-emerald-600 transition-colors shadow-sm text-sm font-semibold">
              <span className="material-symbols-outlined text-[20px]">add</span>
              <span>Create Support Ticket</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 my-6">
          <div className="p-6 rounded-2xl bg-white shadow-sm border border-[#EFECE6] flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">Active Concierge Queue</span>
              <div className="w-10 h-10 rounded-xl bg-zinc-100 text-indigo-600 flex items-center justify-center"><span className="material-symbols-outlined text-[22px]">forum</span></div>
            </div>
            <div>
              <div className="text-[32px] leading-9 font-extrabold text-zinc-900">{k?.active} chats</div>
              <div className="mt-2 flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[11px] font-bold uppercase">Avg wait {k?.avgWait}</span>
                <span className="text-xs text-zinc-500">Peak midday volume</span>
              </div>
            </div>
          </div>
          <div className="p-6 rounded-2xl bg-white shadow-sm border border-[#EFECE6] flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">Median First Response</span>
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center"><span className="material-symbols-outlined text-[22px]">bolt</span></div>
            </div>
            <div>
              <div className="text-[32px] leading-9 font-extrabold text-zinc-900">{k?.firstResponse}</div>
              <div className="mt-2 flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold uppercase">Target &lt;90s</span>
                <span className="text-xs text-zinc-500">Ahead of threshold</span>
              </div>
            </div>
          </div>
          <div className="p-6 rounded-2xl bg-white shadow-sm border border-[#EFECE6] flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">CSAT Satisfaction</span>
              <div className="w-10 h-10 rounded-xl bg-zinc-100 text-zinc-700 flex items-center justify-center"><span className="material-symbols-outlined text-[22px]">star</span></div>
            </div>
            <div>
              <div className="text-[32px] leading-9 font-extrabold text-zinc-900">{k?.csat}</div>
              <div className="mt-2 flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-700 text-[11px] font-bold uppercase">+0.4% this month</span>
                <span className="text-xs text-zinc-500">Over 1.2k ratings</span>
              </div>
            </div>
          </div>
          <div className="p-6 rounded-2xl bg-white shadow-sm border border-[#EFECE6] flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">Resolved Today</span>
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center"><span className="material-symbols-outlined text-[22px]">verified</span></div>
            </div>
            <div>
              <div className="text-[32px] leading-9 font-extrabold text-zinc-900">{k?.resolvedToday} tickets</div>
              <div className="mt-2 flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 text-[11px] font-bold uppercase">{k?.firstContact} first contact</span>
                <span className="text-xs text-zinc-500">SLA {k?.sla} pass</span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-2xl shadow-sm border border-[#EFECE6] p-6 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[20px] leading-7 font-semibold text-zinc-900">Priority Mix</h2>
              <span className="text-[11px] font-bold uppercase text-zinc-500">{data?.analytics?.total || 0} total</span>
            </div>
            <div className="flex flex-col gap-2">
              {(data?.analytics?.priority || []).map((p) => (
                <div key={p.priority} className="flex flex-col gap-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-zinc-900">{p.priority}</span>
                    <span className="text-zinc-500">{p.count}</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-zinc-100 overflow-hidden">
                    <div className={`h-full rounded-full ${p.priority === "URGENT" ? "bg-rose-500" : p.priority === "HIGH" ? "bg-amber-500" : "bg-indigo-500"}`} style={{ width: `${((p.count / (data?.analytics?.total || 1)) * 100).toFixed(0)}%` }} />
                  </div>
                </div>
              ))}
              {(data?.analytics?.priority || []).length === 0 && <p className="text-sm text-zinc-500">No tickets yet.</p>}
            </div>
          </div>
          <div className="bg-white rounded-2xl shadow-sm border border-[#EFECE6] p-6 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[20px] leading-7 font-semibold text-zinc-900">7-Day Ticket Volume</h2>
              <span className="text-[11px] font-bold uppercase text-zinc-500">Daily</span>
            </div>
            <div className="flex items-end justify-between gap-2 h-24">
              {(data?.analytics?.days || []).map((d) => (
                <div key={d.label} className="flex-1 flex flex-col items-center gap-1">
                  <span className="text-[10px] font-bold text-zinc-500">{d.count}</span>
                  <div className="w-full rounded-t-lg bg-indigo-400" style={{ height: `${Math.max(6, (d.count / (data?.analytics?.maxDay || 1)) * 64)}px` }} />
                  <span className="text-[10px] font-semibold text-zinc-500">{d.label}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-white rounded-2xl shadow-sm border border-[#EFECE6] p-6 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[20px] leading-7 font-semibold text-zinc-900">Top Groups</h2>
              <span className="text-[11px] font-bold uppercase text-zinc-500">By tickets</span>
            </div>
            <div className="flex flex-col gap-2">
              {(data?.analytics?.topGroups || []).map((g) => (
                <div key={g.name} className="flex items-center justify-between gap-2 p-2 rounded-xl bg-zinc-50">
                  <span className="text-xs font-semibold text-zinc-900 truncate">{g.name}</span>
                  <span className="text-xs font-bold text-zinc-900">{g.count}</span>
                </div>
              ))}
              {(data?.analytics?.topGroups || []).length === 0 && <p className="text-sm text-zinc-500">No group tickets yet.</p>}
            </div>
          </div>
        </div>

        {error && <div className="mb-4 px-4 py-3 rounded-xl bg-rose-50 text-rose-700 text-sm font-semibold">{error}</div>}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 flex flex-col gap-4">
            <div className="p-4 rounded-2xl bg-white shadow-sm border border-[#EFECE6] flex flex-col gap-2">
              <div className="flex items-center gap-2 bg-zinc-50 px-4 py-2.5 rounded-xl">
                <span className="material-symbols-outlined text-zinc-500 text-[20px]">search</span>
                <input className="w-full bg-transparent text-sm text-zinc-900 placeholder:text-zinc-500 outline-none" placeholder="Search tickets by User, Subject, Agent, or Keyword..." type="text" value={search} onChange={(e) => setSearch(e.target.value)} />
                <span className="text-[11px] font-bold text-zinc-500 px-2 py-0.5 rounded bg-zinc-100">ESC to clear</span>
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {(data?.filters || []).map((f) => (
                  <button key={f.id} type="button" onClick={() => setFilter(f.id)} className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shadow-sm transition-all ${filter === f.id ? "bg-zinc-900 text-white" : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200"}`}>
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              {loading && <div className="p-6 rounded-2xl bg-white shadow-sm border border-[#EFECE6] text-sm text-zinc-500">Loading tickets...</div>}
              {!loading && (data?.items?.length || 0) === 0 && <div className="p-6 rounded-2xl bg-white shadow-sm border border-[#EFECE6] text-sm text-zinc-500">No tickets in this queue.</div>}
              {data?.items?.map((t) => (
                <div key={t.id} role="button" tabIndex={0} onClick={() => setSelectedId(t.id)} onKeyDown={(e) => { if (e.key === "Enter") setSelectedId(t.id); }} className={`p-6 rounded-2xl bg-white shadow-sm border border-[#EFECE6] hover:shadow-md transition-shadow cursor-pointer ${selected?.id === t.id ? "ring-2 ring-emerald-500/20" : ""}`}>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 pb-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-bold text-zinc-900">#{t.code}</span>
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${PRIORITY[t.priority]}`}>{t.priority}</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-zinc-100 text-zinc-600 text-[11px] font-bold">{t.channel}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                      <span className="text-xs font-semibold text-emerald-600">{t.status === "open" ? "Active Session" : "Resolved"}</span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <span className="text-[16px] font-semibold text-zinc-900">{t.subject}</span>
                    <p className="text-sm text-zinc-500 line-clamp-2 bg-zinc-50 p-2 rounded-xl">{t.message}</p>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-3 text-xs text-zinc-500">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1.5 font-semibold text-zinc-900">
                        <span className="w-6 h-6 rounded-full bg-zinc-100 flex items-center justify-center text-[11px] font-bold">{t.user.slice(0, 2).toUpperCase()}</span>
                        <span>{t.user}</span>
                      </div>
                      <span>•</span>
                      <span className="px-2 py-0.5 rounded bg-zinc-100 uppercase">{t.group}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="uppercase">Assigned:</span>
                      <span className="font-semibold text-zinc-900 flex items-center gap-1">
                        <span className="material-symbols-outlined text-[16px]">account_circle</span>
                        {t.agent}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between p-4 rounded-2xl bg-white shadow-sm border border-[#EFECE6] gap-2">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <span className="text-sm font-semibold text-zinc-900">{data?.total || 0} tickets in queue • 8 agents online</span>
              </div>
              <div className="flex items-center gap-1">
                <button type="button" className="w-8 h-8 rounded-lg bg-zinc-100 text-zinc-600 flex items-center justify-center hover:bg-zinc-200"><span className="material-symbols-outlined text-[18px]">chevron_left</span></button>
                <span className="px-3 py-1 text-xs font-semibold text-zinc-900">Page 1 of 1</span>
                <button type="button" className="w-8 h-8 rounded-lg bg-zinc-100 text-zinc-600 flex items-center justify-center hover:bg-zinc-200"><span className="material-symbols-outlined text-[18px]">chevron_right</span></button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 flex flex-col gap-4">
            {selected ? (
              <div className="p-6 rounded-2xl bg-white shadow-sm border border-[#EFECE6] flex flex-col gap-4">
                <div className="flex items-start justify-between pb-1">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">Active Inspector</span>
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    </div>
                    <h2 className="text-[20px] leading-7 font-bold text-zinc-900">#{selected.code}</h2>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold">Live</span>
                </div>

                <div className="p-4 rounded-xl bg-zinc-50 flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500 text-white flex items-center justify-center font-bold">{selected.user.slice(0, 2).toUpperCase()}</div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-sm font-bold text-zinc-900 truncate">{selected.user}</span>
                      <span className="text-xs text-zinc-500">@{selected.handle || "member"} • {selected.group}</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
                    <div className="p-2 rounded-lg bg-white">
                      <div className="text-[11px] font-bold uppercase text-zinc-500">Priority</div>
                      <div className="text-sm font-bold text-zinc-900 mt-0.5">{selected.priority}</div>
                    </div>
                    <div className="p-2 rounded-lg bg-white">
                      <div className="text-[11px] font-bold uppercase text-zinc-500">Status</div>
                      <div className="text-sm font-bold text-zinc-900 mt-0.5 capitalize">{selected.status}</div>
                    </div>
                  </div>
                  <div className="pt-1 text-xs text-zinc-500 flex flex-col gap-1">
                    <div className="flex justify-between"><span>Channel:</span><span className="font-semibold text-zinc-900">{selected.channel}</span></div>
                    <div className="flex justify-between"><span>Created:</span><span className="font-semibold text-zinc-900">{ago(selected.at)}</span></div>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">Diagnostics &amp; Webhook Triggers</span>
                  <button type="button" onClick={() => run("diagnostic")} className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-zinc-50 hover:bg-zinc-100 text-zinc-800 text-xs font-semibold">
                    <span className="flex items-center gap-2"><span className="material-symbols-outlined text-[18px] text-emerald-600">sync</span>Resync Plaid Webhook</span>
                    <span className="text-[10px] text-zinc-500">POST /v2/sync</span>
                  </button>
                  <button type="button" onClick={() => run("diagnostic")} className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-zinc-50 hover:bg-zinc-100 text-zinc-800 text-xs font-semibold">
                    <span className="flex items-center gap-2"><span className="material-symbols-outlined text-[18px] text-indigo-600">alt_route</span>Check ACH / RTP Telemetry</span>
                    <span className="text-[10px] text-zinc-500">GET /rails</span>
                  </button>
                  <button type="button" onClick={() => run("notify")} className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-zinc-50 hover:bg-zinc-100 text-zinc-800 text-xs font-semibold">
                    <span className="flex items-center gap-2"><span className="material-symbols-outlined text-[18px] text-zinc-500">notifications_active</span>Send Push Alert to User</span>
                    <span className="text-[10px] text-zinc-500">FCM Instant</span>
                  </button>
                </div>

                <div className="flex flex-col gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">One-Click Agent Macros</span>
                  <div className="flex flex-wrap gap-1.5">
                    {["Bank Transit Delay", "Request Tx Hash", "Re-authorize Bank Rail"].map((m) => (
                      <button key={m} type="button" onClick={() => setNote(m)} className="px-2.5 py-1 rounded-full bg-zinc-100 text-zinc-700 hover:bg-emerald-50 hover:text-emerald-700 text-xs transition-colors">{m}</button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-2 pt-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">Reply to {selected.user.split(" ")[0]}</span>
                    <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500" />User is typing...</span>
                  </div>
                  <div className="p-2 rounded-xl bg-zinc-50 focus-within:bg-zinc-100 transition-colors">
                    <textarea className="w-full bg-transparent text-sm text-zinc-900 placeholder:text-zinc-500 outline-none resize-none" placeholder="Type response or private operational note..." rows={3} value={note} onChange={(e) => setNote(e.target.value)} />
                    <div className="flex items-center justify-between pt-2">
                      <div className="flex items-center gap-1 text-zinc-500">
                        <button type="button" className="p-1 rounded hover:bg-zinc-200"><span className="material-symbols-outlined text-[18px]">attachment</span></button>
                        <button type="button" className="p-1 rounded hover:bg-zinc-200"><span className="material-symbols-outlined text-[18px]">code</span></button>
                      </div>
                      <button type="button" disabled={!!busy} onClick={() => run("reply")} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500 text-white hover:bg-emerald-600 text-xs font-semibold shadow-sm disabled:opacity-60">
                        <span>Send</span><span className="material-symbols-outlined text-[16px]">send</span>
                      </button>
                    </div>
                  </div>
                  {selected.status === "open" && (
                    <button type="button" disabled={!!busy} onClick={() => run("resolve")} className="w-full py-2 rounded-xl bg-zinc-900 text-white text-xs font-semibold hover:bg-zinc-800 disabled:opacity-60">Resolve Ticket</button>
                  )}
                </div>

                {toast && <div className="px-3 py-2 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold">{toast}</div>}
              </div>
            ) : (
              <div className="p-6 rounded-2xl bg-white shadow-sm border border-[#EFECE6] flex flex-col items-center justify-center gap-2 py-16 text-center">
                <span className="w-14 h-14 rounded-2xl bg-zinc-100 text-zinc-400 flex items-center justify-center"><span className="material-symbols-outlined text-[28px]">support_agent</span></span>
                <span className="text-[16px] font-bold text-zinc-900">No active ticket</span>
                <span className="text-sm text-zinc-500 max-w-xs">Select a ticket from the queue to open the inspector.</span>
              </div>
            )}

            <div className="p-4 rounded-2xl bg-white shadow-sm border border-[#EFECE6] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex -space-x-2">
                  <span className="w-7 h-7 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[11px] font-bold">AM</span>
                  <span className="w-7 h-7 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[11px] font-bold">SL</span>
                  <span className="w-7 h-7 rounded-full bg-zinc-100 text-zinc-700 flex items-center justify-center text-[11px] font-bold">+6</span>
                </div>
                <div>
                  <div className="text-sm font-bold text-zinc-900 leading-tight">8 Agents Active</div>
                  <div className="text-xs text-zinc-500">Average load: 3.2 tickets/agent</div>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold uppercase">Optimal</span>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}