const html = `
<header class="fixed top-0 left-0 w-full z-50 bg-surface/90 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]"><div class="h-16 max-w-[1280px] mx-auto px-space-md lg:px-margin-desktop flex items-center justify-between gap-space-lg"><div class="flex items-center gap-space-lg"><div class="flex items-center gap-space-sm"><div class="w-8 h-8 rounded-lg bg-primary-container flex items-center justify-center text-on-primary font-headline-sm font-bold">T</div><span class="font-headline-sm text-headline-sm text-on-surface tracking-tight">Tabsy</span></div><button class="hidden sm:flex items-center gap-space-sm px-space-md py-space-xs rounded-full bg-surface-container-low text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors" type="button"><span class="material-symbols-outlined text-[18px]">search</span><span class="font-body-sm text-body-sm">Search tabs, groups, or exports...</span><kbd class="px-space-xs py-0.5 rounded bg-surface-container text-on-surface-variant font-label-caps text-label-caps">⌘K</kbd></button></div><div class="flex items-center gap-space-md"><button class="sm:hidden flex items-center justify-center w-8 h-8 rounded-full bg-surface-container-low text-on-surface-variant hover:text-on-surface" type="button"><span class="material-symbols-outlined text-[20px]">search</span></button><button class="flex items-center justify-center w-8 h-8 rounded-full bg-surface-container-low text-on-surface-variant hover:text-on-surface" type="button"><span class="material-symbols-outlined text-[20px]">notifications</span></button><div class="w-8 h-8 rounded-full bg-primary flex items-center justify-center"><span class="material-symbols-outlined text-on-primary text-[18px]">person</span></div></div></div><div class="max-w-[1280px] mx-auto px-space-md lg:px-margin-desktop overflow-x-auto"><nav class="flex items-center gap-space-xs min-w-max py-1" data-active-classes="text-primary font-semibold border-b-2 border-primary bg-primary-container/10"><a class="px-space-md py-space-sm rounded-lg font-body-md text-body-md text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors" data-path="dashboard" href="#">Dashboard</a><a class="px-space-md py-space-sm rounded-lg font-body-md text-body-md text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors" data-path="groups" href="#">Groups</a><a class="px-space-md py-space-sm rounded-lg font-body-md text-body-md text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors" data-path="expenses" href="#">Expenses</a><a aria-current="page" class="px-space-md py-space-sm rounded-lg transition-colors text-primary font-semibold border-b-2 border-primary bg-primary-container/10" data-path="analytics" href="#">Analytics</a><a class="px-space-md py-space-sm rounded-lg font-body-md text-body-md text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors" data-path="friends" href="#">Friends</a><a class="px-space-md py-space-sm rounded-lg font-body-md text-body-md text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors" data-path="balances" href="#">Balances</a><a class="px-space-md py-space-sm rounded-lg font-body-md text-body-md text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors" data-path="activity" href="#">Activity</a><a class="px-space-md py-space-sm rounded-lg font-body-md text-body-md text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors" data-path="settings" href="#">Settings</a></nav></div></header><main class="w-full pt-28 bg-surface min-h-screen"><div class="flex flex-col w-full">
<div class="relative w-full overflow-hidden">
<div class="max-w-[1280px] mx-auto px-space-md lg:px-margin-desktop py-space-md">
<div class="flex flex-wrap items-center justify-between gap-space-md bg-surface-container-lowest rounded-xl p-space-md shadow-sm">
<div class="flex items-center gap-space-sm min-w-0">
<div class="w-10 h-10 rounded-lg bg-surface-container-high flex items-center justify-center text-primary flex-shrink-0">
<span class="material-symbols-outlined text-[22px]">analytics</span>
</div>
<div class="flex flex-col min-w-0">
<div class="flex items-center gap-2">
<span class="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-wider">Tabsy Ledger Studio</span>
<span class="w-1.5 h-1.5 rounded-full bg-primary-container"></span>
<span class="font-label-caps text-label-caps text-primary font-bold">V4.8 Stable</span>
</div>
<div class="flex items-center gap-space-xs truncate">
<span class="font-body-md text-body-md text-on-surface-variant">Analytics</span>
<span class="material-symbols-outlined text-[16px] text-outline">chevron_right</span>
<span class="font-headline-sm text-headline-sm text-on-surface truncate">Custom Report Builder &amp; Data Exporter</span>
</div>
</div>
</div>
<div class="flex items-center gap-space-sm">
<button class="flex items-center gap-1.5 px-space-md py-2 rounded-lg bg-surface-container text-on-surface font-body-sm text-body-sm hover:bg-surface-container-high transition-colors" id="copyManifestBtn" type="button">
<span class="material-symbols-outlined text-[18px]">share</span>
<span>Share Manifest Link</span>
</button>
<div class="h-6 w-[1px] bg-surface-container-high mx-1"></div>
<div class="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary-container/15 text-on-primary-container font-label-caps text-label-caps">
<span class="w-2 h-2 rounded-full bg-primary-container animate-pulse"></span>
<span>Ledger Synced Live</span>
</div>
</div>
</div>
</div>
<div class="max-w-[1280px] mx-auto px-space-md lg:px-margin-desktop pb-space-xl">
<div class="grid grid-cols-1 lg:grid-cols-12 gap-gutter-desktop items-start">
<div class="lg:col-span-3 flex flex-col gap-space-md min-w-0">
<div class="bg-surface-container-lowest rounded-xl p-space-md shadow-sm">
<div class="flex items-center justify-between mb-space-sm">
<span class="font-label-caps text-label-caps text-on-surface-variant uppercase">Dossier Composition</span>
<span class="font-body-sm text-body-sm text-primary font-bold">48 Line Items</span>
</div>
<div class="relative flex items-center justify-center my-space-sm">
<svg class="w-36 h-36 transform -rotate-90" viewbox="0 0 120 120">
<circle cx="60" cy="60" fill="none" r="45" stroke="#10b981" stroke-dasharray="113 283" stroke-dashoffset="0" stroke-width="12"></circle>
<circle cx="60" cy="60" fill="none" r="45" stroke="#6063ee" stroke-dasharray="85 283" stroke-dashoffset="-113" stroke-width="12"></circle>
<circle cx="60" cy="60" fill="none" r="45" stroke="#ff7886" stroke-dasharray="51 283" stroke-dashoffset="-198" stroke-width="12"></circle>
<circle cx="60" cy="60" fill="none" r="45" stroke="#c0c1ff" stroke-dasharray="34 283" stroke-dashoffset="-249" stroke-width="12"></circle>
</svg>
<div class="absolute inset-0 flex flex-col items-center justify-center text-center">
<span class="font-numeric-balance-md text-numeric-balance-md text-on-surface">$2,842</span>
<span class="font-label-caps text-[10px] text-on-surface-variant uppercase">Audited</span>
</div>
</div>
<div class="grid grid-cols-2 gap-2 mt-space-xs font-body-sm text-body-sm">
<div class="flex items-center gap-1.5 p-1.5 rounded-lg bg-surface-container-low">
<span class="w-2.5 h-2.5 rounded-full bg-primary-container"></span>
<span class="text-on-surface truncate">Dining 40%</span>
</div>
<div class="flex items-center gap-1.5 p-1.5 rounded-lg bg-surface-container-low">
<span class="w-2.5 h-2.5 rounded-full bg-secondary-container"></span>
<span class="text-on-surface truncate">Lodging 30%</span>
</div>
<div class="flex items-center gap-1.5 p-1.5 rounded-lg bg-surface-container-low">
<span class="w-2.5 h-2.5 rounded-full bg-tertiary-container"></span>
<span class="text-on-surface truncate">Transit 18%</span>
</div>
<div class="flex items-center gap-1.5 p-1.5 rounded-lg bg-surface-container-low">
<span class="w-2.5 h-2.5 rounded-full bg-secondary-fixed-dim"></span>
<span class="text-on-surface truncate">Utils 12%</span>
</div>
</div>
</div>
<div class="bg-surface-container-lowest rounded-xl p-space-md shadow-sm">
<div class="flex items-center justify-between mb-space-sm">
<span class="font-label-caps text-label-caps text-on-surface-variant uppercase">Scope Target Circle</span>
<span class="font-label-caps text-label-caps text-on-surface-variant">1 Active</span>
</div>
<div class="flex flex-col gap-1.5" id="scopeSelector">
<label class="group flex items-center justify-between p-2 rounded-lg cursor-pointer hover:bg-surface-container-low transition-colors">
<div class="flex items-center gap-2 min-w-0">
<input class="accent-primary w-4 h-4 cursor-pointer" name="scope_circle" type="radio" value="consolidated"/>
<div class="flex flex-col truncate">
<span class="font-title-md text-body-md text-on-surface truncate">Consolidated Lifetime</span>
<span class="font-body-sm text-[11px] text-on-surface-variant">6 Connected Circles</span>
</div>
</div>
<span class="font-numeric-balance-md text-body-sm text-on-surface-variant">$19.4k</span>
</label>
<label class="flex items-center justify-between p-2 rounded-lg bg-surface-container cursor-pointer transition-colors">
<div class="flex items-center gap-2 min-w-0">
<input checked="" class="accent-primary w-4 h-4 cursor-pointer" name="scope_circle" type="radio" value="tahoe"/>
<div class="flex flex-col truncate">
<span class="font-title-md text-body-md text-primary font-bold truncate">Tahoe Ski Weekend ❄️</span>
<span class="font-body-sm text-[11px] text-on-surface-variant">8 Members • 18 Slips</span>
</div>
</div>
<span class="px-2 py-0.5 rounded-full bg-primary-container text-on-primary font-label-caps text-[10px]">Active</span>
</label>
<label class="group flex items-center justify-between p-2 rounded-lg cursor-pointer hover:bg-surface-container-low transition-colors">
<div class="flex items-center gap-2 min-w-0">
<input class="accent-primary w-4 h-4 cursor-pointer" name="scope_circle" type="radio" value="brooklyn"/>
<div class="flex flex-col truncate">
<span class="font-title-md text-body-md text-on-surface truncate">Brooklyn Loft #4B</span>
<span class="font-body-sm text-[11px] text-on-surface-variant">3 Members • Ongoing</span>
</div>
</div>
<span class="font-numeric-balance-md text-body-sm text-on-surface-variant">$3,420</span>
</label>
<label class="group flex items-center justify-between p-2 rounded-lg cursor-pointer hover:bg-surface-container-low transition-colors">
<div class="flex items-center gap-2 min-w-0">
<input class="accent-primary w-4 h-4 cursor-pointer" name="scope_circle" type="radio" value="dinner"/>
<div class="flex flex-col truncate">
<span class="font-title-md text-body-md text-on-surface truncate">Friday Dinner Club</span>
<span class="font-body-sm text-[11px] text-on-surface-variant">12 Members • Weekly</span>
</div>
</div>
<span class="font-numeric-balance-md text-body-sm text-on-surface-variant">$890</span>
</label>
<label class="group flex items-center justify-between p-2 rounded-lg cursor-pointer hover:bg-surface-container-low transition-colors">
<div class="flex items-center gap-2 min-w-0">
<input class="accent-primary w-4 h-4 cursor-pointer" name="scope_circle" type="radio" value="custom"/>
<div class="flex flex-col truncate">
<span class="font-title-md text-body-md text-on-surface truncate">Custom Circle Filter</span>
<span class="font-body-sm text-[11px] text-on-surface-variant">Multi-tag boolean query</span>
</div>
</div>
<span class="material-symbols-outlined text-[16px] text-outline">tune</span>
</label>
</div>
</div>
<div class="bg-surface-container-lowest rounded-xl p-space-md shadow-sm">
<span class="font-label-caps text-label-caps text-on-surface-variant uppercase block mb-space-sm">Audit Presets</span>
<div class="flex flex-col gap-1.5 font-body-sm text-body-sm">
<button class="preset-pill text-left flex items-center justify-between p-2 rounded-lg bg-surface-container-low hover:bg-surface-container transition-colors" type="button">
<div class="flex items-center gap-2 truncate">
<span class="material-symbols-outlined text-[18px] text-secondary">receipt_long</span>
<span class="truncate">Tax Year 2025 Form 1099-K Pack</span>
</div>
<span class="material-symbols-outlined text-[16px] text-outline">arrow_forward</span>
</button>
<button class="preset-pill text-left flex items-center justify-between p-2 rounded-lg bg-surface-container-low hover:bg-surface-container transition-colors" type="button">
<div class="flex items-center gap-2 truncate">
<span class="material-symbols-outlined text-[18px] text-primary">apartment</span>
<span class="truncate">Monthly Roommate Split Manifest</span>
</div>
<span class="material-symbols-outlined text-[16px] text-outline">arrow_forward</span>
</button>
<button class="preset-pill text-left flex items-center justify-between p-2 rounded-lg bg-surface-container text-on-surface font-semibold hover:bg-surface-container-high transition-colors" type="button">
<div class="flex items-center gap-2 truncate">
<span class="material-symbols-outlined text-[18px] text-primary">hiking</span>
<span class="truncate">Trip Audit &amp; Reimbursement</span>
</div>
<span class="w-1.5 h-1.5 rounded-full bg-primary-container"></span>
</button>
<button class="preset-pill text-left flex items-center justify-between p-2 rounded-lg bg-surface-container-low hover:bg-surface-container transition-colors" type="button">
<div class="flex items-center gap-2 truncate">
<span class="material-symbols-outlined text-[18px] text-tertiary">hourglass_bottom</span>
<span class="truncate">Unsettled Floating Debts Only</span>
</div>
<span class="material-symbols-outlined text-[16px] text-outline">arrow_forward</span>
</button>
</div>
</div>
<div class="bg-surface-container-high rounded-xl p-space-md shadow-sm">
<div class="flex items-center gap-2 mb-space-xs">
<span class="material-symbols-outlined text-primary text-[20px]">verified</span>
<span class="font-title-md text-body-md text-on-surface">Audit Invariant Status</span>
</div>
<div class="flex flex-col gap-2 mt-2 font-body-sm text-body-sm">
<div class="flex items-center justify-between">
<span class="text-on-surface-variant">Mathematical Parity</span>
<span class="font-numeric-balance-md text-body-sm text-primary font-bold">100.00%</span>
</div>
<div class="w-full h-1.5 bg-surface-container rounded-full overflow-hidden">
<div class="w-full h-full bg-primary-container rounded-full"></div>
</div>
<div class="flex items-center justify-between text-[11px] text-on-surface-variant pt-1">
<span>Escrow Drift: $0.00</span>
<span>SHA-256 Verified</span>
</div>
</div>
</div>
</div>
<div class="lg:col-span-6 flex flex-col gap-space-md min-w-0">
<div class="flex items-center justify-between bg-surface-container-lowest rounded-xl p-space-md shadow-sm">
<div class="flex flex-col">
<h2 class="font-headline-sm text-headline-sm text-on-surface">Configure Report Schema</h2>
<span class="font-body-sm text-body-sm text-on-surface-variant">Customize matrix parameters, granularities, and verification hashes.</span>
</div>
<button class="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-surface-container text-on-surface font-body-sm text-body-sm hover:bg-surface-container-high transition-colors" id="resetBtn" type="button">
<span class="material-symbols-outlined text-[16px]">restart_alt</span>
<span>Reset</span>
</button>
</div>
<div class="bg-surface-container-lowest rounded-xl p-space-md shadow-sm">
<div class="flex items-center justify-between mb-space-sm">
<div class="flex items-center gap-2">
<span class="material-symbols-outlined text-secondary text-[20px]">calendar_month</span>
<span class="font-title-md text-title-md text-on-surface">Time Horizon &amp; Granularity</span>
</div>
<span class="px-2 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-caps text-label-caps">31 Days Audited</span>
</div>
<div class="grid grid-cols-5 gap-1.5 p-1 rounded-xl bg-surface-container-low font-body-sm text-body-sm">
<button class="time-pill py-1.5 rounded-lg bg-surface-container-lowest text-on-surface font-semibold shadow-xs text-center" type="button">Oct 2025</button>
<button class="time-pill py-1.5 rounded-lg text-on-surface-variant hover:text-on-surface text-center" type="button">Last 30d</button>
<button class="time-pill py-1.5 rounded-lg text-on-surface-variant hover:text-on-surface text-center" type="button">Q3 2025</button>
<button class="time-pill py-1.5 rounded-lg text-on-surface-variant hover:text-on-surface text-center" type="button">FY 2025</button>
<button class="time-pill py-1.5 rounded-lg text-on-surface-variant hover:text-on-surface text-center" type="button">Custom</button>
</div>
<div class="grid grid-cols-2 gap-space-sm mt-space-sm">
<div class="flex items-center gap-2 p-2.5 rounded-lg bg-surface-container-low">
<span class="material-symbols-outlined text-[18px] text-outline">flight_takeoff</span>
<div class="flex flex-col">
<span class="font-label-caps text-[10px] text-on-surface-variant uppercase">Start Date</span>
<span class="font-numeric-balance-md text-body-md text-on-surface">Oct 01, 2025</span>
</div>
</div>
<div class="flex items-center gap-2 p-2.5 rounded-lg bg-surface-container-low">
<span class="material-symbols-outlined text-[18px] text-outline">flight_land</span>
<div class="flex flex-col">
<span class="font-label-caps text-[10px] text-on-surface-variant uppercase">End Date</span>
<span class="font-numeric-balance-md text-body-md text-on-surface">Oct 31, 2025</span>
</div>
</div>
</div>
</div>
<div class="bg-surface-container-lowest rounded-xl p-space-md shadow-sm">
<div class="flex items-center justify-between mb-space-sm">
<div class="flex items-center gap-2">
<span class="material-symbols-outlined text-primary text-[20px]">layers</span>
<span class="font-title-md text-title-md text-on-surface">Output Format Target</span>
</div>
<span class="font-body-sm text-body-sm text-on-surface-variant">Select standard</span>
</div>
<div class="grid grid-cols-1 md:grid-cols-2 gap-space-sm" id="formatGrid">
<div class="format-card relative p-space-sm rounded-xl bg-surface-container cursor-pointer transition-all">
<div class="flex items-start justify-between">
<div class="w-9 h-9 rounded-lg bg-primary-container flex items-center justify-center text-on-primary">
<span class="material-symbols-outlined text-[20px]">picture_as_pdf</span>
</div>
<input checked="" class="accent-primary w-4 h-4 cursor-pointer mt-1" name="format_choice" type="radio" value="pdf"/>
</div>
<div class="mt-2.5">
<div class="flex items-center gap-1.5">
<span class="font-title-md text-body-md text-on-surface font-bold">PDF Visual Summary</span>
<span class="px-1.5 py-0.2 rounded bg-primary-container text-on-primary font-label-caps text-[9px]">Active</span>
</div>
<p class="font-body-sm text-body-sm text-on-surface-variant mt-1">Rendered charts, receipt mosaics, and participant balance breakdown sheets.</p>
</div>
</div>
<div class="format-card relative p-space-sm rounded-xl bg-surface-container-low hover:bg-surface-container cursor-pointer transition-all">
<div class="flex items-start justify-between">
<div class="w-9 h-9 rounded-lg bg-surface-container flex items-center justify-center text-secondary">
<span class="material-symbols-outlined text-[20px]">table_view</span>
</div>
<input class="accent-primary w-4 h-4 cursor-pointer mt-1" name="format_choice" type="radio" value="csv"/>
</div>
<div class="mt-2.5">
<span class="font-title-md text-body-md text-on-surface font-bold">CSV Raw Ledger</span>
<p class="font-body-sm text-body-sm text-on-surface-variant mt-1">Universal table format. Plaid, QuickBooks, and Splitwise compatible schema.</p>
</div>
</div>
<div class="format-card relative p-space-sm rounded-xl bg-surface-container-low hover:bg-surface-container cursor-pointer transition-all">
<div class="flex items-start justify-between">
<div class="w-9 h-9 rounded-lg bg-surface-container flex items-center justify-center text-primary">
<span class="material-symbols-outlined text-[20px]">grid_on</span>
</div>
<input class="accent-primary w-4 h-4 cursor-pointer mt-1" name="format_choice" type="radio" value="xlsx"/>
</div>
<div class="mt-2.5">
<span class="font-title-md text-body-md text-on-surface font-bold">Excel (.xlsx) Multi-Tab</span>
<p class="font-body-sm text-body-sm text-on-surface-variant mt-1">Pre-built pivot tables, dynamic settlement formulas, and macro scripts.</p>
</div>
</div>
<div class="format-card relative p-space-sm rounded-xl bg-surface-container-low hover:bg-surface-container cursor-pointer transition-all">
<div class="flex items-start justify-between">
<div class="w-9 h-9 rounded-lg bg-surface-container flex items-center justify-center text-tertiary">
<span class="material-symbols-outlined text-[20px]">terminal</span>
</div>
<input class="accent-primary w-4 h-4 cursor-pointer mt-1" name="format_choice" type="radio" value="json"/>
</div>
<div class="mt-2.5">
<span class="font-title-md text-body-md text-on-surface font-bold">Audit Merkle JSON</span>
<p class="font-body-sm text-body-sm text-on-surface-variant mt-1">Cryptographic hash tree with peer digital sign-offs for legal disputes.</p>
</div>
</div>
</div>
</div>
<div class="bg-surface-container-lowest rounded-xl p-space-md shadow-sm">
<span class="font-label-caps text-label-caps text-on-surface-variant uppercase block mb-space-sm">Modular Data Inclusions</span>
<div class="flex flex-col gap-2 font-body-sm text-body-sm">
<label class="flex items-center justify-between p-2 rounded-lg bg-surface-container-low cursor-pointer hover:bg-surface-container transition-colors">
<div class="flex items-center gap-space-sm">
<span class="material-symbols-outlined text-primary text-[20px]">document_scanner</span>
<div class="flex flex-col">
<span class="font-title-md text-body-md text-on-surface">Receipt Scans &amp; OCR Bounding Boxes</span>
<span class="text-on-surface-variant text-[11px]">Append 18 high-res scanned invoices with bounding box overlays</span>
</div>
</div>
<input checked="" class="w-5 h-5 accent-primary cursor-pointer" type="checkbox"/>
</label>
<label class="flex items-center justify-between p-2 rounded-lg bg-surface-container-low cursor-pointer hover:bg-surface-container transition-colors">
<div class="flex items-center gap-space-sm">
<span class="material-symbols-outlined text-secondary text-[20px]">groups</span>
<div class="flex flex-col">
<span class="font-title-md text-body-md text-on-surface">Individual Participant Ledger Balances</span>
<span class="text-on-surface-variant text-[11px]">Detailed debits, credits, and unsettled share ratios per friend</span>
</div>
</div>
<input checked="" class="w-5 h-5 accent-primary cursor-pointer" type="checkbox"/>
</label>
<label class="flex items-center justify-between p-2 rounded-lg bg-surface-container-low cursor-pointer hover:bg-surface-container transition-colors">
<div class="flex items-center gap-space-sm">
<span class="material-symbols-outlined text-tertiary text-[20px]">policy</span>
<div class="flex flex-col">
<span class="font-title-md text-body-md text-on-surface">IRS §1.6041-1 Peer Attestation Stamp</span>
<span class="text-on-surface-variant text-[11px]">Formal non-commercial reimbursement disclaimer for personal tax records</span>
</div>
</div>
<input checked="" class="w-5 h-5 accent-primary cursor-pointer" type="checkbox"/>
</label>
<label class="flex items-center justify-between p-2 rounded-lg bg-surface-container-low cursor-pointer hover:bg-surface-container transition-colors">
<div class="flex items-center gap-space-sm">
<span class="material-symbols-outlined text-primary text-[20px]">alt_route</span>
<div class="flex flex-col">
<span class="font-title-md text-body-md text-on-surface">Debt Simplification Flow Proofs</span>
<span class="text-on-surface-variant text-[11px]">Show Dijkstra graph reduction steps from 24 transactions to 5</span>
</div>
</div>
<input checked="" class="w-5 h-5 accent-primary cursor-pointer" type="checkbox"/>
</label>
</div>
</div>
<div class="bg-surface-container-lowest rounded-xl p-space-md shadow-sm">
<label class="font-label-caps text-label-caps text-on-surface-variant uppercase block mb-1" for="memoInput">Executive Memo &amp; Custom Watermark</label>
<div class="relative">
<input class="w-full px-space-md py-2.5 rounded-lg bg-surface-container-low text-on-surface font-body-sm text-body-sm focus:outline-none focus:bg-surface-container-high transition-colors" id="memoInput" placeholder="Enter custom documentation memo..." type="text" value="Prepared for Tahoe Ski Cabin co-tenants &amp; tax archival records."/>
<span class="absolute right-3 top-2.5 text-on-surface-variant font-label-caps text-[10px]">WATERMARKED</span>
</div>
</div>
<div class="flex flex-wrap items-center justify-between gap-space-sm pt-space-xs">
<button class="px-space-md py-2.5 rounded-lg bg-surface-container text-on-surface font-title-md text-body-md hover:bg-surface-container-high transition-colors" id="savePresetBtn" type="button">
              Save Configuration Preset
            </button>
<button class="flex items-center gap-2 px-space-lg py-2.5 rounded-lg bg-primary-container text-on-primary font-headline-sm text-body-md font-bold shadow-md hover:opacity-95 transition-all" id="compileExportBtn" type="button">
<span class="material-symbols-outlined text-[20px]">download</span>
<span>Compile &amp; Export Report (PDF • 2.8 MB)</span>
</button>
</div>
</div>
<div class="lg:col-span-3 flex flex-col gap-space-md min-w-0">
<div class="bg-surface-container-lowest rounded-xl p-space-md shadow-sm">
<div class="flex items-center justify-between mb-space-sm">
<span class="font-label-caps text-label-caps text-on-surface-variant uppercase">Document Telemetry</span>
<span class="material-symbols-outlined text-[16px] text-primary">sensors</span>
</div>
<div class="p-space-sm rounded-lg bg-surface-container-low flex flex-col gap-2">
<div class="flex items-center gap-2">
<span class="material-symbols-outlined text-[18px] text-secondary">description</span>
<span class="font-title-md text-body-sm text-on-surface truncate font-bold">Tahoe_Ski_Recon_Oct25.pdf</span>
</div>
<div class="flex items-center justify-between font-body-sm text-body-sm">
<span class="text-on-surface-variant">Scope Spend:</span>
<span class="font-numeric-balance-md text-body-sm text-on-surface font-bold">$2,842.60</span>
</div>
<div class="flex items-center justify-between font-body-sm text-body-sm">
<span class="text-on-surface-variant">Net Delta:</span>
<span class="font-numeric-balance-md text-body-sm text-primary font-bold">+$218.40</span>
</div>
<div class="flex items-center justify-between font-body-sm text-body-sm">
<span class="text-on-surface-variant">Attached Slips:</span>
<span class="text-on-surface">18 Indexed</span>
</div>
<div class="flex items-center justify-between font-body-sm text-body-sm">
<span class="text-on-surface-variant">Merkle Root:</span>
<span class="font-mono text-[11px] text-secondary truncate max-w-[110px]">0x8e4b...92a1</span>
</div>
</div>
</div>
<div class="bg-surface-container-lowest rounded-xl p-space-md shadow-sm">
<div class="flex items-center justify-between mb-space-sm">
<span class="font-label-caps text-label-caps text-on-surface-variant uppercase">Live Sheet Preview</span>
<div class="flex items-center gap-1">
<button class="w-6 h-6 rounded-md bg-surface-container flex items-center justify-center text-on-surface hover:bg-surface-container-high" id="prevPageBtn" type="button">
<span class="material-symbols-outlined text-[14px]">chevron_left</span>
</button>
<span class="font-label-caps text-[11px] text-on-surface-variant px-1" id="pageIndicator">1 / 3</span>
<button class="w-6 h-6 rounded-md bg-surface-container flex items-center justify-center text-on-surface hover:bg-surface-container-high" id="nextPageBtn" type="button">
<span class="material-symbols-outlined text-[14px]">chevron_right</span>
</button>
</div>
</div>
<div class="relative w-full aspect-[3/4] rounded-lg bg-surface-container-low p-3 flex flex-col justify-between shadow-inner overflow-hidden">
<div class="flex flex-col gap-2">
<div class="flex items-center justify-between pb-2 bg-surface-container rounded p-1.5">
<div class="flex items-center gap-1">
<div class="w-3 h-3 rounded-full bg-primary-container"></div>
<span class="font-headline-sm text-[10px] font-bold text-on-surface">TABSY CONCORD</span>
</div>
<span class="font-mono text-[8px] text-on-surface-variant">OCT-2025</span>
</div>
<div class="flex gap-1.5 h-12 items-end pt-1">
<div class="w-1/4 h-[80%] bg-primary-container/40 rounded-sm"></div>
<div class="w-1/4 h-[100%] bg-secondary-container/40 rounded-sm"></div>
<div class="w-1/4 h-[45%] bg-tertiary-container/40 rounded-sm"></div>
<div class="w-1/4 h-[30%] bg-secondary-fixed-dim rounded-sm"></div>
</div>
<div class="flex flex-col gap-1 mt-1">
<div class="h-2 w-full bg-surface-container rounded"></div>
<div class="h-2 w-5/6 bg-surface-container rounded"></div>
<div class="h-2 w-full bg-surface-container rounded"></div>
<div class="h-2 w-4/6 bg-surface-container rounded"></div>
</div>
</div>
<div class="flex items-end justify-between pt-2">
<div class="w-7 h-7 bg-surface-container-highest rounded flex items-center justify-center">
<span class="material-symbols-outlined text-[14px] text-on-surface">qr_code_2</span>
</div>
<div class="flex flex-col items-end">
<span class="font-label-caps text-[8px] text-primary font-bold">PARITY VERIFIED</span>
<span class="font-mono text-[7px] text-on-surface-variant">#902-8819-TX</span>
</div>
</div>
<div class="absolute inset-0 bg-on-background/5 opacity-0 hover:opacity-100 flex items-center justify-center transition-opacity cursor-pointer">
<span class="px-3 py-1.5 rounded-full bg-surface-container-lowest text-on-surface font-label-caps text-label-caps shadow-md">
                  Inspect High-Res
                </span>
</div>
</div>
</div>
<div class="bg-surface-container-lowest rounded-xl p-space-md shadow-sm">
<span class="font-label-caps text-label-caps text-on-surface-variant uppercase block mb-space-sm">Rapid Dispatch Channels</span>
<div class="flex flex-col gap-2 font-body-sm text-body-sm">
<button class="dispatch-btn flex items-center justify-between p-2 rounded-lg bg-surface-container-low hover:bg-surface-container transition-colors text-left" type="button">
<div class="flex items-center gap-2 truncate">
<span class="material-symbols-outlined text-[18px] text-primary">mark_email_read</span>
<span class="truncate">Email Encrypted PDF to Circle (7)</span>
</div>
<span class="material-symbols-outlined text-[16px] text-outline">send</span>
</button>
<button class="dispatch-btn flex items-center justify-between p-2 rounded-lg bg-surface-container-low hover:bg-surface-container transition-colors text-left" type="button">
<div class="flex items-center gap-2 truncate">
<span class="material-symbols-outlined text-[18px] text-secondary">cloud_upload</span>
<span class="truncate">Sync Google Drive / Dropbox</span>
</div>
<span class="material-symbols-outlined text-[16px] text-outline">sync</span>
</button>
<button class="dispatch-btn flex items-center justify-between p-2 rounded-lg bg-surface-container-low hover:bg-surface-container transition-colors text-left" type="button">
<div class="flex items-center gap-2 truncate">
<span class="material-symbols-outlined text-[18px] text-tertiary">account_balance</span>
<span class="truncate">Export to QuickBooks Online</span>
</div>
<span class="material-symbols-outlined text-[16px] text-outline">launch</span>
</button>
</div>
</div>
<div class="p-space-sm rounded-xl bg-surface-container-low flex items-start gap-2.5">
<span class="material-symbols-outlined text-primary text-[20px] flex-shrink-0 mt-0.5">verified_user</span>
<div class="flex flex-col">
<span class="font-label-caps text-label-caps text-on-surface uppercase font-bold">Safe Harbor Certified</span>
<p class="font-body-sm text-[11px] text-on-surface-variant leading-tight mt-0.5">
                Non-commercial personal expense sharing under IRS §1.6041-1. Formatted for audit exclusion compliance.
              </p>
</div>
</div>
</div>
</div>
</div>
</div>
</div>
</div>
</main><footer class="w-full bg-surface-container-low py-space-xl"><div class="max-w-[1280px] mx-auto px-space-md lg:px-margin-desktop flex flex-col md:flex-row items-center justify-between gap-space-md text-on-surface-variant font-body-sm text-body-sm"><div class="flex items-center gap-space-sm"><div class="w-5 h-5 rounded-md bg-primary-container flex items-center justify-center text-on-primary font-headline-sm font-bold text-[10px]">T</div><span>© 2025 Tabsy Technologies Inc. Effortless financial harmony.</span></div><div class="flex items-center gap-space-lg"><a class="hover:text-on-surface transition-colors" href="#">Privacy Policy</a><a class="hover:text-on-surface transition-colors" href="#">Terms of Service</a><a class="hover:text-on-surface transition-colors" href="#">Export Documentation</a><a class="hover:text-on-surface transition-colors" href="#">Help Center</a></div></div></footer>
`;

export default function ReportBuilder() {
  return <div dangerouslySetInnerHTML={{ __html: html }} />;
}
