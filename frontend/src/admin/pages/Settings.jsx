import { useEffect, useState } from "react";
import AdminLayout from "../AdminLayout";
import { adminService } from "../../services";

const DEFAULTS = {
  cadence: "stream",
  maxHops: 12,
  autoThreshold: 5,
  rails: { fednow: true, rtp: true, plaid: true, ach: true },
  ocrConfidence: 95,
  tipAnomaly: 35,
  microChargeLimit: 10,
  dualApproval: true,
  dualApprovalAmount: 50000,
  ofac: true,
};

const CADENCES = [
  { id: "stream", title: "Instant", hint: "Simplify debts as soon as a new expense is added.", meta: "Fastest (<85ms)" },
  { id: "hourly", title: "Every hour", hint: "Wait and simplify all new debts once each hour.", meta: "Saves more" },
  { id: "midnight", title: "Every night", hint: "Run one big cleanup at midnight (UTC).", meta: "Lowest fees" },
];

const RAILS = [
  { id: "fednow", title: "FedNow (Main)", status: "ON", tone: "emerald", icon: "bolt", a: ["Max per transfer", "$100,000"], b: ["Timeout", "4 sec"] },
  { id: "rtp", title: "RTP (Backup)", status: "ON", tone: "indigo", icon: "sync_alt", a: ["Max per transfer", "$1,000,000"], b: ["Timeout", "5 sec"] },
  { id: "plaid", title: "Plaid (Bank Login)", status: "HEALTHY", tone: "emerald", icon: "badge", a: ["Sync every", "15 min"], b: ["Login valid", "30 days"] },
  { id: "ach", title: "ACH (Fallback)", status: "STANDBY", tone: "zinc", icon: "schedule", a: ["Cut-off", "5:00 PM EST"], b: ["Return window", "48 hours"] },
];

const PRESETS = [
  { id: "fast", label: "Fast", hint: "Instant updates", patch: { cadence: "stream", maxHops: 8, autoThreshold: 1, ocrConfidence: 90 } },
  { id: "balanced", label: "Balanced", hint: "Recommended", patch: { cadence: "stream", maxHops: 12, autoThreshold: 5, ocrConfidence: 95 } },
  { id: "safe", label: "Safe", hint: "More checks", patch: { cadence: "hourly", maxHops: 6, autoThreshold: 10, ocrConfidence: 98, dualApproval: true } },
];

const usd = (n) => `$${Number(n || 0).toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
const usd2 = (n) => `$${Number(n || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

function timeAgo(date) {
  if (!date) return "never";
  const s = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (s < 60) return "just now";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} hr ago`;
  return `${Math.floor(h / 24)} days ago`;
}

const Skeleton = ({ className = "h-4 w-16" }) => (
  <span className={`inline-block animate-pulse rounded bg-zinc-200 ${className}`} />
);

const Icon = ({ name, className = "text-[20px]" }) => (
  <span className={`material-symbols-outlined leading-none ${className}`}>{name}</span>
);

export default function Settings({ embedded = false }) {
  const [settings, setSettings] = useState(DEFAULTS);
  const [audit, setAudit] = useState(null);
  const [telemetry, setTelemetry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");
  const [tab, setTab] = useState("core");

  useEffect(() => {
    let active = true;
    adminService
      .settings()
      .then((d) => {
        if (!active) return;
        setSettings({ ...DEFAULTS, ...d.settings, rails: { ...DEFAULTS.rails, ...(d.settings?.rails || {}) } });
        setAudit(d.audit);
        setTelemetry(d.telemetry);
      })
      .catch(() => { if (active) setToast("Could not load settings."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(""), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const update = (patch) => setSettings((s) => ({ ...s, ...patch }));
  const updateRail = (id, on) => setSettings((s) => ({ ...s, rails: { ...s.rails, [id]: on } }));

  const save = async () => {
    setSaving(true);
    try {
      const res = await adminService.saveSettings(settings);
      setToast(res?.message || "Settings saved.");
    } catch (e) {
      setToast(e?.response?.data?.message || "Could not save settings.");
    } finally {
      setSaving(false);
    }
  };

  const reset = () => {
    setSettings(DEFAULTS);
    setToast("Settings reset to defaults.");
  };

  const jump = (id) => {
    setTab(id);
    requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  const tabs = [
    { id: "core", label: "Debt Netting", icon: "hub" },
    { id: "rails", label: "Payment Rails", icon: "account_balance" },
    { id: "ocr", label: "Receipt Scanning", icon: "document_scanner" },
    { id: "fraud", label: "Fraud Protection", icon: "security" },
  ];

  const activePreset = PRESETS.find((p) => p.patch.cadence === settings.cadence && p.patch.maxHops === settings.maxHops && p.patch.autoThreshold === settings.autoThreshold)?.id;

  const body = (
  <>
  <div className={embedded ? "flex flex-col gap-4 min-w-0 pb-4" : "-ml-1 flex flex-col gap-4 min-w-0 pb-4 sm:-ml-2 lg:-ml-3"}>
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
          <div className="flex items-center gap-1">
            <span>System &amp; Infrastructure</span>
            <span>›</span>
            <span className="text-emerald-700">Settings</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-2 py-1 text-zinc-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Environment: Live
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2 py-1 font-semibold text-indigo-700">✓ Security: SOC-2 Ready</span>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-3 xl:flex-row xl:items-center">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-extrabold tracking-tight text-zinc-900">System Settings</h1>
              <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700">Version 4.18</span>
            </div>
            <p className="mt-1 max-w-3xl text-sm text-zinc-500">
              Change how Tabsy splits bills, sends money, reads receipts, and blocks fraud. Most groups can keep the recommended settings.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <button onClick={reset} className="inline-flex items-center gap-1.5 rounded-xl border border-[#EFECE6] bg-white px-3 py-2 text-sm font-semibold text-zinc-700 shadow-sm hover:bg-zinc-50"><Icon name="restart_alt" className="text-[18px]" /> Reset</button>
            <button onClick={save} disabled={saving} className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-md hover:brightness-95 disabled:opacity-60"><Icon name="save" className="text-[18px]" /> {saving ? "Saving..." : "Save Changes"}</button>
          </div>
        </div>

        <div className="flex items-center gap-1 overflow-x-auto py-1">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => jump(t.id)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm transition-colors ${tab === t.id ? "bg-emerald-50 font-semibold text-emerald-700 shadow-sm" : "bg-white text-zinc-500 shadow-sm hover:text-zinc-800"}`}
            >{t.icon && <Icon name={t.icon} className="text-[18px]" />} <span>{t.label}{t.id === "core" ? " (Active)" : ""}</span></button>
          ))}
        </div>

        <div className="flex flex-col gap-2 rounded-2xl border border-emerald-100 bg-emerald-50/60 p-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2">
            <span className="text-lg"><Icon name="lightbulb" className="text-[20px] text-emerald-700" /></span>
            <div>
              <span className="block text-sm font-bold text-emerald-900">Quick presets</span>
              <span className="block text-xs text-emerald-800">Pick a starting point. You can still fine-tune every option below.</span>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <button
                key={p.id}
                onClick={() => { update(p.patch); setToast(`${p.label} preset applied.`); }}
                className={`rounded-xl px-3 py-1.5 text-left text-xs shadow-sm ${activePreset === p.id ? "bg-emerald-600 font-semibold text-white" : "bg-white text-zinc-700 hover:bg-zinc-50"}`}
              >
                <span className="block font-bold">{p.label}</span>
                <span className="block text-[10px] opacity-80">{p.hint}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-12">
          <div className="flex min-w-0 flex-col gap-4 xl:col-span-8">
            <div id="core" className={`scroll-mt-6 flex flex-col gap-4 rounded-2xl border bg-white p-5 shadow-sm min-w-0 transition-shadow ${tab === "core" ? "border-emerald-300 ring-2 ring-emerald-500" : "border-[#EFECE6]"}`}>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600"><Icon name="route" className="text-[22px]" /></div>
                  <div>
                    <h2 className="text-base font-bold text-zinc-900">Debt Netting &amp; Simplification</h2>
                    <span className="text-xs text-zinc-500">How Tabsy reduces circular debts</span>
                  </div>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-bold uppercase text-emerald-700"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" /> Balanced</span>
              </div>

              <div className="flex flex-col gap-2 rounded-xl bg-zinc-50 p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-zinc-900">How often to simplify debts</span>
                  {loading ? <Skeleton className="h-4 w-32" /> : (
                    <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                      Active: {CADENCES.find((c) => c.id === settings.cadence)?.title || "Instant"}
                    </span>
                  )}
                </div>
                <p className="text-xs text-zinc-500">Tabsy looks for loops like A → B → C → A and replaces them with one direct payment.</p>
                <div className="mt-1 grid grid-cols-1 gap-2 md:grid-cols-3">
                  {CADENCES.map((c) => {
                    const active = settings.cadence === c.id;
                    return (
                      <button
                        key={c.id}
                        onClick={() => update({ cadence: c.id })}
                        className={`flex flex-col gap-1 rounded-xl p-3 text-left shadow-sm transition-all ${active ? "bg-white ring-2 ring-emerald-500" : "bg-white/60 hover:bg-white"}`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-semibold text-zinc-900">{c.title}</span>
                          <span className={active ? "text-emerald-600" : "text-zinc-400"}><Icon name={active ? "radio_button_checked" : "radio_button_unchecked"} className="text-[18px]" /></span>
                        </div>
                        <span className="text-xs text-zinc-500">{c.hint}</span>
                        <span className={`mt-1 text-[10px] font-bold uppercase ${active ? "text-emerald-700" : "text-zinc-500"}`}>{c.meta}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-2 rounded-xl bg-zinc-50 p-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="text-sm font-semibold text-zinc-900">Maximum chain length</span>
                    <p className="text-xs text-zinc-500">Highest number of people in one debt loop we will simplify.</p>
                  </div>
                  {loading ? <Skeleton className="h-6 w-20" /> : (
                    <div className="flex shrink-0 items-center gap-2 rounded-xl bg-white px-3 py-1 shadow-sm">
                      <span className="text-sm font-bold text-emerald-700">{settings.maxHops} people</span>
                      <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-zinc-600">$0 error</span>
                    </div>
                  )}
                </div>
                <input
                  type="range"
                  min="2"
                  max="32"
                  step="1"
                  value={settings.maxHops}
                  onChange={(e) => update({ maxHops: Number(e.target.value) })}
                  className="mt-2 h-2 w-full cursor-pointer accent-emerald-600"
                />
                <div className="flex justify-between px-1 text-[10px] font-semibold uppercase text-zinc-500">
                  <span>2 people</span><span>8</span><span className="text-emerald-700">12 (Default)</span><span>24</span><span>32</span>
                </div>
              </div>

              <div className="flex flex-col justify-between gap-3 rounded-xl bg-zinc-50 p-3 md:flex-row md:items-center">
                <div className="max-w-md">
                  <span className="text-sm font-semibold text-zinc-900">Minimum settlement amount</span>
                  <span className="text-xs text-zinc-500">Smallest balance that is paid automatically.</span>
                </div>
                <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center">
                  <div className="flex items-center rounded-xl bg-white px-3 py-1 shadow-sm">
                    <span className="mr-1 text-sm text-zinc-500">$</span>
                    <input
                      type="text"
                      value={settings.autoThreshold}
                      onChange={(e) => update({ autoThreshold: Number(e.target.value) || 0 })}
                      className="w-16 bg-transparent text-sm font-bold text-zinc-900 focus:outline-none"
                    />
                  </div>
                  <div className="flex items-center gap-1.5">
                    {[1, 5, 10, 25].map((v) => (
                      <button
                        key={v}
                        onClick={() => update({ autoThreshold: v })}
                        className={`rounded-lg px-2 py-1 text-xs shadow-sm ${settings.autoThreshold === v ? "bg-emerald-50 font-semibold text-emerald-700" : "bg-white text-zinc-500 hover:bg-zinc-100"}`}
                      >${v}</button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div id="rails" className={`scroll-mt-6 flex flex-col gap-4 rounded-2xl border bg-white p-5 shadow-sm min-w-0 transition-shadow ${tab === "rails" ? "border-emerald-300 ring-2 ring-emerald-500" : "border-[#EFECE6]"}`}>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600"><Icon name="account_balance" className="text-[22px]" /></div>
                  <div>
                    <h2 className="text-base font-bold text-zinc-900">Payment Rails</h2>
                    <span className="text-xs text-zinc-500">Ways money moves between banks</span>
                  </div>
                </div>
                <span className="shrink-0 rounded-full bg-indigo-50 px-2 py-1 text-[10px] font-bold uppercase text-indigo-700">{Object.values(settings.rails).filter(Boolean).length} rails on</span>
              </div>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {RAILS.map((r) => (
                  <div key={r.id} className="flex flex-col justify-between gap-3 rounded-xl bg-zinc-50 p-3 shadow-sm">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${r.tone === "emerald" ? "bg-emerald-600 text-white" : r.tone === "indigo" ? "bg-indigo-600 text-white" : "bg-zinc-200 text-zinc-600"}`}><Icon name={r.icon} className="text-[20px]" /></div>
                        <div>
                          <span className="block text-sm font-semibold text-zinc-900">{r.title}</span>
                          <span className={`flex items-center gap-1 text-[10px] font-bold uppercase ${r.tone === "emerald" ? "text-emerald-700" : r.tone === "indigo" ? "text-indigo-700" : "text-zinc-500"}`}><span className="h-1.5 w-1.5 rounded-full bg-current" /> {settings.rails[r.id] ? r.status : "OFF"}</span>
                        </div>
                      </div>
                      <button
                        onClick={() => updateRail(r.id, !settings.rails[r.id])}
                        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${settings.rails[r.id] ? "bg-emerald-500" : "bg-zinc-300"}`}
                        aria-label={`Toggle ${r.title}`}
                      >
                        <span className={`absolute top-[2px] h-5 w-5 rounded-full bg-white transition-all ${settings.rails[r.id] ? "left-[22px]" : "left-[2px]"}`} />
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      {[r.a, r.b].map(([label, val]) => (
                        <div key={label} className="rounded-lg bg-white p-2">
                          <span className="block text-[10px] uppercase text-zinc-500">{label}</span>
                          <p className="mt-0.5 text-sm font-bold text-zinc-900">{val}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex min-w-0 flex-col gap-4 xl:col-span-4">
            <div className="rounded-2xl border border-[#EFECE6] bg-white p-5 shadow-sm min-w-0">
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-600"><Icon name="policy" className="text-[20px]" /></div>
                <div>
                  <h3 className="text-base font-bold text-zinc-900">Change History</h3>
                  <span className="text-xs text-zinc-500">Who changed what</span>
                </div>
              </div>
              <div className="mt-3 flex flex-col gap-2 rounded-xl bg-zinc-50 p-3 text-xs">
                <div className="flex justify-between gap-2"><span className="text-zinc-500">Last change by:</span><span className="truncate font-semibold text-zinc-900">{audit?.updatedBy || "System"}</span></div>
                <div className="flex justify-between gap-2"><span className="text-zinc-500">When:</span><span className="font-medium text-zinc-800">{loading ? "..." : timeAgo(audit?.lastModified)}</span></div>
                <div className="flex justify-between gap-2"><span className="text-zinc-500">Version:</span><code className="rounded bg-white px-1.5 py-0.5 font-semibold text-emerald-700">{audit?.commit || "0x000000"}</code></div>
                <div className="flex justify-between gap-2"><span className="text-zinc-500">Servers in sync:</span><span className="font-semibold text-zinc-800">{audit?.peers || "16 / 16"}</span></div>
              </div>
              <div className="mt-3 flex items-start gap-1 rounded-xl bg-zinc-100 p-2 text-xs text-zinc-600">
                <span className="mt-0.5 shrink-0 text-emerald-600"><Icon name="verified" className="text-[18px]" /></span>
                <p><strong className="font-semibold">Every change is saved</strong> in the audit log so admins can see what changed.</p>
              </div>
            </div>

            <div id="ocr" className={`scroll-mt-6 flex flex-col gap-3 rounded-2xl border bg-white p-5 shadow-sm min-w-0 transition-shadow ${tab === "ocr" ? "border-emerald-300 ring-2 ring-emerald-500" : "border-[#EFECE6]"}`}>
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600"><Icon name="smart_toy" className="text-[20px]" /></div>
                <div>
                  <h3 className="text-base font-bold text-zinc-900">Receipt Scanning</h3>
                  <span className="text-xs text-zinc-500">How receipts are read</span>
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-zinc-900">Auto-accept confidence</span>
                  <span className="text-sm font-bold text-emerald-700">{settings.ocrConfidence}%</span>
                </div>
                <p className="text-xs text-zinc-500">Receipts above this score are accepted without asking the user.</p>
                <div className="mt-1 h-2.5 w-full overflow-hidden rounded-full bg-zinc-200">
                  <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${settings.ocrConfidence}%` }} />
                </div>
                <input type="range" min="70" max="99" value={settings.ocrConfidence} onChange={(e) => update({ ocrConfidence: Number(e.target.value) })} className="mt-1 h-1 w-full cursor-pointer accent-emerald-600" />
              </div>
              <div className="flex flex-col gap-1 rounded-xl bg-zinc-50 p-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-zinc-900">Large tip warning</span>
                  <span className="inline-flex items-center gap-1 rounded-md bg-rose-50 px-1.5 py-0.5 text-[10px] font-bold text-rose-700"><Icon name="warning" className="text-[14px]" /> &gt; {settings.tipAnomaly}% of subtotal</span>
                </div>
                <span className="text-xs text-zinc-500">Flag bills where the tip is too high.</span>
              </div>
              <div className="flex flex-col gap-1 pt-1">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">Scanner order</span>
                {[
                  ["1", "Tabsy Scanner", "Main"],
                  ["2", "Google", "Backup"],
                  ["3", "Amazon", "Last resort"],
                ].map(([n, name, tag]) => (
                  <div key={n} className="flex items-center justify-between rounded-lg bg-zinc-50 p-2 text-xs">
                    <div className="flex items-center gap-1.5">
                      <span className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${n === "1" ? "bg-emerald-100 text-emerald-700" : "bg-zinc-200 text-zinc-600"}`}>{n}</span>
                      <span className={n === "1" ? "font-semibold text-zinc-900" : "text-zinc-700"}>{name}</span>
                    </div>
                    <span className={`text-[10px] font-bold ${n === "1" ? "text-emerald-700" : "text-zinc-500"}`}>{tag}</span>
                  </div>
                ))}
              </div>
            </div>

            <div id="fraud" className={`scroll-mt-6 flex flex-col gap-3 rounded-2xl border bg-white p-5 shadow-sm min-w-0 transition-shadow ${tab === "fraud" ? "border-emerald-300 ring-2 ring-emerald-500" : "border-[#EFECE6]"}`}>
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-600"><Icon name="lock_reset" className="text-[20px]" /></div>
                <div>
                  <h3 className="text-base font-bold text-zinc-900">Fraud Protection</h3>
                  <span className="text-xs text-zinc-500">Automatic safety limits</span>
                </div>
              </div>
              <div className="flex flex-col gap-1 rounded-xl bg-zinc-50 p-2">
                <span className="text-sm font-semibold text-zinc-900">Too many tiny payments</span>
                <span className="text-xs text-zinc-500">Freeze a group if more than N payments under $2 happen in 1 minute.</span>
                <div className="mt-1 flex items-center gap-2">
                  <input
                    type="number"
                    value={settings.microChargeLimit}
                    onChange={(e) => update({ microChargeLimit: Number(e.target.value) || 0 })}
                    className="w-16 rounded bg-white px-2 py-1 text-center text-sm font-bold text-zinc-900"
                  />
                  <span className="text-xs text-zinc-500">payments / minute</span>
                </div>
              </div>
              <div className="flex items-start justify-between gap-2 rounded-xl bg-zinc-50 p-2">
                <div>
                  <span className="block text-sm font-semibold text-zinc-900">Second approval for big transfers</span>
                  <span className="block text-xs text-zinc-500">Ask another admin to approve transfers above:</span>
                  <span className="mt-1 block text-sm font-bold text-zinc-900">{usd2(settings.dualApprovalAmount)}</span>
                </div>
                <button
                  onClick={() => update({ dualApproval: !settings.dualApproval })}
                  className={`relative mt-1 h-6 w-11 shrink-0 rounded-full transition-colors ${settings.dualApproval ? "bg-emerald-500" : "bg-zinc-300"}`}
                  aria-label="Toggle second approval"
                >
                  <span className={`absolute top-[2px] h-5 w-5 rounded-full bg-white transition-all ${settings.dualApproval ? "left-[22px]" : "left-[2px]"}`} />
                </button>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-zinc-50 p-2">
                <div>
                  <span className="block text-sm font-semibold text-zinc-900">Sanctions check</span>
                  <span className="block text-xs text-zinc-500">Daily check against blocked lists</span>
                </div>
                <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">{settings.ofac ? "ON" : "OFF"}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-[#EFECE6] bg-white p-3 text-xs shadow-sm md:flex-row">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-emerald-500" />
              <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-700">Live status:</span>
            </div>
            <div className="flex items-center gap-2 text-zinc-500">
              <span>Debt reduction: <strong className="font-semibold text-zinc-800">{telemetry?.compressionRatio || "—"}</strong></span>
              <span>•</span>
              <span>Waiting to settle: <strong className="font-semibold text-zinc-800">{usd(telemetry?.unsettledPool)}</strong></span>
              <span>•</span>
              <span>Errors: <strong className="font-semibold text-emerald-700">{telemetry?.drift || "0"}</strong></span>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button onClick={() => setToast("Logs are not available in this environment.")} className="inline-flex items-center gap-1 rounded-lg bg-zinc-100 px-2 py-1 text-xs text-zinc-700 hover:bg-zinc-200"><Icon name="terminal" className="text-[16px]" /> View logs</button>
            <button onClick={() => setToast("Export is not available in this environment.")} className="inline-flex items-center gap-1 rounded-lg bg-zinc-100 px-2 py-1 text-xs text-zinc-700 hover:bg-zinc-200"><Icon name="file_download" className="text-[16px]" /> Export settings</button>
          </div>
        </div>
      </div>

      {toast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-xl bg-zinc-900 px-4 py-2 text-sm font-semibold text-white shadow-xl"><Icon name="check_circle" className="text-[18px] text-emerald-400" /> {toast}</div>
      )}
  </>
);

  return embedded ? body : <AdminLayout>{body}</AdminLayout>;
}