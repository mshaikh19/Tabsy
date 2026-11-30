const html = `
<header class="fixed top-0 w-full z-50 bg-surface/90 backdrop-blur-xl border-b border-border-clean/80">
<div class="h-20 max-w-7xl mx-auto px-margin md:px-margin-tablet lg:px-margin-desktop flex items-center justify-between gap-space-md">
<div class="flex items-center gap-space-lg">
<div class="flex flex-col select-none cursor-pointer">
<div class="flex items-center gap-space-xs">
<span class="w-3.5 h-3.5 rounded-full bg-primary-container shadow-sm"></span>
<span class="font-headline-sm text-headline-sm text-on-surface font-extrabold tracking-tight">Tabsy</span>
</div>
<span class="font-body-sm text-body-sm text-on-surface-variant font-normal -mt-1 hidden sm:inline">One tab. All sorted.</span>
</div>
<nav class="hidden xl:flex items-center gap-1">
<a class="px-3 py-2 rounded-xl font-body-md text-body-md text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-all" href="#">Dashboard</a>
<a class="px-3 py-2 rounded-xl font-body-md text-body-md text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-all" href="#">Groups</a>
<a class="px-3 py-2 rounded-xl font-body-md text-body-md text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-all" href="#">Expenses</a>
<a class="px-3 py-2 rounded-xl font-body-md text-body-md bg-surface-container text-primary font-bold transition-all shadow-sm" href="#">Analytics</a>
<a class="px-3 py-2 rounded-xl font-body-md text-body-md text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-all" href="#">Friends</a>
<a class="px-3 py-2 rounded-xl font-body-md text-body-md text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-all" href="#">Balances</a>
<a class="px-3 py-2 rounded-xl font-body-md text-body-md text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-all" href="#">Activity</a>
<a class="px-3 py-2 rounded-xl font-body-md text-body-md text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-all" href="#">Settings</a>
</nav>
</div>
<div class="flex items-center gap-space-sm">
<div class="relative hidden sm:flex items-center">
<div class="flex items-center bg-surface-container-low hover:bg-surface-container px-3.5 py-1.5 rounded-xl border border-border-clean/60 transition-all cursor-pointer w-48 md:w-56">
<span class="material-symbols-outlined text-outline text-[18px] mr-2">search</span>
<span class="font-body-sm text-body-sm text-on-surface-variant flex-1">Search statements...</span>
<kbd class="bg-surface-container-lowest font-label-caps text-label-caps text-on-surface-variant px-1.5 py-0.5 rounded border border-border-clean/80 shadow-xs">⌘K</kbd>
</div>
</div>
<div class="flex items-center gap-1.5 bg-[#d1fae5] border border-[#a7f3d0] px-3 py-1.5 rounded-full select-none">
<span class="w-2 h-2 rounded-full bg-primary-container animate-pulse"></span>
<span class="font-label-caps text-label-caps text-on-primary-container font-bold tracking-wider">SETTLED 94%</span>
</div>
<button class="w-9 h-9 rounded-xl bg-surface-container-low hover:bg-surface-container border border-border-clean/60 flex items-center justify-center text-on-surface-variant hover:text-on-surface transition-all">
<span class="material-symbols-outlined text-[20px]">notifications</span>
</button>
<div class="flex items-center gap-2 pl-1 cursor-pointer">
<div class="w-9 h-9 rounded-xl bg-primary flex items-center justify-center text-on-primary font-bold text-sm shadow-sm ring-2 ring-primary/20">
            AR
          </div>
<span class="hidden lg:inline font-body-sm text-body-sm font-semibold text-on-surface">Alex Rivera</span>
</div>
</div>
</div>
</header>
<main class="w-full pt-20 bg-surface flex-grow max-w-7xl mx-auto px-margin md:px-margin-tablet lg:px-margin-desktop">
<div class="flex flex-col w-full pb-space-xl">
<div class="w-full pt-space-md pb-space-sm overflow-x-auto no-scrollbar">
<div class="inline-flex items-center gap-space-xs p-1.5 bg-surface-container-low border border-border-clean/60 rounded-2xl min-w-max">
<a class="px-3.5 py-1.5 rounded-xl font-body-sm text-body-sm text-on-surface-variant hover:text-on-surface transition-colors" href="#">Overview</a>
<a class="px-3.5 py-1.5 rounded-xl font-body-sm text-body-sm text-on-surface-variant hover:text-on-surface transition-colors" href="#">Monthly Report</a>
<a class="px-3.5 py-1.5 rounded-xl font-body-sm text-body-sm text-on-surface-variant hover:text-on-surface transition-colors" href="#">Yearly Report</a>
<a class="px-3.5 py-1.5 rounded-xl font-body-sm text-body-sm text-on-surface-variant hover:text-on-surface transition-colors" href="#">Categories</a>
<a class="px-3.5 py-1.5 rounded-xl font-body-sm text-body-sm text-on-surface-variant hover:text-on-surface transition-colors" href="#">Groups</a>
<a class="px-3.5 py-1.5 rounded-xl font-body-sm text-body-sm text-on-surface-variant hover:text-on-surface transition-colors" href="#">Individual</a>
<a class="px-3.5 py-1.5 rounded-xl font-body-sm text-body-sm text-on-surface-variant hover:text-on-surface transition-colors" href="#">Trends</a>
<a class="px-3.5 py-1.5 rounded-xl font-body-sm text-body-sm text-on-surface-variant hover:text-on-surface transition-colors" href="#">Export Reports</a>
<span class="px-3.5 py-1.5 rounded-xl bg-surface-container-lowest font-body-sm text-body-sm font-bold text-primary shadow-xs border border-border-clean/80 select-none flex items-center gap-1.5">
<span class="w-1.5 h-1.5 rounded-full bg-primary-container"></span>
            Download Statements
          </span>
</div>
</div>
<div class="mt-space-lg flex flex-col lg:flex-row lg:items-end justify-between gap-space-md">
<div>
<div class="inline-flex items-center gap-2 px-3 py-1 bg-[#d1fae5] border border-[#a7f3d0] rounded-full mb-space-xs">
<span class="material-symbols-outlined text-primary text-[14px]">shield_check</span>
<span class="font-label-caps text-label-caps text-on-primary-container font-bold uppercase tracking-wider">Automated Archival Vault • v4.9 Active</span>
</div>
<h1 class="font-headline-lg text-headline-lg text-on-surface font-extrabold tracking-tight">Official Statements, Bank Reconciliations &amp; Tax Archive</h1>
<p class="font-body-md text-body-md text-on-surface-variant mt-1">Modular horizon ledger deck for certified calendar closings, cryptographic hash verifications, and tax-exempt roommate reimbursements.</p>
</div>
<div class="flex items-center gap-space-sm shrink-0">
<div class="bg-surface-container-lowest border border-border-clean/90 px-4 py-2.5 rounded-2xl flex items-center gap-3 shadow-xs">
<div class="w-9 h-9 rounded-xl bg-[#d1fae5] flex items-center justify-center text-primary">
<span class="material-symbols-outlined text-[20px]">verified_user</span>
</div>
<div class="flex flex-col">
<span class="font-label-caps text-label-caps text-on-surface-variant">LEDGER INTEGRITY</span>
<span class="font-numeric-balance-md text-numeric-balance-md text-on-surface font-bold">100% Sync Validated</span>
</div>
</div>
</div>
</div>
<div class="mt-space-lg grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-md">
<div class="bg-surface-container-lowest border border-border-clean/80 rounded-2xl p-space-md flex flex-col justify-between shadow-xs">
<div class="flex items-start justify-between">
<div class="w-10 h-10 rounded-xl bg-[#d1fae5] flex items-center justify-center text-primary">
<span class="material-symbols-outlined text-[22px]">inventory_2</span>
</div>
<span class="px-2.5 py-0.5 rounded-full bg-surface-container font-label-caps text-label-caps text-primary font-bold">VAULT ACTIVE</span>
</div>
<div class="mt-space-sm">
<span class="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-wider">Archival Coverage</span>
<div class="flex items-center gap-2 mt-0.5">
<span class="font-numeric-balance-lg text-numeric-balance-lg text-on-surface font-extrabold">48 Statements</span>
<span class="material-symbols-outlined text-primary-container text-[20px]">check_circle</span>
</div>
<p class="font-body-sm text-body-sm text-on-surface-variant mt-1">100% Tax Compliant (IRS §1.6041-1)</p>
</div>
</div>
<div class="bg-surface-container-lowest border border-border-clean/80 rounded-2xl p-space-md flex flex-col justify-between shadow-xs">
<div class="flex items-start justify-between">
<div class="w-10 h-10 rounded-xl bg-[#e0f2fe] flex items-center justify-center text-[#0284c7]">
<span class="material-symbols-outlined text-[22px]">account_balance</span>
</div>
<span class="px-2 py-0.5 rounded-full bg-[#f0f9ff] text-[#0369a1] font-label-caps text-label-caps font-bold border border-[#bae6fd]">FDIC INSURED</span>
</div>
<div class="mt-space-sm">
<span class="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-wider">Custodial Escrow Reserve</span>
<div class="flex items-baseline gap-1 mt-0.5">
<span class="font-numeric-balance-lg text-numeric-balance-lg text-on-surface font-extrabold">$12,909.50</span>
<span class="font-body-sm text-body-sm text-on-surface-variant font-medium">USD</span>
</div>
<p class="font-body-sm text-body-sm text-on-surface-variant mt-1">Evolve Bank &amp; Trust Custody</p>
</div>
</div>
<div class="bg-surface-container-lowest border border-border-clean/80 rounded-2xl p-space-md flex flex-col justify-between shadow-xs">
<div class="flex items-start justify-between">
<div class="w-10 h-10 rounded-xl bg-surface-container flex items-center justify-center text-secondary">
<span class="material-symbols-outlined text-[22px]">token</span>
</div>
<span class="px-2 py-0.5 rounded-full bg-[#fef3c7] text-[#92400e] font-label-caps text-label-caps font-bold border border-[#fde68a]">SHA-256</span>
</div>
<div class="mt-space-sm">
<span class="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-wider">Merkle Invariant</span>
<div class="flex items-center gap-1.5 mt-0.5">
<span class="font-numeric-balance-lg text-numeric-balance-lg text-on-surface font-extrabold">Block #882,904</span>
</div>
<p class="font-body-sm text-body-sm text-on-surface-variant mt-1 flex items-center gap-1">
<span class="w-2 h-2 rounded-full bg-primary-container"></span>
              Live Cryptographic Attestation
            </p>
</div>
</div>
<div class="bg-surface-container-lowest border border-border-clean/80 rounded-2xl p-space-md flex flex-col justify-between shadow-xs">
<div class="flex items-start justify-between">
<div class="w-10 h-10 rounded-xl bg-[#fee2e2] flex items-center justify-center text-[#b91c1c]">
<span class="material-symbols-outlined text-[22px]">bolt</span>
</div>
<span class="px-2.5 py-0.5 rounded-full bg-surface-container font-label-caps text-label-caps text-on-surface-variant font-bold">LATENCY</span>
</div>
<div class="mt-space-sm">
<span class="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-wider">Export Throughput</span>
<div class="flex items-center gap-2 mt-0.5">
<span class="font-numeric-balance-lg text-numeric-balance-lg text-on-surface font-extrabold">0.4s Instant</span>
</div>
<p class="font-body-sm text-body-sm text-on-surface-variant mt-1">Multi-Vault Cloud Synchronization</p>
</div>
</div>
</div>
<div class="mt-space-xl grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
<div class="lg:col-span-8 flex flex-col gap-space-lg">
<div class="bg-surface-container-lowest border border-border-clean/80 rounded-2xl p-space-md shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-space-md">
<div class="flex flex-wrap items-center gap-space-sm">
<div class="inline-flex items-center bg-surface-container-low p-1 rounded-xl border border-border-clean/60">
<button class="px-3 py-1 rounded-lg text-body-sm font-bold bg-surface-container-lowest text-primary shadow-xs">2025 Active</button>
<button class="px-3 py-1 rounded-lg text-body-sm font-medium text-on-surface-variant hover:text-on-surface transition-colors">2024</button>
<button class="px-3 py-1 rounded-lg text-body-sm font-medium text-on-surface-variant hover:text-on-surface transition-colors">2023</button>
<button class="px-3 py-1 rounded-lg text-body-sm font-medium text-on-surface-variant hover:text-on-surface transition-colors">All Lifetime</button>
</div>
<div class="h-6 w-px bg-border-clean hidden sm:block"></div>
<div class="inline-flex items-center bg-surface-container-low p-1 rounded-xl border border-border-clean/60">
<button class="px-2.5 py-1 rounded-lg text-body-sm font-semibold bg-surface-container-lowest text-on-surface shadow-xs">Monthly</button>
<button class="px-2.5 py-1 rounded-lg text-body-sm font-medium text-on-surface-variant hover:text-on-surface">Quarterly</button>
<button class="px-2.5 py-1 rounded-lg text-body-sm font-medium text-on-surface-variant hover:text-on-surface">Annual</button>
<button class="px-2.5 py-1 rounded-lg text-body-sm font-medium text-on-surface-variant hover:text-on-surface">Custom</button>
</div>
</div>
<div class="flex items-center gap-1.5 self-start md:self-auto">
<button class="px-2.5 py-1 rounded-lg bg-surface-container-high text-on-surface text-body-sm font-semibold">All 12</button>
<button class="px-2.5 py-1 rounded-lg bg-[#d1fae5] text-primary text-body-sm font-semibold">Reconciled 10</button>
<button class="px-2.5 py-1 rounded-lg bg-[#fee2e2] text-[#991b1b] text-body-sm font-semibold">Pending 2</button>
</div>
</div>
<div class="bg-surface-container-lowest border border-border-clean/80 rounded-3xl p-space-lg shadow-xs">
<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm mb-space-md">
<div>
<h2 class="font-headline-md text-headline-md text-on-surface font-bold tracking-tight">Calendar Account Statements</h2>
<p class="font-body-sm text-body-sm text-on-surface-variant">Banking webhook verified double-entry ledgers ready for individual and multi-party filing.</p>
</div>
<div class="flex items-center gap-2">
<button class="px-3 py-1.5 rounded-xl bg-surface-container-low hover:bg-surface-container text-body-sm font-medium text-on-surface-variant flex items-center gap-1 border border-border-clean/60 transition-all">
<span class="material-symbols-outlined text-[16px]">tune</span>
                  Filter Columns
                </button>
</div>
</div>
<div class="flex flex-col gap-2.5">
<div class="p-3.5 rounded-2xl bg-surface-container-low/50 hover:bg-surface-container-low border border-border-clean/70 transition-all flex flex-col md:flex-row md:items-center justify-between gap-space-sm">
<div class="flex items-center gap-3">
<input checked="" class="w-4 h-4 rounded text-primary focus:ring-primary border-border-clean cursor-pointer" type="checkbox"/>
<div class="w-10 h-10 rounded-xl bg-[#d1fae5] text-primary flex items-center justify-center shrink-0">
<span class="material-symbols-outlined text-[22px]">description</span>
</div>
<div>
<div class="flex items-center gap-2">
<span class="font-title-md text-title-md text-on-surface font-bold">October 2025 Statement</span>
<span class="px-2 py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed font-label-caps text-label-caps font-bold">LATEST</span>
<span class="px-2 py-0.5 rounded-full bg-[#d1fae5] text-primary font-label-caps text-label-caps font-bold">RECONCILED</span>
</div>
<div class="flex flex-wrap items-center gap-x-3 gap-y-0.5 font-body-sm text-body-sm text-on-surface-variant mt-0.5">
<span>Closing Oct 31, 2025</span>
<span>•</span>
<span>28 Transactions</span>
<span>•</span>
<span class="font-bold text-on-surface">$3,428.50 Managed</span>
<span>•</span>
<span class="font-mono text-xs">PDF 1.8 MB</span>
</div>
</div>
</div>
<div class="flex items-center gap-2 self-end md:self-auto shrink-0">
<button class="px-3 py-1.5 rounded-xl bg-surface-container-lowest hover:bg-surface-container border border-border-clean text-on-surface font-body-sm text-body-sm font-semibold transition-all flex items-center gap-1">
<span class="material-symbols-outlined text-[16px]">visibility</span>
                    Ledger
                  </button>
<button class="px-3.5 py-1.5 rounded-xl bg-primary-container text-on-primary font-body-sm text-body-sm font-bold hover:bg-primary transition-all flex items-center gap-1 shadow-xs">
<span class="material-symbols-outlined text-[16px]">download</span>
                    PDF
                  </button>
</div>
</div>
<div class="p-3.5 rounded-2xl bg-surface-container-low/50 hover:bg-surface-container-low border border-border-clean/70 transition-all flex flex-col md:flex-row md:items-center justify-between gap-space-sm">
<div class="flex items-center gap-3">
<input checked="" class="w-4 h-4 rounded text-primary focus:ring-primary border-border-clean cursor-pointer" type="checkbox"/>
<div class="w-10 h-10 rounded-xl bg-surface-container flex items-center justify-center text-on-surface-variant shrink-0">
<span class="material-symbols-outlined text-[22px]">description</span>
</div>
<div>
<div class="flex items-center gap-2">
<span class="font-title-md text-title-md text-on-surface font-bold">September 2025 Statement</span>
<span class="px-2 py-0.5 rounded-full bg-[#d1fae5] text-primary font-label-caps text-label-caps font-bold">AUDITED</span>
</div>
<div class="flex flex-wrap items-center gap-x-3 gap-y-0.5 font-body-sm text-body-sm text-on-surface-variant mt-0.5">
<span>Closing Sep 30, 2025</span>
<span>•</span>
<span>34 Transactions</span>
<span>•</span>
<span class="font-bold text-on-surface">$2,910.20 Managed</span>
<span>•</span>
<span class="font-mono text-xs">PDF 1.6 MB</span>
</div>
</div>
</div>
<div class="flex items-center gap-2 self-end md:self-auto shrink-0">
<button class="px-3 py-1.5 rounded-xl bg-surface-container-lowest hover:bg-surface-container border border-border-clean text-on-surface font-body-sm text-body-sm font-semibold transition-all flex items-center gap-1">
<span class="material-symbols-outlined text-[16px]">visibility</span>
                    Ledger
                  </button>
<button class="px-3.5 py-1.5 rounded-xl bg-surface-container-high hover:bg-surface-container-highest text-on-surface font-body-sm text-body-sm font-bold transition-all flex items-center gap-1">
<span class="material-symbols-outlined text-[16px]">download</span>
                    PDF
                  </button>
</div>
</div>
<div class="p-3.5 rounded-2xl bg-surface-container-low/50 hover:bg-surface-container-low border border-border-clean/70 transition-all flex flex-col md:flex-row md:items-center justify-between gap-space-sm">
<div class="flex items-center gap-3">
<input checked="" class="w-4 h-4 rounded text-primary focus:ring-primary border-border-clean cursor-pointer" type="checkbox"/>
<div class="w-10 h-10 rounded-xl bg-surface-container flex items-center justify-center text-on-surface-variant shrink-0">
<span class="material-symbols-outlined text-[22px]">description</span>
</div>
<div>
<div class="flex items-center gap-2">
<span class="font-title-md text-title-md text-on-surface font-bold">August 2025 Statement</span>
<span class="px-2 py-0.5 rounded-full bg-[#d1fae5] text-primary font-label-caps text-label-caps font-bold">RECONCILED</span>
</div>
<div class="flex flex-wrap items-center gap-x-3 gap-y-0.5 font-body-sm text-body-sm text-on-surface-variant mt-0.5">
<span>Closing Aug 31, 2025</span>
<span>•</span>
<span>42 Transactions</span>
<span>•</span>
<span class="font-bold text-on-surface">$4,120.00 Managed</span>
<span>•</span>
<span class="font-mono text-xs">PDF 2.1 MB</span>
</div>
</div>
</div>
<div class="flex items-center gap-2 self-end md:self-auto shrink-0">
<button class="px-3 py-1.5 rounded-xl bg-surface-container-lowest hover:bg-surface-container border border-border-clean text-on-surface font-body-sm text-body-sm font-semibold transition-all flex items-center gap-1">
<span class="material-symbols-outlined text-[16px]">visibility</span>
                    Ledger
                  </button>
<button class="px-3.5 py-1.5 rounded-xl bg-surface-container-high hover:bg-surface-container-highest text-on-surface font-body-sm text-body-sm font-bold transition-all flex items-center gap-1">
<span class="material-symbols-outlined text-[16px]">download</span>
                    PDF
                  </button>
</div>
</div>
<div class="p-3.5 rounded-2xl bg-surface-container-low/50 hover:bg-surface-container-low border border-border-clean/70 transition-all flex flex-col md:flex-row md:items-center justify-between gap-space-sm">
<div class="flex items-center gap-3">
<input class="w-4 h-4 rounded text-primary focus:ring-primary border-border-clean cursor-pointer" type="checkbox"/>
<div class="w-10 h-10 rounded-xl bg-surface-container flex items-center justify-center text-on-surface-variant shrink-0">
<span class="material-symbols-outlined text-[22px]">description</span>
</div>
<div>
<div class="flex items-center gap-2">
<span class="font-title-md text-title-md text-on-surface font-bold">July 2025 Statement</span>
<span class="px-2 py-0.5 rounded-full bg-[#d1fae5] text-primary font-label-caps text-label-caps font-bold">RECONCILED</span>
</div>
<div class="flex flex-wrap items-center gap-x-3 gap-y-0.5 font-body-sm text-body-sm text-on-surface-variant mt-0.5">
<span>Closing Jul 31, 2025</span>
<span>•</span>
<span>29 Transactions</span>
<span>•</span>
<span class="font-bold text-on-surface">$2,450.80 Managed</span>
<span>•</span>
<span class="font-mono text-xs">PDF 1.5 MB</span>
</div>
</div>
</div>
<div class="flex items-center gap-2 self-end md:self-auto shrink-0">
<button class="px-3 py-1.5 rounded-xl bg-surface-container-lowest hover:bg-surface-container border border-border-clean text-on-surface font-body-sm text-body-sm font-semibold transition-all flex items-center gap-1">
<span class="material-symbols-outlined text-[16px]">visibility</span>
                    Ledger
                  </button>
<button class="px-3.5 py-1.5 rounded-xl bg-surface-container-high hover:bg-surface-container-highest text-on-surface font-body-sm text-body-sm font-bold transition-all flex items-center gap-1">
<span class="material-symbols-outlined text-[16px]">download</span>
                    PDF
                  </button>
</div>
</div>
<div class="p-3.5 rounded-2xl bg-surface-container-low/50 hover:bg-surface-container-low border border-border-clean/70 transition-all flex flex-col md:flex-row md:items-center justify-between gap-space-sm">
<div class="flex items-center gap-3">
<input class="w-4 h-4 rounded text-primary focus:ring-primary border-border-clean cursor-pointer" type="checkbox"/>
<div class="w-10 h-10 rounded-xl bg-surface-container flex items-center justify-center text-on-surface-variant shrink-0">
<span class="material-symbols-outlined text-[22px]">description</span>
</div>
<div>
<div class="flex items-center gap-2">
<span class="font-title-md text-title-md text-on-surface font-bold">June 2025 Statement</span>
<span class="px-2 py-0.5 rounded-full bg-[#d1fae5] text-primary font-label-caps text-label-caps font-bold">AUDITED</span>
</div>
<div class="flex flex-wrap items-center gap-x-3 gap-y-0.5 font-body-sm text-body-sm text-on-surface-variant mt-0.5">
<span>Closing Jun 30, 2025</span>
<span>•</span>
<span>31 Transactions</span>
<span>•</span>
<span class="font-bold text-on-surface">$3,180.40 Managed</span>
<span>•</span>
<span class="font-mono text-xs">PDF 1.7 MB</span>
</div>
</div>
</div>
<div class="flex items-center gap-2 self-end md:self-auto shrink-0">
<button class="px-3 py-1.5 rounded-xl bg-surface-container-lowest hover:bg-surface-container border border-border-clean text-on-surface font-body-sm text-body-sm font-semibold transition-all flex items-center gap-1">
<span class="material-symbols-outlined text-[16px]">visibility</span>
                    Ledger
                  </button>
<button class="px-3.5 py-1.5 rounded-xl bg-surface-container-high hover:bg-surface-container-highest text-on-surface font-body-sm text-body-sm font-bold transition-all flex items-center gap-1">
<span class="material-symbols-outlined text-[16px]">download</span>
                    PDF
                  </button>
</div>
</div>
<div class="p-3.5 rounded-2xl bg-surface-container-low/50 hover:bg-surface-container-low border border-border-clean/70 transition-all flex flex-col md:flex-row md:items-center justify-between gap-space-sm">
<div class="flex items-center gap-3">
<input class="w-4 h-4 rounded text-primary focus:ring-primary border-border-clean cursor-pointer" type="checkbox"/>
<div class="w-10 h-10 rounded-xl bg-surface-container flex items-center justify-center text-on-surface-variant shrink-0">
<span class="material-symbols-outlined text-[22px]">description</span>
</div>
<div>
<div class="flex items-center gap-2">
<span class="font-title-md text-title-md text-on-surface font-bold">May 2025 Statement</span>
<span class="px-2 py-0.5 rounded-full bg-[#d1fae5] text-primary font-label-caps text-label-caps font-bold">RECONCILED</span>
</div>
<div class="flex flex-wrap items-center gap-x-3 gap-y-0.5 font-body-sm text-body-sm text-on-surface-variant mt-0.5">
<span>Closing May 31, 2025</span>
<span>•</span>
<span>26 Transactions</span>
<span>•</span>
<span class="font-bold text-on-surface">$2,640.90 Managed</span>
<span>•</span>
<span class="font-mono text-xs">PDF 1.4 MB</span>
</div>
</div>
</div>
<div class="flex items-center gap-2 self-end md:self-auto shrink-0">
<button class="px-3 py-1.5 rounded-xl bg-surface-container-lowest hover:bg-surface-container border border-border-clean text-on-surface font-body-sm text-body-sm font-semibold transition-all flex items-center gap-1">
<span class="material-symbols-outlined text-[16px]">visibility</span>
                    Ledger
                  </button>
<button class="px-3.5 py-1.5 rounded-xl bg-surface-container-high hover:bg-surface-container-highest text-on-surface font-body-sm text-body-sm font-bold transition-all flex items-center gap-1">
<span class="material-symbols-outlined text-[16px]">download</span>
                    PDF
                  </button>
</div>
</div>
</div>
<div class="mt-space-md pt-space-sm border-t border-border-clean/60 flex flex-wrap items-center justify-between gap-space-sm">
<div class="flex items-center gap-3">
<button class="text-body-sm font-semibold text-primary hover:underline flex items-center gap-1">
<span class="material-symbols-outlined text-[18px]">done_all</span>
                  Select All (12)
                </button>
<span class="text-body-sm text-on-surface-variant">3 Selected ($10,458.70)</span>
</div>
<div class="flex items-center gap-2">
<button class="px-4 py-2 rounded-xl bg-surface-container-high hover:bg-surface-container-highest text-on-surface font-body-sm text-body-sm font-semibold transition-all flex items-center gap-1.5">
<span class="material-symbols-outlined text-[18px]">cloud_sync</span>
                  Direct Sync Drive / Dropbox
                </button>
<button class="px-4 py-2 rounded-xl bg-primary text-on-primary font-body-sm text-body-sm font-bold hover:bg-on-primary-fixed-variant transition-all flex items-center gap-1.5 shadow-xs">
<span class="material-symbols-outlined text-[18px]">folder_zip</span>
                  Download Selected (.zip)
                </button>
</div>
</div>
</div>
<div>
<div class="mb-space-sm">
<h3 class="font-headline-md text-headline-md text-on-surface font-bold tracking-tight">Specialized Group &amp; Trip Statement Bundles</h3>
<p class="font-body-sm text-body-sm text-on-surface-variant">Comprehensive compilations for lease renewals, landlord reconciliations, tax packages, and multi-party trips.</p>
</div>
<div class="grid grid-cols-1 md:grid-cols-3 gap-space-md">
<div class="bg-surface-container-lowest border border-border-clean/80 rounded-3xl p-space-md flex flex-col justify-between shadow-xs">
<div>
<div class="flex items-start justify-between">
<div class="w-10 h-10 rounded-2xl bg-[#d1fae5] flex items-center justify-center text-primary">
<span class="material-symbols-outlined text-[22px]">downhill_skiing</span>
</div>
<span class="px-2.5 py-0.5 bg-surface-container rounded-full font-label-caps text-label-caps text-on-surface font-bold">8 MEMBERS</span>
</div>
<h4 class="font-title-md text-title-md text-on-surface font-bold mt-space-sm">Tahoe Ski Weekend 2025</h4>
<span class="font-label-caps text-label-caps text-primary font-bold block mt-0.5">FINAL GROUP SETTLEMENT PACK</span>
<p class="font-body-sm text-body-sm text-on-surface-variant mt-2 leading-relaxed">
                    Cryptographic sign-offs, full OCR receipt scans, Airbnb host folio, and verified bank ACH wire proofs.
                  </p>
</div>
<div class="mt-space-md pt-space-xs border-t border-border-clean/50 flex items-center justify-between">
<span class="font-mono text-xs text-on-surface-variant">ZIP • 14.2 MB</span>
<button class="px-3.5 py-1.5 rounded-xl bg-primary text-on-primary font-body-sm text-body-sm font-semibold hover:bg-on-primary-fixed-variant transition-all flex items-center gap-1 shadow-xs">
<span class="material-symbols-outlined text-[16px]">folder_zip</span>
                    Download ZIP
                  </button>
</div>
</div>
<div class="bg-surface-container-lowest border border-border-clean/80 rounded-3xl p-space-md flex flex-col justify-between shadow-xs">
<div>
<div class="flex items-start justify-between">
<div class="w-10 h-10 rounded-2xl bg-[#e0f2fe] flex items-center justify-center text-[#0284c7]">
<span class="material-symbols-outlined text-[22px]">apartment</span>
</div>
<span class="px-2.5 py-0.5 bg-surface-container rounded-full font-label-caps text-label-caps text-on-surface font-bold">ANNUAL LEASE</span>
</div>
<h4 class="font-title-md text-title-md text-on-surface font-bold mt-space-sm">Brooklyn Loft 2024–2025</h4>
<span class="font-label-caps text-label-caps text-secondary font-bold block mt-0.5">ROOMMATE LEASE &amp; UTILITIES AUDIT</span>
<p class="font-body-sm text-body-sm text-on-surface-variant mt-2 leading-relaxed">
                    Consecutive 12-month utility breakdown (ConEd, Wi-Fi), security deposit escrows, and certified departure logs.
                  </p>
</div>
<div class="mt-space-md pt-space-xs border-t border-border-clean/50 flex items-center justify-between">
<span class="font-mono text-xs text-on-surface-variant">PDF • 4.8 MB</span>
<button class="px-3.5 py-1.5 rounded-xl bg-surface-container-high hover:bg-surface-container-highest text-on-surface font-body-sm text-body-sm font-semibold transition-all flex items-center gap-1">
<span class="material-symbols-outlined text-[16px]">download</span>
                    Download PDF
                  </button>
</div>
</div>
<div class="bg-surface-container-lowest border border-border-clean/80 rounded-3xl p-space-md flex flex-col justify-between shadow-xs">
<div>
<div class="flex items-start justify-between">
<div class="w-10 h-10 rounded-2xl bg-[#fef3c7] flex items-center justify-center text-[#d97706]">
<span class="material-symbols-outlined text-[22px]">restaurant</span>
</div>
<span class="px-2.5 py-0.5 bg-surface-container rounded-full font-label-caps text-label-caps text-on-surface font-bold">12 MEMBERS</span>
</div>
<h4 class="font-title-md text-title-md text-on-surface font-bold mt-space-sm">Dinner Club Winter Series</h4>
<span class="font-label-caps text-label-caps text-[#b45309] font-bold block mt-0.5">RECONCILED ROTATING LEDGER</span>
<p class="font-body-sm text-body-sm text-on-surface-variant mt-2 leading-relaxed">
                    Rotating host allocations, tip reconciliation, corkage sharing, and itemized Michelin star dining splits.
                  </p>
</div>
<div class="mt-space-md pt-space-xs border-t border-border-clean/50 flex items-center justify-between">
<span class="font-mono text-xs text-on-surface-variant">PDF • 3.2 MB</span>
<button class="px-3.5 py-1.5 rounded-xl bg-surface-container-high hover:bg-surface-container-highest text-on-surface font-body-sm text-body-sm font-semibold transition-all flex items-center gap-1">
<span class="material-symbols-outlined text-[16px]">download</span>
                    Download PDF
                  </button>
</div>
</div>
</div>
</div>
</div>
<div class="lg:col-span-4 flex flex-col gap-space-lg lg:sticky lg:top-24">
<div class="bg-surface-container-lowest border border-border-clean/90 rounded-3xl p-space-md shadow-sm relative overflow-hidden">
<div class="flex items-center justify-between pb-space-xs border-b border-border-clean/60 mb-space-sm">
<div class="flex items-center gap-2">
<span class="material-symbols-outlined text-primary text-[20px]">preview</span>
<span class="font-label-caps text-label-caps text-on-surface font-bold uppercase tracking-wider">Statement Lens (Active)</span>
</div>
<span class="px-2 py-0.5 rounded-full bg-[#d1fae5] text-primary font-label-caps text-label-caps font-bold">OCTOBER 2025</span>
</div>
<div class="bg-surface-container-low/70 rounded-2xl p-space-md border border-border-clean/70 flex flex-col gap-3">
<div class="flex items-start justify-between">
<div>
<div class="flex items-center gap-1.5">
<span class="w-2.5 h-2.5 rounded-full bg-primary-container"></span>
<span class="font-bold text-on-surface tracking-tight text-sm">Tabsy Certified Statement</span>
</div>
<span class="font-mono text-[11px] text-on-surface-variant block mt-0.5">DOC #TB-STMT-2025-10</span>
</div>
<div class="w-10 h-10 rounded-full border border-primary/30 bg-primary/10 flex items-center justify-center text-primary" title="Tabsy Official Bank Webhook Seal">
<span class="material-symbols-outlined text-[20px]">workspace_premium</span>
</div>
</div>
<div class="grid grid-cols-2 gap-2 pt-1">
<div class="bg-surface-container-lowest p-2 rounded-xl border border-border-clean/50">
<span class="font-label-caps text-[10px] text-on-surface-variant uppercase block">Billing Period</span>
<span class="font-body-sm text-body-sm text-on-surface font-bold">Oct 01 – Oct 31</span>
</div>
<div class="bg-surface-container-lowest p-2 rounded-xl border border-border-clean/50">
<span class="font-label-caps text-[10px] text-on-surface-variant uppercase block">Total Managed Spend</span>
<span class="font-body-sm text-body-sm text-primary font-extrabold">$3,428.50</span>
</div>
</div>
<div class="bg-surface-container-lowest p-2.5 rounded-xl border border-border-clean/50 text-xs">
<span class="font-label-caps text-[10px] text-on-surface-variant uppercase block mb-1.5">Reconciled Counterparties</span>
<div class="flex flex-col gap-1">
<div class="flex items-center justify-between text-on-surface">
<span class="font-medium">Elena Rostova (Roommate)</span>
<span class="font-semibold text-primary">+$1,450.00</span>
</div>
<div class="flex items-center justify-between text-on-surface">
<span class="font-medium">Marcus Vance (Utilities)</span>
<span class="font-semibold text-primary">+$214.25</span>
</div>
<div class="flex items-center justify-between text-on-surface">
<span class="font-medium">Ski Trip Escrow Pool</span>
<span class="font-semibold text-primary">+$1,764.25</span>
</div>
</div>
</div>
</div>
<div class="mt-space-md flex flex-col gap-2">
<button class="w-full py-2.5 rounded-xl bg-primary-container text-on-primary font-body-sm text-body-sm font-bold hover:bg-primary transition-all flex items-center justify-center gap-2 shadow-xs">
<span class="material-symbols-outlined text-[18px]">download</span>
                Download Official PDF (1.8 MB)
              </button>
<button class="w-full py-2.5 rounded-xl bg-surface-container-low hover:bg-surface-container text-on-surface font-body-sm text-body-sm font-semibold transition-all flex items-center justify-center gap-2 border border-border-clean/70">
<span class="material-symbols-outlined text-[18px]">send</span>
                Email to Tax Preparer / CPA
              </button>
</div>
</div>
<div class="bg-surface-container-lowest border border-border-clean/90 rounded-3xl p-space-md shadow-sm">
<div class="flex items-center gap-2 mb-1">
<span class="w-2.5 h-2.5 rounded-full bg-primary-container"></span>
<span class="font-label-caps text-label-caps text-primary font-bold uppercase tracking-wider">Merkle Cryptographic Verifier</span>
</div>
<h4 class="font-title-md text-title-md text-on-surface font-bold">Instant Hash Sandbox</h4>
<p class="font-body-sm text-body-sm text-on-surface-variant mt-1">
              Tabsy seals every statement closing with a cryptographically verifiable SHA-256 block hash.
            </p>
<div class="mt-space-sm flex flex-col gap-2">
<div class="bg-surface-container-low rounded-xl px-3 py-2 border border-border-clean/80 flex items-center">
<span class="material-symbols-outlined text-outline text-[18px] mr-2 shrink-0">tag</span>
<input class="bg-transparent border-none text-on-surface font-mono text-xs focus:outline-none w-full placeholder:text-outline truncate" id="hash-input" type="text" value="a38f729cb011e4d0982bb921ceec08d4b31a298ffae30182c0021b38f82da940"/>
</div>
<button class="w-full py-2.5 rounded-xl bg-primary text-on-primary font-body-sm text-body-sm font-bold hover:bg-on-primary-fixed-variant transition-all flex items-center justify-center gap-2 shadow-xs" onclick="verifyHash()">
<span class="material-symbols-outlined text-[18px]">fingerprint</span>
                Verify Authenticity
              </button>
</div>
<div class="mt-space-sm p-3 bg-[#d1fae5]/60 border border-[#a7f3d0] rounded-xl flex items-start gap-2.5 transition-opacity" id="verify-result">
<div class="w-6 h-6 rounded-full bg-primary-container flex items-center justify-center text-on-primary shrink-0 mt-0.5">
<span class="material-symbols-outlined text-[14px]">check</span>
</div>
<div class="flex-1">
<div class="flex items-center justify-between">
<span class="font-label-caps text-label-caps text-on-primary-container font-bold">LEDGER CONFIRMED</span>
<span class="font-mono text-[10px] text-primary font-bold">BLOCK #882,904</span>
</div>
<p class="font-body-sm text-xs text-on-primary-container/90 mt-0.5">
                  Node: TabMaster-04 • Oct 31 23:59:59 UTC. Zero tampering detected across ledger root.
                </p>
</div>
</div>
</div>
<div class="bg-surface-container-lowest border border-border-clean/90 rounded-3xl p-space-md shadow-sm">
<div class="flex items-center justify-between mb-1.5">
<div class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-secondary-fixed text-secondary font-label-caps text-label-caps font-bold">
<span class="material-symbols-outlined text-[14px]">gavel</span>
                TREASURY SAFE HARBOR
              </div>
<span class="font-label-caps text-[10px] text-on-surface-variant font-medium">IRS § 1.6041-1</span>
</div>
<h4 class="font-title-md text-title-md text-on-surface font-bold">Personal Cost-Sharing Exemption</h4>
<p class="font-body-sm text-body-sm text-on-surface-variant mt-1.5 leading-relaxed">
              Tabsy peer transactions reflect non-commercial personal cost reimbursement (rent, groceries, utilities). Funds represent capital equalization and are strictly exempt from Form 1099-K commercial revenue thresholds.
            </p>
<div class="mt-space-md pt-space-xs border-t border-border-clean/60">
<button class="w-full py-2.5 rounded-xl bg-secondary text-on-secondary font-body-sm text-body-sm font-semibold hover:bg-secondary-container transition-all flex items-center justify-center gap-1.5 shadow-xs">
<span class="material-symbols-outlined text-[18px]">download</span>
                Download Safe Harbor Cert (PDF)
              </button>
</div>
</div>
</div>
</div>
</div>
</main>
<script>
    function verifyHash() {
      const input = document.getElementById('hash-input');
      const result = document.getElementById('verify-result');
      if (input && result) {
        result.classList.add('opacity-40');
        setTimeout(() => {
          result.classList.remove('opacity-40');
        }, 300);
      }
    }
  </script>
<footer class="w-full bg-surface-container-lowest border-t border-border-clean/80 mt-space-xl">
<div class="max-w-7xl mx-auto px-margin md:px-margin-tablet lg:px-margin-desktop py-space-md flex flex-col md:flex-row items-center justify-between gap-space-md">
<div class="flex items-center gap-2">
<span class="w-2.5 h-2.5 rounded-full bg-primary-container"></span>
<span class="font-body-sm text-body-sm text-on-surface-variant">© 2025 Tabsy Technologies Inc. One tab. All sorted.</span>
</div>
<div class="flex flex-wrap items-center justify-center gap-space-md font-body-sm text-body-sm text-on-surface-variant">
<a class="hover:text-on-surface transition-colors" href="#">Privacy Policy</a>
<a class="hover:text-on-surface transition-colors" href="#">Terms of Service</a>
<a class="hover:text-on-surface transition-colors" href="#">Audit Documentation</a>
<div class="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#d1fae5] text-on-primary-container font-label-caps text-label-caps font-bold">
<span class="w-1.5 h-1.5 rounded-full bg-primary-container animate-pulse"></span>
          All Systems Operational
        </div>
</div>
</div>
</footer>
`;

export default function DownloadStatements() {
  return <div dangerouslySetInnerHTML={{ __html: html }} />;
}
