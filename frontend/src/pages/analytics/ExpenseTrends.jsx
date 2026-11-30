const html = `
<header class="fixed top-0 w-full z-50 bg-surface/90 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)]"><div class="h-28 max-w-[1280px] mx-auto px-margin md:px-margin-tablet lg:px-margin-desktop flex flex-col justify-between pt-3 pb-2"><div class="flex items-center justify-between gap-space-md"><div class="flex items-center gap-space-lg"><div class="flex items-baseline gap-space-sm"><span class="font-headline-md text-headline-md tracking-tight text-primary font-bold">Tabsy</span><span class="hidden sm:inline font-body-sm text-body-sm text-outline font-medium">One tab. All sorted.</span></div><div class="hidden md:flex items-center gap-space-sm bg-surface-container-lowest px-3 py-1.5 rounded-lg shadow-[0_1px_3px_0_rgba(15,23,42,0.04)]"><span class="material-symbols-outlined text-[18px] text-outline">search</span><input class="bg-transparent border-none outline-none font-body-sm text-body-sm text-on-surface placeholder:text-outline w-44 lg:w-56" placeholder="Search transactions, tabs..." type="text"/><kbd class="font-label-caps text-label-caps bg-surface-container px-1.5 py-0.5 rounded text-on-surface-variant font-semibold">⌘K</kbd></div></div><div class="flex items-center gap-space-md"><div class="hidden sm:flex items-center gap-space-xs bg-primary-fixed/40 px-2.5 py-1 rounded-full"><span class="w-2 h-2 rounded-full bg-primary-container inline-block"></span><span class="font-label-caps text-label-caps uppercase text-on-primary-fixed-variant">Settled 94%</span></div><div class="flex items-center gap-space-sm"><div class="w-8 h-8 rounded-full bg-secondary-fixed flex items-center justify-center"><span class="font-label-caps text-label-caps text-on-secondary-fixed font-bold">AL</span></div><div class="w-8 h-8 rounded-full bg-primary flex items-center justify-center"><span class="material-symbols-outlined text-on-primary text-[18px]">person</span></div></div></div></div><div class="flex items-center justify-between overflow-x-auto gap-space-md pt-2"><nav class="flex items-center gap-space-xs" data-active-classes="bg-surface-container text-on-surface font-semibold rounded-lg"><a class="px-3 py-1 rounded-lg text-on-surface-variant font-body-sm text-body-sm hover:text-on-surface hover:bg-surface-container transition-colors whitespace-nowrap" data-path="dashboard" href="#">Dashboard</a><a class="px-3 py-1 rounded-lg text-on-surface-variant font-body-sm text-body-sm hover:text-on-surface hover:bg-surface-container transition-colors whitespace-nowrap" data-path="groups" href="#">Groups</a><a class="px-3 py-1 rounded-lg text-on-surface-variant font-body-sm text-body-sm hover:text-on-surface hover:bg-surface-container transition-colors whitespace-nowrap" data-path="expenses" href="#">Expenses</a><a class="px-3 py-1 rounded-lg bg-surface-container text-on-surface font-body-sm text-body-sm font-semibold whitespace-nowrap" data-path="analytics" href="#">Analytics</a><a class="px-3 py-1 rounded-lg text-on-surface-variant font-body-sm text-body-sm hover:text-on-surface hover:bg-surface-container transition-colors whitespace-nowrap" data-path="friends" href="#">Friends</a><a class="px-3 py-1 rounded-lg text-on-surface-variant font-body-sm text-body-sm hover:text-on-surface hover:bg-surface-container transition-colors whitespace-nowrap" data-path="balances" href="#">Balances</a><a class="px-3 py-1 rounded-lg text-on-surface-variant font-body-sm text-body-sm hover:text-on-surface hover:bg-surface-container transition-colors whitespace-nowrap" data-path="quick-actions" href="#">Quick Actions</a></nav></div></div><div class="w-full bg-surface-container-low/70 py-1.5"><div class="max-w-[1280px] mx-auto px-margin md:px-margin-tablet lg:px-margin-desktop"><nav class="flex items-center gap-space-xs overflow-x-auto" data-active-classes="bg-primary-container text-on-primary-container font-semibold rounded-full"><a class="px-3 py-0.5 rounded-full font-body-sm text-body-sm text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors whitespace-nowrap" data-path="analytics-overview" href="#">Overview</a><a class="px-3 py-0.5 rounded-full font-body-sm text-body-sm text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors whitespace-nowrap" data-path="analytics-monthly-report" href="#">Monthly Report</a><a class="px-3 py-0.5 rounded-full font-body-sm text-body-sm text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors whitespace-nowrap" data-path="analytics-yearly-report" href="#">Yearly Report</a><a class="px-3 py-0.5 rounded-full font-body-sm text-body-sm text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors whitespace-nowrap" data-path="analytics-categories" href="#">Categories</a><a class="px-3 py-0.5 rounded-full font-body-sm text-body-sm text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors whitespace-nowrap" data-path="analytics-groups" href="#">Groups</a><a class="px-3 py-0.5 rounded-full font-body-sm text-body-sm text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors whitespace-nowrap" data-path="analytics-individual" href="#">Individual</a><a aria-current="page" class="px-3 py-0.5 whitespace-nowrap bg-primary-container text-on-primary-container font-semibold rounded-full" data-path="analytics-trends" href="#">Trends</a><a class="px-3 py-0.5 rounded-full font-body-sm text-body-sm text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors whitespace-nowrap" data-path="analytics-statements-export" href="#">Statements &amp; Export</a></nav></div></div></header><main class="w-full pt-28 bg-surface min-h-[calc(100vh-140px)]"><div class="max-w-[1280px] mx-auto px-margin md:px-margin-tablet lg:px-margin-desktop py-space-lg"><div class="flex flex-col w-full gap-space-lg">
<div class="flex flex-col md:flex-row md:items-end justify-between gap-space-md pb-space-xs">
<div class="flex flex-col gap-space-xs">
<div class="flex items-center gap-space-xs text-on-surface-variant font-label-caps text-label-caps tracking-widest uppercase">
<span class="inline-block w-2 h-2 rounded-full bg-primary-container"></span>
<span>Telemetry Studio • Predictive Intelligence</span>
</div>
<h1 class="font-headline-lg text-headline-lg text-on-surface tracking-tight">Expense Trends &amp; Outflow Velocity</h1>
<p class="font-body-md text-body-md text-on-surface-variant max-w-3xl">
        Longitudinal group burn trajectory, seasonal surge clustering, and predictive scenario modeling.
      </p>
</div>
<div class="flex items-center bg-surface-container p-1 rounded-xl gap-1 shrink-0 overflow-x-auto">
<button class="px-3 py-1.5 rounded-lg text-on-surface-variant hover:text-on-surface font-body-sm text-body-sm transition-colors whitespace-nowrap">7 Days</button>
<button class="px-3 py-1.5 rounded-lg bg-surface-container-lowest text-primary font-body-sm text-body-sm font-semibold shadow-sm whitespace-nowrap">30 Days (Active)</button>
<button class="px-3 py-1.5 rounded-lg text-on-surface-variant hover:text-on-surface font-body-sm text-body-sm transition-colors whitespace-nowrap">90 Days</button>
<button class="px-3 py-1.5 rounded-lg text-on-surface-variant hover:text-on-surface font-body-sm text-body-sm transition-colors whitespace-nowrap">12 Months</button>
<button class="px-3 py-1.5 rounded-lg text-on-surface-variant hover:text-on-surface font-body-sm text-body-sm transition-colors flex items-center gap-1 whitespace-nowrap">
<span>Custom</span>
<span class="material-symbols-outlined text-[16px]">calendar_month</span>
</button>
</div>
</div>
<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-md">
<div class="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex flex-col justify-between">
<div class="flex items-center justify-between">
<span class="font-label-caps text-label-caps uppercase text-on-surface-variant">30-Day Moving Velocity</span>
<span class="material-symbols-outlined text-primary text-[20px]">speed</span>
</div>
<div class="my-space-sm flex items-baseline gap-space-xs">
<span class="font-numeric-balance-lg text-numeric-balance-lg text-on-surface">$38.10</span>
<span class="font-body-sm text-body-sm text-on-surface-variant">/ day</span>
</div>
<div class="flex items-center gap-1.5">
<span class="inline-flex items-center px-2 py-0.5 rounded-full font-label-caps text-label-caps bg-surface-container text-primary font-semibold">
          +1.2%
        </span>
<span class="font-body-sm text-body-sm text-on-surface-variant truncate">Balanced Group Cadence</span>
</div>
</div>
<div class="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex flex-col justify-between">
<div class="flex items-center justify-between">
<span class="font-label-caps text-label-caps uppercase text-on-surface-variant">Spending Momentum</span>
<span class="material-symbols-outlined text-secondary text-[20px]">show_chart</span>
</div>
<div class="my-space-sm flex items-baseline gap-space-xs">
<span class="font-numeric-balance-lg text-numeric-balance-lg text-on-surface">-4.2%</span>
<span class="font-body-sm text-body-sm text-on-surface-variant">cooling</span>
</div>
<div class="flex items-center gap-1.5">
<span class="inline-flex items-center px-2 py-0.5 rounded-full font-label-caps text-label-caps bg-[#d1fae5] text-[#065f46] font-semibold">
          Cooling Outflow
        </span>
<span class="font-body-sm text-body-sm text-on-surface-variant">vs prev 30-day</span>
</div>
</div>
<div class="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex flex-col justify-between">
<div class="flex items-center justify-between">
<span class="font-label-caps text-label-caps uppercase text-on-surface-variant">Outflow Cadence Split</span>
<span class="material-symbols-outlined text-secondary-container text-[20px]">donut_small</span>
</div>
<div class="my-space-sm flex items-baseline gap-space-xs">
<span class="font-numeric-balance-lg text-numeric-balance-lg text-on-surface">68% / 32%</span>
</div>
<div class="flex items-center gap-1.5">
<div class="w-full bg-surface-container rounded-full h-2 flex overflow-hidden">
<div class="bg-secondary h-full" style="width: 68%"></div>
<div class="bg-primary-container h-full" style="width: 32%"></div>
</div>
<span class="font-label-caps text-label-caps text-on-surface-variant whitespace-nowrap">Wkd / Wkday</span>
</div>
</div>
<div class="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex flex-col justify-between">
<div class="flex items-center justify-between">
<span class="font-label-caps text-label-caps uppercase text-on-surface-variant">Peak Surge Cluster</span>
<span class="material-symbols-outlined text-tertiary text-[20px]">warning</span>
</div>
<div class="my-space-sm flex items-baseline gap-space-xs">
<span class="font-numeric-balance-lg text-numeric-balance-lg text-on-surface">$680.00</span>
<span class="font-body-sm text-body-sm text-on-surface-variant">single</span>
</div>
<div class="flex items-center gap-1.5">
<span class="inline-flex items-center px-2 py-0.5 rounded-full font-label-caps text-label-caps bg-[#ffe4e6] text-[#9f1239] font-semibold">
          Tahoe Cabin Outlier
        </span>
<span class="font-body-sm text-body-sm text-on-surface-variant">Oct 14</span>
</div>
</div>
</div>
<div class="grid grid-cols-1 lg:grid-cols-12 gap-space-lg">
<div class="lg:col-span-8 flex flex-col gap-space-lg">
<div class="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col gap-space-md">
<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm pb-space-xs">
<div>
<h2 class="font-headline-sm text-headline-sm text-on-surface">Longitudinal Outflow Wave Studio</h2>
<p class="font-body-sm text-body-sm text-on-surface-variant">Multi-layer cash flow dynamics: Group volume vs. personal fronted balance.</p>
</div>
<div class="flex items-center flex-wrap gap-2">
<button class="px-2.5 py-1 rounded-full font-label-caps text-label-caps bg-surface-container text-on-surface hover:bg-surface-container-high transition-colors flex items-center gap-1" id="toggle-smoothing">
<span class="material-symbols-outlined text-[14px]">tune</span>
              Smoothing: 7D EMA
            </button>
<button class="px-2.5 py-1 rounded-full font-label-caps text-label-caps bg-surface-container text-on-surface hover:bg-surface-container-high transition-colors" id="toggle-seasonality">
              De-trend Seasonality
            </button>
<button class="px-2.5 py-1 rounded-full font-label-caps text-label-caps bg-primary-fixed/40 text-on-primary-fixed-variant font-bold flex items-center gap-1" id="toggle-outliers">
<span class="w-1.5 h-1.5 rounded-full bg-primary-container"></span>
              Show Outliers
            </button>
</div>
</div>
<div class="flex items-center gap-space-md flex-wrap text-body-sm font-body-sm text-on-surface-variant">
<div class="flex items-center gap-2">
<span class="w-3 h-0.5 rounded-full bg-secondary"></span>
<span>Gross Group Spend Volume</span>
</div>
<div class="flex items-center gap-2">
<span class="w-3 h-2 rounded bg-surface-variant"></span>
<span>Fronted Liquidity (You Paid First)</span>
</div>
<div class="flex items-center gap-2">
<span class="w-3 h-0.5 rounded-full bg-primary-container"></span>
<span>Reconciled Personal Share</span>
</div>
</div>
<div class="relative w-full h-[320px] bg-surface-container-low rounded-xl p-4 overflow-hidden select-none">
<svg class="w-full h-full overflow-visible" viewbox="0 0 800 280">
<line class="text-on-surface" stroke="currentColor" stroke-dasharray="4,4" stroke-opacity="0.08" x1="40" x2="780" y1="40" y2="40"></line>
<text class="fill-current text-outline font-label-caps text-[10px]" text-anchor="end" x="30" y="44">$800</text>
<line class="text-on-surface" stroke="currentColor" stroke-dasharray="4,4" stroke-opacity="0.08" x1="40" x2="780" y1="100" y2="100"></line>
<text class="fill-current text-outline font-label-caps text-[10px]" text-anchor="end" x="30" y="104">$500</text>
<line class="text-on-surface" stroke="currentColor" stroke-dasharray="4,4" stroke-opacity="0.08" x1="40" x2="780" y1="160" y2="160"></line>
<text class="fill-current text-outline font-label-caps text-[10px]" text-anchor="end" x="30" y="164">$250</text>
<line class="text-on-surface" stroke="currentColor" stroke-dasharray="4,4" stroke-opacity="0.08" x1="40" x2="780" y1="220" y2="220"></line>
<text class="fill-current text-outline font-label-caps text-[10px]" text-anchor="end" x="30" y="224">$0</text>
<path d="M 60 220 C 120 215, 160 200, 200 180 C 230 160, 250 50, 280 48 C 310 50, 340 180, 390 190 C 430 198, 460 145, 500 140 C 540 135, 570 170, 610 175 C 650 180, 680 130, 720 135 L 760 180 L 760 220 Z" fill="#dae2fd" fill-opacity="0.65"></path>
<path d="M 60 220 C 120 215, 160 200, 200 180 C 230 160, 250 50, 280 48 C 310 50, 340 180, 390 190 C 430 198, 460 145, 500 140 C 540 135, 570 170, 610 175 C 650 180, 680 130, 720 135 L 760 180" fill="none" stroke="#4648d4" stroke-linecap="round" stroke-width="2.5"></path>
<path d="M 60 215 C 120 212, 160 205, 200 195 C 230 188, 250 160, 280 165 C 310 170, 340 200, 390 202 C 430 204, 460 180, 500 182 C 540 185, 570 195, 610 198 C 650 200, 680 188, 720 190 L 760 200" fill="none" stroke="#10b981" stroke-dasharray="0" stroke-linecap="round" stroke-width="2.5"></path>
<g class="cursor-pointer group">
<circle cx="280" cy="48" fill="#bc0b3b" r="5" stroke="#ffffff" stroke-width="2"></circle>
<line stroke="#bc0b3b" stroke-dasharray="2,2" stroke-opacity="0.4" stroke-width="1.5" x1="280" x2="280" y1="48" y2="220"></line>
<g transform="translate(290, 36)">
<rect fill="#131b2e" height="28" rx="6" width="170"></rect>
<text class="font-label-caps text-[11px] font-bold" fill="#faf8ff" x="8" y="18">Oct 14 Peak: $680 Cabin Paid</text>
</g>
</g>
<g class="cursor-pointer group">
<circle cx="500" cy="140" fill="#4648d4" r="4.5" stroke="#ffffff" stroke-width="2"></circle>
<g transform="translate(420, 100)">
<rect fill="#ffffff" filter="drop-shadow(0 2px 4px rgba(0,0,0,0.06))" height="26" rx="6" width="180"></rect>
<text class="font-label-caps text-[10px] font-semibold" fill="#131b2e" x="8" y="17">Oct 22 Split: $142 Trader Joe's</text>
</g>
</g>
<g class="cursor-pointer group">
<circle cx="720" cy="135" fill="#10b981" r="4.5" stroke="#ffffff" stroke-width="2"></circle>
<g transform="translate(630, 95)">
<rect fill="#ffffff" filter="drop-shadow(0 2px 4px rgba(0,0,0,0.06))" height="26" rx="6" width="155"></rect>
<text class="font-label-caps text-[10px] font-semibold" fill="#131b2e" x="8" y="17">Nov 02 Auto: $165 ConEd</text>
</g>
</g>
<text class="fill-current text-outline font-label-caps text-[10px]" text-anchor="middle" x="60" y="244">Oct 01</text>
<text class="fill-current text-outline font-label-caps text-[10px]" text-anchor="middle" x="200" y="244">Oct 08</text>
<text class="fill-current text-on-surface font-label-caps text-[10px] font-bold" text-anchor="middle" x="280" y="244">Oct 14</text>
<text class="fill-current text-outline font-label-caps text-[10px]" text-anchor="middle" x="390" y="244">Oct 20</text>
<text class="fill-current text-outline font-label-caps text-[10px]" text-anchor="middle" x="500" y="244">Oct 25</text>
<text class="fill-current text-outline font-label-caps text-[10px]" text-anchor="middle" x="610" y="244">Nov 01</text>
<text class="fill-current text-outline font-label-caps text-[10px]" text-anchor="middle" x="720" y="244">Nov 07</text>
</svg>
</div>
<div class="grid grid-cols-1 md:grid-cols-3 gap-space-sm pt-space-xs">
<div class="bg-surface-container-low rounded-lg p-3 flex flex-col gap-1">
<span class="font-label-caps text-label-caps uppercase text-on-surface-variant">Fronted Liquidity Peak</span>
<div class="flex items-baseline justify-between">
<span class="font-numeric-balance-md text-numeric-balance-md text-on-surface">$1,420.50</span>
<span class="text-primary font-body-sm text-body-sm">82% Recovered</span>
</div>
</div>
<div class="bg-surface-container-low rounded-lg p-3 flex flex-col gap-1">
<span class="font-label-caps text-label-caps uppercase text-on-surface-variant">Average Tab Velocity</span>
<div class="flex items-baseline justify-between">
<span class="font-numeric-balance-md text-numeric-balance-md text-on-surface">$42.80</span>
<span class="text-on-surface-variant font-body-sm text-body-sm">Per active session</span>
</div>
</div>
<div class="bg-surface-container-low rounded-lg p-3 flex flex-col gap-1">
<span class="font-label-caps text-label-caps uppercase text-on-surface-variant">Seasonal Acceleration</span>
<div class="flex items-baseline justify-between">
<span class="font-numeric-balance-md text-numeric-balance-md text-on-surface">-1.8%</span>
<span class="text-[#065f46] font-body-sm text-body-sm font-semibold">Sub-inflationary</span>
</div>
</div>
</div>
</div>
<div class="bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col gap-space-md">
<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-space-xs">
<div>
<div class="flex items-center gap-space-xs">
<span class="material-symbols-outlined text-secondary text-[20px]">science</span>
<h2 class="font-headline-sm text-headline-sm text-on-surface">Predictive Scenario Modeling Sandbox</h2>
</div>
<p class="font-body-sm text-body-sm text-on-surface-variant">Simulate forward commitments to evaluate liquidity impact on collective balances.</p>
</div>
<span class="px-2.5 py-1 rounded-full font-label-caps text-label-caps bg-secondary-fixed text-on-secondary-fixed font-bold self-start sm:self-auto">
            Dynamic Run: Active
          </span>
</div>
<div class="grid grid-cols-1 md:grid-cols-2 gap-space-lg pt-space-xs">
<div class="flex flex-col gap-space-md">
<div class="flex flex-col gap-2">
<div class="flex justify-between items-center">
<label class="font-title-md text-title-md text-on-surface" for="ski-slider">Planned Group Ski Trip</label>
<span class="font-numeric-balance-md text-numeric-balance-md text-primary" id="ski-val">+$350.00</span>
</div>
<p class="font-body-sm text-body-sm text-on-surface-variant">Shared cabin accommodation, carpool fuel, and multi-day pass upfront allocation.</p>
<input class="w-full accent-primary bg-surface-container h-2 rounded-lg cursor-pointer" id="ski-slider" max="800" min="0" step="25" type="range" value="350"/>
<div class="flex justify-between font-label-caps text-label-caps text-on-surface-variant">
<span>$0 (Opt out)</span>
<span>$400 (Standard)</span>
<span>$800 (Full resort)</span>
</div>
</div>
<div class="flex flex-col gap-2">
<div class="flex justify-between items-center">
<label class="font-title-md text-title-md text-on-surface" for="dining-slider">Weekend Dining Velocity</label>
<span class="font-numeric-balance-md text-numeric-balance-md text-secondary" id="dining-val">+$120.00</span>
</div>
<p class="font-body-sm text-body-sm text-on-surface-variant">Frequency shift for Friday social rounds and group weekend dinners.</p>
<input class="w-full accent-secondary bg-surface-container h-2 rounded-lg cursor-pointer" id="dining-slider" max="350" min="-150" step="10" type="range" value="120"/>
<div class="flex justify-between font-label-caps text-label-caps text-on-surface-variant">
<span>-$150 (Frugal)</span>
<span>$0 (Baseline)</span>
<span>+$350 (Celebrations)</span>
</div>
</div>
</div>
<div class="bg-surface-container-low rounded-xl p-space-md flex flex-col justify-between gap-space-md">
<div class="flex flex-col gap-space-xs">
<span class="font-label-caps text-label-caps uppercase text-on-surface-variant">Projected Next Month Net Share</span>
<div class="flex items-baseline gap-space-xs">
<span class="font-numeric-balance-lg text-numeric-balance-lg text-on-surface" id="projected-total">$1,300.00</span>
<span class="font-body-sm text-body-sm text-on-surface-variant">projected burn</span>
</div>
<p class="font-body-sm text-body-sm text-on-surface-variant">
                Composed of <span class="font-semibold text-on-surface">$830.00</span> Core Baseline + <span class="font-semibold text-primary" id="sim-additive">+$470.00</span> Simulated Variables.
              </p>
</div>
<div class="flex flex-col gap-2 pt-space-xs">
<div class="flex items-center justify-between text-body-sm font-body-sm">
<span class="text-on-surface-variant">Liquidity Cushion Impact</span>
<span class="text-primary font-semibold">Comfortable (+18.4%)</span>
</div>
<div class="w-full bg-surface-container-high rounded-full h-1.5 overflow-hidden">
<div class="bg-primary-container h-full" style="width: 74%"></div>
</div>
</div>
<div class="flex flex-col sm:flex-row gap-space-sm">
<button class="flex-1 py-2.5 px-3 rounded-lg bg-primary-container text-on-primary-container font-title-md text-title-md font-semibold hover:opacity-95 transition-opacity text-center">
                Save Model to Forecast
              </button>
<button class="py-2.5 px-3 rounded-lg bg-surface-container-lowest text-on-surface font-title-md text-title-md hover:bg-surface-container transition-colors text-center shadow-sm">
                Compare Group
              </button>
</div>
</div>
</div>
</div>
</div>
<div class="lg:col-span-4 flex flex-col gap-space-lg">
<div class="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex flex-col gap-space-md">
<div class="flex items-center justify-between">
<div class="flex items-center gap-space-xs">
<span class="material-symbols-outlined text-tertiary text-[20px]">radar</span>
<h3 class="font-title-md text-title-md text-on-surface">Outlier Detection Lens</h3>
</div>
<span class="px-2 py-0.5 rounded-full font-label-caps text-label-caps bg-[#ffe4e6] text-[#9f1239] font-bold">
            4.1σ Deviation
          </span>
</div>
<div class="bg-surface-container-low rounded-lg p-space-sm flex flex-col gap-space-xs">
<div class="flex items-center justify-between">
<span class="font-title-md text-title-md text-on-surface">Tahoe Cabin Deposit</span>
<span class="font-numeric-balance-md text-numeric-balance-md text-on-surface font-bold">$680.00</span>
</div>
<span class="font-body-sm text-body-sm text-on-surface-variant">Recorded by AL • Oct 14 • Sierra Alpine Stays</span>
</div>
<div class="flex flex-col gap-2 font-body-sm text-body-sm">
<div class="flex items-center justify-between text-on-surface-variant">
<span>Reconciliation Status</span>
<span class="text-primary font-semibold">8/8 Split Squared</span>
</div>
<div class="flex items-center justify-between text-on-surface-variant">
<span>Settled Liquid Cash</span>
<span class="text-on-surface font-semibold">7 of 8 Contributors Paid</span>
</div>
<div class="flex items-center justify-between text-on-surface-variant">
<span>Outstanding Pending</span>
<span class="text-tertiary font-semibold">$85.00 (Marcus V.)</span>
</div>
</div>
<div class="flex flex-col gap-2 pt-1">
<button class="w-full py-2 px-3 rounded-lg bg-surface-container-high text-on-surface font-body-sm text-body-sm font-semibold hover:bg-surface-variant transition-colors flex items-center justify-center gap-1.5">
<span class="material-symbols-outlined text-[16px]">receipt_long</span>
<span>View Split Ledger &amp; Receipts</span>
</button>
<button class="w-full py-2 px-3 rounded-lg bg-transparent text-on-surface-variant hover:text-on-surface font-body-sm text-body-sm transition-colors text-center">
            Acknowledge Outlier as Non-Recurring
          </button>
</div>
</div>
<div class="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex flex-col gap-space-md">
<div class="flex items-center justify-between">
<div class="flex items-center gap-space-xs">
<span class="material-symbols-outlined text-secondary text-[20px]">event_repeat</span>
<h3 class="font-title-md text-title-md text-on-surface">Cadence Locks &amp; Pipeline</h3>
</div>
<span class="font-label-caps text-label-caps text-on-surface-variant uppercase">3 Pending</span>
</div>
<div class="flex flex-col gap-space-sm">
<div class="flex items-center justify-between p-2.5 rounded-lg bg-surface-container-low">
<div class="flex items-center gap-space-sm">
<div class="w-9 h-9 rounded-full bg-[#fef3c7] flex items-center justify-center text-[#92400e]">
<span class="material-symbols-outlined text-[18px]">dinner_dining</span>
</div>
<div class="flex flex-col">
<span class="font-body-md text-body-md text-on-surface font-semibold">Thanksgiving Dinner</span>
<span class="font-body-sm text-body-sm text-on-surface-variant">6 Friends • Nov 24</span>
</div>
</div>
<span class="font-numeric-balance-md text-numeric-balance-md text-on-surface">$120.00</span>
</div>
<div class="flex items-center justify-between p-2.5 rounded-lg bg-surface-container-low">
<div class="flex items-center gap-space-sm">
<div class="w-9 h-9 rounded-full bg-[#e0f2fe] flex items-center justify-center text-[#0369a1]">
<span class="material-symbols-outlined text-[18px]">bolt</span>
</div>
<div class="flex flex-col">
<span class="font-body-md text-body-md text-on-surface font-semibold">Loft Utilities &amp; Wifi</span>
<span class="font-body-sm text-body-sm text-on-surface-variant">Recurring Auto • Dec 02</span>
</div>
</div>
<span class="font-numeric-balance-md text-numeric-balance-md text-on-surface">$165.00</span>
</div>
<div class="flex items-center justify-between p-2.5 rounded-lg bg-surface-container-low">
<div class="flex items-center gap-space-sm">
<div class="w-9 h-9 rounded-full bg-[#ede9fe] flex items-center justify-center text-[#5b21b6]">
<span class="material-symbols-outlined text-[18px]">live_tv</span>
</div>
<div class="flex flex-col">
<span class="font-body-md text-body-md text-on-surface font-semibold">Family Streaming Suite</span>
<span class="font-body-sm text-body-sm text-on-surface-variant">Split with Roommates • Dec 05</span>
</div>
</div>
<span class="font-numeric-balance-md text-numeric-balance-md text-on-surface">$24.50</span>
</div>
</div>
<div class="p-3 rounded-lg bg-surface-container flex items-center justify-between">
<div class="flex flex-col">
<span class="font-label-caps text-label-caps uppercase text-on-surface-variant">Total Fixed Locked Commits</span>
<span class="font-numeric-balance-md text-numeric-balance-md text-on-surface font-bold">$309.50</span>
</div>
<button class="px-3 py-1.5 rounded-lg bg-surface-container-lowest text-on-surface font-body-sm text-body-sm font-semibold shadow-sm hover:bg-surface-bright transition-colors">
            Manage Rules
          </button>
</div>
</div>
<div class="bg-surface-container-lowest rounded-xl p-space-md shadow-sm flex flex-col justify-between gap-space-md">
<div class="flex flex-col gap-space-xs">
<div class="flex items-center justify-between">
<span class="font-label-caps text-label-caps uppercase text-on-surface-variant">Algorithmic Invariance</span>
<span class="material-symbols-outlined text-primary text-[18px]">verified_user</span>
</div>
<span class="font-headline-sm text-headline-sm text-on-surface">0.00% Unallocated Surge Skew</span>
<p class="font-body-sm text-body-sm text-on-surface-variant">
            Every transaction is mathematically anchored to double-entry group ledger parity with zero floating residual cents.
          </p>
</div>
<div class="flex flex-col gap-2 pt-2">
<div class="flex items-center justify-between p-2 rounded bg-surface-container-low font-label-caps text-label-caps text-on-surface-variant truncate">
<span class="truncate">Merkle: 8f9b...3c11e74a</span>
<span class="text-primary font-bold ml-2">VERIFIED</span>
</div>
<button class="w-full py-2.5 px-3 rounded-lg bg-surface-container-high text-on-surface font-title-md text-title-md font-semibold hover:bg-surface-variant transition-colors flex items-center justify-center gap-2">
<span class="material-symbols-outlined text-[18px]">file_download</span>
<span>Export Trends Dataset (CSV)</span>
</button>
</div>
</div>
</div>
</div>
<script>
  (function() {
    const skiSlider = document.getElementById('ski-slider');
    const diningSlider = document.getElementById('dining-slider');
    const skiVal = document.getElementById('ski-val');
    const diningVal = document.getElementById('dining-val');
    const projectedTotal = document.getElementById('projected-total');
    const simAdditive = document.getElementById('sim-additive');

    function updateSimulation() {
      if (!skiSlider || !diningSlider) return;
      const ski = parseInt(skiSlider.value, 10);
      const dining = parseInt(diningSlider.value, 10);
      
      skiVal.textContent = (ski >= 0 ? '+' : '') + '$' + ski.toFixed(2);
      diningVal.textContent = (dining >= 0 ? '+' : '') + '$' + dining.toFixed(2);

      const base = 830;
      const additive = ski + dining;
      const total = base + additive;

      simAdditive.textContent = (additive >= 0 ? '+' : '') + '$' + additive.toFixed(2);
      projectedTotal.textContent = '$' + total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }

    if (skiSlider && diningSlider) {
      skiSlider.addEventListener('input', updateSimulation);
      diningSlider.addEventListener('input', updateSimulation);
    }
  })();
</script></div></main><footer class="w-full bg-surface-container-low py-space-xl"><div class="max-w-[1280px] mx-auto px-margin md:px-margin-tablet lg:px-margin-desktop flex flex-col md:flex-row items-center justify-between gap-space-md"><div class="flex flex-col items-center md:items-start gap-space-xs"><div class="flex items-center gap-space-xs"><span class="font-headline-sm text-headline-sm text-primary font-bold">Tabsy</span><span class="font-label-caps text-label-caps text-outline">v2.4</span></div><p class="font-body-sm text-body-sm text-on-surface-variant">One tab. All sorted. Frictionless collective expenses.</p></div><div class="flex items-center gap-space-lg"><a class="font-body-sm text-body-sm text-on-surface-variant hover:text-on-surface transition-colors" data-path="balances" href="#">Settlement Rules</a><a class="font-body-sm text-body-sm text-on-surface-variant hover:text-on-surface transition-colors" data-path="analytics-statements-export" href="#">Export Ledger</a><span class="font-body-sm text-body-sm text-outline">© 2025 Tabsy Financial. All rights reserved.</span></div></div></footer>
`;

export default function ExpenseTrends() {
  return <div dangerouslySetInnerHTML={{ __html: html }} />;
}
