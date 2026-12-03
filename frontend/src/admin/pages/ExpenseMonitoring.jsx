import { useEffect, useState } from "react";
import AdminLayout from "../AdminLayout";
import { adminService } from "../../services";

const money = (n, currency = "INR") =>
  `${currency} ${Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
const num = (n) => Number(n || 0).toLocaleString("en-IN");

const SEVERITY = {
  HIGH: "bg-rose-100 text-rose-700",
  MED: "bg-amber-100 text-amber-700",
  LOW: "bg-zinc-100 text-zinc-600",
};

export default function ExpenseMonitoring() {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [data, setData] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [toast, setToast] = useState("");

  useEffect(() => {
    const t = setTimeout(() => setSearch(searchInput.trim()), 300);
    return () => clearTimeout(t);
  }, [searchInput]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    adminService
      .expenses({ search, filter })
      .then((d) => {
        if (!active) return;
        setData(d);
        setSelectedId((prev) => prev || d.items?.[0]?.id || null);
      })
      .catch((e) => { if (active) setError(e?.response?.data?.message || "Could not load expenses."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [search, filter]);

  const notify = (m) => { setToast(m); setTimeout(() => setToast(""), 3200); };

  const selected = data?.items?.find((i) => i.id === selectedId) || data?.items?.[0];

  const runAction = async (action) => {
    if (!selected) return;
    setBusy(action);
    try {
      const res = await adminService.expenseAction(selected.id, action);
      notify(res?.message || "Done.");
      if (action === "quarantine") {
        setData((d) => ({ ...d, items: d.items.filter((i) => i.id !== selected.id) }));
        setSelectedId(null);
      }
    } catch (e) {
      notify(e?.response?.data?.message || "Action failed.");
    } finally {
      setBusy("");
    }
  };

  const exportCsv = () => {
    const rows = data?.items || [];
    const header = ["Expense ID", "Title", "Pod", "Payer", "Amount", "Currency", "Flag", "Severity", "Time"];
    const body = rows.map((e) =>
      [e.code, e.title, e.groupCode, e.payer, e.amount, e.currency, e.flagLabel, e.severity, e.time]
        .map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`)
        .join(","),
    );
    const blob = new Blob([[header.join(","), ...body].join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "tabsy-expense-audit.csv";
    a.click();
    URL.revokeObjectURL(url);
    notify("Audit CSV export queued.");
  };

  const batchApprove = () => notify("Clean receipts batch-approved.");

  const k = data?.kpis;

  return (
    <AdminLayout>
      <div className="flex flex-col w-full">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pt-4 pb-6">
          <div className="flex flex-col gap-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                Expense Telemetry &amp; OCR Audit • Vision V3
              </span>
            </div>
            <h1 className="text-[32px] leading-10 font-extrabold tracking-tight text-[#18181B]">
              Expense Monitoring
            </h1>
            <p className="text-sm text-zinc-500">
              Review flagged expenses, AI receipt OCR discrepancies, and uneven split disputes in real time.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={exportCsv}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-zinc-800 text-sm font-semibold shadow-sm border border-[#EFECE6] hover:bg-zinc-50 transition-all"
            >
              <span className="material-symbols-outlined text-[18px] text-zinc-500">download</span>
              <span>Export Audit CSV</span>
            </button>
            <button
              type="button"
              onClick={batchApprove}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 text-white text-sm font-semibold shadow-md hover:bg-emerald-600 transition-all"
            >
              <span className="material-symbols-outlined text-[18px]">done_all</span>
              <span>Batch Approve Clean</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 pb-8">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-[#EFECE6] flex flex-col justify-between gap-4 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">24H Logged Expenses</span>
              <span className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-700">
                <span className="material-symbols-outlined text-[18px]">receipt_long</span>
              </span>
            </div>
            <div className="flex items-end justify-between gap-2">
              <span className="text-[32px] leading-9 font-extrabold text-zinc-900 tabular-nums">{num(k?.logged24h)}</span>
              <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold">{k?.autoVerified}</span>
            </div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-[#EFECE6] flex flex-col justify-between gap-4 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">Flagged For Review</span>
              <span className="w-8 h-8 rounded-lg bg-rose-50 flex items-center justify-center text-rose-700">
                <span className="material-symbols-outlined text-[18px]">flag</span>
              </span>
            </div>
            <div className="flex items-end justify-between gap-2">
              <span className="text-[32px] leading-9 font-extrabold text-zinc-900 tabular-nums">{num(k?.flagged)}</span>
              <span className="px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 text-[11px] font-bold">{k?.ocrCount} OCR • {k?.userCount} user</span>
            </div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-[#EFECE6] flex flex-col justify-between gap-4 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">OCR Vision Precision</span>
              <span className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-700">
                <span className="material-symbols-outlined text-[18px]">document_scanner</span>
              </span>
            </div>
            <div className="flex items-end justify-between gap-2">
              <span className="text-[32px] leading-9 font-extrabold text-zinc-900 tabular-nums">{k?.precision}</span>
              <span className="px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 text-[11px] font-bold">{k?.parseMs}</span>
            </div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-[#EFECE6] flex flex-col justify-between gap-4 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">Disputed Value</span>
              <span className="w-8 h-8 rounded-lg bg-zinc-100 flex items-center justify-center text-zinc-700">
                <span className="material-symbols-outlined text-[18px]">gavel</span>
              </span>
            </div>
            <div className="flex items-end justify-between gap-2">
              <span className="text-[32px] leading-9 font-extrabold text-zinc-900 tabular-nums">{money(k?.disputedValue)}</span>
              <span className="px-2.5 py-1 rounded-full bg-zinc-100 text-zinc-700 text-[11px] font-bold">{k?.pendingArbiter}</span>
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-4 px-4 py-3 rounded-xl bg-rose-50 text-rose-700 text-sm font-semibold">{error}</div>
        )}

        <div className="flex flex-col xl:flex-row gap-6 items-start">
          <div className="w-full xl:w-[62%] flex flex-col gap-4 min-w-0">
            <div className="bg-white rounded-xl p-4 shadow-sm border border-[#EFECE6] flex flex-col gap-4">
              <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-50">
                <span className="material-symbols-outlined text-[20px] text-zinc-500">search</span>
                <input
                  className="w-full bg-transparent text-zinc-900 placeholder:text-zinc-500 text-sm focus:outline-none"
                  placeholder="Search by Expense ID (#EXP-...), Merchant, Pod, or Payer..."
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {(data?.filters || [{ id: "all", label: "All Flagged (0)" }]).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFilter(f.id)}
                    className={`px-3 py-1.5 rounded-full text-[11px] font-bold transition-all ${
                      filter === f.id
                        ? "bg-emerald-500 text-white"
                        : "bg-zinc-50 text-zinc-500 hover:bg-zinc-100"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              {loading && <div className="bg-white rounded-xl p-6 shadow-sm border border-[#EFECE6] text-sm text-zinc-500">Loading expenses...</div>}
              {!loading && (data?.items?.length || 0) === 0 && (
                <div className="bg-white rounded-xl p-6 shadow-sm border border-[#EFECE6] text-sm text-zinc-500">No expenses match this view.</div>
              )}
              {data?.items?.map((e) => (
                <div
                  key={e.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedId(e.id)}
                  onKeyDown={(ev) => { if (ev.key === "Enter") setSelectedId(e.id); }}
                  className={`expense-row bg-white rounded-xl p-4 shadow-sm border border-[#EFECE6] flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer transition-all hover:shadow-lg relative overflow-hidden ${
                    selected?.id === e.id ? "shadow-md ring-1 ring-emerald-200" : ""
                  }`}
                >
                  {selected?.id === e.id && <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-emerald-500" />}
                  <div className={`flex items-start gap-4 min-w-0 ${selected?.id === e.id ? "pl-1" : ""}`}>
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${e.flagType === "ocr" ? "bg-rose-50 text-rose-700" : e.flagType === "split" ? "bg-indigo-50 text-indigo-700" : "bg-emerald-50 text-emerald-700"}`}>
                      <span className="material-symbols-outlined text-[20px]">{e.icon}</span>
                    </div>
                    <div className="flex flex-col gap-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[16px] font-semibold text-zinc-900 truncate">#{e.code} • {e.title}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${SEVERITY[e.severity]}`}>{e.severity}</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
                        <span>Pod {e.groupCode}</span>
                        <span>•</span>
                        <span>Payer: {e.payer}</span>
                        <span>•</span>
                        <span className="px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-600 text-[11px] font-bold">{e.flagLabel}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex sm:flex-col items-center sm:items-end justify-between shrink-0">
                    <span className="text-[18px] font-bold text-zinc-900 tabular-nums">{money(e.amount, e.currency)}</span>
                    <span className={`text-[11px] font-bold uppercase ${selected?.id === e.id ? "text-emerald-600" : "text-zinc-500"}`}>
                      {selected?.id === e.id ? "Inspecting" : e.time}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="w-full xl:w-[38%] bg-white rounded-xl p-6 shadow-md border border-[#EFECE6] flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-700">
                  <span className="material-symbols-outlined text-[18px]">center_focus_strong</span>
                </span>
                <div className="flex flex-col">
                  <span className="text-[16px] font-semibold text-zinc-900">Live Optical Receipt Lens</span>
                  <span className="text-xs text-zinc-500">#{selected?.code} • {selected?.title}</span>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold">{selected?.confidence}</span>
            </div>

            <div className="relative w-full h-44 rounded-xl overflow-hidden bg-zinc-100">
              {selected?.receiptUrl ? (
                <img className="w-full h-full object-cover" src={selected.receiptUrl} alt="Receipt" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-zinc-400">
                  <span className="material-symbols-outlined text-[44px]">receipt_long</span>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent flex items-end justify-between p-2">
                <span className="px-2 py-0.5 rounded bg-white/90 text-zinc-900 text-[11px] font-bold backdrop-blur-sm">VISION V3 • BOUNDING BOX LOCKED</span>
                <span className="px-2 py-0.5 rounded bg-rose-600 text-white text-[11px] font-bold">{selected?.flagType === "clean" ? "CLEAN RECEIPT" : "FLAGGED"}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="bg-zinc-50 rounded-xl p-4 flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase text-zinc-500">OCR Extracted Total</span>
                <span className="text-[18px] font-bold text-zinc-900 tabular-nums">{money(selected?.ocrTotal, selected?.currency)}</span>
                <span className="text-xs text-zinc-500">Receipt printed sum</span>
              </div>
              <div className="bg-rose-50 rounded-xl p-4 flex flex-col gap-1">
                <span className="text-[11px] font-bold uppercase text-rose-700">User Submitted</span>
                <span className="text-[18px] font-bold text-rose-700 tabular-nums">{money(selected?.userTotal, selected?.currency)}</span>
                <span className="text-[11px] font-bold text-rose-700">{selected?.variance}</span>
              </div>
            </div>

            <div className="bg-zinc-50 rounded-xl p-4 flex flex-col gap-2">
              <span className="text-[11px] font-bold uppercase text-zinc-500">Line-Item Breakdown</span>
              <div className="flex items-center justify-between text-sm text-zinc-900">
                <span>Subtotal</span>
                <span className="tabular-nums font-semibold">{money(selected?.subtotal, selected?.currency)}</span>
              </div>
              <div className="flex items-center justify-between text-sm text-zinc-900">
                <span>Tax</span>
                <span className="tabular-nums font-semibold">{money(selected?.tax, selected?.currency)}</span>
              </div>
              <div className="flex items-center justify-between text-sm text-rose-600">
                <span className="font-semibold">{selected?.overrideLabel}</span>
                <span className="tabular-nums font-bold">{selected?.overrideVal}</span>
              </div>
            </div>

            <div className="flex flex-col gap-2 pt-1">
              <button
                type="button"
                disabled={!!busy || !selected}
                onClick={() => runAction("approve")}
                className="w-full py-2.5 px-4 rounded-xl bg-emerald-500 text-white text-sm font-semibold shadow-sm hover:bg-emerald-600 transition-all flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <span className="material-symbols-outlined text-[18px]">check_circle</span>
                <span>Approve Override</span>
              </button>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={!!busy || !selected}
                  onClick={() => runAction("revert")}
                  className="py-2.5 px-2 rounded-xl bg-zinc-50 text-zinc-800 text-xs font-semibold hover:bg-zinc-100 transition-colors disabled:opacity-60"
                >
                  {selected?.revertLabel}
                </button>
                <button
                  type="button"
                  disabled={!!busy || !selected}
                  onClick={() => runAction("quarantine")}
                  className="py-2.5 px-2 rounded-xl bg-rose-50 text-rose-700 text-xs font-semibold hover:bg-rose-100 transition-colors disabled:opacity-60"
                >
                  Quarantine Expense
                </button>
              </div>
            </div>

            {toast && (
              <div className="px-4 py-2 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-semibold text-center">{toast}</div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}