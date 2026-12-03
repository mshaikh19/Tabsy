import { useEffect, useState } from "react";
import AdminLayout from "../AdminLayout";
import { adminService } from "../../services";

const money = (n) => `₹${Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
const num = (n) => Number(n || 0).toLocaleString("en-IN");

const ICON_MAP = {
  "book-open": "menu_book",
  film: "movie",
  utensils: "restaurant",
  "heart-pulse": "monitor_heart",
  "more-horizontal": "more_horiz",
  "shopping-bag": "shopping_bag",
  car: "directions_car",
};
const iconName = (i) => ICON_MAP[i] || String(i || "tag").replace(/-/g, "_");

export default function Categories() {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [data, setData] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [name, setName] = useState("");
  const [icon, setIcon] = useState("");
  const [color, setColor] = useState("#6366F1");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [toast, setToast] = useState("");

  useEffect(() => {
    const t = setTimeout(() => setSearch(searchInput.trim()), 300);
    return () => clearTimeout(t);
  }, [searchInput]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    adminService
      .categories({ search, filter })
      .then((d) => { if (active) { setData(d); setSelectedId((p) => p || d.items?.[0]?.id || null); } })
      .catch((e) => { if (active) setError(e?.response?.data?.message || "Could not load categories."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [search, filter]);

  const selected = data?.items?.find((c) => c.id === selectedId) || data?.items?.[0];
  useEffect(() => {
    if (selected) { setName(selected.name); setIcon(selected.icon); setColor(selected.color); }
  }, [selected?.id]);

  const notify = (m) => { setToast(m); setTimeout(() => setToast(""), 3200); };
  const k = data?.kpis;

  const run = async (action) => {
    setBusy(action);
    try {
      const res = await adminService.categoryAction(action === "create" ? null : selected?.id, action, { name, icon, color });
      notify(res?.message || "Done.");
      if (action !== "backfill") setData(await adminService.categories({ search, filter }));
    } catch (e) { notify(e?.response?.data?.message || "Action failed."); }
    finally { setBusy(""); }
  };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(data?.items || [], null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "tabsy-taxonomy.json";
    a.click();
    URL.revokeObjectURL(url);
    notify("Taxonomy JSON exported.");
  };

  return (
    <AdminLayout>
      <div className="flex flex-col w-full">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
          <div className="flex flex-col gap-1 max-w-3xl min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-600 text-[11px] font-bold uppercase tracking-wider">Taxonomy Engine • Global Expense Classification &amp; Split Rules</span>
              <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[11px] font-bold uppercase">Schema v4.8 Active</span>
            </div>
            <h1 className="text-[32px] leading-10 font-extrabold tracking-tight text-[#18181B] mt-1">Category Management</h1>
            <p className="text-sm text-zinc-500">Configure global expense taxonomies, AI OCR auto-tagging rules, default split formulas, and IRS tax flags.</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button type="button" onClick={exportJson} className="px-4 py-2.5 rounded-2xl bg-white text-zinc-800 text-sm font-semibold hover:bg-zinc-50 transition-colors shadow-sm border border-[#EFECE6] flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[18px] text-zinc-500">download</span>
              <span>Export Taxonomy JSON</span>
            </button>
            <button type="button" onClick={() => run("create")} disabled={!!busy} className="px-4 py-2.5 rounded-2xl bg-emerald-500 text-white text-sm font-semibold hover:bg-emerald-600 transition-all shadow-sm flex items-center gap-1.5 disabled:opacity-60">
              <span className="material-symbols-outlined text-[18px]">add</span>
              <span>Add New Category</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
          <div className="p-6 rounded-3xl bg-white shadow-sm border border-[#EFECE6] flex flex-col justify-between min-h-[140px]">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">Total Active Categories</span>
              <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center"><span className="material-symbols-outlined text-[20px]">folder_copy</span></div>
            </div>
            <div className="flex items-baseline justify-between mt-2">
              <span className="text-[32px] leading-9 font-extrabold text-zinc-900">{num(k?.total)}</span>
              <span className="px-2 py-1 rounded-full bg-zinc-100 text-zinc-600 text-[11px] font-bold">{k?.root} Root • {k?.sub} Sub-types</span>
            </div>
          </div>
          <div className="p-6 rounded-3xl bg-white shadow-sm border border-[#EFECE6] flex flex-col justify-between min-h-[140px]">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">AI OCR Tagging Accuracy</span>
              <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-700 flex items-center justify-center"><span className="material-symbols-outlined text-[20px]">psychology</span></div>
            </div>
            <div className="flex items-baseline justify-between mt-2">
              <span className="text-[32px] leading-9 font-extrabold text-zinc-900">{k?.accuracy}</span>
              <span className="px-2 py-1 rounded-full bg-indigo-100 text-indigo-700 text-[11px] font-bold">+0.3% model v3.2</span>
            </div>
          </div>
          <div className="p-6 rounded-3xl bg-white shadow-sm border border-[#EFECE6] flex flex-col justify-between min-h-[140px]">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">Top Volume Category</span>
              <div className="w-10 h-10 rounded-2xl bg-zinc-100 text-zinc-700 flex items-center justify-center"><span className="material-symbols-outlined text-[20px]">shopping_cart</span></div>
            </div>
            <div className="flex items-baseline justify-between mt-2 gap-2">
              <span className="text-[20px] leading-7 font-semibold text-zinc-900 truncate">{k?.topName}</span>
              <span className="px-2 py-1 rounded-full bg-zinc-100 text-zinc-600 text-[11px] font-bold whitespace-nowrap">{money(k?.topVolume)} monthly flow</span>
            </div>
          </div>
          <div className="p-6 rounded-3xl bg-white shadow-sm border border-[#EFECE6] flex flex-col justify-between min-h-[140px]">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">Tax-Sensitive Categories</span>
              <div className="w-10 h-10 rounded-2xl bg-rose-50 text-rose-700 flex items-center justify-center"><span className="material-symbols-outlined text-[20px]">verified_user</span></div>
            </div>
            <div className="flex items-baseline justify-between mt-2">
              <span className="text-[32px] leading-9 font-extrabold text-zinc-900">{k?.taxSensitive}</span>
              <span className="px-2 py-1 rounded-full bg-rose-50 text-rose-700 text-[11px] font-bold">IRS Safe-Harbor tagged</span>
            </div>
          </div>
        </div>

        {error && <div className="mb-4 px-4 py-3 rounded-xl bg-rose-50 text-rose-700 text-sm font-semibold">{error}</div>}

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-8 flex flex-col gap-4">
            <div className="p-4 rounded-3xl bg-white shadow-sm border border-[#EFECE6] flex flex-col gap-2">
              <div className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-zinc-50 text-zinc-500">
                <span className="material-symbols-outlined text-[20px]">search</span>
                <input className="bg-transparent border-0 outline-none w-full text-sm text-zinc-900 placeholder:text-zinc-500" placeholder="Search category name, OCR keywords, or split rules..." type="text" value={searchInput} onChange={(e) => setSearchInput(e.target.value)} />
                <span className="text-[11px] font-bold px-2 py-1 rounded-lg bg-zinc-100">FILTER</span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                {(data?.filters || []).map((f) => (
                  <button key={f.id} type="button" onClick={() => setFilter(f.id)} className={`px-3.5 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wider transition-all ${filter === f.id ? "bg-emerald-500 text-white" : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200"}`}>{f.label}</button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              {loading && <div className="p-6 rounded-3xl bg-white shadow-sm border border-[#EFECE6] text-sm text-zinc-500">Loading categories...</div>}
              {!loading && (data?.items?.length || 0) === 0 && <div className="p-6 rounded-3xl bg-white shadow-sm border border-[#EFECE6] text-sm text-zinc-500">No categories match this view.</div>}
              {data?.items?.map((c) => (
                <div key={c.id} role="button" tabIndex={0} onClick={() => setSelectedId(c.id)} onKeyDown={(e) => { if (e.key === "Enter") setSelectedId(c.id); }} className={`p-6 rounded-3xl bg-white shadow-sm border border-[#EFECE6] cursor-pointer transition-all ${selected?.id === c.id ? "ring-2 ring-emerald-500/20" : "hover:shadow-md"}`}>
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-sm text-2xl" style={{ backgroundColor: `${c.color}22`, color: c.color }}>
                        <span className="material-symbols-outlined text-[22px]">{iconName(c.icon)}</span>
                      </div>
                      <div className="flex flex-col gap-0.5">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-[20px] leading-7 font-semibold text-zinc-900">{c.name}</h3>
                          <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold uppercase">Active • Auto-OCR On</span>
                          {selected?.id === c.id && <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-[10px] uppercase font-bold">INSPECTED</span>}
                        </div>
                        <p className="text-xs text-zinc-500">Owner: {c.owner} • {c.count} transactions</p>
                      </div>
                    </div>
                    <div className="flex flex-row md:flex-col items-end justify-between shrink-0">
                      <span className="text-[18px] font-bold text-zinc-900 tabular-nums">{money(c.volume)}</span>
                      <span className="text-xs text-zinc-500">{num(c.count)} transactions / mo</span>
                    </div>
                  </div>
                  <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-2 pt-2 bg-zinc-50 p-4 rounded-2xl">
                    <div className="flex flex-col"><span className="text-[11px] font-bold uppercase text-zinc-500">Default Split Rule</span><span className="text-sm text-zinc-900 mt-0.5 font-medium capitalize">{c.splitMode} split</span></div>
                    <div className="flex flex-col"><span className="text-[11px] font-bold uppercase text-zinc-500">OCR Trigger Keywords</span><span className="text-xs text-zinc-500 mt-0.5 truncate">{c.keywords.length ? c.keywords.join(", ") : "No keywords yet"}</span></div>
                    <div className="flex flex-col"><span className="text-[11px] font-bold uppercase text-zinc-500">IRS Tax Safe-Harbor</span><span className="text-xs text-zinc-500 mt-0.5">{c.isDefault ? "Non-Taxable Personal" : "Standard Personal"}</span></div>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-4 rounded-2xl bg-white shadow-sm border border-[#EFECE6] flex flex-col sm:flex-row items-center justify-between gap-2">
              <span className="text-xs text-zinc-500">Showing {data?.items?.length || 0} of {data?.total || 0} categories</span>
              <div className="flex items-center gap-1">
                <button type="button" className="px-3 py-1 rounded-xl bg-zinc-100 text-zinc-600 text-[11px] font-bold hover:bg-zinc-200">Prev</button>
                <span className="px-3 py-1 rounded-xl bg-emerald-500 text-white text-[11px] font-bold">1</span>
                <button type="button" className="px-3 py-1 rounded-xl bg-zinc-100 text-zinc-600 text-[11px] font-bold hover:bg-zinc-200">Next</button>
              </div>
            </div>
          </div>

          <div className="xl:col-span-4 flex flex-col gap-4 xl:sticky xl:top-6 self-start">
            {selected ? (
              <div className="p-6 rounded-3xl bg-white shadow-sm border border-[#EFECE6] flex flex-col gap-4">
                <div className="flex items-start justify-between">
                  <div className="flex flex-col">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">Taxonomy Rule Studio</span>
                    <h2 className="text-[16px] font-semibold text-zinc-900 mt-0.5">{selected.name}</h2>
                  </div>
                  <span className="px-2 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold">Production Active</span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="flex flex-col gap-1">
                    <label className="text-[11px] font-bold uppercase text-zinc-500">Category Label</label>
                    <input className="px-2 py-2 rounded-xl bg-zinc-50 text-zinc-900 text-sm border-0 outline-none focus:bg-zinc-100" type="text" value={name} onChange={(e) => setName(e.target.value)} />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[11px] font-bold uppercase text-zinc-500">Taxonomy Slug</label>
                    <input className="px-2 py-2 rounded-xl bg-zinc-50 text-zinc-500 text-xs border-0 outline-none" readOnly type="text" value={selected.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")} />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold uppercase text-zinc-500">Badge Aesthetic &amp; Emoji</label>
                  <div className="flex items-center gap-2">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl shadow-sm" style={{ backgroundColor: `${color}22`, color }}>
                      <span className="material-symbols-outlined text-[20px]">{iconName(icon)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {["#6366F1", "#10B981", "#F59E0B", "#EF4444"].map((c) => (
                        <button key={c} type="button" onClick={() => setColor(c)} className={`w-7 h-7 rounded-lg ${color === c ? "ring-2 ring-emerald-500 ring-offset-2" : "hover:opacity-80"}`} style={{ backgroundColor: c }} />
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-bold uppercase text-zinc-500">Default Split Formula</label>
                  <div className="px-2 py-2 rounded-xl bg-zinc-50 text-zinc-900 text-sm flex items-center justify-between">
                    <span className="truncate capitalize">{selected.splitMode} split</span>
                    <span className="material-symbols-outlined text-[18px] text-zinc-500">expand_more</span>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5 p-2 rounded-2xl bg-zinc-50">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase text-zinc-500">AI OCR Tagging Confidence</span>
                    <span className="text-sm font-bold text-zinc-900">92%</span>
                  </div>
                  <div className="w-full bg-zinc-200 h-2 rounded-full overflow-hidden"><div className="bg-emerald-500 h-full rounded-full w-[92%]" /></div>
                  <span className="text-[11px] text-zinc-500">Transfers with &lt;92% confidence require user confirmation.</span>
                </div>

                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-bold uppercase text-zinc-500">Auto-Trigger Keywords</label>
                    <span className="text-xs font-medium text-emerald-600">+ Add Keyword</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 p-2 rounded-2xl bg-zinc-50">
                    {(selected.keywords.length ? selected.keywords : ["No keywords"]).map((k2) => (
                      <span key={k2} className="px-2.5 py-1 rounded-xl bg-white text-zinc-700 text-xs flex items-center gap-1 shadow-sm">{k2}</span>
                    ))}
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-zinc-100 flex flex-col gap-1">
                  <div className="flex items-center gap-1 text-emerald-700 text-[11px] font-bold uppercase tracking-wider"><span className="material-symbols-outlined text-[16px]">science</span>Live Classification Sandbox</div>
                  <div className="p-2 rounded-xl bg-white text-zinc-900 text-xs shadow-sm">The Bistro Downtown - Total: ₹144.72 (Tip: ₹25.00)</div>
                  <div className="flex items-center justify-between text-xs mt-1"><span className="text-zinc-500">Predicted Match:</span><span className="font-semibold text-emerald-600">{selected.name} (99.2%)</span></div>
                  <div className="flex items-center justify-between text-xs"><span className="text-zinc-500">Proposed Split:</span><span className="font-semibold text-zinc-900">Even across 4</span></div>
                </div>

                <div className="flex flex-col gap-1 mt-1">
                  <button type="button" disabled={!!busy} onClick={() => run("save")} className="w-full py-2.5 rounded-2xl bg-emerald-500 text-white text-sm font-semibold hover:bg-emerald-600 transition-all shadow-sm disabled:opacity-60">Save Taxonomy Rule Changes</button>
                  <button type="button" disabled={!!busy} onClick={() => run("backfill")} className="w-full py-2.5 rounded-2xl bg-zinc-100 text-zinc-600 text-sm hover:bg-zinc-200 transition-colors disabled:opacity-60">Run Backfill Across Past 30 Days</button>
                  <button type="button" disabled={!!busy} onClick={() => run("archive")} className="w-full py-2.5 rounded-2xl bg-rose-50 text-rose-700 text-sm font-semibold hover:bg-rose-100 transition-colors disabled:opacity-60">Archive Category</button>
                </div>

                {toast && <div className="px-3 py-2 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold">{toast}</div>}
              </div>
            ) : (
              <div className="p-6 rounded-3xl bg-white shadow-sm border border-[#EFECE6] flex flex-col items-center justify-center gap-2 py-16 text-center">
                <span className="w-14 h-14 rounded-2xl bg-zinc-100 text-zinc-400 flex items-center justify-center"><span className="material-symbols-outlined text-[28px]">category</span></span>
                <span className="text-[16px] font-bold text-zinc-900">No category selected</span>
                <span className="text-sm text-zinc-500 max-w-xs">Select a category to edit its taxonomy rule.</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}