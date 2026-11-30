const html = `
<header class="fixed top-0 w-full z-50 bg-surface/90 backdrop-blur-xl border-b border-surface-container-high/80 shadow-[0_1px_8px_rgba(0,0,0,0.03)]"><div class="h-20 max-w-7xl mx-auto px-margin md:px-margin-tablet lg:px-margin-desktop flex items-center justify-between gap-space-md"><div class="flex items-center gap-space-lg"><div class="flex flex-col select-none cursor-pointer"><div class="flex items-center gap-space-xs"><span class="w-3 h-3 rounded-full bg-primary-container"></span><span class="font-headline-sm text-headline-sm text-on-surface font-bold tracking-tight">Tabsy</span></div><span class="font-body-sm text-body-sm text-on-surface-variant font-normal -mt-1 hidden sm:inline">One tab. All sorted.</span></div><nav class="hidden xl:flex items-center gap-space-xs"><a class="px-3 py-2 rounded-xl font-body-md text-body-md text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-all" data-path="dashboard" href="#">Dashboard</a><a class="px-3 py-2 rounded-xl font-body-md text-body-md text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-all" data-path="groups" href="#">Groups</a><a class="px-3 py-2 rounded-xl font-body-md text-body-md text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-all" data-path="expenses" href="#">Expenses</a><a class="px-3 py-2 rounded-xl font-body-md text-body-md bg-surface-container-high text-primary font-bold shadow-xs transition-all flex items-center gap-1.5" data-path="analytics-overview" href="#">Analytics<span class="w-1.5 h-1.5 rounded-full bg-primary"></span></a><a class="px-3 py-2 rounded-xl font-body-md text-body-md text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-all" data-path="friends" href="#">Friends</a><a class="px-3 py-2 rounded-xl font-body-md text-body-md text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-all" data-path="balances" href="#">Balances</a><a class="px-3 py-2 rounded-xl font-body-md text-body-md text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-all" data-path="quick-actions" href="#">Quick Actions</a></nav></div><div class="flex items-center gap-space-sm"><div class="relative hidden sm:flex items-center"><div class="flex items-center bg-surface-container-low hover:bg-surface-container px-3 py-1.5 rounded-xl transition-all cursor-pointer w-48 md:w-56 border border-slate-100"><span class="material-symbols-outlined text-outline text-[18px] mr-2">search</span><span class="font-body-sm text-body-sm text-on-surface-variant flex-1">Search...</span><kbd class="bg-surface-container-lowest font-label-caps text-label-caps text-on-surface-variant px-1.5 py-0.5 rounded shadow-[0_1px_2px_rgba(0,0,0,0.05)] border border-slate-200">K</kbd></div></div><div class="flex items-center gap-1.5 bg-primary-fixed/80 border border-primary/20 px-3 py-1.5 rounded-full select-none"><span class="w-2 h-2 rounded-full bg-primary animate-pulse"></span><span class="font-label-caps text-label-caps text-on-primary-fixed font-bold tracking-wider">SETTLED 94%</span></div><div class="w-8 h-8 rounded-full bg-primary flex items-center justify-center shrink-0 cursor-pointer shadow-[0_2px_6px_rgba(0,108,73,0.2)]"><span class="material-symbols-outlined text-on-primary text-[18px]">person</span></div></div></div></header><main class="w-full pt-20 bg-surface flex-grow max-w-7xl mx-auto px-margin md:px-margin-tablet lg:px-margin-desktop"><div class="flex flex-col w-full">
<div class="w-full py-3 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-space-sm border-b border-surface-container-high">
<div class="flex items-center gap-1.5 overflow-x-auto py-1 scrollbar-none">
<a class="px-3.5 py-1.5 rounded-xl font-body-sm text-body-sm text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors whitespace-nowrap" href="#">Overview</a>
<a class="px-3.5 py-1.5 rounded-xl font-body-sm text-body-sm text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors whitespace-nowrap" href="#">Monthly Report</a>
<a class="px-3.5 py-1.5 rounded-xl font-body-sm text-body-sm text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors whitespace-nowrap" href="#">Yearly Report</a>
<a class="px-3.5 py-1.5 rounded-xl font-body-sm text-body-sm text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors whitespace-nowrap" href="#">Categories</a>
<a class="bg-emerald-500 text-white rounded-full px-4 py-1.5 font-body-sm text-body-sm font-bold shadow-sm whitespace-nowrap flex items-center gap-1.5" href="#"><span class="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></span>Groups (Active)</a>
<a class="px-3.5 py-1.5 rounded-xl font-body-sm text-body-sm text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors whitespace-nowrap" href="#">Individual</a>
<a class="px-3.5 py-1.5 rounded-xl font-body-sm text-body-sm text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors whitespace-nowrap" href="#">Trends</a>
<a class="px-3.5 py-1.5 rounded-xl font-body-sm text-body-sm text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors whitespace-nowrap" href="#">Statements</a>
</div>
<div class="flex items-center gap-2 overflow-x-auto self-start lg:self-auto">
<div class="flex items-center gap-1.5 bg-surface-container-lowest px-3 py-1.5 rounded-xl border border-slate-200 text-on-surface text-body-sm font-semibold shadow-xs"><span class="material-symbols-outlined text-[16px] text-outline">calendar_today</span><span>May 2024</span><span class="material-symbols-outlined text-[16px] text-outline">expand_more</span></div>
<button class="bg-surface-container-low hover:bg-surface-container px-3 py-1.5 rounded-xl border border-slate-200 text-on-surface text-body-sm font-semibold flex items-center gap-1.5 transition-colors shadow-xs"><span class="material-symbols-outlined text-[16px] text-primary">join_inner</span>Circle Multi-Compare</button>
<button class="bg-surface-container-lowest hover:bg-surface-container-high px-3 py-1.5 rounded-xl border border-slate-200 text-primary text-body-sm font-bold flex items-center gap-1.5 transition-colors shadow-xs"><span class="material-symbols-outlined text-[16px]">file_download</span>Export CPA Binder</button>
</div>
</div>
<div class="pt-5 pb-4 flex flex-col md:flex-row md:items-end justify-between gap-space-sm">
<div class="flex flex-col gap-1">
<div class="flex items-center gap-2">
<span class="font-label-caps text-label-caps text-primary uppercase tracking-wider bg-primary-fixed/60 px-2.5 py-0.5 rounded-md font-bold">Split-Rail Command &amp; Live Netting Studio</span>
<span class="font-body-sm text-body-sm text-on-surface-variant flex items-center gap-1"><span class="w-1.5 h-1.5 rounded-full bg-primary-container"></span>Live Ledger Netting Active</span>
</div>
<h1 class="font-headline-lg text-headline-lg text-on-surface tracking-tight font-extrabold">Group-wise Analysis</h1>
<p class="font-body-md text-body-md text-on-surface-variant max-w-3xl">Real-time cross-pod liquidity reconciliation, bilateral debt collapse invariance, and multi-cohort capital efficiency attribution.</p>
</div>
<div class="flex items-center gap-3 bg-surface-container-lowest border border-slate-200 px-4 py-2 rounded-2xl shadow-xs">
<div class="flex -space-x-1.5">
<div class="w-6 h-6 rounded-full bg-secondary-fixed text-secondary flex items-center justify-center font-bold text-[10px] ring-2 ring-white">❄️</div>
<div class="w-6 h-6 rounded-full bg-primary-fixed text-primary flex items-center justify-center font-bold text-[10px] ring-2 ring-white">🏠</div>
<div class="w-6 h-6 rounded-full bg-tertiary-fixed text-tertiary flex items-center justify-center font-bold text-[10px] ring-2 ring-white">🌵</div>
</div>
<div class="text-left">
<span class="font-body-sm text-body-sm font-bold text-on-surface block leading-tight">3 Active Circles</span>
<span class="font-label-caps text-label-caps text-on-surface-variant">17 Participants Active</span>
</div>
</div>
</div>
<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 pb-6">
<div class="bg-surface-container-lowest rounded-2xl p-4 border border-slate-200/90 shadow-sm flex flex-col justify-between hover:border-slate-300 transition-all">
<div class="flex items-center justify-between">
<span class="font-label-caps text-label-caps uppercase text-on-surface-variant font-bold tracking-wider">Gross Managed Pool</span>
<span class="w-7 h-7 rounded-xl bg-secondary-fixed text-secondary flex items-center justify-center"><span class="material-symbols-outlined text-[16px]">account_balance</span></span>
</div>
<div class="mt-2">
<div class="flex items-baseline gap-1.5"><span class="font-numeric-balance-lg text-numeric-balance-lg text-on-surface font-extrabold">$5,730.00</span><span class="font-label-caps text-label-caps text-outline font-semibold">USD</span></div>
<p class="font-body-sm text-body-sm text-on-surface-variant mt-0.5">Across 3 active circles &amp; 17 participants</p>
</div>
</div>
<div class="bg-surface-container-lowest rounded-2xl p-4 border border-slate-200/90 shadow-sm flex flex-col justify-between hover:border-slate-300 transition-all">
<div class="flex items-center justify-between">
<span class="font-label-caps text-label-caps uppercase text-on-surface-variant font-bold tracking-wider">True Personal Liability</span>
<span class="w-7 h-7 rounded-xl bg-primary-fixed text-primary flex items-center justify-center"><span class="material-symbols-outlined text-[16px]">shield_person</span></span>
</div>
<div class="mt-2">
<div class="flex items-baseline gap-1.5"><span class="font-numeric-balance-lg text-numeric-balance-lg text-primary font-extrabold">$1,170.50</span><span class="font-label-caps text-label-caps text-primary font-bold">20.4%</span></div>
<p class="font-body-sm text-body-sm text-on-surface-variant mt-0.5">Net personal burn across all active groups</p>
</div>
</div>
<div class="bg-surface-container-lowest rounded-2xl p-4 border border-slate-200/90 shadow-sm flex flex-col justify-between hover:border-slate-300 transition-all">
<div class="flex items-center justify-between">
<span class="font-label-caps text-label-caps uppercase text-on-surface-variant font-bold tracking-wider">Temporary Peer Float</span>
<span class="w-7 h-7 rounded-xl bg-tertiary-fixed text-tertiary flex items-center justify-center"><span class="material-symbols-outlined text-[16px]">payments</span></span>
</div>
<div class="mt-2">
<div class="flex items-baseline gap-1.5"><span class="font-numeric-balance-lg text-numeric-balance-lg text-on-surface font-extrabold">$2,140.00</span><span class="font-label-caps text-label-caps text-tertiary font-semibold">Float</span></div>
<p class="font-body-sm text-body-sm text-on-surface-variant mt-0.5">$1,702.50 reimbursed • $437.50 pending float</p>
</div>
</div>
<div class="bg-surface-container-lowest rounded-2xl p-4 border border-slate-200/90 shadow-sm flex flex-col justify-between hover:border-slate-300 transition-all">
<div class="flex items-center justify-between">
<span class="font-label-caps text-label-caps uppercase text-on-surface-variant font-bold tracking-wider">Cross-Pod Netting</span>
<span class="w-7 h-7 rounded-xl bg-primary-container/20 text-primary flex items-center justify-center"><span class="material-symbols-outlined text-[16px]">sync_saved_loc</span></span>
</div>
<div class="mt-2">
<div class="flex items-baseline gap-1.5"><span class="font-numeric-balance-lg text-numeric-balance-lg text-primary font-extrabold">100%</span><span class="font-label-caps text-label-caps text-on-primary-fixed-variant font-bold bg-primary-fixed px-1.5 py-0.5 rounded">INVARIANT</span></div>
<p class="font-body-sm text-body-sm text-on-surface-variant mt-0.5">$0.00 skew, 14 peer loops collapsed</p>
</div>
</div>
</div>
<div class="grid grid-cols-1 lg:grid-cols-12 gap-space-lg pb-space-xl items-start">
<div class="lg:col-span-7 flex flex-col gap-6">
<div class="bg-surface-container-lowest rounded-3xl p-6 border border-slate-200/90 shadow-sm">
<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-surface-container">
<div>
<div class="flex items-center gap-2"><span class="w-2.5 h-2.5 rounded-full bg-primary-container"></span><h2 class="font-headline-sm text-headline-sm text-on-surface font-bold tracking-tight">Cross-Pod Allocation Ledger</h2></div>
<p class="font-body-sm text-body-sm text-on-surface-variant">Live breakdown of individual liabilities, upfront float capital, and reconciliation integrity.</p>
</div>
<div class="flex items-center gap-1.5 bg-surface-container-low p-1 rounded-xl">
<button class="px-2.5 py-1 rounded-lg text-[12px] font-bold bg-white text-on-surface shadow-xs">All (3)</button>
<button class="px-2.5 py-1 rounded-lg text-[12px] font-medium text-on-surface-variant hover:text-on-surface">Leases</button>
<button class="px-2.5 py-1 rounded-lg text-[12px] font-medium text-on-surface-variant hover:text-on-surface">Trips</button>
<button class="px-2.5 py-1 rounded-lg text-[12px] font-medium text-on-surface-variant hover:text-on-surface">Archived</button>
</div>
</div>
<div class="pt-4 flex flex-col gap-4">
<div class="bg-surface-container-low rounded-2xl p-4 border border-slate-200/90 shadow-xs hover:border-slate-300 transition-all flex flex-col gap-3.5">
<div class="flex items-start justify-between gap-2">
<div class="flex items-center gap-3">
<div class="w-10 h-10 rounded-xl bg-secondary-fixed text-lg flex items-center justify-center shrink-0 shadow-xs">❄️</div>
<div>
<div class="flex items-center gap-1.5"><h3 class="font-title-md text-title-md font-bold text-on-surface">Tahoe Ski Weekend</h3><span class="w-1.5 h-1.5 rounded-full bg-primary-container"></span></div>
<p class="text-[11px] text-on-surface-variant font-medium">8 members • March 2024 • Alpine Meadows</p>
</div>
</div>
<span class="px-2.5 py-1 rounded-full font-label-caps text-[10px] font-bold bg-primary-fixed text-on-primary-fixed flex items-center gap-1 shrink-0"><span class="material-symbols-outlined text-[13px]">check_circle</span> 100% RECONCILED</span>
</div>
<div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 bg-surface-container-lowest p-3 rounded-xl border border-slate-200">
<div><span class="font-label-caps text-[10px] text-on-surface-variant uppercase font-semibold block">Gross Pool</span><span class="font-numeric-balance-md text-numeric-balance-md font-bold text-on-surface">$1,840.00</span></div>
<div><span class="font-label-caps text-[10px] text-on-surface-variant uppercase font-semibold block">Your Share</span><span class="font-numeric-balance-md text-numeric-balance-md font-bold text-on-surface">$230.00</span></div>
<div><span class="font-label-caps text-[10px] text-on-surface-variant uppercase font-semibold block">Upfront Fronted</span><span class="font-numeric-balance-md text-numeric-balance-md font-bold text-secondary">$890.00</span></div>
<div><span class="font-label-caps text-[10px] text-on-surface-variant uppercase font-semibold block">Recouped</span><span class="font-numeric-balance-md text-numeric-balance-md font-bold text-primary">+$660.00</span></div>
</div>
<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-1">
<div class="flex items-center gap-2">
<div class="flex -space-x-2">
<div class="w-7 h-7 rounded-full bg-secondary-fixed text-secondary flex items-center justify-center font-bold text-[10px] ring-2 ring-white">AL</div>
<div class="w-7 h-7 rounded-full bg-primary-fixed text-primary flex items-center justify-center font-bold text-[10px] ring-2 ring-white">KW</div>
<div class="w-7 h-7 rounded-full bg-tertiary-fixed text-tertiary flex items-center justify-center font-bold text-[10px] ring-2 ring-white">SL</div>
<div class="w-7 h-7 rounded-full bg-surface-container-high text-on-surface-variant flex items-center justify-center font-bold text-[9px] ring-2 ring-white">+5</div>
</div>
<span class="text-[11px] text-outline font-medium flex items-center gap-0.5"><span class="material-symbols-outlined text-[13px] text-primary">verified</span> OCR Verified</span>
</div>
<button class="px-3 py-1.5 rounded-lg bg-surface-container hover:bg-surface-container-high font-bold text-primary text-[12px] flex items-center justify-center gap-1 transition-colors self-start sm:self-auto"><span class="material-symbols-outlined text-[14px]">group</span> Expand Roster</button>
</div>
</div>
<div class="bg-surface-container-low rounded-2xl p-4 border border-slate-200/90 shadow-xs hover:border-slate-300 transition-all flex flex-col gap-3.5">
<div class="flex items-start justify-between gap-2">
<div class="flex items-center gap-3">
<div class="w-10 h-10 rounded-xl bg-primary-fixed/50 text-lg flex items-center justify-center shrink-0 shadow-xs">🏠</div>
<div>
<div class="flex items-center gap-1.5"><h3 class="font-title-md text-title-md font-bold text-on-surface">Brooklyn Loft #4B</h3><span class="w-1.5 h-1.5 rounded-full bg-tertiary-container animate-pulse"></span></div>
<p class="text-[11px] text-on-surface-variant font-medium">4 roommates • Recurring Lease • Next recurring cycle: 6 days</p>
</div>
</div>
<span class="px-2.5 py-1 rounded-full font-label-caps text-[10px] font-bold bg-surface-container-high text-primary flex items-center gap-1 shrink-0"><span class="material-symbols-outlined text-[13px]">sync</span> 94% SETTLED</span>
</div>
<div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 bg-surface-container-lowest p-3 rounded-xl border border-slate-200">
<div><span class="font-label-caps text-[10px] text-on-surface-variant uppercase font-semibold block">Gross Total</span><span class="font-numeric-balance-md text-numeric-balance-md font-bold text-on-surface">$3,250.00</span></div>
<div><span class="font-label-caps text-[10px] text-on-surface-variant uppercase font-semibold block">Your Share (1/4)</span><span class="font-numeric-balance-md text-numeric-balance-md font-bold text-on-surface">$812.50</span></div>
<div><span class="font-label-caps text-[10px] text-on-surface-variant uppercase font-semibold block">Upfront Paid</span><span class="font-numeric-balance-md text-numeric-balance-md font-bold text-primary">$1,250.00</span></div>
<div class="bg-tertiary-fixed/30 p-1.5 rounded-lg border border-tertiary-container/30"><span class="font-label-caps text-[10px] text-on-tertiary-container uppercase font-bold block">Owed to You</span><span class="font-numeric-balance-md text-numeric-balance-md font-extrabold text-tertiary">+$437.50</span></div>
</div>
<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-1">
<div class="flex items-center gap-2">
<div class="flex -space-x-2">
<div class="w-7 h-7 rounded-full bg-primary-fixed text-primary flex items-center justify-center font-bold text-[10px] ring-2 ring-white">YO</div>
<div class="w-7 h-7 rounded-full bg-tertiary-fixed text-tertiary flex items-center justify-center font-bold text-[10px] ring-2 ring-white">SL</div>
<div class="w-7 h-7 rounded-full bg-secondary-fixed text-secondary flex items-center justify-center font-bold text-[10px] ring-2 ring-white">DK</div>
<div class="w-7 h-7 rounded-full bg-surface-container-high text-on-surface-variant flex items-center justify-center font-bold text-[10px] ring-2 ring-white">EM</div>
</div>
<span class="text-[11px] text-tertiary font-semibold flex items-center gap-0.5"><span class="material-symbols-outlined text-[13px]">pending</span> Sarah owes $437.50</span>
</div>
<button class="px-3.5 py-1.5 rounded-lg bg-tertiary text-white hover:bg-on-tertiary-container font-bold text-[12px] flex items-center justify-center gap-1.5 transition-colors shadow-xs self-start sm:self-auto"><span class="material-symbols-outlined text-[14px]">send</span> Nudge Sarah</button>
</div>
</div>
<div class="bg-surface-container-low rounded-2xl p-4 border border-slate-200/90 shadow-xs hover:border-slate-300 transition-all flex flex-col gap-3.5">
<div class="flex items-start justify-between gap-2">
<div class="flex items-center gap-3">
<div class="w-10 h-10 rounded-xl bg-tertiary-fixed text-lg flex items-center justify-center shrink-0 shadow-xs">🌵</div>
<div>
<div class="flex items-center gap-1.5"><h3 class="font-title-md text-title-md font-bold text-on-surface">Joshua Tree Reunion</h3><span class="w-1.5 h-1.5 rounded-full bg-primary-container"></span></div>
<p class="text-[11px] text-on-surface-variant font-medium">5 friends • Feb 2024 • Stargazing Camp</p>
</div>
</div>
<span class="px-2.5 py-1 rounded-full font-label-caps text-[10px] font-bold bg-primary-fixed text-on-primary-fixed flex items-center gap-1 shrink-0"><span class="material-symbols-outlined text-[13px]">inventory_2</span> 100% SETTLED</span>
</div>
<div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 bg-surface-container-lowest p-3 rounded-xl border border-slate-200">
<div><span class="font-label-caps text-[10px] text-on-surface-variant uppercase font-semibold block">Spend Pool</span><span class="font-numeric-balance-md text-numeric-balance-md font-bold text-on-surface">$640.00</span></div>
<div><span class="font-label-caps text-[10px] text-on-surface-variant uppercase font-semibold block">Your Share (1/5)</span><span class="font-numeric-balance-md text-numeric-balance-md font-bold text-on-surface">$128.00</span></div>
<div><span class="font-label-caps text-[10px] text-on-surface-variant uppercase font-semibold block">Fronted Paid</span><span class="font-numeric-balance-md text-numeric-balance-md font-bold text-on-surface">$128.00</span></div>
<div><span class="font-label-caps text-[10px] text-on-surface-variant uppercase font-semibold block">Status</span><span class="font-numeric-balance-md text-numeric-balance-md font-bold text-primary">Paid in Full</span></div>
</div>
<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-1">
<div class="flex items-center gap-2">
<div class="flex -space-x-2">
<div class="w-7 h-7 rounded-full bg-secondary-fixed text-secondary flex items-center justify-center font-bold text-[10px] ring-2 ring-white">BM</div>
<div class="w-7 h-7 rounded-full bg-primary-fixed text-primary flex items-center justify-center font-bold text-[10px] ring-2 ring-white">TN</div>
<div class="w-7 h-7 rounded-full bg-primary-container text-white flex items-center justify-center font-bold text-[9px] ring-2 ring-white">YOU</div>
<div class="w-7 h-7 rounded-full bg-surface-container-high text-on-surface-variant flex items-center justify-center font-bold text-[9px] ring-2 ring-white">+2</div>
</div>
<span class="text-[11px] text-outline font-medium flex items-center gap-0.5"><span class="material-symbols-outlined text-[13px]">archive</span> Ledger Archived</span>
</div>
<button class="px-3 py-1.5 rounded-lg bg-surface-container hover:bg-surface-container-high font-bold text-on-surface-variant hover:text-on-surface text-[12px] flex items-center justify-center gap-1 transition-colors self-start sm:self-auto"><span class="material-symbols-outlined text-[14px]">receipt_long</span> Archived Receipt Ledger</button>
</div>
</div>
</div>
<div class="mt-4 pt-3 border-t border-surface-container flex items-center justify-between text-body-sm">
<span class="text-on-surface-variant text-[12px]">Showing 3 cross-tab active multi-currency cohorts</span>
<button class="font-bold text-primary hover:text-on-surface transition-colors text-[12px] flex items-center gap-1">Configure Split Engines <span class="material-symbols-outlined text-[14px]">tune</span></button>
</div>
</div>
<div class="bg-surface-container-lowest rounded-3xl p-6 border border-slate-200/90 shadow-sm flex flex-col justify-between">
<div>
<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-surface-container">
<div>
<h2 class="font-headline-sm text-headline-sm text-on-surface font-bold tracking-tight">Category Overlap Dispersion</h2>
<p class="font-body-sm text-body-sm text-on-surface-variant">Comparative share across Lodging, Food &amp; Drinks, and Outings/Activities.</p>
</div>
<div class="flex items-center gap-2.5">
<span class="flex items-center gap-1.5 font-label-caps text-[11px] text-on-surface-variant"><span class="w-2.5 h-2.5 rounded bg-secondary-container"></span> Tahoe</span>
<span class="flex items-center gap-1.5 font-label-caps text-[11px] text-on-surface-variant"><span class="w-2.5 h-2.5 rounded bg-primary-container"></span> Brooklyn</span>
<span class="flex items-center gap-1.5 font-label-caps text-[11px] text-on-surface-variant"><span class="w-2.5 h-2.5 rounded bg-tertiary-container"></span> Joshua Tree</span>
</div>
</div>
<div class="py-5">
<svg class="w-full h-52" fill="none" viewbox="0 0 600 190" xmlns="http://www.w3.org/2000/svg">
<line stroke="#eaedff" stroke-width="1" x1="45" x2="585" y1="20" y2="20"></line>
<line stroke="#eaedff" stroke-width="1" x1="45" x2="585" y1="65" y2="65"></line>
<line stroke="#eaedff" stroke-width="1" x1="45" x2="585" y1="110" y2="110"></line>
<line stroke="#eaedff" stroke-width="1" x1="45" x2="585" y1="155" y2="155"></line>
<text class="fill-current text-outline font-numeric-balance-md text-[11px]" x="10" y="24">$2.5k</text>
<text class="fill-current text-outline font-numeric-balance-md text-[11px]" x="10" y="69">$1.5k</text>
<text class="fill-current text-outline font-numeric-balance-md text-[11px]" x="10" y="114">$500</text>
<text class="fill-current text-outline font-numeric-balance-md text-[11px]" x="25" y="159">$0</text>
<rect fill="#6063ee" height="88" rx="6" width="30" x="90" y="67"></rect>
<rect fill="#10b981" height="135" rx="6" width="30" x="126" y="20"></rect>
<rect fill="#ff7886" height="26" rx="6" width="30" x="162" y="129"></rect>
<rect fill="#6063ee" height="52" rx="6" width="30" x="250" y="103"></rect>
<rect fill="#10b981" height="62" rx="6" width="30" x="286" y="93"></rect>
<rect fill="#ff7886" height="20" rx="6" width="30" x="322" y="135"></rect>
<rect fill="#6063ee" height="32" rx="6" width="30" x="410" y="123"></rect>
<rect fill="#10b981" height="18" rx="6" width="30" x="446" y="137"></rect>
<rect fill="#ff7886" height="14" rx="6" width="30" x="482" y="141"></rect>
<text class="fill-current text-on-surface font-title-md text-[12px] font-bold" x="106" y="178">Lodging / Rent</text>
<text class="fill-current text-on-surface font-title-md text-[12px] font-bold" x="264" y="178">Food &amp; Groceries</text>
<text class="fill-current text-on-surface font-title-md text-[12px] font-bold" x="420" y="178">Outings &amp; Passes</text>
</svg>
</div>
</div>
<div class="bg-surface-container-low p-4 rounded-2xl flex items-center justify-between gap-3 border border-slate-200">
<div class="flex items-center gap-3">
<div class="w-8 h-8 rounded-xl bg-primary-fixed flex items-center justify-center text-primary shrink-0"><span class="material-symbols-outlined text-[18px]">insights</span></div>
<p class="font-body-sm text-body-sm text-on-surface"><strong>Macro Note:</strong> Brooklyn Loft fixed rent accounts for <strong>73.8%</strong> of ongoing overhead while Tahoe is <strong>47%</strong> leisure &amp; dining experiences.</p>
</div>
<span class="font-label-caps text-[10px] uppercase font-bold text-primary bg-primary-fixed/60 px-2.5 py-1 rounded-md shrink-0">Optimal Mix</span>
</div>
</div>
<div class="bg-surface-container-lowest rounded-3xl p-6 border border-slate-200/90 shadow-sm">
<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-surface-container">
<div>
<div class="flex items-center gap-2"><span class="w-2.5 h-2.5 rounded-full bg-primary-container animate-ping"></span><h2 class="font-headline-sm text-headline-sm text-on-surface font-bold tracking-tight">Live Cross-Circle Netting Terminal</h2></div>
<p class="font-body-sm text-body-sm text-on-surface-variant">Autonomous bilateral cancellation graph collapsing multi-pod circular debts.</p>
</div>
<span class="font-label-caps text-label-caps text-on-primary-fixed font-bold bg-primary-fixed px-3 py-1 rounded-full">0xNET INVARIANT RUNNING</span>
</div>
<div class="grid grid-cols-1 md:grid-cols-3 gap-4 py-5">
<div class="bg-surface-container-low p-4 rounded-2xl border border-slate-200 flex flex-col justify-between">
<div class="flex items-center justify-between">
<span class="text-xs font-bold text-secondary flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-secondary-container"></span> Tahoe Node</span>
<span class="font-label-caps text-[10px] bg-secondary-fixed text-on-secondary-fixed px-2 py-0.5 rounded font-bold">CREDIT</span>
</div>
<div class="py-3">
<span class="font-body-sm text-body-sm text-on-surface-variant block">Sarah Lin owes you:</span>
<span class="font-numeric-balance-md text-numeric-balance-md font-bold text-primary">+$56.00</span>
<span class="text-[11px] text-on-surface-variant block mt-0.5">Airbnb cabin surcharge</span>
</div>
<span class="text-[10px] text-outline font-semibold">Origin: Tahoe Ski Weekend</span>
</div>
<div class="bg-primary-fixed/20 p-4 rounded-2xl border border-primary/20 flex flex-col items-center justify-center text-center">
<div class="w-10 h-10 rounded-full bg-surface-container-lowest text-primary shadow-xs flex items-center justify-center mb-1"><span class="material-symbols-outlined text-[20px]">sync_alt</span></div>
<span class="font-label-caps text-[11px] font-bold text-primary">Direct Offset Collapse</span>
<span class="text-[12px] font-semibold text-on-surface mt-1">Net Skew: $0.00 USD</span>
<span class="text-[10px] text-outline-variant mt-0.5">Zero bank wires required</span>
</div>
<div class="bg-surface-container-low p-4 rounded-2xl border border-slate-200 flex flex-col justify-between">
<div class="flex items-center justify-between">
<span class="text-xs font-bold text-tertiary flex items-center gap-1.5"><span class="w-2 h-2 rounded-full bg-tertiary-container"></span> Brooklyn Node</span>
<span class="font-label-caps text-[10px] bg-tertiary-fixed text-on-tertiary-fixed px-2 py-0.5 rounded font-bold">DEBIT</span>
</div>
<div class="py-3">
<span class="font-body-sm text-body-sm text-on-surface-variant block">You owe Sarah Lin:</span>
<span class="font-numeric-balance-md text-numeric-balance-md font-bold text-tertiary">-$56.00</span>
<span class="text-[11px] text-on-surface-variant block mt-0.5">High-speed mesh router bill</span>
</div>
<span class="text-[10px] text-outline font-semibold">Origin: Brooklyn Loft #4B</span>
</div>
</div>
<div class="pt-4 border-t border-surface-container flex flex-col sm:flex-row items-center justify-between gap-3">
<div class="flex items-center gap-2">
<span class="material-symbols-outlined text-[18px] text-primary">lock_reset</span>
<span class="font-body-sm text-body-sm text-on-surface-variant">Bilateral netting hash: <code class="font-mono text-on-surface font-semibold text-[11px]">0x7c91..b903</code></span>
</div>
<button class="w-full sm:w-auto bg-primary hover:bg-on-primary-container text-white px-5 py-2.5 rounded-xl font-body-sm text-body-sm font-bold shadow-xs transition-colors flex items-center justify-center gap-2"><span class="material-symbols-outlined text-[18px]">bolt</span>Execute Autonomous Netting Pass</button>
</div>
</div>
</div>
<div class="lg:col-span-5 flex flex-col gap-6 lg:sticky lg:top-24">
<div class="bg-surface-container-lowest rounded-3xl p-6 border border-slate-200/90 shadow-sm">
<div class="flex items-center justify-between pb-4 border-b border-surface-container">
<div>
<h3 class="font-headline-sm text-headline-sm text-on-surface font-bold">Capital Equity Matrix</h3>
<p class="font-body-sm text-body-sm text-on-surface-variant">Multilateral fairness &amp; liquidity velocity parity</p>
</div>
<div class="w-8 h-8 rounded-xl bg-surface-container-low flex items-center justify-center text-outline"><span class="material-symbols-outlined text-[18px]">radar</span></div>
</div>
<div class="py-5 flex items-center justify-center">
<svg class="w-56 h-56" fill="none" viewbox="0 0 200 200">
<polygon points="100,20 176,64 176,136 100,180 24,136 24,64" stroke="#eaedff" stroke-width="1.5"></polygon>
<polygon points="100,45 152,75 152,125 100,155 48,125 48,75" stroke="#eaedff" stroke-width="1.5"></polygon>
<polygon points="100,70 128,86 128,114 100,130 72,114 72,86" stroke="#eaedff" stroke-width="1"></polygon>
<line stroke="#dae2fd" stroke-width="1" x1="100" x2="100" y1="100" y2="20"></line>
<line stroke="#dae2fd" stroke-width="1" x1="100" x2="176" y1="100" y2="64"></line>
<line stroke="#dae2fd" stroke-width="1" x1="100" x2="176" y1="100" y2="136"></line>
<line stroke="#dae2fd" stroke-width="1" x1="100" x2="100" y1="100" y2="180"></line>
<line stroke="#dae2fd" stroke-width="1" x1="100" x2="24" y1="100" y2="136"></line>
<line stroke="#dae2fd" stroke-width="1" x1="100" x2="24" y1="100" y2="64"></line>
<polygon fill="#10b981" fill-opacity="0.18" points="100,30 166,68 142,124 100,148 38,120 44,70" stroke="#10b981" stroke-width="2.2"></polygon>
<circle cx="100" cy="30" fill="#006c49" r="3.5"></circle>
<circle cx="166" cy="68" fill="#006c49" r="3.5"></circle>
<circle cx="142" cy="124" fill="#006c49" r="3.5"></circle>
<circle cx="100" cy="148" fill="#006c49" r="3.5"></circle>
<circle cx="38" cy="120" fill="#006c49" r="3.5"></circle>
<circle cx="44" cy="70" fill="#006c49" r="3.5"></circle>
<text class="fill-current text-on-surface-variant font-label-caps text-[9px] font-bold" text-anchor="middle" x="100" y="14">UPFRONT LEAD</text>
<text class="fill-current text-on-surface-variant font-label-caps text-[9px] font-bold" text-anchor="start" x="180" y="66">SPEED</text>
<text class="fill-current text-on-surface-variant font-label-caps text-[9px] font-bold" text-anchor="start" x="180" y="142">RATIO</text>
<text class="fill-current text-on-surface-variant font-label-caps text-[9px] font-bold" text-anchor="middle" x="100" y="195">EQUAL RATIO</text>
<text class="fill-current text-on-surface-variant font-label-caps text-[9px] font-bold" text-anchor="end" x="20" y="142">LIQUIDITY</text>
<text class="fill-current text-on-surface-variant font-label-caps text-[9px] font-bold" text-anchor="end" x="20" y="66">CONSENSUS</text>
</svg>
</div>
<div class="pt-3 border-t border-surface-container flex items-center justify-between">
<div><span class="font-label-caps text-[11px] text-on-surface-variant uppercase font-semibold">Parity Rating</span><div class="font-title-md text-title-md font-bold text-on-surface">Equity Fairness Index</div></div>
<div class="text-right"><span class="font-numeric-balance-lg text-numeric-balance-lg text-primary font-extrabold">9.8</span><span class="font-body-sm text-body-sm text-outline font-semibold">/ 10.0</span></div>
</div>
</div>
<div class="bg-surface-container-lowest rounded-3xl p-6 border border-slate-200/90 shadow-sm">
<div class="flex items-center justify-between pb-4 border-b border-surface-container">
<div>
<h3 class="font-headline-sm text-headline-sm text-on-surface font-bold">Velocity &amp; Attribution</h3>
<p class="font-body-sm text-body-sm text-on-surface-variant">Top upfront lenders &amp; rapid responders</p>
</div>
<span class="font-label-caps text-[10px] bg-primary-fixed text-on-primary-fixed px-2 py-0.5 rounded font-bold">PEER RANK</span>
</div>
<div class="divide-y divide-surface-container pt-2">
<div class="py-3 flex items-center justify-between">
<div class="flex items-center gap-2.5">
<div class="w-9 h-9 rounded-xl bg-secondary-fixed text-secondary flex items-center justify-center font-bold text-[12px] shadow-xs">KW</div>
<div><span class="font-title-md text-title-md font-bold text-on-surface block">Kevin Wong</span><span class="text-[11px] text-on-surface-variant">Fronted $1,890.00 across 2 pods</span></div>
</div>
<span class="font-label-caps text-[10px] font-bold bg-secondary-fixed-dim/40 text-on-secondary-fixed px-2 py-1 rounded-md">TOP UPFRONT PAYER</span>
</div>
<div class="py-3 flex items-center justify-between">
<div class="flex items-center gap-2.5">
<div class="w-9 h-9 rounded-xl bg-primary-fixed text-primary flex items-center justify-center font-bold text-[12px] shadow-xs">SL</div>
<div><span class="font-title-md text-title-md font-bold text-on-surface block">Sarah Lin</span><span class="text-[11px] text-on-surface-variant">14 min avg turnaround</span></div>
</div>
<span class="font-label-caps text-[10px] font-bold bg-primary-fixed text-on-primary-fixed px-2 py-1 rounded-md flex items-center gap-1"><span class="material-symbols-outlined text-[12px]">bolt</span> LIGHTNING</span>
</div>
<div class="py-3 flex items-center justify-between">
<div class="flex items-center gap-2.5">
<div class="w-9 h-9 rounded-xl bg-tertiary-fixed text-tertiary flex items-center justify-center font-bold text-[12px] shadow-xs">MV</div>
<div><span class="font-title-md text-title-md font-bold text-on-surface block">Marcus Vance</span><span class="text-[11px] text-on-surface-variant">100% on-time settlement rate</span></div>
</div>
<span class="font-label-caps text-[10px] font-bold bg-surface-container-high text-on-surface px-2 py-1 rounded-md">STEADY 100%</span>
</div>
</div>
</div>
<div class="bg-surface-container-lowest rounded-3xl p-6 border border-slate-200/90 shadow-sm relative overflow-hidden">
<div class="flex items-start justify-between pb-3">
<div class="flex items-center gap-3">
<div class="w-10 h-10 rounded-2xl bg-primary-fixed/60 text-primary flex items-center justify-center"><span class="material-symbols-outlined text-[22px]">savings</span></div>
<div>
<h4 class="font-title-md text-title-md font-bold text-on-surface">Shared Reserve Vault</h4>
<span class="font-label-caps text-[10px] text-on-surface-variant uppercase font-semibold">Idle Float Accumulator</span>
</div>
</div>
<span class="font-label-caps text-[11px] bg-primary-container text-white px-2.5 py-0.5 rounded-full font-bold">APY 4.2%</span>
</div>
<div class="bg-surface-container-low p-4 rounded-2xl mt-2 flex items-center justify-between border border-slate-200">
<div>
<span class="text-[11px] text-on-surface-variant font-medium">Current Vault Balance</span>
<div class="font-numeric-balance-lg text-numeric-balance-lg font-extrabold text-on-surface">$1,420.00</div>
</div>
<div class="text-right">
<span class="text-[11px] text-primary font-bold">+$14.82 this month</span>
<span class="text-[10px] text-on-surface-variant block">Shared pro-rata</span>
</div>
</div>
<div class="mt-3 flex items-center justify-between">
<span class="text-[11px] text-outline font-medium">Automatic daily compounding</span>
<button class="font-bold text-primary text-[12px] hover:underline">Vault Policy</button>
</div>
</div>
<div class="bg-surface-container-lowest rounded-3xl p-6 border border-slate-200/90 shadow-sm">
<div class="flex items-center justify-between pb-3 border-b border-surface-container">
<div class="flex items-center gap-2">
<span class="material-symbols-outlined text-primary text-[20px]">verified_user</span>
<h4 class="font-title-md text-title-md font-bold text-on-surface">Merkle Cohort Audit</h4>
</div>
<span class="font-label-caps text-[10px] bg-primary-fixed text-on-primary-fixed px-2 py-0.5 rounded font-bold">ZERO DRIFT</span>
</div>
<div class="pt-3 space-y-2">
<div class="bg-surface-container-low p-3 rounded-xl border border-slate-200 text-left">
<span class="font-label-caps text-[10px] text-on-surface-variant uppercase block">SHA-256 Ledger Root</span>
<span class="font-mono text-[11px] font-bold text-on-surface break-all">0x8f2a67e01b3d...c391bb740</span>
</div>
<div class="flex items-center justify-between text-body-sm text-[12px] pt-1">
<span class="text-on-surface-variant">Consensus Validation:</span>
<span class="font-semibold text-primary">All 17 Nodes Signed</span>
</div>
<div class="flex items-center justify-between text-body-sm text-[12px]">
<span class="text-on-surface-variant">Last Cryptographic Proof:</span>
<span class="font-semibold text-on-surface">Today, 14:02 UTC</span>
</div>
</div>
<button class="w-full mt-4 bg-surface-container-high hover:bg-surface-container text-on-surface font-bold text-body-sm text-body-sm py-2.5 rounded-xl border border-slate-200 transition-colors flex items-center justify-center gap-1.5 shadow-xs"><span class="material-symbols-outlined text-[18px] text-primary">download</span>Download Cohort CPA Binder</button>
</div>
</div>
</div>
</div>
</main><footer class="w-full bg-surface-container-lowest border-t border-surface-container-high mt-space-xl">
<div class="max-w-7xl mx-auto px-margin md:px-margin-tablet lg:px-margin-desktop py-space-lg flex flex-col md:flex-row items-center justify-between gap-space-md">
<div class="flex items-center gap-space-xs">
<span class="w-2.5 h-2.5 rounded-full bg-primary-container"></span>
<span class="font-body-sm text-body-sm text-on-surface-variant">© 2024 Tabsy Inc. One tab. All sorted.</span>
</div>
<div class="flex flex-wrap items-center justify-center gap-space-md font-body-sm text-body-sm text-on-surface-variant">
<a class="hover:text-on-surface transition-colors" data-path="privacy" href="#">Privacy</a>
<a class="hover:text-on-surface transition-colors" data-path="terms" href="#">Terms</a>
<a class="hover:text-on-surface transition-colors" data-path="transparency" href="#">Transparency</a>
<a class="hover:text-on-surface transition-colors" data-path="support" href="#">Support</a>
</div>
</div>
</footer>
`;

export default function GroupWiseAnalysis() {
  return <div dangerouslySetInnerHTML={{ __html: html }} />;
}
