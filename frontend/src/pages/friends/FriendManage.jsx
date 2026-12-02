import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import AppLayout from "../../components/layout/AppLayout";
import FriendPageHeader from "../../components/friends/FriendPageHeader";
import { friendService } from "../../services";
import Icon from "../../components/ui/Icon";

const PROTOCOLS = [
  {
    id: "remove",
    icon: "person_remove",
    iconCls: "bg-primary-fixed text-primary",
    title: "Remove from Friends",
    badge: "Gentle & Reversible",
    badgeCls: "bg-primary text-on-primary",
    desc: "Preview this option. Saving it records a preference only and does not remove this friend.",
    checkActive: "bg-primary text-on-primary",
    btn: "Preview Friend Removal",
    btnIcon: "person_remove",
    btnCls: "bg-tertiary-container text-on-tertiary-container hover:opacity-90 shadow-sm",
  },
  {
    id: "block",
    icon: "block",
    iconCls: "bg-tertiary-fixed text-tertiary",
    title: "Block & Restrict",
    badge: "Strict & Silent",
    badgeCls: "bg-tertiary text-on-tertiary",
    desc: "Preview this option. Saving it records a preference only and does not block this friend.",
    checkActive: "bg-tertiary text-on-tertiary",
    btn: "Preview Block",
    btnIcon: "block",
    btnCls: "bg-tertiary text-on-tertiary hover:opacity-95 shadow-[0_4px_14px_0_rgba(188,11,59,0.25)]",
  },
  {
    id: "mute",
    icon: "notifications_paused",
    iconCls: "bg-secondary-fixed text-secondary",
    title: "Mute & Archive Only",
    badge: "Zero-Drama",
    badgeCls: "bg-secondary text-on-secondary",
    desc: "Preview this option. Saving it records a preference only and does not mute this friend.",
    checkActive: "bg-secondary text-on-secondary",
    btn: "Preview Mute & Archive",
    btnIcon: "notifications_paused",
    btnCls: "bg-secondary text-on-secondary hover:opacity-95 shadow-[0_4px_14px_0_rgba(70,72,212,0.25)]",
  },
];

const REASONS = [
  "No longer sharing expenses or plans",
  "Leaving a shared group",
  "Inactive friend / cleaning up contacts",
  "Privacy preference",
  "Disputed ledger / unresolved split",
  "Other personal reason",
];

const getErrorMessage = (error) =>
  error?.response?.data?.error?.message ||
  error?.response?.data?.message ||
  error?.message ||
  "Something went wrong. Please try again.";

const formatDate = (date) => {
  if (!date) return "Date unavailable";
  const parsed = new Date(date);
  return Number.isNaN(parsed.getTime()) ? "Date unavailable" : parsed.toLocaleString();
};

export default function FriendManage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [proto, setProto] = useState("remove");
  const [switches, setSwitches] = useState({ preserve: true, notifyAdmin: false, autoDecline: true });
  const [reason, setReason] = useState(REASONS[0]);
  const [open, setOpen] = useState(false);
  const [phase, setPhase] = useState("idle");
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);
  const runTimer = useRef(null);
  const [rulesLoading, setRulesLoading] = useState(true);
  const [rulesSaving, setRulesSaving] = useState(false);
  const [rulesLoadError, setRulesLoadError] = useState("");
  const [rulesErrorFor, setRulesErrorFor] = useState(null);
  const [loadedRulesFor, setLoadedRulesFor] = useState(null);
  const [disputes, setDisputes] = useState([]);
  const [disputesLoading, setDisputesLoading] = useState(true);
  const [disputesLoadError, setDisputesLoadError] = useState("");
  const [disputesErrorFor, setDisputesErrorFor] = useState(null);
  const [loadedDisputesFor, setLoadedDisputesFor] = useState(null);
  const [disputeDialogOpen, setDisputeDialogOpen] = useState(false);
  const [disputeTitle, setDisputeTitle] = useState("");
  const [disputeDescription, setDisputeDescription] = useState("");
  const [disputeSubmitting, setDisputeSubmitting] = useState(false);
  const [updatingDisputeId, setUpdatingDisputeId] = useState(null);

  const active = PROTOCOLS.find((p) => p.id === proto) || PROTOCOLS[0];

  const showToast = useCallback((message, icon = "check_circle") => {
    setToast({ message, icon });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }, []);

  useEffect(() => {
    let mounted = true;
    friendService
      .getRules(id)
      .then((rules) => {
        if (!mounted) return;
        setProto(rules.protocol);
        setSwitches(rules.switches);
        setReason(rules.reason);
        setRulesLoadError("");
        setRulesErrorFor(null);
        setLoadedRulesFor(id);
      })
      .catch((error) => {
        if (mounted) {
          setRulesLoadError(getErrorMessage(error));
          setRulesErrorFor(id);
          showToast(`Could not load friend settings: ${getErrorMessage(error)}`, "error");
        }
      })
      .finally(() => {
        if (mounted) setRulesLoading(false);
      });

    friendService
      .disputes(id)
      .then((items) => {
        if (mounted) {
          setDisputes(Array.isArray(items) ? items : []);
          setDisputesLoadError("");
          setDisputesErrorFor(null);
          setLoadedDisputesFor(id);
        }
      })
      .catch((error) => {
        if (mounted) {
          setDisputesLoadError(getErrorMessage(error));
          setDisputesErrorFor(id);
          showToast(`Could not load disputes: ${getErrorMessage(error)}`, "error");
        }
      })
      .finally(() => {
        if (mounted) setDisputesLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [id, showToast]);

  function toggle(key) {
    setSwitches((s) => ({ ...s, [key]: !s[key] }));
  }

  async function saveRules() {
    if (rulesSaving || rulesLoading || (rulesErrorFor === id && rulesLoadError) || loadedRulesFor !== id) return;
    setRulesSaving(true);
    try {
      const saved = await friendService.saveRules(id, { protocol: proto, switches, reason });
      setProto(saved.protocol);
      setSwitches(saved.switches);
      setReason(saved.reason);
      setRulesLoadError("");
      setRulesErrorFor(null);
      setLoadedRulesFor(id);
      showToast("Friend settings saved.");
    } catch (error) {
      showToast(getErrorMessage(error), "error");
    } finally {
      setRulesSaving(false);
    }
  }

  async function reloadRules() {
    setRulesLoading(true);
    setRulesLoadError("");
    setRulesErrorFor(null);
    try {
      const rules = await friendService.getRules(id);
      setProto(rules.protocol);
      setSwitches(rules.switches);
      setReason(rules.reason);
      setRulesErrorFor(null);
      setLoadedRulesFor(id);
    } catch (error) {
      setRulesLoadError(getErrorMessage(error));
      setRulesErrorFor(id);
      showToast(`Could not load friend settings: ${getErrorMessage(error)}`, "error");
    } finally {
      setRulesLoading(false);
    }
  }

  async function refreshDisputes() {
    setDisputesLoading(true);
    try {
      const items = await friendService.disputes(id);
      setDisputes(Array.isArray(items) ? items : []);
      setDisputesLoadError("");
      setDisputesErrorFor(null);
      setLoadedDisputesFor(id);
    } catch (error) {
      setDisputesLoadError(getErrorMessage(error));
      setDisputesErrorFor(id);
      throw error;
    } finally {
      setDisputesLoading(false);
    }
  }

  async function retryDisputes() {
    try {
      await refreshDisputes();
    } catch (error) {
      showToast(`Could not load disputes: ${getErrorMessage(error)}`, "error");
    }
  }

  async function submitDispute(event) {
    event.preventDefault();
    if (disputeSubmitting) return;
    setDisputeSubmitting(true);
    try {
      await friendService.createDispute(id, {
        title: disputeTitle,
        description: disputeDescription,
      });
      setDisputeTitle("");
      setDisputeDescription("");
      try {
        await refreshDisputes();
        showToast("Dispute recorded.");
      } catch (refreshError) {
        showToast(`Dispute recorded, but the list could not refresh: ${getErrorMessage(refreshError)}`, "error");
      }
    } catch (error) {
      showToast(getErrorMessage(error), "error");
    } finally {
      setDisputeSubmitting(false);
    }
  }

  async function resolveDispute(disputeId) {
    if (updatingDisputeId) return;
    setUpdatingDisputeId(disputeId);
    try {
      await friendService.resolveDispute(id, disputeId);
      try {
        await refreshDisputes();
        showToast("Dispute marked resolved.");
      } catch (refreshError) {
        showToast(`Dispute resolved, but the list could not refresh: ${getErrorMessage(refreshError)}`, "error");
      }
    } catch (error) {
      showToast(getErrorMessage(error), "error");
    } finally {
      setUpdatingDisputeId(null);
    }
  }

  function execute() {
    if (phase !== "idle") return;
    setPhase("processing");
    if (runTimer.current) clearTimeout(runTimer.current);
    runTimer.current = setTimeout(() => {
      setPhase("done");
      showToast("Preview complete. No relationship action was applied.", "info");
    }, 900);
  }

  const SWITCHES = [
    { key: "preserve", title: "Preserve names in past group records", desc: "Saved preference; existing ledger records are not changed." },
    { key: "notifyAdmin", title: "Notify a shared group admin", desc: "Saved preference only; no notification is sent from this page." },
    { key: "autoDecline", title: "Auto-decline future split invitations", desc: "Saved preference only; invitations are not declined from this page." },
  ];

  return (
    <AppLayout>
      <div className="bg-[#f7f6fd] font-body-md text-body-md text-on-surface antialiased">
        <main className="w-full min-h-screen pb-12">
          <FriendPageHeader friendshipId={id} activeTab="manage" />

          <div className="max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col gap-5">
            <section className="rounded-3xl bg-surface-container-lowest p-5 shadow-sm sm:p-6">
              <h1 className="font-headline-lg text-2xl font-bold tracking-tight text-on-surface">Manage connection</h1>
              <p className="mt-1 max-w-3xl text-sm leading-relaxed text-on-surface-variant">
                Review your connection settings and shared financial records.
              </p>
            </section>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* LEFT */}
              <div className="lg:col-span-7 flex flex-col gap-5">
                {/* Bilateral audit */}
                <div className="bg-surface-container-lowest rounded-3xl p-5 shadow-sm flex flex-col gap-4">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-2">
                      <Icon name="policy" className="text-primary text-[22px]" />
                      <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold">Bilateral Financial Audit</h3>
                    </div>
                    <span className="font-label-caps text-[11px] text-primary-container px-2 py-0.5 rounded bg-primary-fixed font-bold uppercase">Ledger summary</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="bg-surface-container-low p-3.5 rounded-2xl flex flex-col">
                      <span className="font-label-caps text-[11px] uppercase text-outline mb-1">Direct 1:1 Balance</span>
                      <span className="font-numeric-balance-lg text-[24px] text-primary font-bold tracking-tight">₹0.00</span>
                      <span className="text-sm text-on-surface-variant mt-1 flex items-center gap-1">
                        <Icon name="info" className="text-[13px] text-outline" /> No shared balance recorded
                      </span>
                    </div>
                    <div className="bg-surface-container-low p-3.5 rounded-2xl flex flex-col">
                      <span className="font-label-caps text-[11px] uppercase text-outline mb-1">Shared Group Split</span>
                      <span className="font-numeric-balance-lg text-[24px] text-secondary font-bold tracking-tight">₹0.00</span>
                      <span className="text-sm text-on-surface-variant mt-1">No group split recorded</span>
                    </div>
                    <div className="bg-surface-container-low p-3.5 rounded-2xl flex flex-col">
                      <span className="font-label-caps text-[11px] uppercase text-outline mb-1">Outstanding IOUs</span>
                      <span className="font-numeric-balance-lg text-[24px] text-on-surface font-bold tracking-tight">0</span>
                      <span className="text-sm text-on-surface-variant mt-1">No outstanding IOUs recorded</span>
                    </div>
                    <div className="bg-surface-container-low p-3.5 rounded-2xl flex flex-col">
                      <span className="font-label-caps text-[11px] uppercase text-outline mb-1">Ledger Risk Index</span>
                      <span className="font-numeric-balance-lg text-[24px] text-primary font-bold tracking-tight">N/A</span>
                      <span className="text-sm text-on-surface-variant font-semibold mt-1">Risk score not available</span>
                    </div>
                  </div>
                  <div className="p-4 rounded-2xl bg-surface-container-high flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-surface-container-lowest text-secondary flex items-center justify-center shrink-0 shadow-sm mt-0.5">
                      <Icon name="info" className="text-[18px]" />
                    </div>
                    <div className="flex flex-col text-on-surface">
                      <span className="font-title-md text-title-md font-bold text-on-surface">Shared Ledger Details</span>
                      <p className="text-sm text-on-surface-variant mt-0.5 leading-relaxed">
                        Review the Balances tab before changing this connection. Rule preferences are saved for your account and do not remove, block, or mute this friend.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Separation protocol */}
                <div className="bg-surface-container-lowest rounded-3xl p-5 shadow-sm flex flex-col gap-4">
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <h3 className="font-headline-sm text-headline-sm text-on-surface font-bold">Separation Protocol</h3>
                      <span className="text-sm text-outline">Select a preference</span>
                    </div>
                    <p className="text-sm text-on-surface-variant">Choose a preference to save for this friend connection. Saving it does not execute the selected protocol.</p>
                    {rulesErrorFor === id && rulesLoadError && (
                      <div className="mt-1 flex items-center justify-between gap-3 text-sm text-error" role="alert">
                        <span>Friend settings could not be loaded: {rulesLoadError}</span>
                        <button className="shrink-0 font-bold underline" type="button" onClick={reloadRules}>Retry</button>
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col gap-2.5">
                    {PROTOCOLS.map((p) => {
                      const on = proto === p.id;
                      return (
                        <div
                          key={p.id}
                          onClick={() => setProto(p.id)}
                          className={`cursor-pointer p-4 rounded-2xl transition-all duration-200 ${on ? "bg-surface-container-low shadow-sm hover:shadow-md" : "bg-surface-container-lowest hover:bg-surface-container-low border border-surface-container"}`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-start gap-3.5 min-w-0">
                              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${p.iconCls}`}>
                                <Icon name={p.icon} className="text-[22px]" />
                              </div>
                              <div className="flex flex-col min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="font-headline-sm text-[18px] text-on-surface font-bold">{p.title}</span>
                                  <span className={`px-2 py-0.5 rounded-full font-label-caps text-[11px] font-bold ${p.badgeCls}`}>{p.badge}</span>
                                </div>
                                <p className="text-sm text-on-surface-variant mt-1 leading-relaxed">{p.desc}</p>
                              </div>
                            </div>
                            <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-1 ${on ? p.checkActive : "bg-surface-container text-transparent"}`}>
                              <Icon name="check" className="text-[16px]" />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* RIGHT (sticky) */}
              <div className="lg:col-span-5 flex flex-col gap-5 lg:sticky lg:top-6">
                <div className="bg-surface-container-lowest rounded-3xl p-5 shadow-md flex flex-col gap-4">
                  <div className="flex items-center justify-between pb-1">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-xl bg-tertiary-fixed text-tertiary flex items-center justify-center">
                        <Icon name="security" className="text-[20px]" />
                      </div>
                      <h3 className="font-headline-sm text-[18px] text-on-surface font-bold">Safeguards &amp; Ledger Rules</h3>
                    </div>
                    <span className="font-label-caps text-[11px] text-outline uppercase">Per-user preferences</span>
                  </div>

                  <div className="flex flex-col gap-2.5">
                    {SWITCHES.map((s) => {
                      const on = switches[s.key];
                      return (
                        <div key={s.key} className="flex items-start justify-between gap-3 p-3 rounded-2xl bg-surface-container-low">
                          <div className="flex flex-col min-w-0">
                            <span className="font-title-md text-[14px] text-on-surface font-semibold">{s.title}</span>
                            <span className="text-sm text-on-surface-variant">{s.desc}</span>
                          </div>
                          <button
                            aria-checked={on}
                            role="switch"
                            aria-label={s.title}
                            className={`w-11 h-6 rounded-full p-0.5 transition-colors relative shrink-0 ${on ? "bg-primary-container" : "bg-surface-container-highest"}`}
                            type="button"
                            onClick={() => toggle(s.key)}
                          >
                            <span className={`block w-5 h-5 rounded-full bg-surface-container-lowest shadow-sm transform transition-transform ${on ? "translate-x-5" : "translate-x-0"}`} />
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex flex-col gap-1.5 mt-1">
                    <label className="font-label-caps text-[11px] uppercase text-outline">Reason for Separation</label>
                    <div className="relative">
                      <button
                        aria-haspopup="listbox"
                        aria-expanded={open}
                        className="w-full flex items-center justify-between gap-2 bg-surface-container-low text-on-surface text-sm font-semibold rounded-lg pl-3.5 pr-3 py-2.5 border border-outline-variant/40 focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer transition-colors"
                        type="button"
                        onClick={() => setOpen((o) => !o)}
                      >
                        <span className="truncate">{reason}</span>
                        <Icon name="arrow_drop_down" className={`text-[20px] text-outline shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
                      </button>
                      {open && (
                        <>
                          <div className="fixed inset-0 z-20" onClick={() => setOpen(false)} />
                          <div role="listbox" className="absolute z-30 mt-1.5 w-full bg-surface-container-lowest border border-surface-container rounded-xl shadow-lg overflow-hidden">
                            <div className="max-h-64 overflow-y-auto py-1">
                              {REASONS.map((r) => (
                                <button
                                  key={r}
                                  role="option"
                                  aria-selected={r === reason}
                                  className={`w-full text-left px-3.5 py-2.5 text-sm flex items-center justify-between gap-2 transition-colors ${r === reason ? "bg-primary-fixed/20 text-primary font-semibold" : "text-on-surface hover:bg-surface-container-low"}`}
                                  type="button"
                                  onClick={() => {
                                    setReason(r);
                                    setOpen(false);
                                  }}
                                >
                                  <span className="truncate">{r}</span>
                                  {r === reason && <Icon name="check" className="text-[18px] text-primary shrink-0" />}
                                </button>
                              ))}
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 mt-1">
                    <button
                      className="w-full py-3 px-4 rounded-full bg-primary text-on-primary font-title-md text-title-md font-bold flex items-center justify-center gap-2 transition-all hover:opacity-90 disabled:opacity-60"
                      disabled={rulesLoading || rulesSaving || (rulesErrorFor === id && Boolean(rulesLoadError)) || loadedRulesFor !== id}
                      type="button"
                      onClick={saveRules}
                    >
                      <Icon name={rulesSaving ? "refresh" : "check_circle"} className={`text-[20px] ${rulesSaving ? "animate-spin" : ""}`} />
                      <span>{rulesLoading ? "Loading Settings..." : rulesSaving ? "Saving Settings..." : "Save Rule Settings"}</span>
                    </button>
                    <button
                      className={`w-full py-3.5 px-4 rounded-full font-title-md text-title-md font-bold flex items-center justify-center gap-2 transition-all ${
                        phase === "done" ? "bg-primary text-on-primary" : `${active.btnCls} cursor-pointer`
                      }`}
                      disabled={phase !== "idle"}
                      type="button"
                      onClick={execute}
                    >
                      <Icon name={phase === "processing" ? "refresh" : phase === "done" ? "done" : active.btnIcon} className={`text-[20px] ${phase === "processing" ? "animate-spin" : ""}`} />
                      <span>{phase === "processing" ? "Preparing Preview..." : phase === "done" ? "Preview Complete" : active.btn}</span>
                    </button>
                    <button className="w-full py-2.5 px-4 rounded-full bg-transparent hover:bg-surface-container-low text-on-surface-variant font-semibold text-sm transition-colors text-center" type="button" onClick={() => navigate(-1)}>
                      Cancel &amp; Return to Friends
                    </button>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-surface-container-low flex flex-col gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-xl bg-surface-container-highest text-secondary flex items-center justify-center shrink-0">
                      <Icon name="receipt_long" className="text-[18px]" />
                    </div>
                    <div className="flex flex-col">
                      <span className="font-title-md text-[14px] text-on-surface font-bold">Contested split or missing receipt?</span>
                      <p className="text-sm text-on-surface-variant mt-0.5">Before severing connection, settle any manual cash exchanges or draft IOUs outside the app.</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    <button className="flex-1 py-2 px-3 rounded-lg bg-surface-container-lowest hover:bg-surface-container-high text-on-surface font-semibold text-sm transition-colors flex items-center justify-center gap-1.5 shadow-sm" type="button" onClick={() => showToast("Settlement tools are not available here yet.", "info")}>
                      <Icon name="add_card" className="text-[16px] text-primary" /> Settlement Tools
                    </button>
                    <button className="flex-1 py-2 px-3 rounded-lg bg-surface-container-lowest hover:bg-surface-container-high text-on-surface font-semibold text-sm transition-colors flex items-center justify-center gap-1.5 shadow-sm" type="button" onClick={() => setDisputeDialogOpen(true)}>
                      <Icon name="help_center" className="text-[16px] text-outline" /> Disputes ({disputes.length})
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>

        {disputeDialogOpen && (
          <div className="fixed inset-0 z-40 bg-black/40 flex items-center justify-center p-4">
            <section
              aria-labelledby="friend-disputes-title"
              aria-modal="true"
              className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-surface-container-lowest p-5 shadow-2xl"
              role="dialog"
            >
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <h2 id="friend-disputes-title" className="font-headline-sm text-xl font-bold text-on-surface">Friend disputes</h2>
                  <p className="mt-1 text-sm text-on-surface-variant">Disputes are visible to both friends in this connection.</p>
                </div>
                <button
                  aria-label="Close disputes"
                  className="rounded-full px-3 py-1.5 text-sm font-semibold text-on-surface-variant hover:bg-surface-container"
                  type="button"
                  onClick={() => setDisputeDialogOpen(false)}
                >
                  Close
                </button>
              </div>

              <form className="rounded-2xl bg-surface-container-low p-4 flex flex-col gap-3" onSubmit={submitDispute}>
                <h3 className="font-title-md text-on-surface font-bold">Record a dispute</h3>
                <label className="flex flex-col gap-1 text-sm font-semibold text-on-surface">
                  Title
                  <input
                    className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-2.5 font-normal"
                    maxLength={120}
                    minLength={1}
                    required
                    value={disputeTitle}
                    onChange={(event) => setDisputeTitle(event.target.value)}
                  />
                </label>
                <label className="flex flex-col gap-1 text-sm font-semibold text-on-surface">
                  Details
                  <textarea
                    className="min-h-24 rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-3 py-2.5 font-normal"
                    maxLength={2000}
                    minLength={1}
                    required
                    value={disputeDescription}
                    onChange={(event) => setDisputeDescription(event.target.value)}
                  />
                </label>
                <button
                  className="self-end rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-on-primary hover:opacity-90 disabled:opacity-60"
                  disabled={disputeSubmitting}
                  type="submit"
                >
                  {disputeSubmitting ? "Recording..." : "Record dispute"}
                </button>
              </form>

              <div className="mt-5">
                <h3 className="font-title-md text-on-surface font-bold mb-3">Dispute history ({disputes.length})</h3>
                {disputesErrorFor === id && disputesLoadError ? (
                  <div className="rounded-2xl bg-error-container px-4 py-5 text-center text-sm text-on-error-container" role="alert">
                    <p>Disputes could not be loaded: {disputesLoadError}</p>
                    <button className="mt-2 font-bold underline" type="button" onClick={retryDisputes}>Retry</button>
                  </div>
                ) : disputesLoading || loadedDisputesFor !== id ? (
                  <p className="py-5 text-center text-sm text-on-surface-variant">Loading disputes...</p>
                ) : disputes.length === 0 ? (
                  <p className="rounded-2xl bg-surface-container-low px-4 py-5 text-center text-sm text-on-surface-variant">
                    No disputes have been recorded for this friend connection.
                  </p>
                ) : (
                  <div className="flex flex-col gap-3">
                    {disputes.map((dispute) => (
                      <article key={dispute.id} className="rounded-2xl border border-surface-container bg-surface-container-lowest p-4">
                        <div className="flex items-start justify-between gap-3">
                          <h4 className="font-semibold text-on-surface break-words">{dispute.title}</h4>
                          <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold uppercase ${dispute.status === "resolved" ? "bg-primary-fixed text-primary" : "bg-tertiary-fixed text-tertiary"}`}>
                            {dispute.status}
                          </span>
                        </div>
                        <p className="mt-2 whitespace-pre-wrap text-sm text-on-surface-variant">{dispute.description}</p>
                        <p className="mt-2 text-xs text-outline">
                          Opened by {dispute.createdBy?.name || "Friend"} · {formatDate(dispute.createdAt)}
                          {dispute.resolvedAt ? ` · Resolved ${formatDate(dispute.resolvedAt)}` : ""}
                        </p>
                        {dispute.status === "open" && (
                          <button
                            className="mt-3 rounded-full border border-primary px-4 py-2 text-sm font-semibold text-primary hover:bg-primary-fixed disabled:opacity-60"
                            disabled={updatingDisputeId === dispute.id}
                            type="button"
                            onClick={() => resolveDispute(dispute.id)}
                          >
                            {updatingDisputeId === dispute.id ? "Updating..." : "Mark resolved"}
                          </button>
                        )}
                      </article>
                    ))}
                  </div>
                )}
              </div>
            </section>
          </div>
        )}

        {toast && (
          <div className="fixed bottom-6 right-6 z-50">
            <div className="flex items-center gap-3 bg-inverse-surface text-inverse-on-surface px-4 py-3 rounded-xl shadow-xl max-w-[90vw]">
              <Icon name={toast.icon} className="text-primary-fixed text-[20px] shrink-0" />
              <span className="font-medium text-[13px]">{toast.message}</span>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}