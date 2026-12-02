import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import AppLayout from "../../components/layout/AppLayout";
import FriendPageHeader from "../../components/friends/FriendPageHeader";
import Icon from "../../components/ui/Icon";
import { friendService } from "../../services";

const formatMoney = (minorUnits, currency = "INR") =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: /^[A-Z]{3}$/.test(currency || "") ? currency : "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format((Number(minorUnits) || 0) / 100);

const formatDate = (date) => {
  if (!date) return "Date not recorded";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "Date not recorded";
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(parsed);
};

const getErrorMessage = (error) =>
  error?.response?.data?.error?.message ||
  error?.response?.data?.message ||
  error?.message ||
  "Something went wrong. Please try again.";

const getStatusLabel = (record) => {
  if (record.type === "expense") return "Shared expense";
  if (record.status === "paid") return "Paid";
  if (record.status === "requested") return "Requested";
  return "Pending";
};

export default function FriendActivity() {
  const { id } = useParams();
  const [ledger, setLedger] = useState(null);
  const [loadedId, setLoadedId] = useState(null);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState("");

  useEffect(() => {
    let mounted = true;

    friendService
      .getFriendBalance(id)
      .then((data) => {
        if (!mounted) return;
        setLedger(data);
        setError("");
        setSelectedId(data.transactions?.[0]?.id || "");
        setLoadedId(id);
      })
      .catch((loadError) => {
        if (mounted) {
          setError(getErrorMessage(loadError));
          setLoadedId(id);
        }
      });

    return () => {
      mounted = false;
    };
  }, [id]);

  const friend = ledger?.friend;
  const records = ledger?.transactions ?? [];
  const isLoading = loadedId !== id;
  const expenses = records.filter((record) => record.type === "expense");
  const settlements = records.filter((record) => record.type === "settlement");

  const search = query.trim().toLowerCase();
  const filteredRecords = records.filter((record) => {
    const matchesType = filter === "all" || record.type === filter;
    const matchesSearch =
      !search ||
      [record.title, record.groupName, record.category, record.note, record.status]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(search));
    return matchesType && matchesSearch;
  });
  const selected =
    filteredRecords.find((record) => record.id === selectedId) ||
    filteredRecords[0] ||
    null;

  if (isLoading) {
    return (
      <AppLayout>
        <div className="flex min-h-[60vh] items-center justify-center">
          <div className="flex flex-col items-center gap-3 text-on-surface-variant">
            <Icon name="hourglass_empty" className="animate-pulse text-[40px] text-outline-variant" />
            <span className="text-sm">Loading activity…</span>
          </div>
        </div>
      </AppLayout>
    );
  }

  if (error || !ledger || !friend) {
    return (
      <AppLayout>
        <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 px-4 text-center">
          <Icon name="error" className="text-[40px] text-outline-variant" />
          <h1 className="font-headline-sm text-headline-sm text-on-surface">Unable to load activity</h1>
          <p className="max-w-md text-sm text-on-surface-variant">
            {error || "This friend or their activity could not be found."}
          </p>
          <Link to="/friends" className="mt-2 inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-on-primary">
            <Icon name="arrow_back" className="text-[18px]" />
            Back to friends
          </Link>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="min-h-screen bg-[#f7f6fd] font-body-md text-body-md text-on-surface antialiased">
        <main>
          <FriendPageHeader friendshipId={id} friend={friend} balance={ledger} activeTab="activity" />

          <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
              <div className="flex min-w-0 flex-col gap-6 lg:col-span-7">
                <section className="rounded-3xl border border-surface-container bg-surface-container-lowest p-5 shadow-sm sm:p-7">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-primary">Activity pulse</p>
                      <h2 className="mt-1 font-headline-sm text-headline-sm font-semibold text-on-surface">Shared activity timeline</h2>
                      <p className="mt-2 max-w-xl text-sm leading-relaxed text-on-surface-variant">
                        A chronological view of saved shared expenses and settlement records with {friend.name}.
                      </p>
                    </div>
                    <span className="rounded-full bg-surface-container-low px-3 py-1.5 text-xs font-semibold text-on-surface-variant">
                      {records.length} {records.length === 1 ? "event" : "events"}
                    </span>
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {[
                      { label: "Shared expenses", value: expenses.length, icon: "receipt_long" },
                      { label: "Settlement records", value: settlements.length, icon: "sync_alt" },
                      { label: "Shared groups", value: ledger.groupCount, icon: "groups" },
                    ].map((stat) => (
                      <div key={stat.label} className="rounded-2xl bg-surface-container-low p-3.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-medium text-on-surface-variant">{stat.label}</span>
                          <Icon name={stat.icon} className="text-[17px] text-outline" />
                        </div>
                        <p className="mt-2 text-2xl font-extrabold text-on-surface">{stat.value}</p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 border-t border-surface-container pt-4">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-outline">Current balance by currency</p>
                    {ledger.balancesByCurrency?.length ? (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {ledger.balancesByCurrency.map((summary) => (
                          <span key={summary.currency} className="rounded-xl bg-surface-container-low px-3 py-2 text-xs font-semibold text-on-surface">
                            {summary.currency} · {summary.net > 0 ? "+" : summary.net < 0 ? "−" : ""}
                            {formatMoney(Math.abs(summary.net), summary.currency)}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-2 text-xs text-on-surface-variant">Balance totals will appear after shared expenses are recorded.</p>
                    )}
                  </div>
                </section>

                <section className="rounded-3xl border border-surface-container bg-surface-container-lowest p-5 shadow-sm">
                  <div className="relative">
                    <Icon name="search" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[19px] text-outline" />
                    <label htmlFor="friend-activity-search" className="sr-only">Search shared activity</label>
                    <input
                      id="friend-activity-search"
                      type="search"
                      value={query}
                      onChange={(event) => setQuery(event.target.value)}
                      placeholder="Search title, group, category, or note"
                      className="w-full rounded-xl border border-transparent bg-surface-container-low py-2.5 pl-11 pr-4 text-sm text-on-surface outline-none transition-colors placeholder:text-outline focus:border-primary/40 focus:bg-surface-container-lowest"
                    />
                  </div>
                  <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
                    {[
                      { id: "all", label: `All (${records.length})` },
                      { id: "expense", label: `Expenses (${expenses.length})` },
                      { id: "settlement", label: `Settlements (${settlements.length})` },
                    ].map((option) => (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => setFilter(option.id)}
                        aria-pressed={filter === option.id}
                        className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                          filter === option.id
                            ? "bg-on-surface text-inverse-on-surface"
                            : "border border-surface-container bg-surface-container-low text-on-surface-variant hover:bg-surface-container"
                        }`}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </section>

                <section className="rounded-3xl border border-surface-container bg-surface-container-lowest p-5 shadow-sm">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-surface-container pb-3">
                    <div className="flex items-center gap-2">
                      <h2 className="font-title-md text-title-md font-semibold text-on-surface">Activity feed</h2>
                      <span className="rounded-full bg-surface-container-low px-2.5 py-1 text-[11px] font-medium text-on-surface-variant">
                        Showing {filteredRecords.length} of {records.length}
                      </span>
                    </div>
                    <span className="text-xs text-outline">Newest first</span>
                  </div>

                  {records.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-outline-variant bg-surface-container-low/60 px-5 py-10 text-center">
                      <Icon name="timeline" className="mb-2 text-[30px] text-outline-variant" />
                      <p className="text-sm font-semibold text-on-surface">No shared activity yet</p>
                      <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-on-surface-variant">
                        Saved expenses and settlement records from shared groups will appear here.
                      </p>
                      <Link to={`/friend-balances/${id}`} className="mt-4 inline-flex items-center gap-2 rounded-xl border border-outline-variant px-3.5 py-2 text-xs font-semibold text-on-surface-variant transition-colors hover:bg-surface-container">
                        View balances
                        <Icon name="arrow_forward" className="text-[15px]" />
                      </Link>
                    </div>
                  ) : filteredRecords.length === 0 ? (
                    <div className="rounded-2xl bg-surface-container-low px-5 py-10 text-center">
                      <Icon name="search_off" className="mb-2 text-[30px] text-outline-variant" />
                      <p className="text-sm font-semibold text-on-surface">No activity matches these filters</p>
                      <p className="mt-1 text-xs text-on-surface-variant">Try another search or view all activity.</p>
                      <button
                        type="button"
                        onClick={() => {
                          setFilter("all");
                          setQuery("");
                        }}
                        className="mt-3 rounded-lg px-3 py-2 text-xs font-semibold text-primary hover:bg-primary-fixed/30"
                      >
                        Clear filters
                      </button>
                    </div>
                  ) : (
                    <ol className="relative flex flex-col gap-3 before:absolute before:bottom-5 before:left-[19px] before:top-5 before:w-px before:bg-surface-container">
                      {filteredRecords.map((record) => {
                        const active = selected?.id === record.id;
                        const isExpense = record.type === "expense";
                        const statusLabel = getStatusLabel(record);

                        return (
                          <li key={record.id} className="relative">
                            <button
                              type="button"
                              onClick={() => setSelectedId(record.id)}
                              aria-pressed={active}
                              className={`relative z-10 flex w-full items-start gap-3 rounded-2xl border p-4 text-left transition-colors ${
                                active
                                  ? "border-primary/50 bg-surface-container-low/70 shadow-sm"
                                  : "border-surface-container bg-surface-container-lowest hover:bg-surface-container-low"
                              }`}
                            >
                              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ring-4 ring-surface-container-lowest ${
                                isExpense ? "bg-secondary-fixed/70 text-secondary" : "bg-primary-fixed/50 text-primary"
                              }`}>
                                <Icon name={isExpense ? "receipt_long" : "sync_alt"} className="text-[19px]" />
                              </span>
                              <span className="flex min-w-0 flex-1 flex-col gap-1">
                                <span className="flex flex-wrap items-center gap-2">
                                  <span className="truncate text-sm font-semibold text-on-surface">{record.title}</span>
                                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                    isExpense
                                      ? "bg-secondary-fixed/60 text-on-secondary-fixed-variant"
                                      : record.status === "paid"
                                        ? "bg-primary-fixed/50 text-primary"
                                        : "bg-tertiary-fixed/60 text-tertiary"
                                  }`}>
                                    {statusLabel}
                                  </span>
                                </span>
                                <span className="text-xs text-on-surface-variant">
                                  {isExpense
                                    ? `Paid by ${record.paidBy || "Not recorded"}`
                                    : `${record.fromName || "—"} → ${record.toName || "—"}`}
                                </span>
                                <span className="flex flex-wrap gap-x-2 text-[11px] text-outline">
                                  <span>{record.groupName || "Shared group"}</span>
                                  <span aria-hidden="true">·</span>
                                  <span>{formatDate(record.date)}</span>
                                  {record.category && (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <span>{record.category}</span>
                                    </>
                                  )}
                                </span>
                              </span>
                              <span className="shrink-0 text-right">
                                <span className="block text-xs font-bold text-on-surface">
                                  {formatMoney(record.amount, record.currency)}
                                </span>
                                <span className="mt-0.5 block text-[10px] text-outline">
                                  {isExpense ? "Expense total" : "Settlement amount"}
                                </span>
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ol>
                  )}
                </section>
              </div>

              <aside className="flex min-w-0 flex-col gap-5 lg:sticky lg:top-6 lg:col-span-5">
                <section className="rounded-3xl border border-surface-container bg-surface-container-lowest p-5 shadow-sm sm:p-6">
                  <div className="flex items-center justify-between gap-3 border-b border-surface-container pb-3">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-primary">Activity inspector</p>
                      <h2 className="mt-1 text-base font-semibold text-on-surface">Event details</h2>
                    </div>
                    {selected && (
                      <span className="rounded-full bg-surface-container-low px-2.5 py-1 text-[10px] font-semibold capitalize text-on-surface-variant">
                        {getStatusLabel(selected)}
                      </span>
                    )}
                  </div>

                  {selected ? (
                    <div className="mt-4">
                      <div className="rounded-2xl bg-surface-container-low p-4">
                        <p className="text-sm font-semibold text-on-surface">{selected.title}</p>
                        <p className="mt-1 text-xs text-on-surface-variant">{selected.groupName || "Shared group"} · {formatDate(selected.date)}</p>
                        <p className="mt-4 font-numeric-balance-md text-3xl font-extrabold text-on-surface">
                          {formatMoney(selected.amount, selected.currency)}
                        </p>
                        <p className="mt-1 text-xs text-on-surface-variant">
                          {selected.type === "expense" ? "Expense total" : "Settlement amount"}
                        </p>
                      </div>

                      {selected.type === "expense" ? (
                        <dl className="mt-4 divide-y divide-surface-container">
                          {[
                            ["Paid by", selected.paidBy || "Not recorded"],
                            ["Your share", formatMoney(selected.yourShare, selected.currency)],
                            [`${friend.name}'s share`, formatMoney(selected.friendShare, selected.currency)],
                            ["Category", selected.category || "Not categorized"],
                            ["Split method", selected.splitMode || "Not recorded"],
                          ].map(([label, value]) => (
                            <div key={label} className="flex items-start justify-between gap-3 py-3 text-xs">
                              <dt className="text-on-surface-variant">{label}</dt>
                              <dd className="text-right font-semibold text-on-surface">{value}</dd>
                            </div>
                          ))}
                        </dl>
                      ) : (
                        <dl className="mt-4 divide-y divide-surface-container">
                          {[
                            ["From", selected.fromName || "Not recorded"],
                            ["To", selected.toName || "Not recorded"],
                            ["Method", (selected.method || "manual").replaceAll("_", " ")],
                            ["Status", selected.status || "Not recorded"],
                          ].map(([label, value]) => (
                            <div key={label} className="flex items-start justify-between gap-3 py-3 text-xs">
                              <dt className="text-on-surface-variant">{label}</dt>
                              <dd className="text-right font-semibold capitalize text-on-surface">{value}</dd>
                            </div>
                          ))}
                        </dl>
                      )}

                      {selected.type === "settlement" && selected.status !== "paid" && (
                        <p className="mt-2 rounded-xl bg-tertiary-fixed/40 px-3 py-2.5 text-[11px] leading-relaxed text-on-surface-variant">
                          This is a pending settlement record, not a confirmed transfer.
                        </p>
                      )}
                      <div className="mt-4 rounded-xl border border-surface-container bg-surface-container-low p-3">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-outline">Note</p>
                        <p className="mt-1 text-xs leading-relaxed text-on-surface-variant">
                          {selected.note || "No note was saved for this event."}
                        </p>
                      </div>
                      {selected.receiptUrl && selected.type === "expense" && (
                        <a
                          href={selected.receiptUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-primary hover:underline"
                        >
                          <Icon name="receipt_long" className="text-[16px]" />
                          View uploaded receipt
                        </a>
                      )}
                    </div>
                  ) : (
                    <div className="mt-4 rounded-2xl border border-dashed border-outline-variant bg-surface-container-low/60 px-4 py-8 text-center">
                      <Icon name="timeline" className="mb-2 text-[28px] text-outline-variant" />
                      <p className="text-sm font-semibold text-on-surface">No activity selected</p>
                      <p className="mt-1 text-xs text-on-surface-variant">
                        Event details will appear here when shared activity is available.
                      </p>
                    </div>
                  )}
                </section>

                <section className="rounded-3xl border border-surface-container bg-surface-container-lowest p-5 shadow-sm">
                  <div className="flex items-start gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-secondary-fixed/60 text-secondary">
                      <Icon name="balance" className="text-[19px]" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <h2 className="text-sm font-semibold text-on-surface">Balance by currency</h2>
                      <p className="mt-1 text-xs leading-relaxed text-on-surface-variant">
                        Each currency is calculated separately from expense shares and completed settlements.
                      </p>
                    </div>
                  </div>
                  {ledger.balancesByCurrency?.length ? (
                    <ul className="mt-4 divide-y divide-surface-container">
                      {ledger.balancesByCurrency.map((summary) => (
                        <li key={summary.currency} className="flex items-center justify-between gap-3 py-3 text-xs">
                          <span className="font-semibold text-on-surface">{summary.currency}</span>
                          <span className={`font-bold ${
                            summary.net > 0 ? "text-primary" : summary.net < 0 ? "text-tertiary" : "text-on-surface-variant"
                          }`}>
                            {summary.net > 0 ? "+" : summary.net < 0 ? "−" : ""}
                            {formatMoney(Math.abs(summary.net), summary.currency)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-4 rounded-xl bg-surface-container-low px-3 py-3 text-xs text-on-surface-variant">
                      No balance totals yet. They will appear after shared expenses are recorded.
                    </p>
                  )}
                  <Link to={`/friend-balances/${id}`} className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-primary hover:underline">
                    View calculated balances
                    <Icon name="arrow_forward" className="text-[15px]" />
                  </Link>
                </section>

                <section className="rounded-3xl border border-surface-container bg-surface-container-lowest p-5 shadow-sm">
                  <div className="flex items-start gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-fixed/40 text-primary">
                      <Icon name="info" className="text-[19px]" />
                    </span>
                    <div>
                      <h2 className="text-sm font-semibold text-on-surface">Activity scope</h2>
                      <p className="mt-1.5 text-xs leading-relaxed text-on-surface-variant">
                        This timeline includes saved shared expenses and settlement records only. Other event types are not shown unless the app records them.
                      </p>
                    </div>
                  </div>
                </section>
              </aside>
            </div>
          </div>
        </main>
      </div>
    </AppLayout>
  );
}
