import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import AppLayout from "../../components/layout/AppLayout";
import Breadcrumbs from "../../components/layout/Breadcrumbs";
import { BALANCES_TABS } from "../../constants/balancesNav";
import { useAuth } from "../../context/AuthContext";
import { groupService } from "../../services";
import {
  formatBalanceMoney,
  getBalanceInitials,
  getCurrentUserTransfers,
  loadBalanceSnapshot,
} from "./balanceData";

const TABS = BALANCES_TABS;
const REACTIONS = [
  "Payment made outside Tabsy.",
  "Thanks, this balance is settled.",
  "Partial payment recorded.",
  "Settled in person.",
];
const EMOJIS = ["🙏", "🤝", "🪙", "💸", "✅", "👍", "👏", "🙌", "😄", "😅", "🥰", "😎", "🔥", "🎉", "☕", "🍕", "🛒", "🏠", "🚕", "🎟️", "💡", "❤️", "🤞", "😴"];
const PALETTES = ["bg-matcha-100 text-matcha-800", "bg-buttercup-100 text-buttercup-700", "bg-lilac-100 text-lilac-700", "bg-sky-100 text-sky-700", "bg-peach-100 text-peach-700"];
const TRACK_METHODS = [
  { id: "bank", label: "Bank transfer", icon: "account_balance" },
  { id: "cash", label: "Cash", icon: "payments" },
  { id: "venmo", label: "Venmo", icon: "send" },
  { id: "zelle", label: "Zelle", icon: "bolt" },
  { id: "apple_pay", label: "Apple Pay", icon: "smartphone" },
  { id: "other", label: "Other", icon: "swap_horiz" },
];
const trackMethodMeta = (id) => TRACK_METHODS.find((m) => m.id === id) || TRACK_METHODS[0];
const getUserId = (value) => String(typeof value === "object" ? value?._id || value?.id || "" : value || "");

export default function SettleUp() {
  const { user } = useAuth();
  const userId = String(user?._id || user?.id || "");
  const [snapshot, setSnapshot] = useState({ overview: null, groups: [], transfers: [], settlements: [] });
  const [recipientId, setRecipientId] = useState("");
  const [amount, setAmount] = useState("");
  const [memo, setMemo] = useState("");
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [trackMode, setTrackMode] = useState("record");
  const [extMethod, setExtMethod] = useState("bank");
  const [toast, setToast] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  const outgoing = useMemo(
    () => getCurrentUserTransfers(snapshot.transfers, userId).filter((transfer) => transfer.dir === "owe"),
    [snapshot.transfers, userId]
  );
  const recipient = outgoing.find((transfer) => transfer.id === recipientId) || outgoing[0] || null;

  useEffect(() => {
    let active = true;
    loadBalanceSnapshot()
      .then((data) => {
        if (!active) return;
        const nextOutgoing = getCurrentUserTransfers(data.transfers, userId).filter((transfer) => transfer.dir === "owe");
        setSnapshot(data);
        setRecipientId(nextOutgoing[0]?.id || "");
        setAmount(nextOutgoing[0] ? (nextOutgoing[0].amount / 100).toFixed(2) : "");
      })
      .catch((loadError) => {
        if (active) setError(loadError?.response?.data?.message || loadError.message || "Unable to load balances.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [userId]);

  function showToast(message) {
    setToast(message);
    setTimeout(() => setToast(null), 3200);
  }

  function chooseRecipient(id) {
    const next = outgoing.find((item) => item.id === id);
    if (!next) return;
    setRecipientId(id);
    setAmount((next.amount / 100).toFixed(2));
    setMemo("");
  }

  function choosePreset(value) {
    if (recipient) setAmount((value / 100).toFixed(2));
  }

  async function recordPayment() {
    if (!recipient || !userId) {
      showToast("Select an outstanding balance first.");
      return;
    }
    const amountMinor = Math.round(Number(amount) * 100);
    if (!Number.isSafeInteger(amountMinor) || amountMinor <= 0) {
      showToast("Enter a valid payment amount.");
      return;
    }
    if (amountMinor > recipient.amount) {
      showToast("The recorded payment cannot exceed the outstanding balance.");
      return;
    }
    const { stepUpIfNeeded } = await import("../../utils/biometric");
    const passed = await stepUpIfNeeded(amountMinor);
    if (!passed) {
      showToast("Biometric verification failed. Payment not recorded.");
      return;
    }
    setIsSaving(true);
    try {
      await groupService.settle(recipient.groupId, {
        fromUser: userId,
        toUser: recipient.peerId,
        amount: amountMinor,
        currency: recipient.currency,
        method: settlementMethod,
        note: memo.trim() || (trackMode === "record" ? "Recorded as paid outside Tabsy." : `Paid via ${trackMethodMeta(extMethod).label} outside Tabsy.`),
      });
      showToast("Settlement recorded as paid. Tabsy did not move money.");
      const data = await loadBalanceSnapshot();
      const nextOutgoing = getCurrentUserTransfers(data.transfers, userId).filter((transfer) => transfer.dir === "owe");
      setSnapshot(data);
      const nextRecipient = nextOutgoing.find((item) => item.id === recipient.id) || nextOutgoing[0];
      setRecipientId(nextRecipient?.id || "");
      setAmount(nextRecipient ? (nextRecipient.amount / 100).toFixed(2) : "");
    } catch (saveError) {
      showToast(saveError?.response?.data?.message || saveError.message || "Could not record this settlement.");
    } finally {
      setIsSaving(false);
    }
  }

  const amountMinor = Math.round((Number(amount) || 0) * 100);
  const remainingBalance = recipient ? Math.max(0, recipient.amount - amountMinor) : 0;
  const fallbackCurrency = recipient?.currency || user?.currency || "INR";
  const settlementMethod = trackMode === "record" ? "manual" : extMethod;
  const trackLabel = trackMode === "record" ? "Manual ledger entry" : `External · ${trackMethodMeta(extMethod).label}`;
  const presets = [
    { label: "Full Balance", value: recipient ? recipient.amount : 0 },
    { label: "Half Split", value: recipient ? Math.round(recipient.amount / 2) : 0 },
    { label: "75%", value: recipient ? Math.round(recipient.amount * 0.75) : 0 },
    { label: "25%", value: recipient ? Math.round(recipient.amount * 0.25) : 0 },
  ].map((preset) => ({ ...preset, active: Boolean(recipient) && amountMinor === preset.value && preset.value > 0 }));
  const settlements = snapshot.settlements.flatMap((group) => group.records || []);
  const paidSettlements = settlements.filter((item) => item.status === "paid");
  const selectedGroupRecords = recipient
    ? (snapshot.settlements.find((group) => group.groupId === recipient.groupId)?.records || [])
      .filter((record) =>
        getUserId(record.fromUser) === userId && getUserId(record.toUser) === recipient.peerId
      )
    : [];
  const currencyBadge = `Currency: ${fallbackCurrency}`;
  const tabBadge = (tab) => tab.id === "pending"
    ? settlements.filter((item) => ["pending", "requested"].includes(item.status)).length
    : tab.badge;

  return (
    <AppLayout>
      <main className="w-full min-h-screen overflow-x-clip">
        <div className="max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Breadcrumbs
            items={[{ label: "Balances", to: "/balances", icon: "account_balance_wallet" }, { label: "Settle Up" }]}
            status={{ label: isLoading ? "Refreshing balances" : "Live group plans", note: error || `${outgoing.length} open payable balances` }}
          />

          <div className="relative overflow-hidden rounded-2xl bg-surface-container-lowest shadow-sm shadow-zinc-900/5 border border-outline-variant/60 w-full px-4 py-3.5 sm:px-5 mb-5">
            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
              <div className="flex flex-col gap-1.5 min-w-0">
                <div className="flex items-center flex-wrap gap-1.5">
                  <span className="px-2 py-0.5 rounded-full bg-primary-fixed/30 text-on-primary-fixed-variant font-label-caps text-label-caps uppercase font-bold tracking-widest">Ledger update</span>
                  <span className="text-xs text-on-surface-variant">Amounts from your active group plans</span>
                </div>
                <h1 className="text-xl sm:text-2xl font-extrabold text-on-surface tracking-tight leading-none">Settle Up</h1>
                <p className="font-body-sm text-body-sm text-on-surface-variant max-w-2xl leading-snug">Record a payment after completing it outside Tabsy. This updates the shared ledger; it does not initiate a bank or wallet transfer.</p>
              </div>
              <div className="flex items-center gap-2 shrink-0 flex-wrap">
                <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface-container-low border border-surface-container font-label-caps text-[11px] uppercase tracking-wider text-on-surface-variant">
                  <span className="material-symbols-outlined text-primary text-[16px]">sync</span>
                  {settlements.length} ledger records
                </span>
                <Link to="/settlement-history" className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-surface-container-lowest border border-surface-container text-xs font-bold text-on-surface hover:bg-surface-container transition-colors">
                  <span className="material-symbols-outlined text-[16px] text-primary">history</span>
                  View History
                </Link>
              </div>
            </div>
            <div className="relative z-10 mt-3 pt-3 border-t border-surface-container flex items-center gap-1.5 overflow-x-auto">
              {TABS.map((tab) => {
                const cls = `px-3.5 py-2 rounded-xl font-title-md text-xs flex items-center gap-1.5 whitespace-nowrap transition-all ${tab.id === "settle" ? "bg-matcha-100 text-matcha-800 font-bold shadow-sm" : "text-on-surface-variant hover:bg-surface-container font-semibold"}`;
                return <Link key={tab.id} to={tab.to} className={cls}><span className="material-symbols-outlined text-base">{tab.icon}</span><span>{tab.label}</span>{tabBadge(tab) !== undefined && tabBadge(tab) !== null && <span className="bg-peach-100 text-tertiary text-[10px] font-bold px-1.5 py-0.5 rounded-full">{tabBadge(tab)}</span>}</Link>;
              })}
            </div>
          </div>

          {error && <div className="mb-4 p-3 rounded-xl bg-peach-50 border border-peach-200 text-sm text-tertiary">{error}</div>}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <section className="lg:col-span-7 min-w-0 flex flex-col gap-4">
              <div className="bg-surface-container-lowest rounded-3xl p-5 border border-surface-container shadow-sm flex flex-col gap-4">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="font-title-md text-[15px] text-on-surface font-semibold flex items-center gap-2"><span className="material-symbols-outlined text-primary text-[20px]">person_check</span>Recipient &amp; Group</span>
                  <span className="text-xs text-primary font-bold">{outgoing.length} payable balances</span>
                </div>
                {recipient ? (
                  <div className="bg-surface-container p-4 rounded-2xl flex items-center justify-between gap-3 flex-wrap">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="relative w-14 h-14 rounded-2xl shrink-0 shadow-sm flex items-center justify-center font-label-caps text-base font-bold">
                        <span className={`w-14 h-14 rounded-2xl flex items-center justify-center ${PALETTES[recipient.name.length % PALETTES.length]}`}>{getBalanceInitials(recipient.name)}</span>
                        <span className="absolute -bottom-1 -right-1 w-5 h-5 bg-primary-container rounded-full flex items-center justify-center ring-2 ring-surface-container"><span className="material-symbols-outlined text-on-primary-container text-[12px]">check</span></span>
                      </div>
                      <div className="flex flex-col min-w-0">
                        <div className="flex items-center gap-2 flex-wrap"><span className="font-title-md text-[15px] text-on-surface font-bold">{recipient.name}</span><span className="px-2 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-caps text-[10px] font-bold">{recipient.groupName}</span></div>
                        <span className="text-xs text-on-surface-variant break-words">Selected from the group's simplified settlement plan</span>
                      </div>
                    </div>
                    <div className="text-right shrink-0"><span className="font-label-caps text-[10px] text-tertiary uppercase font-bold tracking-wider block">Outstanding</span><span className="text-base font-extrabold font-mono text-tertiary">−{formatBalanceMoney(recipient.amount, recipient.currency)}</span></div>
                  </div>
                ) : (
                  <div className="bg-surface-container p-6 rounded-2xl text-sm text-on-surface-variant text-center">{isLoading ? "Loading payable balances…" : "You have no outgoing balances to settle."}</div>
                )}
                <div className="flex flex-wrap items-center gap-2 pb-1">
                  <span className="font-label-caps text-[10px] text-on-surface-variant uppercase shrink-0 px-1 py-1.5 leading-none">Other Unsettled:</span>
                  {outgoing.filter((item) => item.id !== recipient?.id).map((item) => (
                    <button key={item.id} type="button" onClick={() => chooseRecipient(item.id)} className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface-container-low hover:bg-surface-container transition-all shrink-0 leading-none">
                      <span className={`w-6 h-6 rounded-full flex items-center justify-center font-label-caps text-[10px] font-bold shrink-0 ${PALETTES[item.name.length % PALETTES.length]}`}>{getBalanceInitials(item.name)}</span>
                      <span className="text-xs font-semibold text-on-surface">{item.name}</span>
                      <span className="font-label-caps text-[10px] text-tertiary font-bold">−{formatBalanceMoney(item.amount, item.currency)}</span>
                    </button>
                  ))}
                  {outgoing.length === 0 && <span className="px-3 py-1.5 rounded-full bg-surface-container-low text-xs text-on-surface-variant leading-none whitespace-nowrap">No other balances</span>}
                </div>
              </div>

              <div className="bg-surface-container-lowest rounded-3xl p-5 border border-surface-container shadow-sm flex flex-col gap-4">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="font-title-md text-[15px] text-on-surface font-semibold flex items-center gap-2"><span className="material-symbols-outlined text-primary text-[20px]">monetization_on</span>Settlement Amount</span>
                  <span className="font-label-caps text-[10px] bg-surface-container text-on-surface-variant px-2.5 py-1 rounded-full uppercase tracking-wider">{currencyBadge}</span>
                </div>
                <div className="bg-surface-container-low rounded-2xl p-6 flex flex-col items-center justify-center text-center">
                  <div className="flex items-baseline justify-center gap-2">
                    <span className="text-xs text-primary font-extrabold select-none">{fallbackCurrency}</span>
                    <input className="w-40 sm:w-56 bg-transparent text-center text-[32px] font-extrabold font-mono text-on-surface focus:outline-none tracking-tight" inputMode="decimal" type="number" min="0" max={recipient ? recipient.amount / 100 : undefined} step="0.01" value={amount} disabled={!recipient || isSaving} onChange={(event) => setAmount(event.target.value)} />
                  </div>
                  <div className="flex items-center gap-1.5 mt-2"><span className="w-2 h-2 rounded-full bg-primary-container shrink-0" /><span className="text-xs text-on-surface-variant">{recipient ? `Records up to the open balance in ${recipient.groupName}.` : "Select an outgoing balance to continue."}</span></div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {presets.map((preset) => <button key={preset.label} type="button" onClick={() => choosePreset(preset.value)} disabled={!recipient || isSaving} className={`p-2.5 rounded-xl text-center flex flex-col items-center gap-0.5 transition-all active:scale-95 disabled:opacity-50 ${preset.active ? "bg-primary text-on-primary font-bold shadow-sm" : "bg-surface-container hover:bg-surface-container-high text-on-surface"}`}><span className={`text-xs ${preset.active ? "text-on-primary" : "text-on-surface-variant"}`}>{preset.label}</span><span className="text-xs font-extrabold font-mono">{formatBalanceMoney(preset.value, fallbackCurrency)}</span></button>)}
                </div>

                <div className="flex flex-col gap-2 pt-1">
                  <span className="font-label-caps text-[10px] text-on-surface-variant uppercase tracking-wider">Selected Group Balance</span>
                  {recipient ? (
                    <div className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-surface-container-low">
                      <span className="flex flex-col min-w-0"><span className="text-[15px] font-bold text-on-surface break-words">{recipient.groupName}</span><span className="text-xs text-on-surface-variant">Current plan amount owed to {recipient.name}</span></span>
                      <span className="text-right shrink-0"><span className="text-sm font-extrabold font-mono block text-tertiary">{formatBalanceMoney(recipient.amount, recipient.currency)}</span><span className="font-label-caps text-[10px] uppercase text-on-surface-variant">Open</span></span>
                    </div>
                  ) : <p className="p-3 text-xs text-on-surface-variant bg-surface-container-low rounded-2xl">No group balance selected.</p>}
                  {selectedGroupRecords.slice(0, 3).map((record) => (
                    <div key={record._id} className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-surface-container-low/70">
                      <span className="text-xs text-on-surface-variant">{record.status} · {record.createdAt ? new Date(record.createdAt).toLocaleDateString() : "date unavailable"}</span>
                      <span className="text-xs font-mono text-on-surface">{formatBalanceMoney(record.amount, record.currency || recipient.currency)}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-surface-container-lowest rounded-3xl p-5 border border-surface-container shadow-sm flex flex-col gap-4">
                <div className="flex items-center justify-between gap-2 flex-wrap"><span className="font-title-md text-[15px] text-on-surface font-semibold flex items-center gap-2"><span className="material-symbols-outlined text-primary text-[20px]">account_balance_wallet</span>Payment Tracking</span><span className="text-xs text-primary font-bold flex items-center gap-1"><span className="material-symbols-outlined text-[16px]">{trackMode === "record" ? "edit_note" : "account_balance"}</span>{trackLabel}</span></div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <label className={`relative flex flex-col justify-between gap-3 p-4 rounded-2xl cursor-pointer transition-all ${trackMode === "record" ? "bg-surface-container ring-1 ring-primary/30 shadow-sm" : "bg-surface-container-lowest border border-surface-container hover:bg-surface-container"}`}>
                    <div className="flex items-start justify-between gap-2"><div className="flex items-center gap-2.5 min-w-0"><div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 bg-primary-fixed text-on-primary-fixed"><span className="material-symbols-outlined text-[20px]">receipt_long</span></div><div className="min-w-0"><span className="font-title-md text-[15px] font-bold text-on-surface block">Record as paid</span><span className="font-label-caps text-[10px] uppercase font-bold tracking-wider block text-primary">No payment provider</span></div></div><input type="radio" name="payment_rail" checked={trackMode === "record"} onChange={() => setTrackMode("record")} className="w-4 h-4 accent-primary shrink-0" /></div>
                    <p className="text-xs text-on-surface-variant">Use only after you have completed the transfer outside Tabsy. This action records the settlement; it does not send money.</p>
                  </label>
                  <label className={`relative flex flex-col justify-between gap-3 p-4 rounded-2xl cursor-pointer transition-all ${trackMode === "external" ? "bg-surface-container ring-1 ring-secondary/40 shadow-sm" : "bg-surface-container-lowest border border-surface-container hover:bg-surface-container"}`}>
                    <div className="flex items-start justify-between gap-2"><div className="flex items-center gap-2.5 min-w-0"><div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 bg-secondary-fixed text-on-secondary-fixed"><span className="material-symbols-outlined text-[20px]">account_balance</span></div><div className="min-w-0"><span className="font-title-md text-[15px] font-bold text-on-surface block">External transfer</span><span className="font-label-caps text-[10px] uppercase font-bold tracking-wider block text-on-surface-variant">Handled by you</span></div></div><input type="radio" name="payment_rail" checked={trackMode === "external"} onChange={() => setTrackMode("external")} className="w-4 h-4 accent-primary shrink-0" /></div>
                    <p className="text-xs text-on-surface-variant">Choose any method outside the app, then return here to record it.</p>
                  </label>
                </div>
                {trackMode === "external" && (
                  <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-surface-container">
                    <span className="font-label-caps text-[10px] text-on-surface-variant uppercase w-full sm:w-auto sm:mr-1">Transfer method:</span>
                    {TRACK_METHODS.map((m) => (
                      <button key={m.id} type="button" onClick={() => setExtMethod(m.id)} className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 ${extMethod === m.id ? "bg-secondary text-white shadow-sm" : "bg-surface-container hover:bg-surface-container-high text-on-surface"}`}>
                        <span className="material-symbols-outlined text-[15px]">{m.icon}</span>
                        {m.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="bg-surface-container-lowest rounded-3xl p-5 border border-surface-container shadow-sm flex flex-col gap-2">
                <span className="font-title-md text-[15px] text-on-surface font-semibold flex items-center gap-2"><span className="material-symbols-outlined text-primary text-[20px]">sticky_note_2</span>Note / Ledger Memo</span>
                <div className="relative flex items-center gap-2 bg-surface-container-low px-4 py-2.5 rounded-xl">
                  <input className="w-full bg-transparent text-sm text-on-surface focus:outline-none" type="text" maxLength={500} value={memo} onChange={(event) => setMemo(event.target.value)} placeholder="Add a note about the payment…" />
                  <button type="button" onClick={() => setEmojiOpen((value) => !value)} className={`transition-colors p-1 rounded-lg ${emojiOpen ? "text-primary bg-surface-container" : "text-on-surface-variant hover:text-on-surface"}`} title="Add emoji" aria-label="Add emoji"><span className="material-symbols-outlined text-[20px]">mood</span></button>
                  {emojiOpen && <><div className="fixed inset-0 z-20" onClick={() => setEmojiOpen(false)} /><div className="absolute right-0 top-full mt-2 z-30 w-[17.5rem] bg-surface-container-lowest border border-surface-container rounded-2xl shadow-lg p-2"><div className="flex items-center justify-between px-1 pb-1.5"><span className="font-label-caps text-[10px] uppercase tracking-wider text-on-surface-variant font-bold">Quick Emoji</span><button type="button" onClick={() => setEmojiOpen(false)} className="text-on-surface-variant hover:text-on-surface" aria-label="Close emoji picker"><span className="material-symbols-outlined text-[16px]">close</span></button></div><div className="grid grid-cols-8 gap-0.5">{EMOJIS.map((emoji) => <button key={emoji} type="button" onClick={() => setMemo((current) => current ? `${current} ${emoji}` : emoji)} className="w-8 h-8 rounded-lg hover:bg-surface-container flex items-center justify-center text-base transition-colors">{emoji}</button>)}</div></div></>}
                </div>
                <div className="flex flex-wrap items-center gap-2 pt-1"><span className="font-label-caps text-[10px] text-on-surface-variant uppercase w-full sm:w-auto sm:mr-1">Note Presets:</span>{REACTIONS.map((reaction) => <button key={reaction} type="button" onClick={() => setMemo(reaction)} className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${memo === reaction ? "bg-primary-fixed text-on-primary-fixed" : "bg-surface-container hover:bg-surface-container-high text-on-surface"}`}>{reaction}</button>)}</div>
              </div>

              <div className="flex flex-col gap-2 pt-1">
                <button type="button" onClick={recordPayment} disabled={!recipient || isSaving || isLoading} className="w-full py-4 px-6 rounded-2xl bg-primary hover:bg-on-primary-container disabled:opacity-50 text-on-primary text-lg font-extrabold shadow-lg transition-all active:scale-[0.99] flex items-center justify-center gap-3">
                  <span className="material-symbols-outlined text-[24px]">receipt_long</span>
                  <span className="break-words">{isSaving ? "Recording…" : `Record ${formatBalanceMoney(amountMinor, recipient?.currency || "INR")} as Paid`}</span>
                </button>
                <div className="flex items-center justify-center gap-2 text-center text-on-surface-variant py-1 flex-wrap"><span className="material-symbols-outlined text-primary text-[16px]">info</span><span className="text-xs">No bank, UPI, or wallet transfer is initiated by this action.</span></div>
              </div>
            </section>

            <aside className="lg:col-span-5 min-w-0 flex flex-col gap-4">
              <div className="bg-surface-container-lowest rounded-3xl p-5 border border-surface-container shadow-sm flex flex-col gap-4">
                <div className="flex items-center justify-between gap-2 flex-wrap"><span className="font-title-md text-[15px] text-on-surface font-bold flex items-center gap-2"><span className="material-symbols-outlined text-primary text-[20px]">balance</span>Ledger Preview</span><span className="font-label-caps text-[10px] bg-primary-fixed text-on-primary-fixed px-2.5 py-1 rounded-full font-bold shrink-0">Calculated from selection</span></div>
                <div className="grid grid-cols-2 gap-3 bg-surface-container-low p-3.5 rounded-2xl">
                  <div className="flex flex-col p-2.5 rounded-xl bg-surface-container-lowest min-w-0"><span className="font-label-caps text-[10px] text-on-surface-variant uppercase font-semibold">Prior Balance</span><span className="text-base font-extrabold font-mono text-tertiary mt-1 break-words">{recipient ? `−${formatBalanceMoney(recipient.amount, recipient.currency)}` : formatBalanceMoney(0, fallbackCurrency)}</span><span className="text-xs text-on-surface-variant mt-0.5">{recipient ? "Open amount" : "No balance selected yet"}</span></div>
                  <div className="flex flex-col p-2.5 rounded-xl bg-primary-fixed/40 min-w-0"><span className="font-label-caps text-[10px] text-on-primary-fixed-variant uppercase font-semibold">After this record</span><span className="text-base font-extrabold font-mono text-primary mt-1 break-words">{recipient ? formatBalanceMoney(remainingBalance, recipient.currency) : formatBalanceMoney(0, fallbackCurrency)}</span><span className="text-xs text-on-primary-fixed font-medium mt-0.5">{recipient ? "Estimated remaining" : "Updates when a balance is selected"}</span></div>
                </div>
                <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-surface-container"><div className="flex items-center gap-2.5 min-w-0"><div className="w-8 h-8 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center shrink-0"><span className="material-symbols-outlined text-[18px]">receipt_long</span></div><div className="min-w-0"><span className="text-sm font-bold text-on-surface block">Settlement history</span><span className="text-xs text-on-surface-variant block">{paidSettlements.length} paid records in your groups</span></div></div><Link to="/settlement-history" className="text-sm font-bold text-primary shrink-0">View</Link></div>
                <div className="flex flex-col gap-1.5 pt-1"><div className="flex items-center justify-between gap-2 font-label-caps text-[10px] uppercase text-on-surface-variant"><span className="break-words">Recorded status</span><span className="text-primary font-bold shrink-0">{recipient ? "Ready to record" : "No balance selected"}</span></div><div className="w-full h-10 rounded-lg bg-surface-container-low flex items-center px-3"><span className="text-xs text-on-surface-variant">{recipient ? `${recipient.groupName} · ${recipient.currency}` : "Choose an outgoing group balance to preview."}</span></div></div>
              </div>

              <div className="bg-surface-container-lowest rounded-3xl p-5 border border-dashed border-outline-variant shadow-sm flex flex-col gap-4 relative overflow-hidden">
                <span className="absolute -left-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-[#FAF8F5]" />
                <span className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-[#FAF8F5]" />
                <div className="flex items-center justify-between gap-2 flex-wrap"><div className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full bg-primary-container" /><span className="font-title-md text-[15px] font-bold text-on-surface">Settlement Record Preview</span></div><span className="font-mono text-xs text-on-surface-variant shrink-0">{recipient ? recipient.groupName : "No selection"}</span></div>
                <div className="flex flex-col gap-2.5 py-2">
                  <PreviewRow label="Payer" value={user?.name || "You"} />
                  <PreviewRow label="Recipient" value={recipient?.name || "Not selected"} />
                  <PreviewRow label="Group" value={recipient?.groupName || "Not selected"} />
                  <PreviewRow label="Amount" value={formatBalanceMoney(amountMinor, fallbackCurrency)} />
                  <PreviewRow label="Record type" value={trackMode === "record" ? "Manual · already paid outside Tabsy" : `${trackMethodMeta(extMethod).label} · external transfer`} />
                  <PreviewRow label="Prepared at" value={new Date().toLocaleString()} />
                </div>
                <div className="pt-3 flex flex-col items-center gap-2 bg-surface-container-low p-4 rounded-2xl text-center">
                  <span className="material-symbols-outlined text-primary text-3xl">receipt_long</span>
                  <span className="font-mono text-[10px] tracking-wide text-on-surface-variant break-words">No payment token or external transaction ID is generated.</span>
                </div>
              </div>

              <div className="bg-surface-container rounded-3xl p-4 shadow-sm flex items-start gap-3">
                <span className="material-symbols-outlined text-primary text-[24px] shrink-0 mt-0.5">info</span>
                <div className="flex flex-col gap-0.5 min-w-0"><span className="font-title-md text-[15px] font-bold text-on-surface break-words">Manual Settlement Tracking</span><p className="text-xs text-on-surface-variant leading-relaxed break-words">Only record a payment after it has actually been made. Tabsy updates the group's ledger and balance; it does not connect to banks, UPI, wallets, or payment networks.</p></div>
              </div>
            </aside>
          </div>
        </div>
      </main>
      {toast && <div className="fixed bottom-6 right-6 z-50 max-w-[calc(100vw-3rem)] flex items-center gap-2 bg-inverse-surface text-inverse-on-surface px-4 py-2.5 rounded-full shadow-2xl"><span className="material-symbols-outlined text-[18px] text-primary-fixed shrink-0">check_circle</span><span className="text-xs font-semibold break-words">{toast}</span></div>}
    </AppLayout>
  );
}

function PreviewRow({ label, value }) {
  return <div className="flex justify-between items-center gap-2 text-xs"><span className="text-on-surface-variant">{label}:</span><span className="font-semibold text-on-surface text-right break-words">{value}</span></div>;
}
