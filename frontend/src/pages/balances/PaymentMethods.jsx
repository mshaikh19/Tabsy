import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import AppLayout from "../../components/layout/AppLayout";
import Breadcrumbs from "../../components/layout/Breadcrumbs";
import { BALANCES_TABS } from "../../constants/balancesNav";
import { useAuth } from "../../context/AuthContext";
import { paymentMethodService } from "../../services";
import { loadBalanceSnapshot } from "./balanceData";
import { biometricAvailable, enrollBiometric, setBiometricEnabled } from "../../utils/biometric";

const RUPEE = "₹";
const inr = (n) => RUPEE + Number(n || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const inr0 = (n) => RUPEE + Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 });

const FILTERS = [
  { id: "all", label: "All Methods" },
  { id: "instant", label: "Instant" },
  { id: "bank", label: "Bank" },
  { id: "backup", label: "Backup Cards" },
];

const BASE_RULES = [
  { icon: "apartment", title: "Rent & Roommates", meta: "Always send to your bank account", tag: "ALWAYS" },
  { icon: "local_cafe", title: `Food & Coffee under ${inr0(2490)}`, meta: "Keep small amounts in UPI to pay instantly", tag: "INSTANT" },
];

const LINK_OPTIONS = [
  { icon: "account_balance", title: "Bank Account", meta: "Connect HDFC, ICICI, SBI & 10,000+ banks" },
  { icon: "contactless", title: "UPI / GPay", meta: "Fast 1-tap payments" },
  { icon: "credit_card", title: "Debit or Credit Card", meta: "Visa, Mastercard, Amex with 3D Secure" },
];

const TYPE_META = {
  upi: { icon: "contactless", cls: "bg-surface-container-low text-on-surface" },
  bank: { icon: "account_balance", cls: "bg-secondary-fixed text-on-secondary-fixed" },
  card: { icon: "credit_card", cls: "bg-tertiary-fixed text-on-tertiary-fixed" },
  wallet: { icon: "qr_code_2", cls: "bg-surface-container-high text-secondary" },
};

function initialsOf(name = "") {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0] || "")
      .join("")
      .toUpperCase() || "?"
  );
}

function Toggle({ on, onChange, label }) {
  return (
    <label className="relative inline-flex items-center cursor-pointer shrink-0">
      <input
        type="checkbox"
        checked={on}
        onChange={(e) => onChange(e.target.checked)}
        className="sr-only peer"
        aria-label={label}
      />
      <span className="w-11 h-6 bg-outline-variant rounded-full peer peer-checked:bg-primary-container relative after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-5" />
    </label>
  );
}

function RailCard({ children }) {
  return (
    <div className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm hover:shadow-md transition-all">
      {children}
    </div>
  );
}

function RailHeader({ icon, iconCls, title, badge, badgeCls, subtitle }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3">
      <div className="flex items-center gap-3 min-w-0">
        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${iconCls}`}>
          <span className="material-symbols-outlined text-[26px]">{icon}</span>
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-base font-bold text-on-surface break-words">{title}</h3>
            {badge && (
              <span className={`font-label-caps text-[11px] px-2 py-0.5 rounded-full font-bold ${badgeCls}`}>{badge}</span>
            )}
          </div>
          <div className="text-xs text-on-surface-variant mt-0.5 break-words">{subtitle}</div>
        </div>
      </div>
    </div>
  );
}

export default function PaymentMethods() {
  const { user } = useAuth();
  const userId = String(user?._id || user?.id || "");

  const [filter, setFilter] = useState("all");
  const [autoSettle, setAutoSettle] = useState(true);
  const [threshold, setThreshold] = useState(4150);
  const [biometric, setBiometric] = useState(() => localStorage.getItem("tabsy_biometric_enabled") === "true");
  const [privacy, setPrivacy] = useState(true);
  const [deepLink, setDeepLink] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [visaDefault, setVisaDefault] = useState(false);
  const [extraRule, setExtraRule] = useState(false);
  const [linkOpen, setLinkOpen] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);

  const [methods, setMethods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pendingCount, setPendingCount] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;
    if (!userId) {
      setLoading(false);
      return undefined;
    }
    paymentMethodService
      .list()
      .then((list) => {
        if (mounted) setMethods(list || []);
      })
      .catch(() => {
        if (mounted) setMethods([]);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    loadBalanceSnapshot()
      .then((snapshot) => {
        if (!mounted) return;
        const getId = (v) => String(typeof v === "object" ? v?._id || v?.id || "" : v || "");
        let open = 0;
        snapshot.settlements.forEach((entry) => {
          (entry.records || []).forEach((record) => {
            if (record.status === "paid") return;
            const fromId = getId(record.fromUser);
            const toId = getId(record.toUser);
            if (fromId === userId || toId === userId) open += 1;
          });
        });
        setPendingCount(open);
      })
      .catch(() => {});

    return () => {
      mounted = false;
    };
  }, [userId]);

  const rails = useMemo(() => {
    const byType = (type) => methods.find((m) => m.type === type);
    const upi = byType("upi");
    const bank = byType("bank");
    const card = byType("card");
    const wallet = byType("wallet");
    const defaultMethod = methods.find((m) => m.isDefault) || upi || methods[0];
    const counts = {
      all: methods.length,
      instant: methods.filter((m) => m.type === "upi" || m.type === "wallet").length,
      bank: methods.filter((m) => m.type === "bank").length,
      backup: methods.filter((m) => m.type === "card").length,
    };
    return { upi, bank, card, wallet, defaultMethod, counts };
  }, [methods]);

  const rules = extraRule
    ? [...BASE_RULES, { icon: "flight", title: "Travel & Trips", meta: "Send to your bank account", tag: "SMART" }]
    : BASE_RULES;

  const KPIS = [
    {
      label: "Default Sending",
      title: rails.defaultMethod ? rails.defaultMethod.label : "No default set",
      icon: rails.defaultMethod ? TYPE_META[rails.defaultMethod.type].icon : "contactless",
      iconCls: "bg-surface-container-low text-on-surface",
      chip: "Instant • 0% Fee",
      value: inr(0),
      chipCls: "bg-primary-fixed text-on-primary-fixed",
      valueCls: "text-primary",
    },
    {
      label: "Default Receiving",
      title: rails.bank ? rails.bank.label : "No bank linked",
      icon: "account_balance",
      iconCls: "bg-secondary-fixed text-on-secondary-fixed",
      note: rails.bank ? rails.bank.detail || "Bank account linked" : "Link a bank to receive money",
      noteIcon: "sync_saved_locally",
    },
    {
      label: "Linked Methods",
      title: `${rails.counts.all} Account${rails.counts.all === 1 ? "" : "s"}`,
      icon: "hub",
      iconCls: "bg-surface-container-high text-primary",
      avatars: methods.slice(0, 4).map((m) => ({
        label: initialsOf(m.label),
        name: m.label,
        cls: TYPE_META[m.type].cls,
      })),
      note: rails.counts.all ? "All synced healthy" : "No methods linked yet",
    },
    {
      label: "Security",
      title: "Bank-Grade AES",
      icon: "lock",
      dark: true,
      note: "AES-256 Tokenized",
      badge: "DICGC ₹5 L",
    },
  ];

  function refreshBalance() {
    if (refreshing) return;
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 800);
  }

  function makeVisaDefault() {
    setVisaDefault(true);
    setTimeout(() => setVisaDefault(false), 2400);
  }

  async function toggleBiometric(next) {
    if (!next) {
      setBiometric(false);
      setBiometricEnabled(false);
      return;
    }
    if (!(await biometricAvailable())) {
      setBiometric(false);
      setError("Biometric isn't available on this device. A device PIN or password will be used instead.");
      return;
    }
    try {
      await enrollBiometric(user);
      setBiometric(true);
      setError("");
    } catch {
      setBiometric(false);
      setError("Could not set up biometric. Please try again.");
    }
  }

  return (
    <AppLayout>
      <main className="w-full min-h-screen overflow-x-clip">
        <div className="max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Breadcrumbs
            items={[
              { label: "Balances", to: "/balances", icon: "account_balance_wallet" },
              { label: "Payment Methods" },
            ]}
            status={{ label: "Vault Encryption Active", note: "AES-256 tokenized rails" }}
          />

          {/* Page header card */}
          <div className="relative overflow-hidden rounded-2xl bg-surface-container-lowest shadow-sm shadow-zinc-900/5 border border-outline-variant/60 w-full px-4 py-3.5 sm:px-5 mb-5">
            <div className="relative z-10 flex flex-col gap-1.5 min-w-0">
              <div className="flex items-center flex-wrap gap-1.5">
                <span className="px-2 py-0.5 rounded-full bg-primary-fixed/40 text-on-primary-fixed-variant font-label-caps text-label-caps uppercase flex items-center gap-1">
                  <span className="material-symbols-outlined text-[13px]">credit_card</span>
                  Payment Methods
                </span>
                <span className="px-2 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-caps text-label-caps font-bold uppercase">{rails.counts.all} Active</span>
                <span className="px-2 py-0.5 rounded-full bg-surface-container text-on-surface font-label-caps text-label-caps font-semibold flex items-center gap-1">
                  <span className="material-symbols-outlined text-[13px]">verified_user</span>
                  256-bit encrypted
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-on-surface tracking-tight leading-none">Payment Methods &amp; Auto-Settle</h1>
              <p className="font-body-sm text-body-sm text-on-surface-variant max-w-2xl leading-snug">
                Manage how Tabsy sends and receives money, and the rules that settle small tabs automatically.
              </p>
            </div>

            {/* Sub-nav row (inside card) */}
            <div className="relative z-10 mt-3 pt-3 border-t border-surface-container flex items-center gap-1.5 overflow-x-auto">
              {BALANCES_TABS.map((t) => {
                const active = t.id === "methods";
                const cls = `px-3.5 py-2 rounded-xl font-title-md text-xs flex items-center gap-1.5 whitespace-nowrap transition-all ${
                  active ? "bg-matcha-100 text-matcha-800 font-bold shadow-sm" : "text-on-surface-variant hover:bg-surface-container font-semibold"
                }`;
                const badgeValue = t.id === "pending" ? pendingCount : t.badge;
                const inner = (
                  <>
                    <span className="material-symbols-outlined text-base" style={active ? { fontVariationSettings: "'FILL' 1" } : undefined}>{t.icon}</span>
                    <span>{t.label}</span>
                    {badgeValue ? <span className="bg-peach-100 text-tertiary text-[10px] font-bold px-1.5 py-0.5 rounded-full">{badgeValue}</span> : null}
                  </>
                );
                return t.to ? (
                  <Link key={t.id} to={t.to} className={cls}>{inner}</Link>
                ) : (
                  <span key={t.id} className={cls}>{inner}</span>
                );
              })}
            </div>
          </div>

          {/* KPI strip */}
          {error && (
            <div role="alert" className="mb-4 rounded-2xl border border-red-200 bg-red-50 text-red-700 text-sm px-4 py-3">
              {error}
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mb-4">
            {KPIS.map((k) => (
              <div
                key={k.label}
                className={`rounded-2xl p-4 shadow-sm relative overflow-hidden flex flex-col justify-between ${
                  k.dark ? "bg-primary text-on-primary" : "bg-surface-container-lowest border border-surface-container"
                }`}
              >
                <div className="flex items-start justify-between gap-2 relative z-10">
                  <div className="flex flex-col min-w-0">
                    <span className={`font-label-caps text-[11px] uppercase tracking-wider ${k.dark ? "text-primary-fixed" : "text-on-surface-variant"}`}>{k.label}</span>
                    <span className={`text-base font-bold mt-1 break-words ${k.dark ? "text-on-primary" : "text-on-surface"}`}>{k.title}</span>
                  </div>
                  <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${k.dark ? "bg-on-primary/10 text-on-primary" : k.iconCls}`}>
                    <span className="material-symbols-outlined text-[22px]">{k.icon}</span>
                  </div>
                </div>

                <div className="mt-3 relative z-10 flex flex-col gap-1.5">
                  {k.chip && (
                    <div className="flex items-center justify-between gap-2">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-label-caps text-[11px] font-bold ${k.chipCls}`}>
                        <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                        {k.chip}
                      </span>
                      <span className={`text-base font-bold font-mono ${k.valueCls}`}>{k.value}</span>
                    </div>
                  )}
                  {k.note && !k.dark && (
                    <div className="flex flex-col gap-1.5 text-xs">
                      {k.noteIcon && (
                        <div className="flex items-center gap-1.5 text-on-surface-variant">
                          <span className="material-symbols-outlined text-primary text-[16px] shrink-0">{k.noteIcon}</span>
                          <span className="truncate">{k.note}</span>
                        </div>
                      )}
                      {k.avatars && (
                        <>
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center">
                              {k.avatars.map((a, i) => (
                                <span
                                  key={a.label}
                                  title={a.name}
                                  className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold font-label-caps ring-2 ring-white ${a.cls} ${i > 0 ? "-ml-2" : ""}`}
                                >
                                  {a.label}
                                </span>
                              ))}
                              {k.avatars.length === 0 && (
                                <span className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold font-label-caps ring-2 ring-white bg-surface-container text-on-surface-variant">0</span>
                              )}
                            </div>
                            <span className="font-label-caps text-[11px] font-bold text-on-surface-variant shrink-0">{rails.counts.all} / {rails.counts.all}</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-on-surface-variant">
                            <span className="w-1.5 h-1.5 rounded-full bg-matcha-600 shrink-0" />
                            <span className="truncate">{k.note}</span>
                          </div>
                        </>
                      )}
                    </div>
                  )}
                  {k.dark && (
                    <div className="flex items-center justify-between gap-2 text-primary-fixed text-xs">
                      <span className="flex items-center gap-1">
                        <span className="material-symbols-outlined text-[16px]">verified_user</span>
                        <span>{k.note}</span>
                      </span>
                      <span className="font-label-caps text-[10px] bg-on-primary/20 text-on-primary px-1.5 py-0.5 rounded">{k.badge}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            {/* LEFT RAIL — connected rails */}
            <div className="lg:col-span-7 min-w-0 flex flex-col gap-3.5">
              <div className="flex items-center justify-between gap-2 px-1 flex-wrap">
                <div className="min-w-0">
                  <h2 className="text-base font-bold text-on-surface">Connected Payment Methods</h2>
                  <p className="text-xs text-on-surface-variant">Manage your sending accounts, receiving bank, and backup cards.</p>
                </div>
                <span className="px-2.5 py-1 bg-surface-container rounded-full font-label-caps text-[11px] text-on-surface-variant font-bold shrink-0">{rails.counts.all} ACTIVE</span>
              </div>

              {/* Filter pills */}
              <div className="flex items-center gap-2 overflow-x-auto py-1">
                {FILTERS.map((f) => {
                  const active = filter === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setFilter(f.id)}
                      className={`px-3 py-1.5 rounded-full text-xs whitespace-nowrap transition-all ${
                        active ? "bg-primary text-on-primary font-bold shadow-sm" : "bg-surface-container-low text-on-surface-variant hover:bg-surface-container font-medium"
                      }`}
                    >
                      {f.label} ({rails.counts[f.id]})
                    </button>
                  );
                })}
              </div>

              {loading ? (
                <p className="text-sm text-on-surface-variant px-1 py-2">Loading your payment methods...</p>
              ) : (
                <>
                  {/* Default UPI rail */}
                  {rails.upi && filter !== "bank" && filter !== "backup" && (
                    <RailCard>
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2">
                        <div className="min-w-0 flex-1">
                          <RailHeader
                            icon="payments"
                            iconCls="bg-surface text-on-surface"
                            title={rails.upi ? rails.upi.label : "UPI / GPay"}
                            badge="DEFAULT 1-TAP"
                            badgeCls="bg-primary text-on-primary"
                            subtitle={rails.upi ? rails.upi.detail || "Fast splits via your UPI balance" : "Link a UPI account to send money"}
                          />
                        </div>
                        <div className="text-left sm:text-right shrink-0">
                          <div className="text-xl font-extrabold text-primary font-mono leading-tight">{inr(0)}</div>
                          <div className="font-label-caps text-[11px] text-on-surface-variant">AVAILABLE BALANCE</div>
                        </div>
                      </div>
                      <div className="bg-surface-container-low/60 rounded-xl p-2.5 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-on-primary-container">
                            <span className="material-symbols-outlined text-primary text-[16px]">check_circle</span>
                            Instant 0% Fee
                          </span>
                          <span className="w-1 h-1 rounded-full bg-outline-variant" />
                          <span className="text-xs text-on-surface-variant">Settles in &lt;1.2 seconds</span>
                        </div>
                        <div className="flex items-center gap-1 ml-auto">
                          <button
                            type="button"
                            onClick={refreshBalance}
                            className="px-2.5 py-1.5 rounded-lg bg-surface-container hover:bg-surface-container-high text-xs text-on-surface font-semibold transition-colors flex items-center gap-1"
                          >
                            <span className={`material-symbols-outlined text-[16px] ${refreshing ? "animate-spin" : ""}`}>refresh</span>
                            <span>Refresh</span>
                          </button>
                          <button type="button" className="p-1.5 rounded-lg hover:bg-surface-container text-on-surface-variant transition-colors" title="Settings">
                            <span className="material-symbols-outlined text-[18px]">more_vert</span>
                          </button>
                        </div>
                      </div>
                    </RailCard>
                  )}

                  {/* Bank rail */}
                  {rails.bank && filter !== "instant" && filter !== "backup" && (
                    <RailCard>
                      <RailHeader
                        icon="account_balance"
                        iconCls="bg-secondary-fixed text-on-secondary-fixed"
                        title={rails.bank ? rails.bank.label : "Bank Account"}
                        badge="PRIMARY RECEIVING"
                        badgeCls="bg-secondary text-on-secondary"
                        subtitle={rails.bank ? rails.bank.detail || "Linked bank account" : "Link a bank account to receive money"}
                      />
                      <div className="flex items-center gap-2 flex-wrap pb-3">
                        <span className="inline-flex items-center gap-1 bg-surface-container-high px-2.5 py-1 rounded-full font-label-caps text-[11px] text-primary font-bold">
                          <span className="material-symbols-outlined text-[16px]">verified</span> Verified
                        </span>
                        <span className="inline-flex items-center gap-1 bg-surface-container px-2.5 py-1 rounded-full font-label-caps text-[11px] text-on-surface-variant font-bold">
                          <span className="material-symbols-outlined text-[16px]">account_balance</span> Account linked
                        </span>
                      </div>
                      <div className="bg-surface-container-low rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="material-symbols-outlined text-secondary text-[18px]">home</span>
                          <span className="text-xs text-on-surface font-medium break-words">Used for: Rent &amp; group outings above {inr0(8300)}</span>
                        </div>
                        <button type="button" className="text-xs text-primary font-bold hover:underline shrink-0">Change</button>
                      </div>
                    </RailCard>
                  )}

                  {/* P2P deep-link rail */}
                  {rails.wallet && filter !== "bank" && filter !== "backup" && (
                    <RailCard>
                      <div className="flex items-start justify-between gap-3">
                        <RailHeader
                          icon="qr_code_2"
                          iconCls="bg-surface-container-high text-secondary"
                          title={rails.wallet ? rails.wallet.label : "Peer Sync"}
                          badge="LINKED"
                          badgeCls="bg-surface-container text-on-surface-variant"
                          subtitle={rails.wallet ? rails.wallet.detail || user?.handle || user?.email || "" : "Link a wallet for peer requests"}
                        />
                        <button
                          type="button"
                          onClick={() => setQrOpen(true)}
                          className="px-3 py-1.5 rounded-xl bg-surface-container-low hover:bg-surface-container text-xs text-on-surface font-semibold flex items-center gap-1 transition-colors shrink-0"
                        >
                          <span className="material-symbols-outlined text-[16px]">qr_code</span>
                          <span>QR Code</span>
                        </button>
                      </div>
                      <div className="mt-3 pt-3 flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-2 min-w-0">
                          <Toggle on={deepLink} onChange={setDeepLink} label="Allow payments from non-Tabsy friends" />
                          <span className="material-symbols-outlined text-primary-container text-[18px]">bolt</span>
                          <span className="text-xs text-on-surface-variant break-words">Allow payments from non-Tabsy friends</span>
                        </div>
                        <button type="button" className="text-xs text-on-surface-variant hover:text-error transition-colors shrink-0">Unlink</button>
                      </div>
                    </RailCard>
                  )}

                  {/* Backup card rail */}
                  {rails.card && filter !== "instant" && filter !== "bank" && (
                    <RailCard>
                      <RailHeader
                        icon="credit_card"
                        iconCls="bg-tertiary-fixed text-on-tertiary-fixed"
                        title={rails.card ? rails.card.label : "Backup Card"}
                        badge="BACKUP"
                        badgeCls="bg-surface-container text-on-surface-variant"
                        subtitle={rails.card ? rails.card.detail || "Verified card" : "Link a card for when UPI is low"}
                      />
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="text-xs text-on-surface-variant">Use this card when your UPI balance is low.</span>
                        <button
                          type="button"
                          onClick={makeVisaDefault}
                          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                            visaDefault ? "bg-primary-fixed text-on-primary-fixed" : "bg-surface-container hover:bg-surface-container-high text-on-surface"
                          }`}
                        >
                          {visaDefault ? "Default Selected" : "Make Default"}
                        </button>
                      </div>
                    </RailCard>
                  )}

                  {rails.counts.all === 0 && filter === "all" && (
                    <p className="text-xs text-on-surface-variant px-1">No payment methods connected yet. Tap “Add Payment Method” below to add your first one.</p>
                  )}
                </>
              )}

              {/* Add rail CTA */}
              <div className="w-full border-2 border-dashed border-outline-variant/70 hover:border-primary/50 hover:bg-primary-fixed/10 transition-colors duration-200 rounded-2xl px-4 py-3 flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-surface-container-lowest text-primary flex items-center justify-center shadow-sm shrink-0">
                  <span className="material-symbols-outlined text-[22px]">add</span>
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className="text-sm font-bold text-on-surface truncate">Add New Bank Account or Card</h4>
                  <p className="text-xs text-on-surface-variant truncate">Bank account, UPI, or debit card</p>
                </div>
                <button
                  type="button"
                  onClick={() => setLinkOpen(true)}
                  className="flex items-center gap-1.5 bg-primary text-on-primary hover:bg-primary-container px-3.5 py-2 rounded-xl font-bold text-xs shadow-sm transition-all shrink-0 whitespace-nowrap"
                >
                  <span>Add Payment Method</span>
                  <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                </button>
              </div>

              {/* Security banner */}
              <div className="bg-surface-container-low/70 rounded-2xl p-4 flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-surface-container-lowest flex items-center justify-center text-primary shrink-0 shadow-sm">
                  <span className="material-symbols-outlined text-[20px]">shield</span>
                </div>
                <div className="min-w-0">
                  <span className="text-sm text-on-surface font-bold block">Your Credentials Are Vaulted</span>
                  <span className="text-xs text-on-surface-variant break-words">
                    Tabsy never stores your raw card numbers or bank logins. All payments run through AES-256 tokens with regulated banks.
                  </span>
                </div>
              </div>
            </div>

            {/* RIGHT RAIL — automation + privacy */}
            <aside className="lg:col-span-5 min-w-0 flex flex-col gap-3.5">
              {/* Auto-Settle Engine */}
              <div className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm flex flex-col gap-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-3 h-3 rounded-full bg-primary-container shrink-0" />
                    <h2 className="text-base font-bold text-on-surface break-words">Auto-Settle</h2>
                  </div>
                  <span className={`font-label-caps text-[11px] px-2.5 py-0.5 rounded-full font-bold shrink-0 ${autoSettle ? "bg-primary-fixed text-on-primary-fixed" : "bg-surface-container text-on-surface-variant"}`}>
                    {autoSettle ? "ACTIVE" : "PAUSED"}
                  </span>
                </div>
                <p className="text-xs text-on-surface-variant leading-relaxed">
                  Settle small tabs automatically so they don&apos;t pile up or need awkward reminders.
                </p>

                <div className="bg-surface-container-low rounded-2xl p-4 flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <span className="text-sm font-bold text-on-surface block">Auto-settle small tabs</span>
                    <span className="text-xs text-on-surface-variant mt-0.5 block break-words">Chai, snacks, and shared autos under the limit settle automatically.</span>
                  </div>
                  <Toggle on={autoSettle} onChange={setAutoSettle} label="Auto-settle small tabs" />
                </div>

                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-sm font-semibold text-on-surface">Maximum Auto-Settle Limit</span>
                    <span className="text-sm font-bold text-primary font-mono bg-primary-fixed px-2.5 py-1 rounded-lg">{inr0(threshold)}</span>
                  </div>
                  <input
                    type="range"
                    min="830"
                    max="12450"
                    step="415"
                    value={threshold}
                    onChange={(e) => setThreshold(Number(e.target.value))}
                    className="w-full h-2 bg-surface-container-highest rounded-lg appearance-none cursor-pointer accent-primary-container"
                    aria-label="Maximum auto-settle limit"
                  />
                  <div className="flex justify-between font-label-caps text-[11px] text-on-surface-variant">
                    <span>{inr0(830)} (Min)</span>
                    <span>{inr0(4150)} (Recommended)</span>
                    <span>{inr0(12450)} (Max)</span>
                  </div>
                </div>

                <div className="bg-surface-container-low rounded-2xl p-4 flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-primary text-[18px]">fingerprint</span>
                      <span className="text-sm font-bold text-on-surface">Biometric Step-Up</span>
                    </div>
                    <span className="text-xs text-on-surface-variant mt-0.5 block break-words">
                      Ask for Face ID, Touch ID, or Windows Hello PIN for payments above {inr0(8300)}. On devices without biometrics, a device PIN or password is used.
                    </span>
                  </div>
                  <Toggle on={biometric} onChange={toggleBiometric} label="Biometric step-up" />
                </div>
              </div>

              {/* Smart Payout Rules */}
              <div className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-on-surface">Automatic Payment Rules</h3>
                  <span className="material-symbols-outlined text-outline text-[20px]">tune</span>
                </div>
                <div className="flex flex-col gap-2">
                  {rules.map((r) => (
                    <div key={r.title} className="p-3 bg-surface-container-low rounded-xl flex items-center justify-between gap-2">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-8 h-8 rounded-lg bg-surface-container-highest flex items-center justify-center text-primary shrink-0">
                          <span className="material-symbols-outlined text-[18px]">{r.icon}</span>
                        </span>
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-on-surface break-words">{r.title}</div>
                          <div className="text-xs text-on-surface-variant break-words">{r.meta}</div>
                        </div>
                      </div>
                      <span className="font-label-caps text-[11px] bg-surface-container px-2 py-1 rounded text-on-surface-variant font-bold shrink-0">{r.tag}</span>
                    </div>
                  ))}
                </div>
                {!extraRule && (
                  <button
                    type="button"
                    onClick={() => setExtraRule(true)}
                    className="w-full py-2.5 rounded-xl bg-surface-container hover:bg-surface-container-high text-xs text-on-surface font-bold transition-colors flex items-center justify-center gap-1.5"
                  >
                    <span className="material-symbols-outlined text-[18px]">add_circle</span>
                    <span>+ Add Custom Rule</span>
                  </button>
                )}
              </div>

              {/* Privacy */}
              <div className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm flex flex-col gap-2.5">
                <h3 className="text-base font-bold text-on-surface">Privacy</h3>
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <span className="text-sm font-bold text-on-surface block">Hide account details from friends</span>
                    <span className="text-xs text-on-surface-variant mt-0.5 block break-words">Friends see only your verified badge — never bank names or account numbers.</span>
                  </div>
                  <Toggle on={privacy} onChange={setPrivacy} label="Hide account details from friends" />
                </div>
                <div className="pt-3 flex items-center gap-2 flex-wrap">
                  <span className="px-2.5 py-1 rounded-full bg-primary-fixed font-label-caps text-[11px] text-on-primary-fixed font-bold flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px]">verified</span>
                    VERIFIED USER
                  </span>
                  <span className="text-xs text-on-surface-variant">Shown on your public profile</span>
                </div>
              </div>

            </aside>
          </div>
        </div>
      </main>

      {/* Link rail modal */}
      {linkOpen && (
        <div className="fixed inset-0 z-50 bg-on-surface/40 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setLinkOpen(false)}>
          <div className="bg-surface-container-lowest rounded-3xl max-w-md w-full p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between pb-4 border-b border-surface-container">
              <h3 className="text-base font-bold text-on-surface">Connect Payment Method</h3>
              <button type="button" className="p-1 rounded-full hover:bg-surface-container text-on-surface-variant" onClick={() => setLinkOpen(false)} aria-label="Close">
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <p className="text-xs text-on-surface-variant mt-3">Link securely with AES-256 encryption. Tabsy never sees your login details.</p>
            <div className="flex flex-col gap-2.5 mt-4">
              {LINK_OPTIONS.map((o) => (
                <button
                  key={o.title}
                  type="button"
                  onClick={async () => {
                    try {
                      const type = o.icon === "account_balance" ? "bank" : o.icon === "contactless" ? "upi" : "card";
                      const created = await paymentMethodService.create({ type, label: o.title, detail: o.meta, isDefault: methods.length === 0 });
                      setMethods((prev) => [...prev, created]);
                      setLinkOpen(false);
                    } catch {
                      setLinkOpen(false);
                    }
                  }}
                  className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-surface-container-low hover:bg-surface-container transition-all text-left"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-surface-container-highest flex items-center justify-center text-primary font-bold shrink-0">
                      <span className="material-symbols-outlined text-[20px]">{o.icon}</span>
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-on-surface break-words">{o.title}</div>
                      <div className="text-xs text-on-surface-variant break-words">{o.meta}</div>
                    </div>
                  </div>
                  <span className="material-symbols-outlined text-outline shrink-0">chevron_right</span>
                </button>
              ))}
            </div>
            <button type="button" onClick={() => setLinkOpen(false)} className="w-full mt-5 py-2.5 rounded-xl bg-surface-container hover:bg-surface-container-high text-on-surface font-bold text-xs transition-colors">
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* QR pass modal */}
      {qrOpen && (
        <div className="fixed inset-0 z-50 bg-on-surface/40 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setQrOpen(false)}>
          <div className="bg-surface-container-lowest rounded-3xl max-w-sm w-full p-6 shadow-2xl text-center" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-end">
              <button type="button" className="p-1 rounded-full hover:bg-surface-container text-on-surface-variant" onClick={() => setQrOpen(false)} aria-label="Close">
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <div className="w-16 h-16 rounded-2xl bg-secondary-fixed text-on-secondary-fixed mx-auto flex items-center justify-center mb-3">
              <span className="material-symbols-outlined text-[34px]">qr_code_2</span>
            </div>
            <h3 className="text-base font-bold text-on-surface">{user?.name || "Your"}&apos;s QR Code</h3>
            <p className="text-xs text-on-surface-variant mt-1">{user?.handle || user?.email || "Ready to scan for payment"}</p>
            <div className="mt-4 p-4 bg-surface-container-low rounded-2xl inline-flex items-center justify-center mx-auto">
              <div className="w-44 h-44 bg-surface-container-lowest rounded-xl flex items-center justify-center border-2 border-dashed border-outline-variant">
                <span className="material-symbols-outlined text-[96px] text-on-surface">qr_code</span>
              </div>
            </div>
            <div className="mt-4">
              <button type="button" onClick={() => setQrOpen(false)} className="w-full py-2.5 rounded-xl bg-primary text-on-primary font-bold text-xs hover:bg-primary-container transition-colors">
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}