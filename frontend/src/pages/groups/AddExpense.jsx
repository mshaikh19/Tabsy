import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import AppLayout from "../../components/layout/AppLayout";
import GroupHeader from "../../components/layout/GroupHeader";
import { groupService, expenseService, categoryService } from "../../services";
import { useAuth } from "../../context/AuthContext";
import { fileToReceipt } from "../../utils/receipt";

const STEPS = [
  { id: 1, icon: "receipt_long", title: "Core Outlay", desc: "Merchant, amount & category" },
  { id: 2, icon: "pie_chart", title: "Split", desc: "Choose who shares & how" },
  { id: 3, icon: "publish", title: "Review", desc: "Confirm & publish" },
];

const fmt = (amountMinor, currency = "INR") => {
  const major = (amountMinor || 0) / 100;
  try {
    return major.toLocaleString("en-IN", { style: "currency", currency });
  } catch {
    return `${currency} ${major.toFixed(2)}`;
  }
};
const currentMonth = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
};

export default function AddExpense() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  const presetGroupId = location.state?.groupId || null;

  const [groups, setGroups] = useState([]);
  const [categoryRecords, setCategoryRecords] = useState([]);
  const [categorySplitRules, setCategorySplitRules] = useState([]);
  const [merchantCategoryRules, setMerchantCategoryRules] = useState([]);
  const [groupId, setGroupId] = useState(presetGroupId);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [step, setStep] = useState(1);

  // Form fields
  const [merchant, setMerchant] = useState("");
  const [title, setTitle] = useState("");
  const [amountMajor, setAmountMajor] = useState("");
  const [category, setCategory] = useState("Other");
  const [categoryTouched, setCategoryTouched] = useState(false);
  const [paidBy, setPaidBy] = useState(null);
  const [splitMode, setSplitMode] = useState("equal");
  const [splitModeTouched, setSplitModeTouched] = useState(false);
  // participants: { userId, name, included, weight, percent, amountMinor }
  const [participants, setParticipants] = useState([]);
  const [receipt, setReceipt] = useState(null);
  const receiptInputRef = useRef(null);

  // Load groups on mount
  useEffect(() => {
    let active = true;
    groupService
      .list()
      .then((gs) => {
        if (!active) return;
        setGroups(gs);
        if (!presetGroupId && gs.length) setGroupId(gs[0]._id);
      })
      .catch((err) => {
        if (active) setError(err?.response?.data?.error?.message || "Failed to load groups");
      });
    return () => {
      active = false;
    };
  }, [presetGroupId]);

  // Load members when groupId changes
  useEffect(() => {
    if (!groupId) return;
    let active = true;
    setLoading(true);
    groupService
      .members(groupId)
      .then((ms) => {
        if (!active) return;
        setMembers(ms);
        const basePercent = ms.length ? Number((100 / ms.length).toFixed(2)) : 0;
        setParticipants(ms.map((m, index) => ({
          userId: m.id,
          name: m.name,
          included: true,
          weight: 1,
          percent: index === ms.length - 1
            ? Number((100 - basePercent * (ms.length - 1)).toFixed(2))
            : basePercent,
          amountMinor: 0,
        })));
        setPaidBy(ms[0]?.id || null);
      })
      .catch((err) => {
        if (active) setError(err?.response?.data?.error?.message || "Failed to load members");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [groupId]);

  useEffect(() => {
    let active = true;
    categoryService
      .list()
      .then((categories) => {
        if (active) setCategoryRecords(Array.isArray(categories) ? categories : []);
      })
      .catch((err) => {
        if (active) setError(err?.response?.data?.error?.message || "Failed to load categories");
      })
      .finally(() => {
        if (active) setCategoriesLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const selectedGroup = groups.find((g) => g._id === groupId) || null;
  const currency = selectedGroup?.currency || "INR";
  const month = currentMonth();

  useEffect(() => {
    let active = true;
    categoryService
      .settings({ month, currency })
      .then((settings) => {
        if (!active) return;
        setCategorySplitRules(settings.splitRules || []);
        setMerchantCategoryRules(settings.merchantRules || []);
      })
      .catch((err) => {
        if (active) setError(err?.response?.data?.error?.message || "Failed to load category rules");
      });
    return () => {
      active = false;
    };
  }, [currency, month]);

  const normalizedMerchant = merchant.trim().toLowerCase();
  const matchedMerchantRule = merchantCategoryRules
    .filter((rule) => normalizedMerchant.includes(rule.normalizedKeyword))
    .sort((a, b) => b.normalizedKeyword.length - a.normalizedKeyword.length)[0];
  const matchedCategoryName = matchedMerchantRule?.categoryId?.name;
  const selectedCategoryName = !categoryTouched && matchedCategoryName
    ? matchedCategoryName
    : categoryRecords.some((record) => record.name === category)
      ? category
      : categoryRecords[0]?.name || category;
  const selectedCategory = categoryRecords.find((record) => record.name === selectedCategoryName);
  const categorySplitRule = categorySplitRules.find((rule) =>
    String(rule.categoryId?._id || rule.categoryId) === String(selectedCategory?._id)
  );
  const effectiveSplitMode = splitModeTouched
    ? splitMode
    : categorySplitRule?.splitMode || selectedGroup?.splitModel || "equal";
  const allowOptOut = categorySplitRule?.allowOptOut ?? true;

  const amountMinor = Math.round((parseFloat(amountMajor) || 0) * 100);

  const includedMembers = participants.filter((p) => p.included);

  // Compute preview shares
  const shares = useMemo(() => {
    if (!amountMinor || includedMembers.length === 0) return [];
    if (effectiveSplitMode === "itemized") {
      return includedMembers.map((p) => ({
        userId: p.userId,
        name: p.name,
        amount: Number.isInteger(p.amountMinor) ? p.amountMinor : 0,
      }));
    }
    if (effectiveSplitMode === "percentage") {
      const percentages = includedMembers.map((p) => Number(p.percent) || 0);
      const totalPercent = percentages.reduce((sum, percent) => sum + percent, 0);
      const amounts = percentages.map((percent) => Math.round((amountMinor * percent) / 100));
      if (Math.abs(totalPercent - 100) <= 0.01 && amounts.length) {
        amounts[0] += amountMinor - amounts.reduce((sum, amount) => sum + amount, 0);
      }
      return includedMembers.map((p, index) => ({
        userId: p.userId,
        name: p.name,
        amount: amounts[index],
      }));
    }
    if (effectiveSplitMode === "weighted") {
      const totalWeight = includedMembers.reduce((s, p) => s + (p.weight || 0), 0) || 1;
      const rawShares = includedMembers.map((p) => (amountMinor * (p.weight || 0)) / totalWeight);
      const amounts = rawShares.map(Math.floor);
      const order = rawShares
        .map((value, index) => ({ index, fraction: value - Math.floor(value) }))
        .sort((a, b) => b.fraction - a.fraction);
      let remainder = amountMinor - amounts.reduce((sum, amount) => sum + amount, 0);
      for (let index = 0; index < remainder; index += 1) {
        amounts[order[index % order.length].index] += 1;
      }
      return includedMembers.map((p, index) => ({
        userId: p.userId,
        name: p.name,
        amount: amounts[index],
        weight: p.weight,
      }));
    }
    // equal
    const base = Math.floor(amountMinor / includedMembers.length);
    let remainder = amountMinor - base * includedMembers.length;
    return includedMembers.map((p) => {
      const extra = remainder > 0 ? 1 : 0;
      if (remainder > 0) remainder -= 1;
      return { userId: p.userId, name: p.name, amount: base + extra, weight: 1 };
    });
  }, [amountMinor, includedMembers, effectiveSplitMode]);

  const handleReceiptFile = async (file) => {
    if (!file) return;
    try {
      setReceipt(await fileToReceipt(file));
      setError("");
    } catch (err) {
      setError(err?.message || "Could not attach the receipt.");
    }
  };

  const toggleParticipant = (userId) => {
    if (!allowOptOut && participants.find((p) => p.userId === userId)?.included) return;
    setParticipants((prev) => {
      const next = prev.map((p) => (p.userId === userId ? { ...p, included: !p.included } : p));
      if (effectiveSplitMode === "percentage") {
        const included = next.filter((p) => p.included);
        const base = included.length ? Number((100 / included.length).toFixed(2)) : 0;
        let assigned = 0;
        return next.map((p) => {
          if (!p.included) return p;
          const percent = assigned === included.length - 1
            ? Number((100 - base * (included.length - 1)).toFixed(2))
            : base;
          assigned += 1;
          return { ...p, percent };
        });
      }
      return next;
    });
  };

  const updateParticipant = (userId, key, value) => {
    setParticipants((prev) =>
      prev.map((p) => (p.userId === userId ? { ...p, [key]: value } : p)),
    );
  };

  const validate = () => {
    if (!groupId) return "Select a group first.";
    if (!amountMinor || amountMinor <= 0) return "Enter an amount greater than 0.";
    if (!paidBy) return "Select who paid.";
    if (!selectedCategory) return "No categories are available. Create a category before adding an expense.";
    if (includedMembers.length === 0) return "Select at least one person to split with.";
    if (!allowOptOut && includedMembers.length !== participants.length) {
      return "This category requires all group members to participate.";
    }
    if (effectiveSplitMode === "weighted" && includedMembers.some((p) => !Number.isFinite(p.weight) || p.weight <= 0)) {
      return "Each participant's weight must be greater than zero.";
    }
    if (effectiveSplitMode === "percentage") {
      const totalPercent = includedMembers.reduce((sum, p) => sum + (Number(p.percent) || 0), 0);
      if (includedMembers.some((p) => !Number.isFinite(Number(p.percent)) || Number(p.percent) < 0 || Number(p.percent) > 100)) {
        return "Each percentage must be between 0 and 100.";
      }
      if (Math.abs(totalPercent - 100) > 0.01) return "Participant percentages must total 100%.";
    }
    if (effectiveSplitMode === "itemized") {
      const totalItemized = includedMembers.reduce((sum, p) => sum + (Number(p.amountMinor) || 0), 0);
      if (includedMembers.some((p) => !Number.isInteger(p.amountMinor) || p.amountMinor < 0) || totalItemized !== amountMinor) {
        return "Itemized shares must add up to the full expense amount.";
      }
    }
    return "";
  };

  const publish = async () => {
    const v = validate();
    if (v) {
      setError(v);
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      const payload = {
        title: title.trim() || merchant.trim() || "Expense",
        merchant: merchant.trim(),
        amount: amountMinor,
        currency,
        category: selectedCategoryName,
        paidBy,
        splitMode: effectiveSplitMode,
        participants: shares.map((s) => ({
          userId: s.userId,
          ...(effectiveSplitMode === "weighted" ? { weight: s.weight } : {}),
          ...(effectiveSplitMode === "percentage"
            ? { percent: includedMembers.find((p) => p.userId === s.userId)?.percent }
            : {}),
          ...(effectiveSplitMode === "itemized" ? { amount: s.amount } : {}),
        })),
        ...(receipt
          ? { receiptUrl: receipt.url, receiptFilename: receipt.filename, receiptHash: receipt.hash }
          : {}),
      };
      const expense = await expenseService.create(groupId, payload);
      navigate("/group-expenses", {
        state: { groupId, expenseId: expense._id },
        replace: true,
      });
    } catch (err) {
      setError(err?.response?.data?.error?.message || "Failed to create expense");
      setSubmitting(false);
    }
  };

  if (loading && !selectedGroup) {
    return (
      <AppLayout>
        <div className="p-10 text-center text-on-surface-variant">Loading…</div>
      </AppLayout>
    );
  }

  if (!groups.length && !loading) {
    return (
      <AppLayout>
        <div className="p-10 text-center">
          <p className="text-on-surface font-semibold mb-2">You need a group first</p>
          <p className="text-on-surface-variant text-sm mb-4">Create a group before adding expenses.</p>
          <Link to="/create-group" className="inline-block px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-semibold">
            Create Group
          </Link>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="bg-[#FAF8F5] font-body-md text-on-surface antialiased selection:bg-primary-fixed selection:text-on-primary-fixed">
        <main className="w-full pt-0 pb-24 bg-[#FAF8F5] min-h-screen">
          <div className="max-w-[1536px] w-full mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-6">
            <GroupHeader
              title="Add Group Expense"
              subtitle="Record an outlay, choose how to split it, and publish to the shared ledger."
              icon="receipt_long"
              iconLabel="New Expense"
              currentLabel={selectedGroup ? selectedGroup.name : "New Expense"}
              breadcrumbs={[{ label: "Groups", to: "/groups", icon: "grid_view" }]}
            />

            {error && (
              <div className="px-4 py-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">{error}</div>
            )}

            {/* Group selector */}
            <div className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm border border-slate-200">
              <label className="block text-xs font-bold text-on-surface mb-1.5">Group</label>
              <select
                className="w-full bg-surface-container-low rounded-xl px-3 py-2.5 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-emerald-500"
                value={groupId || ""}
                onChange={(e) => setGroupId(e.target.value)}
              >
                {groups.map((g) => (
                  <option key={g._id} value={g._id}>
                    {g.icon} {g.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Stepper */}
            <div className="grid grid-cols-3 gap-2">
              {STEPS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setStep(s.id)}
                  className={`flex items-center gap-2 p-2.5 rounded-xl text-left transition-all ${
                    step === s.id
                      ? "bg-primary-fixed/30 shadow-sm"
                      : step > s.id
                      ? "bg-surface-container-low"
                      : "bg-surface-container-low/50 opacity-70"
                  }`}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${step >= s.id ? "bg-primary-container text-on-primary-container" : "bg-surface-container text-on-surface-variant"}`}>
                    <span className="material-symbols-outlined text-[18px]">{step > s.id ? "check" : s.icon}</span>
                  </div>
                  <span className={`text-sm truncate ${step === s.id ? "font-bold text-on-surface" : "text-on-surface-variant"}`}>{s.title}</span>
                </button>
              ))}
            </div>

            {/* STEP 1 */}
            {step === 1 && (
              <div className="bg-surface-container-lowest rounded-2xl p-5 shadow-sm border border-slate-200 flex flex-col gap-4">
                <div>
                  <label className="block text-xs font-bold text-on-surface mb-1">Title</label>
                  <input
                    className="w-full bg-surface-container-low rounded-xl px-3 py-2.5 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="e.g. Dinner at Taj"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-on-surface mb-1">Merchant / Note</label>
                  <input
                    className="w-full bg-surface-container-low rounded-xl px-3 py-2.5 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="e.g. Trader Joe's"
                    value={merchant}
                    onChange={(e) => setMerchant(e.target.value)}
                  />
                  {matchedMerchantRule && !categoryTouched && (
                    <p className="mt-1 text-xs text-emerald-700">
                      Saved merchant rule will use {matchedCategoryName}.
                    </p>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-on-surface mb-1">Amount ({currency})</label>
                    <input
                      className="w-full bg-surface-container-low rounded-xl px-3 py-2.5 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      placeholder="0.00"
                      type="number"
                      min="0"
                      step="0.01"
                      value={amountMajor}
                      onChange={(e) => setAmountMajor(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-on-surface mb-1">Paid by</label>
                    <select
                      className="w-full bg-surface-container-low rounded-xl px-3 py-2.5 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      value={paidBy || ""}
                      onChange={(e) => setPaidBy(e.target.value)}
                    >
                      {members.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name}
                          {m.id === user?._id ? " (You)" : ""}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-on-surface mb-1.5">Category</label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {categoryRecords.map((record) => (
                      <button
                        key={record._id}
                        type="button"
                        onClick={() => {
                          setCategory(record.name);
                          setCategoryTouched(true);
                        }}
                        className={`flex items-center gap-2 p-2.5 rounded-xl text-sm transition-all ${
                          selectedCategoryName === record.name ? "bg-primary-fixed/30 text-primary font-semibold" : "bg-surface-container-low text-on-surface-variant hover:bg-surface-container"
                        }`}
                      >
                        <span className="material-symbols-outlined text-[18px]">{record.icon || "tag"}</span>
                        {record.name}
                      </button>
                    ))}
                    {!categoryRecords.length && (
                      <p className="col-span-full text-sm text-on-surface-variant">
                        {categoriesLoading ? "Loading categories…" : error || "No categories are available yet."}
                      </p>
                    )}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-on-surface mb-1.5">Receipt (optional)</label>
                  <div
                    className="border-2 border-dashed border-surface-container-highest rounded-2xl p-4 flex items-center justify-between gap-3 hover:bg-surface-container-low/60 transition-colors cursor-pointer"
                    onClick={() => receiptInputRef.current?.click()}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      handleReceiptFile(e.dataTransfer.files?.[0]);
                    }}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {receipt?.url?.startsWith("data:image") ? (
                        <img src={receipt.url} alt="Receipt" className="w-9 h-9 rounded-xl object-cover" />
                      ) : (
                        <div className="w-9 h-9 rounded-xl bg-surface-container-high flex items-center justify-center text-on-surface-variant shrink-0">
                          <span className="material-symbols-outlined text-[20px]">attach_file</span>
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-on-surface truncate">{receipt?.filename || "Attach a receipt"}</div>
                        <div className="text-[11px] text-outline">Drop or click to upload • JPG, PNG or PDF</div>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-primary-fixed/40 text-on-primary-fixed-variant text-[10px] font-bold uppercase tracking-wider shrink-0">
                      {receipt ? "Attached" : "Upload"}
                    </span>
                    <input
                      className="hidden"
                      ref={receiptInputRef}
                      type="file"
                      accept="image/*,.pdf"
                      onChange={(e) => handleReceiptFile(e.target.files?.[0])}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2 */}
            {step === 2 && (
              <div className="bg-surface-container-lowest rounded-2xl p-5 shadow-sm border border-slate-200 flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-on-surface">Split between</h3>
                  <div className="flex flex-wrap items-center justify-end gap-1 bg-surface-container-low p-1 rounded-xl">
                    {["equal", "weighted", "itemized", "percentage"].map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => {
                          setSplitMode(m);
                          setSplitModeTouched(true);
                        }}
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold capitalize transition-all ${
                          effectiveSplitMode === m ? "bg-surface-container-lowest text-primary shadow-sm" : "text-on-surface-variant"
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>
                {!allowOptOut && (
                  <p className="text-xs text-on-surface-variant">
                    This saved category rule requires every group member to participate.
                  </p>
                )}
                <div className="flex flex-col gap-2">
                  {participants.map((p) => {
                    const share = shares.find((s) => s.userId === p.userId);
                    return (
                      <div key={p.userId} className="flex items-center justify-between gap-3 p-3 rounded-xl bg-surface-container-low">
                        <div className="flex items-center gap-3 min-w-0">
                          <button
                            type="button"
                            onClick={() => toggleParticipant(p.userId)}
                            disabled={!allowOptOut && p.included}
                            aria-label={!allowOptOut ? `${p.name} is required in this split` : `${p.included ? "Remove" : "Include"} ${p.name} from split`}
                            className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 disabled:cursor-not-allowed disabled:opacity-70 ${p.included ? "bg-emerald-500 text-white" : "bg-surface-container-highest text-outline"}`}
                          >
                            <span className="material-symbols-outlined text-[16px]">{p.included ? "check" : "close"}</span>
                          </button>
                          <span className="text-sm text-on-surface truncate">{p.name}</span>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          {effectiveSplitMode === "weighted" && p.included && (
                            <input
                              type="number"
                              min="0.01"
                              step="0.1"
                              value={p.weight}
                              onChange={(e) => updateParticipant(p.userId, "weight", Number(e.target.value))}
                              aria-label={`${p.name} split weight`}
                              className="w-20 bg-surface-container-lowest rounded-lg px-2 py-1 text-sm text-on-surface border border-slate-200 focus:outline-none"
                            />
                          )}
                          {effectiveSplitMode === "percentage" && p.included && (
                            <label className="flex items-center gap-1 text-xs text-on-surface-variant">
                              <input
                                type="number"
                                min="0"
                                max="100"
                                step="0.01"
                                value={p.percent}
                                onChange={(e) => updateParticipant(p.userId, "percent", e.target.value === "" ? 0 : Number(e.target.value))}
                                aria-label={`${p.name} split percentage`}
                                className="w-20 bg-surface-container-lowest rounded-lg px-2 py-1 text-sm text-on-surface border border-slate-200 focus:outline-none"
                              />
                              %
                            </label>
                          )}
                          {effectiveSplitMode === "itemized" && p.included && (
                            <label className="flex items-center gap-1 text-xs text-on-surface-variant">
                              {currency}
                              <input
                                type="number"
                                min="0"
                                step="0.01"
                                value={p.amountMinor ? (p.amountMinor / 100).toFixed(2) : ""}
                                onChange={(e) => updateParticipant(
                                  p.userId,
                                  "amountMinor",
                                  e.target.value === "" ? 0 : Math.round(Number(e.target.value) * 100),
                                )}
                                aria-label={`${p.name} itemized share`}
                                className="w-24 bg-surface-container-lowest rounded-lg px-2 py-1 text-sm text-on-surface border border-slate-200 focus:outline-none"
                              />
                            </label>
                          )}
                          <span className={`text-sm font-bold font-mono ${p.included ? "text-emerald-700" : "text-outline line-through"}`}>
                            {p.included && share ? fmt(share.amount, currency) : "—"}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* STEP 3 */}
            {step === 3 && (
              <div className="bg-surface-container-lowest rounded-2xl p-5 shadow-sm border border-slate-200 flex flex-col gap-4">
                <h3 className="font-bold text-on-surface">Review &amp; Publish</h3>
                <div className="p-4 rounded-2xl bg-surface-container-low flex flex-col gap-2 text-sm">
                  <div className="flex justify-between"><span className="text-on-surface-variant">Group</span><span className="font-semibold text-on-surface">{selectedGroup?.name}</span></div>
                  <div className="flex justify-between"><span className="text-on-surface-variant">Title</span><span className="font-semibold text-on-surface">{title || merchant || "Expense"}</span></div>
                  <div className="flex justify-between"><span className="text-on-surface-variant">Amount</span><span className="font-semibold text-on-surface">{fmt(amountMinor, currency)}</span></div>
                  <div className="flex justify-between"><span className="text-on-surface-variant">Category</span><span className="font-semibold text-on-surface">{selectedCategoryName}</span></div>
                  <div className="flex justify-between"><span className="text-on-surface-variant">Paid by</span><span className="font-semibold text-on-surface">{members.find((m) => m.id === paidBy)?.name || "—"}</span></div>
                  <div className="flex justify-between"><span className="text-on-surface-variant">Split</span><span className="font-semibold text-on-surface capitalize">{effectiveSplitMode} • {includedMembers.length} people</span></div>
                </div>
                <div className="flex flex-col gap-1.5">
                  {shares.map((s) => (
                    <div key={s.userId} className="flex justify-between text-sm px-2 py-1 rounded-lg bg-surface-container-lowest">
                      <span className="text-on-surface">{s.name}</span>
                      <span className="font-mono font-semibold text-on-surface">{fmt(s.amount, currency)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Nav buttons */}
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => (step > 1 ? setStep(step - 1) : navigate(-1))}
                className="px-4 py-2.5 rounded-xl bg-surface-container text-on-surface text-sm font-semibold hover:bg-surface-container-high transition-colors inline-flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-[18px]">arrow_back</span>
                {step > 1 ? "Back" : "Cancel"}
              </button>
              {step < 3 ? (
                <button
                  type="button"
                  onClick={() => {
                    if (step === 1) {
                      const v = !amountMinor || amountMinor <= 0 ? "Enter an amount greater than 0." : "";
                      if (v) {
                        setError(v);
                        return;
                      }
                      setError("");
                    }
                    setStep(step + 1);
                  }}
                  className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold transition-all shadow-sm inline-flex items-center gap-2"
                >
                  Continue
                  <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={publish}
                  disabled={submitting}
                  className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold transition-all shadow-sm inline-flex items-center gap-2 disabled:opacity-60"
                >
                  <span className="material-symbols-outlined text-[18px]">task_alt</span>
                  {submitting ? "Publishing…" : "Publish Expense"}
                </button>
              )}
            </div>
          </div>
        </main>
      </div>
    </AppLayout>
  );
}