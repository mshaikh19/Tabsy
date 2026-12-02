import { useEffect, useState } from "react";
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

const colors = ["bg-[#e0f2fe]", "bg-[#d1fae5]", "bg-[#fee2e2]", "bg-[#ede9fe]", "bg-[#fef3c7]"];

function EmptyState({ children }) {
  return <div className="rounded-xl border border-dashed border-outline-variant p-6 text-center text-sm text-on-surface-variant">{children}</div>;
}

function AnalyticsHeader({ current }) {
  const scopes = [
    ["Overview", "/analytics"],
    ["Monthly Report", "/monthly-report"],
    ["Yearly Report", "/yearly-report"],
    ["Categories", "/category-analysis"],
    ["Groups", "/group-analysis"],
    ["Individual", "/individual-spending"],
    ["Trends", "/expense-trends"],
    ["Statements & Export", "/analytics"],
  ];
  return (
    <>
      <header className="fixed top-0 w-full z-50 bg-surface/85 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
        <div className="h-20 max-w-7xl mx-auto px-4 md:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-8">
            <a href="/dashboard" className="flex flex-col select-none">
              <span className="flex items-center gap-2 font-headline-sm text-on-surface font-bold tracking-tight"><span className="w-3 h-3 rounded-full bg-primary-container" />Tabsy</span>
              <span className="text-xs text-on-surface-variant">One tab. All sorted.</span>
            </a>
            <nav className="hidden xl:flex items-center gap-1">
              {["Dashboard", "Groups", "Expenses", "Analytics", "Friends", "Balances", "Quick Actions"].map((item) => <a key={item} href={item === "Analytics" ? "/analytics" : "#"} className={`px-3 py-2 rounded-xl text-sm transition-all ${item === "Analytics" ? "bg-surface-container-high text-primary font-bold" : "text-on-surface-variant hover:text-on-surface hover:bg-surface-container"}`}>{item}</a>)}
            </nav>
          </div>
          <span className="hidden sm:inline-flex items-center gap-2 rounded-full bg-surface-container-low px-3 py-1.5 text-xs font-semibold text-on-surface-variant"><span className="w-2 h-2 rounded-full bg-primary-container" />Analytics</span>
        </div>
      </header>
      <div className="w-full pt-20 bg-surface max-w-7xl mx-auto px-4 md:px-6 lg:px-8">
        <nav className="w-full pt-5 pb-2 flex items-center gap-1 overflow-x-auto">
          {scopes.map(([label, href]) => <a key={label} href={href} aria-current={label === current ? "page" : undefined} className={`px-3.5 py-1.5 rounded-full text-sm whitespace-nowrap transition-colors ${label === current ? "bg-primary text-on-primary font-bold shadow-xs" : "text-on-surface-variant hover:text-on-surface hover:bg-surface-container"}`}>{label}</a>)}
        </nav>
      </div>
    </>
  );
}

export default function CategoryAnalysis() {
  const [request, setRequest] = useState({ key: "", overview: null, error: "" });
  const [selectedCategory, setSelectedCategory] = useState("");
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
  const activeCurrency = currencies[0] || "INR";
  const totals = totalsByCurrency.find((item) => item.currency === activeCurrency);
  const categories = (overview?.categoriesByCurrency || []).filter((item) => item.currency === activeCurrency);
  const category = categories.find((item) => item.category === selectedCategory) || categories[0];
  const totalShare = categories.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <AnalyticsHeader current="Categories" />
      <main className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 pt-4 pb-10">
        <div className="mt-4 mb-5 flex flex-col md:flex-row md:items-end justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1 text-[10px] uppercase tracking-widest font-bold text-primary">Category analytics · {overview?.period?.days || 30}-day window</div>
            <h1 className="text-2xl font-extrabold tracking-tight">Category Analysis &amp; Allocation</h1>
            <p className="mt-1 text-sm text-on-surface-variant">Recorded category shares and gross expense amounts.</p>
          </div>
        </div>
        {error && <div role="alert" className="mb-4 rounded-xl border border-error/30 bg-error-container/30 px-4 py-3 text-sm">{error}</div>}
        {loading && <div role="status" className="mb-4 rounded-xl bg-surface-container-low px-4 py-3 text-sm text-on-surface-variant">Loading category analytics…</div>}

        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {[
            ["Gross outflow", formatMoney(totals?.grossOutflow || 0, activeCurrency), "account_balance_wallet", "bg-[#e0f2fe]"],
            ["Personal share", formatMoney(totals?.personalShare || 0, activeCurrency), "person_check", "bg-[#d1fae5]"],
            ["Categories recorded", loading ? "…" : categories.length.toLocaleString(), "category", "bg-[#fef3c7]"],
            ["Expenses recorded", Number(totals?.expenseCount || 0).toLocaleString(), "receipt_long", "bg-[#ede9fe]"],
          ].map(([label, value, icon, tone]) => <div key={label} className={`${tone} p-4 rounded-2xl flex flex-col justify-between shadow-xs min-h-28`}>
            <div className="flex items-center justify-between"><span className="text-[10px] uppercase font-bold tracking-wider text-on-surface/70">{label}</span><span className="material-symbols-outlined text-[18px]">{icon}</span></div>
            <div className="mt-3 text-xl font-extrabold font-mono">{value}</div>
          </div>)}
        </section>
        {!loading && !error && !totals && <EmptyState>No category analytics are available for this period.</EmptyState>}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <section className="lg:col-span-8 bg-surface-container-lowest rounded-3xl p-5 shadow-sm border border-outline-variant/20">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
              <div><h2 className="text-lg font-bold">Category Allocation &amp; Trajectory</h2><p className="text-sm text-on-surface-variant mt-0.5">Recorded personal share by category.</p></div>
              <span className="text-xs font-bold text-on-surface-variant">{categories.length} categories</span>
            </div>
            {categories.length ? <>
              <div className="w-full h-3.5 rounded-full overflow-hidden flex gap-1 bg-surface-container-low p-0.5">
                {categories.map((item, index) => <button key={item.category} type="button" onClick={() => setSelectedCategory(item.category)} aria-label={`${item.category}: ${formatMoney(item.amount, activeCurrency)}`} className={`h-full rounded-full ${colors[index % colors.length]}`} style={{ width: `${totalShare ? Math.max(1, (Number(item.amount || 0) / totalShare) * 100) : 0}%` }} />)}
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {categories.map((item, index) => <button key={item.category} type="button" onClick={() => setSelectedCategory(item.category)} className={`rounded-full border px-3 py-1.5 text-xs ${category?.category === item.category ? "border-primary bg-surface-container font-bold text-on-surface" : "border-outline-variant text-on-surface-variant"}`}>
                  <span className={`inline-block w-2 h-2 rounded-full mr-1.5 ${colors[index % colors.length]}`} />{item.category || "Uncategorized"} · {formatMoney(item.amount, activeCurrency)}
                </button>)}
              </div>
              <div className="mt-5 space-y-3">
                {categories.map((item, index) => {
                  const width = totalShare ? Math.max(1, (Number(item.amount || 0) / totalShare) * 100) : 0;
                  return <button key={item.category} type="button" onClick={() => setSelectedCategory(item.category)} className={`block w-full text-left rounded-xl p-3 transition-colors ${category?.category === item.category ? "bg-surface-container" : "bg-surface-container-low hover:bg-surface-container"}`}>
                    <div className="flex justify-between gap-3 text-sm"><span className="font-semibold">{item.category || "Uncategorized"}</span><span className="font-mono">{formatMoney(item.amount, activeCurrency)}</span></div>
                    <div className="mt-2 h-2 rounded-full bg-surface-container-lowest overflow-hidden"><div className={`h-full rounded-full ${colors[index % colors.length]}`} style={{ width: `${width}%` }} /></div>
                    <div className="mt-1 text-xs text-on-surface-variant">{Number(item.count || 0)} expenses · gross {formatMoney(item.grossAmount, activeCurrency)}</div>
                  </button>;
                })}
              </div>
            </> : <EmptyState>No category totals have been recorded for this currency.</EmptyState>}
          </section>

          <aside className="lg:col-span-4 flex flex-col gap-5">
            <section className="bg-surface-container-lowest rounded-3xl p-5 shadow-sm border border-outline-variant/20">
              <h2 className="text-lg font-bold mb-4">Selected Category</h2>
              {category ? <div className="rounded-2xl bg-surface-container-low p-4">
                <h3 className="font-bold">{category.category || "Uncategorized"}</h3>
                <div className="mt-4 space-y-3 text-sm">
                  <div className="flex justify-between gap-3"><span className="text-on-surface-variant">Personal share</span><span className="font-mono font-semibold">{formatMoney(category.amount, activeCurrency)}</span></div>
                  <div className="flex justify-between gap-3"><span className="text-on-surface-variant">Gross amount</span><span className="font-mono font-semibold">{formatMoney(category.grossAmount, activeCurrency)}</span></div>
                  <div className="flex justify-between gap-3"><span className="text-on-surface-variant">Expenses</span><span className="font-semibold">{Number(category.count || 0)}</span></div>
                </div>
              </div> : <EmptyState>Select a category to inspect its totals.</EmptyState>}
            </section>
            <section className="bg-surface-container-lowest rounded-3xl p-5 shadow-sm border border-outline-variant/20">
              <h2 className="text-lg font-bold mb-2">Allocation detail</h2>
              <p className="text-sm text-on-surface-variant">Item-level allocation details are not available.</p>
              <div className="mt-3 rounded-xl bg-surface-container-low p-3 text-xs text-on-surface-variant">No additional receipt details are recorded.</div>
            </section>
            <section className="bg-surface-container-lowest rounded-3xl p-5 shadow-sm border border-outline-variant/20">
              <h2 className="text-lg font-bold mb-3">Category cap</h2>
              <EmptyState>No category spending limits are recorded.</EmptyState>
            </section>
            <section className="bg-surface-container-lowest rounded-3xl p-5 shadow-sm border border-outline-variant/20">
              <h2 className="text-lg font-bold mb-3">Sub-category tags</h2>
              <EmptyState>No sub-category tags are recorded.</EmptyState>
            </section>
            <section className="bg-surface-container-lowest rounded-3xl p-5 shadow-sm border border-outline-variant/20">
              <h2 className="text-lg font-bold mb-3">Audit details</h2>
              <EmptyState>No audit details are available.</EmptyState>
            </section>
          </aside>
        </div>
        <section className="mt-5 bg-surface-container-lowest rounded-3xl p-5 shadow-sm border border-outline-variant/20">
          <h2 className="text-lg font-bold mb-3">Category efficiency &amp; fairness</h2>
          <EmptyState>Fair-share comparisons are not available for these category totals.</EmptyState>
        </section>
      </main>
    </div>
  );
}
