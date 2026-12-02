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

const formatDate = (value) => {
  if (!value) return "Date not recorded";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString();
};

const formatPeriodRange = ({ start, end }) => {
  const lastIncludedDay = new Date(end);
  lastIncludedDay.setDate(lastIncludedDay.getDate() - 1);
  return `${formatDate(start)} – ${formatDate(lastIncludedDay)}`;
};

function EmptyState({ children }) {
  return (
    <div className="rounded-xl border border-dashed border-outline-variant p-6 text-center text-sm text-on-surface-variant">
      {children}
    </div>
  );
}

export default function MonthlyReport() {
  const [monthDate, setMonthDate] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [request, setRequest] = useState({ key: "", overview: null, error: "" });

  const year = monthDate.getFullYear();
  const month = monthDate.getMonth() + 1;
  const requestKey = `${year}-${month}`;
  const loading = request.key !== requestKey;
  const overview = loading ? null : request.overview;
  const error = loading ? "" : request.error;
  const periodLabel = monthDate.toLocaleDateString(undefined, { month: "long", year: "numeric" });

  useEffect(() => {
    let active = true;
    analyticsService.overview({ year, month })
      .then((result) => {
        if (active) setRequest({ key: requestKey, overview: result, error: "" });
      })
      .catch((requestError) => {
        if (active) setRequest({ key: requestKey, overview: null, error: requestError?.response?.data?.error?.message || requestError?.response?.data?.message || requestError?.message || "Unable to load this monthly report." });
      });
    return () => {
      active = false;
    };
  }, [year, month, requestKey]);

  const totalsByCurrency = overview?.totalsByCurrency || [];
  const currencies = [...new Set(totalsByCurrency.map((item) => item.currency).filter(Boolean))];
  const selectedCurrency = currencies[0] || "INR";
  const totals = totalsByCurrency.find((item) => item.currency === selectedCurrency);
  const timeline = (overview?.timelineByCurrency || [])
    .filter((item) => item.currency === selectedCurrency)
    .sort((a, b) => String(a.date).localeCompare(String(b.date)));
  const categories = (overview?.categoriesByCurrency || []).filter((item) => item.currency === selectedCurrency);
  const groups = (overview?.groups || []).filter((item) => item.currency === selectedCurrency);
  const settlements = (overview?.settlements || [])
    .filter((item) => item.currency === selectedCurrency)
    .sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const maxOutflow = Math.max(0, ...timeline.map((item) => Number(item.grossOutflow) || 0));
  const categoryTotal = categories.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);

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
          <Breadcrumbs
            items={[
              { label: "Home", to: "/dashboard", icon: "home" },
              { label: "Analytics", to: "/analytics", icon: "insights" },
              { label: "Monthly Report" },
            ]}
            status={{ label: periodLabel, note: overview?.period ? formatPeriodRange(overview.period) : "Monthly ledger summary" }}
          />

          <div className="relative overflow-hidden rounded-2xl bg-surface-container-lowest shadow-sm border border-outline-variant/60 w-full px-4 py-4 sm:px-5 mb-4">
            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
              <div>
                <div className="font-label-caps text-[10px] tracking-wider text-on-surface-variant mb-1">Analytics / Monthly Report</div>
                <h1 className="text-xl sm:text-2xl font-extrabold text-on-surface tracking-tight">{periodLabel} Report</h1>
                <p className="text-xs text-on-surface-variant mt-1">Ledger totals and activity for the selected month.</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center bg-surface-container-low rounded-xl px-1 py-0.5">
                  <button type="button" onClick={() => setMonthDate((value) => new Date(value.getFullYear(), value.getMonth() - 1, 1))} className="p-1 text-on-surface-variant hover:text-on-surface" aria-label="Previous month">
                    <span className="material-symbols-outlined text-[18px]">chevron_left</span>
                  </button>
                  <span className="text-xs font-semibold text-on-surface px-2 whitespace-nowrap">{periodLabel}</span>
                  <button type="button" onClick={() => setMonthDate((value) => new Date(value.getFullYear(), value.getMonth() + 1, 1))} className="p-1 text-on-surface-variant hover:text-on-surface" aria-label="Next month">
                    <span className="material-symbols-outlined text-[18px]">chevron_right</span>
                  </button>
                </div>
              </div>
            </div>
            <AnalyticsScopeBar current="Monthly Report" />
          </div>

          {error && <div role="alert" className="mb-4 rounded-xl border border-error/30 bg-error-container/30 px-4 py-3 text-sm text-on-surface">{error}</div>}
          {loading && <div role="status" className="mb-4 rounded-xl bg-surface-container-low px-4 py-3 text-sm text-on-surface-variant">Loading monthly analytics…</div>}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mb-4">
            {metrics.map((metric) => (
              <div key={metric.label} className="bg-surface-container-lowest p-4 rounded-2xl shadow-sm border border-outline-variant/60">
                <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-on-surface-variant">
                  <span>{metric.label}</span><span className="material-symbols-outlined text-[19px] text-primary">{metric.icon}</span>
                </div>
                <div className="mt-2 text-2xl font-extrabold font-mono text-on-surface">{loading ? "…" : metric.value}</div>
              </div>
            ))}
          </div>

          {!loading && !error && !totals && <EmptyState>No analytics are available for {periodLabel}.</EmptyState>}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start mt-4">
            <div className="lg:col-span-7 min-w-0 flex flex-col gap-4">
              <section className="bg-surface-container-lowest p-4 rounded-2xl shadow-sm border border-outline-variant/60">
                <div className="mb-4">
                  <h2 className="text-base font-bold text-on-surface">Daily outflow</h2>
                  <p className="text-xs text-on-surface-variant">Gross expense outflow and personal share for {periodLabel}.</p>
                </div>
                {timeline.length ? (
                  <div className="flex items-end gap-1 overflow-x-auto min-h-40 rounded-xl bg-surface-container-low p-3" aria-label="Daily outflow chart">
                    {timeline.map((item) => {
                      const grossHeight = maxOutflow ? Math.max(3, (Number(item.grossOutflow || 0) / maxOutflow) * 100) : 3;
                      const shareHeight = maxOutflow ? Math.max(2, (Number(item.personalShare || 0) / maxOutflow) * 100) : 2;
                      return (
                        <div key={item.date} className="flex min-w-5 flex-1 flex-col items-center justify-end gap-1" title={`${formatDate(item.date)} · ${formatMoney(item.grossOutflow, selectedCurrency)}`}>
                          <div className="flex h-28 items-end gap-0.5">
                            <span className="w-2 rounded-t bg-secondary-container" style={{ height: `${grossHeight}%` }} />
                            <span className="w-2 rounded-t bg-primary-container" style={{ height: `${shareHeight}%` }} />
                          </div>
                          <span className="text-[9px] text-on-surface-variant">{String(item.date).slice(8, 10)}</span>
                        </div>
                      );
                    })}
                  </div>
                ) : <EmptyState>No daily expense activity is recorded for this currency and month.</EmptyState>}
                <div className="flex gap-4 mt-3 text-[10px] text-on-surface-variant">
                  <span><i className="inline-block w-2 h-2 rounded-sm bg-secondary-container mr-1" />Gross outflow</span>
                  <span><i className="inline-block w-2 h-2 rounded-sm bg-primary-container mr-1" />Personal share</span>
                </div>
              </section>

              <section className="bg-surface-container-lowest p-4 rounded-2xl shadow-sm border border-outline-variant/60">
                <div className="flex items-center justify-between mb-3">
                  <div><h2 className="text-base font-bold text-on-surface">Category allocation</h2><p className="text-xs text-on-surface-variant">Recorded share by category.</p></div>
                  <span className="text-xs font-semibold text-on-surface-variant">{categories.length} categories</span>
                </div>
                {categories.length ? (
                  <div className="space-y-3">
                    {categories.map((item) => {
                      const width = categoryTotal ? Math.max(1, (Number(item.amount || 0) / categoryTotal) * 100) : 0;
                      return (
                        <div key={item.category}>
                          <div className="flex items-center justify-between gap-3 text-sm">
                            <span className="truncate font-medium text-on-surface">{item.category || "Uncategorized"}</span>
                            <span className="shrink-0 font-mono text-on-surface">{formatMoney(item.amount, selectedCurrency)}</span>
                          </div>
                          <div className="mt-1 h-2 rounded-full bg-surface-container-low overflow-hidden"><div className="h-full rounded-full bg-primary-container" style={{ width: `${width}%` }} /></div>
                          <div className="mt-1 text-[10px] text-on-surface-variant">{Number(item.count || 0).toLocaleString()} expenses · gross {formatMoney(item.grossAmount, selectedCurrency)}</div>
                        </div>
                      );
                    })}
                  </div>
                ) : <EmptyState>No category records are available for this period.</EmptyState>}
              </section>
              <section className="bg-surface-container-lowest p-4 rounded-2xl shadow-sm border border-outline-variant/60">
                <h2 className="text-base font-bold text-on-surface mb-3">Itemized receipt details</h2>
                <EmptyState>No itemized receipt details are available for this period.</EmptyState>
              </section>
            </div>

            <aside className="lg:col-span-5 min-w-0 flex flex-col gap-4">
              <section className="bg-surface-container-lowest p-4 rounded-2xl shadow-sm border border-outline-variant/60">
                <h2 className="text-base font-bold text-on-surface mb-3">Cohort reconciliation ledger</h2>
                {groups.length ? <div className="space-y-2">{groups.map((group) => (
                  <div key={group.id} className="rounded-xl bg-surface-container-low p-3">
                    <div className="flex justify-between gap-3"><span className="font-semibold text-sm text-on-surface truncate">{group.name}</span><span className="font-mono text-sm text-on-surface">{formatMoney(group.grossOutflow, selectedCurrency)}</span></div>
                    <div className="mt-1 text-xs text-on-surface-variant">{Number(group.expenseCount || 0)} expenses · {Number(group.memberCount || 0)} members · {Number(group.pendingSettlementCount || 0)} pending settlements</div>
                  </div>
                ))}</div> : <EmptyState>No group activity is available for this currency and month.</EmptyState>}
              </section>

              <section className="bg-surface-container-lowest p-4 rounded-2xl shadow-sm border border-outline-variant/60">
                <h2 className="text-base font-bold text-on-surface mb-3">Peer settlement activity</h2>
                {settlements.length ? <div className="divide-y divide-outline-variant/50">{settlements.map((item) => (
                  <div key={item.id} className="py-2.5 first:pt-0 last:pb-0">
                    <div className="flex justify-between gap-3 text-sm"><span className="font-medium text-on-surface">{item.from?.name || "Member"} → {item.to?.name || "Member"}</span><span className="font-mono text-on-surface">{formatMoney(item.amount, selectedCurrency)}</span></div>
                    <div className="mt-1 flex justify-between gap-3 text-xs text-on-surface-variant"><span>{item.groupName || "Group"} · {item.status || "Status not recorded"}</span><span>{formatDate(item.date)}</span></div>
                  </div>
                ))}</div> : <EmptyState>No settlement records are available for this period.</EmptyState>}
              </section>
              <section className="bg-surface-container-lowest p-4 rounded-2xl shadow-sm border border-outline-variant/60">
                <h2 className="text-base font-bold text-on-surface mb-3">Tax summary</h2>
                <EmptyState>No tax summary is available for this period.</EmptyState>
              </section>
              <section className="bg-surface-container-lowest p-4 rounded-2xl shadow-sm border border-outline-variant/60">
                <h2 className="text-base font-bold text-on-surface mb-3">Audit details</h2>
                <EmptyState>No audit details are available for this period.</EmptyState>
              </section>
            </aside>
          </div>
        </div>
      </main>
    </AppLayout>
  );
}
