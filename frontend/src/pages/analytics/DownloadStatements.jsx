import { useEffect, useMemo, useState } from "react";
import AppLayout from "../../components/layout/AppLayout";
import Breadcrumbs from "../../components/layout/Breadcrumbs";
import { useAuth } from "../../context/AuthContext";
import { expenseService } from "../../services";
import { downloadCsv } from "../../utils/downloadCsv";

const userIdOf = (value) => String(value?._id || value?.id || value || "");

const formatMoney = (minorUnits, currency) => {
  try {
    return (Number(minorUnits || 0) / 100).toLocaleString(undefined, {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    });
  } catch {
    return `${currency} ${(Number(minorUnits || 0) / 100).toFixed(2)}`;
  }
};

export default function DownloadStatements() {
  const { user } = useAuth();
  const [year, setYear] = useState("all");
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    expenseService
      .listAll()
      .then((items) => {
        if (active) setExpenses(items || []);
      })
      .catch((requestError) => {
        if (active) setError(requestError?.response?.data?.message || "Could not load statement data.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const years = [...new Set(expenses.map((expense) => new Date(expense.expenseDate || expense.createdAt).getFullYear()).filter(Number.isFinite))].sort((a, b) => b - a);
  const statementRows = useMemo(() => expenses
    .filter((expense) => year === "all" || new Date(expense.expenseDate || expense.createdAt).getFullYear() === Number(year))
    .map((expense) => {
      const ownerId = userIdOf(user);
      const share = (expense.participants || [])
        .filter((participant) => userIdOf(participant.userId) === ownerId)
        .reduce((sum, participant) => sum + Number(participant.amount || 0), 0);
      return {
        id: expense._id || expense.id,
        date: expense.expenseDate || expense.createdAt,
        title: expense.title,
        group: expense.groupId?.name || "Group",
        category: expense.category || "Other",
        paidBy: expense.paidBy?.name || "Group member",
        amount: Number(expense.amount || 0),
        share,
        currency: expense.currency || "INR",
      };
    }), [expenses, year, user]);

  const totals = statementRows.reduce((result, item) => {
    result[item.currency] = (result[item.currency] || 0) + item.amount;
    return result;
  }, {});

  return (
    <AppLayout>
      <main className="mx-auto min-h-screen w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <Breadcrumbs items={[
          { label: "Analytics", to: "/analytics", icon: "analytics" },
          { label: "Download statements" },
        ]} />
        <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-on-surface">Expense statements</h1>
            <p className="mt-1 text-sm text-on-surface-variant">Download a CSV statement of expenses recorded in your groups.</p>
          </div>
          <div className="flex gap-2">
            <label className="sr-only" htmlFor="statement-year">Statement year</label>
            <select id="statement-year" className="rounded-xl border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm" value={year} onChange={(event) => setYear(event.target.value)}>
              <option value="all">All years</option>
              {years.map((value) => <option key={value} value={value}>{value}</option>)}
            </select>
            <button type="button" disabled={loading || !statementRows.length} onClick={() => downloadCsv(
              `tabsy-expense-statement-${year}.csv`,
              ["Expense ID", "Date", "Expense", "Group", "Category", "Paid by", "Total", "Your share", "Currency"],
              statementRows.map((row) => [row.id, row.date ? new Date(row.date).toISOString() : "", row.title, row.group, row.category, row.paidBy, (row.amount / 100).toFixed(2), (row.share / 100).toFixed(2), row.currency]),
            )} className="rounded-xl bg-primary px-4 py-2 text-sm font-bold text-on-primary disabled:opacity-50">
              Download CSV
            </button>
          </div>
        </div>

        {error && <p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}
        {loading ? <p role="status" className="mt-5 text-sm text-on-surface-variant">Loading expenses…</p> : !error && (
          <>
            <section className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-outline-variant bg-surface-container-lowest p-4">
                <p className="text-xs font-semibold uppercase text-on-surface-variant">Included expenses</p>
                <p className="mt-2 text-xl font-extrabold text-on-surface">{statementRows.length}</p>
              </div>
              <div className="rounded-2xl border border-outline-variant bg-surface-container-lowest p-4">
                <p className="text-xs font-semibold uppercase text-on-surface-variant">Expense volume by currency</p>
                <p className="mt-2 font-bold text-on-surface">
                  {Object.entries(totals).map(([code, amount]) => `${formatMoney(amount, code)} ${code}`).join(" · ") || "—"}
                </p>
              </div>
            </section>
            <section className="mt-5 overflow-x-auto rounded-2xl border border-outline-variant bg-surface-container-lowest">
              <table className="w-full text-left text-sm">
                <thead className="bg-surface-container-low text-xs uppercase text-on-surface-variant">
                  <tr>{["Date", "Expense", "Group", "Category", "Paid by", "Total", "Your share"].map((heading) => <th className="whitespace-nowrap px-4 py-3" key={heading}>{heading}</th>)}</tr>
                </thead>
                <tbody>
                  {statementRows.map((row) => (
                    <tr className="border-t border-outline-variant/60" key={row.id}>
                      <td className="whitespace-nowrap px-4 py-3">{row.date ? new Date(row.date).toLocaleDateString() : "—"}</td>
                      <td className="px-4 py-3 font-semibold">{row.title}</td>
                      <td className="px-4 py-3">{row.group}</td>
                      <td className="px-4 py-3">{row.category}</td>
                      <td className="px-4 py-3">{row.paidBy}</td>
                      <td className="whitespace-nowrap px-4 py-3">{formatMoney(row.amount, row.currency)}</td>
                      <td className="whitespace-nowrap px-4 py-3">{formatMoney(row.share, row.currency)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {statementRows.length === 0 && <p className="p-5 text-sm text-on-surface-variant">No expenses were found for this statement.</p>}
            </section>
            <p className="mt-3 text-xs text-on-surface-variant">Amounts are formatted in each expense’s currency. Your share is calculated from the recorded split.</p>
          </>
        )}
      </main>
    </AppLayout>
  );
}
