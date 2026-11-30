const html = `
<header class="fixed top-0 w-full z-50 bg-[#faf8ff]/90 backdrop-blur-md border-b border-slate-200">
<div class="h-20 max-w-7xl mx-auto px-4 md:px-8 flex items-center justify-between gap-4">
<div class="flex items-center gap-6">
<div class="flex flex-col select-none cursor-pointer">
<div class="flex items-center gap-1.5">
<span class="w-3 h-3 rounded-full bg-primary-container"></span>
<span class="text-xl font-extrabold text-on-surface tracking-tight">Tabsy</span>
</div>
<span class="text-xs text-on-surface-variant font-normal -mt-0.5 hidden sm:inline">One tab. All sorted.</span>
</div>
<nav class="hidden xl:flex items-center gap-1">
<a class="px-3 py-1.5 rounded-xl text-sm font-medium text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low transition-colors" href="#">Dashboard</a>
<a class="px-3 py-1.5 rounded-xl text-sm font-medium text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low transition-colors" href="#">Groups</a>
<a class="px-3 py-1.5 rounded-xl text-sm font-medium text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low transition-colors" href="#">Expenses</a>
<a class="px-3 py-1.5 rounded-xl text-sm font-bold text-primary bg-macaron-mint border border-emerald-200 flex items-center gap-1.5" href="#">
<span class="w-2 h-2 rounded-full bg-primary"></span>
            Analytics
          </a>
<a class="px-3 py-1.5 rounded-xl text-sm font-medium text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low transition-colors" href="#">Friends</a>
<a class="px-3 py-1.5 rounded-xl text-sm font-medium text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low transition-colors" href="#">Balances</a>
<a class="px-3 py-1.5 rounded-xl text-sm font-medium text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low transition-colors" href="#">Quick Actions</a>
</nav>
</div>
<div class="flex items-center gap-3">
<div class="relative hidden sm:flex items-center">
<div class="flex items-center bg-surface-container-low border border-slate-200 hover:border-slate-300 px-3 py-1.5 rounded-xl transition-all cursor-pointer w-48 md:w-56">
<span class="material-symbols-outlined text-outline text-[18px] mr-2">search</span>
<span class="text-xs text-on-surface-variant flex-1">Search...</span>
<kbd class="bg-surface-container-lowest font-mono text-[10px] text-on-surface-variant px-1.5 py-0.5 rounded border border-slate-200 font-semibold">⌘K</kbd>
</div>
</div>
<div class="flex items-center gap-1.5 bg-macaron-mint border border-emerald-200 px-3 py-1 rounded-full select-none">
<span class="w-2 h-2 rounded-full bg-primary"></span>
<span class="font-mono text-xs font-bold text-primary tracking-wider">SETTLED 94%</span>
</div>
<div class="w-9 h-9 rounded-full bg-macaron-lavender border border-purple-200 flex items-center justify-center shrink-0 cursor-pointer font-bold text-xs text-secondary">
          AL
        </div>
</div>
</div>
</header>
<main class="w-full pt-24 pb-12 bg-surface flex-grow max-w-7xl mx-auto px-4 md:px-8">
<section class="w-full mb-6">
<div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-slate-200">
<div class="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
<button class="px-3 py-1.5 rounded-xl text-xs font-medium text-on-surface-variant hover:bg-surface-container-lowest transition-colors shrink-0">Overview</button>
<button class="px-3 py-1.5 rounded-xl text-xs font-medium text-on-surface-variant hover:bg-surface-container-lowest transition-colors shrink-0">Monthly Report</button>
<button class="px-3 py-1.5 rounded-xl text-xs font-medium text-on-surface-variant hover:bg-surface-container-lowest transition-colors shrink-0">Yearly Report</button>
<button class="px-3 py-1.5 rounded-xl text-xs font-medium text-on-surface-variant hover:bg-surface-container-lowest transition-colors shrink-0">Categories</button>
<button class="px-3 py-1.5 rounded-xl text-xs font-medium text-on-surface-variant hover:bg-surface-container-lowest transition-colors shrink-0">Groups</button>
<button class="px-3.5 py-1.5 rounded-xl text-xs font-bold text-on-primary-fixed bg-primary-fixed border border-emerald-300 shadow-sm shrink-0 flex items-center gap-1.5">
<span class="w-1.5 h-1.5 rounded-full bg-primary"></span>
            Individual (Active)
          </button>
<button class="px-3 py-1.5 rounded-xl text-xs font-medium text-on-surface-variant hover:bg-surface-container-lowest transition-colors shrink-0">Trends</button>
<button class="px-3 py-1.5 rounded-xl text-xs font-medium text-on-surface-variant hover:bg-surface-container-lowest transition-colors shrink-0 flex items-center gap-1">
<span>Statements &amp; Export</span>
<span class="material-symbols-outlined text-[14px]">arrow_outward</span>
</button>
</div>
<div class="flex items-center gap-2 self-start lg:self-auto shrink-0">
<div class="flex items-center gap-1.5 bg-surface-container-lowest border border-slate-200 px-3 py-1.5 rounded-xl text-xs font-semibold text-on-surface">
<span class="material-symbols-outlined text-[16px] text-on-surface-variant">calendar_month</span>
            October 2024
            <span class="material-symbols-outlined text-[14px] text-on-surface-variant">expand_more</span>
</div>
<button class="px-3.5 py-1.5 rounded-xl bg-macaron-butter border border-amber-200 text-xs font-bold text-amber-950 hover:bg-amber-100 transition-colors flex items-center gap-1.5">
<span class="material-symbols-outlined text-[15px]">download</span>
            Export Ledger Pack
          </button>
</div>
</div>
<div class="pt-5 pb-2">
<div class="flex flex-wrap items-center gap-2 mb-2">
<span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-macaron-lavender border border-purple-200 text-secondary font-mono text-[11px] font-bold tracking-wider uppercase">
            SPLIT-RAIL FINANCIAL COMMAND • LIVE NETTING STUDIO
          </span>
<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-macaron-mint border border-emerald-200 text-primary font-mono text-[11px] font-semibold">
<span class="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"></span>
            Individual Invariance Invariant
          </span>
</div>
<h1 class="text-2xl md:text-3xl font-extrabold text-on-surface tracking-tight">Individual Spending &amp; Financial Command</h1>
<p class="text-sm text-on-surface-variant mt-1 max-w-3xl">
          Dual-rail reconciliation separating individual true living liabilities from gross fronted communal float with live bilateral netting offsets.
        </p>
</div>
</section>
<section class="w-full mb-6">
<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
<div class="p-5 rounded-2xl bg-macaron-blue border border-slate-200 flex flex-col justify-between">
<div class="flex items-center justify-between">
<span class="font-mono text-[11px] font-bold text-sky-900 tracking-wider uppercase">GROSS OUTFLOW</span>
<span class="w-8 h-8 rounded-xl bg-white border border-sky-200 flex items-center justify-center text-sky-700">
<span class="material-symbols-outlined text-[18px]">payments</span>
</span>
</div>
<div class="mt-4">
<p class="text-xs font-medium text-sky-800">Gross Outflow Disbursed</p>
<p class="font-mono text-2xl font-bold text-sky-950 mt-0.5">$3,842.10</p>
<p class="text-xs text-sky-700 mt-2 font-medium">38 ledger transactions across bank &amp; cards</p>
</div>
</div>
<div class="p-5 rounded-2xl bg-macaron-mint border border-slate-200 flex flex-col justify-between">
<div class="flex items-center justify-between">
<span class="font-mono text-[11px] font-bold text-emerald-900 tracking-wider uppercase">TRUE CONSUMPTION</span>
<span class="w-8 h-8 rounded-xl bg-white border border-emerald-200 flex items-center justify-center text-primary">
<span class="material-symbols-outlined text-[18px]">person_check</span>
</span>
</div>
<div class="mt-4">
<p class="text-xs font-medium text-emerald-800">True Personal Consumption</p>
<p class="font-mono text-2xl font-bold text-emerald-950 mt-0.5">$1,420.50</p>
<p class="text-xs text-emerald-700 mt-2 font-medium">36.9% real living burn post-split</p>
</div>
</div>
<div class="p-5 rounded-2xl bg-macaron-coral border border-slate-200 flex flex-col justify-between">
<div class="flex items-center justify-between">
<span class="font-mono text-[11px] font-bold text-rose-900 tracking-wider uppercase">PEER FLOAT</span>
<span class="w-8 h-8 rounded-xl bg-white border border-rose-200 flex items-center justify-center text-tertiary">
<span class="material-symbols-outlined text-[18px]">handshake</span>
</span>
</div>
<div class="mt-4">
<p class="text-xs font-medium text-rose-800">Temporary Peer Float</p>
<p class="font-mono text-2xl font-bold text-rose-950 mt-0.5">$2,421.60</p>
<p class="text-xs text-rose-700 mt-2 font-medium">Recouped $2,365.60 • <span class="font-bold text-rose-900">$56.00 pending</span></p>
</div>
</div>
<div class="p-5 rounded-2xl bg-macaron-butter border border-slate-200 flex flex-col justify-between">
<div class="flex items-center justify-between">
<span class="font-mono text-[11px] font-bold text-amber-900 tracking-wider uppercase">NETTING EFFICIENCY</span>
<span class="w-8 h-8 rounded-xl bg-white border border-amber-200 flex items-center justify-center text-amber-700">
<span class="material-symbols-outlined text-[18px]">savings</span>
</span>
</div>
<div class="mt-4">
<p class="text-xs font-medium text-amber-800">Avoided Transfer Overhead</p>
<p class="font-mono text-2xl font-bold text-amber-950 mt-0.5">$18.50</p>
<p class="text-xs text-amber-700 mt-2 font-medium">100% circular debt loops averted</p>
</div>
</div>
</div>
</section>
<div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
<div class="lg:col-span-7 flex flex-col gap-6">
<div class="p-6 rounded-2xl bg-surface-container-lowest border border-slate-200">
<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
<div>
<div class="flex items-center gap-2">
<h3 class="text-base font-bold text-on-surface">Dual Trajectory Weekly Cadence</h3>
<span class="px-2 py-0.5 rounded-full bg-macaron-blue border border-sky-200 text-sky-800 font-mono text-[10px] font-bold">OCTOBER W1-W4</span>
</div>
<p class="text-xs text-on-surface-variant">Fronted Gross Outlay vs. Net Individual Living Burn</p>
</div>
<div class="flex items-center gap-3 text-xs">
<span class="flex items-center gap-1.5 font-medium text-on-surface">
<span class="w-2.5 h-2.5 rounded-full bg-secondary"></span> Gross Fronted Cash
              </span>
<span class="flex items-center gap-1.5 font-medium text-primary">
<span class="w-2.5 h-2.5 rounded-full bg-primary-container"></span> Net Personal Burn
              </span>
</div>
</div>
<div class="p-4 rounded-xl bg-macaron-blue/40 border border-slate-200">
<svg class="w-full h-44" fill="none" viewbox="0 0 600 170" xmlns="http://www.w3.org/2000/svg">
<line stroke="#cbd5e1" stroke-dasharray="4 4" stroke-width="1" x1="40" x2="580" y1="20" y2="20"></line>
<line stroke="#cbd5e1" stroke-dasharray="4 4" stroke-width="1" x1="40" x2="580" y1="65" y2="65"></line>
<line stroke="#cbd5e1" stroke-dasharray="4 4" stroke-width="1" x1="40" x2="580" y1="110" y2="110"></line>
<line stroke="#94a3b8" stroke-width="1" x1="40" x2="580" y1="145" y2="145"></line>
<text fill="#64748b" font-family="Inter" font-size="10" font-weight="600" x="8" y="24">$1.2k</text>
<text fill="#64748b" font-family="Inter" font-size="10" font-weight="600" x="8" y="69">$800</text>
<text fill="#64748b" font-family="Inter" font-size="10" font-weight="600" x="8" y="114">$400</text>
<text fill="#64748b" font-family="Inter" font-size="10" font-weight="600" x="18" y="148">$0</text>
<polyline fill="none" points="100,108 240,24 380,90 520,77" stroke="#4648d4" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5"></polyline>
<polyline fill="none" points="100,128 240,105 380,114 520,113" stroke="#006c49" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5"></polyline>
<circle cx="100" cy="108" fill="#ffffff" r="4" stroke="#4648d4" stroke-width="2"></circle>
<circle cx="240" cy="24" fill="#ffffff" r="5" stroke="#4648d4" stroke-width="2.5"></circle>
<circle cx="380" cy="90" fill="#ffffff" r="4" stroke="#4648d4" stroke-width="2"></circle>
<circle cx="520" cy="77" fill="#ffffff" r="4" stroke="#4648d4" stroke-width="2"></circle>
<rect fill="#ffe4e6" height="16" rx="4" stroke="#f43f5e" stroke-width="1" width="110" x="185" y="6"></rect>
<text fill="#881337" font-family="Inter" font-size="9" font-weight="700" text-anchor="middle" x="240" y="18">Tahoe Surge: $1,150</text>
<circle cx="100" cy="128" fill="#ffffff" r="4" stroke="#006c49" stroke-width="2"></circle>
<circle cx="240" cy="105" fill="#ffffff" r="4" stroke="#006c49" stroke-width="2"></circle>
<circle cx="380" cy="114" fill="#ffffff" r="4" stroke="#006c49" stroke-width="2"></circle>
<circle cx="520" cy="113" fill="#ffffff" r="4" stroke="#006c49" stroke-width="2"></circle>
<text fill="#475569" font-family="Plus Jakarta Sans" font-size="11" font-weight="600" text-anchor="middle" x="100" y="162">Week 1 ($420)</text>
<text fill="#475569" font-family="Plus Jakarta Sans" font-size="11" font-weight="700" text-anchor="middle" x="240" y="162">Week 2 ($1,150)</text>
<text fill="#475569" font-family="Plus Jakarta Sans" font-size="11" font-weight="600" text-anchor="middle" x="380" y="162">Week 3 ($580)</text>
<text fill="#475569" font-family="Plus Jakarta Sans" font-size="11" font-weight="600" text-anchor="middle" x="520" y="162">Week 4 ($690)</text>
</svg>
</div>
<div class="mt-3 flex items-center justify-between text-xs text-on-surface-variant font-medium">
<span>Largest peer fronted spike: <strong>Week 2 (Tahoe Chalet)</strong></span>
<span class="text-primary font-bold">Consolidated net monthly delta: +$56.00</span>
</div>
</div>
<div class="p-6 rounded-2xl bg-surface-container-lowest border border-slate-200">
<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
<div>
<h3 class="text-base font-bold text-on-surface">Granular Individual Ledger</h3>
<p class="text-xs text-on-surface-variant">Reconciled personal line items &amp; fronted float status</p>
</div>
<div class="inline-flex p-1 rounded-xl bg-surface-container-low border border-slate-200 text-xs font-semibold">
<button class="px-2.5 py-1 rounded-lg bg-surface-container-lowest text-on-surface border border-slate-200 shadow-sm">All (18)</button>
<button class="px-2.5 py-1 rounded-lg text-on-surface-variant hover:text-on-surface">Shared Splits (12)</button>
<button class="px-2.5 py-1 rounded-lg text-on-surface-variant hover:text-on-surface">Pure Solo (6)</button>
</div>
</div>
<div class="overflow-x-auto -mx-6 px-6">
<table class="w-full text-left border-collapse min-w-[580px]">
<thead>
<tr class="border-b border-slate-200 font-mono text-[11px] text-on-surface-variant uppercase tracking-wider">
<th class="py-2.5 font-bold">Transaction &amp; Circle</th>
<th class="py-2.5 font-bold">Category</th>
<th class="py-2.5 font-bold text-right">Gross</th>
<th class="py-2.5 font-bold text-right">Your Share</th>
<th class="py-2.5 font-bold pl-4">Float Status / Counterparty</th>
<th class="py-2.5 font-bold text-right">Audit</th>
</tr>
</thead>
<tbody class="divide-y divide-slate-100 text-xs">
<tr class="hover:bg-slate-50/70 transition-colors">
<td class="py-3 pr-2">
<p class="font-bold text-on-surface">Tahoe Chalet Deposit</p>
<p class="text-[11px] text-on-surface-variant">Tahoe Ski Weekend</p>
</td>
<td class="py-3">
<span class="px-2 py-0.5 rounded-lg bg-macaron-blue border border-sky-200 text-sky-800 font-medium text-[11px]">Lodging</span>
</td>
<td class="py-3 text-right font-mono font-medium text-on-surface">$680.00</td>
<td class="py-3 text-right">
<p class="font-mono font-bold text-on-surface">$85.00</p>
<p class="text-[10px] text-on-surface-variant">1/8 share</p>
</td>
<td class="py-3 pl-4">
<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-macaron-mint border border-emerald-200 text-primary font-medium text-[11px]">
<span class="material-symbols-outlined text-[12px]">check</span>
                      $595 Recouped (100%)
                    </span>
</td>
<td class="py-3 text-right">
<span class="px-2 py-0.5 rounded bg-surface-container-low border border-slate-200 text-[10px] font-mono text-on-surface-variant font-bold">OCR Verified</span>
</td>
</tr>
<tr class="hover:bg-slate-50/70 transition-colors">
<td class="py-3 pr-2">
<p class="font-bold text-on-surface">Brooklyn Loft Rent</p>
<p class="text-[11px] text-on-surface-variant">Brooklyn Loft #4B</p>
</td>
<td class="py-3">
<span class="px-2 py-0.5 rounded-lg bg-macaron-lavender border border-purple-200 text-secondary font-medium text-[11px]">Fixed Housing</span>
</td>
<td class="py-3 text-right font-mono font-medium text-on-surface">$3,000.00</td>
<td class="py-3 text-right">
<p class="font-mono font-bold text-on-surface">$750.00</p>
<p class="text-[10px] text-on-surface-variant">1/4 share</p>
</td>
<td class="py-3 pl-4">
<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-surface-container-low text-on-surface-variant font-medium text-[11px]">
                      Fronted $0 (Direct Roommate Autopay)
                    </span>
</td>
<td class="py-3 text-right">
<span class="px-2 py-0.5 rounded bg-surface-container-low border border-slate-200 text-[10px] font-mono text-on-surface-variant font-bold">Synced</span>
</td>
</tr>
<tr class="hover:bg-slate-50/70 transition-colors bg-macaron-coral/20">
<td class="py-3 pr-2">
<p class="font-bold text-on-surface">Trader Joe's Restock</p>
<p class="text-[11px] text-on-surface-variant">Flatbush Pod</p>
</td>
<td class="py-3">
<span class="px-2 py-0.5 rounded-lg bg-macaron-butter border border-amber-200 text-amber-900 font-medium text-[11px]">Groceries</span>
</td>
<td class="py-3 text-right font-mono font-medium text-on-surface">$112.00</td>
<td class="py-3 text-right">
<p class="font-mono font-bold text-on-surface">$56.00</p>
<p class="text-[10px] text-on-surface-variant">50% share</p>
</td>
<td class="py-3 pl-4">
<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-macaron-coral border border-rose-200 text-tertiary font-bold text-[11px]">
<span class="material-symbols-outlined text-[12px]">schedule</span>
                      Fronted $56.00 (Sarah Lin)
                    </span>
</td>
<td class="py-3 text-right">
<button class="px-2.5 py-1 rounded-lg bg-tertiary text-white font-semibold text-[11px] hover:bg-rose-700 transition-colors">Reconcile</button>
</td>
</tr>
<tr class="hover:bg-slate-50/70 transition-colors">
<td class="py-3 pr-2">
<p class="font-bold text-on-surface">Sweetgreen Salad</p>
<p class="text-[11px] text-on-surface-variant">Solo Lunch</p>
</td>
<td class="py-3">
<span class="px-2 py-0.5 rounded-lg bg-macaron-mint border border-emerald-200 text-primary font-medium text-[11px]">Dining</span>
</td>
<td class="py-3 text-right font-mono font-medium text-on-surface">$18.50</td>
<td class="py-3 text-right">
<p class="font-mono font-bold text-on-surface">$18.50</p>
<p class="text-[10px] text-on-surface-variant">100% solo</p>
</td>
<td class="py-3 pl-4">
<span class="text-on-surface-variant text-[11px]">Pure Personal</span>
</td>
<td class="py-3 text-right">
<span class="px-2 py-0.5 rounded bg-surface-container-low border border-slate-200 text-[10px] font-mono text-on-surface-variant font-bold">Card Verified</span>
</td>
</tr>
<tr class="hover:bg-slate-50/70 transition-colors">
<td class="py-3 pr-2">
<p class="font-bold text-on-surface">MTA 30-Day Unlimited</p>
<p class="text-[11px] text-on-surface-variant">Personal Transit</p>
</td>
<td class="py-3">
<span class="px-2 py-0.5 rounded-lg bg-macaron-blue border border-sky-200 text-sky-800 font-medium text-[11px]">Transit</span>
</td>
<td class="py-3 text-right font-mono font-medium text-on-surface">$132.00</td>
<td class="py-3 text-right">
<p class="font-mono font-bold text-on-surface">$132.00</p>
<p class="text-[10px] text-on-surface-variant">100% solo</p>
</td>
<td class="py-3 pl-4">
<span class="text-on-surface-variant text-[11px]">Pure Personal</span>
</td>
<td class="py-3 text-right">
<span class="px-2 py-0.5 rounded bg-surface-container-low border border-slate-200 text-[10px] font-mono text-on-surface-variant font-bold">Receipt Stored</span>
</td>
</tr>
</tbody>
</table>
</div>
</div>
<div class="p-6 rounded-2xl bg-macaron-mint border border-emerald-200">
<div class="flex items-start justify-between gap-3">
<div class="flex items-start gap-3">
<div class="w-10 h-10 rounded-xl bg-white border border-emerald-200 flex items-center justify-center text-primary shrink-0">
<span class="material-symbols-outlined text-[22px]">sync_alt</span>
</div>
<div>
<div class="flex items-center gap-2">
<span class="px-2 py-0.5 rounded-md bg-white border border-emerald-300 font-mono text-[10px] font-bold text-primary uppercase">Direct Reciprocal Offset</span>
<span class="text-xs text-emerald-800 font-semibold">Active Netting Node</span>
</div>
<h4 class="text-sm font-bold text-emerald-950 mt-1">
                  Sarah Lin owes you $56.00 from groceries, while you owe Sarah $0.00
                </h4>
<p class="text-xs text-emerald-900 mt-1">
                  Net settlement skew: <strong class="text-emerald-950 font-bold">+$56.00 in your favor</strong>. Internal netting prevents redundant double payment requests.
                </p>
</div>
</div>
</div>
<div class="mt-4 pt-4 border-t border-emerald-200 flex flex-col sm:flex-row items-center justify-between gap-3">
<div class="flex items-center gap-2 text-xs text-emerald-800">
<span class="material-symbols-outlined text-[16px]">verified</span>
<span>Zero-fee peer netting protocol engaged</span>
</div>
<button class="w-full sm:w-auto px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold hover:bg-emerald-800 transition-colors shadow-sm flex items-center justify-center gap-1.5">
<span>Execute 1-Tap Netting Request</span>
<span class="material-symbols-outlined text-[15px]">send</span>
</button>
</div>
</div>
</div>
<div class="lg:col-span-5 flex flex-col gap-6">
<div class="p-6 rounded-2xl bg-surface-container-lowest border border-slate-200">
<div class="flex items-center justify-between mb-4">
<div>
<h3 class="text-base font-bold text-on-surface">Efficiency &amp; Equity Index</h3>
<p class="text-xs text-on-surface-variant">Solvency cadence &amp; parity metrics</p>
</div>
<span class="w-8 h-8 rounded-xl bg-macaron-butter border border-amber-200 flex items-center justify-center text-amber-900">
<span class="material-symbols-outlined text-[18px]">equalizer</span>
</span>
</div>
<div class="space-y-3">
<div class="p-3 rounded-xl bg-macaron-mint/60 border border-emerald-200">
<div class="flex items-center justify-between text-xs mb-1">
<span class="font-semibold text-emerald-950">Consumption Discipline</span>
<span class="font-mono font-bold text-primary">9.6 / 10</span>
</div>
<div class="w-full h-2 rounded-full bg-emerald-100 overflow-hidden">
<div class="h-full bg-primary rounded-full" style="width: 96%"></div>
</div>
<p class="text-[11px] text-emerald-800 mt-1">Sticking to predetermined personal budget ceilings</p>
</div>
<div class="p-3 rounded-xl bg-macaron-blue/60 border border-sky-200">
<div class="flex items-center justify-between text-xs mb-1">
<span class="font-semibold text-sky-950">Reimbursement Latency</span>
<span class="font-mono font-bold text-sky-800">1.4 days avg</span>
</div>
<div class="w-full h-2 rounded-full bg-sky-100 overflow-hidden">
<div class="h-full bg-sky-600 rounded-full" style="width: 88%"></div>
</div>
<p class="text-[11px] text-sky-800 mt-1">Peers settle back 3.2x faster than national peer average</p>
</div>
<div class="p-3 rounded-xl bg-macaron-lavender/60 border border-purple-200">
<div class="flex items-center justify-between text-xs mb-1">
<span class="font-semibold text-purple-950">Fair-Share Compliance</span>
<span class="font-mono font-bold text-secondary">99.8%</span>
</div>
<div class="w-full h-2 rounded-full bg-purple-100 overflow-hidden">
<div class="h-full bg-secondary rounded-full" style="width: 99.8%"></div>
</div>
<p class="text-[11px] text-purple-800 mt-1">Exact split-ratio parity with shared loft and trips</p>
</div>
</div>
<div class="mt-4 p-3.5 rounded-xl bg-macaron-butter border border-amber-200 flex items-center justify-between gap-3">
<div class="flex items-center gap-2">
<span class="material-symbols-outlined text-amber-800 text-[20px]">celebration</span>
<div>
<p class="text-xs font-bold text-amber-950">Communal Arbitrage Savings</p>
<p class="text-[11px] text-amber-800">vs. Solo Brooklyn apartment rent &amp; bills</p>
</div>
</div>
<span class="font-mono font-bold text-sm text-amber-950">+$410.00/mo</span>
</div>
</div>
<div class="p-6 rounded-2xl bg-surface-container-lowest border border-slate-200">
<div class="flex items-center justify-between mb-4">
<div>
<h3 class="text-base font-bold text-on-surface">Bilateral Peer Exposure</h3>
<p class="text-xs text-on-surface-variant">Current net counterparty balances</p>
</div>
<span class="w-8 h-8 rounded-xl bg-surface-container-low border border-slate-200 flex items-center justify-center text-on-surface-variant">
<span class="material-symbols-outlined text-[18px]">group</span>
</span>
</div>
<div class="space-y-3">
<div class="p-3.5 rounded-xl bg-macaron-coral/50 border border-rose-200 flex flex-col gap-2">
<div class="flex items-start justify-between">
<div class="flex items-center gap-2.5">
<div class="w-9 h-9 rounded-full bg-rose-200 border border-rose-300 flex items-center justify-center font-bold text-xs text-rose-900">
                    SL
                  </div>
<div>
<h5 class="text-xs font-bold text-on-surface">Sarah Lin</h5>
<p class="text-[11px] text-on-surface-variant">Flatbush Loft • Roommate</p>
</div>
</div>
<span class="px-2 py-0.5 rounded-full bg-tertiary text-white font-mono text-[10px] font-bold">
                  $56.00 PENDING
                </span>
</div>
<div class="flex items-center justify-between text-[11px] text-rose-900 pt-1">
<span>Avg payback: <strong>14m lightning</strong></span>
<button class="px-2.5 py-1 rounded-lg bg-surface-container-lowest border border-rose-300 text-rose-900 font-bold hover:bg-rose-100 transition-colors">
                  Nudge Sarah
                </button>
</div>
</div>
<div class="p-3.5 rounded-xl bg-surface-container-low border border-slate-200 flex items-center justify-between">
<div class="flex items-center gap-2.5">
<div class="w-9 h-9 rounded-full bg-macaron-blue border border-sky-200 flex items-center justify-center font-bold text-xs text-sky-900">
                  MV
                </div>
<div>
<h5 class="text-xs font-bold text-on-surface">Marcus Vance</h5>
<p class="text-[11px] text-on-surface-variant">Tahoe Trip • 100% on-time record</p>
</div>
</div>
<div class="text-right">
<span class="font-mono text-xs font-bold text-emerald-700 bg-macaron-mint px-2 py-0.5 rounded-md border border-emerald-200">$0.00</span>
<p class="text-[10px] text-on-surface-variant mt-0.5">Squared Up</p>
</div>
</div>
<div class="p-3.5 rounded-xl bg-surface-container-low border border-slate-200 flex items-center justify-between">
<div class="flex items-center gap-2.5">
<div class="w-9 h-9 rounded-full bg-macaron-lavender border border-purple-200 flex items-center justify-center font-bold text-xs text-purple-900">
                  JW
                </div>
<div>
<h5 class="text-xs font-bold text-on-surface">Jason Wu</h5>
<p class="text-[11px] text-on-surface-variant">Dinner Club • Settled 3 days ago</p>
</div>
</div>
<div class="text-right">
<span class="font-mono text-xs font-bold text-slate-700 bg-surface-container-lowest px-2 py-0.5 rounded-md border border-slate-200">$0.00</span>
<p class="text-[10px] text-on-surface-variant mt-0.5">Zero Float</p>
</div>
</div>
</div>
</div>
<div class="p-6 rounded-2xl bg-surface-container-lowest border border-slate-200 space-y-4">
<div class="p-4 rounded-xl bg-macaron-mint/60 border border-emerald-200">
<div class="flex items-center gap-2 mb-2">
<span class="material-symbols-outlined text-[18px] text-primary">gavel</span>
<span class="font-mono text-[11px] font-bold text-primary uppercase">IRS SAFE HARBOR EXEMPTION TERMINAL</span>
</div>
<p class="text-xs text-emerald-950 font-semibold">
              Treas. Reg. § 1.6041-1 Legal Pass-Through Protected
            </p>
<p class="text-[11px] text-emerald-900 mt-1 leading-relaxed">
              All peer reimbursements qualify as pure pass-through expense sharing with <strong class="font-bold">$0.00 commercial profit</strong>. Pre-cleared from Form 1099-K reporting thresholds.
            </p>
</div>
<div class="p-4 rounded-xl bg-surface-container-low border border-slate-200">
<div class="flex items-center justify-between mb-2">
<span class="font-mono text-[10px] text-on-surface-variant uppercase tracking-wider font-bold">MERKLE LEDGER ROOT</span>
<span class="inline-flex items-center gap-1 font-mono text-[10px] text-primary font-bold">
<span class="w-1.5 h-1.5 rounded-full bg-primary"></span> Consensus Verified
              </span>
</div>
<div class="bg-surface-container-lowest p-2 rounded-lg border border-slate-200 font-mono text-[11px] text-on-surface-variant break-all select-all">
              0x8f2a74c2e6429b9e1189ac391bb740...
            </div>
<button class="w-full mt-3 py-2.5 px-4 rounded-xl bg-macaron-lavender border border-purple-200 text-xs font-bold text-secondary hover:bg-purple-100 transition-colors flex items-center justify-center gap-2">
<span class="material-symbols-outlined text-[16px]">picture_as_pdf</span>
<span>Download Individual CPA Binder</span>
</button>
</div>
</div>
</div>
</div>
</main>
<footer class="w-full bg-surface-container-lowest border-t border-slate-200 mt-8">
<div class="max-w-7xl mx-auto px-4 md:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-4">
<div class="flex items-center gap-2">
<span class="w-2.5 h-2.5 rounded-full bg-primary-container"></span>
<span class="text-xs text-on-surface-variant">© 2024 Tabsy Inc. One tab. All sorted.</span>
</div>
<div class="flex flex-wrap items-center gap-4 text-xs text-on-surface-variant">
<a class="hover:text-on-surface transition-colors" href="#">Privacy</a>
<a class="hover:text-on-surface transition-colors" href="#">Terms</a>
<a class="hover:text-on-surface transition-colors" href="#">Safe Harbor § 1.6041</a>
<a class="hover:text-on-surface transition-colors" href="#">Support &amp; Audit Desk</a>
</div>
</div>
</footer>
`;

export default function IndividualSpending() {
  return <div dangerouslySetInnerHTML={{ __html: html }} />;
}
