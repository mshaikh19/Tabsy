import { useEffect, useState } from "react";
import AppLayout from "../../components/layout/AppLayout";
import Breadcrumbs from "../../components/layout/Breadcrumbs";
import AnalyticsScopeBar from "../../components/layout/AnalyticsScopeBar";
import { analyticsService } from "../../services";

const formatMoney = (minor, currency) => {
  const code = /^[A-Z]{3}$/.test(currency || "") ? currency : "INR";
  const amount = (Number(minor) || 0) / 100;
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: code,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${code} ${amount.toFixed(2)}`;
  }
};
const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function EmptyState({ children }) {
  return <div className="rounded-xl border border-dashed border-outline-variant p-6 text-center text-sm text-on-surface-variant">{children}</div>;
}

export default function YearlyReport() {
  const [year, setYear] = useState(() => new Date().getFullYear());
  const [request, setRequest] = useState({ key: "", overview: null, error: "" });
  const requestKey = String(year);
  const loading = request.key !== requestKey;
  const overview = loading ? null : request.overview;
  const error = loading ? "" : request.error;

  useEffect(() => {
    let active = true;
    analyticsService.overview({ year })
      .then((result) => {
        if (active) setRequest({ key: requestKey, overview: result, error: "" });
      })
      .catch((requestError) => {
        if (active) setRequest({ key: requestKey, overview: null, error: requestError?.response?.data?.error?.message || requestError?.response?.data?.message || requestError?.message || "Unable to load this yearly report." });
      });
    return () => {
      active = false;
    };
  }, [year, requestKey]);

  const totalsByCurrency = overview?.totalsByCurrency || [];
  const currencies = [...new Set(totalsByCurrency.map((item) => item.currency).filter(Boolean))];
  const selectedCurrency = currencies[0] || "INR";
  const totals = totalsByCurrency.find((item) => item.currency === selectedCurrency);
  const timeline = (overview?.timelineByCurrency || []).filter((item) => item.currency === selectedCurrency);
  const categories = (overview?.categoriesByCurrency || []).filter((item) => item.currency === selectedCurrency);
  const groups = (overview?.groups || []).filter((item) => item.currency === selectedCurrency);
  const members = (overview?.members || []).filter((item) => item.currency === selectedCurrency);
  const months = Array.from({ length: 12 }, (_, index) => {
    const monthKey = `${year}-${String(index + 1).padStart(2, "0")}`;
    const rows = timeline.filter((item) => String(item.date).slice(0, 7) === monthKey);
    return {
      key: monthKey,
      label: MONTH_LABELS[index],
      gross: rows.reduce((sum, item) => sum + (Number(item.grossOutflow) || 0), 0),
      personal: rows.reduce((sum, item) => sum + (Number(item.personalShare) || 0), 0),
    };
  });
  const maxGross = Math.max(0, ...months.map((item) => item.gross));
  const categoryTotal = categories.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
  const personalSharePercent = Number(totals?.grossOutflow) > 0
    ? Math.min(100, Math.max(0, (Number(totals.personalShare || 0) / Number(totals.grossOutflow)) * 100))
    : 0;

  const metrics = [
    { label: "Gross outflow", value: formatMoney(totals?.grossOutflow || 0, selectedCurrency), icon: "account_balance_wallet" },
    { label: "Personal share", value: formatMoney(totals?.personalShare || 0, selectedCurrency), icon: "person_check" },
    { label: "Fronted by you", value: formatMoney(totals?.frontedByYou || 0, selectedCurrency), icon: "payments" },
    { label: "Expenses recorded", value: Number(totals?.expenseCount || 0).toLocaleString(), icon: "receipt_long" },
  ];

  return (
    <AppLayout>
      <main className="w-full min-h-screen overflow-x-clip">
        <div className="max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Breadcrumbs items={[{ label: "Home", to: "/dashboard", icon: "home" }, { label: "Analytics", to: "/analytics", icon: "insights" }, { label: "Yearly Report" }]} />
          <div className="rounded-2xl bg-surface-container-lowest shadow-sm border border-outline-variant/60 px-4 py-4 sm:px-5 mb-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div>
                <div className="font-label-caps text-[10px] tracking-wider text-on-surface-variant">Annual analytics</div>
                <h1 className="text-xl sm:text-2xl font-extrabold text-on-surface tracking-tight">{year} Yearly Report</h1>
                <p className="text-xs text-on-surface-variant mt-1">Annual totals, monthly outflow and recorded group activity.</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center rounded-xl bg-surface-container-low p-1">
                  <button type="button" onClick={() => setYear((value) => value - 1)} className="p-1 text-on-surface-variant hover:text-on-surface" aria-label="Previous year"><span className="material-symbols-outlined text-[18px]">chevron_left</span></button>
                  <span className="px-2 text-sm font-bold text-on-surface">{year}</span>
                  <button type="button" onClick={() => setYear((value) => value + 1)} className="p-1 text-on-surface-variant hover:text-on-surface" aria-label="Next year"><span className="material-symbols-outlined text-[18px]">chevron_right</span></button>
                </div>
              </div>
            </div>
            <AnalyticsScopeBar current="Yearly Report" />
          </div>

          {error && <div role="alert" className="mb-4 rounded-xl border border-error/30 bg-error-container/30 px-4 py-3 text-sm text-on-surface">{error}</div>}
          {loading && <div role="status" className="mb-4 rounded-xl bg-surface-container-low px-4 py-3 text-sm text-on-surface-variant">Loading yearly analytics…</div>}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mb-4">
            {metrics.map((metric) => <div key={metric.label} className="bg-surface-container-lowest p-4 rounded-2xl shadow-sm border border-outline-variant/60">
              <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-on-surface-variant"><span>{metric.label}</span><span className="material-symbols-outlined text-[19px] text-primary">{metric.icon}</span></div>
              <div className="mt-2 text-2xl font-extrabold font-mono text-on-surface">{loading ? "…" : metric.value}</div>
            </div>)}
          </div>
          {!loading && !error && !totals && <div className="mb-4"><EmptyState>No analytics are available for {year}.</EmptyState></div>}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <div className="lg:col-span-4 xl:col-span-3 flex flex-col gap-4">
              <section className="bg-surface-container-lowest p-4 rounded-3xl shadow-sm border border-outline-variant/60">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <h2 className="font-label-caps text-[11px] text-on-surface-variant uppercase tracking-wider font-bold">Annual share</h2>
                  <span className="material-symbols-outlined text-secondary text-[18px]">donut_large</span>
                </div>
                <div className="relative mx-auto my-2 flex h-44 w-44 items-center justify-center rounded-full" style={{ background: `conic-gradient(#10b981 ${personalSharePercent}%, #e6e9f4 0)` }}>
                  <div className="flex h-28 w-28 flex-col items-center justify-center rounded-full bg-surface-container-lowest text-center">
                    <span className="text-[10px] uppercase tracking-wider text-on-surface-variant">Personal share</span>
                    <span className="text-xl font-extrabold font-mono text-on-surface">{personalSharePercent.toFixed(1)}%</span>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-on-surface-variant">Personal share</span>
                  <span className="font-mono font-semibold text-on-surface">{formatMoney(totals?.personalShare || 0, selectedCurrency)}</span>
                </div>
                <div className="mt-1 flex items-center justify-between gap-2 text-xs">
                  <span className="text-on-surface-variant">Gross outflow</span>
                  <span className="font-mono font-semibold text-on-surface">{formatMoney(totals?.grossOutflow || 0, selectedCurrency)}</span>
                </div>
              </section>
              <section className="bg-surface-container-lowest p-4 rounded-3xl shadow-sm border border-outline-variant/60">
                <h2 className="font-label-caps text-[11px] text-on-surface-variant uppercase tracking-wider font-bold">Annual totals</h2>
                {totals ? <div className="mt-4 space-y-3">
                  <div className="rounded-xl bg-surface-container-low p-3"><span className="text-xs text-on-surface-variant">Gross outflow</span><div className="font-mono font-bold text-on-surface mt-1">{formatMoney(totals.grossOutflow, selectedCurrency)}</div></div>
                  <div className="rounded-xl bg-surface-container-low p-3"><span className="text-xs text-on-surface-variant">Personal share</span><div className="font-mono font-bold text-primary mt-1">{formatMoney(totals.personalShare, selectedCurrency)}</div></div>
                  <div className="rounded-xl bg-surface-container-low p-3"><span className="text-xs text-on-surface-variant">Reimbursed back</span><div className="font-mono font-bold text-on-surface mt-1">{formatMoney(totals.reimbursedBack, selectedCurrency)}</div></div>
                  <div className="text-xs text-on-surface-variant">{Number(totals.settlementCount || 0)} settlements · {Number(totals.pendingSettlementCount || 0)} pending</div>
                </div> : <EmptyState>No totals for this currency.</EmptyState>}
              </section>
              <section className="bg-surface-container-lowest p-4 rounded-3xl shadow-sm border border-outline-variant/60">
                <h2 className="text-base font-bold text-on-surface mb-3">Category totals</h2>
                {categories.length ? <div className="space-y-3">{categories.map((item) => {
                  const width = categoryTotal ? Math.max(1, (Number(item.amount || 0) / categoryTotal) * 100) : 0;
                  return <div key={item.category}>
                    <div className="flex justify-between gap-2 text-xs"><span className="truncate text-on-surface">{item.category || "Uncategorized"}</span><span className="font-mono text-on-surface">{formatMoney(item.amount, selectedCurrency)}</span></div>
                    <div className="mt-1 h-1.5 rounded-full bg-surface-container-low overflow-hidden"><div className="h-full bg-secondary-container" style={{ width: `${width}%` }} /></div>
                  </div>;
                })}</div> : <EmptyState>No category totals for this year.</EmptyState>}
              </section>
            </div>

            <div className="lg:col-span-8 xl:col-span-9 flex flex-col gap-4">
              <section className="bg-surface-container-lowest p-4 sm:p-5 rounded-3xl shadow-sm border border-outline-variant/60">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                  <div><h2 className="text-base font-bold text-on-surface">Monthly outflow</h2><p className="text-xs text-on-surface-variant">Gross outflow and personal share by month.</p></div>
                  <div className="text-xs text-on-surface-variant">{selectedCurrency || "No currency selected"}</div>
                </div>
                {timeline.length ? <div className="grid grid-cols-6 sm:grid-cols-12 gap-2 items-end min-h-48 rounded-xl bg-surface-container-low p-3">
                  {months.map((item) => {
                    const grossHeight = maxGross ? Math.max(item.gross ? 3 : 0, (item.gross / maxGross) * 100) : 0;
                    const personalHeight = maxGross ? Math.max(item.personal ? 2 : 0, (item.personal / maxGross) * 100) : 0;
                    return <div key={item.key} className="flex flex-col items-center gap-1" title={`${item.label}: ${formatMoney(item.gross, selectedCurrency)}`}>
                      <div className="flex h-36 w-full items-end justify-center gap-0.5"><span className="w-2/5 max-w-4 rounded-t bg-secondary-container" style={{ height: `${grossHeight}%` }} /><span className="w-2/5 max-w-4 rounded-t bg-primary-container" style={{ height: `${personalHeight}%` }} /></div>
                      <span className="text-[10px] text-on-surface-variant">{item.label}</span>
                    </div>;
                  })}
                </div> : <EmptyState>No daily activity is recorded for this year and currency.</EmptyState>}
                <div className="flex gap-4 mt-3 text-[10px] text-on-surface-variant"><span><i className="inline-block w-2 h-2 rounded-sm bg-secondary-container mr-1" />Gross outflow</span><span><i className="inline-block w-2 h-2 rounded-sm bg-primary-container mr-1" />Personal share</span></div>
              </section>

              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                <section className="bg-surface-container-lowest p-4 rounded-3xl shadow-sm border border-outline-variant/60">
                  <h2 className="text-base font-bold text-on-surface mb-3">Group activity</h2>
                  {groups.length ? <div className="divide-y divide-outline-variant/50">{groups.map((group) => <div key={group.id} className="py-2.5 first:pt-0 last:pb-0">
                    <div className="flex justify-between gap-3 text-sm"><span className="font-semibold text-on-surface truncate">{group.name}</span><span className="font-mono text-on-surface">{formatMoney(group.grossOutflow, selectedCurrency)}</span></div>
                    <div className="mt-1 text-xs text-on-surface-variant">{Number(group.expenseCount || 0)} expenses · {Number(group.memberCount || 0)} members · {Number(group.paidSettlementCount || 0)} paid settlements</div>
                  </div>)}</div> : <EmptyState>No groups are represented in this period.</EmptyState>}
                </section>
                <section className="bg-surface-container-lowest p-4 rounded-3xl shadow-sm border border-outline-variant/60">
                  <h2 className="text-base font-bold text-on-surface mb-3">Member activity</h2>
                  {members.length ? <div className="divide-y divide-outline-variant/50">{members.map((member) => <div key={member.id} className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 min-w-0"><span className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center shrink-0">{member.avatarEmoji || <span className="material-symbols-outlined text-[16px]">person</span>}</span><span className="truncate text-sm font-medium text-on-surface">{member.name}</span></div>
                    <div className="text-right shrink-0"><div className="font-mono text-sm text-on-surface">{formatMoney(member.share, selectedCurrency)}</div><div className="text-[10px] text-on-surface-variant">{Number(member.expenseCount || 0)} expenses · {Number(member.groupCount || 0)} groups</div></div>
                  </div>)}</div> : <EmptyState>No member activity is available for this currency.</EmptyState>}
                </section>
              </div>
            </div>
          </div>
        </div>
      </main>
    </AppLayout>
  );
}
