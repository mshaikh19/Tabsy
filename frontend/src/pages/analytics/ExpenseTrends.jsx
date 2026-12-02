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

const formatBucketLabel = (value, granularity) => {
  const date = new Date(`${value}${granularity === "month" ? "-01" : ""}T00:00:00Z`);
  return new Intl.DateTimeFormat("en-IN", {
    month: "short",
    ...(granularity === "month" ? {} : { day: "numeric" }),
    timeZone: "UTC",
  }).format(date);
};

function EmptyState({ children }) {
  return <div className="rounded-xl border border-dashed border-outline-variant p-6 text-center text-sm text-on-surface-variant">{children}</div>;
}

export default function ExpenseTrends() {
  const [days, setDays] = useState(30);
  const [request, setRequest] = useState({ key: "", overview: null, error: "" });
  const requestKey = String(days);
  const loading = request.key !== requestKey;
  const overview = loading ? null : request.overview;
  const error = loading ? "" : request.error;

  useEffect(() => {
    let active = true;
    analyticsService.overview({ days })
      .then((result) => {
        if (active) setRequest({ key: requestKey, overview: result, error: "" });
      })
      .catch((requestError) => {
        if (active) setRequest({ key: requestKey, overview: null, error: requestError?.response?.data?.error?.message || requestError?.response?.data?.message || requestError?.message || "Unable to load expense trends." });
      });
    return () => {
      active = false;
    };
  }, [days, requestKey]);

  const totalsByCurrency = overview?.totalsByCurrency || [];
  const currencies = [...new Set(totalsByCurrency.map((item) => item.currency).filter(Boolean))];
  const activeCurrency = currencies[0] || "";
  const totals = totalsByCurrency.find((item) => item.currency === activeCurrency);
  const timeline = (overview?.timelineByCurrency || [])
    .filter((item) => item.currency === activeCurrency)
    .sort((a, b) => String(a.date).localeCompare(String(b.date)));
  const categories = (overview?.categoriesByCurrency || [])
    .filter((item) => item.currency === activeCurrency)
    .sort((a, b) => (Number(b.amount) || 0) - (Number(a.amount) || 0));
  const groups = (overview?.groups || [])
    .filter((item) => item.currency === activeCurrency)
    .sort((a, b) => (Number(b.grossOutflow) || 0) - (Number(a.grossOutflow) || 0));
  const peak = timeline.reduce((best, item) => Number(item.grossOutflow) > Number(best?.grossOutflow || 0) ? item : best, null);
  const periodDays = Number(overview?.period?.days) || days;
  const average = totals ? Number(totals.grossOutflow || 0) / periodDays : null;
  const chartGranularity = days <= 30 ? "day" : days <= 90 ? "week" : "month";
  const chartTimeline = (() => {
    if (chartGranularity === "day") return timeline;
    const buckets = new Map();
    timeline.forEach((item) => {
      const date = new Date(`${item.date}T00:00:00Z`);
      if (chartGranularity === "week") {
        date.setUTCDate(date.getUTCDate() - ((date.getUTCDay() + 6) % 7));
      } else {
        date.setUTCDate(1);
      }
      const key = date.toISOString().slice(0, chartGranularity === "week" ? 10 : 7);
      const bucket = buckets.get(key) || { ...item, date: key, grossOutflow: 0, personalShare: 0 };
      bucket.grossOutflow += Number(item.grossOutflow) || 0;
      bucket.personalShare += Number(item.personalShare) || 0;
      buckets.set(key, bucket);
    });
    return [...buckets.values()].sort((a, b) => a.date.localeCompare(b.date));
  })();
  const maxOutflow = Math.max(0, ...chartTimeline.map((item) => Number(item.grossOutflow) || 0));

  return (
    <AppLayout>
      <main className="w-full min-h-screen overflow-x-clip">
        <div className="max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Breadcrumbs
            items={[
              { label: "Home", to: "/dashboard", icon: "home" },
              { label: "Analytics", to: "/analytics", icon: "insights" },
              { label: "Trends" },
            ]}
          />

          <section className="rounded-2xl bg-surface-container-lowest shadow-sm border border-outline-variant/60 px-4 py-4 sm:px-5 mb-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div>
                <div className="font-label-caps text-[10px] tracking-wider text-on-surface-variant">
                  Recorded activity
                </div>
                <h1 className="text-xl sm:text-2xl font-extrabold text-on-surface tracking-tight">
                  Expense Trends &amp; Outflow
                </h1>
                <p className="text-xs text-on-surface-variant mt-1">
                  Recorded gross outflow and personal share by {chartGranularity} for the selected period.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <label className="text-xs text-on-surface-variant flex items-center gap-2">
                  Period
                  <select
                    aria-label="Trends reporting period"
                    className="rounded-xl border border-outline-variant bg-surface-container-lowest px-2.5 py-2 text-on-surface"
                    onChange={(event) => setDays(Number(event.target.value))}
                    value={days}
                  >
                    <option value={7}>Past 7 Days</option>
                    <option value={30}>Past 30 Days</option>
                    <option value={90}>Past 90 Days</option>
                    <option value={365}>Past 12 Months</option>
                  </select>
                </label>
              </div>
            </div>
            <AnalyticsScopeBar current="Trends" />
          </section>

          {error && <div role="alert" className="mb-4 rounded-xl border border-error/30 bg-error-container/30 px-4 py-3 text-sm text-on-surface">{error}</div>}
          {loading && <div role="status" className="mb-4 rounded-xl bg-surface-container-low px-4 py-3 text-sm text-on-surface-variant">Loading expense trends…</div>}

          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mb-4">
            {[
              ["Gross outflow", formatMoney(totals?.grossOutflow || 0, activeCurrency), "account_balance_wallet"],
              ["Personal share", formatMoney(totals?.personalShare || 0, activeCurrency), "person"],
              ["Average per day", formatMoney(average || 0, activeCurrency), "speed"],
              ["Expenses recorded", Number(totals?.expenseCount || 0).toLocaleString(), "receipt_long"],
            ].map(([label, value, icon]) => <div key={label} className="bg-surface-container-lowest p-4 rounded-2xl shadow-sm border border-outline-variant/60">
              <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-on-surface-variant"><span>{label}</span><span className="material-symbols-outlined text-[19px] text-primary">{icon}</span></div>
              <div className="mt-2 text-2xl font-extrabold font-mono text-on-surface">{loading ? "…" : value}</div>
            </div>)}
          </section>
          {!loading && !error && !totals && <div className="mb-4"><EmptyState>No expense analytics are available for this period.</EmptyState></div>}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <div className="lg:col-span-8 flex flex-col gap-4">
              <section className="bg-surface-container-lowest p-4 sm:p-5 rounded-3xl shadow-sm border border-outline-variant/60">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                  <div><h2 className="text-base font-bold text-on-surface">Outflow over time</h2><p className="text-xs text-on-surface-variant">{chartGranularity[0].toUpperCase() + chartGranularity.slice(1)} gross expense amount and personal share.</p></div>
                  <span className="text-xs text-on-surface-variant">{activeCurrency || "No currency selected"}</span>
                </div>
                {chartTimeline.length ? <div className="flex h-72 items-end gap-1 overflow-x-auto rounded-xl bg-surface-container-low p-4" aria-label={`${chartGranularity} outflow chart`}>
                  {chartTimeline.map((item) => {
                    const grossHeight = maxOutflow ? Math.max(2, (Number(item.grossOutflow || 0) / maxOutflow) * 100) : 2;
                    const personalHeight = maxOutflow ? Math.max(1, (Number(item.personalShare || 0) / maxOutflow) * 100) : 1;
                    return <div key={item.date} className="flex min-w-5 flex-1 flex-col items-center justify-end gap-1" title={`${item.date} · ${formatMoney(item.grossOutflow, activeCurrency)}`}>
                      <div className="flex h-56 items-end gap-0.5"><span className="w-2 rounded-t bg-secondary" style={{ height: `${grossHeight}%` }} /><span className="w-2 rounded-t bg-primary-container" style={{ height: `${personalHeight}%` }} /></div>
                      <span className="text-[9px] text-on-surface-variant">{formatBucketLabel(item.date, chartGranularity)}</span>
                    </div>;
                  })}
                </div> : <EmptyState>No daily activity is available for this period and currency.</EmptyState>}
                <div className="mt-3 flex gap-4 text-xs text-on-surface-variant"><span><i className="inline-block w-2 h-2 rounded-sm bg-secondary mr-1" />Gross outflow</span><span><i className="inline-block w-2 h-2 rounded-sm bg-primary-container mr-1" />Personal share</span></div>
              </section>
              <section className="bg-surface-container-lowest p-4 sm:p-5 rounded-3xl shadow-sm border border-outline-variant/60">
                <h2 className="text-base font-bold text-on-surface">Category activity</h2>
                <p className="text-xs text-on-surface-variant mb-4">Recorded personal share by category.</p>
                {categories.length ? <div className="space-y-3">{categories.map((item) => {
                  const width = categories[0]?.amount ? Math.max(1, (Number(item.amount || 0) / Number(categories[0].amount)) * 100) : 0;
                  return <div key={item.category}>
                    <div className="flex justify-between gap-3 text-sm text-on-surface"><span className="truncate">{item.category || "Uncategorized"}</span><span className="font-mono">{formatMoney(item.amount, activeCurrency)}</span></div>
                    <div className="mt-1 h-2 rounded-full bg-surface-container-low overflow-hidden"><div className="h-full rounded-full bg-primary-container" style={{ width: `${width}%` }} /></div>
                    <div className="mt-1 text-[11px] text-on-surface-variant">{Number(item.count || 0)} expenses · gross {formatMoney(item.grossAmount, activeCurrency)}</div>
                  </div>;
                })}</div> : <EmptyState>No category data is available for this period.</EmptyState>}
              </section>
            </div>

            <aside className="lg:col-span-4 flex flex-col gap-4">
              <section className="bg-surface-container-lowest p-4 rounded-3xl shadow-sm border border-outline-variant/60">
                <h2 className="text-base font-bold text-on-surface mb-3">Highest recorded day</h2>
                {peak ? <div className="rounded-xl bg-surface-container-low p-4">
                  <div className="text-sm text-on-surface-variant">{new Date(peak.date).toLocaleDateString()}</div>
                  <div className="mt-1 text-xl font-extrabold font-mono text-on-surface">{formatMoney(peak.grossOutflow, activeCurrency)}</div>
                  <div className="mt-2 text-xs text-on-surface-variant">{Number(peak.expenseCount || 0)} expenses recorded</div>
                </div> : <EmptyState>No peak day can be identified without recorded daily activity.</EmptyState>}
              </section>
              <section className="bg-surface-container-lowest p-4 rounded-3xl shadow-sm border border-outline-variant/60">
                <h2 className="text-base font-bold text-on-surface mb-3">Group outflow</h2>
                {groups.length ? <div className="divide-y divide-outline-variant/50">{groups.slice(0, 6).map((group) => <div key={group.id} className="py-2.5 first:pt-0 last:pb-0">
                  <div className="flex justify-between gap-3 text-sm text-on-surface"><span className="truncate font-medium">{group.name}</span><span className="font-mono">{formatMoney(group.grossOutflow, activeCurrency)}</span></div>
                  <div className="mt-1 text-xs text-on-surface-variant">{Number(group.expenseCount || 0)} expenses · {Number(group.settlementCount || 0)} settlements</div>
                </div>)}</div> : <EmptyState>No group outflow is available for this currency.</EmptyState>}
              </section>
              <section className="rounded-3xl bg-surface-container-low p-4 text-sm text-on-surface-variant">
                <h2 className="font-bold text-on-surface mb-1">Comparison and forecast</h2>
                <p>No comparison or forecast data is available for this period.</p>
              </section>
              <section className="bg-surface-container-lowest p-4 rounded-3xl shadow-sm border border-outline-variant/60">
                <h2 className="text-base font-bold text-on-surface mb-2">Outlier detection</h2>
                <EmptyState>No outlier analysis is available for this period.</EmptyState>
              </section>
              <section className="bg-surface-container-lowest p-4 rounded-3xl shadow-sm border border-outline-variant/60">
                <h2 className="text-base font-bold text-on-surface mb-2">Cadence and timing</h2>
                <EmptyState>No cadence breakdown is available for this period.</EmptyState>
              </section>
            </aside>
          </div>
        </div>
      </main>
    </AppLayout>
  );
}
