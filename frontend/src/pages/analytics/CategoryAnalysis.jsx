const html = `
<header class="fixed top-0 w-full z-50 bg-surface/85 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]"><div class="h-20 max-w-7xl mx-auto px-margin md:px-margin-tablet lg:px-margin-desktop flex items-center justify-between gap-space-md"><div class="flex items-center gap-space-lg"><div class="flex flex-col select-none cursor-pointer"><div class="flex items-center gap-space-xs"><span class="w-3 h-3 rounded-full bg-primary-container"></span><span class="font-headline-sm text-headline-sm text-on-surface font-bold tracking-tight">Tabsy</span></div><span class="font-body-sm text-body-sm text-on-surface-variant font-normal -mt-1 hidden sm:inline">One tab. All sorted.</span></div><nav class="hidden xl:flex items-center gap-space-xs"><a class="px-3 py-2 rounded-xl font-body-md text-body-md text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-all" data-path="dashboard" href="#">Dashboard</a><a class="px-3 py-2 rounded-xl font-body-md text-body-md text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-all" data-path="groups" href="#">Groups</a><a class="px-3 py-2 rounded-xl font-body-md text-body-md text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-all" data-path="expenses" href="#">Expenses</a><a class="px-3 py-2 rounded-xl font-body-md text-body-md bg-surface-container-high text-primary font-bold shadow-xs transition-all" data-path="analytics-overview" href="#">Analytics</a><a class="px-3 py-2 rounded-xl font-body-md text-body-md text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-all" data-path="friends" href="#">Friends</a><a class="px-3 py-2 rounded-xl font-body-md text-body-md text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-all" data-path="balances" href="#">Balances</a><a class="px-3 py-2 rounded-xl font-body-md text-body-md text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-all" data-path="quick-actions" href="#">Quick Actions</a></nav></div><div class="flex items-center gap-space-sm"><div class="relative hidden sm:flex items-center"><div class="flex items-center bg-surface-container-low hover:bg-surface-container px-3 py-1.5 rounded-xl transition-all cursor-pointer w-48 md:w-56"><span class="material-symbols-outlined text-outline text-[18px] mr-2">search</span><span class="font-body-sm text-body-sm text-on-surface-variant flex-1">Search categories...</span><kbd class="bg-surface-container-lowest font-label-caps text-label-caps text-on-surface-variant px-1.5 py-0.5 rounded shadow-[0_1px_2px_rgba(0,0,0,0.05)]">K</kbd></div></div><div class="flex items-center gap-1.5 bg-primary-fixed px-3 py-1.5 rounded-full select-none shadow-xs"><span class="w-2 h-2 rounded-full bg-primary animate-pulse"></span><span class="font-label-caps text-label-caps text-on-primary-fixed font-bold tracking-wider">SETTLED 94%</span></div><div class="w-8 h-8 rounded-full bg-primary flex items-center justify-center shrink-0 cursor-pointer shadow-[0_2px_6px_rgba(0,108,73,0.2)]"><span class="material-symbols-outlined text-on-primary text-[18px]">person</span></div></div></div></header><main class="w-full pt-20 bg-surface flex-grow max-w-7xl mx-auto px-margin md:px-margin-tablet lg:px-margin-desktop"><div class="flex flex-col w-full pb-space-xl">
<div class="w-full pt-space-md pb-space-sm flex flex-col md:flex-row md:items-center justify-between gap-space-md">
<div class="flex items-center gap-space-xs overflow-x-auto py-1 no-scrollbar">
<a class="px-3.5 py-1.5 rounded-full font-body-sm text-body-sm text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors shrink-0" href="#">Overview</a>
<a class="px-3.5 py-1.5 rounded-full font-body-sm text-body-sm text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors shrink-0" href="#">Monthly Report</a>
<a class="px-3.5 py-1.5 rounded-full font-body-sm text-body-sm text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors shrink-0" href="#">Yearly Report</a>
<a class="px-4 py-1.5 rounded-full font-body-sm text-body-sm font-bold bg-primary text-on-primary shrink-0 shadow-xs" href="#">Categories</a>
<a class="px-3.5 py-1.5 rounded-full font-body-sm text-body-sm text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors shrink-0" href="#">Groups</a>
<a class="px-3.5 py-1.5 rounded-full font-body-sm text-body-sm text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors shrink-0" href="#">Individual</a>
<a class="px-3.5 py-1.5 rounded-full font-body-sm text-body-sm text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors shrink-0" href="#">Trends</a>
<a class="px-3.5 py-1.5 rounded-full font-body-sm text-body-sm text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors shrink-0" href="#">Export &amp; Statements</a>
</div>
<div class="flex items-center gap-space-xs shrink-0 self-start md:self-auto">
<div class="flex items-center bg-surface-container-low p-1 rounded-full">
<button class="px-3 py-1 rounded-full font-body-sm text-body-sm font-bold bg-surface-container-lowest text-on-surface shadow-xs">May 2024</button>
<button class="px-3 py-1 rounded-full font-body-sm text-body-sm text-on-surface-variant hover:text-on-surface font-medium transition-colors">Custom Range</button>
</div>
<button class="flex items-center bg-surface-container-low px-3 py-1.5 rounded-full hover:bg-surface-container transition-colors text-on-surface">
<span class="material-symbols-outlined text-[16px] text-on-surface-variant mr-1.5">tune</span>
<span class="font-body-sm text-body-sm font-semibold">Filters</span>
</button>
</div>
</div>
<div class="mt-space-md mb-space-md flex flex-col md:flex-row md:items-end justify-between gap-space-sm">
<div>
<div class="flex items-center gap-space-xs mb-1">
<span class="font-label-caps text-label-caps text-primary tracking-widest uppercase font-bold">Category Drift Studio</span>
<span class="w-1.5 h-1.5 rounded-full bg-primary-container"></span>
<span class="font-body-sm text-body-sm text-on-surface-variant">May 1 – May 31, 2024 • Ledger Invariant</span>
</div>
<h1 class="font-headline-lg text-headline-lg text-on-surface font-extrabold tracking-tight">Category Analysis &amp; Allocation</h1>
</div>
<div class="flex items-center gap-2">
<span class="font-label-caps text-label-caps px-2.5 py-1 rounded-full bg-surface-container-low text-on-surface font-semibold border border-outline-variant/30">Auto-Calibration: ON</span>
<span class="font-label-caps text-label-caps px-2.5 py-1 rounded-full bg-primary-fixed text-on-primary-fixed font-bold">Ledger Clean</span>
</div>
</div>
<section class="w-full mb-space-lg grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-md">
<div class="bg-[#e0f2fe] p-space-md rounded-2xl flex flex-col justify-between shadow-xs">
<div class="flex items-center justify-between">
<span class="font-label-caps text-label-caps uppercase font-bold text-on-surface/70 tracking-wider">Gross Shared Spend</span>
<span class="material-symbols-outlined text-on-surface text-[18px]">account_balance_wallet</span>
</div>
<div class="mt-2">
<div class="font-numeric-balance-lg text-numeric-balance-lg font-extrabold text-on-surface">$3,428.50</div>
<p class="font-body-sm text-body-sm text-on-surface-variant mt-0.5">28 pooled expenses across 5 streams</p>
</div>
</div>
<div class="bg-[#d1fae5] p-space-md rounded-2xl flex flex-col justify-between shadow-xs">
<div class="flex items-center justify-between">
<span class="font-label-caps text-label-caps uppercase font-bold text-on-surface/70 tracking-wider">Your Adjusted Burden</span>
<span class="font-label-caps text-label-caps px-2 py-0.5 rounded-full bg-surface-container-lowest text-primary font-bold shadow-xs">29.8% Share</span>
</div>
<div class="mt-2">
<div class="font-numeric-balance-lg text-numeric-balance-lg font-extrabold text-on-surface">$1,024.12</div>
<p class="font-body-sm text-body-sm text-on-surface-variant mt-0.5">Weighted tab after line-item split</p>
</div>
</div>
<div class="bg-[#fef3c7] p-space-md rounded-2xl flex flex-col justify-between shadow-xs">
<div class="flex items-center justify-between">
<span class="font-label-caps text-label-caps uppercase font-bold text-on-surface/70 tracking-wider">Fronted Category Capital</span>
<span class="material-symbols-outlined text-on-surface text-[18px]">verified</span>
</div>
<div class="mt-2">
<div class="font-numeric-balance-lg text-numeric-balance-lg font-extrabold text-on-surface">$2,404.38</div>
<p class="font-body-sm text-body-sm text-on-surface-variant mt-0.5">100% reimbursed to linked cards</p>
</div>
</div>
<div class="bg-[#ede9fe] p-space-md rounded-2xl flex flex-col justify-between shadow-xs">
<div class="flex items-center justify-between">
<span class="font-label-caps text-label-caps uppercase font-bold text-on-surface/70 tracking-wider">Netting Drift &amp; Invariance</span>
<span class="font-label-caps text-label-caps px-2 py-0.5 rounded-full bg-primary-container text-on-primary-container font-bold">Zero-Loss</span>
</div>
<div class="mt-2">
<div class="font-numeric-balance-lg text-numeric-balance-lg font-extrabold text-on-surface">$0.00 Drift</div>
<p class="font-body-sm text-body-sm text-on-surface-variant mt-0.5">5 categories mathematically locked</p>
</div>
</div>
</section>
<div class="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
<div class="lg:col-span-8 space-y-space-lg">
<section class="w-full bg-surface-container-lowest rounded-3xl p-space-md md:p-space-lg shadow-sm border border-outline-variant/20">
<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-space-md">
<div>
<h2 class="font-headline-sm text-headline-sm text-on-surface font-bold">Category Allocation &amp; Trajectory</h2>
<p class="font-body-sm text-body-sm text-on-surface-variant mt-0.5">Aggregate pool distribution and live line-item drilldown</p>
</div>
<span class="font-label-caps text-label-caps px-2.5 py-1 rounded-full bg-surface-container text-on-surface font-bold self-start sm:self-auto">5 ACTIVE CATEGORIES</span>
</div>
<div class="w-full">
<div class="w-full h-3.5 rounded-full overflow-hidden flex gap-1 bg-surface-container-low p-0.5 shadow-2xs">
<div class="h-full rounded-full bg-[#e0f2fe] hover:opacity-80 transition-opacity cursor-pointer" style="width: 36.4%" title="Lodging $1,250 (36.4%)"></div>
<div class="h-full rounded-full bg-[#d1fae5] hover:opacity-80 transition-opacity cursor-pointer" style="width: 24.5%" title="Groceries $842.10 (24.5%)"></div>
<div class="h-full rounded-full bg-[#fee2e2] ring-2 ring-error/50 hover:opacity-80 transition-opacity cursor-pointer" style="width: 17.0%" title="Dining &amp; Social $584.20 (17.0%) - Active"></div>
<div class="h-full rounded-full bg-[#ede9fe] hover:opacity-80 transition-opacity cursor-pointer" style="width: 11.4%" title="Utilities $390.00 (11.4%)"></div>
<div class="h-full rounded-full bg-[#fef3c7] hover:opacity-80 transition-opacity cursor-pointer" style="width: 10.7%" title="Transport $362.20 (10.6%)"></div>
</div>
<div class="flex flex-wrap items-center justify-between gap-2 mt-2 font-body-sm text-body-sm text-on-surface-variant">
<div class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-[#e0f2fe]"></span><span>Lodging $1,250.00 (36.4%)</span></div>
<div class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-[#d1fae5]"></span><span>Groceries $842.10 (24.5%)</span></div>
<div class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-[#fee2e2]"></span><span class="font-bold text-on-surface">Dining $584.20 (17.0%)</span></div>
<div class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-[#ede9fe]"></span><span>Utilities $390 (11.4%)</span></div>
<div class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-[#fef3c7]"></span><span>Transport $362.20 (10.6%)</span></div>
</div>
</div>
<div class="flex items-center gap-space-xs overflow-x-auto pt-space-md pb-space-xs no-scrollbar">
<button class="px-3.5 py-1.5 rounded-full font-body-sm text-body-sm text-on-surface-variant hover:text-on-surface hover:bg-surface-container font-medium transition-colors shrink-0">Lodging</button>
<button class="px-3.5 py-1.5 rounded-full font-body-sm text-body-sm text-on-surface-variant hover:text-on-surface hover:bg-surface-container font-medium transition-colors shrink-0">Groceries</button>
<button class="px-4 py-1.5 rounded-full font-body-sm text-body-sm font-bold bg-[#fee2e2] text-on-surface shrink-0 shadow-xs ring-1 ring-tertiary-container">Dining &amp; Social</button>
<button class="px-3.5 py-1.5 rounded-full font-body-sm text-body-sm text-on-surface-variant hover:text-on-surface hover:bg-surface-container font-medium transition-colors shrink-0">Utilities &amp; Wifi</button>
<button class="px-3.5 py-1.5 rounded-full font-body-sm text-body-sm text-on-surface-variant hover:text-on-surface hover:bg-surface-container font-medium transition-colors shrink-0">Transport</button>
</div>
<div class="mt-space-md p-space-md md:p-space-lg rounded-2xl bg-[#fff7f7] border border-tertiary-fixed flex flex-col gap-space-md">
<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm pb-space-sm border-b border-surface-container">
<div class="flex items-center gap-space-sm">
<div class="w-10 h-10 rounded-2xl bg-[#fee2e2] flex items-center justify-center text-on-surface shadow-xs">
<span class="material-symbols-outlined text-[22px]">restaurant</span>
</div>
<div>
<h3 class="font-headline-sm text-headline-sm text-on-surface font-bold">Dining &amp; Social Active Ledger</h3>
<span class="font-body-sm text-body-sm text-on-surface-variant">22 pooled outings • 4 participants</span>
</div>
</div>
<div class="flex items-baseline gap-space-md">
<div class="text-right">
<span class="font-label-caps text-label-caps text-on-surface-variant uppercase">Group Total</span>
<div class="font-numeric-balance-lg text-numeric-balance-lg font-bold text-on-surface">$584.20</div>
</div>
<div class="text-right">
<span class="font-label-caps text-label-caps text-primary uppercase">Your Tab</span>
<div class="font-numeric-balance-lg text-numeric-balance-lg font-bold text-primary">$186.90 <span class="text-xs font-normal text-on-surface-variant">(32.0%)</span></div>
</div>
</div>
</div>
<div class="p-3 bg-surface-container-lowest rounded-xl flex items-center justify-between gap-space-sm">
<div class="flex items-center gap-2">
<span class="material-symbols-outlined text-primary text-[20px]">tune</span>
<span class="font-body-sm text-body-sm text-on-surface font-medium">Fair-Share Variance Gauge:</span>
<span class="font-body-sm text-body-sm text-primary font-bold">You paid 9.3% less than equal split due to itemized exclusions</span>
</div>
<span class="font-label-caps text-label-caps px-2 py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed font-bold shrink-0">FAIR ADJUSTED</span>
</div>
<div>
<span class="font-label-caps text-label-caps text-on-surface-variant uppercase font-bold tracking-wider mb-2 block">Itemized Line-Item Allocations</span>
<div class="grid grid-cols-1 sm:grid-cols-2 gap-space-xs">
<div class="p-2.5 rounded-xl bg-surface-container-lowest flex items-center justify-between shadow-2xs hover:bg-surface transition-colors">
<div class="flex items-center gap-2">
<span class="material-symbols-outlined text-[16px] text-primary">receipt_long</span>
<span class="font-body-sm text-body-sm font-semibold text-on-surface">Wood-Fired Margherita</span>
</div>
<div class="flex items-center gap-2">
<span class="font-numeric-balance-md text-body-md font-bold text-on-surface">$22.00</span>
<span class="font-label-caps text-label-caps px-1.5 py-0.5 rounded bg-surface-container text-on-surface-variant">OCR</span>
</div>
</div>
<div class="p-2.5 rounded-xl bg-surface-container-lowest flex items-center justify-between shadow-2xs hover:bg-surface transition-colors">
<div class="flex items-center gap-2">
<span class="material-symbols-outlined text-[16px] text-primary">receipt_long</span>
<span class="font-body-sm text-body-sm font-semibold text-on-surface">Burrata Heirloom</span>
</div>
<div class="flex items-center gap-2">
<span class="font-numeric-balance-md text-body-md font-bold text-on-surface">$18.50</span>
<span class="font-label-caps text-label-caps px-1.5 py-0.5 rounded bg-surface-container text-on-surface-variant">OCR</span>
</div>
</div>
<div class="p-2.5 rounded-xl bg-surface-container-lowest flex items-center justify-between shadow-2xs hover:bg-surface transition-colors">
<div class="flex items-center gap-2">
<span class="material-symbols-outlined text-[16px] text-primary">no_drinks</span>
<div>
<span class="font-body-sm text-body-sm font-semibold text-on-surface">Spritz Cocktails (x3)</span>
<span class="block text-[11px] text-outline font-normal">Excluded from 2 non-drinkers</span>
</div>
</div>
<div class="flex items-center gap-2">
<span class="font-numeric-balance-md text-body-md font-bold text-on-surface">$45.00</span>
<span class="font-label-caps text-label-caps px-1.5 py-0.5 rounded bg-[#fee2e2] text-error font-bold">EXCL</span>
</div>
</div>
<div class="p-2.5 rounded-xl bg-surface-container-lowest flex items-center justify-between shadow-2xs hover:bg-surface transition-colors">
<div class="flex items-center gap-2">
<span class="material-symbols-outlined text-[16px] text-primary">percent</span>
<span class="font-body-sm text-body-sm font-semibold text-on-surface">Tip &amp; Service Charge (20%)</span>
</div>
<div class="flex items-center gap-2">
<span class="font-numeric-balance-md text-body-md font-bold text-on-surface">$17.10</span>
<span class="font-label-caps text-label-caps px-1.5 py-0.5 rounded bg-surface-container text-on-surface-variant">PRO-RATA</span>
</div>
</div>
</div>
</div>
</div>
</section>
<section class="w-full bg-surface-container-lowest rounded-3xl p-space-md md:p-space-lg shadow-sm border border-outline-variant/20">
<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm mb-space-md">
<div>
<h2 class="font-headline-sm text-headline-sm text-on-surface font-bold">Category Efficiency &amp; Fairness Matrix</h2>
<p class="font-body-sm text-body-sm text-on-surface-variant mt-0.5">Automated balance calibration based on shared ledger allocations</p>
</div>
<div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
<button class="px-3 py-1 rounded-full font-label-caps text-label-caps font-bold bg-on-surface text-surface-container-lowest shadow-xs">ALL (5)</button>
<button class="px-3 py-1 rounded-full font-label-caps text-label-caps font-bold bg-[#fee2e2] text-error hover:bg-[#ffdad6] transition-colors">NEAR CAP (1)</button>
<button class="px-3 py-1 rounded-full font-label-caps text-label-caps font-bold bg-surface-container text-on-surface hover:bg-surface-container-high transition-colors">EQUAL SPLIT (3)</button>
<button class="px-3 py-1 rounded-full font-label-caps text-label-caps font-bold bg-surface-container text-on-surface hover:bg-surface-container-high transition-colors">CUSTOM WEIGHTED (2)</button>
</div>
</div>
<div class="overflow-x-auto -mx-space-md md:mx-0">
<table class="w-full text-left border-collapse">
<thead>
<tr class="bg-surface-container-low text-on-surface-variant">
<th class="py-2.5 px-3 rounded-l-xl font-label-caps text-label-caps uppercase">Category</th>
<th class="py-2.5 px-3 font-label-caps text-label-caps uppercase">Volume</th>
<th class="py-2.5 px-3 font-label-caps text-label-caps uppercase">Group vs Mine</th>
<th class="py-2.5 px-3 font-label-caps text-label-caps uppercase">Txns</th>
<th class="py-2.5 px-3 font-label-caps text-label-caps uppercase">Split Accuracy</th>
<th class="py-2.5 px-3 rounded-r-xl font-label-caps text-label-caps uppercase text-right">Guardrail Alert</th>
</tr>
</thead>
<tbody class="divide-y-0">
<tr class="hover:bg-surface-container-low/60 transition-colors">
<td class="py-3 px-3">
<div class="flex items-center gap-space-xs">
<div class="w-7 h-7 rounded-xl bg-[#e0f2fe] flex items-center justify-center text-on-surface">
<span class="material-symbols-outlined text-[16px]">villa</span>
</div>
<span class="font-body-md text-body-md font-semibold text-on-surface">Lodging &amp; Cabins</span>
</div>
</td>
<td class="py-3 px-3 font-numeric-balance-md text-numeric-balance-md font-semibold text-on-surface">$1,250.00</td>
<td class="py-3 px-3">
<div class="flex flex-col">
<span class="font-body-sm text-body-sm text-on-surface-variant font-medium">Mine: $312.50</span>
<span class="font-label-caps text-label-caps text-outline">Group: $937.50</span>
</div>
</td>
<td class="py-3 px-3 font-body-md text-body-md text-on-surface-variant">3</td>
<td class="py-3 px-3">
<div class="flex items-center gap-1.5">
<span class="font-body-sm text-body-sm font-bold text-primary">100%</span>
<span class="material-symbols-outlined text-primary text-[14px]">check_circle</span>
</div>
</td>
<td class="py-3 px-3 text-right">
<button class="px-2.5 py-1 rounded-full bg-surface-container text-on-surface font-body-sm text-body-sm hover:bg-surface-container-high transition-colors font-medium">Set Alert</button>
</td>
</tr>
<tr class="hover:bg-surface-container-low/60 transition-colors">
<td class="py-3 px-3">
<div class="flex items-center gap-space-xs">
<div class="w-7 h-7 rounded-xl bg-[#d1fae5] flex items-center justify-center text-on-surface">
<span class="material-symbols-outlined text-[16px]">shopping_basket</span>
</div>
<span class="font-body-md text-body-md font-semibold text-on-surface">Groceries &amp; Pantry</span>
</div>
</td>
<td class="py-3 px-3 font-numeric-balance-md text-numeric-balance-md font-semibold text-on-surface">$842.10</td>
<td class="py-3 px-3">
<div class="flex flex-col">
<span class="font-body-sm text-body-sm text-on-surface-variant font-medium">Mine: $210.52</span>
<span class="font-label-caps text-label-caps text-outline">Group: $631.58</span>
</div>
</td>
<td class="py-3 px-3 font-body-md text-body-md text-on-surface-variant">18</td>
<td class="py-3 px-3">
<div class="flex items-center gap-1.5">
<span class="font-body-sm text-body-sm font-bold text-primary">98%</span>
<span class="material-symbols-outlined text-primary text-[14px]">check_circle</span>
</div>
</td>
<td class="py-3 px-3 text-right">
<button class="px-2.5 py-1 rounded-full bg-surface-container text-on-surface font-body-sm text-body-sm hover:bg-surface-container-high transition-colors font-medium">Set Alert</button>
</td>
</tr>
<tr class="bg-error-container/30 rounded-xl">
<td class="py-3 px-3 rounded-l-xl">
<div class="flex items-center gap-space-xs">
<div class="w-7 h-7 rounded-xl bg-[#fee2e2] flex items-center justify-center text-on-surface">
<span class="material-symbols-outlined text-[16px]">restaurant</span>
</div>
<span class="font-body-md text-body-md font-semibold text-on-surface">Dining &amp; Social</span>
</div>
</td>
<td class="py-3 px-3 font-numeric-balance-md text-numeric-balance-md font-semibold text-on-surface">$584.20</td>
<td class="py-3 px-3">
<div class="flex flex-col">
<span class="font-body-sm text-body-sm text-on-surface-variant font-medium">Mine: $186.90</span>
<span class="font-label-caps text-label-caps text-outline">Group: $397.30</span>
</div>
</td>
<td class="py-3 px-3 font-body-md text-body-md text-on-surface-variant">22</td>
<td class="py-3 px-3">
<div class="flex items-center gap-1.5">
<span class="font-body-sm text-body-sm font-bold text-error">91% Alert</span>
<span class="material-symbols-outlined text-error text-[14px]">warning</span>
</div>
</td>
<td class="py-3 px-3 rounded-r-xl text-right">
<span class="font-label-caps text-label-caps px-2 py-1 rounded-full bg-error text-on-error font-bold">97.3% Hit</span>
</td>
</tr>
<tr class="hover:bg-surface-container-low/60 transition-colors">
<td class="py-3 px-3">
<div class="flex items-center gap-space-xs">
<div class="w-7 h-7 rounded-xl bg-[#ede9fe] flex items-center justify-center text-on-surface">
<span class="material-symbols-outlined text-[16px]">wifi</span>
</div>
<span class="font-body-md text-body-md font-semibold text-on-surface">Utilities &amp; Wifi</span>
</div>
</td>
<td class="py-3 px-3 font-numeric-balance-md text-numeric-balance-md font-semibold text-on-surface">$390.00</td>
<td class="py-3 px-3">
<div class="flex flex-col">
<span class="font-body-sm text-body-sm text-on-surface-variant font-medium">Mine: $130.00</span>
<span class="font-label-caps text-label-caps text-outline">Group: $260.00</span>
</div>
</td>
<td class="py-3 px-3 font-body-md text-body-md text-on-surface-variant">4</td>
<td class="py-3 px-3">
<div class="flex items-center gap-1.5">
<span class="font-body-sm text-body-sm font-bold text-primary">100%</span>
<span class="material-symbols-outlined text-primary text-[14px]">check_circle</span>
</div>
</td>
<td class="py-3 px-3 text-right">
<button class="px-2.5 py-1 rounded-full bg-surface-container text-on-surface font-body-sm text-body-sm hover:bg-surface-container-high transition-colors font-medium">Set Alert</button>
</td>
</tr>
<tr class="hover:bg-surface-container-low/60 transition-colors">
<td class="py-3 px-3">
<div class="flex items-center gap-space-xs">
<div class="w-7 h-7 rounded-xl bg-[#fef3c7] flex items-center justify-center text-on-surface">
<span class="material-symbols-outlined text-[16px]">directions_car</span>
</div>
<span class="font-body-md text-body-md font-semibold text-on-surface">Transport &amp; Rentals</span>
</div>
</td>
<td class="py-3 px-3 font-numeric-balance-md text-numeric-balance-md font-semibold text-on-surface">$362.20</td>
<td class="py-3 px-3">
<div class="flex flex-col">
<span class="font-body-sm text-body-sm text-on-surface-variant font-medium">Mine: $184.20</span>
<span class="font-label-caps text-label-caps text-outline">Group: $178.00</span>
</div>
</td>
<td class="py-3 px-3 font-body-md text-body-md text-on-surface-variant">6</td>
<td class="py-3 px-3">
<div class="flex items-center gap-1.5">
<span class="font-body-sm text-body-sm font-bold text-on-surface">88%</span>
<span class="material-symbols-outlined text-outline text-[14px]">info</span>
</div>
</td>
<td class="py-3 px-3 text-right">
<button class="px-2.5 py-1 rounded-full bg-surface-container text-on-surface font-body-sm text-body-sm hover:bg-surface-container-high transition-colors font-medium">Set Alert</button>
</td>
</tr>
</tbody>
</table>
</div>
</section>
</div>
<div class="lg:col-span-4 space-y-space-lg">
<section class="w-full bg-surface-container-lowest rounded-3xl p-space-md md:p-space-lg shadow-sm border border-outline-variant/20 flex flex-col justify-between">
<div>
<div class="flex items-center justify-between mb-space-sm">
<div class="flex items-center gap-2">
<span class="w-2.5 h-2.5 rounded-full bg-error animate-pulse"></span>
<span class="font-label-caps text-label-caps font-bold text-error uppercase tracking-wider">Guardrail Threshold Studio</span>
</div>
<span class="material-symbols-outlined text-[20px] text-on-surface-variant cursor-pointer hover:text-on-surface">tune</span>
</div>
<h3 class="font-headline-sm text-headline-sm text-on-surface font-bold">Dining &amp; Social Cap</h3>
<p class="font-body-sm text-body-sm text-on-surface-variant mt-1 leading-relaxed">
      Active spending meter with automated group notification thresholds.
    </p>
<div class="mt-space-md p-space-md bg-surface-container-low rounded-2xl">
<div class="flex items-baseline justify-between mb-1.5">
<span class="font-numeric-balance-lg text-numeric-balance-lg font-extrabold text-on-surface">$584.20</span>
<span class="font-body-md text-body-md font-semibold text-on-surface-variant">Cap: $600.00</span>
</div>
<div class="w-full h-3 rounded-full bg-surface-container overflow-hidden">
<div class="h-full rounded-full bg-error transition-all" style="width: 97.3%"></div>
</div>
<div class="mt-2.5 p-2 rounded-xl bg-error-container/50 border border-error/20 flex items-center justify-between font-body-sm text-body-sm">
<span class="text-error font-bold flex items-center gap-1">
<span class="material-symbols-outlined text-[16px]">warning</span> $15.80 remaining
      </span>
<span class="text-on-surface-variant font-semibold">97.3% consumed</span>
</div>
</div>
<div class="mt-space-md p-space-sm rounded-xl bg-surface-container-low flex items-center justify-between">
<div class="flex items-center gap-2">
<span class="material-symbols-outlined text-primary text-[18px]">cell_tower</span>
<span class="font-body-sm text-body-sm text-on-surface font-medium">Auto-ping group chat at 95% threshold</span>
</div>
<button class="w-10 h-6 rounded-full bg-primary relative p-0.5 transition-colors cursor-pointer" title="Toggle active">
<div class="w-5 h-5 rounded-full bg-surface-container-lowest shadow-sm translate-x-4 transition-transform"></div>
</button>
</div>
<div class="mt-space-sm p-space-sm rounded-xl bg-surface-container flex items-start gap-space-xs">
<span class="material-symbols-outlined text-[18px] text-primary shrink-0 mt-0.5">notifications_active</span>
<p class="font-body-sm text-body-sm text-on-surface leading-snug">
<strong class="font-semibold">Notification Rule:</strong> "Friendly informal nudge in group chat when dining exceeds $600/month."
      </p>
</div>
</div>
<div class="mt-space-lg pt-space-xs flex items-center gap-space-xs">
<button class="flex-1 py-2.5 rounded-2xl bg-primary text-on-primary font-body-sm text-body-sm font-bold shadow-xs hover:bg-on-primary-fixed-variant transition-colors flex items-center justify-center gap-1.5">
<span class="material-symbols-outlined text-[18px]">sliders</span>
      Adjust Category Caps
    </button>
<button class="px-3.5 py-2.5 rounded-2xl bg-surface-container text-on-surface hover:bg-surface-container-high transition-colors font-body-sm text-body-sm font-semibold flex items-center gap-1">
<span class="material-symbols-outlined text-[18px]">add</span>
      Add Guardrail
    </button>
</div>
</section>
<section class="w-full bg-surface-container-lowest rounded-3xl p-space-md md:p-space-lg shadow-sm border border-outline-variant/20">
<div class="flex items-center justify-between mb-space-sm">
<div>
<h3 class="font-headline-sm text-headline-sm text-on-surface font-bold">Sub-Category Tag Cloud</h3>
<p class="font-body-sm text-body-sm text-on-surface-variant mt-0.5">Line-item weights &amp; OCR attestation</p>
</div>
<span class="material-symbols-outlined text-outline text-[18px]">label</span>
</div>
<div class="flex flex-wrap items-center gap-1.5 my-space-sm">
<span class="px-3 py-1 rounded-full bg-[#d1fae5] text-on-surface font-body-sm text-body-sm flex items-center gap-1 cursor-pointer hover:opacity-90 transition-opacity">
<span class="font-semibold">Trader Joe's</span>
<span class="font-numeric-balance-md text-label-caps font-bold px-1.5 py-0.2 rounded-full bg-surface-container-lowest">42%</span>
</span>
<span class="px-3 py-1 rounded-full bg-[#e0f2fe] text-on-surface font-body-sm text-body-sm flex items-center gap-1 cursor-pointer hover:opacity-90 transition-opacity">
<span class="font-semibold">Airbnb Tahoe</span>
<span class="font-numeric-balance-md text-label-caps font-bold px-1.5 py-0.2 rounded-full bg-surface-container-lowest">100%</span>
</span>
<span class="px-3 py-1 rounded-full bg-[#ede9fe] text-on-surface font-body-sm text-body-sm flex items-center gap-1 cursor-pointer hover:opacity-90 transition-opacity">
<span class="font-semibold">ConEd Energy</span>
<span class="font-numeric-balance-md text-label-caps font-bold px-1.5 py-0.2 rounded-full bg-surface-container-lowest">100%</span>
</span>
<span class="px-3 py-1 rounded-full bg-[#d1fae5] text-on-surface font-body-sm text-body-sm flex items-center gap-1 cursor-pointer hover:opacity-90 transition-opacity">
<span class="font-semibold">Whole Foods</span>
<span class="font-numeric-balance-md text-label-caps font-bold px-1.5 py-0.2 rounded-full bg-surface-container-lowest">28%</span>
</span>
<span class="px-3 py-1 rounded-full bg-[#fee2e2] text-on-surface font-body-sm text-body-sm flex items-center gap-1 cursor-pointer hover:opacity-90 transition-opacity">
<span class="font-semibold">Palmetto Diner</span>
<span class="font-numeric-balance-md text-label-caps font-bold px-1.5 py-0.2 rounded-full bg-surface-container-lowest">18%</span>
</span>
<span class="px-3 py-1 rounded-full bg-[#fef3c7] text-on-surface font-body-sm text-body-sm flex items-center gap-1 cursor-pointer hover:opacity-90 transition-opacity">
<span class="font-semibold">Lift Tickets</span>
<span class="font-numeric-balance-md text-label-caps font-bold px-1.5 py-0.2 rounded-full bg-surface-container-lowest">65%</span>
</span>
<span class="px-3 py-1 rounded-full bg-[#fef3c7] text-on-surface font-body-sm text-body-sm flex items-center gap-1 cursor-pointer hover:opacity-90 transition-opacity">
<span class="font-semibold">Hertz SUV</span>
<span class="font-numeric-balance-md text-label-caps font-bold px-1.5 py-0.2 rounded-full bg-surface-container-lowest">50%</span>
</span>
</div>
<div class="mt-space-md p-space-md bg-surface-container-low rounded-2xl border border-surface-container">
<div class="flex items-center justify-between pb-2 border-b border-surface-container">
<div>
<div class="font-body-md text-body-md font-bold text-on-surface">Palmetto Table &amp; Bar</div>
<span class="font-body-sm text-body-sm text-on-surface-variant">Parsed May 18, 2024 • 9:42 PM</span>
</div>
<span class="font-label-caps text-label-caps px-2 py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed font-bold flex items-center gap-1">
<span class="material-symbols-outlined text-[13px]">verified</span> 99.4% OCR VERIFIED
    </span>
</div>
<div class="py-2 space-y-1 font-body-sm text-body-sm text-on-surface">
<div class="flex justify-between"><span>Subtotal (4 items)</span><span class="font-medium">$85.50</span></div>
<div class="flex justify-between"><span>Tax &amp; Hospitality Tip</span><span class="font-medium">$17.10</span></div>
<div class="flex justify-between font-bold pt-1 border-t border-surface-container"><span>Total Settled</span><span>$102.60</span></div>
</div>
<div class="pt-2 flex items-center justify-between">
<span class="font-body-sm text-body-sm text-on-surface-variant">Matched to: <strong>Dining &amp; Social</strong></span>
<button class="font-body-sm text-body-sm font-semibold text-primary hover:underline">View Scan</button>
</div>
</div>
</section>
<section class="w-full bg-[#f2f3ff] rounded-3xl p-space-md md:p-space-lg shadow-sm border border-outline-variant/30 flex flex-col justify-between">
<div>
<div class="flex items-center justify-between mb-2">
<div class="flex items-center gap-1.5">
<span class="material-symbols-outlined text-primary text-[20px]">enhanced_encryption</span>
<span class="font-label-caps text-label-caps uppercase font-bold text-primary tracking-wider">Merkle Category Audit</span>
</div>
<span class="font-label-caps text-label-caps px-2 py-0.5 rounded bg-surface-container-lowest text-on-surface font-mono font-bold">SHA-256</span>
</div>
<h3 class="font-title-md text-title-md text-on-surface font-bold">Cryptographic Zero-Drift Seal</h3>
<p class="font-body-sm text-body-sm text-on-surface-variant mt-1 leading-relaxed">
      Category tree invariant: checksum valid across all 28 ledger receipts. Zero rounding distortion recorded.
    </p>
<div class="mt-3 p-2 rounded-xl bg-surface-container-lowest font-mono text-[11px] text-on-surface-variant break-all select-all">
      0x7f9a...3c2e::cat_invariant_verified_ok
    </div>
</div>
<div class="mt-space-md pt-space-xs">
<button class="w-full py-2.5 rounded-2xl bg-surface-container-lowest text-on-surface hover:bg-surface-container hover:text-primary transition-all font-body-sm text-body-sm font-bold shadow-2xs border border-outline-variant/30 flex items-center justify-center gap-1.5">
<span class="material-symbols-outlined text-[18px]">file_download</span>
      Export Category CPA Pack
    </button>
</div>
</section>
</div>
</div>
</div></main><footer class="w-full bg-surface-container-lowest mt-space-xl border-t border-surface-container"><div class="max-w-7xl mx-auto px-margin md:px-margin-tablet lg:px-margin-desktop py-space-lg flex flex-col md:flex-row items-center justify-between gap-space-md"><div class="flex items-center gap-space-xs"><span class="font-body-sm text-body-sm text-on-surface-variant">© 2024 Tabsy Inc. One tab. All sorted.</span></div><div class="flex flex-wrap items-center justify-center gap-space-md font-body-sm text-body-sm text-on-surface-variant"><a class="hover:text-on-surface transition-colors" data-path="privacy" href="#">Privacy</a><a class="hover:text-on-surface transition-colors" data-path="terms" href="#">Terms</a><a class="hover:text-on-surface transition-colors" data-path="transparency" href="#">Transparency</a><a class="hover:text-on-surface transition-colors" data-path="support" href="#">Support</a></div></div></footer>
`;

export default function CategoryAnalysis() {
  return <div dangerouslySetInnerHTML={{ __html: html }} />;
}
