import { useEffect, useMemo, useState } from "react";
import AppLayout from "../../components/layout/AppLayout";
import Breadcrumbs from "../../components/layout/Breadcrumbs";
import { analyticsService } from "../../services";
import { downloadCsv } from "../../utils/downloadCsv";

const DATASETS = {
  groups: {
    label: "Groups",
    headers: ["Group", "Category", "Currency", "Gross spend", "Your share", "Expenses", "Members"],
    rows: (data) => (data.groups || []).map((item) => [item.name, item.category, item.currency, (item.grossOutflow / 100).toFixed(2), (item.personalShare / 100).toFixed(2), item.expenseCount, item.memberCount]),
  },
  categories: {
    label: "Categories",
    headers: ["Category", "Currency", "Your share", "Gross spend", "Expenses"],
    rows: (data) => (data.categoriesByCurrency || []).map((item) => [item.category, item.currency, (item.amount / 100).toFixed(2), (item.grossAmount / 100).toFixed(2), item.count]),
  },
  settlements: {
    label: "Settlements",
    headers: ["Date", "Group", "From", "To", "Currency", "Amount", "Status", "Note"],
    rows: (data) => (data.settlements || []).map((item) => [item.date ? new Date(item.date).toLocaleDateString() : "", item.groupName, item.from?.name, item.to?.name, item.currency, (item.amount / 100).toFixed(2), item.status, item.note]),
  },
};

export default function ReportBuilder() {
  const [days, setDays] = useState(30);
  const [dataset, setDataset] = useState("groups");
  const [currency, setCurrency] = useState("all");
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
        if (active) {
          setOverview(result);
          setCurrency("all");
        }
      })
      .catch((requestError) => {
        if (active) setError(requestError?.response?.data?.message || "Could not load report data.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [days]);

  const currencies = [...new Set([
    ...(overview?.groups || []).map((item) => item.currency),
    ...(overview?.categoriesByCurrency || []).map((item) => item.currency),
    ...(overview?.settlements || []).map((item) => item.currency),
  ])];
  const rows = useMemo(() => {
    if (!overview) return [];
    const datasetRows = DATASETS[dataset].rows(overview);
    if (currency === "all") return datasetRows;
    const currencyColumn = DATASETS[dataset].headers.indexOf("Currency");
    return datasetRows.filter((row) => row[currencyColumn] === currency);
  }, [overview, dataset, currency]);

  const exportReport = () => {
    if (!rows.length) return;
    downloadCsv(
      `tabsy-${dataset}-report-${days}-days.csv`,
      DATASETS[dataset].headers,
      rows,
    );
  };

  return (
    <AppLayout>
      <main className="mx-auto min-h-screen w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <Breadcrumbs items={[
          { label: "Analytics", to: "/analytics", icon: "analytics" },
          { label: "Report builder" },
        ]} />
        <div className="mt-5">
          <h1 className="text-2xl font-extrabold text-on-surface">Report builder</h1>
          <p className="mt-1 text-sm text-on-surface-variant">Choose live ledger data and export the filtered report as CSV.</p>
        </div>

        <section className="mt-5 grid gap-4 rounded-2xl border border-outline-variant bg-surface-container-lowest p-5 sm:grid-cols-2 lg:grid-cols-4">
          <label className="text-sm font-semibold text-on-surface">
            Report data
            <select className="mt-1 block w-full rounded-xl border border-outline-variant bg-white px-3 py-2 font-normal" value={dataset} onChange={(event) => setDataset(event.target.value)}>
              {Object.entries(DATASETS).map(([key, value]) => <option key={key} value={key}>{value.label}</option>)}
            </select>
          </label>
          <label className="text-sm font-semibold text-on-surface">
            Time period
            <select className="mt-1 block w-full rounded-xl border border-outline-variant bg-white px-3 py-2 font-normal" value={days} onChange={(event) => changePeriod(Number(event.target.value))}>
              <option value={7}>Last 7 days</option><option value={30}>Last 30 days</option><option value={90}>Last 90 days</option><option value={365}>Last year</option>
            </select>
          </label>
          <label className="text-sm font-semibold text-on-surface">
            Currency
            <select className="mt-1 block w-full rounded-xl border border-outline-variant bg-white px-3 py-2 font-normal" value={currency} onChange={(event) => setCurrency(event.target.value)}>
              <option value="all">All currencies</option>
              {currencies.map((code) => <option key={code} value={code}>{code}</option>)}
            </select>
          </label>
          <div className="flex items-end">
            <button type="button" onClick={exportReport} disabled={loading || !rows.length} className="w-full rounded-xl bg-primary px-4 py-2 font-bold text-on-primary disabled:cursor-not-allowed disabled:opacity-50">
              Export {rows.length} rows
            </button>
          </div>
        </section>

        {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}
        {loading ? <p role="status" className="mt-5 text-sm text-on-surface-variant">Loading report data…</p> : !error && (
          <section className="mt-5 overflow-hidden rounded-2xl border border-outline-variant bg-surface-container-lowest">
            <div className="border-b border-outline-variant p-4">
              <h2 className="font-bold text-on-surface">{DATASETS[dataset].label} report preview</h2>
              <p className="text-xs text-on-surface-variant">{rows.length} rows · generated from your ledger</p>
            </div>
            {rows.length ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-surface-container-low text-xs uppercase text-on-surface-variant">
                    <tr>{DATASETS[dataset].headers.map((header) => <th className="whitespace-nowrap px-4 py-3" key={header}>{header}</th>)}</tr>
                  </thead>
                  <tbody>
                    {rows.map((row, index) => (
                      <tr className="border-t border-outline-variant/60" key={`${dataset}-${index}`}>
                        {row.map((value, cell) => <td className="whitespace-nowrap px-4 py-3 text-on-surface" key={cell}>{value == null ? "—" : String(value)}</td>)}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : <p className="p-5 text-sm text-on-surface-variant">No matching records for this period and currency.</p>}
          </section>
        )}
      </main>
    </AppLayout>
  );
}
