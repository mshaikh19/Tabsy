import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import AppLayout from "../../components/layout/AppLayout";
import Breadcrumbs from "../../components/layout/Breadcrumbs";
import { analyticsService } from "../../services";
import { downloadCsv } from "../../utils/downloadCsv";

const money = (amount, currency) =>
  (Number(amount || 0) / 100).toLocaleString(undefined, {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  });

export default function GroupWiseAnalysis() {
  const [days, setDays] = useState(90);
  const [currency, setCurrency] = useState("");
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const changePeriod = (value) => {
    setLoading(true);
    setError("");
    setDays(value);
  };

  useEffect(() => {
    let active = true;
    analyticsService
      .overview({ days })
      .then((result) => {
        if (!active) return;
        setOverview(result);
        setCurrency((current) =>
          result.groups.some((group) => group.currency === current)
            ? current
            : result.groups[0]?.currency || "",
        );
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError?.response?.data?.message || "Could not load group analysis.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [days]);

  const groups = useMemo(
    () => (overview?.groups || []).filter((group) => !currency || group.currency === currency),
    [overview, currency],
  );
  const total = groups.reduce((sum, group) => sum + group.grossOutflow, 0);
  const share = groups.reduce((sum, group) => sum + group.personalShare, 0);
  const maxAmount = Math.max(...groups.map((group) => group.grossOutflow), 0);
  const currencies = [...new Set((overview?.groups || []).map((group) => group.currency))];

  return (
    <AppLayout>
      <main className="mx-auto min-h-screen w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <Breadcrumbs items={[
          { label: "Analytics", to: "/analytics", icon: "analytics" },
          { label: "Group-wise analysis" },
        ]} />
        <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-on-surface">Group-wise analysis</h1>
            <p className="mt-1 text-sm text-on-surface-variant">
              Spending and settlement totals from your active groups.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <label className="sr-only" htmlFor="group-analysis-period">Period</label>
            <select id="group-analysis-period" className="rounded-xl border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm" value={days} onChange={(event) => changePeriod(Number(event.target.value))}>
              <option value={7}>Last 7 days</option>
              <option value={30}>Last 30 days</option>
              <option value={90}>Last 90 days</option>
              <option value={365}>Last year</option>
            </select>
            {currencies.length > 1 && (
              <select aria-label="Currency" className="rounded-xl border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm" value={currency} onChange={(event) => setCurrency(event.target.value)}>
                {currencies.map((code) => <option key={code} value={code}>{code}</option>)}
              </select>
            )}
            <button type="button" disabled={!groups.length} onClick={() => downloadCsv(
              "tabsy-group-analysis.csv",
              ["Group", "Category", "Currency", "Gross spend", "Your share", "Expense count", "Members", "Paid settlements", "Pending settlements"],
              groups.map((group) => [group.name, group.category, group.currency, group.grossOutflow / 100, group.personalShare / 100, group.expenseCount, group.memberCount, group.paidSettlementCount, group.pendingSettlementCount]),
            )} className="rounded-xl bg-primary px-4 py-2 text-sm font-bold text-on-primary disabled:opacity-50">
              Export CSV
            </button>
          </div>
        </div>

        {error && <p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}
        {loading ? (
          <p role="status" className="mt-8 text-sm text-on-surface-variant">Loading group data…</p>
        ) : !error && (
          <>
            <section className="mt-5 grid gap-3 sm:grid-cols-3">
              <Metric title="Group expense volume" value={money(total, currency || "INR")} />
              <Metric title="Your allocated share" value={money(share, currency || "INR")} />
              <Metric title="Groups with activity" value={groups.length} />
            </section>
            <section className="mt-5 rounded-2xl border border-outline-variant bg-surface-container-lowest p-5">
              <h2 className="font-bold text-on-surface">Group breakdown</h2>
              {groups.length === 0 ? (
                <p className="mt-4 text-sm text-on-surface-variant">No expenses were recorded for this period.</p>
              ) : (
                <div className="mt-4 space-y-4">
                  {groups.map((group) => (
                    <article key={`${group.id}:${group.currency}`} className="rounded-xl bg-surface-container-low p-4">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <h3 className="font-bold text-on-surface">{group.icon} {group.name}</h3>
                          <p className="text-xs text-on-surface-variant">{group.category} · {group.memberCount} members · {group.expenseCount} expenses</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-on-surface">{money(group.grossOutflow, group.currency)}</p>
                          <p className="text-xs text-on-surface-variant">your share {money(group.personalShare, group.currency)}</p>
                        </div>
                      </div>
                      <div className="mt-3 h-2 overflow-hidden rounded-full bg-surface-container-high">
                        <div className="h-full rounded-full bg-primary" style={{ width: `${maxAmount ? Math.max(2, (group.grossOutflow / maxAmount) * 100) : 0}%` }} />
                      </div>
                      <p className="mt-2 text-xs text-on-surface-variant">
                        Settlements: {group.paidSettlementCount || 0} paid · {group.pendingSettlementCount || 0} pending
                      </p>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
        <Link className="mt-5 inline-block text-sm font-semibold text-primary hover:underline" to="/analytics">Back to analytics</Link>
      </main>
    </AppLayout>
  );
}

function Metric({ title, value }) {
  return (
    <div className="rounded-2xl border border-outline-variant bg-surface-container-lowest p-4">
      <p className="text-xs font-semibold uppercase text-on-surface-variant">{title}</p>
      <p className="mt-2 text-xl font-extrabold text-on-surface">{value}</p>
    </div>
  );
}
