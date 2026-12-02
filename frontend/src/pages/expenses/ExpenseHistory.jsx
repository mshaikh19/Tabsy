import AppLayout from "../../components/layout/AppLayout";
import Breadcrumbs from "../../components/layout/Breadcrumbs";

function EmptyPanel({ icon, title, children }) {
  return (
    <section className="rounded-2xl border border-surface-container bg-surface-container-lowest p-5 shadow-sm">
      <div className="flex items-center gap-2 border-b border-surface-container-high/70 pb-3 mb-4">
        <span className="material-symbols-outlined text-[18px] text-primary">{icon}</span>
        <h2 className="font-bold text-sm text-on-surface">{title}</h2>
      </div>
      <div className="flex min-h-36 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-outline-variant bg-surface-container-low p-5 text-center">
        <span className="material-symbols-outlined text-[26px] text-outline">history</span>
        <p className="text-sm font-semibold text-on-surface">{children}</p>
      </div>
    </section>
  );
}

export default function ExpenseHistory() {
  return (
    <AppLayout>
      <div className="bg-[#f7f6fd] font-body-md text-body-md text-on-surface antialiased">
        <main className="w-full min-h-screen pb-12">
          <section className="w-full bg-surface-container-low border-b border-surface-container-high/70 pt-4 pb-5">
            <div className="max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-4">
              <Breadcrumbs items={[{ label: "Home", to: "/dashboard", icon: "home" }, { label: "Expenses", to: "/expenses", icon: "receipt_long" }, { label: "Expense History" }]} />
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex items-center gap-3 flex-wrap min-w-0">
                  <div className="w-11 h-11 rounded-2xl bg-primary flex items-center justify-center text-on-primary shadow-sm shrink-0"><span className="material-symbols-outlined text-[24px]">account_tree</span></div>
                  <div><h1 className="font-headline-lg text-2xl lg:text-3xl font-extrabold text-on-surface tracking-tight">Expense History &amp; Version Ledger</h1><p className="text-sm text-on-surface-variant mt-1">View recorded changes and details for an expense.</p></div>
                </div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-container text-on-surface-variant text-[11px] font-bold">
                  <span className="w-2 h-2 rounded-full bg-outline" />No recorded history
                </span>
              </div>
            </div>
          </section>

          <div className="max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8 pt-6">
            <div role="status" className="mb-5 rounded-xl border border-outline-variant/60 bg-surface-container-lowest px-4 py-3 text-sm text-on-surface-variant">
              No revision history is available for this expense.
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <aside className="lg:col-span-3 flex flex-col gap-4">
                <EmptyPanel icon="hub" title="Ledger telemetry">No ledger activity is available.</EmptyPanel>
                <EmptyPanel icon="account_tree" title="Version timeline">No changes have been recorded.</EmptyPanel>
              </aside>
              <section className="lg:col-span-6 flex flex-col gap-4">
                <EmptyPanel icon="manage_search" title="Revision details">No revision details are available.</EmptyPanel>
                <EmptyPanel icon="difference" title="State changes">No state changes have been recorded.</EmptyPanel>
                <EmptyPanel icon="groups" title="Member share changes">No member share changes are available.</EmptyPanel>
                <EmptyPanel icon="receipt_long" title="Expense records">No expense details are available here.</EmptyPanel>
              </section>
              <aside className="lg:col-span-3 flex flex-col gap-4">
                <EmptyPanel icon="verified_user" title="Proof exports">No proof records are available.</EmptyPanel>
                <EmptyPanel icon="filter_alt" title="History filters">No history entries are available to filter.</EmptyPanel>
                <EmptyPanel icon="receipt" title="Receipt details">No receipt details are available.</EmptyPanel>
                <EmptyPanel icon="payments" title="Settlement impact">No settlement changes are recorded.</EmptyPanel>
                <EmptyPanel icon="gavel" title="Dispute history">No dispute history is available.</EmptyPanel>
              </aside>
            </div>
          </div>
        </main>
      </div>
    </AppLayout>
  );
}
