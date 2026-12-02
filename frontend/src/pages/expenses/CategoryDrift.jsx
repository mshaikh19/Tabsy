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

function EmptyState({ children }) {
  return <div className="rounded-xl border border-dashed border-outline-variant p-6 text-center text-sm text-on-surface-variant">{children}</div>;
}

const tones = ["bg-sky-200", "bg-emerald-200", "bg-amber-200", "bg-violet-200", "bg-rose-200"];

export default function CategoryDrift() {
  const [request, setRequest] = useState({ key: "", overview: null, error: "" });
  const [activeCategory, setActiveCategory] = useState("");
  const loading = request.key !== "30";
  const overview = loading ? null : request.overview;
  const error = loading ? "" : request.error;

  useEffect(() => {
    let active = true;
    analyticsService.overview({ days: 30 })
      .then((result) => {
        if (active) setRequest({ key: "30", overview: result, error: "" });
      })
      .catch((requestError) => {
        if (active) setRequest({ key: "30", overview: null, error: requestError?.response?.data?.error?.message || requestError?.response?.data?.message || requestError?.message || "Unable to load category analytics." });
      });
    return () => {
      active = false;
    };
  }, []);

  const totalsByCurrency = overview?.totalsByCurrency || [];
  const currencies = [...new Set(totalsByCurrency.map((item) => item.currency).filter(Boolean))];
  const selectedCurrency = currencies[0] || "INR";
  const totals = totalsByCurrency.find((item) => item.currency === selectedCurrency);
  const categories = (overview?.categoriesByCurrency || []).filter((item) => item.currency === selectedCurrency);
  const selectedCategory = categories.find((item) => item.category === activeCategory) || categories[0];
  const categoryTotal = categories.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
  const metrics = [
    { label: "Gross outflow", value: formatMoney(totals?.grossOutflow || 0, selectedCurrency), icon: "account_balance_wallet", tone: "bg-sky-100" },
    { label: "Personal share", value: formatMoney(totals?.personalShare || 0, selectedCurrency), icon: "person_check", tone: "bg-emerald-100" },
    { label: "Categories recorded", value: loading ? "…" : categories.length.toLocaleString(), icon: "category", tone: "bg-amber-100" },
    { label: "Expenses recorded", value: Number(totals?.expenseCount || 0).toLocaleString(), icon: "receipt_long", tone: "bg-violet-100" },
  ];

  return (
    <AppLayout>
      <main className="w-full min-h-screen overflow-x-clip">
        <div className="max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Breadcrumbs items={[{ label: "Home", to: "/dashboard", icon: "home" }, { label: "Analytics", to: "/analytics", icon: "insights" }, { label: "Categories" }]} />
          <div className="rounded-2xl bg-surface-container-lowest shadow-sm border border-outline-variant/60 px-4 py-4 sm:px-5 mb-4">
            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
              <div><div className="font-label-caps text-[10px] tracking-wider text-on-surface-variant mb-1">Category analytics · {overview?.period?.days || 30}-day window</div><h1 className="text-xl sm:text-2xl font-extrabold text-on-surface tracking-tight">Category Analysis &amp; Allocation</h1><p className="text-xs text-on-surface-variant mt-1">Recorded category shares and gross expense amounts.</p></div>
            </div>
            <AnalyticsScopeBar current="Categories" />
          </div>

          {error && <div role="alert" className="mb-4 rounded-xl border border-error/30 bg-error-container/30 px-4 py-3 text-sm text-on-surface">{error}</div>}
          {loading && <div role="status" className="mb-4 rounded-xl bg-surface-container-low px-4 py-3 text-sm text-on-surface-variant">Loading category analytics…</div>}

          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mb-4">
            {metrics.map((metric) => <div key={metric.label} className={`${metric.tone} p-4 rounded-2xl flex flex-col justify-between shadow-sm`}>
              <div className="flex items-center justify-between"><span className="text-[10px] uppercase font-bold tracking-wider text-on-surface/70">{metric.label}</span><span className="material-symbols-outlined text-on-surface text-[18px]">{metric.icon}</span></div>
              <div className="mt-2 text-2xl font-extrabold font-mono text-on-surface">{metric.value}</div>
            </div>)}
          </section>
          {!loading && !error && !totals && <div className="mb-4"><EmptyState>No category analytics are available for this period.</EmptyState></div>}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <section className="lg:col-span-8 bg-surface-container-lowest rounded-3xl p-4 sm:p-5 shadow-sm border border-outline-variant/20">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                <div><h2 className="text-base font-bold text-on-surface">Category allocation</h2><p className="text-xs text-on-surface-variant">Personal share grouped by recorded category.</p></div>
                <span className="text-xs font-semibold text-on-surface-variant">{categories.length} categories</span>
              </div>
              {categories.length ? <>
                <div className="flex h-3.5 w-full gap-1 overflow-hidden rounded-full bg-surface-container-low p-0.5">
                  {categories.map((item, index) => <button key={item.category} type="button" onClick={() => setActiveCategory(item.category)} aria-label={`${item.category}: ${formatMoney(item.amount, selectedCurrency)}`} className={`${tones[index % tones.length]} h-full rounded-full`} style={{ width: `${categoryTotal ? Math.max(1, (Number(item.amount || 0) / categoryTotal) * 100) : 0}%` }} />)}
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {categories.map((item, index) => <button key={item.category} type="button" onClick={() => setActiveCategory(item.category)} className={`rounded-full border px-3 py-1.5 text-xs ${selectedCategory?.category === item.category ? "border-primary bg-primary-fixed font-bold text-on-primary-fixed" : "border-outline-variant text-on-surface-variant"}`}>
                    <span className={`mr-1.5 inline-block h-2 w-2 rounded-full ${tones[index % tones.length]}`} />{item.category || "Uncategorized"}
                  </button>)}
                </div>
                <div className="mt-5 space-y-3">
                  {categories.map((item, index) => {
                    const width = categoryTotal ? Math.max(1, (Number(item.amount || 0) / categoryTotal) * 100) : 0;
                    return <button key={item.category} type="button" onClick={() => setActiveCategory(item.category)} className={`block w-full rounded-xl p-3 text-left transition-colors ${selectedCategory?.category === item.category ? "bg-surface-container" : "bg-surface-container-low hover:bg-surface-container"}`}>
                      <div className="flex justify-between gap-3 text-sm"><span className="font-semibold text-on-surface">{item.category || "Uncategorized"}</span><span className="font-mono text-on-surface">{formatMoney(item.amount, selectedCurrency)}</span></div>
                      <div className="mt-2 h-1.5 rounded-full bg-surface-container-lowest overflow-hidden"><div className={`h-full rounded-full ${tones[index % tones.length]}`} style={{ width: `${width}%` }} /></div>
                      <div className="mt-1 text-[11px] text-on-surface-variant">{Number(item.count || 0)} expenses · gross {formatMoney(item.grossAmount, selectedCurrency)}</div>
                    </button>;
                  })}
                </div>
              </> : <EmptyState>No categories have been recorded for this currency.</EmptyState>}
            </section>

            <aside className="lg:col-span-4 flex flex-col gap-4">
              <section className="bg-surface-container-lowest rounded-3xl p-4 shadow-sm border border-outline-variant/20">
                <h2 className="text-base font-bold text-on-surface mb-3">Selected category</h2>
                {selectedCategory ? <div className="rounded-2xl bg-surface-container-low p-4">
                  <div className="font-semibold text-on-surface">{selectedCategory.category || "Uncategorized"}</div>
                  <div className="mt-4 space-y-3 text-sm">
                    <div className="flex justify-between gap-2"><span className="text-on-surface-variant">Personal share</span><span className="font-mono font-semibold text-on-surface">{formatMoney(selectedCategory.amount, selectedCurrency)}</span></div>
                    <div className="flex justify-between gap-2"><span className="text-on-surface-variant">Gross amount</span><span className="font-mono font-semibold text-on-surface">{formatMoney(selectedCategory.grossAmount, selectedCurrency)}</span></div>
                    <div className="flex justify-between gap-2"><span className="text-on-surface-variant">Expense count</span><span className="font-semibold text-on-surface">{Number(selectedCategory.count || 0)}</span></div>
                  </div>
                </div> : <EmptyState>Select a category to see its recorded totals.</EmptyState>}
              </section>
              <section className="bg-surface-container-lowest rounded-3xl p-4 shadow-sm border border-outline-variant/20">
                <h2 className="text-base font-bold text-on-surface mb-2">Allocation detail</h2>
                <p className="text-sm text-on-surface-variant">Item-level allocation details are not available.</p>
                <div className="mt-3 rounded-xl bg-surface-container-low p-3 text-xs text-on-surface-variant">No additional receipt details are recorded.</div>
              </section>
              <section className="bg-surface-container-lowest rounded-3xl p-4 shadow-sm border border-outline-variant/20">
                <h2 className="text-base font-bold text-on-surface mb-2">Category cap</h2>
                <EmptyState>No category spending limits are recorded.</EmptyState>
              </section>
              <section className="bg-surface-container-lowest rounded-3xl p-4 shadow-sm border border-outline-variant/20">
                <h2 className="text-base font-bold text-on-surface mb-2">Sub-category tags</h2>
                <EmptyState>No sub-category tags are recorded.</EmptyState>
              </section>
              <section className="bg-surface-container-lowest rounded-3xl p-4 shadow-sm border border-outline-variant/20">
                <h2 className="text-base font-bold text-on-surface mb-2">Audit details</h2>
                <EmptyState>No audit details are available.</EmptyState>
              </section>
            </aside>
          </div>
          <section className="mt-4 rounded-3xl border border-outline-variant/60 bg-surface-container-lowest p-4 shadow-sm">
            <h2 className="text-base font-bold text-on-surface mb-3">Category efficiency &amp; fairness</h2>
            <EmptyState>Fair-share comparisons are not available for these category totals.</EmptyState>
          </section>
        </div>
      </main>
    </AppLayout>
  );
}
