import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import AppLayout from "../../components/layout/AppLayout";
import Breadcrumbs from "../../components/layout/Breadcrumbs";
import { expenseService } from "../../services";

const formatAmount = (value, currency) => {
  try {
    return (Number(value || 0) / 100).toLocaleString(undefined, {
      style: "currency",
      currency: currency || "INR",
      maximumFractionDigits: 2,
    });
  } catch {
    return `${currency || "INR"} ${(Number(value || 0) / 100).toFixed(2)}`;
  }
};

const changeLabels = {
  title: "Title",
  merchant: "Merchant",
  amount: "Amount",
  currency: "Currency",
  category: "Category",
  paidBy: "Payer",
  splitMode: "Split mode",
  participants: "Participants",
  notes: "Notes",
  expenseDate: "Expense date",
  status: "Status",
};

function describe(value, key) {
  if (value == null || value === "") return "—";
  if (key === "amount") return formatAmount(value);
  if (key === "participants") return `${value.length} participant${value.length === 1 ? "" : "s"}`;
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

export default function ExpenseHistory() {
  const location = useLocation();
  const expenseId = location.state?.expenseId || new URLSearchParams(location.search).get("expenseId");
  const [request, setRequest] = useState({ key: "", history: [], error: "" });

  useEffect(() => {
    if (!expenseId) return undefined;
    let active = true;
    expenseService
      .history(expenseId)
      .then((entries) => {
        if (active) setRequest({ key: expenseId, history: entries || [], error: "" });
      })
      .catch((requestError) => {
        if (active) {
          setRequest({
            key: expenseId,
            history: [],
            error: requestError?.response?.data?.message || "Could not load expense history.",
          });
        }
      });
    return () => {
      active = false;
    };
  }, [expenseId]);

  const loading = Boolean(expenseId) && request.key !== expenseId;
  const error = expenseId
    ? request.key === expenseId ? request.error : ""
    : "Open history from an expense to see its recorded changes.";
  const history = request.key === expenseId ? request.history : [];

  return (
    <AppLayout>
      <main className="mx-auto min-h-screen w-full max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
        <Breadcrumbs items={[
          { label: "Expenses", to: "/expenses", icon: "receipt_long" },
          { label: "Expense history" },
        ]} />
        <div className="mt-5">
          <h1 className="text-2xl font-extrabold text-on-surface">Expense history</h1>
          <p className="mt-1 text-sm text-on-surface-variant">Recorded creation, edits, split changes, and deletion events.</p>
        </div>

        {error && <p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}
        {loading ? <p role="status" className="mt-5 text-sm text-on-surface-variant">Loading expense history…</p> : !error && (
          <section className="mt-5 space-y-3">
            {history.length ? history.map((entry) => {
              const before = entry.meta?.before || {};
              const after = entry.meta?.after || {};
              const changedKeys = [...new Set([...Object.keys(before), ...Object.keys(after)])]
                .filter((key) => JSON.stringify(before[key]) !== JSON.stringify(after[key]));
              return (
                <article className="rounded-2xl border border-outline-variant bg-surface-container-lowest p-5" key={entry._id}>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h2 className="font-bold capitalize text-on-surface">{entry.title}</h2>
                      <p className="mt-1 text-xs text-on-surface-variant">
                        {entry.userId?.name || "Group member"} · {entry.createdAt ? new Date(entry.createdAt).toLocaleString() : "Date unavailable"}
                      </p>
                    </div>
                    {entry.amount != null && <span className="font-bold text-on-surface">{formatAmount(entry.amount, entry.currency)}</span>}
                  </div>
                  {entry.description && <p className="mt-3 text-sm text-on-surface-variant">{entry.description}</p>}
                  {changedKeys.length > 0 && (
                    <dl className="mt-4 grid gap-2 sm:grid-cols-2">
                      {changedKeys.map((key) => (
                        <div className="rounded-xl bg-surface-container-low p-3" key={key}>
                          <dt className="text-xs font-semibold uppercase text-on-surface-variant">{changeLabels[key] || key}</dt>
                          <dd className="mt-1 break-words text-sm text-on-surface">
                            {describe(before[key], key)} <span aria-label="changed to" className="px-1 text-primary">→</span> {describe(after[key], key)}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  )}
                  {changedKeys.length === 0 && entry.meta?.after && (
                    <p className="mt-3 text-xs text-on-surface-variant">
                      {after.title} · {after.category || "Other"} · {after.splitMode || "equal"} split
                    </p>
                  )}
                </article>
              );
            }) : (
              <div className="rounded-2xl border border-outline-variant bg-surface-container-lowest p-6 text-sm text-on-surface-variant">
                No activity has been recorded for this expense yet.
              </div>
            )}
          </section>
        )}
        <Link className="mt-5 inline-block text-sm font-semibold text-primary hover:underline" to="/expenses">Back to expenses</Link>
      </main>
    </AppLayout>
  );
}
