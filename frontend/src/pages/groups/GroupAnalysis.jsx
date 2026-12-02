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

export default function GroupAnalysis() {
  const [request, setRequest] = useState({ key: "", overview: null, error: "" });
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
        if (active) setRequest({ key: "30", overview: null, error: requestError?.response?.data?.error?.message || requestError?.response?.data?.message || requestError?.message || "Unable to load group analytics." });
      });
    return () => {
      active = false;
    };
  }, []);

  const totalsByCurrency = overview?.totalsByCurrency || [];
  const currencies = [...new Set(totalsByCurrency.map((item) => item.currency).filter(Boolean))];
  const selectedCurrency = currencies[0] || "INR";
  const totals = totalsByCurrency.find((item) => item.currency === selectedCurrency);
  const groups = (overview?.groups || []).filter((item) => item.currency === selectedCurrency);
  const members = [...new Map((overview?.members || []).filter((item) => item.currency === selectedCurrency).map((member) => [member.id, member])).values()];
  const settlements = (overview?.settlements || []).filter((item) => item.currency === selectedCurrency);
  const maxOutflow = Math.max(0, ...groups.map((group) => Number(group.grossOutflow) || 0));
  const metrics = [
    { label: "Gross group outflow", value: formatMoney(totals?.grossOutflow || 0, selectedCurrency), icon: "account_balance" },
    { label: "Personal share", value: formatMoney(totals?.personalShare || 0, selectedCurrency), icon: "person" },
    { label: "Groups represented", value: loading ? "…" : groups.length.toLocaleString(), icon: "groups" },
    { label: "Pending settlements", value: Number(totals?.pendingSettlementCount || 0).toLocaleString(), icon: "pending_actions" },
  ];

  return (
    <AppLayout>
      <main className="w-full min-h-screen overflow-x-clip">
        <div className="max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Breadcrumbs items={[{ label: "Home", to: "/dashboard", icon: "home" }, { label: "Analytics", to: "/analytics", icon: "insights" }, { label: "Groups" }]} />
          <div className="rounded-2xl bg-surface-container-lowest shadow-sm border border-outline-variant/60 px-4 py-4 sm:px-5 mb-4">
            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
              <div><div className="font-label-caps text-[10px] tracking-wider text-on-surface-variant mb-1">Group analytics · {overview?.period?.days || 30}-day window</div><h1 className="text-xl sm:text-2xl font-extrabold text-on-surface tracking-tight">Group-wise Analysis</h1><p className="text-xs sm:text-sm text-on-surface-variant mt-1">Recorded group outflow, member activity and settlement counts.</p></div>
            </div>
            <AnalyticsScopeBar current="Groups" />
          </div>

          {error && <div role="alert" className="mb-4 rounded-xl border border-error/30 bg-error-container/30 px-4 py-3 text-sm text-on-surface">{error}</div>}
          {loading && <div role="status" className="mb-4 rounded-xl bg-surface-container-low px-4 py-3 text-sm text-on-surface-variant">Loading group analytics…</div>}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mb-4">
            {metrics.map((metric) => <div key={metric.label} className="bg-surface-container-lowest rounded-2xl p-4 border border-outline-variant/60 shadow-sm">
              <div className="flex items-center justify-between gap-2"><span className="text-[10px] uppercase text-on-surface-variant font-bold tracking-wider">{metric.label}</span><span className="material-symbols-outlined text-[18px] text-primary">{metric.icon}</span></div>
              <div className="mt-2 text-2xl font-extrabold font-mono text-on-surface">{metric.value}</div>
            </div>)}
          </div>
          {!loading && !error && !totals && <div className="mb-4"><EmptyState>No group analytics are available for this period.</EmptyState></div>}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <section className="lg:col-span-7 bg-surface-container-lowest rounded-3xl p-4 sm:p-5 border border-outline-variant/60 shadow-sm">
              <div className="mb-4"><h2 className="text-base font-bold text-on-surface">Group allocation ledger</h2><p className="text-xs text-on-surface-variant">Gross outflow and personal share for each group.</p></div>
              {groups.length ? <div className="space-y-3">{groups.map((group) => {
                const width = maxOutflow ? Math.max(1, (Number(group.grossOutflow || 0) / maxOutflow) * 100) : 0;
                return <article key={group.id} className="rounded-2xl bg-surface-container-low p-4 border border-outline-variant/50">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-10 h-10 rounded-xl bg-surface-container-lowest flex items-center justify-center text-lg shrink-0">{group.icon || <span className="material-symbols-outlined text-primary">groups</span>}</span>
                      <div className="min-w-0"><h3 className="text-sm font-bold text-on-surface truncate">{group.name}</h3><p className="text-[11px] text-on-surface-variant">{group.category || "Group"} · {Number(group.memberCount || 0)} members</p></div>
                    </div>
                    <span className="font-mono font-bold text-on-surface whitespace-nowrap">{formatMoney(group.grossOutflow, selectedCurrency)}</span>
                  </div>
                  <div className="mt-3 h-2 rounded-full bg-surface-container-lowest overflow-hidden"><div className="h-full rounded-full bg-secondary-container" style={{ width: `${width}%` }} /></div>
                  <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                    <div><span className="block text-on-surface-variant">Personal share</span><span className="font-mono font-semibold text-on-surface">{formatMoney(group.personalShare, selectedCurrency)}</span></div>
                    <div><span className="block text-on-surface-variant">Expenses</span><span className="font-semibold text-on-surface">{Number(group.expenseCount || 0)}</span></div>
                    <div><span className="block text-on-surface-variant">Paid settlements</span><span className="font-semibold text-on-surface">{Number(group.paidSettlementCount || 0)}</span></div>
                    <div><span className="block text-on-surface-variant">Pending settlements</span><span className="font-semibold text-on-surface">{Number(group.pendingSettlementCount || 0)}</span></div>
                  </div>
                </article>;
              })}</div> : <EmptyState>No groups are represented in this currency and period.</EmptyState>}
            </section>

            <aside className="lg:col-span-5 flex flex-col gap-4">
              <section className="bg-surface-container-lowest rounded-3xl p-4 sm:p-5 border border-outline-variant/60 shadow-sm">
                <h2 className="text-base font-bold text-on-surface mb-3">Group outflow comparison</h2>
                {groups.length ? <div className="space-y-3">{groups.map((group) => {
                  const width = maxOutflow ? Math.max(1, (Number(group.grossOutflow || 0) / maxOutflow) * 100) : 0;
                  return <div key={group.id}>
                    <div className="flex justify-between gap-3 text-xs"><span className="truncate text-on-surface">{group.name}</span><span className="font-mono text-on-surface">{formatMoney(group.grossOutflow, selectedCurrency)}</span></div>
                    <div className="mt-1 h-2 rounded-full bg-surface-container-low overflow-hidden"><div className="h-full rounded-full bg-primary-container" style={{ width: `${width}%` }} /></div>
                  </div>;
                })}</div> : <EmptyState>No group totals are available to compare.</EmptyState>}
              </section>
              <section className="bg-surface-container-lowest rounded-3xl p-4 sm:p-5 border border-outline-variant/60 shadow-sm">
                <h2 className="text-base font-bold text-on-surface mb-3">Member activity</h2>
                {members.length ? <div className="divide-y divide-outline-variant/50">{members.map((member) => <div key={member.id} className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0"><span className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center shrink-0">{member.avatarEmoji || <span className="material-symbols-outlined text-[16px]">person</span>}</span><span className="truncate text-sm font-medium text-on-surface">{member.name}</span></div>
                  <div className="text-right shrink-0"><div className="font-mono text-sm text-on-surface">Share {formatMoney(member.share, selectedCurrency)}</div><div className="text-[10px] text-on-surface-variant">Paid {formatMoney(member.paid, selectedCurrency)} · {Number(member.expenseCount || 0)} expenses · {Number(member.groupCount || 0)} groups</div></div>
                </div>)}</div> : <EmptyState>No member activity is available for this currency.</EmptyState>}
              </section>
              <section className="bg-surface-container-lowest rounded-3xl p-4 sm:p-5 border border-outline-variant/60 shadow-sm">
                <h2 className="text-base font-bold text-on-surface mb-3">Settlement activity</h2>
                {settlements.length ? <div className="divide-y divide-outline-variant/50">{settlements.map((settlement) => <div key={settlement.id} className="py-2.5 first:pt-0 last:pb-0">
                  <div className="flex justify-between gap-3 text-sm"><span className="truncate text-on-surface">{settlement.from?.name || "Member"} → {settlement.to?.name || "Member"}</span><span className="font-mono text-on-surface">{formatMoney(settlement.amount, selectedCurrency)}</span></div>
                  <div className="mt-1 text-xs text-on-surface-variant">{settlement.groupName || "Group"} · {settlement.status || "Status not recorded"}</div>
                </div>)}</div> : <EmptyState>No settlements are recorded for this currency and period.</EmptyState>}
              </section>
            </aside>
          </div>
          <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
            <section className="rounded-3xl bg-surface-container-lowest p-5 shadow-sm border border-outline-variant/60">
              <h2 className="text-base font-bold text-on-surface mb-3">Category overlap</h2>
              <EmptyState>Category totals are not broken down by group for this period.</EmptyState>
            </section>
            <section className="rounded-3xl bg-surface-container-lowest p-5 shadow-sm border border-outline-variant/60">
              <h2 className="text-base font-bold text-on-surface mb-3">Group velocity and attribution</h2>
              <EmptyState>Daily totals by group are not available for this period.</EmptyState>
            </section>
          </div>
        </div>
      </main>
    </AppLayout>
  );
}
